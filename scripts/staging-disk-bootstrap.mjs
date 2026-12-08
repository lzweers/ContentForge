import {lstat,mkdir,readFile,readdir,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {createServer} from 'node:http';
import {fileURLToPath} from 'node:url';

// First deployment only: never launch Studio, never access a DB, never recreate a missing marker on a populated disk.
export function hasExactMount(mountInfo,path){return mountInfo.split('\n').some(line=>line.split(' ')[4]?.replace(/\\([0-7]{3})/g,(_match,octal)=>String.fromCharCode(parseInt(octal,8)))===path);}
export async function provisionDisk(root,mountInfo){
 if(!hasExactMount(mountInfo,root))throw new Error('Persistent mount not confirmed.');
 const stat=await lstat(root);if(!stat.isDirectory()||stat.isSymbolicLink())throw new Error('Invalid mount.');
 const base=join(root,'contentforge'),media=join(base,'media'),marker=join(base,'.cf-staging-disk');
 await mkdir(base,{recursive:true});const b=await lstat(base);if(!b.isDirectory()||b.isSymbolicLink())throw new Error('Invalid data path.');
 const entries=await readdir(base);
 if(entries.includes('.cf-staging-disk')){
  const m=await lstat(marker),d=await lstat(media);if(!m.isFile()||m.isSymbolicLink()||m.size>64||await readFile(marker,'utf8')!=='contentforge-staging-v1\n'||!d.isDirectory()||d.isSymbolicLink())throw new Error('Invalid existing disk.');
  return;
 }
 if(entries.some(n=>n!=='media'))throw new Error('Existing data without marker. Manual recovery required.');
 await mkdir(media,{recursive:true});const d=await lstat(media);if(!d.isDirectory()||d.isSymbolicLink()||(await readdir(media)).length)throw new Error('Existing media without marker. Manual recovery required.');
 await writeFile(marker,'contentforge-staging-v1\n',{flag:'wx',mode:0o600});
}
export function bootstrapServer(){return createServer((req,res)=>{const health=req.method==='GET'&&req.url==='/api/health';res.writeHead(health?200:503,{'Cache-Control':'no-store','Content-Type':'application/json','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify({status:health?'bootstrap-only':'unavailable'}));});}
async function main(){
 if(process.platform!=='linux'||process.env.CF_DEPLOYMENT!=='staging'||process.env.CF_STAGING_APPROVED!=='no'||process.env.CF_STAGING_BOOTSTRAP!=='yes'||process.env.CF_MEDIA_DIR!=='/var/data/contentforge/media')throw new Error('Explicit closed staging bootstrap configuration required.');
 const port=Number(process.env.PORT??10000);if(!Number.isInteger(port)||port<1||port>65535)throw new Error('Invalid port.');
 await provisionDisk('/var/data',await readFile('/proc/self/mountinfo','utf8'));
 const server=bootstrapServer();server.listen(port,'0.0.0.0');console.log('Disk marker prepared. Bootstrap-only server; Studio is NOT running.');
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1])main().catch(()=>{console.error('Bootstrap refused. Check explicit flags, actual mount and disk contents.');process.exitCode=1;});
