/** Trusted, optional enhancement. Links still open images without JavaScript. */
const slideshowBody = `
  document.querySelectorAll('[data-cf-gallery="slideshow"]').forEach(track => {
    const controls = document.createElement('div'); controls.className = 'cf-slide-controls';
    const en = document.documentElement.lang === 'en';
    for (const direction of [-1, 1]) {
      const button = document.createElement('button'); button.type = 'button';
      button.textContent = direction < 0 ? (en ? 'Previous' : 'Zurück') : (en ? 'Next' : 'Weiter');
      button.setAttribute('aria-controls', track.id);
      button.addEventListener('click', () => {
        const slides = Array.from(track.children);
        if (!slides.length) return;
        const left = track.getBoundingClientRect().left;
        const current = slides.reduce((best, item, i) => Math.abs(item.getBoundingClientRect().left-left) < Math.abs(slides[best].getBoundingClientRect().left-left) ? i : best, 0);
        const next = slides[Math.max(0, Math.min(slides.length-1, current+direction))];
        track.scrollBy({left:next.getBoundingClientRect().left-left, behavior: 'instant'});
      });
      controls.append(button);
    }
    track.after(controls);
  });
`;
const zoomBody = `
  if (!('HTMLDialogElement' in window) || !document.querySelector('a.cf-zoom')) return;
  const dialog = document.createElement('dialog');
  dialog.className = 'cf-lightbox';
  const close = document.createElement('button');
  close.type = 'button';
  close.textContent = document.documentElement.lang === 'en' ? 'Close' : 'Schließen';
  const image = document.createElement('img');
  dialog.setAttribute('aria-label', document.documentElement.lang === 'en' ? 'Image preview' : 'Bildvorschau');
  dialog.append(close, image);
  document.body.append(dialog);
  let previous;
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => { image.removeAttribute('src'); previous?.focus(); });
  document.querySelectorAll('a.cf-zoom').forEach(link => link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || typeof dialog.showModal !== 'function') return;
    event.preventDefault();
    previous = link;
    image.src = link.querySelector('img')?.src || link.href;
    image.alt = link.querySelector('img')?.alt || '';
    dialog.showModal();
    close.focus();
  }));
`;

export function galleryScript(slideshow:boolean,zoom:boolean):string {
 return slideshow||zoom?'(() => {'+(slideshow?slideshowBody:'')+(zoom?zoomBody:'')+'})();':'';
}
