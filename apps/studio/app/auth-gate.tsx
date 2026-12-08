'use client';
import { Fragment, createContext, useCallback, useContext, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import type { Principal } from '../server/permissions';
import {setApiPrincipal} from './workspace-fetch';
const initialPrincipal:Principal={username:'owner',workspace:'personal',role:'owner'};
type SessionState='checking'|'locked'|'ready'|'error';
export const AuthContext=createContext<{logout:()=>Promise<void>;busy:boolean;principal:Principal;environment:'local'|'staging'|'playground'}>({logout:async()=>{},busy:false,principal:initialPrincipal,environment:'local'});
export function useEnvironment(){return useContext(AuthContext).environment;}
export function VersionLabel(){const environment=useEnvironment();return <span className="version">{environment==='playground'?'PLAYGROUND':environment==='staging'?'DEV PREVIEW':'LOCAL ALPHA'} · 0.6.2.3</span>;}
export function usePrincipal(){return useContext(AuthContext).principal;}
export function LogoutButton(){const {logout,busy,principal,environment}=useContext(AuthContext);return <><span className="cf-account-label" title={principal.username}>{environment==='playground'?'Demo · Browser':`${principal.workspace} · ${principal.role}`}</span><button className="light-button cf-logout" disabled={busy} onClick={()=>void logout()}>{environment==='playground'?'Sandbox zurücksetzen':busy?'Abmeldung…':'Abmelden'}</button></>;}
async function call(method='GET',password?:string,username='owner'){
 const response=await fetch('/api/auth',{method,cache:'no-store',credentials:'same-origin',...(password!==undefined?{headers:{'Content-Type':'application/json'},body:JSON.stringify({password,username})}:{})});
 const result=await response.json();if(!response.ok)throw new Error(typeof result.error==='string'?result.error:'Anmeldung nicht verfügbar.');return result;
}
export function AuthGate({children}:{children:ReactNode}){
 const [state,setState]=useState<SessionState>('checking'),[initialized,setInitialized]=useState(false),[password,setPassword]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 const [environment,setEnvironment]=useState<'local'|'staging'>('local');
 const [username,setUsername]=useState('owner'),[principal,setPrincipal]=useState<Principal>(initialPrincipal);
 const identity=useRef<Principal|null>(null);
 const sequence=useRef(0),mutation=useRef(false),ready=useRef(false);
 const check=useCallback(async()=>{
  if(mutation.current)return;
  const id=++sequence.current;
  try{const data=await call();if(id!==sequence.current)return;setInitialized(data.initialized===true);setEnvironment(data.environment==='staging'?'staging':'local');const wasReady=ready.current;const next:Principal|null=data.authenticated===true?data.principal:null;
 if(next&&identity.current&&(!wasReady||identity.current.username!==next.username||identity.current.workspace!==next.workspace||identity.current.role!==next.role)){setApiPrincipal(null);window.location.reload();return;}
 if(next)identity.current=next;setApiPrincipal(next);if(next)setPrincipal(next);ready.current=!!next;setState(ready.current?'ready':'locked');setError(wasReady&&!ready.current?'Sitzung abgelaufen. Bitte erneut anmelden.':'');}
  catch(e){if(id!==sequence.current)return;if(!ready.current){setState('error');setError(e instanceof Error?e.message:'Verbindung fehlgeschlagen.');}}
 },[]);
 useEffect(()=>{
  const initial=window.setTimeout(()=>void check(),0);const timer=window.setInterval(()=>void check(),30_000);
  window.addEventListener('focus',check);
  return()=>{window.clearTimeout(initial);window.clearInterval(timer);window.removeEventListener('focus',check);};
 },[check]);
 async function login(e:FormEvent<HTMLFormElement>){
  e.preventDefault();if(mutation.current)return;mutation.current=true;++sequence.current;setBusy(true);setError('');const secret=password;setPassword('');
  try{const data=await call('POST',secret,username.trim().toLowerCase());if(data.authenticated!==true)throw new Error('Anmeldung fehlgeschlagen.');if(!data.principal)throw new Error('Konto nicht verfügbar.');setApiPrincipal(null);window.location.reload();}
  catch(e){setError(e instanceof Error?e.message:'Anmeldung fehlgeschlagen.');}finally{mutation.current=false;setBusy(false);}
 }
 async function logout(){
  if(mutation.current||!window.confirm('Abmelden? Bitte speichere vorher alle offenen Änderungen. Nicht gespeicherte Änderungen können verloren gehen.'))return;
  mutation.current=true;++sequence.current;setBusy(true);
  try{await call('DELETE');identity.current=null;setApiPrincipal(null);ready.current=false;window.location.reload();}
  catch(e){window.alert(e instanceof Error?e.message:'Abmeldung fehlgeschlagen.');}finally{mutation.current=false;setBusy(false);}
 }
 if(state==='ready')return <AuthContext.Provider value={{logout,busy,principal,environment}}><Fragment key={principal.username}>{children}</Fragment></AuthContext.Provider>;
 return <main className="cf-auth-screen"><section className="cf-auth-card" aria-labelledby="cf-auth-title"><div className="brand"><div className="brand-mark" aria-hidden>F<span>.</span></div><div><strong>ContentForge<span>.</span></strong><small>VISUAL DEVELOPMENT</small></div></div><span className="eyebrow">{environment==='staging'?'DEVELOPMENT PREVIEW / IDENTITY':'LOCAL WORKSPACE / IDENTITY'}</span><h1 id="cf-auth-title">{state==='checking'?'Workspace wird geprüft.':state==='error'?'Verbindung prüfen.':initialized?'Willkommen zurück.':'Workspace einrichten.'}</h1>
 {state==='checking'?<p className="muted" role="status">Sitzung wird überprüft…</p>:state==='error'?<p className="muted">Docker Desktop starten und die Datenbankverbindung prüfen.</p>:initialized?<form className="cf-auth-form" onSubmit={login}><p className="muted">{environment==='staging'?'Geschützte Entwicklungsversion – nur Testkonten und synthetische Daten.':'Melde dich mit deinem lokalen Konto an.'}</p><label className="field">Konto<input value={username} required maxLength={32} autoComplete="username" name="username" onChange={e=>setUsername(e.target.value)}/></label><label className="field">Passwort<input type="password" name="password" autoComplete="current-password" required maxLength={256} value={password} onChange={e=>setPassword(e.target.value)}/></label><button className="primary" disabled={busy||!password}>{busy?'Anmeldung…':'Anmelden'}</button></form>:<div className="cf-auth-form"><p className="muted">Erstelle einmalig das lokale Owner-Konto im Projektordner. Das generierte Passwort erscheint im Terminal.</p><code>npm run auth:setup</code><button className="primary" onClick={()=>void check()}>Einrichtung überprüfen</button></div>}
 {error&&<p className="media-error" role="alert">{error}</p>}{state==='error'&&<button className="secondary" onClick={()=>void check()}>Erneut verbinden</button>}<footer className="cf-auth-footer"><span>{environment==='staging'?'Development Preview · Invite only':'Lokale Entwicklungsumgebung'}</span><span>0.6.2.3</span></footer></section></main>;
}
