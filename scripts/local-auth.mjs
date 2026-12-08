import {databaseUrl} from '../apps/studio/server/deployment.ts';
import { Pool } from 'pg';
import { AuthStore, generatePassword, hashPassword } from '../apps/studio/server/auth.ts';
const action=process.argv[2];
if(!['setup','reset'].includes(action)){console.error('Use npm run auth:setup or npm run auth:reset.');process.exit(1);}
// CLI requires local OS/DB access. No public registration, no password in arguments or env.
const pool=new Pool({connectionString:databaseUrl(),connectionTimeoutMillis:3000,max:1});
try{
 const store=new AuthStore((sql,params)=>pool.query(sql,params));await store.migrate();
 const password=generatePassword(), hash=await hashPassword(password);
 if(action==='setup')await store.setup(hash);else await store.reset(hash);
 console.log('Local Owner password (shown once; save in a password manager):\n'+password+'\nDo not share or commit this password.');
 if(action==='reset')console.log('Previous sessions are invalidated.');
}catch(e){console.error(e instanceof Error?e.message:'Authentication setup failed.');process.exitCode=1;}
finally{await pool.end();}
