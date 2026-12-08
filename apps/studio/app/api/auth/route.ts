import { deployment } from '../../../server/deployment.ts';
import { AuthError, cookieHeader, readSessionCookie, validPassword } from '../../../server/auth.ts';
import { validName } from '../../../server/permissions.ts';
import { authStore, assertAuthOrigin } from '../../../server/auth-db.ts';
import { MediaError } from '../../../server/media-store.ts';
export const runtime='nodejs';
export const dynamic='force-dynamic';
function json(value:unknown,status=200,cookie?:string){return Response.json(value,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin',...(cookie?{'Set-Cookie':cookie}:{})}});}
async function handle(request:Request,fn:()=>Promise<Response>){try{assertAuthOrigin(request);return await fn();}catch(e){if(e instanceof AuthError||e instanceof MediaError)return json({error:e.message},e.status);console.error('auth API: unexpected failure');return json({error:'Datenbank nicht verfügbar. Docker Desktop und npm run db:up prüfen.'},503);}}
async function passwordOf(request:Request){
 if(!request.headers.get('content-type')?.toLowerCase().startsWith('application/json'))throw new AuthError('JSON erforderlich.',415);
 if(Number(request.headers.get('content-length'))>4096)throw new AuthError('Anfrage zu groß.',413);
 const reader=request.body?.getReader();if(!reader)throw new AuthError('Anfrage leer.',400);
 const chunks:Uint8Array[]=[];let size=0;
 try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>4096){await reader.cancel();throw new AuthError('Anfrage zu groß.',413);}chunks.push(value);}}finally{reader.releaseLock();}
 let input:unknown;try{input=JSON.parse(Buffer.concat(chunks).toString('utf8'));}catch{throw new AuthError('Ungültiges JSON.',400);}
 if(!input||typeof input!=='object'||!('password' in input)||!validPassword(input.password))throw new AuthError('Ungültige Anmeldung.',400);
 const username=('username' in input)?input.username:'owner';
 if(!validName(username))throw new AuthError('Ungültige Anmeldung.',400);
 return {password:input.password,username};
}
export function GET(request:Request){return handle(request,async()=>{const store=await authStore();const principal=await store.principal(readSessionCookie(request));return json({initialized:await store.initialized(),authenticated:!!principal,environment:deployment().mode,...(principal?{principal}:{})});});}
export function POST(request:Request){return handle(request,async()=>{const {password,username}=await passwordOf(request);const store=await authStore();const token=await store.loginAccount(username,password);await store.logout(readSessionCookie(request));const principal=await store.principal(token);if(!principal)throw new AuthError('Anmeldung fehlgeschlagen.',401);return json({authenticated:true,principal},200,cookieHeader(token));});}
export function DELETE(request:Request){return handle(request,async()=>{await (await authStore()).logout(readSessionCookie(request));return json({authenticated:false},200,cookieHeader(null));});}
