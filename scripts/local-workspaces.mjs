import {databaseUrl} from '../apps/studio/server/deployment.ts';
import {Pool} from 'pg';
import {generatePassword,hashPassword} from '../apps/studio/server/auth.ts';
import {WorkspaceAuthStore} from '../apps/studio/server/workspace-auth.ts';
import {validName,validRole} from '../apps/studio/server/permissions.ts';
const [action,username,workspace,role,...extra]=process.argv.slice(2);
if(extra.length||!(action==='list'&&!username||['reset','disable'].includes(action)&&validName(username)&&username!=='owner'&&!workspace||action==='add'&&validName(username)&&username!=='owner'&&validName(workspace)&&validRole(role))){console.error('workspace:list | workspace:add -- username workspace owner|developer|editor|publisher | workspace:reset -- username | workspace:disable -- username');process.exit(1);}
const pool=new Pool({connectionString:databaseUrl(),connectionTimeoutMillis:3000,max:1});
try{
 const store=new WorkspaceAuthStore((sql,params)=>pool.query(sql,params));await store.migrate();
 if(!await store.initialized())throw new Error('Zuerst npm run auth:setup ausführen.');
 if(action==='list')console.table([{username:'owner',workspace:'personal',role:'owner',disabled:false},...await store.accounts()]);
 else if(action==='disable'){await store.disableAccount(username);console.log('Konto deaktiviert; Sitzungen widerrufen.');}
 else {const password=generatePassword(),hash=await hashPassword(password);if(action==='add')await store.provision(username,workspace,role,hash);else await store.resetAccount(username,hash);console.log('Konto: '+username+'\nPasswort (einmalig, sicher speichern): '+password);}
}catch(e){console.error(e.message);process.exitCode=1;}finally{await pool.end();}
