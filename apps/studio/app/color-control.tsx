'use client';
import {useState} from 'react';

/** No native OS picker. A pending color is applied as one undoable change. */
export function ColorControl({label,value,onChange,disabled=false}:{label:string;value:string;onChange:(value:string)=>void;disabled?:boolean}){
 const [pending,setPending]=useState<{base:string;hex:string}|null>(null);
 const hex=pending?.base===value?pending.hex:value;
 const valid=/^#[0-9a-f]{6}$/i.test(hex);
 const swatch=valid?hex:value;
 const rgb=[1,3,5].map(i=>parseInt(swatch.slice(i,i+2),16));
 function edit(v:string){setPending({base:value,hex:v});}
 function apply(){if(valid&&!disabled){onChange(hex.toLowerCase());setPending(null);}}
 return <div className="color-control"><div className="hex-row"><span className="color-swatch" style={{background:swatch}} aria-hidden/><input aria-label={`${label} HEX`} value={hex} disabled={disabled} maxLength={7} spellCheck={false} onChange={e=>edit(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();apply();}if(e.key==='Escape')setPending(null);}} aria-invalid={!valid}/><button type="button" className="secondary" disabled={disabled||!valid||hex===value} onClick={apply}>OK</button></div>{!valid&&<small role="alert">HEX-Farbe, z. B. #174875</small>}<details className="color-options"><summary>Farbe einstellen</summary>{['Rot','Grün','Blau'].map((name,i)=><label className="rgb-control" key={name}><span>{name} · {rgb[i]}</span><input aria-label={`${label} ${name}`} type="range" min={0} max={255} value={rgb[i]} disabled={disabled} style={{accentColor: ['#b84242','#428452','#426ca9'][i]}} onChange={e=>{const next=[...rgb];next[i]=Number(e.target.value);edit('#'+next.map(n=>n.toString(16).padStart(2,'0')).join(''));}}/></label>)}<div className="swatch-list">{['#ffffff','#29382e','#174875','#35483c','#723c68','#994d37','#d4b68f','#edf4fa'].map(c=><button type="button" key={c} title={c} aria-label={`${label} ${c}`} disabled={disabled} style={{background:c}} onClick={()=>edit(c)}/>)}</div><div className="action-row"><button className="secondary" disabled={!valid||disabled||hex===value} onClick={apply}>Übernehmen</button><button className="text-button" onClick={()=>setPending(null)}>Verwerfen</button></div></details></div>;
}
