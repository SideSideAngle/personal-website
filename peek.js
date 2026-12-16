/* ------------------------------------------------------------------
   Words that show a picture. Any <button class="peek" data-img="a.jpg [b.jpg]" data-cap="Caption">
   inside a plate shows a small captioned card beside it: on hover with a mouse, on focus with the
   keyboard, on tap with a finger (tap again, scroll, or tap elsewhere to put it away).
------------------------------------------------------------------- */
(function () {
  const host = document.getElementById('plates');
  if (!host) return;
  const card = document.createElement('figure');
  card.className = 'peek-card'; card.id = 'peek-card'; card.setAttribute('role', 'tooltip');
  host.appendChild(card);                      // inside the dialog, so it sits above the plate
  let active = null, pointer = 'mouse', last = null;

  function place() {
    if (!active) return;
    const rects = [...active.getClientRects()];
    const r = (last && rects.find(q => last.x >= q.left - 2 && last.x <= q.right + 2 && last.y >= q.top - 2 && last.y <= q.bottom + 2)) || rects[0];
    const vw = innerWidth, vh = innerHeight, w = card.offsetWidth, h = card.offsetHeight, gap = 10;
    const above = r.top - h - gap > 8 || vh - r.bottom - h - gap < 8;
    card.style.left = Math.max(8, Math.min(vw - w - 8, r.left + r.width / 2 - w / 2)) + 'px';
    card.style.top = Math.max(8, above ? r.top - h - gap : r.bottom + gap) + 'px';
  }
  function show(btn) {
    if (active === btn) return;
    if (active) active.removeAttribute('aria-describedby');
    active = btn;
    const cap = btn.dataset.cap || '';
    card.innerHTML = '';
    const pics = document.createElement('div');
    pics.className = 'pics';
    for (const src of btn.dataset.img.split(/\s+/)) {
      const im = new Image(); im.src = src; im.alt = ''; im.decoding = 'async';
      im.addEventListener('load', place); pics.appendChild(im);
    }
    card.appendChild(pics);
    if (cap) { const c = document.createElement('figcaption'); c.textContent = cap; card.appendChild(c); }
    btn.setAttribute('aria-describedby', card.id);
    place();
    card.classList.add('on');
  }
  function hide() {
    if (!active) return;
    active.removeAttribute('aria-describedby'); active = null; card.classList.remove('on');
  }

  host.addEventListener('pointerover', e => {
    const b = e.target.closest('.peek');
    if (b && e.pointerType === 'mouse') { last = { x: e.clientX, y: e.clientY }; show(b); }
  });
  host.addEventListener('pointerout', e => {
    const b = e.target.closest('.peek');
    if (b && e.pointerType === 'mouse' && !(e.relatedTarget && b.contains(e.relatedTarget))) hide();
  });
  host.addEventListener('pointerdown', e => {
    pointer = e.pointerType;
    if (!e.target.closest('.peek')) hide();
  });
  host.addEventListener('click', e => {
    const b = e.target.closest('.peek');
    if (!b || pointer === 'mouse') return;     // a mouse already has it from hovering
    last = null;
    if (active === b) hide(); else show(b);
  });
  host.addEventListener('focusin', e => { const b = e.target.closest('.peek'); if (b && b.matches(':focus-visible')) { last = null; show(b); } });
  host.addEventListener('focusout', e => { if (e.target.closest('.peek')) hide(); });
  host.addEventListener('scroll', hide, true);
  addEventListener('hashchange', hide);
  addEventListener('resize', hide);
  addEventListener('plate', hide);

  // fetch the pictures quietly once the page has settled, so the first hover is instant
  const preload = () => document.querySelectorAll('.peek').forEach(b => b.dataset.img.split(/\s+/).forEach(s => { new Image().src = s; }));
  (window.requestIdleCallback || (f => setTimeout(f, 2500)))(preload, { timeout: 4000 });
})();
