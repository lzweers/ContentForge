/** Browser UI preferences only. Never part of project data or permissions. */
export const workspaceKey='contentforge:workspace:v1';
export const defaultWorkspace={left:true,right:true,catalog:true,hierarchy:true,leftWidth:260,rightWidth:280,advanced:false};
export type WorkspacePreferences=typeof defaultWorkspace;
export type PanelSide='left'|'right';
export const panelLimits={left:[200,380],right:[220,420]} as const;
export function panelWidth(side:PanelSide,value:number){const [min,max]=panelLimits[side];return Number.isFinite(value)?Math.min(max,Math.max(min,Math.round(value))):defaultWorkspace[side==='left'?'leftWidth':'rightWidth'];}
export function readWorkspace(raw:string|null):WorkspacePreferences{
 const result={...defaultWorkspace};try{const data:unknown=JSON.parse(raw??'null');if(!data||typeof data!=='object'||Array.isArray(data))return result;const value=data as Record<string,unknown>;
 for(const key of ['left','right','catalog','hierarchy','advanced'] as const)if(typeof value[key]==='boolean')result[key]=value[key];
 for(const side of ['left','right'] as const){const key=side==='left'?'leftWidth':'rightWidth';if(typeof value[key]==='number')result[key]=panelWidth(side,value[key]);}
 }catch{/* malformed or unavailable storage falls back to defaults */}return result;
}
