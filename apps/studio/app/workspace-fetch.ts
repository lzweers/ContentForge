import type {Principal} from '../server/permissions';
let account:Principal|null=null;
export function setApiPrincipal(p:Principal|null){account=p;}
export function workspaceFetch(url:string,options:RequestInit={}){
 if(!account)return Promise.reject(new Error('Anmeldung erforderlich.'));
 const headers=new Headers(options.headers);headers.set('x-cf-account',account.username);
 return fetch(url,{...options,headers,credentials:'same-origin',cache:'no-store'});
}

// Image requests cannot set custom headers. Bind their URL to the current account as well.
export function scopedMediaUrl(id:string){return '/api/media?id='+encodeURIComponent(id)+'&account='+encodeURIComponent(account?.username??'');}
