import {deployment} from './deployment.ts';
import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import type { Query } from './project-store.ts';

// Local, single-owner authentication. Public deployment and tenant isolation are not supported.
export const sessionCookie = 'cf_local_session';
export const sessionSeconds = 12 * 60 * 60;
const passwordLimit = 256;
export const authMigration = `CREATE TABLE IF NOT EXISTS cf_local_owner (
 id integer PRIMARY KEY CHECK (id=1), password_hash text NOT NULL, credential_id text NOT NULL
);
CREATE TABLE IF NOT EXISTS cf_local_sessions (
 token_hash text PRIMARY KEY, owner_id integer NOT NULL REFERENCES cf_local_owner(id) ON DELETE CASCADE,
 credential_tag text NOT NULL, expires_at timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS cf_local_sessions_expiry ON cf_local_sessions(expires_at);
CREATE TABLE IF NOT EXISTS cf_local_login_limit (
 id integer PRIMARY KEY CHECK (id=1), window_start timestamptz NOT NULL, attempts integer NOT NULL
);`;
export class AuthError extends Error {
 readonly status:number;
 constructor(message:string,status:number){super(message);this.status=status;}
}
function derive(password:string,salt:Buffer):Promise<Buffer>{
 return new Promise((resolve,reject)=>scrypt(password,salt,64,{N:32768,r:8,p:3,maxmem:64*1024*1024},(err,key)=>err?reject(err):resolve(key)));
}
export function validPassword(value:unknown):value is string{return typeof value==='string'&&value.length>=1&&value.length<=passwordLimit&&Buffer.byteLength(value)<=1024;}
export function generatePassword(){return randomBytes(24).toString('base64url');}
export async function hashPassword(password:string){
 if(!validPassword(password)||password.length<16)throw new AuthError('Passwort zu kurz oder ungültig.',400);
 const salt=randomBytes(16);return `scrypt-v1:${salt.toString('hex')}:${(await derive(password,salt)).toString('hex')}`;
}
export async function verifyPassword(password:string,encoded:string){
 if(!validPassword(password))return false;
 const match=/^scrypt-v1:([a-f0-9]{32}):([a-f0-9]{128})$/.exec(encoded);if(!match)return false;
 const actual=await derive(password,Buffer.from(match[1],'hex'));
 return timingSafeEqual(actual,Buffer.from(match[2],'hex'));
}
const tokenPattern=/^[A-Za-z0-9_-]{43}$/;
export function tokenDigest(token:string){return createHash('sha256').update(token).digest('hex');}
export function readSessionCookie(request:Request){
 const matches=(request.headers.get('cookie')??'').split(';').map(x=>x.trim()).filter(x=>x.startsWith(sessionCookie+'='));
 if(matches.length!==1)return null;
 const token=matches[0].slice(sessionCookie.length+1);return tokenPattern.test(token)?token:null;
}
export function cookieHeader(token:string|null){return `${sessionCookie}=${token??''}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${token?sessionSeconds:0}${deployment().mode==='staging'?'; Secure':''}`;}
export class AuthStore {
 private readonly query:Query;
 constructor(query:Query){this.query=query;}
 async migrate(){await this.query(authMigration);}
 async initialized(){return !!(await this.query('SELECT id FROM cf_local_owner WHERE id=1')).rows[0];}
 async setup(passwordHash:string){const result=await this.query('INSERT INTO cf_local_owner(id,password_hash,credential_id) VALUES(1,$1,$2) ON CONFLICT DO NOTHING RETURNING id',[passwordHash,randomBytes(16).toString('hex')]);if(!result.rows.length)throw new AuthError('Owner bereits eingerichtet. Für Passwortwechsel auth:reset verwenden.',409);}
 async reset(passwordHash:string){
  // One statement, atomic: update the credential and revoke all sessions. The login
  // insert below also checks the observed credential under the owner row lock.
  const result=await this.query('WITH changed AS (UPDATE cf_local_owner SET password_hash=$1,credential_id=$2 WHERE id=1 RETURNING id), revoked AS (DELETE FROM cf_local_sessions WHERE owner_id IN (SELECT id FROM changed)) SELECT id FROM changed',[passwordHash,randomBytes(16).toString('hex')]);
  if(!result.rows.length)throw new AuthError('Owner noch nicht eingerichtet. auth:setup verwenden.',409);
 }
 protected async checkLoginLimit(){
  const limit=await this.query(`INSERT INTO cf_local_login_limit(id,window_start,attempts) VALUES(1,now(),1)
 ON CONFLICT(id) DO UPDATE SET window_start=CASE WHEN cf_local_login_limit.window_start<=now()-interval '5 minutes' THEN now() ELSE cf_local_login_limit.window_start END,
 attempts=CASE WHEN cf_local_login_limit.window_start<=now()-interval '5 minutes' THEN 1 ELSE least(cf_local_login_limit.attempts+1,9) END RETURNING attempts`);
  if(Number(limit.rows[0]?.attempts)>8||!limit.rows[0])throw new AuthError('Zu viele Anmeldeversuche. Bitte in fünf Minuten erneut versuchen.',429);
 }
 async login(password:string){
  if(!validPassword(password))throw new AuthError('Ungültige Anmeldung.',400);
  await this.checkLoginLimit();
  const owner=(await this.query('SELECT password_hash,credential_id FROM cf_local_owner WHERE id=1')).rows[0];
  if(!owner)throw new AuthError('Owner nicht eingerichtet. Im Terminal npm run auth:setup ausführen.',409);
  const hash=String(owner.password_hash);
  if(!await verifyPassword(password,hash))throw new AuthError('Anmeldung fehlgeschlagen.',401);
  const token=randomBytes(32).toString('base64url');
  await this.query('DELETE FROM cf_local_sessions WHERE expires_at<=now()');
  const inserted=await this.query(`WITH owner AS (SELECT id FROM cf_local_owner WHERE id=1 AND credential_id=$2 FOR UPDATE)
 INSERT INTO cf_local_sessions(token_hash,owner_id,credential_tag,expires_at) SELECT $1,id,$2,now()+($3::integer * interval '1 second') FROM owner RETURNING token_hash`,[tokenDigest(token),String(owner.credential_id),sessionSeconds]);
  if(!inserted.rows.length)throw new AuthError('Anmeldung fehlgeschlagen.',401);
  return token;
 }
 async authenticated(token:string|null){if(!token||!tokenPattern.test(token))return false;return !!(await this.query('SELECT s.owner_id FROM cf_local_sessions s JOIN cf_local_owner o ON o.id=s.owner_id WHERE s.token_hash=$1 AND s.expires_at>now() AND s.credential_tag=o.credential_id',[tokenDigest(token)])).rows[0];}
 async logout(token:string|null){if(token&&tokenPattern.test(token))await this.query('DELETE FROM cf_local_sessions WHERE token_hash=$1',[tokenDigest(token)]);}
}
