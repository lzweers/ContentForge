import {createBlock,validateDocument,type Block,type Document} from '../../../packages/document/src/index.ts';
import {mediaId} from '../../../packages/document/src/media-references.ts';
import {validateContentLayout,instantiateLayout,type ContentLayout} from './content-layout.ts';
import {validateRelations,resolveRelationLabels,publicRelationValues} from './content-relations.ts';
export const fieldTypes=['text','longtext','number','date','boolean','image','relation'] as const;
export type FieldType=typeof fieldTypes[number];
export type Field={key:string;label:string;type:FieldType;targetCollectionId?:string;targetLabelField?:string};
export type ContentValue=string|number|boolean;
export type Entry={id:string;published:boolean;values:Record<string,ContentValue>};
export type Collection={id:string;name:string;fields:Field[];entries:Entry[]};
export type Binding={collectionId:string;heading:string;titleField:string;bodyField:string;imageField:string;columns:number;sortField?:string;sortOrder?:'asc'|'desc';filterField?:string;filterValue?:string;limit?:number;details?:boolean;detailBodyField?:string;cardLayout?:ContentLayout;detailLayout?:ContentLayout;filterMode?:'equals'|'contains'|'starts';};
const obj=(x:unknown):x is Record<string,unknown>=>!!x&&typeof x==='object'&&!Array.isArray(x);
const uuid=(x:unknown):x is string=>typeof x==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(x);
const keyValid=(x:unknown):x is string=>typeof x==='string'&&/^[a-z][a-z0-9_]{0,31}$/.test(x)&&!['constructor','prototype'].includes(x);
const label=(x:unknown,max=100):x is string=>typeof x==='string'&&!!x.trim()&&x.length<=max&&!/[\x00-\x1f]/.test(x);
function fail(message:string):never{throw new Error(message);}
function validValue(v:unknown,t:FieldType):v is ContentValue{
 if(t==='boolean')return typeof v==='boolean';if(t==='number')return typeof v==='number'&&Number.isFinite(v)&&Math.abs(v)<=1e12;
 if(typeof v!=='string')return false;if(t==='relation')return v===''||uuid(v);if(t==='date'){if(!v)return true;return /^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;}
 if(t==='image'){if(!v||mediaId(v))return true;try{const u=new URL(v);return v.length<=2048&&!/[\s\\\x00-\x1f\x7f]/.test(v)&&v.startsWith('https://')&&!!u.hostname&&!u.username&&!u.password;}catch{return false;}}
 return v.length<=(t==='longtext'?4000:200);
}
export function validateCollections(input:unknown):Collection[]{
 if(!Array.isArray(input)||input.length>12||JSON.stringify(input).length>600_000)fail('Maximal 12 Collections / 600 KB Inhaltsdaten.');
 const ids=new Set<string>();const collections:Collection[]=input.map((c:unknown)=>{
 if(!obj(c)||!uuid(c.id)||ids.has(c.id)||!label(c.name)||!Array.isArray(c.fields)||c.fields.length<1||c.fields.length>12||!Array.isArray(c.entries)||c.entries.length>50)fail('Ungültige Collection (max. 12 Felder / 50 Einträge).');ids.add(c.id);
 const keys=new Set<string>();const fields:Field[]=c.fields.map((f:unknown)=>{if(!obj(f)||!keyValid(f.key)||keys.has(f.key)||!label(f.label)||typeof f.type!=='string'||!fieldTypes.includes(f.type as FieldType))fail('Ungültiges oder doppeltes Feld.');keys.add(f.key);if(f.type==='relation'&&(!uuid(f.targetCollectionId)||!keyValid(f.targetLabelField)))fail('Ungültiges Beziehungsfeld.');return {key:f.key,label:f.label,type:f.type as FieldType,...(f.type==='relation'?{targetCollectionId:f.targetCollectionId as string,targetLabelField:f.targetLabelField as string}:{})};});
 const entryIds=new Set<string>();const entries:Entry[]=c.entries.map((e:unknown)=>{if(!obj(e)||!uuid(e.id)||entryIds.has(e.id)||typeof e.published!=='boolean'||!obj(e.values)||Object.keys(e.values).length!==fields.length)fail('Ungültiger Datensatz.');entryIds.add(e.id);const values:Record<string,ContentValue>={};for(const f of fields){const v=e.values[f.key];if(!Object.hasOwn(e.values,f.key)||!validValue(v,f.type))fail('Ungültiger Wert für '+f.label);values[f.key]=v;}return {id:e.id,published:e.published,values};});
 return {id:c.id,name:c.name,fields,entries};});
 validateRelations(collections);return collections;
}
export function validateBinding(input:unknown,collections:Collection[]):Binding{
 if(!obj(input)||!uuid(input.collectionId)||!label(input.heading)||typeof input.titleField!=='string'||typeof input.bodyField!=='string'||typeof input.imageField!=='string'||typeof input.columns!=='number'||!Number.isInteger(input.columns)||input.columns<1||input.columns>4)fail('Ungültige Inhaltsbindung.');
 const c=collections.find(c=>c.id===input.collectionId);if(!c)fail('Verknüpfte Collection fehlt.');const textField=(key:unknown)=>c.fields.some(f=>f.key===key&&(f.type==='text'||f.type==='longtext'));
 if(!textField(input.titleField)||(input.bodyField!==''&&!c.fields.some(f=>f.key===input.bodyField&&f.type!=='image'))||(input.imageField!==''&&!c.fields.some(f=>f.key===input.imageField&&f.type==='image')))fail('Verknüpfte Felder fehlen oder passen nicht.');
 const sortField=input.sortField,sortOrder=input.sortOrder,filterField=input.filterField,filterValue=input.filterValue,limit=input.limit,details=input.details,detailBodyField=input.detailBodyField;
 const filterMode=input.filterMode;if(filterMode!==undefined&&filterMode!=='equals'&&filterMode!=='contains'&&filterMode!=='starts')fail('Filtermodus ungültig.');
 const cardLayout=input.cardLayout===undefined?undefined:validateContentLayout(input.cardLayout,c);const detailLayout=input.detailLayout===undefined?undefined:validateContentLayout(input.detailLayout,c);
 const scalarField=(key:unknown)=>typeof key==='string'&&c.fields.some(f=>f.key===key&&f.type!=='image');
 if(sortField!==undefined&&sortField!==''&&!scalarField(sortField))fail('Sortierfeld ungültig.');
 if(sortOrder!==undefined&&sortOrder!=='asc'&&sortOrder!=='desc')fail('Sortierrichtung ungültig.');
 if(filterField!==undefined&&filterField!==''&&!scalarField(filterField))fail('Filterfeld ungültig.');
 if(filterValue!==undefined&&(typeof filterValue!=='string'||filterValue.length>200))fail('Filterwert ungültig.');
 if(filterField&&typeof filterValue!=='string')fail('Filterwert fehlt.');
 if(limit!==undefined&&(typeof limit!=='number'||!Number.isInteger(limit)||limit<1||limit>20))fail('Listenlimit muss 1–20 sein.');
 if(details!==undefined&&typeof details!=='boolean')fail('Detailseiten-Einstellung ungültig.');
 if(detailBodyField!==undefined&&detailBodyField!==''&&!scalarField(detailBodyField))fail('Detailtext-Feld ungültig.');
 return {collectionId:input.collectionId,heading:input.heading,titleField:input.titleField,bodyField:input.bodyField,imageField:input.imageField,columns:input.columns,...(typeof sortField==='string'?{sortField}:{}),...(sortOrder!==undefined?{sortOrder}:{}),...(typeof filterField==='string'?{filterField}:{}),...(typeof filterValue==='string'?{filterValue}:{}),...(typeof limit==='number'?{limit}:{}),...(typeof details==='boolean'?{details}:{}),...(typeof detailBodyField==='string'?{detailBodyField}:{}),...(filterMode!==undefined?{filterMode}:{}),...(cardLayout?{cardLayout}:{}),...(detailLayout?{detailLayout}:{})};
}
export function initialValues(fields:Field[]):Record<string,ContentValue>{return Object.fromEntries(fields.map(f=>[f.key,f.type==='boolean'?false:f.type==='number'?0:'']));}
export function publicCollection(c:Collection,collections:Collection[]=[c]){return {id:c.id,name:c.name,fields:c.fields,entries:c.entries.filter(e=>e.published).map(e=>publicRelationValues(c,e,collections))};}
/** Stable list configuration; legacy alpha.5 single bindings remain valid. */
export function pageBindings(page:{binding?:Binding;bindings?:Binding[]}):Binding[]{return page.bindings??(page.binding?[page.binding]:[]);}
export function validateBindings(input:unknown,collections:Collection[]):Binding[]{
 if(!Array.isArray(input)||input.length>3)fail('Maximal drei Inhaltslisten pro Seite.');
 const bindings=input.map(b=>validateBinding(b,collections));
 if(new Set(bindings.map(b=>b.collectionId)).size!==bindings.length)fail('Eine Collection pro Seite nur einmal verbinden.');
 return bindings;
}
export function displayValue(value:ContentValue|undefined):string{return typeof value==='boolean'?(value?'Ja':'Nein'):String(value??'');}
export function visibleEntries(c:Collection,b:Binding,collections:Collection[]=[c]):Entry[]{
 let entries=c.entries.filter(e=>e.published).map(e=>resolveRelationLabels(c,e,collections)).filter(e=>{if(!b.filterField)return true;const value=String(e.values[b.filterField]??'').toLocaleLowerCase('de-DE'),query=(b.filterValue??'').toLocaleLowerCase('de-DE');return b.filterMode==='contains'?value.includes(query):b.filterMode==='starts'?value.startsWith(query):value===query;});
 if(b.sortField){const field=b.sortField,dir=b.sortOrder==='desc'?-1:1;entries=[...entries].sort((a,z)=>{const x=a.values[field],y=z.values[field];const result=typeof x==='number'&&typeof y==='number'?x-y:typeof x==='boolean'&&typeof y==='boolean'?Number(x)-Number(y):String(x??'').localeCompare(String(y??''),'de-DE',{numeric:true,sensitivity:'base'});return dir*result;});}
 return entries.slice(0,b.limit??20);
}
export function detailPath(pageId:string,collectionId:string,entryId:string):string{return `/cf-content/${pageId}/${collectionId}/${entryId}`;}
/** Add a field without discarding existing records. Existing keys and types are immutable. */
export function appendField(c:Collection,field:Field,collections:Collection[]=[c]):Collection{
 const next={...c,fields:[...c.fields,field],entries:c.entries.map(e=>({...e,values:{...e.values,...initialValues([field])}}))};
 return validateCollections(collections.map(x=>x.id===c.id?next:x)).find(x=>x.id===c.id)!;
}
/** Generated content is deliberately not stored as editable page nodes. */
export function applyBinding(doc:Document,binding:Binding|undefined,collections:Collection[],pageId?:string):Document{
 if(!binding)return doc;const b=validateBinding(binding,collections),c=collections.find(c=>c.id===b.collectionId)!;const used=new Set<string>();function collect(n:Block){used.add(n.id);n.children.forEach(collect);}doc.blocks.forEach(collect);let n=0;
 function block(type:Block['type']):Block{let id:string;do{id='content-list-'+(++n);}while(used.has(id));used.add(id);return createBlock(type,id);}
 const heading={...block('heading'),text:b.heading,level:2 as const,styles:{color:'var(--cf-primary)'}};
 const cards=visibleEntries(c,b,collections).map(e=>{const title=String(e.values[b.titleField]??'');const children:Block[]=[];if(b.cardLayout){const custom=instantiateLayout(b.cardLayout,e,()=>block('container').id);if(b.details&&pageId)custom.children.push({...block('link'),text:'Mehr erfahren: '+title.slice(0,100),href:detailPath(pageId,c.id,e.id),styles:{color:'var(--cf-primary)'}});return custom;}if(b.imageField&&e.values[b.imageField])children.push({...block('image'),src:String(e.values[b.imageField]),alt:title.slice(0,500)});children.push({...block('heading'),text:title,level:3});if(b.bodyField)children.push({...block('text'),text:displayValue(e.values[b.bodyField])});if(b.details&&pageId)children.push({...block('link'),text:'Mehr erfahren: '+title.slice(0,100),href:detailPath(pageId,c.id,e.id),styles:{color:'var(--cf-primary)'}});return {...block('container'),styles:{layout:'stack' as const,padding:20,gap:12,background:'var(--cf-tint)'},children};});
 const grid={...block('container'),styles:{layout:'grid' as const,columns:b.columns,gap:20},tablet:{columns:Math.min(b.columns,2)},mobile:{columns:1},children:cards};
 const section={...block('section'),name:'Dynamische Inhalte: '+c.name.slice(0,75),children:[{...block('container'),styles:{layout:'stack' as const,maxWidth:1120,gap:20},children:[heading,grid]}]};
 const blocks=[...doc.blocks];const footer=blocks.findIndex(x=>x.semantic==='footer');blocks.splice(footer<0?blocks.length:footer,0,section);const next={...doc,blocks};const v=validateDocument(next);if(!v.ok)fail('Inhaltsliste: '+v.errors[0]);return next;
}

