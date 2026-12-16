/* ------------------------------------------------------------------
   Opens a section as a plate over the atlas.
     - each plate has its own address (index.html#about), so it can be shared
     - close with the X, a click outside, Esc, or the browser's Back button
     - previous / next turn the page; Plate I is the atlas itself
     - closing a plate and opening it again returns to where you had read to;
       turning to a plate with the previous / next links starts it at the top
     - the sky holds still while a plate is open ("plate" event)
------------------------------------------------------------------- */
(function () {
  const dialog = document.getElementById('plates');
  if (!dialog) return;
  const sheets = [...dialog.querySelectorAll('.sheet')];
  const keys = sheets.map(s => s.dataset.key);
  const turn = dialog.querySelector('.turn');
  const places = {};
  let current = null, closing = 0, leaving = false, turned = false;

  const wanted = () => { const k = location.hash.slice(1); return keys.includes(k) ? k : null; };
  const sheetOf = k => sheets[keys.indexOf(k)];
  const hold = open => dispatchEvent(new CustomEvent('plate', { detail: { open } }));

  function turnLink(i, way) {
    const s = sheets[i];                                  // past either end is the atlas
    const word = '<span class="word">Plate </span>';     // dropped on narrow screens
    const label = word + (s ? `${s.dataset.plate} · ${s.dataset.name}` : 'I · Atlas');
    return `<a class="${way}" href="#${s ? s.dataset.key : ''}">${way === 'prev' ? '← ' + label : label + ' →'}</a>`;
  }

  // make the screen match the address
  function render() {
    const key = wanted();
    if (key === current) return;
    if (current) places[current] = sheetOf(current).scrollTop;
    current = key;

    if (!key) {
      dialog.classList.remove('in');
      hold(false);
      closing = setTimeout(() => dialog.close(), 300);
      return;
    }
    clearTimeout(closing);
    const i = keys.indexOf(key), sheet = sheets[i];
    sheets.forEach(s => { s.hidden = s !== sheet; });
    turn.innerHTML = turnLink(i - 1, 'prev') + turnLink(i + 1, 'next');
    dialog.setAttribute('aria-labelledby', 'h-' + key);
    if (!dialog.open) dialog.showModal();
    hold(true);
    void dialog.offsetWidth;                              // so the fade has somewhere to start from
    dialog.classList.add('in');
    sheet.scrollTop = turned ? 0 : places[key] || 0;
    turned = false;
    sheet.focus({ preventScroll: true });                 // arrow keys and space scroll the plate
  }

  function open(key) {
    // opening from the atlas adds a history step; turning pages reuses it, so Back always returns to the atlas
    if (current) history.replaceState(history.state, '', '#' + key);
    else history.pushState({ plate: true }, '', '#' + key);
    render();
  }
  function close() {
    if (!current || leaving) return;                      // a double click must not go back twice
    if (history.state && history.state.plate) { leaving = true; history.back(); }
    else { history.replaceState(null, '', location.href.split('#')[0]); render(); }   // arrived by a direct link
  }

  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const key = a.getAttribute('href').slice(1);
    if (keys.includes(key)) { e.preventDefault(); turned = !!a.closest('.turn'); open(key); turned = false; }
    else if (!key) { e.preventDefault(); close(); }
  });

  dialog.querySelector('.close').addEventListener('click', close);
  // outside the frame closes it, but not when a text selection merely ends out there
  let downOutside = false;
  dialog.addEventListener('pointerdown', e => { downOutside = !e.target.closest('.frame'); });
  dialog.addEventListener('click', e => { if (downOutside && !e.target.closest('.frame')) close(); });
  dialog.addEventListener('cancel', e => { e.preventDefault(); close(); });           // Esc
  dialog.addEventListener('close', () => { if (current) close(); });

  addEventListener('popstate', () => { leaving = false; render(); });
  addEventListener('hashchange', render);
  if (wanted()) requestAnimationFrame(() => requestAnimationFrame(render));            // let the sky draw first
})();
