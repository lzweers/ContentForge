import {renderVisitor} from '../../../packages/renderer/src/index.ts';
import {type Document} from '../../../packages/document/src/index.ts';
import {savePage,type Project} from '../server/project-model.ts';
import {effectivePage,generatedDetails} from '../server/page-layouts.ts';
export interface VisitorPage {path:string;title:string;document:Document}
export function visitorPages(doc:Document,project?:Project,pageId?:string):VisitorPage[]{
 if(!project||!pageId)return [{path:'/',title:doc.title,document:doc}];
 const snapshot=savePage(project,pageId,doc);
 return [...snapshot.pages.map(p=>({path:p.slug,title:p.name,document:effectivePage(snapshot,p)})),...generatedDetails(snapshot).map(p=>({path:p.slug,title:p.title,document:p.document}))];
}
export function visitorHtml(page:VisitorPage){return renderVisitor(page.document);}
