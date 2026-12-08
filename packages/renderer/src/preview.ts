import {smartPreview} from './smart-preview.ts';
/** Constant trusted bridge, never constructed from document/user code. Opaque-origin iframe. */
export const previewBridge = `(() => {
 const send = (type, data={}) => parent.postMessage({channel:'cf-preview-v1',type,...data}, '*');
 let cue=null, pointer=null, skipClick=false, selection=null;
 const removeButton=document.createElement('button');removeButton.type='button';removeButton.className='cf-editor-remove';removeButton.textContent='× Entfernen';removeButton.title='Element entfernen (Entf)';removeButton.setAttribute('aria-label','Ausgewähltes Element entfernen');removeButton.hidden=true;document.body.append(removeButton);
 function placeRemove(){if(activeEdit||context?.multiple||!selection||!selection.isConnected||pointer?.moving){removeButton.hidden=true;return;}const r=selection.getBoundingClientRect();if(r.bottom<=0||r.top>=innerHeight||r.right<=0||r.left>=innerWidth){removeButton.hidden=true;return;}removeButton.hidden=false;if(smartBar.contains(removeButton))return;const w=removeButton.offsetWidth,h=removeButton.offsetHeight;removeButton.style.left=Math.max(0,Math.min(innerWidth-w-2,r.right-w))+'px';removeButton.style.top=Math.max(0,Math.min(innerHeight-h-2,r.top-h>=0?r.top-h:r.top))+'px';}
 function requestRemove(){if(selection&&selection.isConnected)send('remove',{id:selection.dataset.cfNode});}
 removeButton.addEventListener('pointerdown',e=>e.stopPropagation());
 removeButton.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();requestRemove();});
 document.addEventListener('keydown',e=>{if(activeEdit||context?.multiple||e.key!=='Delete'||e.defaultPrevented||e.repeat||e.isComposing||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||pointer||!selection)return;if(e.target instanceof Element&&e.target.closest('input,textarea,select,[contenteditable],[role="textbox"],[role="combobox"],[role="spinbutton"]'))return;e.preventDefault();requestRemove();});
 addEventListener('resize',placeRemove);document.addEventListener('scroll',placeRemove,true);addEventListener('load',placeRemove);
 const node = e => e.target instanceof Element ? e.target.closest('[data-cf-node]') : null;
 const clear=()=>{if(cue)cue.removeAttribute('data-cf-drop');cue=null;document.body.removeAttribute('data-cf-root-drop');};
 const position=(e,t)=>{const r=t.getBoundingClientRect(),y=(e.clientY-r.top)/Math.max(1,r.height);return t.dataset.cfContainer==='true'&&y>.28&&y<.72?'inside':y<.5?'before':'after';};
 addEventListener('message',e=>{if(e.source!==parent||e.data?.channel!=='cf-studio-v1')return; if(e.data.type==='select'){document.querySelectorAll('[data-cf-selected]').forEach(x=>x.removeAttribute('data-cf-selected'));const id=e.data.id;selection=null;if(typeof id==='string'&&/^[a-z][a-z0-9-]{0,63}$/.test(id)){const candidate=document.getElementById('cf-'+id);if(candidate?.dataset.cfNode===id){selection=candidate;selection.setAttribute('data-cf-selected','');}}placeRemove();updateSmart(e.data);} if(e.data.type==='scroll'&&Number.isFinite(e.data.y))scrollTo(0,e.data.y);
 if(e.data.type==='catalog-clear'){clear();return;}
 if(e.data.type==='catalog-hover'||e.data.type==='catalog-drop'){
  clear();const m=e.data;if(!Number.isFinite(m.x)||!Number.isFinite(m.y)||m.x<0||m.y<0||m.x>=innerWidth||m.y>=innerHeight)return;
  const t=document.elementFromPoint(m.x,m.y)?.closest('[data-cf-node]');
  if(t&&(!Array.isArray(m.allowed)||!m.allowed.includes(t.dataset.cfNode))){if(m.type==='catalog-drop')send('catalog-target',{request:m.request,invalid:true});return;}
  const pos=t?position({clientY:m.y},t):'after';
  if(m.type==='catalog-hover'){if(t){cue=t;t.setAttribute('data-cf-drop',pos);}else document.body.setAttribute('data-cf-root-drop','');}
  else send('catalog-target',{request:m.request,target:t?t.dataset.cfNode:null,position:pos});
 }});
 document.addEventListener('click',e=>{e.preventDefault();if(activeEdit)return;if(skipClick){skipClick=false;return;}const t=node(e);if(t){if(selection!==t){selection=null;placeRemove();}send('select',{id:t.dataset.cfNode});}});
 // Native iframe drag can be unreliable across opaque origins. Move existing nodes with pointer events.
 document.addEventListener('dragstart',e=>e.preventDefault());
 document.addEventListener('pointerdown',e=>{if(activeEdit||e.button!==0||!e.isPrimary)return;const t=node(e);if(!t||(context&&!allowed(t.dataset.cfNode)))return;skipClick=false;pointer={id:t.dataset.cfNode,x:e.clientX,y:e.clientY,element:t,pid:e.pointerId,moving:false};});
 document.addEventListener('pointermove',e=>{if(!pointer||e.pointerId!==pointer.pid)return;if(!pointer.moving&&Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)<7)return;if(!pointer.moving){pointer.moving=true;placeRemove();placeSmart();pointer.element.setPointerCapture(e.pointerId);document.body.style.userSelect='none';}e.preventDefault();clear();const t=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-cf-node]');if(t&&(!context||allowed(t.dataset.cfNode))&&t.dataset.cfNode!==pointer.id&&!pointer.element.contains(t)){cue=t;t.setAttribute('data-cf-drop',position(e,t));}});
 function finish(e,cancel=false){if(!pointer||e.pointerId!==pointer.pid)return;const p=pointer;pointer=null;document.body.style.userSelect='';if(p.element.hasPointerCapture(e.pointerId))p.element.releasePointerCapture(e.pointerId);if(p.moving){skipClick=true;e.preventDefault();const t=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-cf-node]');if(!cancel&&t&&(!context||allowed(t.dataset.cfNode))&&t.dataset.cfNode!==p.id&&!p.element.contains(t))send('drop',{payload:'move:'+p.id,target:t.dataset.cfNode,position:position(e,t)});}clear();placeRemove();placeSmart();}
 document.addEventListener('pointerup',e=>finish(e));document.addEventListener('pointercancel',e=>finish(e,true));
 addEventListener('scroll',()=>send('scroll',{y:scrollY}),{passive:true});
 ${smartPreview}
 send('ready');
})();`;
