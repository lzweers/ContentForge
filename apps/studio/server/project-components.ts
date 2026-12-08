import {cloneBlock,registry,type Block,type Document} from '../../../packages/document/src/index.ts';
import {idValid,ProjectError,validateProject,type Project,type Page} from './project-model.ts';

export type ComponentLink={blockId:string;groupId:string};
export function componentEligible(b:Block):boolean {
 return registry[b.type].container && !['nav','header','footer'].includes(b.semantic??'') && !(b.id==='header'&&b.children.some(c=>c.id==='nav-row'));
}
export function validateComponentLinks(input:unknown,doc:Document):ComponentLink[] {
 if(!Array.isArray(input)||input.length>100)throw new ProjectError('Ungültige Komponentenverknüpfungen.');
 const roots=new Set<string>(),groups=new Set<string>();
 return input.map(value=>{
  if(!value||typeof value!=='object'||typeof value.blockId!=='string'||!idValid(value.groupId)||roots.has(value.blockId)||groups.has(value.groupId)||!doc.blocks.some(b=>b.id===value.blockId&&componentEligible(b)))throw new ProjectError('Komponentenverknüpfung verweist nicht auf einen eindeutigen Abschnitt.');
  roots.add(value.blockId);groups.add(value.groupId);return {blockId:value.blockId,groupId:value.groupId};
 });
}
export function survivingLinks(page:Page,doc:Document):ComponentLink[]|undefined {
 return page.componentLinks?.filter(link=>doc.blocks.some(b=>b.id===link.blockId&&componentEligible(b)));
}
function flatten(b:Block):Block[]{return [b,...b.children.flatMap(flatten)];}
// Deterministic copy IDs keep internal anchors stable on repeated updates from the same source.
function hash(s:string):string {let h=14695981039346656037n;for(let i=0;i<s.length;i++)h=BigInt.asUintN(64,(h^BigInt(s.charCodeAt(i)))*1099511628211n);return h.toString(16).padStart(16,'0');}
function copyForPage(source:Block,sourceDoc:Document,target:Document,rootId:string,old?:Block):Block {
 const used=new Set(target.blocks.filter(b=>b.id!==old?.id).flatMap(flatten).map(b=>b.id));
 if(used.has(rootId))throw new ProjectError('Komponenten-ID kollidiert mit anderem Inhalt.');used.add(rootId);
 const ids=flatten(source).map((b,i)=>{if(i===0)return rootId;const base='component-'+hash(rootId+'\0'+b.id);let id=base,n=0;while(used.has(id))id=base+'-'+(++n);used.add(id);return id;});let i=0;
 const result=cloneBlock(source,()=>ids[i++]);
 function normalize(b:Block):Block {const next={...b,children:b.children.map(normalize)};if(b.classRef&&JSON.stringify(sourceDoc.classes?.[b.classRef])!==JSON.stringify(target.classes?.[b.classRef])){next.styles={...sourceDoc.classes?.[b.classRef],...b.styles};delete next.classRef;}return next;}
 return normalize(result);
}
/** An explicit project transaction; existing linked copies update together, selected pages get new instances. */
export function synchronizeComponent(project:Project,sourcePageId:string,sourceBlockId:string,targetIds:string[]):Project {
 const sourcePage=project.pages.find(p=>p.id===sourcePageId),source=sourcePage?.document.blocks.find(b=>b.id===sourceBlockId);
 if(!sourcePage||!source||!componentEligible(source))throw new ProjectError('Bitte einen eigenständigen Abschnitt auswählen.');
 if(targetIds.some(id=>id===sourcePageId||!project.pages.some(p=>p.id===id)))throw new ProjectError('Ungültige Zielseite.');
 const group=sourcePage.componentLinks?.find(l=>l.blockId===sourceBlockId)?.groupId??crypto.randomUUID();
 const linked=project.pages.filter(p=>p.id!==sourcePageId&&p.componentLinks?.some(l=>l.groupId===group));
 if(!linked.length&&!targetIds.length)throw new ProjectError('Bitte mindestens eine Zielseite auswählen.');
 const pages=project.pages.map(page=>{
  if(page.id===sourcePageId)return {...page,componentLinks:[...(page.componentLinks??[]).filter(l=>l.blockId!==sourceBlockId),{blockId:sourceBlockId,groupId:group}]};
  const link=page.componentLinks?.find(l=>l.groupId===group);
  if(!link&&!targetIds.includes(page.id))return page;
  const old=page.document.blocks.find(b=>b.id===link?.blockId);
  const rootId=old?.id??'component-'+crypto.randomUUID();
  const copy=copyForPage(source,sourcePage.document,page.document,rootId,old);
  const blocks=old?page.document.blocks.map(b=>b.id===old.id?copy:b):[...page.document.blocks];
  if(!old){const footer=blocks.findIndex(b=>b.semantic==='footer');blocks.splice(footer<0?blocks.length:footer,0,copy);}
  return {...page,document:{...page.document,blocks},componentLinks:[...(page.componentLinks??[]).filter(l=>l.groupId!==group),{blockId:rootId,groupId:group}]};
 });
 return validateProject({...project,pages});
}
export function detachComponent(project:Project,pageId:string,blockId:string):Project {
 return validateProject({...project,pages:project.pages.map(p=>p.id===pageId?{...p,componentLinks:(p.componentLinks??[]).filter(l=>l.blockId!==blockId)}:p)});
}
