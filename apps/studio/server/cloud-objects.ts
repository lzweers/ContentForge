import {createHash,createHmac} from 'node:crypto';

// Private, content-addressed image objects. No bucket listing, ACLs or public URLs.
export type CloudConfig={endpoint:URL;bucket:string;region:string;prefix:string;accessKey:string;secretKey:string;sessionToken?:string};
export class CloudError extends Error {constructor(message='Cloud-Medienspeicher nicht verfügbar.'){super(message);this.name='CloudError';}}
export const sha256=(v:Buffer|string)=>createHash('sha256').update(v).digest('hex');
const hmac=(k:Buffer|string,v:string)=>createHmac('sha256',k).update(v).digest();
const workspacePattern=/^[a-z][a-z0-9-]{0,31}$/;
const idPattern=/^[a-f0-9]{64}$/;
const MAX_OBJECT=675_000;

export function readCloudConfig(env:NodeJS.ProcessEnv=process.env):CloudConfig|null {
 const mode=env.CF_MEDIA_MODE??'local';
 if(mode==='local')return null;
 if(mode!=='s3')throw new CloudError('Ungültiger CF_MEDIA_MODE.');
 const {CF_S3_ENDPOINT:endpoint,CF_S3_BUCKET:bucket,CF_S3_REGION:region,CF_S3_PREFIX:prefix,CF_S3_ACCESS_KEY:accessKey,CF_S3_SECRET_KEY:secretKey,CF_S3_SESSION_TOKEN:sessionToken}=env;
 let url:URL;try{url=new URL(endpoint??'');}catch{throw new CloudError('CF_S3_ENDPOINT fehlt oder ist ungültig.');}
 if(url.username||url.password||url.search||url.hash||url.pathname!=='/'||!(url.protocol==='https:'||url.protocol==='http:'&&['127.0.0.1','localhost','[::1]'].includes(url.hostname)))throw new CloudError('S3-Endpunkt muss eine HTTPS-Origin sein (HTTP nur auf Loopback).');
 if(!bucket||!/^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/.test(bucket)||!region||!/^[a-z0-9-]{1,40}$/.test(region)||!prefix||!/^([a-z0-9][a-z0-9-]{0,62})(\/[a-z0-9][a-z0-9-]{0,62}){0,3}$/.test(prefix))throw new CloudError('CF_S3_BUCKET, CF_S3_REGION und ein installationsspezifischer CF_S3_PREFIX sind erforderlich.');
 if(!accessKey||!/^[A-Za-z0-9_-]{1,128}$/.test(accessKey)||!secretKey||secretKey.length>512||/[\x00-\x20\x7f]/.test(secretKey)||sessionToken&&(/[\x00-\x20\x7f]/.test(sessionToken)||sessionToken.length>8192))throw new CloudError('S3-Zugangsdaten fehlen oder sind ungültig.');
 return {endpoint:url,bucket,region,prefix,accessKey,secretKey,sessionToken};
}

// Signature V4, fixed path-style requests and no query parameters. The URI is
// constructed exclusively from validated ASCII identifiers by objectUrl().
export function signS3(method:'GET'|'PUT',url:URL,credentials:Pick<CloudConfig,'region'|'accessKey'|'secretKey'|'sessionToken'>,body:Buffer,now=new Date(),extra:Record<string,string>={}):Record<string,string>{
 const date=now.toISOString().replace(/[:-]|\.\d{3}/g,'');const day=date.slice(0,8),scope=`${day}/${credentials.region}/s3/aws4_request`;
 const headers:Record<string,string>={...extra,host:url.host,'x-amz-date':date,'x-amz-content-sha256':sha256(body)};
 if(credentials.sessionToken)headers['x-amz-security-token']=credentials.sessionToken;
 const names=Object.keys(headers).sort(),signed=names.join(';');
 const canonical=[method,url.pathname,'',names.map(n=>`${n}:${headers[n].trim().replace(/\s+/g,' ')}\n`).join(''),signed,sha256(body)].join('\n');
 const key=hmac(hmac(hmac(hmac('AWS4'+credentials.secretKey,day),credentials.region),'s3'),'aws4_request');
 const signature=hmac(key,['AWS4-HMAC-SHA256',date,scope,sha256(canonical)].join('\n')).toString('hex');
 return {...headers,authorization:`AWS4-HMAC-SHA256 Credential=${credentials.accessKey}/${scope},SignedHeaders=${signed},Signature=${signature}`};
}
export interface ImageObjects {put(id:string,bytes:Buffer):Promise<void>;get(id:string,size:number):Promise<Buffer>}
export class S3ImageObjects implements ImageObjects {
 private readonly config:CloudConfig;private readonly workspace:string;private readonly transport:typeof fetch;
 constructor(config:CloudConfig,workspace:string,transport:typeof fetch=fetch){if(!workspacePattern.test(workspace))throw new CloudError('Ungültiger Workspace.');this.config=config;this.workspace=workspace;this.transport=transport;}
 private objectUrl(id:string){if(!idPattern.test(id))throw new CloudError('Ungültige Medien-ID.');return new URL(`/${this.config.bucket}/${this.config.prefix}/${this.workspace}/${id}/image.bin`,this.config.endpoint);}
 private async request(method:'GET'|'PUT',id:string,body:Buffer=Buffer.alloc(0)){
  const url=this.objectUrl(id),headers=signS3(method,url,this.config,body);
  try{return await this.transport(url,{method,headers,body:method==='PUT'?new Uint8Array(body):undefined,redirect:'error',cache:'no-store',signal:AbortSignal.timeout(15_000)});}catch{throw new CloudError();}
 }
 async put(id:string,bytes:Buffer){
  if(bytes.length<1||bytes.length>MAX_OBJECT||sha256(bytes)!==id)throw new CloudError('Lokale Bildintegrität verletzt.');
  const response=await this.request('PUT',id,bytes);await response.body?.cancel();if(!response.ok)throw new CloudError(`Cloud-Upload fehlgeschlagen (HTTP ${response.status}).`);
  // Read back and verify before the local index makes a new object visible.
  await this.get(id,bytes.length);
 }
 async get(id:string,size:number){
  if(!Number.isSafeInteger(size)||size<1||size>MAX_OBJECT)throw new CloudError('Ungültige Mediengröße.');
  const response=await this.request('GET',id);
  if(!response.ok||!response.body){await response.body?.cancel();throw new CloudError(`Cloud-Medium nicht verfügbar (HTTP ${response.status}).`);}
  const reader=response.body.getReader(),chunks:Uint8Array[]=[];let total=0;
  try{while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>size){await reader.cancel();throw new CloudError('Cloud-Medienintegrität verletzt.');}chunks.push(value);}}
  catch(e){if(e instanceof CloudError)throw e;throw new CloudError();}finally{reader.releaseLock();}
  const bytes=Buffer.concat(chunks);if(bytes.length!==size||sha256(bytes)!==id)throw new CloudError('Cloud-Medienintegrität verletzt.');return bytes;
 }
}
