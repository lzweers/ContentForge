import {mediaId,mediaIds} from '../../../packages/document/src/media-references.ts';
import type {Document} from '../../../packages/document/src/index.ts';
import {pageBindings} from './content-model.ts';
import type {Project} from './project-model.ts';
export function projectMediaUsage(project:Project,override?:{pageId:string;document:Document}):Record<string,string[]>{
 const result:Record<string,string[]>={};function add(id:string,label:string){const labels=result[id]??=[];if(!labels.includes(label))labels.push(label);}
 for(const page of project.pages){for(const id of mediaIds(override?.pageId===page.id?override.document:page.document))add(id,page.name);
 for(const c of page.collections??[])for(const e of c.entries)for(const f of c.fields){if(f.type!=='image')continue;const id=mediaId(e.values[f.key]);if(id)add(id,'Collection: '+c.name);}
 for(const b of pageBindings(page))for(const layout of [b.cardLayout,b.detailLayout])if(layout)for(const id of mediaIds({schemaVersion:1,title:'',description:'',blocks:[layout.root]}))add(id,'Layout: '+page.name+' / '+b.heading);
 }return result;
}
export function projectMediaIds(project:Project,override?:{pageId:string;document:Document}):string[]{return Object.keys(projectMediaUsage(project,override)).sort();}

/** Explicit project assignments complement usage; files themselves remain installation-wide. */
export function projectLibraryUsage(project:Project,override?:{pageId:string;document:Document}):Record<string,string[]>{
 const usage=projectMediaUsage(project,override);for(const id of project.pages.find(p=>p.slug==='/')?.mediaLibraryIds??[]){(usage[id]??=[]).push('Projektbibliothek');}return usage;
}
export function projectLibraryIds(project:Project):string[]{return Object.keys(projectLibraryUsage(project)).sort();}
export function assignProjectMedia(project:Project,ids:string[]):Project{return {...project,pages:project.pages.map(p=>p.slug==='/'?{...p,mediaLibraryIds:ids}:p)};}
