/** Progressive enhancement: content remains available without scripts. */
export const interactionCss = `
[data-cf-interaction="tabs"] { display:block; }
.cf-tab-list { display:flex; flex-wrap:wrap; gap:.5rem; margin-bottom:1rem; }
.cf-tab-list button, .cf-modal-open, .cf-modal-close { font:inherit; color:var(--cf-text); background:var(--cf-surface); border:1px solid currentColor; border-radius:var(--cf-radius,4px); padding:.55rem .85rem; cursor:pointer; }
.cf-tab-list button[aria-selected="true"] { background:var(--cf-primary); color:var(--cf-onPrimary,#fff); }
.cf-tab-panel[hidden] { display:none !important; }
.cf-tab-panel { min-width:0; }
.cf-tabs-ready > .cf-tab-panel > .cf-interaction-label { display:none; }
.cf-interaction-label { font-weight:600; padding:.45rem 0; }
.cf-modal-fallback { padding:0; }
.cf-modal-fallback > summary { padding:.5rem; }
.cf-modal-content { display:flex; flex-direction:column; gap:1rem; }
.cf-modal-dialog { color:var(--cf-text); background:var(--cf-surface); border:1px solid currentColor; border-radius:var(--cf-radius,6px); width:min(90vw,640px); max-height:85vh; overflow:auto; padding:1.25rem; }
.cf-modal-dialog::backdrop { background:#0009; }
.cf-modal-close { display:block; margin:0 0 1rem auto; }
.cf-tab-list button:focus-visible, .cf-modal-open:focus-visible, .cf-modal-close:focus-visible { outline:2px solid var(--cf-accent); outline-offset:3px; }
`;
const interactionPrelude = `(() => {
 const en = document.documentElement.lang === 'en';
 let nextId = 0;
 function uid(){let id;do{id='cf-ui-interaction-'+(++nextId);}while(document.getElementById(id));return id;}
`;
const tabsScript = ` document.querySelectorAll('[data-cf-interaction="tabs"]').forEach(root => {
   const panels=Array.from(root.children).filter(el=>el.classList.contains('cf-tab-panel'));
   if(!panels.length)return;
   const list=document.createElement('div');list.className='cf-tab-list';list.setAttribute('role','tablist');list.setAttribute('aria-label',root.dataset.cfLabel || (en?'Tabs':'Registerkarten'));
   const tabs=panels.map(panel=>{
     const tab=document.createElement('button');tab.type='button';tab.id=uid();panel.id=uid();tab.setAttribute('role','tab');tab.setAttribute('aria-controls',panel.id);tab.textContent=panel.dataset.cfTabLabel;
     panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby',tab.id);list.append(tab);return tab;
   });
   function activate(index,focus){tabs.forEach((tab,i)=>{const selected=i===index;tab.setAttribute('aria-selected',String(selected));tab.tabIndex=selected?0:-1;panels[i].hidden=!selected;panels[i].tabIndex=selected?0:-1;});if(focus)tabs[index].focus();}
   tabs.forEach((tab,i)=>{tab.addEventListener('click',()=>activate(i,false));tab.addEventListener('keydown',event=>{let index;if(event.key==='ArrowRight')index=(i+1)%tabs.length;else if(event.key==='ArrowLeft')index=(i+tabs.length-1)%tabs.length;else if(event.key==='Home')index=0;else if(event.key==='End')index=tabs.length-1;else return;event.preventDefault();activate(index,true);});});
   root.prepend(list);root.classList.add('cf-tabs-ready');activate(0,false);
 });
`;
const dialogScript = ` if(typeof HTMLDialogElement==='undefined'||typeof HTMLDialogElement.prototype.showModal!=='function')return;
 document.querySelectorAll('[data-cf-interaction="dialog"]').forEach(root=>{
   const fallback=root.querySelector(':scope > details');const content=fallback?.querySelector(':scope > .cf-modal-content');const summary=fallback?.querySelector(':scope > summary');if(!fallback||!content||!summary)return;
   const open=document.createElement('button');open.type='button';open.className='cf-modal-open';open.textContent=summary.textContent;open.setAttribute('aria-haspopup','dialog');
   const dialog=document.createElement('dialog');dialog.id=uid();dialog.className='cf-modal-dialog';dialog.setAttribute('aria-label',summary.textContent);open.setAttribute('aria-controls',dialog.id);
   const close=document.createElement('button');close.type='button';close.className='cf-modal-close';close.textContent=en?'Close':'Schließen';
   dialog.append(close,content);root.replaceChild(open,fallback);root.append(dialog);
   open.addEventListener('click',()=>{if(!dialog.open){dialog.showModal();close.focus();}});close.addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>open.focus());
 });
`;
export function interactionScript(tabs:boolean,dialog:boolean):string {
 return tabs||dialog?interactionPrelude+(tabs?tabsScript:'')+(dialog?dialogScript:'')+'})();':'';
}
