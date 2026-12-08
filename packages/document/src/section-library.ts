import {cloneBlock,createBlock,createComposition,findBlock,insertBlock,registry,themedNewBlock,validateDocument,type Block,type Composition,type Document,type GalleryMode} from './index.ts';
export const sectionPresets = [
 {id:'hero',label:'Hero · Text und Button',category:'Hero'},
 {id:'hero-split',label:'Hero · Bild und Text',category:'Hero'},
 {id:'services',label:'Leistungskarten',category:'Inhalte'},
 {id:'image-text',label:'Bild & Text',category:'Inhalte'},
 {id:'contact',label:'Kontakt & CTA',category:'Inhalte'},
 {id:'faq',label:'FAQ / Akkordeon',category:'Inhalte'},
 {id:'gallery',label:'Galerie · Grid',category:'Galerien'},
 {id:'gallery-masonry',label:'Galerie · Masonry',category:'Galerien'},
 {id:'gallery-slideshow',label:'Galerie · Slideshow',category:'Galerien'},
 {id:'navigation',label:'Navigation',category:'Layout'},
 {id:'footer',label:'Footer',category:'Layout'},
 {id:'navigation-responsive',label:'Navigation · Hamburger',category:'Layout'},
 {id:'navigation-dropdown',label:'Navigation · Menügruppe',category:'Layout'},
 {id:'accordion-content',label:'Akkordeon · freie Inhalte',category:'Inhalte'},
 {id:'pricing',label:'Preise · Vergleichskarten',category:'Inhalte'},
 {id:'cta-banner',label:'Call to Action · Banner',category:'Inhalte'},
 {id:'tabs-content',label:'Tabs · freie Inhalte',category:'Inhalte'},
 {id:'modal-dialog',label:'Dialog · Pop-up',category:'Inhalte'}
] as const;
export type SectionPreset=typeof sectionPresets[number]['id'];
export function makeSection(id:SectionPreset,doc:Document,image:string):Block {
 if(!sectionPresets.some(p=>p.id===id))throw new Error('Unbekannte Vorlage.');
 const base:Composition=id==='hero-split'||id==='image-text'?'hero':id==='gallery-masonry'||id==='gallery-slideshow'?'gallery':id==='footer'||id==='cta-banner'||id==='tabs-content'||id==='modal-dialog'?'contact':id==='navigation-responsive'||id==='navigation-dropdown'?'navigation':id==='accordion-content'?'faq':id==='pricing'?'services':id;
 const block=createComposition(base);const wrap=block.children[0];
 if(id==='hero-split'||id==='image-text'){
  const copy={...createBlock('container'),name:'Textspalte',children:wrap.children};
  const img=createBlock('image');img.name='Beispielbild';wrap.children=[copy,img];wrap.styles={...wrap.styles,layout:'grid',columns:2};block.name=id==='hero-split'?'Hero mit Bild':'Bild und Text';
  if(id==='image-text'){wrap.children.reverse();copy.children[0].text='Über unser Unternehmen';copy.children.pop();}
 }
 if(id==='gallery'||id==='gallery-masonry'||id==='gallery-slideshow'){
  const grid=wrap.children[1];grid.name='Galerie';grid.galleryMode=id==='gallery'?'grid':id==='gallery-masonry'?'masonry':'slideshow';
 }
 if(id==='navigation-responsive'||id==='navigation-dropdown'){block.navMode='hamburger';block.name='Responsive Navigation';block.styles.padding=16;wrap.children[1].href='/';wrap.children.push({...createBlock('link'),text:'Kontakt',href:'/kontakt'});if(id==='navigation-dropdown'){wrap.children.push({...createBlock('container'),name:'Menügruppe',disclosure:'Weitere Seiten',children:[{...createBlock('link'),text:'Über uns',href:'/ueber-uns'},{...createBlock('link'),text:'Leistungen',href:'/leistungen'}]});}}
 if(id==='accordion-content'){block.name='Aufklappbare Inhalte';wrap.children=[{...createBlock('heading'),text:'Weitere Informationen'},...['Details','Weitere Leistungen'].map(label=>({...createBlock('container'),name:label,disclosure:label,children:[createBlock('text'),createBlock('button')]}))];}
 if(id==='pricing'){block.name='Preise';wrap.children[0].text='Unsere Angebote';wrap.children[1].text='Wählen Sie das passende Angebot.';wrap.children[2].children.forEach((card,i)=>{card.children[0].text=['Basis','Plus','Premium'][i];card.children[1].text='Preis und Leistungsumfang ergänzen';card.children.push(createBlock('button'));});}
 if(id==='cta-banner'){block.name='Call to Action';wrap.children[0].text='Bereit für Ihr nächstes Projekt?';wrap.children[1].text='Wir freuen uns auf Ihre Anfrage.';}
 if(id==='tabs-content'){block.name='Tabs';wrap.children=[{...createBlock('heading'),text:'Unsere Angebote'},{...createBlock('container'),name:'Angebote',interaction:'tabs',styles:{layout:'stack',gap:12},children:['Beratung','Entwicklung','Support'].map(name=>({...createBlock('container'),name,styles:{layout:'stack',gap:8},children:[{...createBlock('heading'),level:3,text:name},createBlock('text')]}))}];}
 if(id==='modal-dialog'){block.name='Dialog';wrap.children=[{...createBlock('heading'),text:'Weitere Informationen'},{...createBlock('container'),name:'Details öffnen',interaction:'dialog',styles:{layout:'stack',gap:12},children:[{...createBlock('heading'),level:3,text:'Weitere Details'},createBlock('text')]}];}
 if(id==='footer'){block.name='Footer';block.semantic='footer';block.styles.background='var(--cf-primary)';wrap.children=[{...createBlock('text'),text:'© Ihr Unternehmen',styles:{color:'var(--cf-onPrimary)'}},{...createBlock('link'),text:'Kontakt',href:'/kontakt',styles:{color:'var(--cf-onPrimary)'}}];}
 function populate(b:Block){if(b.type==='image'){b.src=image;b.alt='Beispielbild – bitte ersetzen';}b.children.forEach(populate);}populate(block);
 return doc.design?themedNewBlock(block):block;
}
export function setGalleryMode(doc:Document,id:string,mode:GalleryMode|undefined):Document {
 if(findBlock(doc.blocks,id)?.type!=='container')throw new Error('Galerie benötigt einen Container.');
 const map=(b:Block):Block=>b.id===id?{...b,galleryMode:mode, ...(mode?{disclosure:undefined,interaction:undefined}:{}),styles:mode==='grid'?{...b.styles,layout:'grid',columns:b.styles.columns??3}:b.styles}: {...b,children:b.children.map(map)};
 const next={...doc,blocks:doc.blocks.map(map)};const v=validateDocument(next);if(!v.ok)throw new Error(v.errors[0]);return next;
}
export interface SavedSection {id:string;name:string;block:Block}
export const sectionLimit=1_500_000;
export function snapshotSection(doc:Document,block:Block,name:string):SavedSection {
 if(!registry[block.type].container)throw new Error('Bitte einen Abschnitt oder Container auswählen.');
 if(!name.trim()||name.trim().length>100)throw new Error('Name muss 1–100 Zeichen enthalten.');
 const detach=(b:Block):Block=>{const copy={...b,styles:{...(b.classRef?doc.classes?.[b.classRef]:{}),...b.styles},children:b.children.map(detach)};delete copy.classRef;return copy;};
 const saved={id:crypto.randomUUID(),name:name.trim(),block:detach(structuredClone(block))};
 readSections(JSON.stringify([saved]));return saved;
}
export function readSections(raw:string|null):SavedSection[]{
 if(!raw)return [];if(raw.length>sectionLimit)throw new Error('Vorlagenbibliothek zu groß.');
 const parsed:unknown=JSON.parse(raw);if(!Array.isArray(parsed)||parsed.length>20)throw new Error('Ungültige Vorlagenbibliothek.');
 const ids=new Set<string>();for(const entry of parsed){if(!entry||typeof entry.id!=='string'||!/^[a-f0-9-]{36}$/.test(entry.id)||ids.has(entry.id)||typeof entry.name!=='string'||!entry.name.trim()||entry.name.length>100)throw new Error('Ungültige Vorlage.');ids.add(entry.id);const v=validateDocument({schemaVersion:1,title:entry.name,description:'',blocks:[entry.block]});if(!v.ok||!registry[v.document.blocks[0].type].container)throw new Error('Ungültiger Vorlageninhalt.');}
 return parsed as SavedSection[];
}
export function insertSection(doc:Document,block:Block):{document:Document;selected:string}{const cloned=cloneBlock(block);const next=insertBlock(doc,null,doc.blocks.length,cloned);if(JSON.stringify(next,null,2).length>2_000_000)throw new Error('Vorlage überschreitet das Dokumentlimit.');return {document:next,selected:cloned.id};}
