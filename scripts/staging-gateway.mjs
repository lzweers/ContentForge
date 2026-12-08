import {createHash,timingSafeEqual} from 'node:crypto';
import {createServer,request as upstreamRequest} from 'node:http';

// A second, independent access gate for invite-only staging. No user DB access here.
const digest=value=>createHash('sha256').update(value).digest();
const secretPattern=/^[A-Za-z0-9_-]{43}$/;
export function stagingSecret(value){
 if(typeof value!=='string'||!secretPattern.test(value)||Buffer.from(value,'base64url').toString('base64url')!==value)throw new Error('CF_STAGING_ACCESS_KEY must be a canonical 32-byte base64url secret.');
 return value;
}
const allowedHeaders=new Set(['accept','accept-language','accept-encoding','content-type','content-length','cookie','origin','sec-fetch-site','sec-fetch-mode','sec-fetch-dest','x-cf-account','user-agent','range','if-none-match','if-modified-since','referer','rsc','next-router-state-tree','next-router-prefetch','next-router-segment-prefetch','next-url']);
const hopHeaders=new Set(['connection','keep-alive','proxy-authenticate','proxy-authorization','te','trailer','transfer-encoding','upgrade']);
function connectionTokens(value){return String(value??'').toLowerCase().split(',').map(s=>s.trim());}
function respond(res,status,body,extra={}){res.writeHead(status,{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY',...extra});res.end(body);}
export function createStagingGateway({origin,accessKey,upstreamPort,health}){
 const canonical=new URL(origin),expected=digest('Basic '+Buffer.from('preview:'+stagingSecret(accessKey)).toString('base64'));
 if(canonical.protocol!=='https:'||canonical.origin!==origin||!Number.isInteger(upstreamPort)||upstreamPort<1||upstreamPort>65535)throw new Error('Invalid gateway configuration');
 const server=createServer({maxHeaderSize:32768,requestTimeout:30000,headersTimeout:10000,keepAliveTimeout:5000},async(req,res)=>{
  const target=req.url??'',method=req.method??'';
  if(req.headers.host!==canonical.host){respond(res,403,'Forbidden');return;}
  if(!target.startsWith('/')||target.startsWith('//')||/[\\\x00-\x20]/.test(target)){respond(res,400,'Invalid request');return;}
  if(method==='GET'&&target==='/api/health'){
   let ready=false;try{await health();ready=true;}catch{/* No operational details in public response. */}
   respond(res,ready?200:503,JSON.stringify({status:ready?'ready':'unavailable'}),{'Content-Type':'application/json'});return;
  }
  const auth=req.headers.authorization;
  if(typeof auth!=='string'||req.headersDistinct.authorization?.length!==1||!timingSafeEqual(digest(auth),expected)){
   respond(res,401,'Private development preview',{'WWW-Authenticate':'Basic realm="ContentForge Staging", charset="UTF-8"','Connection':'close'});return;
  }
  if(!['GET','HEAD','POST','PUT','PATCH','DELETE','OPTIONS'].includes(method)){respond(res,405,'Method not allowed');return;}
  const excluded=new Set(connectionTokens(req.headers.connection));
  const headers=Object.fromEntries(Object.entries(req.headers).filter(([name])=>allowedHeaders.has(name)&&!excluded.has(name)));
  // Rebuild forwarding metadata, never pass the gate credential or arbitrary internal Next headers.
  Object.assign(headers,{host:canonical.host,'x-forwarded-host':canonical.host,'x-forwarded-proto':'https','x-forwarded-port':canonical.port||'443'});
  const upstream=upstreamRequest({hostname:'127.0.0.1',port:upstreamPort,path:target,method,headers,timeout:30000},incoming=>{
   const blocked=new Set([...hopHeaders,...connectionTokens(incoming.headers.connection)]);
   const out=Object.fromEntries(Object.entries(incoming.headers).filter(([name])=>!blocked.has(name)));
   out['cache-control']='no-store';out['x-robots-tag']='noindex, nofollow, noarchive';
   res.writeHead(incoming.statusCode??502,out);incoming.pipe(res);
   incoming.on('error',()=>res.destroy());
  });
  upstream.on('timeout',()=>upstream.destroy());
  upstream.on('error',()=>{if(!res.headersSent)respond(res,502,'Studio unavailable');else res.destroy();});
  req.on('error',()=>upstream.destroy());res.on('close',()=>{if(!res.writableEnded)upstream.destroy();});
  req.pipe(upstream);
 });
 server.on('upgrade',(_req,socket)=>socket.destroy());server.on('connect',(_req,socket)=>socket.destroy());
 return server;
}
