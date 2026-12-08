import {applyBinding,pageBindings,visibleEntries,detailDocument,detailPath} from './content-model.ts';
import {createBlock,createComposition,themedNewBlock,defaultDesign,validateDocument,type Block,type Document,type Composition} from '../../../packages/document/src/index.ts';
import {illustration} from '../../../examples/illustration.ts';
import type {Page,Project} from './project-model.ts';
export const pageTemplates=[
 {id:'blank',label:'Leere Seite',description:'Ohne vorgegebene Inhalte'},
 {id:'standard',label:'Standardseite',description:'Titel, Bild und Text'},
 {id:'about',label:'Über uns',description:'Vorstellung und Werte'},
 {id:'services',label:'Leistungen',description:'Leistungskarten und Kontakt'},
 {id:'gallery',label:'Galerie',description:'Bildraster mit Zoom'},
 {id:'contact',label:'Kontakt',description:'Kontaktinformationen und Hinweise'},
 {id:'landing',label:'Landingpage',description:'Hero, Vorteile und Call to Action'},
 {id:'news',label:'Blog / News',description:'Statische Beitragskarten'},
 {id:'career',label:'Karriere',description:'Arbeitgeber und Stellenbeispiele'}
] as const;
export type PageTemplate=typeof pageTemplates[number]['id'];
export type PageLayout='standalone'|'shared'|'headerless';
export type NewPage={name:string;slug:string;template:PageTemplate;layout:PageLayout};
export const homePage=(p:Project)=>p.pages.find(page=>page.slug==='/')!;
const legacyNav=(b:Block)=>b.type==='section'&&b.id==='header'&&b.children.some(c=>c.id==='nav-row');
const navBlock=(b:Block)=>b.type==='section'&&(b.semantic==='nav'||legacyNav(b));
const header=(b:Block)=>b.type==='section'&&(navBlock(b)||b.semantic==='header');
const footer=(b:Block)=>b.type==='section'&&b.semantic==='footer';
function text(value:string):Block{return {...createBlock('text'),text:value};}
function heading(value:string,level:1|2|3=2):Block{return {...createBlock('heading'),text:value,level,styles:{color:'var(--cf-primary)'}};}
function image():Block{return {...createBlock('image'),src:illustration,alt:'Beispielillustration – bitte ersetzen'};}
function section(name:string,children:Block[],tint=false):Block{return {...createBlock('section'),name,styles:{background:tint?'var(--cf-tint)':'var(--cf-surface)'},children:[{...createBlock('container'),styles:{layout:'stack',maxWidth:1120,gap:20},children}]};}
function composition(kind:Composition,title?:string):Block{const b=themedNewBlock(createComposition(kind));if(title)b.children[0].children[0].text=title;function walk(n:Block){if(n.type==='image'){n.src=illustration;n.alt='Beispielillustration – bitte ersetzen';}n.children.forEach(walk);}walk(b);return b;}
function hero(name:string,description:string):Block{const left={...createBlock('container'),styles:{layout:'stack' as const,gap:16,alignItems:'start' as const},children:[heading(name,1),text(description)]};const grid={...createBlock('container'),styles:{layout:'grid' as const,columns:2,gap:24,alignItems:'center' as const},children:[left,image()]};return section('Einführung',[grid],true);}
function cards(title:string,labels:string[]):Block{const b=composition('services',title);const grid=b.children[0].children[2];grid.children.forEach((card,i)=>{card.children[0].text=labels[i];card.children[1].text='Hier können Sie Ihre Inhalte ergänzen.';});return b;}
export function templateDocument(kind:PageTemplate,name:string,base:Document):Document{
 const title=name.trim().slice(0,100)||'Neue Seite';let blocks:Block[]=[];
 switch(kind){case 'blank':break;case 'standard':blocks=[hero(title,'Hier beginnt Ihre neue Seite.'),section('Inhalt',[heading('Weitere Informationen'),text('Ergänzen Sie hier Ihren Inhalt.')])];break;
 case 'about':blocks=[hero(title,'Lernen Sie unser Unternehmen und unsere Geschichte kennen.'),cards('Unsere Werte',['Qualität','Vertrauen','Zusammenarbeit'])];break;
 case 'services':blocks=[section('Einleitung',[heading(title,1),text('Entdecken Sie unsere Leistungen.')],true),cards('Was wir anbieten',['Beratung','Planung','Umsetzung']),section('Kontakt',[heading('Sprechen Sie uns an'),text('Ergänzen Sie Ihre Kontaktinformationen.')])];break;
 case 'gallery':{const g=composition('gallery',title);g.children[0].children[0].level=1;blocks=[g,section('Bildinformationen',[text('Entdecken Sie unsere Projekte. Ersetzen Sie die Beispielbilder durch eigene Medien.')])];break;}
 case 'contact':blocks=[section('Kontakt',[heading(title,1),text('Wir freuen uns auf Ihre Anfrage.'),{...createBlock('container'),styles:{layout:'grid',columns:2,gap:24},children:[{...createBlock('container'),styles:{layout:'stack',gap:12},children:[heading('Kontaktinformationen',3),text('E-Mail und Telefonnummer ergänzen'),heading('Adresse',3),text('Straße, Postleitzahl und Ort ergänzen')]},image()]}],true),composition('faq')];break;
 case 'landing':{const h=hero(title,'Ein überzeugendes Angebot für Ihre Zielgruppe.');h.children[0].children[0].children[0].children.push({...themedNewBlock(createBlock('button')),text:'Mehr erfahren',href:'#'});blocks=[h,cards('Ihre Vorteile',['Vorteil 1','Vorteil 2','Vorteil 3']),composition('faq')];break;}
 case 'news':blocks=[section('News',[heading(title,1),text('Aktuelle Informationen und Geschichten.')],true),cards('Neueste Beiträge',['Beitrag 1','Beitrag 2','Beitrag 3'])];break;
 case 'career':blocks=[hero(title,'Gestalten Sie Ihre Zukunft mit uns.'),cards('Offene Stellen – Beispiele',['Position 1','Position 2','Position 3']),section('Bewerbung',[heading('Bewerben Sie sich'),text('Ergänzen Sie hier Ihre Bewerbungsinformationen.')])];break;}
 return {schemaVersion:1,title,description:'',theme:base.theme,design:base.design??{...defaultDesign},classes:base.classes,blocks};
}
function defaultHeader(project:Project):Block{const b=composition('navigation');b.name='Globaler Header / Navigation';b.children[0].children[0].text=project.name;b.children[0].children[0].href='/';b.children[0].children[1].href='/';b.children[0].styles.wrap=true;b.styles.padding=16;return b;}
function defaultFooter(project:Project):Block{return {...section('Globaler Footer',[text(project.name),{...createBlock('link'),text:'Startseite',href:'/'}]),semantic:'footer',styles:{padding:24,background:'var(--cf-primary)',color:'var(--cf-onPrimary)'}};}
export function ensureSharedLayout(project:Project):Project{const home=homePage(project),blocks=home.document.blocks.map(b=>legacyNav(b)&&!b.semantic?{...b,semantic:'nav' as const}:b);const next=[...(blocks.some(header)?[]:[defaultHeader(project)]),...blocks,...(blocks.some(footer)?[]:[defaultFooter(project)])];return {...project,pages:project.pages.map(p=>p.id===home.id?{...p,document:{...p.document,blocks:next}}:p)};}
export function addTemplatePage(project:Project,input:NewPage,id=crypto.randomUUID()):Project{const p=input.layout==='standalone'?project:ensureSharedLayout(project);return {...p,pages:[...p.pages,{id,name:input.name,slug:input.slug,layout:input.layout,document:templateDocument(input.template,input.name,homePage(p).document)}]};}
/** Shared layout is sourced from the home page; stored page content is never replaced. */
export function effectivePage(project:Project,page:Page,content=page.document):Document{
 const bind=(d:Document)=>pageBindings(page).reduce((current,b)=>applyBinding(current,b,homePage(project).collections??[],page.id),d);
 if(page.slug==='/'||!page.layout||page.layout==='standalone')return bind(content);
 const source=homePage(project).document.blocks;const used=new Set<string>();function collect(b:Block){used.add(b.id);b.children.forEach(collect);}content.blocks.forEach(collect);let n=0;
 function copy(b:Block):Block{let id:string;do{id='shared-layout-'+(++n);}while(used.has(id));used.add(id);return {...b,id,...(b.href?.startsWith('#')?{href:'/'+(b.href==='#'?'':b.href)}:{}),children:b.children.map(copy)};}
 const heads=page.layout==='headerless'?[]:source.filter(header).map(copy);const feet=source.filter(footer).map(copy);
 const result={...content,blocks:[...heads,...content.blocks,...feet]};const valid=validateDocument(result);if(!valid.ok)throw new Error('Gemeinsames Layout: '+valid.errors[0]);return bind(result);
}
/** Navigation is explicit opt-in; IDs are stable even when page names or URLs change. */
export function configureNavigation(project:Project,ids:string[]):Project{
 const p=ensureSharedLayout(project),home=homePage(p);const old=home.document.blocks.find(b=>navBlock(b));const nav=old??{...createBlock('section'),name:'Zentrale Seitennavigation',semantic:'nav' as const,styles:{padding:16,background:'var(--cf-surface)'},children:[]};
 const group=nav.children.find(b=>b.type==='container')??{...createBlock('container'),styles:{layout:'row' as const,gap:20,wrap:true,alignItems:'center' as const,maxWidth:1120},children:[]};
 const oldBrand=group.children.find(b=>b.type==='link'&&(b.id==='brand'||b.id==='project-navigation-brand'));const brand={...(oldBrand??createBlock('link','project-navigation-brand')),text:oldBrand?.text??project.name,href:'/'};const links=ids.flatMap(id=>{const page=p.pages.find(x=>x.id===id);if(!page)return [];const blockId='menu-'+id;const prior=group?.children.find(b=>b.id===blockId&&b.type==='link');return [{...(prior??createBlock('link',blockId)),name:'Menü: '+page.name.slice(0,94),text:page.name,href:page.slug}];});
 const nextNav={...nav,semantic:'nav' as const,children:[{...group,styles:{...group.styles,wrap:true},children:[brand,...links]}]};const blocks=home.document.blocks;const first=blocks.findIndex(navBlock);const result=blocks.filter(b=>!navBlock(b));result.splice(first<0?0:first,0,nextNav);
 return {...p,pages:p.pages.map(page=>page.id===home.id?{...page,menu:ids.filter(id=>p.pages.some(x=>x.id===id)),document:{...page.document,blocks:result}}:page)};
}
export function syncNavigation(p:Project):Project{const home=homePage(p);if(home.menu===undefined)return p;const ids=home.menu.filter(id=>p.pages.some(page=>page.id===id));const links=new Map(ids.map(id=>['menu-'+id,p.pages.find(page=>page.id===id)!]));function walk(b:Block):Block{const page=links.get(b.id);return {...b,...(page&&b.type==='link'?{text:page.name,href:page.slug}:{}),children:b.children.filter(child=>!home.menu!.some(id=>child.id==='menu-'+id&&!ids.includes(id))).map(walk)};}return {...p,pages:p.pages.map(page=>page.id===home.id?{...page,menu:ids,document:{...page.document,blocks:page.document.blocks.map(walk)}}:page)};}

