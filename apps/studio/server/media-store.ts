import {assertRequestOrigin,DeploymentError} from './deployment.ts';
import { createHash, randomUUID } from 'node:crypto';
import { mkdir, readdir, readFile, writeFile, rename, rm } from 'node:fs/promises';
import { join,resolve } from 'node:path';
import {readCloudConfig,S3ImageObjects,type ImageObjects} from './cloud-objects.ts';

export type MediaAsset = { id:string; name:string; folder:string; alt:string; mime:string; bytes:number; width:number; height:number; createdAt:string; archived?:boolean };
export const MAX_ASSETS=100, MAX_BYTES=50_000_000, MAX_DATA_URL=900_000;
export class MediaError extends Error { status:number; constructor(message:string,status=400){super(message);this.status=status;} }
const validId=(id:string)=>/^[a-f0-9]{64}$/.test(id);
const clean=(value:unknown,max:number,required=false):string=>{
 if(typeof value!=='string'||value.length>max||/[\x00-\x1f\x7f]/.test(value)||required&&!value.trim())throw new MediaError('Ungültige Medien-Metadaten.');
 return value.trim();
};
function isRecord(v:unknown):v is Record<string,unknown>{return !!v&&typeof v==='object'&&!Array.isArray(v);}
// Check the actual raster signature; dimensions are supplied by the local browser encoder.
// This is not a full server-side image decoder or a production malware scanner.
function rasterMatches(mime:string,b:Buffer){return mime==='image/png'?b.length>=24&&b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))&&b.toString('ascii',12,16)==='IHDR':mime==='image/jpeg'?b.length>=4&&b[0]===255&&b[1]===216&&b[b.length-2]===255&&b[b.length-1]===217:mime==='image/webp'&&b.length>=20&&b.toString('ascii',0,4)==='RIFF'&&b.toString('ascii',8,12)==='WEBP'&&['VP8 ','VP8L','VP8X'].includes(b.toString('ascii',12,16));}
export function parseUpload(input:unknown){
 if(!isRecord(input)||typeof input.src!=='string'||input.src.length>MAX_DATA_URL)throw new MediaError('Bild zu groß oder ungültig.');
 const m=/^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/]+={0,2})$/.exec(input.src);
 if(!m)throw new MediaError('Nur PNG, JPEG oder WebP erlaubt.');
 const bytes=Buffer.from(m[2],'base64');if(bytes.toString('base64')!==m[2]||!rasterMatches(m[1],bytes))throw new MediaError('Dateiformat stimmt nicht mit Bilddaten überein.');
 const width=input.width,height=input.height;
 if(typeof width!=='number'||typeof height!=='number'||!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1||width>1600||height>1600)throw new MediaError('Ungültige Bildabmessungen.');
 const name=clean(input.name,200,true),folder=clean(input.folder??'',80),alt=clean(input.alt??'',500);
 return { bytes, meta:{id:createHash('sha256').update(bytes).digest('hex'),name,folder,alt,mime:m[1],bytes:bytes.length,width,height,createdAt:new Date().toISOString()} satisfies MediaAsset };
}
export interface MediaStore {list():Promise<MediaAsset[]>; put(input:unknown):Promise<MediaAsset>; get(id:string):Promise<{meta:MediaAsset;bytes:Buffer}>; edit(id:string,input:unknown):Promise<MediaAsset>; remove(id:string):Promise<void>}
export class LocalMediaStore implements MediaStore {
 root:string; private queue:Promise<unknown>=Promise.resolve();
 constructor(root:string,privateObjects?:ImageObjects){this.root=root;this.objects=privateObjects;}
 private readonly objects?:ImageObjects;
 get storageMode():'local'|'s3'{return this.objects?'s3':'local';}
 private path(id:string){if(!validId(id))throw new MediaError('Ungültige Medien-ID.');return join(this.root,id);}
 private serial<T>(fn:()=>Promise<T>):Promise<T>{const task=this.queue.then(fn,fn);this.queue=task.catch(()=>{});return task;}
 private async metadata(id:string):Promise<MediaAsset>{const path=this.path(id);try{return JSON.parse(await readFile(join(path,'meta.json'),'utf8')) as MediaAsset;}catch(e){if((e as NodeJS.ErrnoException).code==='ENOENT')throw new MediaError('Medium nicht gefunden.',404);throw e;}}
 async list(){await mkdir(this.root,{recursive:true});const entries=await readdir(this.root,{withFileTypes:true});const assets=await Promise.all(entries.filter(e=>e.isDirectory()&&validId(e.name)).map(e=>this.metadata(e.name)));return assets.sort((a,b)=>b.createdAt.localeCompare(a.createdAt)||a.id.localeCompare(b.id));}
 put(input:unknown){return this.serial(async()=>{const {meta,bytes}=parseUpload(input);const assets=await this.list();const old=assets.find(a=>a.id===meta.id);if(old){if(this.objects)await this.objects.put(meta.id,bytes);if(old.archived){const next={...old,archived:false};await this.writeMeta(next);return next;}return old;}
  if(assets.length>=MAX_ASSETS||assets.reduce((n,a)=>n+a.bytes,0)+bytes.length>MAX_BYTES)throw new MediaError('Lokales Medienlimit erreicht (100 Bilder / 50 MB).',413);
  if(this.objects)await this.objects.put(meta.id,bytes);
  const stage=join(this.root,'.tmp-'+randomUUID());await mkdir(stage);try{await writeFile(join(stage,'image.bin'),bytes,{flag:'wx'});await writeFile(join(stage,'meta.json'),JSON.stringify(meta),{flag:'wx'});await rename(stage,this.path(meta.id));}finally{await rm(stage,{recursive:true,force:true});}return meta;
 });}
 async get(id:string){const meta=await this.metadata(id);return {meta,bytes:this.objects?await this.objects.get(id,meta.bytes):await readFile(join(this.path(id),'image.bin'))};}
 edit(id:string,input:unknown){return this.serial(async()=>{if(!isRecord(input))throw new MediaError('Ungültige Metadaten.');const old=await this.metadata(id);const meta={...old,name:clean(input.name,200,true),folder:clean(input.folder??'',80),alt:clean(input.alt??'',500)};const path=this.path(id),tmp=join(path,'.meta-'+randomUUID());try{await writeFile(tmp,JSON.stringify(meta),{flag:'wx'});await rename(tmp,join(path,'meta.json'));}finally{await rm(tmp,{force:true});}return meta;});}
 private async writeMeta(meta:MediaAsset){const path=this.path(meta.id),tmp=join(path,'.meta-'+randomUUID());try{await writeFile(tmp,JSON.stringify(meta),{flag:'wx'});await rename(tmp,join(path,'meta.json'));}finally{await rm(tmp,{force:true});}}
 archive(id:string,archived=true){return this.serial(async()=>{const meta={...await this.metadata(id),archived};await this.writeMeta(meta);return meta;});}
 remove(id:string){return this.serial(async()=>{await this.metadata(id);const path=this.path(id),trash=join(this.root,'.deleted-'+randomUUID());await rename(path,trash);await rm(trash,{recursive:true,force:true});});}
}
// Host and origin validation is shared with the deployment policy.
export function assertLocalRequest(request:Request){
 try{assertRequestOrigin(request);}catch(e){if(e instanceof DeploymentError)throw new MediaError(e.message,e.status);throw e;}
}
export async function boundedJson(request:Request):Promise<unknown>{
 const max=MAX_DATA_URL+4096;const length=Number(request.headers.get('content-length'));if(length>max)throw new MediaError('Upload zu groß.',413);
 if(!request.headers.get('content-type')?.toLowerCase().startsWith('application/json'))throw new MediaError('JSON erforderlich.',415);
 const reader=request.body?.getReader();if(!reader)throw new MediaError('Anfrage leer.');const parts:Uint8Array[]=[];let size=0;
 try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>max){await reader.cancel();throw new MediaError('Upload zu groß.',413);}parts.push(value);}}finally{reader.releaseLock();}
 try{return JSON.parse(Buffer.concat(parts).toString('utf8')) as unknown;}catch{throw new MediaError('Ungültiges JSON.');}
}

