import { createHash, randomUUID } from 'node:crypto';
import { createReadStream, createWriteStream } from 'node:fs';
import { copyFile, lstat, mkdir, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises';
import { pipeline } from 'node:stream/promises';
import { spawn } from 'node:child_process';
import { dirname, join, resolve, relative, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';

// Local Docker Compose installation only. Stop Studio before taking a snapshot.
export const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const assetId = /^[a-f0-9]{64}$/;
const version = 2;
const workspaceDir = /^workspace-[a-z][a-z0-9-]{0,31}$/;
const maxWorkspaces = 64;
const maxMediaBytes = 50_000_000;
const maxAssets = 100;
const maxMetaBytes = 16_384;
const defaultDb = 'contentforge';
const mediaRoot = join(root, 'apps/studio/.contentforge-data/media');

async function statIfExists(path) {
  try { return await lstat(path); } catch (error) { if (error.code === 'ENOENT') return null; throw error; }
}
async function directory(path) {
  const stat = await lstat(path);
  if (!stat.isDirectory() || stat.isSymbolicLink()) throw new Error('Kein regulärer Ordner: ' + path);
}
async function file(path, limit = Infinity) {
  const stat = await lstat(path);
  if (!stat.isFile() || stat.isSymbolicLink() || stat.size > limit) throw new Error('Ungültige Datei: ' + path);
  return stat;
}
async function digest(path) {
  const stat = await file(path);
  const hash = createHash('sha256');
  for await (const chunk of createReadStream(path)) hash.update(chunk);
  return { bytes: stat.size, sha256: hash.digest('hex') };
}
async function mediaInventory(path, prefix = 'media', includeWorkspaces = true) {
  await directory(path);
  const names = await readdir(path);
  const ids = names.filter(name => assetId.test(name)).sort();
  if (ids.length > maxAssets) throw new Error('Medienlimit überschritten.');
  let total = 0;
  const files = [];
  for (const id of ids) {
    const dir = join(path, id);
    await directory(dir);
    const metaPath = join(dir, 'meta.json'), imagePath = join(dir, 'image.bin');
    await file(metaPath, maxMetaBytes);
    await file(imagePath, maxMediaBytes);
    const meta = JSON.parse(await readFile(metaPath, 'utf8'));
    const image = await digest(imagePath);
    if (meta.id !== id || image.sha256 !== id || meta.bytes !== image.bytes) throw new Error('Medienintegrität verletzt: ' + id);
    total += image.bytes;
    if (total > maxMediaBytes) throw new Error('Medienlimit überschritten.');
    files.push({ path: `${prefix}/${id}/image.bin`, ...image }, { path: `${prefix}/${id}/meta.json`, ...await digest(metaPath) });
  }
  const workspaces=names.filter(name=>workspaceDir.test(name)).sort();
  if(workspaces.length>maxWorkspaces||(!includeWorkspaces&&workspaces.length))throw new Error('Ungültige oder verschachtelte Workspace-Medienordner.');
  for(const name of workspaces)files.push(...await mediaInventory(join(path,name),`${prefix}/${name}`,false));
  return files;
}
async function dumpEntry(path) {
  await file(path);
  const header = Buffer.alloc(5);
  const { open } = await import('node:fs/promises');
  const handle = await open(path, 'r');
  try { await handle.read(header, 0, 5, 0); } finally { await handle.close(); }
  if (header.toString('ascii') !== 'PGDMP') throw new Error('Kein PostgreSQL-Custom-Format-Dump.');
  return { path: 'database.dump', ...await digest(path) };
}
async function inventory(path) {
  return [await dumpEntry(join(path, 'database.dump')), ...await mediaInventory(join(path, 'media'))];
}
export async function verifyBackup(path) {
  await directory(path);
  const manifestPath = join(path, 'manifest.json');
  await file(manifestPath, 4_000_000);
  const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
  if (manifest.format !== 'contentforge-local-backup' || ![1,version].includes(manifest.version) || !Array.isArray(manifest.files)) throw new Error('Unbekanntes Backupformat.');
  const actual = await inventory(path);
  if(manifest.version===1&&actual.some(e=>e.path.startsWith('media/workspace-')))throw new Error('Workspace-Medien erfordern Backupformat 2.');
  if (manifest.files.length !== actual.length || actual.some((entry, i) => {
    const expected = manifest.files[i];
    return !expected || expected.path !== entry.path || expected.bytes !== entry.bytes || expected.sha256 !== entry.sha256;
  })) throw new Error('Backup-Prüfsumme oder Dateiliste stimmt nicht.');
  return { ...manifest, files: actual };
}
async function copyMedia(source, target) {
  await mkdir(target, { recursive: false });
  if (!(await statIfExists(source))) return;
  const entries = await mediaInventory(source);
  for (const entry of entries) {
    const rel = entry.path.slice('media/'.length);
    const dest = join(target, rel);
    await mkdir(dirname(dest), { recursive: true });
    await copyFile(join(source, rel), dest);
  }
  const copied = await mediaInventory(target);
  if (JSON.stringify(entries) !== JSON.stringify(copied)) throw new Error('Medien wurden während der Sicherung verändert.');
}
// Never use a shell, PowerShell redirects, a TTY, or textual transcoding for dumps.
export async function dockerCommand(args, { input, output } = {}) {
  const child = spawn('docker', ['compose', 'exec', '-T', 'postgres', ...args], {
    cwd: root, shell: false, windowsHide: true,
    stdio: [input ? 'pipe' : 'ignore', output ? 'pipe' : 'inherit', 'inherit'],
  });
  const completion = new Promise((ok, fail) => {
    child.once('error', fail);
    child.once('close', code => code === 0 ? ok() : fail(new Error('Docker/PostgreSQL fehlgeschlagen: ' + args[0] + ' (' + code + ')')));
  });
  const transfers = [completion];
  if (input) transfers.push(pipeline(createReadStream(input), child.stdin));
  if (output) transfers.push(pipeline(child.stdout, createWriteStream(output, { flag: 'wx' })));
  try { await Promise.all(transfers); } catch (error) {
    child.kill();
    await Promise.allSettled(transfers);
    throw error;
  }
}
export async function createBackup(target, { source = mediaRoot, run = dockerCommand } = {}) {
  if (await statIfExists(target)) throw new Error('Backupziel existiert bereits.');
  await mkdir(dirname(target), { recursive: true });
  const stage = target + '.partial-' + randomUUID();
  await mkdir(stage);
  try {
    await run(['pg_dump', '-U', 'contentforge', '-d', defaultDb, '-Fc', '--no-owner', '--no-acl', '--strict-names', '--table=public.cf_projects', '--table=public.cf_section_libraries'], { output: join(stage, 'database.dump') });
    await copyMedia(source, join(stage, 'media'));
    const manifest = { format: 'contentforge-local-backup', version, createdAt: new Date().toISOString(), files: await inventory(stage) };
    await writeFile(join(stage, 'manifest.json'), JSON.stringify(manifest, null, 2), { flag: 'wx' });
    await verifyBackup(stage);
    if (await statIfExists(target)) throw new Error('Backupziel existiert bereits.');
    await rename(stage, target);
    return manifest;
  } finally { await rm(stage, { recursive: true, force: true }); }
}
export async function restoreCopy(source, target, { run = dockerCommand, database = 'cf_restore_' + randomUUID().replaceAll('-', '') } = {}) {
  if (!/^cf_restore_[a-f0-9]{32}$/.test(database)) throw new Error('Nur neue Restore-Testdatenbanken sind erlaubt.');
  await verifyBackup(source);
  if (await statIfExists(target)) throw new Error('Restore-Ziel existiert bereits.');
  await mkdir(dirname(target), { recursive: true });
  await mkdir(target);
  let created = false;
  try {
    // Freeze verified files into a separate directory before passing a dump to PostgreSQL.
    await copyFile(join(source, 'database.dump'), join(target, 'database.dump'));
    await copyFile(join(source, 'manifest.json'), join(target, 'manifest.json'));
    await copyMedia(join(source, 'media'), join(target, 'media'));
    await verifyBackup(target);
    const input = join(target, 'database.dump');
    await run(['createdb', '-U', 'contentforge', database]);
    created = true;
    await run(['pg_restore', '-U', 'contentforge', '-d', database, '--no-owner', '--no-acl', '--single-transaction', '--exit-on-error'], { input });
    const instructions = { database, mediaDir: join(target, 'media') };
    await writeFile(join(target, 'restore.json'), JSON.stringify(instructions, null, 2), { flag: 'wx' });
    return instructions;
  } catch (error) {
    if (created) {
      try { await run(['dropdb', '-U', 'contentforge', database]); }
      catch { throw new Error(`Restore fehlgeschlagen. Testdatenbank ${database} und Ordner ${target} zur manuellen Prüfung erhalten. Ursache: ${error.message}`); }
    }
    await rm(target, { recursive: true, force: true });
    throw error;
  }
}
function outsideProject(path) {
  const rel = relative(root, path);
  if (!rel || (!rel.startsWith('..' + (process.platform === 'win32' ? '\\' : '/')) && rel !== '..' && !isAbsolute(rel))) throw new Error('Sicherung/Restore außerhalb des Projektordners ablegen.');
  return path;
}
async function assertDefaultConfig() {
  if ((process.env.CF_DEPLOYMENT ?? 'local') !== 'local') throw new Error('Lokales Backup-Werkzeug nicht für Staging zugelassen.');
  for (const key of ['DATABASE_URL', 'CF_MEDIA_DIR']) if (process.env[key]) throw new Error(`${key} gesetzt. Dieses Werkzeug unterstützt nur die lokale Standardinstallation.`);
  for (const dir of [root, join(root, 'apps/studio')]) for (const name of ['.env', '.env.local', '.env.development', '.env.development.local', '.env.production', '.env.production.local']) {
    if (await statIfExists(join(dir, name))) throw new Error(`Eigene Env-Datei gefunden (${name}). Standardkonfiguration manuell prüfen; Sicherung abgebrochen.`);
  }
}
async function main() {
  const [command, arg, destination, extra] = process.argv.slice(2);
  const stamp = new Date().toISOString().replaceAll(':', '-');
  if (extra || !['create', 'verify', 'restore-copy'].includes(command) || (command !== 'create' && !arg) || (command !== 'restore-copy' && destination)) throw new Error('Aufruf: create [Ordner] | verify Ordner | restore-copy Ordner [Zielordner]');
  if (command === 'verify') {
    const result = await verifyBackup(resolve(arg));
    console.log(`Backup OK: ${result.files.length} Dateien mit SHA-256 geprüft.`);
    return;
  }
  await assertDefaultConfig();
  if (command === 'create') {
    const path = outsideProject(resolve(arg || join(root, '..', 'contentforge-data-backups', stamp)));
    await createBackup(path);
    console.log('Sicherung erstellt: ' + path);
  } else {
    const target = outsideProject(resolve(destination || join(root, '..', 'contentforge-restores', stamp)));
    const result = await restoreCopy(resolve(arg), target);
    console.log('Wiederherstellung in separater Datenbank abgeschlossen:', JSON.stringify(result, null, 2));
    console.log('Originaldatenbank unverändert. Anleitung: docs/backup-restore.md');
  }
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main().catch(error => { console.error(error.message); process.exitCode = 1; });
