/** Decode and normalize user-selected images in the browser. No original file is uploaded. */
export async function prepareImage(file:File){
 if(file.size>8_000_000||!['image/png','image/jpeg','image/webp'].includes(file.type))throw new Error('PNG, JPEG oder WebP bis 8 MB auswählen.');
 const bitmap=await createImageBitmap(file);try{
  const scale=Math.min(1,1600/Math.max(bitmap.width,bitmap.height));const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));const ctx=canvas.getContext('2d');if(!ctx)throw new Error('Bildverarbeitung nicht verfügbar.');ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);let src=canvas.toDataURL('image/webp',.82);if(src.length>900_000)src=canvas.toDataURL('image/webp',.55);if(src.length>900_000||!/^data:image\/(png|jpeg|webp);base64,/.test(src))throw new Error('Bild nach Verarbeitung zu groß. Bitte kleineres Bild verwenden.');return {src,name:file.name.slice(0,200),width:canvas.width,height:canvas.height};
 }finally{bitmap.close();}
}
