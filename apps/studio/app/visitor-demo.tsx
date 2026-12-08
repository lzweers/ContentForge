'use client';
import {useEffect,useMemo,useRef,useState} from 'react';
import {resolveVisitorLink} from '@contentforge/renderer';
import {visitorHtml,type VisitorPage} from './visitor-preview';
type Destination={path:string;hash:string};
export function VisitorDemo({pages,start,onClose}:{pages:VisitorPage[];start:string;onClose:()=>void}){
 const dialog=useRef<HTMLDialogElement>(null),shell=useRef<HTMLDivElement>(null),frame=useRef<HTMLIFrameElement>(null);
 const [trail,setTrail]=useState<Destination[]>([{path:start,hash:''}]),[cursor,setCursor]=useState(0),[width,setWidth]=useState('desktop'),[notice,setNotice]=useState(''),[expanded,setExpanded]=useState(false);
 const nativeActive=useRef(false),pending=useRef(false);
 const current=trail[cursor],page=pages.find(p=>p.path===current.path)??pages[0];
 const html=useMemo(()=>visitorHtml(page),[page]);
 useEffect(()=>{const d=dialog.current;d?.showModal();return ()=>d?.close();},[]);
 // A dialog itself cannot enter native fullscreen. Request it on the inner shell.
 // The viewport-sized dialog remains a functional fallback if permission is denied.
 useEffect(()=>{
  const changed=()=>{const active=document.fullscreenElement===shell.current&&shell.current!==null;if(nativeActive.current&&!active)setExpanded(false);nativeActive.current=active;};
  document.addEventListener('fullscreenchange',changed);return ()=>document.removeEventListener('fullscreenchange',changed);
 },[]);
 async function leaveFullscreen(){
  if(pending.current)return;
  if(document.fullscreenElement===shell.current&&shell.current){try{await document.exitFullscreen();}catch{return;}}
  setExpanded(false);
 }
 async function toggleFullscreen(){
  if(pending.current)return;
  if(expanded){await leaveFullscreen();return;}
  setExpanded(true);
  const target=shell.current;
  if(!target||!document.fullscreenEnabled||!target.requestFullscreen)return;
  pending.current=true;
  try{await target.requestFullscreen();}catch{/* CSS viewport fallback remains active. */}finally{pending.current=false;}
 }
 function go(next:Destination){setNotice('');if(next.path===current.path&&next.hash===current.hash){scrollAnchor(next.hash);return;}setTrail([...trail.slice(0,cursor+1),next]);setCursor(cursor+1);}
 function scrollAnchor(hash:string){frame.current?.contentWindow?.postMessage({channel:'cf-live-parent-v1',type:'anchor',hash},'*');}
 useEffect(()=>{const receive=(e:MessageEvent)=>{if(e.source!==frame.current?.contentWindow||e.origin!=='null'||e.data?.channel!=='cf-live-v1')return;const m=e.data;if(m.type==='ready')scrollAnchor(current.hash);if(m.type==='missing-anchor')setNotice('Anker auf dieser Seite nicht gefunden.');if(m.type==='navigate'&&typeof m.href==='string'&&m.href.length<=4096){const next=resolveVisitorLink(m.href,current.path,pages.map(p=>p.path));if(next)go(next);else setNotice('Link führt aus der lokalen Demo oder zu einer nicht vorhandenen Seite: '+m.href);}};window.addEventListener('message',receive);return ()=>window.removeEventListener('message',receive);});
 return <dialog ref={dialog} className={"cf-visitor-dialog"+(expanded?" cf-visitor-expanded":"")} aria-labelledby="cf-visitor-title" onCancel={e=>{e.preventDefault();if(expanded)void leaveFullscreen();else onClose();}}><div ref={shell} className="cf-visitor-shell"><header className="cf-visitor-heading"><div><span className="eyebrow">WEBSITE / BESUCHERANSICHT</span><h2 id="cf-visitor-title">Live-Demo.</h2><p className="muted">Aktueller Entwurf · keine Veröffentlichung · keine Änderungen am Dokument</p></div><div className="cf-visitor-actions"><button className="cf-visitor-fullscreen" aria-pressed={expanded} onClick={()=>void toggleFullscreen()}><span aria-hidden="true">{expanded?"⤡":"⤢"}</span> {expanded?"Vollbild verlassen":"Vollbild"}</button><button className="secondary" onClick={onClose}>Zum Editor ×</button></div></header><div className="cf-visitor-toolbar"><button className="secondary" aria-label="Zurück" disabled={cursor===0} onClick={()=>{setNotice('');setCursor(cursor-1);}}>←</button><button className="secondary" aria-label="Weiter" disabled={cursor===trail.length-1} onClick={()=>{setNotice('');setCursor(cursor+1);}}>→</button><label className="field">Seite<select value={current.path} onChange={e=>go({path:e.target.value,hash:''})}>{pages.map(p=><option key={p.path} value={p.path}>{p.title} · {p.path}</option>)}</select></label><div className="tabs" role="group" aria-label="Vorschaugröße">{['desktop','tablet','mobile'].map(w=><button key={w} className={width===w?'active':''} onClick={()=>setWidth(w)}>{w==='desktop'?'Desktop':w==='tablet'?'Tablet':'Mobil'}</button>)}</div></div>{notice&&<p className="cf-visitor-notice" role="status">{notice}</p>}<div className="cf-visitor-body"><iframe key={current.path+'|'+current.hash+'|'+cursor} ref={frame} title="Interaktive Website-Demo" className={'cf-visitor-frame '+width} sandbox="allow-scripts" srcDoc={html} onLoad={()=>scrollAnchor(current.hash)}/></div></div></dialog>;
}
