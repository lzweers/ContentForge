import {createComposition, themedNewBlock, defaultDesign, themePresets, type Block, type Document} from '../packages/document/src/index.ts';
import {illustration} from './illustration.ts';
/** User-triggered template creation, not used during SSR. */
export function createTemplate():Document {
 const nav=themedNewBlock(createComposition('navigation'));nav.children[0].children[0].text='VERTEX SERVICES';
 const hero=themedNewBlock(createComposition('hero'));hero.children[0].children[0].text='Technik. Service. Verlässlichkeit.';hero.children[0].children[0].level=1;hero.children[0].children[1].text='Professionelle technische Dienstleistungen für Ihr Unternehmen.';hero.styles.background='var(--cf-tint)';
 const services=themedNewBlock(createComposition('services'));const contact=themedNewBlock(createComposition('contact'));const faq=themedNewBlock(createComposition('faq'));const gallery=themedNewBlock(createComposition('gallery'));
 hero.children[0].children[2].href='#cf-'+services.id;nav.children[0].children[1].text='Leistungen';nav.children[0].children[1].href='#cf-'+services.id;
 const names=['Planung','Wartung','Beratung'];services.children[0].children[2].children.forEach((card,i)=>{card.children[0].text=names[i];card.children[1].text='Individuelle technische Lösungen.';});
 const questions=['Welche Leistungen bieten Sie an?','Wie läuft die Zusammenarbeit ab?','Wie kann ich Kontakt aufnehmen?'];faq.children[0].children.slice(1).forEach((b,i)=>{b.text=questions[i];b.answer=['Planung, Wartung und Beratung.','Wir besprechen zunächst Ihre Anforderungen.','Nutzen Sie den Kontaktbereich.'][i];});
 function images(bs:Block[]){for(const b of bs){if(b.type==='image'){b.src=illustration;b.alt='Beispielillustration – bitte ersetzen';}images(b.children);}}images([gallery]);
 contact.children[0].children[2].text='Zurück nach oben';contact.children[0].children[2].href='#';
 return {schemaVersion:1,title:'Vertex Services – technische Dienstleistungen',description:'Fiktive Beispielwebsite für technische Dienstleistungen.',design:{...defaultDesign,headingFont:'sans',radius:8},theme:{...themePresets.Monochrome,primary:'#244764',tint:'#e7eef4'},blocks:[nav,hero,services,gallery,faq,contact]};
}
