import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {access,mkdtemp,rm} from 'node:fs/promises';
import {createServer} from 'node:net';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {setTimeout as delay} from 'node:timers/promises';
import {Pool} from 'pg';
import {WorkspaceAuthStore} from '../apps/studio/server/workspace-auth.ts';
import {generatePassword,hashPassword} from '../apps/studio/server/auth.ts';
import {blankPage,validateProject} from '../apps/studio/server/project-model.ts';

// Dedicated local DB only. Never run this script against a hosted or application DB.
export function smokeDatabase(value){
 const url=new URL(value??'');
 if(!['postgres:','postgresql:'].includes(url.protocol)||!['127.0.0.1','localhost','[::1]'].includes(url.hostname)||url.pathname!=='/contentforge_test'||url.search||url.hash)throw new Error('Use a dedicated local contentforge_test database (without URL options).');
 return url;
}
const origin='http://127.0.0.1:3002';
async function checkPort(){const server=createServer();await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(3002,'127.0.0.1',resolve);});await new Promise((resolve,reject)=>server.close(e=>e?reject(e):resolve()));}
const upload={name:'smoke.png',src:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aE1sAAAAASUVORK5CYII=',width:1,height:1};
export async function productionSmoke(){
 const db=smokeDatabase(process.env.CF_TEST_DATABASE_URL),schema='cf_smoke_'+randomUUID().replaceAll('-','');
 const studio=fileURLToPath(new URL('../apps/studio/',import.meta.url));
 await access(join(studio,'.next','BUILD_ID'));await checkPort();
 const pool=new Pool({connectionString:db.toString(),max:1,connectionTimeoutMillis:3000});
 let created=false,dir,child,childExit,scoped;
 try{
  await pool.query(`CREATE SCHEMA ${schema}`);created=true;
  db.searchParams.set('options',`-c search_path=${schema}`);
  scoped=new Pool({connectionString:db.toString(),max:1,connectionTimeoutMillis:3000});
  assert.equal((await scoped.query('SELECT current_schema() AS name')).rows[0].name,schema);
  const auth=new WorkspaceAuthStore((sql,params)=>scoped.query(sql,params));await auth.migrate();
  const password=generatePassword(),hash=await hashPassword(password);
  await auth.setup(hash);
  for(const [name,workspace,role] of [['a-owner','smoke-a','owner'],['a-dev','smoke-a','developer'],['a-editor','smoke-a','editor'],['a-publisher','smoke-a','publisher'],['b-owner','smoke-b','owner']])await auth.provision(name,workspace,role,hash);
  dir=await mkdtemp(join(tmpdir(),'cf-production-smoke-'));
  child=spawn(process.execPath,[fileURLToPath(new URL('../node_modules/next/dist/bin/next',import.meta.url)),'start','--hostname','127.0.0.1','--port','3002'],{cwd:studio,env:{...process.env,DATABASE_URL:db.toString(),CF_DEPLOYMENT:'local',CF_MEDIA_MODE:'local',CF_MEDIA_DIR:dir,NODE_ENV:'production'},stdio:['ignore','inherit','inherit']});
  childExit=once(child,'exit');childExit.catch(()=>{});let dead=false;child.once('exit',()=>{dead=true;});child.once('error',()=>{dead=true;});
  let ready=false;for(let i=0;i<60&&!dead;i++){try{const r=await fetch(origin+'/api/health',{signal:AbortSignal.timeout(1000)});ready=r.ok;await r.body?.cancel();if(ready)break;}catch{/* startup */}await delay(500);}
  if(!ready||dead)throw new Error('Production server not ready.');
  async function call(method,path,status,cookie,body,extra={}){
   const response=await fetch(origin+path,{method,headers:{...(method==='GET'?{}:{origin}),...(cookie?{cookie}:{}),...(body===undefined?{}:{'content-type':'application/json'}),...extra},...(body===undefined?{}:{body:JSON.stringify(body)}),signal:AbortSignal.timeout(10000),redirect:'manual'});
   assert.equal(response.status,status,`${method} ${path}`);return response;
  }
  async function login(username){const response=await call('POST','/api/auth',200,null,{username,password});const cookie=response.headers.get('set-cookie');assert.match(cookie??'',/HttpOnly; SameSite=Strict/);const principal=(await response.json()).principal;assert.equal(principal.username,username);return cookie.split(';')[0];}
  const A='/api/projects',M='/api/media';
  for(const path of [A,M])await call('GET',path,401);
  await call('POST','/api/auth',403,null,{username:'a-owner',password},{origin:'https://foreign.invalid'});
  const a=await login('a-owner'),d=await login('a-dev'),e=await login('a-editor'),p=await login('a-publisher'),b=await login('b-owner');
  let project=validateProject({id:randomUUID(),name:'Smoke project',revision:0,pages:[{id:randomUUID(),slug:'/',name:'Startseite',document:blankPage('Smoke project'),collections:[{id:randomUUID(),name:'Jobs',fields:[{key:'title',label:'Titel',type:'text'}],entries:[{id:randomUUID(),published:false,values:{title:'Original'}}]}]}]});
  project=(await (await call('POST',A,201,a,project)).json()).project;
  const idPath=A+'?id='+project.id;
  assert.equal((await (await call('GET',A,200,b)).json()).projects.length,0);
  await call('GET',idPath,404,b);await call('PUT',A,409,b,project);await call('DELETE',idPath+'&revision=0',409,b);
  await call('GET',idPath+'&sections=1',404,b);await call('PUT',idPath+'&sections=1',404,b,{revision:0,items:[]});
  await call('PUT',idPath+'&sections=1',200,a,{revision:0,items:[]});
  await call('GET',idPath,200,d);await call('DELETE',idPath+'&revision=0',403,d);await call('PUT',A,403,p,project);
  const changed=structuredClone(project);changed.name='Developer changed';project=(await (await call('PUT',A,200,d,changed)).json()).project;
  const bad=structuredClone(project);bad.name='Editor cannot redesign';await call('PUT',A,403,e,bad);
  const edited=structuredClone(project);edited.pages[0].collections[0].entries[0].values.title='Edited';project=(await (await call('PUT',A,200,e,edited)).json()).project;
  await call('PUT',A,409,d,edited); // stale revision
  await call('GET',idPath,200,p);await call('GET',idPath+'&collection='+project.pages[0].collections[0].id,404,b);
  const asset=(await (await call('POST',M,201,a,upload)).json()).asset;
  const mediaPath=M+'?id='+asset.id;
  await call('GET',mediaPath,404,b);await call('GET',mediaPath+'&format=data',404,b);await call('DELETE',mediaPath,404,b);await call('POST',M,403,e,upload);await call('POST',M,403,p,upload);
  const bytes=Buffer.from(await (await call('GET',mediaPath,200,e)).arrayBuffer());assert.deepEqual(bytes,Buffer.from(upload.src.split(',')[1],'base64'));
  await call('GET',idPath,409,a,undefined,{'x-cf-account':'b-owner'});
  await auth.disableAccount('a-dev');await call('GET',idPath,401,d);
  await call('DELETE','/api/auth',200,e);await call('GET',idPath,401,e);
  await call('DELETE',idPath+'&revision='+project.revision,200,a);await call('GET',idPath,404,a);
  console.log('PASS: production HTTP, PostgreSQL, five accounts, four roles, two workspaces, media, revisions and session revocation.');
 }finally{
  if(child){child.kill();await Promise.race([childExit?.catch(()=>{}),delay(5000)]);if(child.exitCode===null&&child.signalCode===null){child.kill('SIGKILL');await childExit?.catch(()=>{});}}
  try{await scoped?.end();if(created)await pool.query(`DROP SCHEMA ${schema} CASCADE`);}finally{await pool.end();if(dir)await rm(dir,{recursive:true,force:true});}
 }
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){try{await productionSmoke();}catch(e){console.error('Production smoke failed:',e instanceof Error?e.message:'Unknown error');process.exitCode=1;}}
