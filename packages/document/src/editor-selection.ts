import { cloneBlock, findBlock, insertBlock, locateBlock, removeSelection, type Block, type Document } from './index.ts';

/** Document order, excluding descendants of already selected ancestors. */
export function selectionRoots(blocks: Block[], ids: readonly string[]): string[] {
 const wanted = new Set(ids); const roots: string[] = [];
 function visit(nodes: Block[]) { for (const b of nodes) { if (wanted.has(b.id)) roots.push(b.id); else visit(b.children); } }
 visit(blocks); return roots;
}
export function visibleIds(blocks: Block[], collapsed: ReadonlySet<string>): string[] {
 return blocks.flatMap(b => [b.id, ...(collapsed.has(b.id) ? [] : visibleIds(b.children, collapsed))]);
}
export function rangeIds(visible: readonly string[], anchor: string, target: string): string[] {
 const a=visible.indexOf(anchor), b=visible.indexOf(target);
 return b<0?[]:a<0?[target]:visible.slice(Math.min(a,b),Math.max(a,b)+1);
}
/** Caller commits once; no partial mutation if a command fails. */
export function removeMany(doc: Document, ids: readonly string[], selected: string) {
 let document=doc; let next=selected;
 for(const id of selectionRoots(doc.blocks,ids)) { const r=removeSelection(document,id,next); document=r.document; next=r.selected; }
 return {document,selected:next};
}
export function duplicateMany(doc: Document, ids: readonly string[]) {
 let document=doc; const copies:string[]=[];
 for(const id of selectionRoots(doc.blocks,ids)) {
  const loc=locateBlock(document.blocks,id)!;
  const copy=cloneBlock(loc.block); document=insertBlock(document,loc.parentId,loc.index+1,copy); copies.push(copy.id);
 }
 return {document,selected:copies};
}
export function existingIds(blocks: Block[], ids: readonly string[]): string[] {
 return [...new Set(ids)].filter(id=>!!findBlock(blocks,id));
}

/** Search matches by name/type while retaining the path to each result. */
export function hierarchySearch(blocks: Block[], query: string): Set<string> {
 const q=query.trim().toLocaleLowerCase('de-DE');const ids=new Set<string>();
 function visit(b:Block):boolean {const descendants=b.children.map(visit).some(Boolean);const hit=!q||b.name.toLocaleLowerCase('de-DE').includes(q)||b.type.includes(q)||descendants;if(hit)ids.add(b.id);return hit;}
 blocks.forEach(visit);return ids;
}

/** Ancestors only, in root-to-leaf order; no mutation of the collapsed set. */
export function selectionPath(blocks:Block[],id:string):string[]{
 function visit(nodes:Block[],path:string[]):string[]|undefined{for(const b of nodes){if(b.id===id)return path;const found=visit(b.children,[...path,b.id]);if(found)return found;}return undefined;}
 return visit(blocks,[])??[];
}
