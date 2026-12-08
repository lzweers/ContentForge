/** Deterministic measurements of ContentForge's generated HTML, not an arbitrary
 * HTML parser, browser performance benchmark or accessibility certification. */
import type {ExportFile,ExportIssue} from './export.ts';
const decoder=new TextDecoder();
const voidTags=new Set(['area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr']);
export interface QualityMetrics {
 htmlBytes:number; cssBytes:number; jsBytes:number; assetBytes:number;
 bodyElements:number; maxBodyDepth:number; divElements:number; duplicateIds:number;
 mainLandmarks:number; imageElements:number; emptyAlt:number; externalImages:number;
}
export interface QualityReport {formatVersion:1;metrics:QualityMetrics;issues:ExportIssue[]}
export function measureExport(files:readonly ExportFile[]):QualityMetrics {
 const bytes=(name:string)=>files.find(f=>f.name===name)?.data.length??0;
 const html=decoder.decode(files.find(f=>f.name==='index.html')?.data);
 // Input is renderer-generated, escaped, quoted markup with no inline scripts.
 const body=html.slice(html.indexOf('<body>')+6,html.lastIndexOf('</body>'));
 const ids=new Set<string>(),stack:string[]=[];
 const m:QualityMetrics={htmlBytes:bytes('index.html'),cssBytes:bytes('styles.css'),jsBytes:bytes('gallery.js'),assetBytes:files.filter(f=>f.name.startsWith('assets/')).reduce((n,f)=>n+f.data.length,0),bodyElements:0,maxBodyDepth:0,divElements:0,duplicateIds:0,mainLandmarks:0,imageElements:0,emptyAlt:0,externalImages:0};
 for(const match of body.matchAll(/<(\/?)([a-z][a-z0-9-]*)([^>]*)>/g)){
  const [,closing,tag,attrs]=match;
  if(closing){if(stack.at(-1)===tag)stack.pop();continue;}
  // The externally loaded script isn't a page-content node.
  if(tag==='script')continue;
  m.bodyElements++;m.maxBodyDepth=Math.max(m.maxBodyDepth,stack.length+1);
  if(tag==='div')m.divElements++;
  if(tag==='main')m.mainLandmarks++;
  const id=/\sid="([^"]+)"/.exec(attrs)?.[1];if(id){if(ids.has(id))m.duplicateIds++;ids.add(id);}
  if(tag==='img'){m.imageElements++;if(!/\salt="([^"]+)"/.exec(attrs)?.[1].trim())m.emptyAlt++;if(/\ssrc="https:\/\//.test(attrs))m.externalImages++;}
  if(!voidTags.has(tag))stack.push(tag);
 }
 return m;
}
export function makeQualityReport(files:readonly ExportFile[],issues:ExportIssue[]):QualityReport {
 return {formatVersion:1,metrics:measureExport(files),issues:[...issues]};
}
