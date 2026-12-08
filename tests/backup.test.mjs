import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { createBackup, verifyBackup, restoreCopy } from '../scripts/local-backup.mjs';
const dump = Buffer.concat([Buffer.from('PGDMP'), Buffer.from([0,255,1,13,10])]); // fake archive for file-layer tests, not a real pg_dump
async function fixture(t) {
  const dir = await mkdtemp(join(tmpdir(), 'cf-backup-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const source = join(dir, 'source');
  const bytes = Buffer.from([0,255,10,4]);
  const id = createHash('sha256').update(bytes).digest('hex');
  await mkdir(join(source,id), { recursive: true });
  await writeFile(join(source,id,'image.bin'), bytes);
  await writeFile(join(source,id,'meta.json'), JSON.stringify({ id, bytes: bytes.length, archived: true }));
  const target = join(dir,'backup');
  const calls = [];
  const run = async (args, options = {}) => {
    calls.push(args);
    if (args[0] === 'pg_dump') await writeFile(options.output, dump);
    if (args[0] === 'pg_restore') assert.deepEqual(await readFile(options.input), dump);
  };
  return {dir,source,id,target,calls,run};
}
test('rc1: backup preserves binary dump, image bytes, metadata and archive status', async t => {
  const f = await fixture(t);
  await createBackup(f.target, f);
  const manifest = await verifyBackup(f.target);
  assert.equal(manifest.files.length,3);
  assert.deepEqual(await readFile(join(f.target,'database.dump')),dump);
  assert.deepEqual(await readFile(join(f.target,'media',f.id,'meta.json')),await readFile(join(f.source,f.id,'meta.json')));
});
test('rc1: altered database dump cannot pass verification', async t => {
  const f=await fixture(t); await createBackup(f.target,f);
  await writeFile(join(f.target,'database.dump'),Buffer.from('PGDMP changed'));
  await assert.rejects(verifyBackup(f.target),/Prüfsumme/);
});
test('rc1: corrupt source image aborts and removes staging folder', async t => {
  const f=await fixture(t); await writeFile(join(f.source,f.id,'image.bin'),'bad');
  await assert.rejects(createBackup(f.target,f),/Medienintegrität/);
  assert.deepEqual(await readdir(f.dir),['source']);
});
test('rc1: existing destination cannot be overwritten', async t => {
  const f=await fixture(t); await mkdir(f.target); await writeFile(join(f.target,'sentinel'),'keep');
  await assert.rejects(createBackup(f.target,f),/existiert bereits/);
  assert.equal(await readFile(join(f.target,'sentinel'),'utf8'),'keep'); assert.equal(f.calls.length,0);
});
test('rc1: manifest paths cannot redirect file reads', async t => {
  const f=await fixture(t); const manifest=await createBackup(f.target,f);
  manifest.files[0].path='../other'; await writeFile(join(f.target,'manifest.json'),JSON.stringify(manifest));
  await assert.rejects(verifyBackup(f.target),/Prüfsumme oder Dateiliste/);
});
test('rc1: restore uses separate database and independent media copy', async t => {
  const f=await fixture(t); await createBackup(f.target,f);
  const result=await restoreCopy(f.target,join(f.dir,'restored'),f);
  assert.match(result.database,/^cf_restore_[a-f0-9]{32}$/);
  assert.deepEqual(f.calls[1],['createdb','-U','contentforge',result.database]);
  assert.equal(f.calls[2][4],result.database); assert.ok(f.calls[2].includes('--single-transaction'));
  assert.equal((await verifyBackup(join(f.dir,'restored'))).files.length,3);
  await assert.rejects(restoreCopy(f.target,join(f.dir,'other'),{...f,database:'contentforge'}),/Nur neue/);
});
test('rc1: failed restore removes only its own new database and directory', async t => {
  const f=await fixture(t); await createBackup(f.target,f);
  const run=async (args,opts)=>{await f.run(args,opts);if(args[0]==='pg_restore')throw new Error('test failure');};
  await assert.rejects(restoreCopy(f.target,join(f.dir,'restored'),{run}),/test failure/);
  assert.equal(f.calls.at(-1)[0],'dropdb');assert.match(f.calls.at(-1).at(-1),/^cf_restore_/);
  assert.deepEqual((await readdir(f.dir)).sort(),['backup','source']);
});
test('rc1: failed dump does not create apparently successful backup', async t => {
  const f=await fixture(t);
  await assert.rejects(createBackup(f.target,{...f,run:async()=>{throw new Error('database offline');}}),/offline/);
  assert.deepEqual(await readdir(f.dir),['source']);
});
test('rc1: empty media library is backed up as empty directory', async t => {
  const f=await fixture(t);await rm(f.source,{recursive:true});await createBackup(f.target,f);
  assert.equal((await verifyBackup(f.target)).files.length,1);
  assert.deepEqual(await readdir(join(f.target,'media')),[]);
});
test('alpha2: scoped workspace media survives backup and restore, without mixing personal assets',async t=>{
 const f=await fixture(t);const scoped=join(f.source,'workspace-demo',f.id);await mkdir(scoped,{recursive:true});
 await writeFile(join(scoped,'image.bin'),await readFile(join(f.source,f.id,'image.bin')));
 await writeFile(join(scoped,'meta.json'),JSON.stringify({id:f.id,bytes:4,name:'demo'}));
 await createBackup(f.target,f);const manifest=await verifyBackup(f.target);assert.equal(manifest.version,2);assert.equal(manifest.files.length,5);
 const restored=await restoreCopy(f.target,join(f.dir,'restored'),f);assert.equal(JSON.parse(await readFile(join(restored.mediaDir,'workspace-demo',f.id,'meta.json'))).name,'demo');
});
test('alpha2: legacy backup still verifies',async t=>{const f=await fixture(t);const manifest=await createBackup(f.target,f);manifest.version=1;await writeFile(join(f.target,'manifest.json'),JSON.stringify(manifest));assert.equal((await verifyBackup(f.target)).version,1);});
