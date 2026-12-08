/** Editor overlay only; authored markup and visitor/export output never contain these controls. */
export const smartPreview = `
 let context=null, activeEdit=null, sizing=null;
 const smartBar=document.createElement('div');smartBar.className='cf-smart-bar';smartBar.hidden=true;smartBar.setAttribute('role','toolbar');smartBar.setAttribute('aria-label','Direkte Elementaktionen');document.body.append(smartBar);
 const zones=document.createElement('div');zones.className='cf-smart-zones';document.body.append(zones);
 const handle=document.createElement('button');handle.type='button';handle.className='cf-smart-resize';handle.hidden=true;handle.tabIndex=-1;handle.title='Breite ziehen';handle.setAttribute('aria-label','Breite ziehen – alternativ den Breitenregler verwenden');document.body.append(handle);
 const stop=e=>e.stopPropagation();
 for(const el of [smartBar,zones,handle])for(const event of ['pointerdown','pointermove','pointerup','click','dblclick','keydown','dragstart'])el.addEventListener(event,stop);
 function smartButton(label,fn){const b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',fn);return b;}
 function allowed(id){return context&&Object.hasOwn(context.entries,id)?context.entries[id]:null;}
 function element(id){const el=document.getElementById('cf-'+id);return el?.dataset.cfNode===id?el:null;}
 function restoreSize(){if(sizing){sizing.el.style.width=sizing.original;sizing=null;}}
 function closeEdit(){if(!activeEdit)return;const id=activeEdit.id;activeEdit.panel.remove();activeEdit=null;send('smart-edit-close',{id});placeRemove();placeSmart();}
 function openEdit(el){const id=el?.dataset.cfNode,entry=allowed(id);if(!entry||typeof entry.text!=='string'||activeEdit)return;restoreSize();
  send('select',{id});const panel=document.createElement('div');panel.className='cf-smart-text';const label=document.createElement('label');label.textContent='Text bearbeiten';const input=document.createElement('textarea');input.maxLength=10000;input.value=entry.text;input.setAttribute('aria-label','Text direkt bearbeiten');label.append(input);panel.append(label);
  const actions=document.createElement('div');actions.className='cf-smart-text-actions';const apply=()=>{const text=input.value;closeEdit();send('smart-text',{id,before:entry.text,text});};actions.append(smartButton('Übernehmen',apply),smartButton('Abbrechen',closeEdit));panel.append(actions);
  for(const name of ['pointerdown','pointermove','pointerup','click','dblclick','dragstart'])panel.addEventListener(name,stop);
  panel.addEventListener('keydown',e=>{e.stopPropagation();if(e.isComposing)return;if(e.key==='Escape'){e.preventDefault();closeEdit();}else if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();apply();}});
  document.body.append(panel);activeEdit={panel,input,el,id};send('smart-edit-open',{id});placeRemove();placeSmart();input.focus();input.select();
 }
 function placeSmart(){
  if(activeEdit){const r=activeEdit.el.getBoundingClientRect(),p=activeEdit.panel;p.style.width=Math.max(160,Math.min(innerWidth-16,Math.max(r.width,280)))+'px';p.style.left=Math.max(8,Math.min(innerWidth-p.offsetWidth-8,r.left))+'px';p.style.top=Math.max(8,Math.min(innerHeight-p.offsetHeight-8,r.top))+'px';}
  if(!context||context.multiple||!selection||!allowed(selection.dataset.cfNode)||activeEdit||pointer?.moving){smartBar.hidden=true;}else{const r=selection.getBoundingClientRect();smartBar.hidden=r.bottom<=0||r.top>=innerHeight||r.right<=0||r.left>=innerWidth;if(!smartBar.hidden){smartBar.style.left=Math.max(2,Math.min(innerWidth-smartBar.offsetWidth-2,r.left))+'px';smartBar.style.top=Math.max(2,Math.min(innerHeight-smartBar.offsetHeight-2,(r.top>=smartBar.offsetHeight+6?r.top-smartBar.offsetHeight-4:r.bottom+4)))+'px';}}
  const selectedEntry=allowed(selection?.dataset.cfNode);const selectedRect=selection?.getBoundingClientRect();const parentDisplay=selection?.parentElement?getComputedStyle(selection.parentElement).display:'';handle.hidden=smartBar.hidden||!selectedEntry||!Object.hasOwn(selectedEntry,'width')||parentDisplay.includes('grid')||!selectedRect||selectedRect.right<4||selectedRect.right>innerWidth+4||selectedRect.height<20;if(!handle.hidden){handle.style.left=Math.max(2,Math.min(innerWidth-16,selectedRect.right-8))+'px';handle.style.top=Math.max(2,Math.min(innerHeight-24,selectedRect.top+selectedRect.height/2-12))+'px';}
  for(const button of zones.children){const id=button.dataset.before;const target=id?element(id):element(context?.roots.at(-1));if(!target&&context?.roots.length){button.hidden=true;continue;}const r=target?.getBoundingClientRect();const y=r?(id?r.top:r.bottom):22;button.hidden=!!activeEdit||!!pointer?.moving||y<0||y>innerHeight;button.style.top=Math.max(2,Math.min(innerHeight-24,y-12))+'px';}
 }
 let drag=null;
 handle.addEventListener('pointerdown',e=>{if(e.button!==0||!selection||!context)return;const id=selection.dataset.cfNode,entry=allowed(id);if(!entry||!Object.hasOwn(entry,'width'))return;e.preventDefault();const p=selection.parentElement,css=p?getComputedStyle(p):null;const available=Math.max(1,p?p.clientWidth-parseFloat(css.paddingLeft)-parseFloat(css.paddingRight):innerWidth);drag={id,entry,layer:context.layer,x:e.clientX,initial:selection.getBoundingClientRect().width,available,el:selection,pid:e.pointerId,width:null};handle.setPointerCapture(e.pointerId);sizing={el:selection,original:selection.style.width};});
 handle.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.pid)return;const width=Math.max(1,Math.min(100,Math.round((drag.initial+e.clientX-drag.x)/drag.available*100)));drag.width=width;drag.el.style.width=width+'%';placeSmart();});
 function finishDrag(e,cancel){if(!drag||e.pointerId!==drag.pid)return;const d=drag;drag=null;restoreSize();if(handle.hasPointerCapture(e.pointerId))handle.releasePointerCapture(e.pointerId);placeSmart();if(!cancel&&d.width!==null)send('smart-width',{id:d.id,layer:d.layer,before:d.entry.width,width:d.width});}
 handle.addEventListener('pointerup',e=>finishDrag(e,false));handle.addEventListener('pointercancel',e=>finishDrag(e,true));handle.addEventListener('lostpointercapture',e=>finishDrag(e,true));
 function buildSmart(){if(drag){const pid=drag.pid;drag=null;if(handle.hasPointerCapture(pid))handle.releasePointerCapture(pid);}restoreSize();document.body.append(removeButton);smartBar.replaceChildren();zones.replaceChildren();if(!context)return;
  for(const before of [...context.roots,null]){const btn=smartButton('+',()=>send('smart-insert',{before}));btn.dataset.before=before??'';btn.title='Abschnitt hier einfügen';btn.setAttribute('aria-label',before?'Abschnitt vor '+(allowed(before)?.name||'Element')+' einfügen':'Abschnitt am Seitenende einfügen');zones.append(btn);}
  const id=selection?.dataset.cfNode,entry=allowed(id);if(!entry||context.multiple)return;
  if(typeof entry.text==='string')smartBar.append(smartButton('Text',()=>openEdit(selection)));
  if(entry.image)smartBar.append(smartButton('Bild wechseln',()=>send('smart-image',{id})));
  smartBar.append(smartButton('Duplizieren',()=>send('smart-duplicate',{id})),smartButton('↑',()=>send('smart-shift',{id,delta:-1})),smartButton('↓',()=>send('smart-shift',{id,delta:1})));
  smartBar.children[smartBar.children.length-2].setAttribute('aria-label','Element nach oben verschieben');smartBar.lastElementChild.setAttribute('aria-label','Element nach unten verschieben');
  if(Object.hasOwn(entry,'width')){const el=selection;const range=document.createElement('input');range.type='range';range.min='1';range.max='100';const parentWidth=el.parentElement?.clientWidth||innerWidth;range.value=String(entry.width??Math.max(1,Math.min(100,Math.round(el.getBoundingClientRect().width/parentWidth*100))));range.setAttribute('aria-label','Elementbreite in Prozent');const label=document.createElement('label');label.className='cf-smart-width';const output=document.createElement('span');output.textContent=(context.layer==='styles'?'Basis':context.layer==='tablet'?'Tablet':'Mobil')+' '+range.value+'%';label.append(output,range);smartBar.append(label);
   range.addEventListener('input',()=>{if(!sizing)sizing={el,original:el.style.width};el.style.width=range.value+'%';output.textContent=(context.layer==='styles'?'Basis':context.layer==='tablet'?'Tablet':'Mobil')+' '+range.value+'%';placeSmart();});
   range.addEventListener('change',()=>{const width=Number(range.value);restoreSize();send('smart-width',{id,layer:context.layer,before:entry.width,width});});range.addEventListener('pointercancel',restoreSize);}
  smartBar.append(removeButton);
 }
 function updateSmart(m){const previous=context;context=m.context??null;const id=m.id;if(activeEdit&&(id!==activeEdit.id||allowed(id)?.text!==previous?.entries[id]?.text||context?.multiple))closeEdit();buildSmart();placeRemove();placeSmart();}
 document.addEventListener('keydown',e=>{if(activeEdit||!context||e.defaultPrevented||e.isComposing||e.repeat||e.altKey||!(e.ctrlKey||e.metaKey)||e.target instanceof Element&&e.target.closest('input,textarea,select,[contenteditable]'))return;const key=e.key.toLowerCase();if(key==='z'||key==='y'&&!e.shiftKey){e.preventDefault();send(key==='y'||e.shiftKey?'smart-redo':'smart-undo');}});
 document.addEventListener('dblclick',e=>{const el=node(e);if(!el||typeof allowed(el.dataset.cfNode)?.text!=='string')return;e.preventDefault();openEdit(el);});
 addEventListener('resize',placeSmart);document.addEventListener('scroll',placeSmart,true);addEventListener('load',placeSmart);
`;
export const smartPreviewCss=`
.cf-smart-bar,.cf-smart-text {position:fixed;z-index:2147483646;background:#101b25;color:#e8f0f7;border:1px solid #65b8f5;border-radius:6px;box-shadow:0 5px 18px #0005;font:12px/1.35 system-ui,sans-serif;box-sizing:border-box;max-width:calc(100vw - 4px);}
.cf-smart-bar {display:flex;flex-wrap:wrap;align-items:center;gap:3px;padding:4px;}
.cf-smart-bar[hidden],.cf-smart-zones button[hidden] {display:none!important;}
.cf-smart-bar button,.cf-smart-text button,.cf-smart-zones button {font:600 12px/1.35 system-ui,sans-serif;background:#152330;color:#e8f0f7;border:1px solid #40566a;border-radius:4px;padding:5px 7px;cursor:pointer;}
.cf-smart-bar .cf-editor-remove{position:static;color:#ff9a90;border-color:#40566a;z-index:auto}
.cf-smart-bar button:hover,.cf-smart-text button:hover,.cf-smart-zones button:hover {background:#17364f;border-color:#65b8f5;}
.cf-smart-bar button:focus-visible,.cf-smart-text button:focus-visible,.cf-smart-zones button:focus-visible {outline:2px solid #65b8f5;outline-offset:1px;}
.cf-smart-width {display:flex;align-items:center;gap:4px;padding:0 3px;white-space:nowrap;}.cf-smart-width input {width:72px;accent-color:#65b8f5;}
.cf-smart-zones button {position:fixed;left:50%;transform:translateX(-50%);z-index:2147483645;width:24px;height:24px;border-radius:50%;padding:0;background:#17364f;border-color:#65b8f5;color:#65b8f5;}
.cf-smart-resize{position:fixed;z-index:2147483646;width:16px;height:24px;padding:0;border:2px solid #65b8f5;border-radius:4px;background:#101b25;cursor:ew-resize;touch-action:none}.cf-smart-resize[hidden]{display:none!important}.cf-smart-resize::after{content:'↔';color:#65b8f5;font:12px system-ui}
.cf-smart-text {padding:8px;z-index:2147483647;}.cf-smart-text label {display:grid;gap:5px;}.cf-smart-text textarea {resize:vertical;min-height:60px;height:90px;max-height:40vh;width:100%;padding:7px;background:#152330;border:1px solid #65b8f5;border-radius:4px;color:#e8f0f7;font:14px/1.4 system-ui,sans-serif;user-select:text;}.cf-smart-text-actions {display:flex;gap:6px;margin-top:6px;justify-content:flex-end;}
`;
