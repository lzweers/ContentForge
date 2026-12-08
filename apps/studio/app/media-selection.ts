import { createBlock, createComposition, findBlock, locateBlock, insertBlock, themedNewBlock, updateBlock, validateDocument, type Block, type Document } from '../../../packages/document/src/index.ts';
import type { MediaAsset } from '../server/media-store.ts';
// Local drafts remain portable; managed pages use stable content-addressed IDs.
export function applyMediaSelection(doc:Document,picker:{mode:'single'|'gallery';target?:string},images:{asset:MediaAsset;src:string}[],reference=false):{document:Document;selected:string}{
 if(!images.length)throw new Error('Bitte Bilder auswählen.');
 const source=(image:{asset:MediaAsset;src:string})=>reference?`cf-media:${image.asset.id}`:image.src;
 let next:Document,selected:string;
 if(picker.mode==='single'){
  const target=picker.target&&findBlock(doc.blocks,picker.target);if(!target||target.type!=='image'||images.length!==1)throw new Error('Bildelement nicht mehr verfügbar.');
  const image=images[0];next=updateBlock(doc,target.id,{src:source(image),alt:image.asset.alt});selected=target.id;
 }else{
  const section=createComposition('gallery');const grid=section.children[0].children[1];grid.name='Galerie-Raster';grid.galleryMode='grid';grid.children=images.map((image)=>({...createBlock('image'),name:image.asset.name.slice(0,100),src:source(image),alt:image.asset.alt,zoom:true}));
  const block=doc.design?themedNewBlock(section):section;next=insertBlock(doc,null,doc.blocks.length,block);selected=grid.id;
 }
 const result=validateDocument(next);if(!result.ok)throw new Error(result.errors[0]);
 if(JSON.stringify(next,null,2).length>2_000_000)throw new Error('Die Auswahl überschreitet das aktuelle 2-Mio.-Zeichen-Projektlimit. Wählen Sie weniger oder kleinere Bilder. Die Bibliothek bleibt erhalten.');
 return {document:next,selected};
}

// A gallery edit is a single document transaction. Existing images retain IDs and styles.
export type GalleryChoice = {existingId:string}|{image:{asset:MediaAsset;src:string}};
export const isGallery=(block:Block|undefined):block is Block&{type:'container';galleryMode:NonNullable<Block['galleryMode']>}=>!!block&&block.type==='container'&&!!block.galleryMode;
export function galleryTarget(doc:Document,selected:string):Block|undefined {
 let loc=locateBlock(doc.blocks,selected);
 if(!loc)return;
 const original=loc.block;
 while(loc){if(isGallery(loc.block))return loc.block;loc=loc.parentId===null?undefined:locateBlock(doc.blocks,loc.parentId);}
 // Selecting a gallery section or its wrapper should also expose its single gallery.
 const found:Block[]=[];
 function walk(b:Block){if(isGallery(b))found.push(b);else b.children.forEach(walk);}
 walk(original);return found.length===1?found[0]:undefined;
}
export function editGallerySelection(doc:Document,targetId:string,choices:GalleryChoice[],reference=false):{document:Document;selected:string}{
 const target=findBlock(doc.blocks,targetId);
 if(!isGallery(target)||target.children.some(b=>b.type!=='image'))throw new Error('Bitte eine Galerie auswählen, die nur direkte Bildelemente enthält.');
 if(choices.length>Math.max(20,target.children.length))throw new Error('Bitte maximal 20 Bilder je Galerie auswählen.');
 const used=new Set<string>();
 const children=choices.map(choice=>{
  if('existingId' in choice){const b=target.children.find(b=>b.id===choice.existingId);if(!b||used.has(b.id))throw new Error('Ungültiges vorhandenes Galeriebild.');used.add(b.id);return b;}
  const image=choice.image;const b={...createBlock('image'),name:image.asset.name.slice(0,100),src:reference?`cf-media:${image.asset.id}`:image.src,alt:image.asset.alt,zoom:true};
  return doc.design?themedNewBlock(b):b;
 });
 function map(b:Block):Block{return b.id===targetId?{...b,children}:{...b,children:b.children.map(map)};}
 const next={...doc,blocks:doc.blocks.map(map)};
 const result=validateDocument(next);if(!result.ok)throw new Error(result.errors[0]);
 if(JSON.stringify(next,null,2).length>2_000_000)throw new Error('Die Auswahl überschreitet das aktuelle 2-Mio.-Zeichen-Projektlimit. Wählen Sie weniger oder kleinere Bilder.');
 return {document:next,selected:targetId};
}
