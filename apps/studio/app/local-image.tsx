'use client';
import {useRef,useState} from 'react';
/** Decode and resize raster images in the browser; no file is sent to a server. */
export function LocalImage({onImage}:{onImage:(src:string,filename:string)=>void}){
 const [error,setError]=useState('');const [busy,setBusy]=useState(false);const input=useRef<HTMLInputElement>(null);
 async function load(file:File|undefined){if(!file)return;setBusy(true);setError('');try{
  if(file.size>8_000_000||!['image/png','image/jpeg','image/webp'].includes(file.type))throw new Error('PNG, JPEG oder WebP bis 8 MB auswählen.');
  const bitmap=await createImageBitmap(file);let src:string;
  try{const scale=Math.min(1,1600/Math.max(bitmap.width,bitmap.height));const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));const ctx=canvas.getContext('2d');if(!ctx)throw new Error('Bildverarbeitung nicht verfügbar.');ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);src=canvas.toDataURL('image/webp',.82);if(src.length>900_000)src=canvas.toDataURL('image/webp',.55);if(src.length>900_000||!/^data:image\/(png|jpeg|webp);base64,/.test(src))throw new Error('Bild ist nach der Verarbeitung zu groß. Bitte kleineres Bild verwenden.');}finally{bitmap.close();}
  onImage(src,file.name);
 }catch(e){setError(e instanceof Error?e.message:'Bild konnte nicht geladen werden.');}finally{setBusy(false);if(input.current)input.current.value='';}}
 return <div className="field"><input ref={input} type="file" className="hidden-file" accept="image/png,image/jpeg,image/webp" onChange={e=>void load(e.target.files?.[0])}/><button type="button" className="secondary" disabled={busy} onClick={()=>input.current?.click()}>{busy?'Bild wird verarbeitet…':'Lokales Bild auswählen'}</button><small>Max. 8 MB; wird auf bis zu 1600 px skaliert und im Entwurf gespeichert.</small>{error&&<small role="alert" className="export-warning">{error}</small>}</div>;
}
