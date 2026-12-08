import { AuthError } from './auth.ts';
import type { Project } from './project-model.ts';
export const roles = ['owner','developer','editor','publisher'] as const;
export type Role = typeof roles[number];
export type Principal = { username:string; workspace:string; role:Role };
export const localOwner:Principal={username:'owner',workspace:'personal',role:'owner'};
export const validName=(v:unknown):v is string=>typeof v==='string'&&/^[a-z][a-z0-9-]{0,31}$/.test(v);
export const validRole=(v:unknown):v is Role=>typeof v==='string'&&roles.includes(v as Role);
export function principalOf(row:Record<string,unknown>):Principal{
 if(!validName(row.username)||!validName(row.workspace)||!validRole(row.role)||row.username==='owner')throw new AuthError('Ungültiges Konto.',401);
 return {username:row.username,workspace:row.workspace,role:row.role};
}
export function requirePermission(p:Principal,action:'create'|'save'|'delete'|'sections'|'media'|'entries'){
 if(p.role==='owner'||p.role==='developer'&&['create','save','sections','media','entries'].includes(action)||p.role==='editor'&&action==='entries')return;
 throw new AuthError('Keine Berechtigung für diese Aktion.',403);
}
// Content-only changes must preserve all non-entry fields and the expected revision.
// Compare canonical validated projects, not arbitrary client input.
export function assertEntriesOnly(current:Project,next:Project){
 if(current.id!==next.id||current.revision!==next.revision)throw new AuthError('Projektversion geändert. Bitte neu laden.',409);
 const strip=(p:Project)=>({...p,pages:p.pages.map(page=>page.collections===undefined?page:{...page,collections:page.collections.map(c=>({...c,entries:[]}))})});
 // JSON object keys may have different ordering after the PostgreSQL JSONB roundtrip.
 function canonical(v:unknown):unknown{if(Array.isArray(v))return v.map(canonical);if(v&&typeof v==='object')return Object.fromEntries(Object.entries(v).sort(([a],[b])=>a.localeCompare(b)).map(([k,x])=>[k,canonical(x)]));return v;}
 if(JSON.stringify(canonical(strip(current)))!==JSON.stringify(canonical(strip(next))))throw new AuthError('Redakteure dürfen nur Datensätze bearbeiten.',403);
}
