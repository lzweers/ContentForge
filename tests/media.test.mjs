import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {randomBytes} from 'node:crypto';
import {workspaceMigration} from "../apps/studio/server/workspace-auth.ts";
import {sessionCookie,tokenDigest,authMigration} from '../apps/studio/server/auth.ts';
import {LocalMediaStore,parseUpload,assertLocalRequest,boundedJson} from '../apps/studio/server/media-store.ts';
import {applyMediaSelection} from '../apps/studio/app/media-selection.ts';
import {createBlock,findBlock,validateDocument} from '../packages/document/src/index.ts';
import {buildWebsite} from '../packages/renderer/src/index.ts';
const src=createBlock('image').src;
const input={src,name:'photo.png',width:1,height:1,folder:'Projekte',alt:'Foto'};
const empty=()=>({schemaVersion:1,title:'Test',description:'Test',blocks:[]});
async function withStore(fn){const dir=await mkdtemp(join(tmpdir(),'cf-media-'));try{await fn(new LocalMediaStore(dir),dir);}finally{await rm(dir,{recursive:true,force:true});}}
test('media: persists optimized bytes and metadata across store restart',()=>withStore(async(s,dir)=>{const a=await s.put(input);const fresh=new LocalMediaStore(dir);assert.deepEqual(await fresh.list(),[a]);assert.equal((await fresh.get(a.id)).bytes.toString('base64'),src.split(',')[1]);}));
test('media: identical bytes deduplicate even with simultaneous uploads',()=>withStore(async s=>{const [a,b]=await Promise.all([s.put(input),s.put({...input,name:'other.png'})]);assert.equal(a.id,b.id);assert.equal((await s.list()).length,1);}));
test('media: metadata changes persist without rewriting bytes',()=>withStore(async(s,dir)=>{const a=await s.put(input);const b=await s.edit(a.id,{name:'new.png',folder:'Team',alt:'Neuer Text'});assert.equal(b.id,a.id);assert.deepEqual(await new LocalMediaStore(dir).list(),[b]);assert.equal((await s.get(a.id)).bytes.toString('base64'),src.split(',')[1]);}));
test('media: delete and invalid IDs cannot traverse paths',()=>withStore(async s=>{await assert.rejects(s.get('../etc/passwd'),/Medien-ID/);const a=await s.put(input);await s.remove(a.id);assert.deepEqual(await s.list(),[]);await assert.rejects(s.get(a.id),/nicht gefunden/);}));
test('media: rejects fake MIME, SVG, oversized image, invalid dimensions and metadata',()=>{for(const bad of [{src:'data:image/png;base64,AAAA'},{src:src.replace('image/png','image/jpeg')},{src:'data:image/svg+xml;base64,AAAA'},{src:'x'.repeat(900001)},{width:1601},{height:0},{name:''},{folder:'\0'}])assert.throws(()=>parseUpload({...input,...bad}));});
test('media: local host and mutation origin required',()=>{const req=(host,origin,method='POST')=>new Request('http://localhost:3002/api/media',{method,headers:{host,...(origin?{origin}:{})}});assert.doesNotThrow(()=>assertLocalRequest(req('localhost:3002','http://localhost:3002')));assert.doesNotThrow(()=>assertLocalRequest(req('127.0.0.1:3002',null,'GET')));for(const r of [req('evil.test','http://evil.test'),req('localhost:3002','http://evil.test'),req('localhost:3002',null)])assert.throws(()=>assertLocalRequest(r));});
test('media: request body parser limits streamed bytes and rejects non-JSON',async()=>{const req=(body,type='application/json')=>new Request('http://localhost:3002',{method:'POST',headers:{'content-type':type},body});assert.deepEqual(await boundedJson(req('{"name":"x"}')),{name:'x'});await assert.rejects(boundedJson(req('x'.repeat(905000))),/zu groß/);await assert.rejects(boundedJson(req('{}','text/plain')),/JSON erforderlich/);});
test('media: single selection replaces only the selected image and remains portable',()=>{const block=createBlock('image');const d={...empty(),blocks:[block]};const {document}=applyMediaSelection(d,{mode:'single',target:block.id},[{asset:parseUpload(input).meta,src}]);assert.equal(findBlock(document.blocks,block.id).alt,'Foto');assert.equal(block.alt,'');assert.equal(validateDocument(document).ok,true);assert.ok(buildWebsite(document).files.some(f=>f.name.startsWith('assets/images/')));});
test('media: gallery follows selection order and exports local deduplicated bytes',()=>{const asset=parseUpload(input).meta;const {document,selected}=applyMediaSelection(empty(),{mode:'gallery'},[{asset:{...asset,name:'second.png'},src},{asset:{...asset,name:'first.png'},src}]);const grid=findBlock(document.blocks,selected);assert.deepEqual(grid.children.map(b=>b.name),['second.png','first.png']);assert.ok(grid.children.every(b=>b.zoom));assert.equal(buildWebsite(document).files.filter(f=>f.name.startsWith('assets/images/')).length,1);});
test('media: oversized gallery and wrong target fail before modifying the document',()=>{const d=empty(),asset=parseUpload(input).meta;assert.throws(()=>applyMediaSelection(d,{mode:'single',target:'missing'},[{asset,src}]));const large='data:image/png;base64,'+'A'.repeat(800000);assert.throws(()=>applyMediaSelection(d,{mode:'gallery'},Array.from({length:3},()=>({asset,src:large}))),/Projektlimit/);assert.equal(d.blocks.length,0);});
test('media API: list, upload, read, edit, archive and restore through actual route handlers',()=>withStore(async(_s,dir)=>{
 process.env.CF_MEDIA_DIR=dir;
 const token=randomBytes(32).toString('base64url');
 globalThis.cfAuthPool={query:async(sql,params)=>{if(sql===authMigration||sql===workspaceMigration)return {rows:[]};assert.match(sql,/SELECT s.owner_id/);assert.deepEqual(params,[tokenDigest(token)]);return {rows:[{owner_id:1}]};}};
 try {
 const route=await import('../apps/studio/app/api/media/route.ts');
 const req=(method='GET',query='',body)=>new Request('http://localhost:3002/api/media'+query,{method,headers:{host:'localhost:3002',origin:'http://localhost:3002',cookie:sessionCookie+'='+token,...(body?{'content-type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})});
 const posted=await route.POST(req('POST','',input));assert.equal(posted.status,201);const {asset}=await posted.json();const q='?id='+asset.id;
 const list=await route.GET(req());assert.equal((await list.json()).assets.length,1);const image=await route.GET(req('GET',q));assert.equal(image.headers.get('content-type'),'image/png');assert.equal(Buffer.from(await image.arrayBuffer()).toString('base64'),src.split(',')[1]);
 const data=await route.GET(req('GET',q+'&format=data'));assert.equal((await data.json()).src,src);
 const patched=await route.PATCH(req('PATCH',q,{name:'new.png',folder:'',alt:'New'}));assert.equal((await patched.json()).asset.name,'new.png');
 const denied=await route.POST(new Request('http://localhost:3002/api/media',{method:'POST',headers:{host:'localhost:3002',origin:'https://evil.example'}}));assert.equal(denied.status,403);
 assert.equal((await route.DELETE(req('DELETE',q))).status,200);assert.equal((await route.GET(req('GET',q))).status,200);assert.equal((await (await route.GET(req())).json()).assets[0].archived,true);assert.equal((await route.PATCH(req('PATCH',q+'&restore=1'))).status,200);assert.equal((await (await route.GET(req())).json()).assets[0].archived,false);
 } finally {delete process.env.CF_MEDIA_DIR;delete globalThis.cfAuthPool;delete globalThis.cfAuthMigration;}
}));

import {mediaIds,resolveMedia} from '../packages/document/src/media-references.ts';
import {renderDocument} from '../packages/renderer/src/index.ts';
test('alpha9: managed selection stores only media ID and renders portable bytes without changing source',()=>{const asset=parseUpload(input).meta;const b=createBlock('image');const old={...empty(),blocks:[b]};const {document}=applyMediaSelection(old,{mode:'single',target:b.id},[{asset,src}],true);assert.equal(document.blocks[0].src,'cf-media:'+asset.id);assert.deepEqual(mediaIds(document),[asset.id]);assert.equal(validateDocument(document).ok,true);assert.throws(()=>renderDocument(document),/Medium fehlt/);const resolved=resolveMedia(document,{[asset.id]:src});assert.equal(resolved.blocks[0].src,src);assert.ok(renderDocument(resolved).html.includes(src));assert.equal(document.blocks[0].src,'cf-media:'+asset.id);assert.ok(buildWebsite(document,{[asset.id]:src}).files.some(f=>f.name.startsWith('assets/images/')));});
test('alpha9: references are image-only and malformed sources cannot be rendered',()=>{const asset=parseUpload(input).meta;const b={...createBlock('image'),src:'cf-media:'+asset.id};const d={...empty(),blocks:[b]};assert.equal(validateDocument(d).ok,true);assert.equal(validateDocument({...d,blocks:[{...b,src:'cf-media:../../secret'}]}).ok,false);assert.equal(validateDocument({...d,blocks:[{...createBlock('link'),href:b.src}]}).ok,false);assert.throws(()=>resolveMedia(d,{[asset.id]:'https://example.com/image.png'}),/Medium fehlt/);assert.throws(()=>buildWebsite(d),/Medium fehlt/);});
test('alpha9: referenced gallery stores IDs even when original copies exceed document limit',()=>{const asset=parseUpload(input).meta;const large='data:image/png;base64,'+'A'.repeat(800000);const {document}=applyMediaSelection(empty(),{mode:'gallery'},Array.from({length:8},()=>({asset,src:large})),true);assert.ok(JSON.stringify(document).length<20000);assert.deepEqual(mediaIds(document),[asset.id]);assert.equal(buildWebsite(document,{[asset.id]:src}).files.filter(f=>f.name.startsWith('assets/images/')).length,1);});
test('alpha9: archive retains bytes and quota; restore persists and duplicate upload unarchives',()=>withStore(async(s,dir)=>{const a=await s.put(input);await s.archive(a.id);const fresh=new LocalMediaStore(dir);assert.equal((await fresh.list())[0].archived,true);assert.deepEqual((await fresh.get(a.id)).bytes,(await s.get(a.id)).bytes);const restored=await fresh.put(input);assert.equal(restored.archived,false);assert.equal(restored.id,a.id);assert.equal((await fresh.list()).length,1);await fresh.archive(a.id);await fresh.archive(a.id,false);assert.equal((await new LocalMediaStore(dir).list())[0].archived,false);}));

test('alpha9: server reference validation accepts archived assets and rejects missing IDs',()=>withStore(async s=>{const {assertMediaReferences}=await import('../apps/studio/server/media-store.ts');const a=await s.put(input);await s.archive(a.id);await assertMediaReferences([a.id,a.id],s);await assert.rejects(assertMediaReferences(['f'.repeat(64)],s),/Medium fehlt/);await assertMediaReferences([],s);}));

test('alpha10: gallery editing finds the gallery from child, wrapper or section',async()=>{
 const {galleryTarget}=await import('../apps/studio/app/media-selection.ts');
 const {createComposition}=await import('../packages/document/src/index.ts');
 const section=createComposition('gallery'),wrapper=section.children[0],grid=wrapper.children[1],d={...empty(),blocks:[section]};
 for(const id of [section.id,wrapper.id,grid.id,grid.children[0].id])assert.equal(galleryTarget(d,id).id,grid.id);
 assert.equal(galleryTarget(d,'missing'),undefined);
 const other=createComposition('gallery').children[0].children[1];const mixed={...empty(),blocks:[{...wrapper,children:[grid,other]}]};assert.equal(galleryTarget(mixed,wrapper.id),undefined);
});
test('alpha10: batch selection preserves existing image IDs, style, alt text and gallery layout',async()=>{
 const {editGallerySelection}=await import('../apps/studio/app/media-selection.ts');
 const {createComposition,createHistory,commitHistory,undoHistory}=await import('../packages/document/src/index.ts');
 const section=createComposition('gallery'),grid=section.children[0].children[1];grid.galleryMode='masonry';grid.children[0].styles={radius:9};grid.children[0].alt='Individuell';const [first,second,third]=grid.children;const d={...empty(),blocks:[section]};const asset=parseUpload(input).meta;
 const result=editGallerySelection(d,grid.id,[{existingId:third.id},{image:{asset,src}},{existingId:first.id}],true);const updated=findBlock(result.document.blocks,grid.id);
 assert.equal(result.selected,grid.id);assert.equal(updated.galleryMode,'masonry');assert.deepEqual(updated.styles,grid.styles);assert.equal(updated.children[0],third);assert.equal(updated.children[2],first);assert.equal(updated.children[2].alt,'Individuell');assert.equal(updated.children[1].src,'cf-media:'+asset.id);assert.ok(!updated.children.some(b=>b.id===second.id));assert.equal(grid.children.length,3);assert.equal(undoHistory(commitHistory(createHistory(d),result.document)).present,d);
});
test('alpha10: gallery edit supports empty galleries, portable images and invalid selection rejection',async()=>{
 const {editGallerySelection}=await import('../apps/studio/app/media-selection.ts');const {createComposition}=await import('../packages/document/src/index.ts');const section=createComposition('gallery'),grid=section.children[0].children[1],d={...empty(),blocks:[section]},asset=parseUpload(input).meta;
 assert.equal(findBlock(editGallerySelection(d,grid.id,[]).document.blocks,grid.id).children.length,0);
 const edited=editGallerySelection(d,grid.id,[{image:{asset,src}}]);assert.equal(findBlock(edited.document.blocks,grid.id).children[0].src,src);assert.ok(buildWebsite(edited.document).files.some(f=>f.name.startsWith('assets/images/')));
 assert.throws(()=>editGallerySelection(d,grid.id,[{existingId:grid.children[0].id},{existingId:grid.children[0].id}]),/Ungültiges/);assert.throws(()=>editGallerySelection(d,grid.id,[{existingId:'wrong'}]),/Ungültiges/);assert.throws(()=>editGallerySelection(d,section.id,[]),/Galerie/);assert.throws(()=>editGallerySelection(d,grid.id,Array.from({length:21},()=>({image:{asset,src}}))),/20 Bilder/);grid.children.push(createBlock('text'));assert.throws(()=>editGallerySelection(d,grid.id,[]),/direkte Bildelemente/);
});
