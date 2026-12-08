import {createBlock,safeUrl,type Block,type Document} from './index.ts';
export const mediaId=(src:unknown):string|undefined=>typeof src==='string'&&/^cf-media:[a-f0-9]{64}$/.test(src)?src.slice(9):undefined;
export type MediaSources=Readonly<Record<string,string>>;
export function mediaIds(doc:Document):string[]{const ids=new Set<string>();function walk(b:Block){const id=b.type==='image'?mediaId(b.src):undefined;if(id)ids.add(id);b.children.forEach(walk);}doc.blocks.forEach(walk);return [...ids].sort();}
/** Resolve only trusted, bounded raster data, never arbitrary URLs. The stored document is unchanged. */
export function resolveMedia(doc:Document,sources:MediaSources={},strict=true):Document{
 if(!mediaIds(doc).length)return doc;
 function walk(b:Block):Block{const id=b.type==='image'?mediaId(b.src):undefined;let src=b.src;if(id){const value=sources[id];if(typeof value==='string'&&value.startsWith('data:image/')&&safeUrl(value,true))src=value;else if(strict)throw new Error('Medium fehlt oder ist noch nicht geladen: '+id.slice(0,12));else src=createBlock('image').src;}return {...b,src,children:b.children.map(walk)};}
 return {...doc,blocks:doc.blocks.map(walk)};
}
