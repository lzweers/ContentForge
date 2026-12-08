import {mkdir,writeFile} from 'node:fs/promises';
import {renderDocument,buildWebsite,zipFiles} from '../packages/renderer/src/index.ts';
import {themedNorthline as northline} from './northline.ts';
const out=new URL('./generated/',import.meta.url);await mkdir(out,{recursive:true});
const r=renderDocument(northline);
await Promise.all([['index.html',r.html],['styles.css',r.css],['northline.html',r.standalone],['document.json',JSON.stringify(northline,null,2)]].map(([n,s])=>writeFile(new URL(n,out),s)));
console.log('Export: examples/generated/index.html + styles.css; standalone northline.html');

const {createTemplate}=await import('./templates.ts');
const vertex=buildWebsite(createTemplate());
await writeFile(new URL('vertex-website.zip',out),zipFiles(vertex.files));
console.log('ZIP example: examples/generated/vertex-website.zip');