/** Single local store shared across route handlers. */
export function localMediaStore(){const g=globalThis as typeof globalThis & {cfLocalMediaStore?:LocalMediaStore};return g.cfLocalMediaStore??=new LocalMediaStore(resolve(process.env.CF_MEDIA_DIR||'.contentforge-data/media'));}
/** Workspace IDs are server-derived; personal retains the original filesystem layout. */
export function workspaceMediaStore(workspace:string){
 if(!/^[a-z][a-z0-9-]{0,31}$/.test(workspace))throw new MediaError('Ungültiger Workspace.',403);
 const config=readCloudConfig();
 if(workspace==='personal'&&!config)return localMediaStore();
 const g=globalThis as typeof globalThis & {cfWorkspaceMediaStores?:Map<string,LocalMediaStore>};
 const root=workspace==='personal'?localMediaStore().root:join(localMediaStore().root,'workspace-'+workspace),stores=g.cfWorkspaceMediaStores??=new Map();
 const key=(config?'s3:':'local:')+root;
 let store=stores.get(key);if(!store){store=new LocalMediaStore(root,config?new S3ImageObjects(config,workspace):undefined);stores.set(key,store);}return store;
}
export async function assertMediaReferences(ids:string[],store=localMediaStore()){if(!ids.length)return;const available=new Set((await store.list()).map(a=>a.id));for(const id of ids)if(!available.has(id))throw new MediaError('Referenziertes Medium fehlt: '+id.slice(0,12)+'. Bitte das Bild erneut auswählen.',400);}
