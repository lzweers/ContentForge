import {CloudError} from '../../../server/cloud-objects.ts';
import { AuthError } from '../../../server/auth.ts';
import { requireSession } from '../../../server/auth-db.ts';
import { workspaceMediaStore, MediaError, boundedJson } from '../../../server/media-store.ts';
export const runtime='nodejs';
export const dynamic='force-dynamic';
import {requirePermission,type Principal} from '../../../server/permissions.ts';
const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin'};
function json(value:unknown,status=200){return Response.json(value,{status,headers});}
async function handle(request:Request,fn:(p:Principal,store:ReturnType<typeof workspaceMediaStore>)=>Promise<Response>){try{const p=await requireSession(request);if(request.method!=='GET')requirePermission(p,'media');return await fn(p,workspaceMediaStore(p.workspace));}catch(e){if(e instanceof CloudError)return json({error:e.message},503);if(e instanceof AuthError||e instanceof MediaError)return json({error:e.message},e.status);console.error('media API: unexpected failure');return json({error:'Medien-Speicher nicht verfügbar.'},500);}}
function idOf(request:Request){return new URL(request.url).searchParams.get('id')??'';}
export function GET(request:Request){return handle(request,async(_principal,store)=>{const id=idOf(request);if(!id)return json({assets:await store.list(),storageMode:store.storageMode});const {meta,bytes}=await store.get(id);if(new URL(request.url).searchParams.get('format')==='data')return json({asset:meta,src:`data:${meta.mime};base64,${bytes.toString('base64')}`});return new Response(new Uint8Array(bytes),{headers:{...headers,'Content-Type':meta.mime,'Content-Security-Policy':"default-src 'none'; sandbox"}});});}
export function POST(request:Request){return handle(request,async(_principal,store)=>json({asset:await store.put(await boundedJson(request))},201));}
export function PATCH(request:Request){return handle(request,async(_principal,store)=>{if(new URL(request.url).searchParams.get('restore')==='1')return json({asset:await store.archive(idOf(request),false)});return json({asset:await store.edit(idOf(request),await boundedJson(request))});});}
export function DELETE(request:Request){return handle(request,async(_principal,store)=>{await store.archive(idOf(request));return json({ok:true});});}
