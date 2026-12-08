'use client';
import {workspaceFetch} from './workspace-fetch';
import {useEffect,useState} from 'react';
import {mediaIds,type MediaSources} from '../../../packages/document/src/media-references';
import {safeUrl,type Document} from '@contentforge/document';
export async function fetchMediaSources(ids:string[]):Promise<MediaSources>{
 const result:Record<string,string>={};
 // Bounded parallelism: at most four requests at a time.
 for(let i=0;i<ids.length;i+=4)await Promise.all(ids.slice(i,i+4).map(async id=>{if(!/^[a-f0-9]{64}$/.test(id))throw new Error('Ungültige Medien-ID.');const response=await workspaceFetch('/api/media?id='+id+'&format=data',{cache:'no-store'});const body=await response.json();if(!response.ok||body.asset?.id!==id||typeof body.src!=='string'||!body.src.startsWith('data:image/')||!safeUrl(body.src,true))throw new Error('Medium nicht verfügbar: '+id.slice(0,12));result[id]=body.src;}));
 return result;
}
export function documentMediaIds(documents:Document[]):string[]{return [...new Set(documents.flatMap(mediaIds))].sort();}
export function useMediaSources(documents:Document[],extraIds:string[]=[]){
 const key=[...new Set([...documentMediaIds(documents),...extraIds])].sort().join(',');
 const [state,setState]=useState<{key:string;sources:MediaSources;error:string}>({key:'',sources:{},error:''});
 const [retry,setRetry]=useState(0);
 useEffect(()=>{if(!key)return;let active=true;fetchMediaSources(key.split(',')).then(sources=>{if(active)setState({key,sources,error:''});}).catch(e=>{if(active)setState({key,sources:{},error:e instanceof Error?e.message:'Medien konnten nicht geladen werden.'});});return ()=>{active=false;};},[key,retry]);
 return {sources:state.sources,ready:!key||state.key===key&&!state.error,error:state.key===key?state.error:'',retry:()=>setRetry(n=>n+1)};
}
