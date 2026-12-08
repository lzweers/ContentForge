import {resolveMedia,type MediaSources} from '../../document/src/media-references.ts';
import {validateDocument, type Block} from '../../document/src/index.ts';
import {escapeHtml,renderDocument} from './index.ts';
import {makeQualityReport,type QualityReport} from './quality.ts';
import {compactGeneratedCss} from './css-compiler.ts';
export type ExportOptions={compactCss?:boolean};
export type ExportFile={name:string;data:Uint8Array};
export type ExportIssue={level:'warning'|'info';message:string;nodeId?:string};
const utf8=new TextEncoder();
const text=(name:string,value:string):ExportFile=>({name,data:utf8.encode(value)});
export function auditDocument(input:unknown):ExportIssue[]{
 const result=validateDocument(input);if(!result.ok)throw new Error(result.errors.join('\n'));
 const doc=result.document;const issues:ExportIssue[]=[];const warn=(message:string,nodeId?:string)=>issues.push({level:'warning',message,...(nodeId?{nodeId}:{})});
 const ids=new Set<string>();const links:Block[]=[];let h1=0,lastHeading=0;let external=0,navCount=0;const topHeaders=doc.blocks.filter(b=>b.semantic==='header');const topFooters=doc.blocks.filter(b=>b.semantic==='footer');
 function walk(bs:Block[]){for(const b of bs){ids.add('cf-'+b.id);if(b.semantic==='nav')navCount++;if(b.type==='heading'){if(b.level===1)h1++;if(b.level!>lastHeading+1)warn(`Überschrift überspringt Ebene: ${b.name}`,b.id);if(!b.text?.trim())warn(`Leere Überschrift: ${b.name}`,b.id);lastHeading=b.level!;}if(b.type==='image'){if(!b.alt?.trim())warn(`Alt-Text prüfen: ${b.name} (leer nur bei dekorativen Bildern).`,b.id);if(b.src?.startsWith('https://'))external++;}if(b.type==='button'||b.type==='link'){links.push(b);if(!b.text?.trim())warn(`Link ohne sichtbare Beschriftung: ${b.name}`,b.id);}if(b.type==='faq'&&!b.text?.trim())warn(`FAQ ohne Frage: ${b.name}`,b.id);if(b.disclosure!==undefined&&!b.disclosure.trim())warn(`Aufklappbereich ohne Beschriftung: ${b.name}`,b.id);walk(b.children);}}
 walk(doc.blocks);
 const firstContent=doc.blocks.findIndex(b=>!['header','nav'].includes(b.semantic??'')||b.interaction||b.disclosure!==undefined);
 for(const [i,b] of doc.blocks.entries()){if((b.semantic==='header'&&firstContent>=0&&i>firstContent)||(b.semantic==='footer'&&doc.blocks.slice(i+1).some(x=>x.semantic!=='footer')))warn(`Landmark innerhalb des Seiteninhalts: ${b.name} (Reihenfolge bleibt erhalten).`,b.id);}
 if(navCount>1)warn('Mehrere Navigationsbereiche: eindeutige zugängliche Bezeichnungen prüfen.');if(topHeaders.length>1||topFooters.length>1)warn('Mehrere Header oder Footer auf oberster Ebene: Landmark-Struktur prüfen.');
 if(h1!==1)warn(`Erwartet wird üblicherweise eine H1; gefunden: ${h1}.`);
 if(!doc.title.trim())warn('Seitentitel fehlt.');if(!doc.description.trim())warn('Meta-Beschreibung fehlt.');
 if(doc.seo?.noindex)warn('Suchmaschinen sollen diese Seite nicht indexieren (noindex).');
 for(const b of links){if(b.href?.startsWith('#')&&b.href.length>1&&!ids.has(b.href.slice(1)))warn(`Linkziel fehlt: ${b.name} (${b.href}).`,b.id);if(b.href?.startsWith('/'))warn(`Pfad ${b.href} muss im Zielhosting vorhanden sein.`,b.id);}
 if(external)warn(`${external} externe Bildreferenz(en): Internetverbindung erforderlich; nicht im ZIP enthalten.`);
 if(!doc.seo?.canonical)issues.push({level:'info',message:'Ohne öffentliche Canonical-URL wird keine Sitemap erzeugt.'});
 return issues;
}
/** Export uses the same validated renderer; only embedded image references become local files. */
export function buildWebsite(input:unknown,sources:MediaSources={},options:ExportOptions={}):{files:ExportFile[];issues:ExportIssue[];quality:QualityReport}{
 const result=validateDocument(input);if(!result.ok)throw new Error(result.errors.join('\n'));const doc=resolveMedia(result.document,sources);
 const output=renderDocument(doc);let html=output.html;const images=new Map<string,string>();const assets:ExportFile[]=[];
 function walk(bs:Block[]){for(const b of bs){if(b.type==='image'&&b.src?.startsWith('data:')&&!images.has(b.src)){
 const match=/^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(b.src);if(!match)throw new Error('Ungültiges eingebettetes Bild.');
 let bytes:Uint8Array;try{bytes=Uint8Array.from(atob(match[2]),c=>c.charCodeAt(0));}catch{throw new Error(`Bild ${b.name}: ungültiges Base64.`);}
 const rasterOk=match[1]==='png'?bytes.length>=24&&[137,80,78,71,13,10,26,10].every((v,i)=>bytes[i]===v):match[1]==='jpeg'?bytes.length>=4&&bytes[0]===255&&bytes[1]===216&&bytes[2]===255:bytes.length>=12&&String.fromCharCode(...bytes.slice(0,4))==='RIFF'&&String.fromCharCode(...bytes.slice(8,12))==='WEBP';if(!rasterOk)throw new Error(`Bild ${b.name}: Dateiformat stimmt nicht mit den Bilddaten überein.`);
 const ext=match[1]==='jpeg'?'jpg':match[1];const name=`assets/images/image-${String(images.size+1).padStart(3,'0')}.${ext}`;images.set(b.src,name);assets.push({name,data:bytes});
 }walk(b.children);}}
 walk(doc.blocks);
 for(const [src,path] of images){for(const attr of ['src','href'])html=html.replaceAll(`${attr}="${escapeHtml(src)}"`,`${attr}="${path}"`);}
 const issues=auditDocument(doc);
 const files=[text('index.html',html),text('styles.css',options.compactCss?compactGeneratedCss(output.css):output.css),...(output.js?[text('gallery.js',output.js)]:[]),...assets];
 const canonical=doc.seo?.canonical;
 if(canonical&&!doc.seo?.noindex){files.push(text('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${escapeHtml(canonical)}</loc></url></urlset>\n`));}
 // noindex uses a meta tag, not a crawler block (crawlers must read the meta tag).
 files.push(text('robots.txt',`User-agent: *\nAllow: /\n${canonical&&!doc.seo?.noindex&&new URL(canonical).pathname==='/'?`Sitemap: ${new URL('/sitemap.xml',canonical).href}\n`:''}`));
 files.push(text('README.txt','ContentForge static export\n\nOpen index.html or serve the folder on a static host.\nNo ContentForge runtime or build step is required.\nExternal images and linked pages are not downloaded.\nThe optional gallery.js provides website interactions (galleries, navigation, tabs and dialogs).\nPublish robots.txt/sitemap.xml at the intended domain root; adjust paths if hosted elsewhere.\n\nChecks:\n'+(issues.map(i=>`${i.level}: ${i.message}`).join('\n')||'No hints.')+'\n'));
 if(output.js.includes('cf-nav-toggle')){const readme=files.find(f=>f.name==='README.txt')!;readme.data=utf8.encode(new TextDecoder().decode(readme.data).replace('image zoom and slideshow controls','image zoom, slideshow controls and responsive navigation'));}
 const quality=makeQualityReport(files,issues);
 files.push(text('quality-report.json',JSON.stringify(quality,null,2)+'\n'));
 files.push(text('export-manifest.json',JSON.stringify({formatVersion:1,files:[...files.map(f=>({path:f.name,bytes:f.data.length})),{path:'export-manifest.json'}],issues},null,2)+'\n'));
 return {files,issues,quality};
}
/** ZIP32, STORE (no compression). Browser-native byte arrays, UTF-8 filenames, CRC32. */
export function zipFiles(files:ExportFile[]):Uint8Array{
 if(files.length>1000)throw new Error('Zu viele Exportdateien.');
 const seen=new Set<string>();const local:Uint8Array[]=[];const central:Uint8Array[]=[];let offset=0;let centralSize=0;
 const crc=(data:Uint8Array)=>{let c=0xffffffff;for(const b of data){c^=b;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^0xffffffff)>>>0;};
 function header(size:number){const bytes=new Uint8Array(size);const view=new DataView(bytes.buffer);return {bytes,u16:(i:number,v:number)=>view.setUint16(i,v,true),u32:(i:number,v:number)=>view.setUint32(i,v,true)};}
 for(const f of files){if(!/^[a-zA-Z0-9_-]+(?:[./-][a-zA-Z0-9_-]+)*$/.test(f.name)||f.name.split('/').some(s=>s==='.'||s==='..')||seen.has(f.name))throw new Error('Ungültiger oder doppelter Dateiname.');seen.add(f.name);
 const name=utf8.encode(f.name),size=f.data.length,sum=crc(f.data);if(offset+size>32_000_000)throw new Error('Export überschreitet 32 MB.');
 const a=header(30);a.u32(0,0x04034b50);a.u16(4,20);a.u16(6,0x800);a.u16(12,33);a.u32(14,sum);a.u32(18,size);a.u32(22,size);a.u16(26,name.length);
 const b=header(46);b.u32(0,0x02014b50);b.u16(4,20);b.u16(6,20);b.u16(8,0x800);b.u16(14,33);b.u32(16,sum);b.u32(20,size);b.u32(24,size);b.u16(28,name.length);b.u32(42,offset);
 local.push(a.bytes,name,f.data);central.push(b.bytes,name);offset+=30+name.length+size;centralSize+=46+name.length;
 }
 const end=header(22);end.u32(0,0x06054b50);end.u16(8,files.length);end.u16(10,files.length);end.u32(12,centralSize);end.u32(16,offset);
 const out=new Uint8Array(offset+centralSize+22);let cursor=0;for(const part of [...local,...central,end.bytes]){out.set(part,cursor);cursor+=part.length;}return out;
}
