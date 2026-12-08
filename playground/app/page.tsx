'use client';
import {useEffect,useState} from 'react';
import Home from '../../apps/studio/app/page';
import {AuthContext} from '../../apps/studio/app/auth-gate';
import {setBrowserTransport} from '../../apps/studio/app/workspace-fetch';
import {initializePlayground,playgroundFetch,playgroundMediaUrl,resetPlayground} from '../../apps/studio/app/playground-store';
export default function Playground(){const [ready,setReady]=useState(false),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 useEffect(()=>{let active=true;initializePlayground().then(()=>{if(active){setBrowserTransport({fetch:playgroundFetch,mediaUrl:playgroundMediaUrl});setReady(true);}}).catch(e=>{if(active)setError(e instanceof Error?e.message:'Browser-Speicher nicht verfügbar.');});return()=>{active=false;setBrowserTransport(null);};},[]);
 async function reset(){if(!window.confirm('Alle Sandbox-Projekte, Vorlagen und Bilder in diesem Browser endgültig löschen? Vorher exportieren.'))return;setBusy(true);try{await resetPlayground();window.location.reload();}catch(e){window.alert(e instanceof Error?e.message:'Reset fehlgeschlagen.');setBusy(false);}}
 if(!ready)return <main className="cf-auth-screen"><section className="cf-auth-card"><h1>ContentForge Playground.</h1><p role="status">{error||'Browser-Speicher wird vorbereitet…'}</p>{error&&<button className="secondary" onClick={()=>window.location.reload()}>Erneut versuchen</button>}</section></main>;
 return <AuthContext.Provider value={{principal:{username:'visitor',workspace:'playground',role:'owner'},environment:'playground',logout:reset,busy}}><Home/></AuthContext.Provider>;
}
