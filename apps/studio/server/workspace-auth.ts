import {randomBytes} from 'node:crypto';
import {AuthError,AuthStore,sessionSeconds,tokenDigest,validPassword,verifyPassword} from './auth.ts';
import {localOwner,principalOf,validName,validRole,type Principal,type Role} from './permissions.ts';
import type {Query} from './project-store.ts';
export const workspaceMigration=`CREATE TABLE IF NOT EXISTS cf_workspace_accounts (
 username text PRIMARY KEY CHECK(username ~ '^[a-z][a-z0-9-]{0,31}$' AND username <> 'owner'),
 workspace text NOT NULL CHECK(workspace ~ '^[a-z][a-z0-9-]{0,31}$'),
 role text NOT NULL CHECK(role IN ('owner','developer','editor','publisher')),
 password_hash text NOT NULL, credential_id text NOT NULL, disabled boolean NOT NULL DEFAULT false
);
CREATE TABLE IF NOT EXISTS cf_workspace_sessions (
 token_hash text PRIMARY KEY, username text NOT NULL REFERENCES cf_workspace_accounts(username) ON DELETE CASCADE,
 credential_tag text NOT NULL, expires_at timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS cf_workspace_sessions_expiry ON cf_workspace_sessions(expires_at);`;
const tokenPattern=/^[A-Za-z0-9_-]{43}$/;
export class WorkspaceAuthStore extends AuthStore {
 private readonly db:Query;
 constructor(db:Query){super(db);this.db=db;}
 async migrate(){await super.migrate();await this.db(workspaceMigration);}
 async provision(username:string,workspace:string,role:Role,hash:string){
  if(!validName(username)||username==='owner'||!validName(workspace)||!validRole(role))throw new AuthError('Ungültiges Konto, Workspace oder Rolle.',400);
  const r=await this.db('INSERT INTO cf_workspace_accounts(username,workspace,role,password_hash,credential_id) VALUES($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING RETURNING username',[username,workspace,role,hash,randomBytes(16).toString('hex')]);
  if(!r.rows.length)throw new AuthError('Konto existiert bereits.',409);
 }
 async resetAccount(username:string,hash:string){
  const r=await this.db('UPDATE cf_workspace_accounts SET password_hash=$2,credential_id=$3,disabled=false WHERE username=$1 RETURNING username',[username,hash,randomBytes(16).toString('hex')]);if(!r.rows.length)throw new AuthError('Konto nicht gefunden.',404);
 }
 async disableAccount(username:string){
  const r=await this.db('UPDATE cf_workspace_accounts SET disabled=true,credential_id=$2 WHERE username=$1 RETURNING username',[username,randomBytes(16).toString('hex')]);if(!r.rows.length)throw new AuthError('Konto nicht gefunden.',404);
 }
 async accounts(){return (await this.db('SELECT username,workspace,role,disabled FROM cf_workspace_accounts ORDER BY workspace,username')).rows;}
 async loginAccount(username:string,password:string){
  if(username==='owner')return super.login(password);
  if(!validName(username)||!validPassword(password))throw new AuthError('Ungültige Anmeldung.',400);
  await this.checkLoginLimit();
  const row=(await this.db('SELECT username,workspace,role,password_hash,credential_id,disabled FROM cf_workspace_accounts WHERE username=$1',[username])).rows[0];
  // Use the same error for unknown, disabled and invalid credentials.
  if(!row||row.disabled||!await verifyPassword(password,String(row.password_hash)))throw new AuthError('Anmeldung fehlgeschlagen.',401);
  const token=randomBytes(32).toString('base64url');
  await this.db('DELETE FROM cf_workspace_sessions WHERE expires_at<=now()');
  const inserted=await this.db(`WITH account AS (SELECT username FROM cf_workspace_accounts WHERE username=$1 AND credential_id=$3 AND NOT disabled FOR UPDATE)
 INSERT INTO cf_workspace_sessions(token_hash,username,credential_tag,expires_at) SELECT $2,username,$3,now()+($4::integer * interval '1 second') FROM account RETURNING token_hash`,[username,tokenDigest(token),String(row.credential_id),sessionSeconds]);
  if(!inserted.rows.length)throw new AuthError('Anmeldung fehlgeschlagen.',401);
  return token;
 }
 async principal(token:string|null):Promise<Principal|null>{
  if(!token||!tokenPattern.test(token))return null;
  if(await super.authenticated(token))return localOwner;
  const row=(await this.db('SELECT a.username,a.workspace,a.role FROM cf_workspace_sessions s JOIN cf_workspace_accounts a ON a.username=s.username WHERE s.token_hash=$1 AND s.expires_at>now() AND s.credential_tag=a.credential_id AND NOT a.disabled',[tokenDigest(token)])).rows[0];
  return row?principalOf(row):null;
 }
 async logout(token:string|null){await super.logout(token);if(token&&tokenPattern.test(token))await this.db('DELETE FROM cf_workspace_sessions WHERE token_hash=$1',[tokenDigest(token)]);}
}
