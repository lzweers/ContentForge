import {applyBinding,pageBindings,visibleEntries,detailDocument,detailPath} from './content-model.ts';
import {createBlock,createComposition,themedNewBlock,defaultDesign,validateDocument,type Block,type Document,type Composition} from '../../../packages/document/src/index.ts';
import {illustration} from '../../../examples/illustration.ts';
import type {Page,Project} from './project-model.ts';
export const pageTemplates=[
 {id:'blank',label:'Leere Seite',description:'Ohne vorgegebene Inhalte',category:'Grundlagen',slug:'seite'},
 {id:'standard',label:'Standardseite',description:'Titel, Bild und Text',category:'Grundlagen',slug:'informationen'},
 {id:'about',label:'Über uns',description:'Unternehmen, Geschichte und Werte',category:'Unternehmen',slug:'ueber-uns'},
 {id:'services',label:'Leistungen',description:'Angebote, Ablauf und Beratung',category:'Unternehmen',slug:'leistungen'},
 {id:'gallery',label:'Galerie',description:'Bildraster mit Zoom',category:'Inhalte',slug:'galerie'},
 {id:'contact',label:'Kontakt',description:'Kontaktinformationen und Hinweise',category:'Unternehmen',slug:'kontakt'},
 {id:'landing',label:'Landingpage',description:'Hero, Vorteile und Call to Action',category:'Grundlagen',slug:'angebot'},
 {id:'news',label:'Blog / News',description:'Statische Beitragskarten',category:'Inhalte',slug:'blog'},
 {id:'career',label:'Karriere',description:'Arbeitgeber und Stellenbeispiele',category:'Unternehmen',slug:'karriere'},
 {id:'personal',label:'Über mich',description:'Profil, Erfahrung und Arbeitsweise',category:'Inhalte',slug:'ueber-mich'},
 {id:'team',label:'Team',description:'Rollen und Zusammenarbeit',category:'Unternehmen',slug:'team'},
 {id:'pricing',label:'Preise',description:'Angebotspakete und Preisbeispiele',category:'Angebote',slug:'preise'},
 {id:'menu',label:'Speisekarte',description:'Gerichte, Getränke und Preise',category:'Angebote',slug:'speisekarte'},
 {id:'hours',label:'Öffnungszeiten',description:'Wochenplan, Anfahrt und Termine',category:'Angebote',slug:'oeffnungszeiten'},
 {id:'portfolio',label:'Referenzen / Projekte',description:'Projektbeispiele mit Aufgaben und Ergebnissen',category:'Inhalte',slug:'projekte'},
 {id:'article',label:'Blogartikel',description:'Lesbarer redaktioneller Einzelbeitrag',category:'Inhalte',slug:'artikel'},
 {id:'faq',label:'FAQ',description:'Aufklappbare Fragen und Antworten',category:'Grundlagen',slug:'faq'},
 {id:'events',label:'Veranstaltungen',description:'Termine, Ablauf und Teilnahme',category:'Angebote',slug:'veranstaltungen'},
 {id:'imprint',label:'Impressum',description:'Ausfüllhilfe, kein rechtlich fertiger Text',category:'Rechtliches',slug:'impressum'},
 {id:'privacy',label:'Datenschutz',description:'Ausfüllhilfe, kein rechtlich fertiger Text',category:'Rechtliches',slug:'datenschutz'},
 {id:'booking',label:'Termin / Reservierung',description:'Ablauf und Kontakt, kein Buchungssystem',category:'Angebote',slug:'termine'},
] as const;
export type PageTemplate=typeof pageTemplates[number]['id'];
export type PageLayout='standalone'|'shared'|'headerless';
export type NewPage={name:string;slug:string;template:PageTemplate;layout:PageLayout;includeInMenu?:boolean};
export const homePage=(p:Project)=>p.pages.find(page=>page.slug==='/')!;
const legacyNav=(b:Block)=>b.type==='section'&&b.id==='header'&&b.children.some(c=>c.id==='nav-row');
const navBlock=(b:Block)=>b.type==='section'&&(b.semantic==='nav'||legacyNav(b));
const header=(b:Block)=>b.type==='section'&&(navBlock(b)||b.semantic==='header');
const footer=(b:Block)=>b.type==='section'&&b.semantic==='footer';
export function templateSlug(value:string):string{return value.toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,120).replace(/-$/,'');}
export function availableTemplateSlug(project:Project,value:string):string{const base='/'+(templateSlug(value)||'seite');let result=base,n=2;while(project.pages.some(p=>p.slug===result))result=base+'-'+n++;return result;}
function text(value:string):Block{return {...createBlock('text'),text:value};}
function heading(value:string,level:1|2|3=2):Block{return {...createBlock('heading'),text:value,level,styles:{color:'var(--cf-primary)'}};}
function image():Block{return {...createBlock('image'),src:illustration,alt:'Beispielillustration – bitte ersetzen'};}
function section(name:string,children:Block[],tint=false):Block{return {...createBlock('section'),name,styles:{background:tint?'var(--cf-tint)':'var(--cf-surface)'},children:[{...createBlock('container'),styles:{layout:'stack',maxWidth:1120,gap:20},children}]};}
function composition(kind:Composition,title?:string):Block{const b=themedNewBlock(createComposition(kind));if(title)b.children[0].children[0].text=title;function walk(n:Block){if(n.type==='image'){n.src=illustration;n.alt='Beispielillustration – bitte ersetzen';}n.children.forEach(walk);}walk(b);return b;}
function hero(name:string,description:string):Block{const left={...createBlock('container'),styles:{layout:'stack' as const,gap:16,alignItems:'start' as const},children:[heading(name,1),text(description)]};const grid={...createBlock('container'),styles:{layout:'grid' as const,columns:2,gap:24,alignItems:'center' as const},children:[left,image()]};return section('Einführung',[grid],true);}
function cards(title:string,labels:string[]):Block{const b=composition('services',title);const grid=b.children[0].children[2];grid.children.forEach((card,i)=>{card.children[0].text=labels[i];card.children[1].text='Hier können Sie Ihre Inhalte ergänzen.';});return b;}
function faqItem(question:string,answer:string):Block{return {...createBlock('faq'),text:question,answer};}
function infoCards(title:string,items:[string,string][]):Block{return section(title,[heading(title),{...createBlock('container'),styles:{layout:'grid',columns:Math.min(items.length,3),gap:20},tablet:{columns:2},mobile:{columns:1},children:items.map(([h,t])=>({...createBlock('container'),styles:{layout:'stack',gap:12,padding:24,background:'var(--cf-tint)'},children:[heading(h,3),text(t)]}))}]);}
export function templateDocument(kind:PageTemplate,name:string,base:Document):Document{
 const title=name.trim().slice(0,100)||'Neue Seite';let blocks:Block[]=[];
 switch(kind){case 'blank':break;case 'standard':blocks=[hero(title,'Hier beginnt Ihre neue Seite.'),section('Inhalt',[heading('Weitere Informationen'),text('Ergänzen Sie hier Ihren Inhalt.')])];break;
 case 'about':blocks=[hero(title,'Lernen Sie unser Unternehmen und unsere Geschichte kennen.'),cards('Unsere Werte',['Qualität','Vertrauen','Zusammenarbeit'])];break;
 case 'services':blocks=[section('Einleitung',[heading(title,1),text('Entdecken Sie unsere Leistungen.')],true),cards('Was wir anbieten',['Beratung','Planung','Umsetzung']),section('Kontakt',[heading('Sprechen Sie uns an'),text('Ergänzen Sie Ihre Kontaktinformationen.')])];break;
 case 'gallery':{const g=composition('gallery',title);g.children[0].children[0].level=1;blocks=[g,section('Bildinformationen',[text('Entdecken Sie unsere Projekte. Ersetzen Sie die Beispielbilder durch eigene Medien.')])];break;}
 case 'contact':blocks=[section('Kontakt',[heading(title,1),text('Wir freuen uns auf Ihre Anfrage.'),{...createBlock('container'),styles:{layout:'grid',columns:2,gap:24},children:[{...createBlock('container'),styles:{layout:'stack',gap:12},children:[heading('Kontaktinformationen',3),text('E-Mail und Telefonnummer ergänzen'),heading('Adresse',3),text('Straße, Postleitzahl und Ort ergänzen')]},image()]}],true),composition('faq')];break;
 case 'landing':{const h=hero(title,'Ein überzeugendes Angebot für Ihre Zielgruppe.');h.children[0].children[0].children[0].children.push({...themedNewBlock(createBlock('button')),text:'Mehr erfahren',href:'#'});blocks=[h,cards('Ihre Vorteile',['Vorteil 1','Vorteil 2','Vorteil 3']),composition('faq')];break;}
 case 'news':blocks=[section('News',[heading(title,1),text('Aktuelle Informationen und Geschichten.')],true),cards('Neueste Beiträge',['Beitrag 1','Beitrag 2','Beitrag 3'])];break;
 case 'career':blocks=[hero(title,'Gestalten Sie Ihre Zukunft mit uns.'),cards('Offene Stellen – Beispiele',['Position 1','Position 2','Position 3']),section('Bewerbung',[heading('Bewerben Sie sich'),text('Ergänzen Sie hier Ihre Bewerbungsinformationen.')])];break;
 case 'personal':blocks=[hero(title,'Ich verbinde Neugier, Erfahrung und eine klare Arbeitsweise.'),section('Mein Weg',[heading('Was mich antreibt'),text('Gute Projekte beginnen mit Zuhören. Ich entwickle Ideen Schritt für Schritt und lege Wert auf verständliche Ergebnisse.'),heading('Meine Schwerpunkte'),text('Konzeption, Gestaltung und Umsetzung – vom ersten Entwurf bis zur Übergabe.')])];break;
 case 'team':blocks=[section('Team',[heading(title,1),text('Unterschiedliche Stärken, ein gemeinsames Ziel.')],true),infoCards('Wer wir sind',[['Projektleitung','Koordiniert die Zusammenarbeit und hält den Überblick.'],['Fachteam','Entwickelt passende Lösungen und setzt sie sorgfältig um.'],['Kundenservice','Begleitet Anfragen und sorgt für klare Kommunikation.']])];break;
 case 'pricing':blocks=[section('Preise',[heading(title,1),text('Beispielpakete zur Orientierung. Preise vor Veröffentlichung anpassen.')],true),infoCards('Pakete',[['Basis · 49 €','Erstgespräch und kompakte Bestandsaufnahme.'],['Plus · 99 €','Vertiefende Beratung mit konkretem Maßnahmenplan.'],['Individuell','Ein Angebot passend zu Umfang und Anforderungen.']]),section('Hinweise',[heading('Was ist enthalten?'),text('Leistungsumfang, Steuern und mögliche Zusatzkosten vor Veröffentlichung ergänzen.')])];break;
 case 'menu':blocks=[section('Speisekarte',[heading(title,1),text('Eine kleine Auswahl saisonaler Beispielgerichte.')],true),infoCards('Aus der Küche',[['Tomaten-Bruschetta · 7 €','Geröstetes Brot, Tomaten, Basilikum.'],['Ofengemüse · 14 €','Saisonales Gemüse mit Kräutern und Zitronendressing.'],['Pasta al limone · 16 €','Pasta mit Zitronensauce und Parmesan.']]),infoCards('Getränke',[['Hauslimonade · 4 €','Zitrone und Minze.'],['Espresso · 2,50 €','Frisch zubereitet.']]),section('Hinweise',[text('Beispielpreise. Allergene, Zusatzstoffe und weitere Pflichtangaben anhand des tatsächlichen Angebots ergänzen.')])];break;
 case 'hours':blocks=[section('Öffnungszeiten',[heading(title,1),text('Beispielzeiten – bitte mit den tatsächlichen Öffnungszeiten ersetzen.')],true),infoCards('Unsere Woche',[['Montag – Freitag','09:00 – 18:00 Uhr'],['Samstag','10:00 – 14:00 Uhr'],['Sonntag','Geschlossen']]),section('Anfahrt',[heading('So finden Sie uns'),text('Adresse, Hinweise zur Anfahrt und Erreichbarkeit ergänzen.')])];break;
 case 'portfolio':blocks=[section('Projekte',[heading(title,1),text('Eine Auswahl fiktiver Projekte und ihrer Lösungsansätze.')],true),infoCards('Ausgewählte Arbeiten',[['Neuer Markenauftritt','Aufgabe: Ein konsistentes Design. Lösung: ein flexibles visuelles System.'],['Digitaler Service','Aufgabe: Prozesse vereinfachen. Lösung: eine übersichtliche Nutzerführung.'],['Konzept & Umsetzung','Aufgabe: eine Idee greifbar machen. Lösung: schrittweise prototypische Entwicklung.']])];break;
 case 'article':blocks=[section('Artikel',[heading(title,1),text('Redaktion · 5 Minuten Lesezeit · Beispielbeitrag')],true),section('Lesebereich',[heading('Kleine Schritte, klare Ergebnisse'),text('Ein gutes Projekt beginnt mit einer konkreten Frage: Was soll sich für die Menschen verbessern, die das Ergebnis nutzen?'),heading('Von der Idee zur Umsetzung'),text('Notieren Sie die wichtigsten Ziele, priorisieren Sie die Aufgaben und prüfen Sie regelmäßig das Ergebnis. So lassen sich Änderungen früh erkennen.'),heading('Fazit'),text('Ein klarer Prozess schafft Raum für gute Entscheidungen und bessere Ergebnisse.')])];break;
 case 'faq':blocks=[section('FAQ',[heading(title,1),text('Antworten auf häufige Fragen.')],true),section('Fragen',[faqItem('Wie beginnt die Zusammenarbeit?','Wir klären zunächst das Ziel und besprechen die nächsten Schritte.'),faqItem('Wie erfahre ich die Kosten?','Sie erhalten ein auf den Umfang abgestimmtes Angebot.'),faqItem('Kann ich später Änderungen vornehmen?','Ja, Inhalte und Gestaltung können jederzeit angepasst werden.')])];break;
 case 'events':blocks=[section('Veranstaltungen',[heading(title,1),text('Beispielprogramm – Termine und Anmeldung ergänzen.')],true),infoCards('Programm',[['Einführung · Vormittag','Ankommen, Kennenlernen und kurzer Überblick.'],['Workshop · Nachmittag','Gemeinsam Ideen entwickeln und ausprobieren.'],['Austausch · Abschluss','Ergebnisse besprechen und nächste Schritte planen.']])];break;
 case 'imprint':blocks=[section('Impressum',[heading(title,1),text('MUSTER / NICHT VERÖFFENTLICHUNGSFERTIG. Die folgenden Felder sind eine redaktionelle Ausfüllhilfe, keine Rechtsberatung.'),heading('Anbieter und Anschrift'),text('[Vollständiger Name oder Firma, ladungsfähige Anschrift]'),heading('Kontakt und Vertretung'),text('[Tatsächliche Kontaktdaten und gegebenenfalls Vertretungsberechtigte]'),heading('Weitere Angaben'),text('[Je nach Tätigkeit und Rechtsform erforderliche Angaben fachkundig ermitteln und ergänzen.]')])];break;
 case 'privacy':blocks=[section('Datenschutz',[heading(title,1),text('MUSTER / NICHT VERÖFFENTLICHUNGSFERTIG. Keine fertige Datenschutzerklärung.'),heading('Verantwortliche Stelle'),text('[Verantwortliche und Kontakt ergänzen]'),heading('Datenverarbeitung'),text('[Tatsächliche Hosting-, Kontakt-, Analyse- und sonstige Verarbeitungsvorgänge ermitteln und beschreiben]'),heading('Weitere Informationen'),text('[Rechtsgrundlagen, Empfänger, Speicherfristen, Rechte und weitere erforderliche Informationen fachkundig prüfen lassen.]')])];break;
 case 'booking':blocks=[section('Termin',[heading(title,1),text('Wählen Sie Ihr Anliegen und vereinbaren Sie einen Termin über die angegebenen Kontaktwege.')],true),infoCards('So funktioniert es',[['1 · Anfrage','Teilen Sie Ihren Terminwunsch mit.'],['2 · Abstimmung','Wir klären Verfügbarkeit und Umfang.'],['3 · Bestätigung','Sie erhalten eine persönliche Rückmeldung.']]),section('Kontakt',[heading('Termin anfragen'),text('Hier echte Kontaktinformationen ergänzen. Diese Vorlage verarbeitet keine Buchungen.')])];break;}

 return {schemaVersion:1,title,description:kind==='blank'?'':`${title} – Beispielseite zum Anpassen.`,...((kind==='imprint'||kind==='privacy'||base.seo)?{seo:{...(base.seo?.language?{language:base.seo.language}:{}),...((kind==='imprint'||kind==='privacy'||base.seo?.noindex)?{noindex:true}:{})}}:{}),theme:base.theme,design:base.design??{...defaultDesign},classes:base.classes,blocks};
}
function defaultHeader(project:Project):Block{const b=composition('navigation');b.name='Globaler Header / Navigation';b.children[0].children[0].text=project.name;b.children[0].children[0].href='/';b.children[0].children[1].href='/';b.children[0].styles.wrap=true;b.styles.padding=16;return b;}
function defaultFooter(project:Project):Block{return {...section('Globaler Footer',[text(project.name),{...createBlock('link'),text:'Startseite',href:'/'}]),semantic:'footer',styles:{padding:24,background:'var(--cf-primary)',color:'var(--cf-onPrimary)'}};}
export function ensureSharedLayout(project:Project):Project{const home=homePage(project),blocks=home.document.blocks.map(b=>legacyNav(b)&&!b.semantic?{...b,semantic:'nav' as const}:b);const next=[...(blocks.some(header)?[]:[defaultHeader(project)]),...blocks,...(blocks.some(footer)?[]:[defaultFooter(project)])];return {...project,pages:project.pages.map(p=>p.id===home.id?{...p,document:{...p.document,blocks:next}}:p)};}
export function addTemplatePage(project:Project,input:NewPage,id=crypto.randomUUID()):Project{const p=input.layout==='standalone'?project:ensureSharedLayout(project);const next={...p,pages:[...p.pages,{id,name:input.name,slug:input.slug,layout:input.layout,document:templateDocument(input.template,input.name,homePage(p).document)}]};const menu=homePage(p).menu;return input.includeInMenu&&menu!==undefined?configureNavigation(next,[...menu,id]):next;}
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
