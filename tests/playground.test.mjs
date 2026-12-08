import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createWebsiteTemplate} from '../apps/studio/server/website-templates.ts';
import {initializePlayground,playgroundFetch,resetPlayground} from '../apps/studio/app/playground-store.ts';
import {setBrowserTransport,workspaceFetch,scopedMediaUrl} from '../apps/studio/app/workspace-fetch.ts';

// Deliberately simulated IndexedDB boundary; real transactions and origins are
// separately exercised by tests/playground-browser.py against the static build.
function mockDatabase(){let state;return {open(){const req={};queueMicrotask(()=>{req.result={close(){},transaction(_name,mode){const tx={error:null,aborted:false,abort(){this.aborted=true;queueMicrotask(()=>this.onabort());},objectStore(){return {get(){const read={};queueMicrotask(()=>{read.result=structuredClone(state);read.onsuccess();if(!tx.aborted){if(mode==='readwrite'&&tx.pending!==undefined)state=structuredClone(tx.pending);tx.oncomplete();}});return read;},put(value){tx.pending=structuredClone(value);}};}};return tx;}};req.onsuccess();});return req;}};}
globalThis.indexedDB=mockDatabase();
const write=(method,p)=>({method,body:JSON.stringify(p)});
const get=async path=>(await playgroundFetch(path)).json();

test('playground: project CRUD, optimistic revision, section library, media reference guard and reset',async()=>{
 await initializePlayground();await resetPlayground();const p=createWebsiteTemplate('blog','Sandbox Blog');
 assert.equal((await playgroundFetch('/api/projects',write('POST',p))).status,201);
 assert.equal((await get('/api/projects')).projects[0].count,6);
 const id=p.id,endpoint='/api/projects?id='+id;
 assert.equal((await get(endpoint)).project.pages.find(x=>x.slug==='/').collections[0].entries.length,3);
 assert.equal((await playgroundFetch('/api/projects',write('POST',p))).status,409);
 assert.equal((await playgroundFetch('/api/projects',write('PUT',{...p,name:'Renamed'}))).status,200);
 assert.equal((await playgroundFetch('/api/projects',write('PUT',p))).status,409);
 const saved=(await get(endpoint)).project;assert.equal(saved.name,'Renamed');assert.equal(saved.revision,1);
 assert.equal((await playgroundFetch(endpoint+'&sections=1',write('PUT',{revision:0,items:[]}))).status,200);
 assert.equal((await playgroundFetch(endpoint+'&sections=1',write('PUT',{revision:0,items:[]}))).status,409);
 assert.deepEqual(await get(endpoint+'&sections=1'),{revision:1,items:[]});
 const missing={...saved,pages:saved.pages.map(x=>x.slug==='/'?{...x,mediaLibraryIds:['a'.repeat(64)]}:x)};
 assert.equal((await playgroundFetch('/api/projects',write('PUT',missing))).status,400);
 assert.equal((await playgroundFetch(endpoint+'&revision=0',{method:'DELETE'})).status,409);
 assert.equal((await playgroundFetch(endpoint+'&revision=1',{method:'DELETE'})).status,200);
 assert.equal((await playgroundFetch(endpoint+'&sections=1')).status,404);
 assert.equal((await get('/api/projects')).projects.length,0);
 await resetPlayground();
});
test('playground: quota, unknown routes, invalid input and browser-only transport',async()=>{
 await resetPlayground();for(let i=0;i<10;i++)assert.equal((await playgroundFetch('/api/projects',write('POST',createWebsiteTemplate('blank','Project '+i)))).status,201);
 assert.equal((await playgroundFetch('/api/projects',write('POST',createWebsiteTemplate('blank','Extra')))).status,413);
 assert.equal((await playgroundFetch('https://external.example/api/projects')).status,404);
 assert.equal((await playgroundFetch('/api/auth')).status,404);
 assert.equal((await playgroundFetch('/api/media',write('POST',{src:'data:image/svg+xml;base64,AAAA'}))).status,400);
 setBrowserTransport({fetch:playgroundFetch,mediaUrl:()=>undefined});try{assert.equal((await (await workspaceFetch('/api/projects')).json()).projects.length,10);assert.equal(scopedMediaUrl('x'),undefined);}finally{setBrowserTransport(null);}
 await resetPlayground();assert.deepEqual(await get('/api/projects'),{projects:[]});
});
