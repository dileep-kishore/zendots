Reveal.initialize({
  width: 1600, height: 900, margin: 0, center: false, hash: true,
  transition: 'slide', backgroundTransition: 'fade', transitionSpeed: 'default',
  slideNumber: 'c/t', controls: true, progress: true,
  autoAnimateDuration: 1.1, autoAnimateEasing: 'cubic-bezier(.2,.8,.2,1)',
  plugins: window.RevealNotes ? [RevealNotes] : []
});

// An arrow's head (marker-end) is attached only once its line has finished drawing.
// Put data-marker="<marker id>" on the path instead of marker-end.
// Full motion by default. With <html data-motion="respect-system">, viewers whose system asks
// for less motion get the whole line and its head at once.
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
let DRAW_MS = 0;
function setDrawMs() {
  const honor = document.documentElement.dataset.motion === 'respect-system';
  DRAW_MS = honor && reduceMotion.matches ? 0 : 1100;
  document.documentElement.style.setProperty('--draw-ms', DRAW_MS + 'ms');
}
setDrawMs();
reduceMotion.addEventListener('change', setDrawMs);

function markerTargets(f) {
  return [...(f.matches('[data-marker]') ? [f] : []), ...f.querySelectorAll('[data-marker]')];
}
function setMarker(el, on) {
  clearTimeout(el._t); el._t = null;
  if (on) el.setAttribute('marker-end', 'url(#' + el.dataset.marker + ')');
  else el.removeAttribute('marker-end');
}
function syncMarkers() {
  document.querySelectorAll('.reveal [data-marker]').forEach(el => {
    const frag = el.closest('.fragment');
    setMarker(el, !frag || frag.classList.contains('visible'));
  });
}
function measureDraws() {
  document.querySelectorAll('.reveal .fragment.draw :is(path, line, polyline)').forEach(el => {
    if (el.closest('marker') || el.style.getPropertyValue('--len')) return;
    try {
      const L = el.getTotalLength();
      if (!(L > 0)) return;
      el.style.transition = 'none';  // otherwise the offset animates from the old value and the line flashes
      el.style.setProperty('--len', Math.ceil(L) + 1);
      el.getBoundingClientRect();
      el.style.transition = '';
    } catch (_) {}
  });
}
Reveal.on('fragmentshown', e => e.fragments.forEach(f => {
  const delay = f.classList.contains('draw') ? DRAW_MS : 0;
  markerTargets(f).forEach(el => { clearTimeout(el._t); el._t = setTimeout(() => setMarker(el, true), delay); });
}));
Reveal.on('fragmenthidden', e => e.fragments.forEach(f => markerTargets(f).forEach(el => setMarker(el, false))));
Reveal.on('ready', () => { measureDraws(); syncMarkers(); });
Reveal.on('slidechanged', () => { measureDraws(); syncMarkers(); });

// Reveal centres the slide, so a window taller than 16:9 left an empty band above the title.
function pinTop() {
  if (Reveal.isPrintView()) return;
  // Reveal centres with translate(-50%,-50%) when it scales by transform; at scale 1 or with zoom it uses margin:auto instead.
  const byTransform = /translate/.test(Reveal.getSlidesElement().style.transform);
  document.documentElement.style.setProperty('--slides-top', byTransform ? (Reveal.getConfig().height * Reveal.getScale() / 2) + 'px' : '0px');
  document.documentElement.classList.add('pin-top');
}
Reveal.on('ready', pinTop);
Reveal.on('resize', pinTop);
addEventListener('resize', () => requestAnimationFrame(pinTop));

// Footer logos live outside the slide, at the window's bottom edge like the slide counter. A theme draws them
// on .deck-logos; --slide-side is the empty margin beside a slide in a window wider than 16:9.
const deckLogos = document.createElement('div');
deckLogos.className = 'deck-logos'; deckLogos.setAttribute('aria-hidden', 'true');
Reveal.getRevealElement().appendChild(deckLogos);
function placeFooter() {
  const s = Reveal.getScale(), side = Math.max(0, (Reveal.getRevealElement().clientWidth - Reveal.getConfig().width * s) / 2);
  document.documentElement.style.setProperty('--deck-scale', s);
  document.documentElement.style.setProperty('--slide-side', side + 'px');
  Reveal.getRevealElement().classList.toggle('on-title', !!Reveal.getCurrentSlide()?.classList.contains('title-slide'));
}
Reveal.on('ready', placeFooter);
Reveal.on('resize', placeFooter);
Reveal.on('slidechanged', placeFooter);
