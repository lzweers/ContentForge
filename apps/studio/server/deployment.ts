import {readCloudConfig} from './cloud-objects.ts';
export class DeploymentError extends Error {readonly status:number;constructor(message:string,status=503){super(message);this.status=status;}}
export const localDatabase='postgresql://contentforge:contentforge_local@127.0.0.1:5435/contentforge';
export type Deployment={mode:'local'|'staging';origin?:string;databaseUrl:string;mediaDir?:string};
// Never derive a trusted origin from user-controlled forwarded headers. Staging is opt-in.
export function deployment(env:NodeJS.ProcessEnv=process.env):Deployment{
 const mode=env.CF_DEPLOYMENT??'local';
 if(mode==='local')return {mode,databaseUrl:env.DATABASE_URL??localDatabase};
 if(mode!=='staging'||env.CF_STAGING_APPROVED!=='yes')throw new DeploymentError('Staging nicht freigegeben.');
 let origin:URL,db:URL;
 try{origin=new URL(env.CF_PUBLIC_ORIGIN??'');db=new URL(env.DATABASE_URL??'');}catch{throw new DeploymentError('Staging-Konfiguration unvollständig.');}
 if(origin.protocol!=='https:'||origin.origin!==env.CF_PUBLIC_ORIGIN||origin.username||origin.password||['localhost','127.0.0.1','[::1]'].includes(origin.hostname))throw new DeploymentError('Eine feste HTTPS-Origin ist erforderlich.');
 if(!['postgres:','postgresql:'].includes(db.protocol)||!db.hostname||!db.username||!db.password||!db.pathname.slice(1)||db.password==='contentforge_local'||['localhost','127.0.0.1','[::1]'].includes(db.hostname))throw new DeploymentError('Separate Staging-Datenbank erforderlich.');
 const mediaDir=env.CF_MEDIA_DIR;
 // The Render mount is a fixed Linux path, even when validating on Windows.
 if(mediaDir!== '/var/data/contentforge/media')throw new DeploymentError('Persistenter Staging-Medienpfad erforderlich.');
 // Disk remains the authoritative metadata/copy store. Optional S3 must use HTTPS.
 const cloud=readCloudConfig(env);if(cloud&&cloud.endpoint.protocol!=='https:')throw new DeploymentError('Cloud-Speicher muss HTTPS verwenden.');
 return {mode,origin:origin.origin,databaseUrl:env.DATABASE_URL!,mediaDir};
}
export function assertRequestOrigin(request:Request,config=deployment()){
 const host=request.headers.get('host')??'';
 const origin=config.mode==='staging'?config.origin!: `http://${host}`;
 if(config.mode==='staging'?host!==new URL(origin).host:! /^(localhost|127\.0\.0\.1|\[::1\]):3002$/.test(host))throw new DeploymentError('Host nicht erlaubt.',403);
 const supplied=request.headers.get('origin'),site=request.headers.get('sec-fetch-site');
 if((supplied!==null&&supplied!==origin)||site==='cross-site'||site==='same-site')throw new DeploymentError('Fremder Ursprung nicht erlaubt.',403);
 if(!['GET','HEAD'].includes(request.method)&&supplied!==origin)throw new DeploymentError('Gültiger Ursprung erforderlich.',403);
}
export function databaseUrl(){return deployment().databaseUrl;}
