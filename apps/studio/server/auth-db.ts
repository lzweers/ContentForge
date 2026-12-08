import {databaseUrl} from './deployment.ts';
import { Pool } from 'pg';
import { AuthError, readSessionCookie } from './auth.ts';
import { WorkspaceAuthStore } from './workspace-auth.ts';
import { assertLocalRequest } from './media-store.ts';
const globalDb=globalThis as typeof globalThis & {cfAuthPool?:Pool;cfAuthMigration?:Promise<void>};
export async function authStore(){
 const pool=globalDb.cfAuthPool??=new Pool({connectionString:databaseUrl(),max:2,connectionTimeoutMillis:3000});
 const store=new WorkspaceAuthStore((sql,params)=>pool.query(sql,params));
 try{await (globalDb.cfAuthMigration??=store.migrate());}catch(e){globalDb.cfAuthMigration=undefined;throw e;}
 return store;
}
export function assertAuthOrigin(request:Request){
 assertLocalRequest(request);
 if(request.headers.get('sec-fetch-site')==='same-site')throw new AuthError('Fremder Ursprung nicht erlaubt.',403);
}
export async function requireSession(request:Request){
 assertAuthOrigin(request);
 const token=readSessionCookie(request);
 if(!token)throw new AuthError('Anmeldung erforderlich.',401);
 const principal=await (await authStore()).principal(token);
 if(!principal)throw new AuthError('Anmeldung erforderlich.',401);
 const expected=request.headers.get('x-cf-account')??(new URL(request.url).pathname==='/api/media'?new URL(request.url).searchParams.get('account'):null);
 if(expected!==null&&expected!==principal.username)throw new AuthError('Konto gewechselt. Bitte Seite neu laden.',409);
 return principal;
}
