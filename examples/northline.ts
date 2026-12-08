import { adoptDesign, type Block, type Document, type Kind, type Styles } from '../packages/document/src/index.ts';
import { illustration } from './illustration.ts';
function b(id:string,type:Kind,name:string,styles:Styles,props:Partial<Block>={},children:Block[]=[]):Block{return {id,type,name,styles,children,...props};}
export const northline:Document={schemaVersion:1,title:'Northline Studio – Unternehmenswebsite',description:'Beispiel einer einfachen Unternehmenswebsite.',blocks:[
 b('header','section','Navigation',{background:'var(--cf-surface)',padding:24}, {},[
  b('nav-row','container','Navigation Container',{layout:'row',gap:24,maxWidth:1120},{},[
   b('brand','link','Marke',{fontSize:18,color:'var(--cf-primary)'},{text:'NORTHLINE STUDIO.',href:'#cf-header'}),b('nav-work','link','Leistungen',{fontSize:13},{text:'Leistungen',href:'#cf-projects'}),b('nav-contact','link','Kontakt',{fontSize:13},{text:'Kontakt',href:'#cf-contact'})])]),
 b('hero','section','Hero Section',{background:'#edf4fa',padding:56},{mobile:{padding:24}},[
  b('hero-grid','container','Hero Grid',{layout:'grid',columns:2,gap:36,maxWidth:1120},{},[
   b('hero-copy','container','Hero Content',{layout:'stack',gap:20},{},[
    b('eyebrow','text','Eyebrow',{fontSize:12,color:'#285e87'},{text:'PLANUNG · BERATUNG · GESTALTUNG'}),
    b('hero-title','heading','Hero Heading',{fontSize:48,color:'var(--cf-primary)'},{level:1,text:'Ihr Partner für moderne Räume.',mobile:{fontSize:39}}),
    b('hero-text','text','Beschreibung',{fontSize:17,color:'#41566b'},{text:'Wir planen und gestalten individuelle Räume für Privat- und Geschäftskunden.'}),
    b('hero-button','button','CTA Button',{background:'var(--cf-primary)',color:'#ffffff',padding:16,radius:4},{text:'Unsere Leistungen →',href:'#cf-projects'})]),
   b('hero-image','image','Architektur Illustration',{radius:3},{src:illustration,alt:'Stilisierte Illustration eines modernen Gebäudes'})])]),
 b('projects','section','Leistungen',{padding:40,background:'var(--cf-surface)'},{mobile:{padding:24}},[
  b('project-wrap','container','Projekt Container',{maxWidth:1120,layout:'stack',gap:24},{},[
   b('project-heading','heading','Projekt Überschrift',{fontSize:38},{text:'Unsere Leistungen',level:2,mobile:{fontSize:30}}),
   b('project-grid','container','Leistungen Grid',{layout:'grid',columns:3,gap:16},{},[
    ...['Architektur','Interior Design','Konzept & Beratung'].map((text,i)=>b(`card-${i+1}`,'container',text,{background:'#edf4fa',padding:22,layout:'stack',gap:12},{},[b(`card-heading-${i+1}`,'heading','Titel',{fontSize:24},{level:3,text}),b(`card-text-${i+1}`,'text','Beschreibung',{fontSize:14},{text:['Individuelle Entwürfe mit klarer Formensprache.','Materialien, Licht und Funktion im Einklang.','Von der ersten Idee bis zum räumlichen Konzept.'][i]})]))])])]),
 b('spacer','spacer','Abstand',{}, {height:12}),
 b('contact','section','Kontakt',{background:'var(--cf-primary)',color:'#ffffff',padding:36,align:'center'}, {},[b('contact-title','heading','Kontakt Titel',{fontSize:32},{level:2,text:'Kontaktieren Sie uns.'}),b('contact-text','text','Kontakt Text',{padding:12},{text:'Wir freuen uns auf Ihr Projekt. Northline Studio ist ein fiktives Beispielunternehmen.'}),b('contact-link','link','Zurück nach oben',{}, {text:'Zurück nach oben ↑',href:'#cf-header'})])
]};

export const themedNorthline=adoptDesign(northline);
