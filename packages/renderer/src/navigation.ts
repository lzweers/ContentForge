/** Opt-in visitor enhancements. Without JS, all links remain accessible. */
export const navigationCss = `
[data-cf-sticky="true"] { position:sticky; top:0; z-index:10; }
.cf-nav-toggle { display:none; font:inherit; color:inherit; background:transparent; border:1px solid currentColor; border-radius:4px; padding:.5rem .85rem; cursor:pointer; }
.cf-nav-toggle:focus-visible, .cf-disclosure > summary:focus-visible { outline:2px solid currentColor; outline-offset:3px; }
.cf-disclosure { padding:0; border:0; width:100%; }
.cf-disclosure > summary { padding:.5rem; }
.cf-disclosure-body { display:flex; flex-direction:column; gap: .5rem; padding:.5rem; }
@media (max-width:768px) {
 [data-cf-nav="hamburger"][data-cf-nav-ready] { display:flex; flex-direction:column; align-items:stretch; gap:.75rem; }
 [data-cf-nav-ready] > .cf-nav-toggle { display:block; align-self:flex-end; }
 [data-cf-nav-ready][data-cf-nav-open="false"] > :not(.cf-nav-toggle) { display:none !important; }
 [data-cf-nav-ready] > div { display:flex; flex-direction:column; align-items:stretch; }
}
`;
export const navigationScript = `(() => {
 const mobile = matchMedia('(max-width: 768px)');
 const en = document.documentElement.lang === 'en';
 document.querySelectorAll('nav[data-cf-nav="hamburger"]').forEach(nav => {
   const button = document.createElement('button');
   button.type = 'button'; button.className = 'cf-nav-toggle';
   button.textContent = en ? '☰ Menu' : '☰ Menü';
   const ids = Array.from(nav.children).map(child => child.id).filter(Boolean);
   if (ids.length) button.setAttribute('aria-controls', ids.join(' '));
   function setOpen(open) {
     nav.dataset.cfNavOpen = String(open);
     button.setAttribute('aria-expanded', String(open));
   }
   function close(restoreFocus) {
     if (restoreFocus || (nav.contains(document.activeElement) && document.activeElement !== button)) button.focus();
     setOpen(false);
   }
   nav.prepend(button); nav.dataset.cfNavReady = '';
   setOpen(!mobile.matches);
   button.addEventListener('click', () => setOpen(nav.dataset.cfNavOpen !== 'true'));
   nav.addEventListener('keydown', event => { if (mobile.matches && event.key === 'Escape' && nav.dataset.cfNavOpen === 'true') { event.preventDefault(); close(true); } });
   nav.addEventListener('click', event => { if (mobile.matches && event.target instanceof Element && event.target.closest('a')) close(false); });
   mobile.addEventListener('change', () => {
     if (mobile.matches) close(false);
     else { setOpen(true); if (document.activeElement === button) nav.querySelector('a, summary')?.focus(); }
   });
 });
})();`;
