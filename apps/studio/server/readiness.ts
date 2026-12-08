import {access,lstat,readFile} from 'node:fs/promises';
import {constants} from 'node:fs';
import {dirname,join} from 'node:path';
import {deployment,type Deployment} from './deployment.ts';
import {Pool} from 'pg';
// Explicitly provision the persistent disk before staging; never silently create an empty store.
export async function checkDisk(config:Deployment){
 if(config.mode==='local')return;
 const path=config.mediaDir!,parent=dirname(path);
 for(const dir of [parent,path]){const stat=await lstat(dir);if(!stat.isDirectory()||stat.isSymbolicLink())throw new Error('Invalid media directory');}
 const marker=join(parent,'.cf-staging-disk');const stat=await lstat(marker);
 if(!stat.isFile()||stat.isSymbolicLink()||stat.size>64||await readFile(marker,'utf8')!=='contentforge-staging-v1\n')throw new Error('Missing disk marker');
 await access(path,constants.R_OK|constants.W_OK);
}
const globalDb=globalThis as typeof globalThis & {cfHealthPool?:Pool};
export async function checkDatabase(config:Deployment){
 const pool=globalDb.cfHealthPool??=new Pool({connectionString:config.databaseUrl,max:1,connectionTimeoutMillis:1500,query_timeout:1500,statement_timeout:1500,idleTimeoutMillis:10000});
 await pool.query('SELECT 1');
}
export async function readiness(config=deployment(),db=checkDatabase,disk=checkDisk){await Promise.all([db(config),disk(config)]);}
