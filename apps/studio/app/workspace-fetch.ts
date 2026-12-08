import type {Principal} from '../server/permissions';
type BrowserTransport={fetch:(url:string,options:RequestInit)=>Promise<Response>;mediaUrl:(id:string)=>string|undefined};
let browserTransport:BrowserTransport|null=null;
export function setBrowserTransport(transport:BrowserTransport|null){browserTransport=transport;}
let account:Principal|null=null;
export function setApiPrincipal(p:Principal|null){account=p;}
export function workspaceFetch(url:string,options:RequestInit={}){
 if(browserTransport)return browserTransport.fetch(url,options);
 if(!account)return Promise.reject(new Error('Anmeldung erforderlich.'));
 const headers=new Headers(options.headers);headers.set('x-cf-account',account.username);
 return fetch(url,{...options,headers,credentials:'same-origin',cache:'no-store'});
}

// Image requests cannot set custom headers. Bind their URL to the current account as well.
export function scopedMediaUrl(id:string){return browserTransport?browserTransport.mediaUrl(id):'/api/media?id='+encodeURIComponent(id)+'&account='+encodeURIComponent(account?.username??'');}
