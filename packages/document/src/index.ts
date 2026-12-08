/** Framework-neutral document contract. No DOM, database or React dependency. */
export const kinds = ['section','container','heading','text','image','button','link','spacer','faq'] as const;
export type Kind = typeof kinds[number];
export const styleKeys = ['background','color','padding','gap','fontSize','radius','align','layout','columns','maxWidth','width','minHeight','marginTop','marginBottom','fontFamily','fontWeight','lineHeight','justify','alignItems','borderWidth','borderColor','shadow','opacity','transition','wrap'] as const;
export type StyleKey = typeof styleKeys[number];
export interface Styles { background?: string; color?: string; padding?: number; gap?: number; fontSize?: number; radius?: number; align?: 'left'|'center'|'right'; layout?: 'stack'|'grid'|'row'; columns?: number; maxWidth?: number; width?: number; minHeight?: number; marginTop?: number; marginBottom?: number; fontFamily?: 'sans'|'serif'|'mono'; fontWeight?: 400|500|600|700; lineHeight?: number; justify?: 'start'|'center'|'end'|'between'; alignItems?: 'start'|'center'|'end'|'stretch'; borderWidth?: number; borderColor?: string; shadow?: 'none'|'soft'|'strong'; opacity?: number; transition?: number; wrap?: boolean }
export type GalleryMode = 'grid'|'masonry'|'slideshow';
export interface Block { interaction?: 'tabs'|'dialog'; navMode?: 'hamburger'; sticky?: boolean; disclosure?: string; galleryMode?: GalleryMode; id: string; type: Kind; name: string; text?: string; href?: string; src?: string; alt?: string; level?: 1|2|3|4|5|6; height?: number; answer?: string; zoom?: boolean; semantic?: 'section'|'nav'|'header'|'footer'; classRef?: string; styles: Styles; tablet?: Styles; mobile?: Styles; hover?: Styles; focus?: Styles; children: Block[] }
export const tokenKeys = ['primary','secondary','accent','surface','text','tint','muted','onPrimary'] as const;
export type TokenKey = typeof tokenKeys[number];
export type Theme = Partial<Record<TokenKey,string>>;
export const defaultTheme:Record<TokenKey,string> = {primary:'#174875',secondary:'#35483c',accent:'#d4b68f',surface:'#ffffff',text:'#29382e',tint:'#edf4fa',muted:'#41566b',onPrimary:'#ffffff'};
export interface Document { schemaVersion: 1; title: string; description: string; theme?: Theme; design?: DesignSettings; classes?: Record<string,Styles>; seo?: SEO; blocks: Block[] }
export interface SEO { canonical?: string; noindex?: boolean; language?: 'de'|'en' }
export const classNameValid=(name:string)=>/^[a-z][a-z0-9-]{0,39}$/.test(name)&&!['constructor','prototype'].includes(name);
export type FontFamily = NonNullable<Styles['fontFamily']>;
export interface DesignSettings { headingFont:FontFamily; bodyFont:FontFamily; headingSize:number; bodySize:number; spacing:number; radius:number; buttonPadding:number }
export const defaultDesign:DesignSettings={headingFont:'serif',bodyFont:'sans',headingSize:48,bodySize:16,spacing:40,radius:4,buttonPadding:16};
export const themePresets:Record<string,Record<TokenKey,string>>={
 Ocean:defaultTheme,
 Editorial:{primary:'#35483c',secondary:'#536b54',accent:'#d4b68f',surface:'#faf8f2',text:'#35483c',tint:'#e5e9df',muted:'#526056',onPrimary:'#ffffff'},
 Plum:{primary:'#723c68',secondary:'#694363',accent:'#b47fa9',surface:'#fffaff',text:'#422c40',tint:'#f0e5ef',muted:'#685164',onPrimary:'#ffffff'},
 Terracotta:{primary:'#994d37',secondary:'#804732',accent:'#cb9475',surface:'#fffbf6',text:'#54392e',tint:'#f2e3da',muted:'#745345',onPrimary:'#ffffff'},
 Monochrome:{primary:'#242424',secondary:'#454545',accent:'#777777',surface:'#ffffff',text:'#333333',tint:'#e8e8e8',muted:'#555555',onPrimary:'#ffffff'}
};
export const registry: Record<Kind, {label:string; container:boolean; fields:readonly string[]}> = {
 section:{label:'Section',container:true,fields:[]}, container:{label:'Container',container:true,fields:[]},
 heading:{label:'Heading',container:false,fields:['text','level']}, text:{label:'Text',container:false,fields:['text']},
 image:{label:'Image',container:false,fields:['src','alt']}, button:{label:'Button',container:false,fields:['text','href']},
 link:{label:'Link',container:false,fields:['text','href']}, spacer:{label:'Spacer',container:false,fields:['height']}, faq:{label:'FAQ',container:false,fields:['text','answer']}
};
const object = (v:unknown): v is Record<string,unknown> => typeof v==='object' && v!==null && !Array.isArray(v);
const string = (v:unknown, max:number): v is string => typeof v==='string' && v.length<=max;
const int = (v:unknown,min:number,max:number):v is number => typeof v==='number' && Number.isInteger(v) && v>=min && v<=max;
const color = (v:unknown):v is string => typeof v==='string' && /^#[0-9a-f]{6}$/i.test(v);
/** Links: local paths, fragments, HTTPS. Images: HTTPS or bounded embedded raster only. */
export function safeUrl(v:unknown, image=false):v is string {
 if(typeof v!=='string' || v.length>1_000_000 || /[\s\\\x00-\x1f\x7f]/.test(v)) return false;
 if(image && /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(v)) return true;
 if(v.length>2048) return false;
 if(v.startsWith('https://')) {try {const u=new URL(v);return !!u.hostname && !u.username && !u.password;}catch{return false;}}
 return !image && (/^#[\w-]*$/.test(v) || /^\/(?!\/)[\w./%?&=+#~-]*$/.test(v));
}
const styleColor=(v:unknown)=>color(v)||(typeof v==='string' && tokenKeys.some(k=>v===`var(--cf-${k})`));
export const stateStyleKeys = ['background','color','borderColor','shadow','opacity'] as const;
function validateStyles(v:unknown, path:string, errors:string[], state=false) {
 if(!object(v)){errors.push(`${path}: Styles fehlen`);return;}
 for(const [k,val] of Object.entries(v)) {
  let ok=false;
  switch(k){case 'background':case 'color':case 'borderColor':ok=styleColor(val);break;case 'padding':case 'gap':case 'radius':case 'marginTop':case 'marginBottom':ok=int(val,0,240);break;case 'fontSize':ok=int(val,8,160);break;case 'maxWidth':ok=int(val,100,2000);break;case 'columns':ok=int(val,1,6);break;case 'align':ok=['left','center','right'].includes(String(val)) && typeof val==='string';break;case 'layout':ok=['stack','grid','row'].includes(String(val)) && typeof val==='string';break;case 'width':ok=int(val,1,100);break;case 'minHeight':ok=int(val,0,1200);break;case 'fontFamily':ok=typeof val==='string'&&['sans','serif','mono'].includes(val);break;case 'fontWeight':ok=typeof val==='number'&&[400,500,600,700].includes(val);break;case 'lineHeight':ok=int(val,100,250);break;case 'justify':ok=typeof val==='string'&&['start','center','end','between'].includes(val);break;case 'alignItems':ok=typeof val==='string'&&['start','center','end','stretch'].includes(val);break;case 'borderWidth':ok=int(val,0,12);break;case 'shadow':ok=typeof val==='string'&&['none','soft','strong'].includes(val);break;case 'opacity':ok=int(val,0,100);break;case 'transition':ok=int(val,0,1000);break;case 'wrap':ok=typeof val==='boolean';break;}
  if(state&&!stateStyleKeys.includes(k as typeof stateStyleKeys[number]))ok=false;
  if(!ok) errors.push(`${path}.${k}: ungültiger Style`);
 }
}
export function validateDocument(input:unknown): {ok:true; document:Document}|{ok:false; errors:string[]} {
 const errors:string[]=[]; const ids=new Set<string>(); let count=0;
 if(!object(input)||input.schemaVersion!==1||!string(input.title,200)||!string(input.description,1000)||!Array.isArray(input.blocks)) return {ok:false,errors:['Ungültiges Dokument oder Schema-Version.']};
 if(input.theme!==undefined){if(!object(input.theme))errors.push('Ungültiges Designsystem');else for(const [k,v] of Object.entries(input.theme))if(!tokenKeys.includes(k as TokenKey)||!color(v))errors.push('Ungültiger Design-Token: '+k);}
 if(input.design!==undefined){
  const d=input.design;
  if(!object(d)||Object.keys(d).length!==Object.keys(defaultDesign).length||!Object.keys(d).every(k=>Object.hasOwn(defaultDesign,k))||!['sans','serif','mono'].includes(String(d.headingFont))||typeof d.headingFont!=='string'||!['sans','serif','mono'].includes(String(d.bodyFont))||typeof d.bodyFont!=='string'||!int(d.headingSize,24,96)||!int(d.bodySize,12,24)||!int(d.spacing,8,96)||!int(d.radius,0,40)||!int(d.buttonPadding,6,40))errors.push('Ungültige globale Design-Einstellungen.');
 }
 if(input.classes!==undefined){if(!object(input.classes)||Object.keys(input.classes).length>40)errors.push('Ungültige CSS-Klassen (max. 40).');else for(const [name,styles] of Object.entries(input.classes)){if(!classNameValid(name))errors.push('Ungültiger Klassenname: '+name);validateStyles(styles,'classes.'+name,errors);}}
 if(input.seo!==undefined){const seo=input.seo;if(!object(seo)||Object.keys(seo).some(k=>!['canonical','noindex','language'].includes(k))|| (seo.canonical!==undefined&&(!safeUrl(seo.canonical)||!seo.canonical.startsWith('https://')||new URL(seo.canonical).hash!==''))||(seo.noindex!==undefined&&typeof seo.noindex!=='boolean')||(seo.language!==undefined&&seo.language!=='de'&&seo.language!=='en'))errors.push('Ungültige SEO-Einstellungen.');}
 const documentClasses=input.classes;
 function visit(v:unknown,depth:number,path:string){
  if(++count>300||depth>12){if(errors.length<30)errors.push('Dokumentlimit überschritten (300 Nodes / 12 Ebenen).');return;}
  if(!object(v)||typeof v.type!=='string'||!kinds.includes(v.type as Kind)){errors.push(`${path}: unbekannter Typ`);return;}
  const kind=v.type as Kind; const def=registry[kind];
  if(typeof v.id!=='string'||!/^[a-z][a-z0-9-]{0,63}$/.test(v.id)||ids.has(v.id))errors.push(`${path}: ungültige oder doppelte ID`);else ids.add(v.id);
  if(!string(v.name,100))errors.push(`${path}: Name ungültig`);
  validateStyles(v.styles,`${path}.styles`,errors);for(const key of ['tablet','mobile','hover','focus'] as const)if(v[key]!==undefined)validateStyles(v[key],`${path}.${key}`,errors,key==='hover'||key==='focus');
  if(def.fields.includes('text')&&!string(v.text,10000))errors.push(`${path}: Text ungültig`);
  if(kind==='heading'&&!int(v.level,1,6))errors.push(`${path}: Heading-Level ungültig`);
  if((kind==='button'||kind==='link')&&!safeUrl(v.href))errors.push(`${path}: Link ungültig`);
  if(kind==='image'&&((!safeUrl(v.src,true)&&!(typeof v.src==='string'&&/^cf-media:[a-f0-9]{64}$/.test(v.src)))||!string(v.alt,500)))errors.push(`${path}: Bild oder Alt-Text ungültig`);
  if(v.classRef!==undefined&&(typeof v.classRef!=='string'||!object(documentClasses)||!Object.hasOwn(documentClasses,v.classRef)))errors.push(`${path}: CSS-Klasse fehlt`);
  if(kind==='faq'&&!string(v.answer,10000))errors.push(`${path}: FAQ-Antwort ungültig`);
  if(v.semantic!==undefined&&(kind!=='section'||typeof v.semantic!=='string'||!['section','nav','header','footer'].includes(v.semantic)))errors.push(`${path}: unzulässiges semantisches Element`);
  if(v.navMode!==undefined&&(kind!=='section'||v.semantic!=='nav'||v.navMode!=='hamburger'))errors.push(`${path}: Mobilnavigation ungültig`);
  if(v.sticky!==undefined&&(kind!=='section'||!['nav','header'].includes(String(v.semantic))||typeof v.sticky!=='boolean'))errors.push(`${path}: Sticky-Header ungültig`);
  if(v.interaction!==undefined&&(kind!=='container'||!['tabs','dialog'].includes(String(v.interaction))||typeof v.interaction!=='string'||v.disclosure!==undefined||v.galleryMode!==undefined))errors.push(`${path}: Interaktiver Container ungültig`);
  if(v.disclosure!==undefined&&(kind!=='container'||!string(v.disclosure,100)||!v.disclosure.trim()||v.galleryMode!==undefined))errors.push(`${path}: Aufklappbarer Container ungültig`);
  if(v.galleryMode!==undefined&&(kind!=='container'||typeof v.galleryMode!=='string'||!['grid','masonry','slideshow'].includes(v.galleryMode)))errors.push(`${path}: Galerie-Layout ungültig`);
  if(v.zoom!==undefined&&(kind!=='image'||typeof v.zoom!=='boolean'))errors.push(`${path}: Bildzoom ungültig`);
  if(kind==='spacer'&&!int(v.height,0,240))errors.push(`${path}: Höhe ungültig`);
  if(!Array.isArray(v.children)||(!def.container&&v.children.length>0)){errors.push(`${path}: unzulässige Kinder`);return;}
  for(let i=0;i<v.children.length && count<=300;i++)visit(v.children[i],depth+1,`${path}.${i}`);
 }
 for(let i=0;i<input.blocks.length&&count<=300;i++)visit(input.blocks[i],1,`blocks.${i}`);
 return errors.length?{ok:false,errors}:{ok:true,document:input as unknown as Document};
}
export function findBlock(blocks:Block[],id:string):Block|undefined {for(const b of blocks){if(b.id===id)return b;const child=findBlock(b.children,id);if(child)return child;}return undefined;}
export function updateBlock(doc:Document,id:string,patch:Partial<Omit<Block,'id'|'type'|'children'>>):Document {
 const map=(blocks:Block[]):Block[]=>blocks.map(b=>b.id===id?{...b,...patch}:{...b,children:map(b.children)});
 return {...doc,blocks:map(doc.blocks)};
}

/** Pure tree commands. Positions refer to the destination list AFTER removal. */
export interface BlockLocation {parentId:string|null; index:number; block:Block}
export function locateBlock(blocks:Block[],id:string,parentId:string|null=null):BlockLocation|undefined {
 for(const [index,block] of blocks.entries()){if(block.id===id)return {parentId,index,block};const nested=locateBlock(block.children,id,block.id);if(nested)return nested;}
}
function changeChildren(doc:Document,parentId:string|null,fn:(children:Block[])=>Block[]):Document {
 if(parentId===null)return {...doc,blocks:fn(doc.blocks)};
 const parent=findBlock(doc.blocks,parentId);if(!parent||!registry[parent.type].container)throw new Error('Ziel muss ein Container sein.');
 const map=(bs:Block[]):Block[]=>bs.map(b=>b.id===parentId?{...b,children:fn(b.children)}:{...b,children:map(b.children)});
 return {...doc,blocks:map(doc.blocks)};
}
function checked(doc:Document):Document {const v=validateDocument(doc);if(!v.ok)throw new Error(v.errors[0]);return doc;}
export function insertBlock(doc:Document,parentId:string|null,index:number,block:Block):Document {
 return checked(changeChildren(doc,parentId,bs=>{if(!Number.isInteger(index)||index<0||index>bs.length)throw new Error('Ungültige Einfügeposition.');return [...bs.slice(0,index),block,...bs.slice(index)];}));
}
export function removeBlock(doc:Document,id:string):Document {
 const loc=locateBlock(doc.blocks,id);if(!loc)throw new Error('Element nicht gefunden.');
 return checked(changeChildren(doc,loc.parentId,bs=>bs.filter(b=>b.id!==id)));
}
/** Remove one subtree, keeping an unrelated selection or choosing the nearest surviving sibling. */
export function removeSelection(doc:Document,id:string,selected:string):{document:Document;selected:string} {
 const loc=locateBlock(doc.blocks,id);if(!loc)throw new Error('Element nicht gefunden.');
 const document=removeBlock(doc,id);
 if(findBlock(document.blocks,selected))return {document,selected};
 const siblings=loc.parentId===null?document.blocks:findBlock(document.blocks,loc.parentId)!.children;
 return {document,selected:siblings[loc.index]?.id??siblings[loc.index-1]?.id??loc.parentId??document.blocks[0]?.id??''};
}
export function moveBlock(doc:Document,id:string,parentId:string|null,index:number):Document {
 const loc=locateBlock(doc.blocks,id);if(!loc)throw new Error('Element nicht gefunden.');
 if(parentId===id||(parentId!==null&&findBlock(loc.block.children,parentId)))throw new Error('Ein Element kann nicht in sich selbst verschoben werden.');
 if(loc.parentId===parentId&&loc.index===index)return doc;
 return insertBlock(removeBlock(doc,id),parentId,index,loc.block);
}
export type DropPosition='before'|'inside'|'after';
export function moveRelative(doc:Document,id:string,targetId:string,position:DropPosition):Document {
 if(id===targetId)return doc;
 const source=locateBlock(doc.blocks,id),target=locateBlock(doc.blocks,targetId);if(!source||!target)throw new Error('Element nicht gefunden.');
 if(findBlock(source.block.children,targetId))throw new Error('Ziel liegt innerhalb des verschobenen Elements.');
 const parentId=position==='inside'?targetId:target.parentId;
 let index=position==='inside'?target.block.children.length:target.index+(position==='after'?1:0);
 if(source.parentId===parentId&&source.index<index)index--;
 return moveBlock(doc,id,parentId,index);
}
export function newBlockId():string {return 'node-'+crypto.randomUUID();}
export function createBlock(type:Kind,id=newBlockId()):Block {
 const b:Block={id,type,name:registry[type].label,styles:{},children:[]};
 switch(type){case 'section':b.styles={padding:32};break;case 'container':b.styles={layout:'stack',gap:12};break;case 'heading':Object.assign(b,{text:'Neue Überschrift',level:2});break;case 'text':b.text='Ihr Text';break;case 'button':Object.assign(b,{text:'Mehr erfahren',href:'#',styles:{padding:12,background:'#174875',color:'#ffffff',radius:4}});break;case 'link':Object.assign(b,{text:'Neuer Link',href:'#'});break;case 'image':Object.assign(b,{src:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAACklEQVR4nGNgAAIAAAUAAen63NgAAAAASUVORK5CYII=',alt:'',styles:{}});break;case 'spacer':b.height=24;break;case 'faq':b.text='Häufige Frage';b.answer='Ihre Antwort';break;}
 return b;
}
/** Copies get fresh IDs; fragment links internal to the copied subtree follow the copy. */
export function cloneBlock(block:Block,makeId:()=>string=newBlockId):Block {
 const ids=new Map<string,string>();function collect(b:Block){ids.set(b.id,makeId());b.children.forEach(collect);}collect(block);
 function copy(b:Block):Block {const href=b.href;const target=href?.startsWith('#cf-')?ids.get(href.slice(4)):undefined;return {...b,id:ids.get(b.id)!,...(target?{href:'#cf-'+target}:{}),styles:{...b.styles},...(b.mobile?{mobile:{...b.mobile}}:{}),...(b.tablet?{tablet:{...b.tablet}}:{}),...(b.hover?{hover:{...b.hover}}:{}),...(b.focus?{focus:{...b.focus}}:{}),children:b.children.map(copy)};}
 return copy(block);
}
export type Composition='hero'|'services'|'contact'|'faq'|'gallery'|'navigation';
export function createComposition(kind:Composition):Block {
 const section=createBlock('section');section.name={hero:'Hero-Bereich',services:'Leistungsbereich',contact:'Kontaktbereich',faq:'FAQ-Bereich',gallery:'Bildergalerie',navigation:'Navigation'}[kind];section.styles={padding:40,background:kind==='contact'?'#edf4fa':'#ffffff'};section.mobile={padding:24};
 const wrap=createBlock('container');wrap.styles={layout:'stack',gap:16,maxWidth:1120};
 const heading=createBlock('heading');heading.text={hero:'Willkommen auf Ihrer Website',services:'Unsere Leistungen',contact:'Kontaktieren Sie uns',faq:'Häufige Fragen',gallery:'Galerie',navigation:'Navigation'}[kind];heading.styles={fontSize:36,color:'#174875'};heading.mobile={fontSize:28};
 const text=createBlock('text');text.text='Hier ist Platz für Ihre Inhalte.';wrap.children=[heading,text];
 if(kind==='services'){const grid=createBlock('container');grid.name='Leistungskarten';grid.styles={layout:'grid',columns:3,gap:16};grid.children=Array.from({length:3},(_,i)=>{const card=createBlock('container');card.styles={layout:'stack',gap:8,padding:16,background:'#edf4fa'};const h=createBlock('heading');h.level=3;h.text=`Leistung ${i+1}`;card.children=[h,createBlock('text')];return card;});wrap.children.push(grid);}else if(kind==='faq'){wrap.children=[heading,...Array.from({length:3},(_,i)=>{const b=createBlock('faq');b.text=`Frage ${i+1}`;return b;})];}else if(kind==='gallery'){const grid=createBlock('container');grid.name='Galerie-Raster';grid.galleryMode='grid';grid.styles={layout:'grid',columns:3,gap:16};grid.children=Array.from({length:3},()=>({...createBlock('image'),zoom:true,alt:'Galeriebild – bitte ersetzen'}));wrap.children=[heading,grid];}else if(kind==='navigation'){section.semantic='nav';wrap.styles={layout:'row',justify:'between',gap:16,maxWidth:1120};wrap.children=[{...createBlock('link'),text:'IHRE MARKE',href:'#'},{...createBlock('link'),text:'Start',href:'#'}];}else wrap.children.push(createBlock('button'));
 section.children=[wrap];return section;
}
export interface History {past:Document[]; present:Document; future:Document[]}
export function createHistory(present:Document):History{return {past:[],present,future:[]};}
export function commitHistory(h:History,present:Document):History {if(h.present===present)return h;return {past:[...h.past,h.present].slice(-40),present,future:[]};}
export function undoHistory(h:History):History {if(!h.past.length)return h;return {past:h.past.slice(0,-1),present:h.past[h.past.length-1],future:[h.present,...h.future]};}
export function redoHistory(h:History):History {if(!h.future.length)return h;return {past:[...h.past,h.present].slice(-40),present:h.future[0],future:h.future.slice(1)};}

/** Insert a new block at a visual drop location; null is the page end. */
export function insertRelative(doc:Document,block:Block,targetId:string|null,position:DropPosition):Document {
 if(targetId===null)return insertBlock(doc,null,doc.blocks.length,block);
 const t=locateBlock(doc.blocks,targetId);if(!t)throw new Error('Zielelement nicht gefunden.');
 return position==='inside'?insertBlock(doc,targetId,t.block.children.length,block):insertBlock(doc,t.parentId,t.index+(position==='after'?1:0),block);
}

/** Explicit opt-in for older drafts: map recognized palette values and untouched Northline layout defaults only.
 * Unknown colors and explicit responsive/state overrides stay as authored. */
export function adoptDesign(doc:Document):Document {
 const palette:Record<string,TokenKey>={'#174875':'primary','#35483c':'secondary','#d4b68f':'accent','#edf4fa':'tint','#285e87':'secondary','#41566b':'muted','#29382e':'text'};
 const known:Record<string,Partial<Styles>>={hero:{padding:56},projects:{padding:40},contact:{padding:36},'hero-grid':{gap:36},'hero-copy':{gap:20},'project-wrap':{gap:24},'project-grid':{gap:16},'hero-title':{fontSize:48},'project-heading':{fontSize:38},'contact-title':{fontSize:32},'hero-text':{fontSize:17},'hero-button':{padding:16,radius:4},'hero-image':{radius:3},'card-1':{gap:12},'card-2':{gap:12},'card-3':{gap:12},'card-heading-1':{fontSize:24},'card-heading-2':{fontSize:24},'card-heading-3':{fontSize:24},'card-text-1':{fontSize:14},'card-text-2':{fontSize:14},'card-text-3':{fontSize:14}};
 const walk=(b:Block):Block=>{
  const styles={...b.styles};
  for(const k of ['background','color','borderColor'] as const){const v=styles[k]?.toLowerCase();if(!v)continue;const token=v==='#ffffff'?(k==='background'?'surface':k==='color'&&(b.type==='button'||b.id==='contact')?'onPrimary':undefined):palette[v];if(token)styles[k]=`var(--cf-${token})`;}
  // Match exact values, not just IDs; deliberate overrides with other values survive.
  for(const [k,v] of Object.entries(known[b.id]??{}))if(styles[k as keyof Styles]===v)delete styles[k as keyof Styles];
  const mobile=b.mobile?{...b.mobile}:undefined;
  if(mobile&&((b.id==='hero'||b.id==='projects')&&mobile.padding===24))delete mobile.padding;
  if(mobile&&((b.id==='hero-title'&&mobile.fontSize===39)||(b.id==='project-heading'&&mobile.fontSize===30)))delete mobile.fontSize;
  return {...b,styles,...(mobile?{mobile}:{}),children:b.children.map(walk)};
 };
 return checked({...doc,design:doc.design??{...defaultDesign},blocks:doc.blocks.map(walk)});
}
/** Only for newly created blocks, never pasted or duplicated user content. */
export function themedNewBlock(b:Block):Block {
 const styles={...b.styles};
 if(b.type==='section')delete styles.padding;
 if(b.type==='container')delete styles.gap;
 if(b.type==='heading')delete styles.fontSize;
 if(b.type==='button'){delete styles.padding;delete styles.radius;styles.background='var(--cf-primary)';styles.color='var(--cf-onPrimary)';}
 if(styles.background==='#edf4fa')styles.background='var(--cf-tint)';
 if(styles.background==='#ffffff')styles.background='var(--cf-surface)';
 if(styles.color==='#174875')styles.color='var(--cf-primary)';
 const mobile=b.mobile?{...b.mobile}:undefined;if(mobile){if(b.type==='section')delete mobile.padding;if(b.type==='heading')delete mobile.fontSize;}
 return {...b,styles,...(mobile?{mobile}:{}),children:b.children.map(themedNewBlock)};
}
