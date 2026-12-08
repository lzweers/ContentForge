import type {Collection,Entry,Field} from './content-model.ts';

/** Relations are optional, single-valued, project-local references. Never expand recursively. */
export function validateRelations(collections:Collection[]):void {
 const byId=new Map(collections.map(c=>[c.id,c]));
 for(const c of collections)for(const f of c.fields){
  if(f.type!=='relation')continue;
  const target=byId.get(f.targetCollectionId??'');
  if(!target||target.id===c.id||!target.fields.some(x=>x.key===f.targetLabelField&&x.type==='text'))throw new Error(`Beziehung ${c.name} / ${f.label}: andere Collection und Kurztextfeld erforderlich.`);
  const ids=new Set(target.entries.map(e=>e.id));
  for(const entry of c.entries){const value=entry.values[f.key];if(value!==''&&(typeof value!=='string'||!ids.has(value)))throw new Error(`Beziehung ${c.name} / ${f.label}: verknüpfter Datensatz fehlt. Bitte zuerst die Referenz entfernen.`);}
 }
}
function publishedTarget(field:Field,entry:Entry,collections:Collection[]){
 return collections.find(c=>c.id===field.targetCollectionId)?.entries.find(e=>e.id===entry.values[field.key]&&e.published);
}
/** Derived display values for rendering, filtering and sorting; source IDs remain unchanged. */
export function resolveRelationLabels(c:Collection,entry:Entry,collections:Collection[]):Entry {
 const relations=c.fields.filter(f=>f.type==='relation');if(!relations.length)return entry;
 const values={...entry.values};for(const field of relations){const target=publishedTarget(field,entry,collections);values[field.key]=String(target?.values[field.targetLabelField??'']??'');}return {...entry,values};
}
/** Public API keeps stable IDs but never returns IDs of unpublished target records. */
export function publicRelationValues(c:Collection,entry:Entry,collections:Collection[]):Entry {
 const relations=c.fields.filter(f=>f.type==='relation');if(!relations.length)return entry;
 const values={...entry.values};for(const field of relations){if(!publishedTarget(field,entry,collections))values[field.key]='';}return {...entry,values};
}

/** Explicit removal of relation fields; callers must also validate the entire project/bindings. */
export function removeRelationField(c:Collection,key:string):Collection {
 if(!c.fields.some(f=>f.key===key&&f.type==='relation'))throw new Error('Nur Beziehungsfelder können hier entfernt werden.');
 if(c.fields.length===1)throw new Error('Eine Collection benötigt mindestens ein Feld.');
 return {...c,fields:c.fields.filter(f=>f.key!==key),entries:c.entries.map(e=>{const values={...e.values};delete values[key];return {...e,values};})};
}
