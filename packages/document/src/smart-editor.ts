import {cloneBlock,findBlock,insertBlock,locateBlock,moveBlock,updateBlock,validateDocument,type Block,type Document} from './index.ts';
import {selectionRoots} from './editor-selection.ts';

export type WidthLayer='styles'|'tablet'|'mobile';
export const inlineTextType=(b:Block)=>['heading','text','link','button'].includes(b.type);
export const widthType=(b:Block)=>['section','container','image'].includes(b.type);
function checked(next:Document){const v=validateDocument(next);if(!v.ok)throw new Error(v.errors[0]);if(JSON.stringify(next).length>2_000_000)throw new Error('Dokumentlimit überschritten.');return next;}
/** Editor-only commands: model remains the sole source of truth. */
export function editCanvasText(doc:Document,id:string,before:unknown,text:unknown){
 const b=findBlock(doc.blocks,id);if(!b||!inlineTextType(b)||b.text!==before)throw new Error('Text hat sich geändert oder ist nicht direkt bearbeitbar.');
 if(typeof text!=='string'||text.length>10000)throw new Error('Text darf maximal 10.000 Zeichen enthalten.');
 return text===b.text?doc:checked(updateBlock(doc,id,{text}));
}
export function editCanvasWidth(doc:Document,id:string,layer:WidthLayer,before:unknown,width:unknown){
 const b=findBlock(doc.blocks,id);if(!b||!widthType(b)||!['styles','tablet','mobile'].includes(layer)||b[layer]?.width!==before)throw new Error('Breite hat sich geändert oder ist nicht direkt bearbeitbar.');
 if(typeof width!=='number'||!Number.isInteger(width)||width<1||width>100)throw new Error('Breite muss zwischen 1 und 100 % liegen.');
 return width===before?doc:checked(updateBlock(doc,id,{[layer]:{...b[layer],width}}));
}
export function canvasContext(doc:Document,layer:WidthLayer,readOnlyText:readonly string[]=[]){
 const lockedText=new Set(readOnlyText);
 const entries:Record<string,{name:string;text?:string;image?:boolean;width?:number|null;root?:boolean}> = Object.create(null);
 function visit(blocks:Block[],root:boolean){for(const b of blocks){entries[b.id]={name:b.name,...(inlineTextType(b)&&!lockedText.has(b.id)?{text:b.text}:{}),...(b.type==='image'?{image:true}:{}),...(widthType(b)?{width:b[layer]?.width??null}:{}),...(root?{root:true}:{})};visit(b.children,false);}}
 visit(doc.blocks,true);return {entries,roots:doc.blocks.map(b=>b.id),layer};
}
export function insertCanvasSection(doc:Document,block:Block,before:string|null){
 const index=before===null?doc.blocks.length:doc.blocks.findIndex(b=>b.id===before);if(index<0)throw new Error('Einfügeposition existiert nicht mehr.');
 const copy=cloneBlock(block);return {document:checked(insertBlock(doc,null,index,copy)),selected:copy.id};
}
/** Move sibling selections one slot, preserving relative order and nested subtrees. */
export function shiftCanvasGroup(doc:Document,ids:readonly string[],delta:-1|1){
 const roots=selectionRoots(doc.blocks,ids);if(!roots.length)return doc;
 const locations=roots.map(id=>locateBlock(doc.blocks,id)!);const parent=locations[0].parentId;
 if(locations.some(l=>l.parentId!==parent))throw new Error('Gemeinsam verschieben: bitte Elemente desselben Containers auswählen.');
 const wanted=new Set(roots);const siblings=parent===null?doc.blocks:findBlock(doc.blocks,parent)!.children;
 const order=siblings.map(b=>b.id);const start=delta<0?1:order.length-2;const end=delta<0?order.length:-1;
 for(let i=start;i!==end&&i>=0&&i<order.length;i-=delta){const j=i+delta;if(wanted.has(order[i])&&!wanted.has(order[j]))[order[i],order[j]]=[order[j],order[i]];}
 let next=doc;for(let i=0;i<order.length;i++){if(locateBlock(next.blocks,order[i])!.index!==i)next=moveBlock(next,order[i],parent,i);}
 return next;
}
