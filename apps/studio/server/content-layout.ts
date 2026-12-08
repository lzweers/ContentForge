import {validateDocument,createBlock,cloneBlock,type Block,type Document} from '../../../packages/document/src/index.ts';
import type {Collection,Entry} from './content-model.ts';
export type LayoutSlot='text'|'src'|'alt';
export type LayoutMapping={nodeId:string;slot:LayoutSlot;field:string};
export type ContentLayout={root:Block;mappings:LayoutMapping[]};
export function layoutNodes(root:Block):Block[]{return [root,...root.children.flatMap(layoutNodes)];}
export function layoutSlots(b:Block):LayoutSlot[]{return b.type==='image'?['src','alt']:['heading','text','link','button','faq'].includes(b.type)?['text']:[];}
/** Copy a visual container as a snapshot; shared class values become local styles. */
export function captureLayout(root:Block,doc:Document):ContentLayout{
 if(root.type!=='container')throw new Error('Bitte einen Container als Layout wählen.');
 function copy(b:Block):Block{const {classRef,...rest}=b;return {...structuredClone(rest),styles:{...(classRef?doc.classes?.[classRef]:{}),...b.styles},children:b.children.map(copy)};}
 const next={root:copy(root),mappings:[]};validateContentLayout(next,{fields:[]});return next;
}
export function validateContentLayout(input:unknown,c:Pick<Collection,'fields'>):ContentLayout{
 if(!input||typeof input!=='object'||Array.isArray(input))throw new Error('Ungültiges Inhaltslayout.');
 const l=input as ContentLayout;
 if(JSON.stringify(l).length>120_000||l.root?.type!=='container'||!Array.isArray(l.mappings)||l.mappings.length>60)throw new Error('Inhaltslayout: maximal 120 KB, Container und 60 Bindungen.');
 const checked=validateDocument({schemaVersion:1,title:'Layout',description:'',blocks:[l.root]});if(!checked.ok)throw new Error('Inhaltslayout: '+checked.errors[0]);
 const nodes=layoutNodes(l.root);if(nodes.length>40)throw new Error('Inhaltslayout: maximal 40 Elemente.');
 const seen=new Set<string>();const mappings=l.mappings.map(m=>{if(!m||typeof m!=='object')throw new Error('Ungültige Feldzuordnung.');const node=nodes.find(b=>b.id===m.nodeId),field=c.fields.find(f=>f.key===m.field),key=m.nodeId+':'+m.slot;if(!node||!field||!layoutSlots(node).includes(m.slot)||seen.has(key)||(m.slot==='src'?field.type!=='image':field.type==='image'))throw new Error('Ungültige oder doppelte Feldzuordnung.');seen.add(key);return {nodeId:m.nodeId,slot:m.slot,field:m.field};});
 return {root:l.root,mappings};
}
export function instantiateLayout(layout:ContentLayout,e:Entry,id:()=>string):Block{
 const copied=cloneBlock(layout.root,id);
 function visit(b:Block,copy:Block):Block{const next={...copy,children:b.children.map((child,i)=>visit(child,copy.children[i]))};for(const m of layout.mappings.filter(m=>m.nodeId===b.id)){const v=e.values[m.field];const value=typeof v==='boolean'?(v?'Ja':'Nein'):String(v??'');if(m.slot==='src'){if(value)next.src=value;else next.src=createBlock('image','fallback').src;}else if(m.slot==='alt')next.alt=value.slice(0,500);else next.text=value;}return next;}
 return visit(layout.root,copied);
}
