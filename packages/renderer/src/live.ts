/** This bridge runs only in the local, opaque-origin visitor preview. */
const liveBridge=`(() => {
 const send=(type,data={})=>parent.postMessage({channel:'cf-live-v1',type,...data},'*');
 const anchor=(e)=>e.target instanceof Element?e.target.closest('a[data-cf-live-href]'):null;
 document.addEventListener('click',e=>{const a=anchor(e);if(!a)return;e.preventDefault();if(a.classList.contains('cf-zoom'))return;send('navigate',{href:a.dataset.cfLiveHref});});
 document.addEventListener('auxclick',e=>{if(anchor(e))e.preventDefault();});
 document.addEventListener('contextmenu',e=>{if(anchor(e))e.preventDefault();});
 document.addEventListener('submit',e=>e.preventDefault());
 addEventListener('message',e=>{if(e.source!==parent||e.data?.channel!=='cf-live-parent-v1'||e.data.type!=='anchor')return;const hash=e.data.hash;if(typeof hash!=='string')return;if(!hash||hash==='#'){scrollTo(0,0);return;}let id;try{id=decodeURIComponent(hash.slice(1));}catch{return;}const node=document.getElementById(id);if(node)node.scrollIntoView();else send('missing-anchor');});
 send('ready');
})();`;
/** Transform only trusted renderer output, not arbitrary supplied HTML. */
export function visitorMarkup(standalone:string):string{
 return standalone.replace('<head>',`<head>\n<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'nonce-cf-live'; style-src 'unsafe-inline'; img-src data: https:; base-uri 'none'; form-action 'none'; object-src 'none'">`)
  .replace(/<script>/g,'<script nonce="cf-live">')
  .replace(/<a\b[^>]*>/g,tag=>tag.replace(/\bhref="([^"]*)"/,(_,href:string)=>`href="#" data-cf-live-href="${href}"`))
  .replace('</body>',`<script nonce="cf-live">${liveBridge}</script></body>`);
}
export function resolveVisitorLink(href:string,current:string,paths:readonly string[]):{path:string;hash:string}|null{
 if(href.startsWith('#'))return {path:current,hash:href};
 if(!href.startsWith('/')||href.startsWith('//'))return null;
 const index=href.indexOf('#'),path=index<0?href:href.slice(0,index),hash=index<0?'':href.slice(index);
 return paths.includes(path)?{path,hash}:null;
}
