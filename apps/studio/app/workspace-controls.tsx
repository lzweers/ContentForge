'use client';
import {useEffect,useRef,useState,type PointerEvent} from 'react';
import {defaultWorkspace,workspaceKey,readWorkspace,panelLimits,panelWidth,type PanelSide,type WorkspacePreferences} from './workspace-preferences';
export function useWorkspace(){
 const [prefs,setPrefs]=useState<WorkspacePreferences>(defaultWorkspace);const [loaded,setLoaded]=useState(false);
 /* eslint-disable react-hooks/set-state-in-effect -- deterministic SSR; preferences belong to the browser. */
 useEffect(()=>{try{setPrefs(readWorkspace(localStorage.getItem(workspaceKey)));}catch{}setLoaded(true);},[]);
 /* eslint-enable react-hooks/set-state-in-effect */
 useEffect(()=>{if(loaded)try{localStorage.setItem(workspaceKey,JSON.stringify(prefs));}catch{/* storage can be disabled */}},[prefs,loaded]);
 function update<K extends keyof WorkspacePreferences>(key:K,value:WorkspacePreferences[K]){setPrefs(p=>({...p,[key]:value}));}
 return {prefs,update,reset:()=>setPrefs({...defaultWorkspace})};
}
export function PanelGrip({side,value,onChange,disabled=false}:{disabled?:boolean;side:PanelSide;value:number;onChange:(width:number)=>void}){
 const drag=useRef<{x:number;width:number;id:number}|null>(null);const [active,setActive]=useState(false);const [min,max]=panelLimits[side];
 function start(e:PointerEvent<HTMLDivElement>){if(disabled||e.button!==0||!e.isPrimary)return;const rect=(side==='left'?e.currentTarget.previousElementSibling:e.currentTarget.nextElementSibling)?.getBoundingClientRect();drag.current={x:e.clientX,width:rect?.width??value,id:e.pointerId};e.currentTarget.setPointerCapture(e.pointerId);setActive(true);}
 function move(e:PointerEvent<HTMLDivElement>){const d=drag.current;if(!d||d.id!==e.pointerId)return;onChange(panelWidth(side,d.width+(e.clientX-d.x)*(side==='left'?1:-1)));}
 function finish(){drag.current=null;setActive(false);}
 return <div className={`cf-panel-grip cf-grip-${side}${active?' resizing':''}`} role="separator" aria-label={`${side==='left'?'Linke':'Rechte'} Seitenleiste in der Breite ändern`} aria-orientation="vertical" aria-valuemin={min} aria-valuemax={max} aria-valuenow={value} inert={disabled} tabIndex={disabled?-1:0} title="Ziehen oder Pfeiltasten zum Ändern der Breite" onPointerDown={start} onPointerMove={move} onPointerUp={finish} onPointerCancel={finish} onLostPointerCapture={finish} onKeyDown={e=>{const delta=e.key==='ArrowRight'?10:e.key==='ArrowLeft'?-10:0;if(delta||e.key==='Home'||e.key==='End'){e.preventDefault();onChange(panelWidth(side,e.key==='Home'?min:e.key==='End'?max:value+delta*(side==='left'?1:-1)));}}}/>;
}
