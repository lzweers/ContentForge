'use client';
import {workspaceFetch,scopedMediaUrl} from './workspace-fetch';
import {useEffect,useState} from 'react';
import {assignProjectMedia,projectMediaUsage} from '../server/project-media';
import type {Project} from '../server/project-model';
import type {MediaAsset} from '../server/media-store';

export function ProjectMediaPanel({project,busy,onSave}:{project:Project;busy:boolean;onSave:(p:Project)=>Promise<void>}){
 const [assets,setAssets]=useState<MediaAsset[]>([]),[loaded,setLoaded]=useState(false),[error,setError]=useState(''),[search,setSearch]=useState(''),[selected,setSelected]=useState(project.pages.find(p=>p.slug==='/')?.mediaLibraryIds??[]);
 const usage=projectMediaUsage(project);
 useEffect(()=>{let active=true;workspaceFetch('/api/media',{cache:'no-store'}).then(async r=>{const data=await r.json();if(!r.ok||!Array.isArray(data.assets))throw new Error(data.error||'Medien nicht verfügbar.');return data.assets as MediaAsset[];}).then(data=>{if(active){setAssets(data);setLoaded(true);}}).catch(e=>{if(active)setError(e instanceof Error?e.message:'Medien konnten nicht geladen werden.');});return ()=>{active=false;};},[]);
 return <section className="cf-project-form"><span className="eyebrow">PROJECT / ASSETS</span><h2>Projektmedien.</h2><p className="muted">Ordnen Sie vorhandene Bilder diesem Projekt zu, auch bevor sie auf einer Seite verwendet werden. Bereits referenzierte Bilder gehören automatisch zur Projektansicht. Die Zuordnung kopiert oder löscht keine Dateien.</p>{error&&<p role="alert" className="media-error">{error}</p>}<label className="field">Bilder suchen<input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Name, Beschreibung oder Ordner"/></label><div className="media-grid">{assets.filter(a=>`${a.name} ${a.alt} ${a.folder}`.toLowerCase().includes(search.toLowerCase())).map(a=><article key={a.id} className="media-card">
 {/* eslint-disable-next-line @next/next/no-img-element -- same-origin media API */}
 <img src={scopedMediaUrl(a.id)} alt={a.alt||a.name} loading="lazy" style={{width:'100%',height:112,objectFit:'cover',borderRadius:6}}/><strong>{a.name}</strong>{a.archived&&<small>Archiviert</small>}{usage[a.id]?.length&&<p className="muted">Verwendet: {usage[a.id].join(', ')}</p>}<label className="check-field"><input type="checkbox" disabled={busy} checked={selected.includes(a.id)} onChange={e=>setSelected(old=>e.target.checked?[...old,a.id]:old.filter(id=>id!==a.id))}/> Projektbibliothek</label></article>)}</div>{loaded&&!assets.length&&<p className="muted">Noch keine Medien. Bilder im Editor hochladen und danach hier zuordnen.</p>}<button className="primary" disabled={!loaded||busy} onClick={()=>void onSave(assignProjectMedia(project,selected))}>Projektzuordnung speichern</button><p className="muted">{selected.length} explizit zugeordnet. Projektzuordnungen sind organisatorisch; die Medienbibliothek selbst ist auf diesen Workspace beschränkt.</p></section>;
}
