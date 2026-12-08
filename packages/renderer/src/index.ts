import {resolveMedia} from '../../document/src/media-references.ts';
import {visitorMarkup} from './live.ts';
import { navigationScript, navigationCss } from './navigation.ts';
import { interactionCss, interactionScript } from './interactions.ts';
import { galleryScript } from './gallery.ts';
import {compileRules,type CssRule} from './css-compiler.ts';
import {smartPreviewCss} from './smart-preview.ts';
import { previewBridge } from './preview.ts';
import { validateDocument, defaultTheme, tokenKeys, type Block, type Styles } from '../../document/src/index.ts';
export const escapeHtml=(v:string)=>v.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
const base=`:root { color-scheme: light; font-family: system-ui, sans-serif; color: #29382e; background: #f7f5ef; }\n* { box-sizing: border-box; }\nbody { margin: 0; }\nimg { display: block; max-width: 100%; height: auto; }\nh1, h2, h3, h4, h5, h6, p { margin: 0; }\nh1, h2, h3 { font-family: Georgia, serif; font-weight: 400; line-height: 1.12; }\np { line-height: 1.65; }\na { color: inherit; }\n.button { display: inline-block; width: fit-content; text-decoration: none; font-weight: 600; }\na:focus-visible { outline: 3px solid #a47737; outline-offset: 4px; }`;
function declarations(s:Styles):string[] {
 const out:string[]=[];
 const add=(prop:string,v:unknown,suffix='')=>{if(v!==undefined)out.push(`${prop}: ${v}${suffix};`);};
 add('background-color',s.background);add('color',s.color);add('padding',s.padding,'px');add('gap',s.gap,'px');add('font-size',s.fontSize,'px');add('border-radius',s.radius,'px');add('text-align',s.align);add('width',s.width,'%');add('min-height',s.minHeight,'px');add('margin-top',s.marginTop,'px');add('margin-bottom',s.marginBottom,'px');add('font-family',s.fontFamily===undefined?undefined:({sans:'system-ui, sans-serif',serif:'Georgia, serif',mono:'ui-monospace, monospace'}[s.fontFamily]));add('font-weight',s.fontWeight);add('line-height',s.lineHeight===undefined?undefined:s.lineHeight/100);add('border-width',s.borderWidth,'px');if(s.borderWidth!==undefined)add('border-style','solid');add('border-color',s.borderColor);add('box-shadow',s.shadow===undefined?undefined:({none:'none',soft:'0 4px 16px #00000018',strong:'0 12px 32px #00000030'}[s.shadow]));add('opacity',s.opacity===undefined?undefined:s.opacity/100);if(s.transition!==undefined)add('transition',`background-color ${s.transition}ms ease, color ${s.transition}ms ease, opacity ${s.transition}ms ease, box-shadow ${s.transition}ms ease, border-color ${s.transition}ms ease`);add('max-width',s.maxWidth,'px');
 if(s.maxWidth!==undefined){out.push('margin-inline: auto;');if(s.width===undefined)out.push('width: 100%;');}
 if(s.layout==='grid')out.push('display: grid;',`grid-template-columns: repeat(${s.columns??2}, minmax(0, 1fr));`,'align-items: center;');
 else if(s.layout==='row')out.push('display: flex;','flex-direction: row;','flex-wrap: wrap;','align-items: center;');
 else if(s.layout==='stack')out.push('display: flex;','flex-direction: column;','flex-wrap: nowrap;');
 else if(s.columns!==undefined)out.push(`grid-template-columns: repeat(${s.columns}, minmax(0, 1fr));`);
 add('justify-content',s.justify===undefined?undefined:({start:'start',center:'center',end:'end',between:'space-between'}[s.justify]));add('align-items',s.alignItems);if(s.wrap!==undefined)add('flex-wrap',s.wrap?'wrap':'nowrap');
 return out;
}
export function renderDocument(input:unknown, selectedId?:string, interactive=false) {
 const result=validateDocument(input);if(!result.ok)throw new Error(result.errors.join('\n'));const doc=resolveMedia(result.document);
 const rules:CssRule[]=[];const responsive:CssRule[]=[];const tablet:CssRule[]=[];const states:CssRule[]=[];
 const usedClasses=new Set<string>();const galleryModes=new Set<string>();let hasDetails=false;
 const rule=(selector:string,items:string[])=>`${selector} {\n${items.map(x=>'  '+x).join('\n')}\n}`;
 
 let hasZoom=false,hasSlideshow=false,hasNav=false,hasNewComponents=false,hasTabs=false,hasDialog=false;
 function block(b:Block,depth:number,preview=false):string {
  const indent='  '.repeat(depth);const c=`cf-${b.id}`;const attrs=`id="${c}" class="${b.type==='button'?'button ':''}${b.classRef?'cf_style_'+b.classRef+' ':''}${c}"${b.navMode?` data-cf-nav="${b.navMode}"`:''}${b.sticky?' data-cf-sticky="true"':''}${b.disclosure!==undefined?' data-cf-disclosure="true"':''}${b.galleryMode?` data-cf-gallery="${b.galleryMode}"`: ''}${b.galleryMode==='slideshow'&&!preview?` tabindex="0" role="region" aria-label="${doc.seo?.language==='en'?'Image gallery':'Bildergalerie'}"`:''}${preview&&interactive?` data-cf-node="${b.id}" data-cf-container="${b.type==='section'||b.type==='container'}"`:''}`;
  if(!preview){if(b.classRef)usedClasses.add(b.classRef);if(b.galleryMode)galleryModes.add(b.galleryMode);if(b.type==='faq'||b.disclosure!==undefined||b.interaction==='dialog')hasDetails=true;if(b.interaction==='tabs')hasTabs=true;if(b.interaction==='dialog')hasDialog=true;if(b.navMode)hasNav=true;if(b.navMode||b.sticky||b.disclosure!==undefined)hasNewComponents=true;}
  const styles=declarations(b.styles);if(b.sticky&&!b.styles.background&&!(b.classRef&&doc.classes?.[b.classRef]?.background))styles.unshift('background-color: var(--cf-surface);');if(!preview&&b.galleryMode==='slideshow')hasSlideshow=true;if(b.type==='spacer')styles.push(`height: ${b.height}px;`);if(!preview&&styles.length)rules.push({selector:'.'+c,declarations:styles});
  const tabletStyles=declarations(b.tablet??{});if(!preview&&tabletStyles.length)tablet.push({selector:'.'+c,declarations:tabletStyles});
  const mobile=declarations(b.mobile??{});if((b.tablet?.layout??b.styles.layout??(b.classRef?doc.classes?.[b.classRef]?.layout:undefined))==='grid'&&!b.mobile?.columns&&!b.mobile?.layout)mobile.unshift('grid-template-columns: 1fr;');if(!preview&&mobile.length)responsive.push({selector:'.'+c,declarations:mobile});
  if(!preview){for(const [state,styles] of [['hover',b.hover],['focus-visible',b.focus]] as const)if(styles&&Object.keys(styles).length)states.push({selector:'.'+c+':'+state,declarations:declarations(styles)});}
  const wrap=(tag:string,content:string)=>`${indent}<${tag} ${attrs}>${content}</${tag}>`;
  switch(b.type){case 'section':case 'container':{const tag=b.type==='section'?(b.semantic??'section'):'div';if(b.interaction==='tabs'){const panels=b.children.map(x=>`<div class="cf-tab-panel" data-cf-tab-label="${escapeHtml(x.name.trim()||x.type)}"><p class="cf-interaction-label">${escapeHtml(x.name.trim()||x.type)}</p>${block(x,depth+1,preview)}</div>`).join('\n');return `${indent}<div ${attrs} data-cf-interaction="tabs" data-cf-label="${escapeHtml(b.name)}">${panels}</div>`;}const children=b.children.map(x=>block(x,depth+1,preview)).join('\n');if(b.interaction==='dialog')return `${indent}<div ${attrs} data-cf-interaction="dialog"><details class="cf-modal-fallback"${preview?' open':''}><summary${preview?' inert':''}>${escapeHtml(b.name.trim()|| (doc.seo?.language==='en'?'Open details':'Details öffnen'))}</summary><div class="cf-modal-content">${children}</div></details></div>`;if(b.disclosure!==undefined)return `${indent}<div ${attrs}><details class="cf-disclosure"${preview?' open':''}><summary${preview?' inert':''}>${escapeHtml(b.disclosure)}</summary><div class="cf-disclosure-body">\n${children}\n</div></details></div>`;return `${indent}<${tag} ${attrs}>\n${children}\n${indent}</${tag}>`;}
   case 'heading':return wrap(`h${b.level}`,escapeHtml(b.text!));case 'text':return wrap('p',escapeHtml(b.text!));
   case 'image':{const image=`<img ${attrs} src="${escapeHtml(b.src!)}" alt="${escapeHtml(b.alt!)}">`;if(b.zoom&&preview)return `${indent}<div class="cf-zoom">${image}</div>`;if(b.zoom&&!preview){hasZoom=true;return `${indent}<a class="cf-zoom" href="${escapeHtml(b.src!)}" aria-label="${escapeHtml((doc.seo?.language==='en'?'Enlarge image: ':'Bild vergrößern: ')+(b.alt||b.name))}">${image}</a>`;}return indent+image;}
   case 'faq':return `${indent}<details ${attrs}${preview&&interactive?' open':''}><summary>${escapeHtml(b.text!)}</summary><p>${escapeHtml(b.answer!)}</p></details>`;
   case 'link':case 'button':return `${indent}<a ${attrs} ${preview?'role="link" aria-disabled="true"':`href="${escapeHtml(b.href!)}"`}>${escapeHtml(b.text!)}</a>`;
   case 'spacer':return `${indent}<div ${attrs} aria-hidden="true"></div>`;
  }
 }
 // Keep order and every authored node/ID. Only leading header/navigation and
 // trailing footer landmarks leave main; unusual in-flow landmarks are not moved.
 function pageMarkup(preview=false){
  const isLandmark=(b:Block)=>b.type==='section'&&!b.interaction&&b.disclosure===undefined;
  let first=0,last=doc.blocks.length;
  while(first<last&&isLandmark(doc.blocks[first])&&['header','nav'].includes(doc.blocks[first].semantic??''))first++;
  while(last>first&&isLandmark(doc.blocks[last-1])&&doc.blocks[last-1].semantic==='footer')last--;
  const before=doc.blocks.slice(0,first).map(b=>block(b,1,preview));
  const content=doc.blocks.slice(first,last).map(b=>block(b,2,preview));
  const after=doc.blocks.slice(last).map(b=>block(b,1,preview));
  return [...before,'  <main>',...content,'  </main>',...after].join('\n');
 }
 const body=pageMarkup();
 const classRules=compileRules(Object.entries(doc.classes??{}).filter(([name])=>usedClasses.has(name)).sort(([a],[b])=>a.localeCompare(b)).map(([name,styles])=>({selector:'.cf_style_'+name,declarations:declarations(styles)})));
 const theme={...defaultTheme,...doc.theme};
 const themeRule=rule(':root',tokenKeys.map(k=>`--cf-${k}: ${theme[k]};`));
 const fonts={sans:'system-ui, sans-serif',serif:'Georgia, serif',mono:'ui-monospace, monospace'};
 const d=doc.design;
 const globalDesign=d?[rule(':root',[`--cf-font-heading: ${fonts[d.headingFont]};`,`--cf-font-body: ${fonts[d.bodyFont]};`,`--cf-heading-size: ${d.headingSize}px;`,`--cf-body-size: ${d.bodySize}px;`,`--cf-spacing: ${d.spacing}px;`,`--cf-radius: ${d.radius}px;`,`--cf-button-padding: ${d.buttonPadding}px;`,'font-family: var(--cf-font-body);','font-size: var(--cf-body-size);','color: var(--cf-text);','background: var(--cf-surface);']),
 'h1, h2, h3, h4, h5, h6 { font-family: var(--cf-font-heading); }',
 'h1 { font-size: var(--cf-heading-size); } h2 { font-size: calc(var(--cf-heading-size) * .79); } h3 { font-size: calc(var(--cf-heading-size) * .5); } h4, h5, h6 { font-size: calc(var(--cf-heading-size) * .4); }',
 'section { padding: var(--cf-spacing); } section, div { gap: calc(var(--cf-spacing) * .5); }',
 'img { border-radius: var(--cf-radius); } .button { background: var(--cf-primary); color: var(--cf-onPrimary); padding: var(--cf-button-padding); border-radius: var(--cf-radius); }',
 'a:focus-visible { outline-color: var(--cf-accent); }',
 '@media (max-width: 768px) { section { padding: calc(var(--cf-spacing) * .6); } h1 { font-size: calc(var(--cf-heading-size) * .8125); } h2 { font-size: calc(var(--cf-heading-size) * .625); } }']:[];
 const media=(size:number,items:string[])=>items.length?`@media (max-width: ${size}px) {\n${items.join('\n').split('\n').map(l=>'  '+l).join('\n')}\n}`:'';
 const detailCss=hasDetails?'details { padding: 1rem; border-bottom: 1px solid #8885; } summary { cursor: pointer; font-weight: 600; } details p { margin-top: .75rem; }':'';
 const zoomCss=hasZoom?'.cf-zoom { display: block; } .cf-lightbox { max-width: 90vw; max-height: 90vh; padding: 1rem; border: 0; } .cf-lightbox::backdrop { background: #000b; } .cf-lightbox img { max-height: 72vh; object-fit: contain; } .cf-lightbox button { display: block; margin: 0 0 .75rem auto; }':'';
 const galleryCss=[galleryModes.has('grid')?'[data-cf-gallery="grid"] { display:grid; }':'',galleryModes.has('masonry')?`
[data-cf-gallery="masonry"] { display:block; column-count:3; column-gap:16px; }
[data-cf-gallery="masonry"] > * { break-inside:avoid; margin-bottom:16px; width:100%; }
@media(max-width:1024px) { [data-cf-gallery="masonry"] { column-count:2; } }
@media(max-width:768px) { [data-cf-gallery="masonry"] { column-count:1; } }`:'',hasSlideshow?`
[data-cf-gallery="slideshow"] { display:flex; flex-direction:row; flex-wrap:nowrap; align-items:center; overflow-x:auto; scroll-snap-type:x mandatory; gap:16px; }
[data-cf-gallery="slideshow"] > * { flex:0 0 100%; min-width:0; scroll-snap-align:start; }
.cf-slide-controls { display:flex; justify-content:center; gap:12px; padding:8px; }
.cf-slide-controls button { font:inherit; padding:.5rem 1rem; cursor:pointer; }`:'',galleryModes.size?'[data-cf-gallery] img { width:100%; height:auto; }':''].filter(Boolean).join('\n');
 const css=[base,themeRule,...globalDesign,detailCss,zoomCss,...classRules,...compileRules(rules),media(1024,compileRules(tablet)),media(768,compileRules(responsive)),...compileRules(states),galleryCss,hasNewComponents?navigationCss:'',hasTabs||hasDialog?interactionCss:'', '@media (prefers-reduced-motion: reduce) { *, *::before, *::after { transition: none !important; } }'].filter(Boolean).join('\n\n')+'\n';
 const outline=selectedId && /^[a-z][a-z0-9-]{0,63}$/.test(selectedId)?`\n#cf-${selectedId} { outline: 2px solid #65b8f5; outline-offset: -2px; }`:'';
 const previewBody=pageMarkup(true);
 const shell=(style:string,markup=body,script="")=>`<!doctype html>\n<html lang="${doc.seo?.language??'de'}">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>${escapeHtml(doc.title)}</title>\n  <meta name="description" content="${escapeHtml(doc.description)}">\n  ${doc.seo?.canonical?`<link rel="canonical" href="${escapeHtml(doc.seo.canonical)}">`:''}\n  ${doc.seo?.noindex?'<meta name="robots" content="noindex, nofollow">':''}\n  ${style}\n</head>\n<body>\n${markup}\n${script}</body>\n</html>\n`;
 const scripts=[galleryScript(hasSlideshow,hasZoom),hasNav?navigationScript:'',interactionScript(hasTabs,hasDialog)].filter(Boolean).join('\n');
 return {html:shell('<link rel="stylesheet" href="styles.css">',body,scripts?'<script src="gallery.js" defer></script>':''),css,js:scripts,standalone:shell(`<style>\n${css}</style>`,body,scripts?`<script>${scripts}</script>`:''),preview:shell(`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; ${interactive?"script-src 'nonce-cf-local-preview'; ":''}img-src data: https:; base-uri 'none'; form-action 'none'">\n  <style>\n${css}\n/* Editor-only: keep links visually recognizable without allowing navigation. */\na[aria-disabled="true"] { text-decoration: underline; cursor: default; }\na.button[aria-disabled="true"] { text-decoration: none; }${outline}${hasNewComponents?'\n[data-cf-sticky] { position: static; } .cf-disclosure > summary { pointer-events:none; }':''}${interactive?'\nbody { min-height: 100vh; } body[data-cf-root-drop] { box-shadow: inset 0 0 0 4px #65b8f5; } [data-cf-node] { cursor: grab; user-select: none; } [data-cf-selected] { outline: 2px solid #65b8f5 !important; outline-offset: -2px; } .cf-editor-remove { position: fixed; z-index: 2147483647; box-sizing: border-box; margin: 0; border: 1px solid #65b8f5; border-radius: 4px; background: #101b25; color: #ff9a90; font: 600 12px/1.2 system-ui,sans-serif; padding: 5px 8px; cursor: pointer; white-space: nowrap; } .cf-editor-remove[hidden] { display: none !important; } .cf-editor-remove:hover, .cf-editor-remove:focus-visible { background: #39232b; } [data-cf-drop=before] { box-shadow: inset 0 4px #65b8f5 !important; } [data-cf-drop=after] { box-shadow: inset 0 -4px #65b8f5 !important; } [data-cf-drop=inside] { outline: 3px dashed #65b8f5 !important; }':''}${interactive?smartPreviewCss:''}\n</style>`,previewBody,interactive?`<script nonce="cf-local-preview">${previewBridge}</script>`:'')};
}

export function renderVisitor(input:unknown):string {return visitorMarkup(renderDocument(input).standalone);}
export {resolveVisitorLink} from './live.ts';

export {buildWebsite, auditDocument, zipFiles, type ExportFile, type ExportIssue, type ExportOptions} from './export.ts';

export {measureExport,makeQualityReport,type QualityMetrics,type QualityReport} from './quality.ts';
