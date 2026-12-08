import {spawn} from 'node:child_process';
import {createServer} from 'node:net';
import {setTimeout as delay} from 'node:timers/promises';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {deployment} from '../apps/studio/server/deployment.ts';
import {checkDisk} from '../apps/studio/server/readiness.ts';
import {Pool} from 'pg';
import {WorkspaceAuthStore} from '../apps/studio/server/workspace-auth.ts';
import {ProjectStore} from '../apps/studio/server/project-store.ts';
import {createStagingGateway,stagingSecret} from './staging-gateway.mjs';
import {hasExactMount} from './staging-disk-bootstrap.mjs';

let child,server;
try{
 const config=deployment();if(process.env.CF_STAGING_BOOTSTRAP==='yes')throw new Error('Bootstrap must be disabled');if(config.mode!=='staging')throw new Error('Staging mode required');
 const accessKey=stagingSecret(process.env.CF_STAGING_ACCESS_KEY);
 const port=Number(process.env.PORT??10000),internalPort=port===3002?3003:3002;
 if(!Number.isInteger(port)||port<1||port>65535)throw new Error('Invalid port');
 if(process.platform!=='linux'||!hasExactMount(await readFile('/proc/self/mountinfo','utf8'),'/var/data'))throw new Error('Persistent mount not confirmed');
 await checkDisk(config);
 const probe=createServer();await new Promise((resolve,reject)=>{probe.once('error',reject);probe.listen(internalPort,'127.0.0.1',resolve);});await new Promise((resolve,reject)=>probe.close(e=>e?reject(e):resolve()));
 const pool=new Pool({connectionString:config.databaseUrl,max:1,connectionTimeoutMillis:3000});
 try{const q=(sql,params)=>pool.query(sql,params);await new WorkspaceAuthStore(q).migrate();await new ProjectStore(q).migrate();}finally{await pool.end();}
 // Only the gate binds externally; Next listens on loopback. Do not pass the gate key to Next.
 const env={...process.env};delete env.CF_STAGING_ACCESS_KEY;
 child=spawn(process.execPath,[fileURLToPath(new URL('../node_modules/next/dist/bin/next',import.meta.url)),'start','--hostname','127.0.0.1','--port',String(internalPort)],{cwd:fileURLToPath(new URL('../apps/studio/',import.meta.url)),stdio:'inherit',env});
 let stopping=false;const stop=(code)=>{if(stopping)return;stopping=true;server?.close();server?.closeAllConnections();child?.kill();process.exitCode=code;};
 child.on('error',()=>stop(1));child.on('exit',()=>stop(1));
 for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>stop(0));
 let lastHealth=0,pendingHealth;
 async function health(){
  if(Date.now()-lastHealth<1000)return;
  if(!pendingHealth)pendingHealth=(async()=>{
  // Check that the actual Next server is listening as well as DB/disk readiness.
  const r=await fetch(`http://127.0.0.1:${internalPort}/api/health`,{signal:AbortSignal.timeout(2500)});
  await r.body?.cancel();if(!r.ok)throw new Error('Studio unavailable');lastHealth=Date.now();
  })().finally(()=>{pendingHealth=undefined;});
  await pendingHealth;
 }
 // Do not open the public port until the child has started and passed readiness.
 for(let i=0;i<60&&!stopping;i++){try{await health();break;}catch{if(i===59)throw new Error('Studio did not become ready');await delay(500);}}
 if(stopping)throw new Error('Studio stopped');
 server=createStagingGateway({origin:config.origin,accessKey,upstreamPort:internalPort,health});
 server.on('error',()=>stop(1));server.listen(port,'0.0.0.0');
}catch{server?.close();child?.kill();console.error('Staging start refused. Verify approval, access key, origin, database, disk marker and port. See docs/staging-deployment.md.');process.exitCode=1;}
