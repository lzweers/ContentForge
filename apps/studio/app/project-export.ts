import {type MediaSources} from '../../../packages/document/src/media-references.ts';
import {buildWebsite,zipFiles,makeQualityReport,type ExportFile,type ExportOptions,type QualityReport} from '../../../packages/renderer/src/index.ts';
import {findBlock} from '../../../packages/document/src/index.ts';
import {validateProject,type Project} from '../server/project-model.ts';
import {effectivePage,generatedDetails} from '../server/page-layouts.ts';
const utf8=new TextEncoder(),decoder=new TextDecoder();
export function exportSite(input:Project,sources:MediaSources={},options:ExportOptions={}){
 const p=validateProject(input);const files:ExportFile[]=[];
 const pages=[...p.pages.map(page=>({slug:page.slug,document:effectivePage(p,page)})),...generatedDetails(p)];
 const pageByPath=new Map(pages.map(page=>[page.slug,page.document]));const paths=new Set(pageByPath.keys());const reports:{path:string;quality:QualityReport}[]=[];
 for(const page of pages){
  const folder=page.slug==='/'?'':page.slug.slice(1)+'/';const up='../'.repeat(folder.split('/').filter(Boolean).length);
  const bundle=buildWebsite(page.document,sources,options);const pageFiles:ExportFile[]=[];
  for(const f of bundle.files){
   if(['README.txt','robots.txt','sitemap.xml','export-manifest.json','quality-report.json'].includes(f.name))continue;
   let data=f.data;
   if(f.name==='index.html'){
    const html=decoder.decode(data).replace(/href="(\/[a-z0-9/-]*)(#[a-zA-Z0-9_-]+)?"/g,(original:string,path:string,hash:string|undefined)=>paths.has(path)?`href="${up}${path==='/'?'':path.slice(1)+'/'}index.html${hash??''}"`:original);
    data=utf8.encode(html);
   }
   pageFiles.push({name:f.name,data});files.push({name:folder+f.name,data});
  }
  // Known page links were rewritten above; retain warnings for unresolved routes.
  const issues=bundle.issues.flatMap(issue=>{
   if(!issue.nodeId||!issue.message.startsWith('Pfad '))return [issue];
   const href=findBlock(page.document.blocks,issue.nodeId)?.href;
   if(!href||!/^\/[a-z0-9/-]*(#[a-zA-Z0-9_-]+)?$/.test(href))return [issue];
   const [path,hash]=href.split('#');const target=pageByPath.get(path);
   if(!target)return [issue];
   if(hash&&(!hash.startsWith('cf-')||!findBlock(target.blocks,hash.slice(3))))return [{...issue,message:`Linkziel auf ${path} fehlt: #${hash}.`}];
   return [];
  });
  reports.push({path:folder+'index.html',quality:makeQualityReport(pageFiles,issues)});
 }
 files.push({name:'quality-report.json',data:utf8.encode(JSON.stringify({formatVersion:1,pages:reports},null,2)+'\n')});
 files.push({name:'README.txt',data:utf8.encode('ContentForge multi-page static export\nOpen index.html. Each page has local CSS and assets. External links and unknown internal routes are unchanged. Configure sitemap and robots.txt for the deployment. quality-report.json contains actual per-page byte counts and heuristic checks.\n')});
 return zipFiles(files);
}