/** Generated detail page with the source design but no duplicate canonical URL. */
export function detailDocument(base:Document,b:Binding,c:Collection,e:Entry,back:string):Document{
 const title=String(e.values[b.titleField]??'').trim()||'Eintrag';const body=displayValue(e.values[b.detailBodyField||b.bodyField]);let n=0;
 const block=(type:Block['type'])=>createBlock(type,'detail-'+(++n));
 const children:Block[]=b.detailLayout?[instantiateLayout(b.detailLayout,e,()=>block('container').id)]:[{...block('heading'),level:1,text:title,styles:{color:'var(--cf-primary)'}}];
 if(!b.detailLayout&&b.imageField&&e.values[b.imageField])children.push({...block('image'),src:String(e.values[b.imageField]),alt:title.slice(0,500)});
 if(!b.detailLayout&&body)children.push({...block('text'),text:body});
 children.push({...block('link'),text:'Zurück zur Übersicht',href:back,styles:{color:'var(--cf-primary)'}});
 return {schemaVersion:1,title:title.slice(0,200),description:body.slice(0,1000),theme:base.theme,design:base.design,classes:base.classes,...(base.seo?{seo:{language:base.seo.language,noindex:base.seo.noindex}}:{}),blocks:[{...block('section'),children:[{...block('container'),styles:{layout:'stack',maxWidth:960,gap:24},children}]}]};
}
