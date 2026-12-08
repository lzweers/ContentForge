import {readdir,lstat} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {LocalMediaStore} from '../apps/studio/server/media-store.ts';
import {readCloudConfig,S3ImageObjects,sha256} from '../apps/studio/server/cloud-objects.ts';

// Run with Studio stopped. No local files or metadata are deleted or changed.
export async function syncMedia(root,config,action,report=()=>{},factory=w=>new S3ImageObjects(config,w)){
 if(!['sync','check'].includes(action))throw new Error('Ungültiger Befehl.');
 const stat=await lstat(root).catch(e=>{if(e.code==='ENOENT')return null;throw e;});
 if(!stat)return {workspaces:0,assets:0};
 if(!stat.isDirectory()||stat.isSymbolicLink())throw new Error('Ungültiger Medienordner.');
 const entries=await readdir(root,{withFileTypes:true});
 const workspaces=[['personal',root],...entries.filter(e=>/^workspace-[a-z][a-z0-9-]{0,31}$/.test(e.name)).map(e=>{if(!e.isDirectory()||e.isSymbolicLink()||e.name==='workspace-personal')throw new Error('Ungültiger Workspace-Medienordner.');return [e.name.slice(10),join(root,e.name)];})];
 let count=0;
 for(const [workspace,path] of workspaces){
  const local=new LocalMediaStore(path),remote=factory(workspace);
  for(const meta of await local.list()){
   for(const name of ['meta.json','image.bin']){const file=await lstat(join(path,meta.id,name));if(!file.isFile()||file.isSymbolicLink()||file.size>(name==='meta.json'?16_384:675_000))throw new Error('Ungültige lokale Mediendatei.');}
   const {bytes}=await local.get(meta.id);
   if(meta.id!==sha256(bytes)||meta.bytes!==bytes.length)throw new Error('Lokale Bildintegrität verletzt: '+workspace+'/'+meta.id);
   if(action==='sync')await remote.put(meta.id,bytes);else await remote.get(meta.id,meta.bytes);
   count++;report(workspace,meta.id);
  }
 }
 return {workspaces:workspaces.length,assets:count};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{
  const action=process.argv[2];if(process.argv.length!==3||!['sync','check'].includes(action))throw new Error('media:cloud:sync | media:cloud:check');
  const config=readCloudConfig();if(!config)throw new Error('CF_MEDIA_MODE=s3 und CF_S3_* konfigurieren.');
  const studio=fileURLToPath(new URL('../apps/studio/',import.meta.url));
  const root=resolve(studio,process.env.CF_MEDIA_DIR||'.contentforge-data/media');
  const result=await syncMedia(root,config,action,(w,id)=>console.log(`${action}: ${w}/${id.slice(0,12)} OK`));
  console.log(`${result.assets} Medien in ${result.workspaces} Workspace(s) ${action==='sync'?'übertragen und verifiziert':'verifiziert'}.`);
  if(!result.assets)console.log('Keine lokalen Medien vorhanden; keine Verbindung zum Bucket geprüft.');
 }catch(e){console.error(e.message);process.exitCode=1;}
}
