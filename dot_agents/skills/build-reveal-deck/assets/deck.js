Reveal.initialize({
  width: 1600, height: 900, margin: 0, center: false, hash: true,
  transition: 'slide', backgroundTransition: 'fade', transitionSpeed: 'default',
  slideNumber: 'c/t', controls: true, progress: true, overview: false,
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

// Slide grid: every slide in its final state, in a square grid. Opened from the slide counter, O or Esc.
// Reveal's own overview lays the live slides out in one row, mid-animation, so it is switched off.
const grid = { host: null, el: null, items: [], peek: null, peekTimer: 0 };
function cloneFinal(section, key) {
  const c = section.cloneNode(true);
  c.querySelectorAll('aside.notes').forEach(n => n.remove());
  c.classList.remove('past', 'future'); c.classList.add('present');
  ['id', 'hidden', 'aria-hidden', 'inert', 'style'].forEach(a => c.removeAttribute(a));
  c.querySelectorAll('.fragment').forEach(f => f.classList.remove('fragment', 'visible', 'current-fragment'));
  c.querySelectorAll('.enter').forEach(e => e.classList.remove('enter'));
  c.querySelectorAll('[data-marker]').forEach(e => { e.setAttribute('marker-end', 'url(#' + e.dataset.marker + ')'); e.removeAttribute('data-marker'); });
  // Copies get their own ids, so their arrowheads do not point at markers in a hidden slide.
  const ids = new Map();
  c.querySelectorAll('[id]').forEach(e => { ids.set(e.id, e.id + '-g' + key); e.id += '-g' + key; });
  if (ids.size) c.querySelectorAll('*').forEach(e => [...e.attributes].forEach(a => {
    if (!a.value.includes('#')) return;
    const v = a.value.replace(/#([\w-]+)/g, (m, id) => ids.has(id) ? '#' + ids.get(id) : m);
    if (v !== a.value) e.setAttribute(a.name, v);
  }));
  return c;
}
function gridFrame() {
  const f = document.createElement('div'); f.className = 'slides grid-frame';
  f.style.width = Reveal.getConfig().width + 'px'; f.style.height = Reveal.getConfig().height + 'px';
  return f;
}
function buildGrid() {
  grid.el = document.createElement('div');
  grid.el.className = 'slide-grid';
  grid.el.setAttribute('role', 'dialog'); grid.el.setAttribute('aria-label', 'All slides');
  grid.items = Reveal.getSlides().map((s, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'grid-item';
    b.setAttribute('aria-label', 'Slide ' + (i + 1) + ': ' + (s.querySelector('h1, h2')?.textContent.trim() || ''));
    const frame = gridFrame(); frame.appendChild(cloneFinal(s, i));
    const num = document.createElement('span'); num.className = 'grid-num'; num.textContent = i + 1;
    b.append(frame, num);
    // The first peek waits for the mouse to rest briefly, so sweeping across the grid does not flash previews.
    // Chrome sends motionless moves when the grid opens under the cursor; those are ignored.
    b.addEventListener('mousemove', e => {
      if (!e.movementX && !e.movementY) return;
      clearTimeout(grid.peekTimer);
      if (grid.peek.classList.contains('show')) { if (grid.peek.dataset.i !== String(i)) showPeek(i); }
      else grid.peekTimer = setTimeout(() => showPeek(i), 180);
    });
    b.addEventListener('mouseleave', () => { clearTimeout(grid.peekTimer); grid.peekTimer = setTimeout(hidePeek, 120); });
    b.addEventListener('click', () => { closeGrid(); const { h, v } = Reveal.getIndices(s); Reveal.slide(h, v || 0, -1); });  // -1: the slide starts before its first build, ready to present
    grid.el.appendChild(b);
    return b;
  });
  // The grid lives outside Reveal's own .reveal element: Reveal counts every '.slides > section' inside
  // that element as a slide, so copies placed there doubled the slide count and were hidden on navigation.
  // The host still has the reveal class so the deck's '.reveal ...' styles apply to the copies.
  grid.host = document.createElement('div');
  grid.host.className = 'reveal grid-host';
  grid.host.appendChild(grid.el);
  // The peek is a large copy of the hovered slide on the side away from it. It ignores the pointer,
  // so the thumbnails underneath stay hoverable and the peek follows the mouse across the grid.
  grid.peek = document.createElement('div');
  grid.peek.className = 'grid-peek'; grid.peek.setAttribute('aria-hidden', 'true');
  grid.peek.appendChild(gridFrame());
  grid.host.appendChild(grid.peek);
  // Clicking the backdrop, outside every slide, closes the grid.
  grid.host.addEventListener('click', e => { if (e.target === grid.host || e.target === grid.el) closeGrid(); });
  document.body.appendChild(grid.host);
}
function showPeek(i) {
  clearTimeout(grid.peekTimer);
  const { width: SW, height: SH } = Reveal.getConfig();
  const W = innerWidth, H = innerHeight, pad = 24;
  const w = Math.min(W * 0.56, (H - 2 * pad) * SW / SH), h = w * SH / SW;
  const r = grid.items[i].getBoundingClientRect();
  const left = r.left + r.width / 2 > W / 2 ? pad : W - pad - w;
  const top = Math.min(H - pad - h, Math.max(pad, r.top + r.height / 2 - h / 2));
  const pk = grid.peek;
  if (pk.dataset.i !== String(i)) { pk.firstChild.replaceChildren(cloneFinal(Reveal.getSlides()[i], 'p')); pk.dataset.i = i; }
  Object.assign(pk.style, { left: left + 'px', top: top + 'px', width: w + 'px' });
  pk.style.setProperty('--thumb-scale', (w - 4) / SW);  // 4: the 2px border on each side
  pk.classList.add('show');
}
function hidePeek() { clearTimeout(grid.peekTimer); grid.peek?.classList.remove('show'); }
function layoutGrid() {
  const { width: SW, height: SH } = Reveal.getConfig();
  const n = grid.items.length, cols = Math.ceil(Math.sqrt(n)), rows = Math.ceil(n / cols);
  const pad = 32, gap = 16, W = innerWidth - 2 * pad, H = innerHeight - 2 * pad;
  const w = Math.max(120, Math.min((W - (cols - 1) * gap) / cols, (H - (rows - 1) * gap) / rows * SW / SH));
  const st = grid.el.style;
  st.setProperty('--grid-cols', cols); st.setProperty('--thumb-w', w + 'px'); st.setProperty('--thumb-ratio', SW + ' / ' + SH);
  st.setProperty('--thumb-scale', (w - 4) / SW);  // 4: the 2px border on each side
}
function gridOpen() { return document.documentElement.classList.contains('grid-open'); }
function openGrid() {
  if (!grid.el) buildGrid();
  layoutGrid();
  const cur = Reveal.getSlides().indexOf(Reveal.getCurrentSlide());
  grid.items.forEach((b, i) => b.classList.toggle('current', i === cur));
  document.documentElement.classList.add('grid-open');
  grid.items[Math.max(0, cur)].focus();
}
function closeGrid() {
  hidePeek();
  document.documentElement.classList.remove('grid-open');
  document.activeElement?.blur();
}
addEventListener('resize', () => { if (grid.el && gridOpen()) { hidePeek(); layoutGrid(); } });
// Capture phase, so these keys never reach Reveal while the grid is open.
addEventListener('keydown', e => {
  if (e.target.closest?.('input, textarea, [contenteditable]') || e.metaKey || e.ctrlKey || e.altKey) return;
  const toggle = e.key === 'Escape' || e.key === 'o' || e.key === 'O';
  if (!gridOpen()) { if (toggle) { e.preventDefault(); e.stopPropagation(); openGrid(); } return; }
  e.stopPropagation();
  if (toggle) { e.preventDefault(); closeGrid(); return; }
  const i = grid.items.indexOf(document.activeElement), cols = Math.ceil(Math.sqrt(grid.items.length));
  const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -cols, ArrowDown: cols }[e.key];
  if (step !== undefined) { e.preventDefault(); const j = Math.min(grid.items.length - 1, Math.max(0, (i < 0 ? 0 : i) + step)); grid.items[j].focus(); showPeek(j); }
}, true);
// The slide counter opens the grid instead of linking to its own slide.
Reveal.on('ready', () => {
  const counter = Reveal.getRevealElement().querySelector('.slide-number');
  if (!counter) return;
  counter.title = 'All slides (O or Esc). G jumps to a slide number.';
  counter.addEventListener('click', e => { e.preventDefault(); openGrid(); });
});
