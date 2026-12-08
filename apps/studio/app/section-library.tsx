'use client';
import {workspaceFetch} from './workspace-fetch';
import {useEffect,useMemo,useRef,useState} from 'react';
import {renderDocument} from '@contentforge/renderer';
import {registry,type Block,type Document} from '@contentforge/document';
import {makeSection,readSections,sectionPresets,snapshotSection,type SavedSection} from '../../../packages/document/src/section-library';
import {illustration} from '../../../examples/illustration';
import {resolveMedia} from '../../../packages/document/src/media-references';
import {useMediaSources} from './media-resolver';
import {PageThumbnail} from './page-templates';
function errorMessage(e:unknown){return e instanceof Error?e.message:'Vorlagenaktion fehlgeschlagen.';}
export function SectionLibrary({doc,selected,scope,insertBefore,onClose,onInsert}:{doc:Document;insertBefore?:string|null;selected?:Block;scope:string;onClose:()=>void;onInsert:(block:Block)=>void}){
 const ref=useRef<HTMLDialogElement>(null);
 const key='contentforge:sections:v1:'+scope;
 const [initial]=useState(()=>{if(scope!=='legacy')return {items:[] as SavedSection[],error:''};try{return {items:readSections(window.localStorage.getItem(key)),error:''};}catch(e){return {items:[] as SavedSection[],error:errorMessage(e)};}});
 const managed=scope!=='legacy';const endpoint='/api/projects?id='+encodeURIComponent(scope)+'&sections=1';
 const [revision,setRevision]=useState(0),[loaded,setLoaded]=useState(!managed),[busy,setBusy]=useState(false);
 const [items,setItems]=useState(managed?[]:initial.items),[error,setError]=useState(managed?'':initial.error),[filter,setFilter]=useState('Alle'),[name,setName]=useState(selected?.name??'');
 useEffect(()=>{const dialog=ref.current;dialog?.showModal();return ()=>dialog?.close();},[]);
 useEffect(()=>{if(!managed)return;let active=true;workspaceFetch(endpoint,{cache:'no-store'}).then(async r=>{const data=await r.json();if(!r.ok)throw new Error(data.error||'Vorlagen nicht verfügbar.');return data;}).then(data=>{if(active){setItems(readSections(JSON.stringify(data.items)));setRevision(data.revision);setLoaded(true);}}).catch(e=>{if(active)setError(errorMessage(e));});return ()=>{active=false;};},[endpoint,managed]);
 const media=useMediaSources(items.map(s=>({...doc,blocks:[s.block]})));
 const presets=useMemo(()=>sectionPresets.map(p=>({...p,block:makeSection(p.id,doc,illustration)})),[doc]);
 const cards=useMemo(()=>[...presets,...items.map(s=>({id:s.id,label:s.name,category:'Eigene',block:s.block}))].map(p=>{try{return {...p,html:renderDocument(resolveMedia({...doc,blocks:[p.block]},media.sources,false)).preview};}catch{return {...p,html:''};}}),[presets,items,doc,media.sources]);
 async function write(next:SavedSection[]){if(!loaded||busy||(!managed&&initial.error))throw new Error('Vorlagen konnten nicht geladen werden. Die gespeicherten Daten werden nicht überschrieben.');const raw=JSON.stringify(next);readSections(raw);if(!managed){window.localStorage.setItem(key,raw);setItems(next);return;}setBusy(true);try{const r=await workspaceFetch(endpoint,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({revision,items:next})});const data=await r.json();if(!r.ok)throw new Error(data.error||'Speichern fehlgeschlagen.');setItems(readSections(JSON.stringify(data.items)));setRevision(data.revision);}finally{setBusy(false);}}
 async function save(){try{if(!selected)throw new Error('Kein Element ausgewählt.');await write([...items,snapshotSection(doc,selected,name)]);setFilter('Eigene');setError('');}catch(e){setError(errorMessage(e));}}
 async function remove(id:string){try{if(!window.confirm('Eigene Vorlage löschen? Bereits eingefügte Sektionen bleiben erhalten.'))return;await write(items.filter(s=>s.id!==id));setError('');}catch(e){setError(errorMessage(e));}}
 async function importLocal(){try{if(initial.error)throw new Error(initial.error);const existing=new Set(items.map(s=>s.id));const fresh=initial.items.filter(s=>!existing.has(s.id));if(!fresh.length){setError('Keine weiteren lokalen Vorlagen.');return;}await write([...items,...fresh]);setError('');setFilter('Eigene');}catch(e){setError(errorMessage(e));}}
 function insert(block:Block){try{onInsert(block);onClose();}catch(e){setError(errorMessage(e));}}
 return <dialog ref={ref} className="media-dialog cf-page-dialog" aria-labelledby="cf-section-title" onCancel={e=>{e.preventDefault();if(!busy)onClose();}}>
 <header className="cf-dialog-heading"><div><span className="eyebrow">EDITOR / COMPONENT LIBRARY</span><h2 id="cf-section-title">Sektionen & Vorlagen.</h2><p className="muted">Echte Vorschauen im Projektdesign. Einfügen erzeugt eine unabhängige Kopie {insertBefore?'an der gewählten Stelle':'am Seitenende'}.</p></div><button className="secondary" disabled={busy} onClick={onClose}>Schließen ×</button></header>
 <div className="cf-hub-tabs" role="group" aria-label="Vorlagenkategorie">{['Alle','Hero','Inhalte','Galerien','Layout','Eigene'].map(category=><button key={category} className={filter===category?'active':''} aria-pressed={filter===category} onClick={()=>setFilter(category)}>{category}</button>)}</div>
 {media.error&&<p role="alert" className="media-error">{media.error} <button className="secondary" onClick={media.retry}>Neu laden</button></p>}
 {error&&<p role="alert" className="media-error">{error}</p>}
 <div className="cf-template-grid">{cards.filter(p=>filter==='Alle'||p.category===filter).map(p=><article className="cf-template-option cf-section-card" key={p.id}>{p.html?<PageThumbnail html={p.html} title={'Vorschau '+p.label}/>:<div className="cf-thumbnail cf-thumbnail-error">Vorschau nicht verfügbar</div>}<div className="cf-template-choice"><strong>{p.label}</strong><small>{p.category}</small></div><button className="primary" disabled={!p.html||busy} onClick={()=>insert(p.block)}>+ Sektion einfügen</button>{p.category==='Eigene'&&<button className="secondary danger" disabled={busy||!loaded} onClick={()=>void remove(p.id)}>Vorlage löschen</button>}</article>)}</div>
 {filter==='Eigene'&&!items.length&&<p className="muted">Noch keine eigenen Vorlagen gespeichert.</p>}
 {managed&&initial.items.length>0&&<button className="secondary" disabled={!loaded||busy} onClick={()=>void importLocal()}>Bisherige lokale Vorlagen übernehmen</button>}{managed&&!loaded&&<p className="muted">Serverbibliothek wird geladen oder ist nicht verfügbar.</p>}
 <div className="cf-section-save"><h3>Auswahl als eigene Vorlage speichern</h3><p className="muted">Abschnitt oder Container aus dem Navigator auswählen. {managed?'Eigene Vorlagen werden projektbezogen in PostgreSQL gespeichert.':'Eigene Vorlagen werden lokal im Browser gespeichert.'} CSS-Klassen werden als lokale Stile übernommen.</p><label className="field">Vorlagenname<input maxLength={100} value={name} onChange={e=>setName(e.target.value)}/></label><button className="secondary" disabled={!loaded||busy||(!managed&&!!initial.error)||!selected||!registry[selected.type].container||!name.trim()} onClick={()=>void save()}>Auswahl speichern</button></div>
 </dialog>;
}