/** Derived pages are export-only, not stored editable pages or navigation entries. */
export function generatedDetails(project:Project):{slug:string;document:Document;title:string}[]{
 const collections=homePage(project).collections??[],paths=new Set(project.pages.map(p=>p.slug));const out:{slug:string;document:Document;title:string}[]=[];
 for(const page of project.pages)for(const b of pageBindings(page)){
  if(!b.details)continue;const c=collections.find(c=>c.id===b.collectionId);if(!c)throw new Error('Collection fehlt.');
  for(const entry of visibleEntries(c,b,collections)){
   if(out.length>=100)throw new Error('Maximal 100 generierte Detailseiten pro Projekt.');
   const slug=detailPath(page.id,c.id,entry.id);if(paths.has(slug))throw new Error('Detailseiten-URL bereits vergeben: '+slug);paths.add(slug);
   const document=detailDocument(page.document,b,c,entry,page.slug);const derived:Page={id:entry.id,name:document.title.slice(0,100),slug,document,layout:page.slug==='/'?'shared':page.layout};
   const effective=effectivePage(project,derived);const checked=validateDocument(effective);if(!checked.ok)throw new Error('Detailseite: '+checked.errors[0]);out.push({slug,document:checked.document,title:document.title});
  }
 }
 return out;
}
