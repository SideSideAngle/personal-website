/* ------------------------------------------------------------------
   Star-atlas layer. A north-polar planisphere (azimuthal equidistant,
   centered on the celestial pole) like a classic atlas plate:
     - declination rings + hour (RA) lines, double border with minute ticks
     - real stars, sized and tinted by their magnitude and colour
     - constellations drawn whole (never partly faded), the brightest stars ringed
     - point near one: its lines brighten and its name rises into view
     - the name finds a free side (above, below, right, left)
     - lines and stars soften behind any lettering, as on a printed atlas
     - "Chart only" fades the name, doorways and links and shows the whole plate
     - turns about Polaris; a button lets visitors speed up or pause the sky
     - the cursor's RA / Dec is read out in the corner
     - opens turned to match tonight's sky; "Atlas" sweeps back to it

   Orientation matches the real sky seen from the ground facing north:
   right ascension increases clockwise, and the sky turns counter-clockwise.

   Star and constellation data come from stars.js (loaded before this file).
------------------------------------------------------------------- */
(function () {
  const c = document.getElementById('atlas');
  if (!c) return;
  const x = c.getContext('2d');
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch = matchMedia('(hover: none)').matches;
  const readout = document.getElementById('coords');

  // each star: [RA in hours, Dec in degrees, visual magnitude (smaller = brighter), colour index]
  const STARS = window.STAR_DATA.stars.map(([ra, dec, mag, bv]) => ({
    ra, dec,
    r: Math.max(.55, 2.7 - mag * .43),
    a: Math.min(.95, Math.max(.2, .84 - mag * .125)),      // brightness at rest
    tint: bv < 0 ? '196,218,255' : bv > 1 ? '255,224,194' : '236,241,252',
    ringed: mag < 1.6,                                     // only the first-magnitude stars
    p: [0, 0], lit: 0,
  }));
  const SKY = window.STAR_DATA.figures.map(([name, lines]) => ({
    name, lines, members: [...new Set(lines.flat())],
    f: 0, l: 0, side: null,                                // lit amount, label reveal amount, label side
  }));

  const EDGE_DEC = -15, DEC_RINGS = [80, 60, 40, 20, 0];
  const BASE_RATE = .05 * Math.PI / 180;                 // radians per second at x1
  const SPEEDS = [1, 60, 240, 0];

  // The rotation that matches tonight's sky, seen facing north. In dark hours that is the sky right now;
  // by day it is the coming evening at 9 pm. Longitude is estimated from the time zone, so the visitor
  // is never asked for their location.
  function tonight() {
    const when = new Date(), hour = when.getHours();
    if (hour >= 6 && hour < 19) when.setHours(21, 0, 0, 0);
    const year = when.getFullYear();
    // the larger of the January and July offsets is the one without summer time
    const offset = Math.max(new Date(year, 0, 1).getTimezoneOffset(), new Date(year, 6, 1).getTimezoneOffset());
    const longitude = -offset / 4;                           // degrees east
    const days = when.getTime() / 86400000 - 10957.5;        // since 1 January 2000, 12:00 UTC
    const sidereal = 18.697374558 + 24.06570982441908 * days + longitude / 15;   // the RA, in hours, now above the pole
    return Math.PI / 2 + ((sidereal % 24 + 24) % 24) * Math.PI / 12;             // put it at the top
  }

  let speed = reduce ? 0 : 1, sweep = null, held = false;   // held: a plate is open over the chart
  let W, H, cx, cy, k, kHome = 1, kFit = 1, dpr, rgb = '159,208,255', rot = tonight(), last = performance.now(), raf = 0;
  let mx = -1e4, my = -1e4, onControl = false, focus = null, shown = '';
  let avoid = [], kept = [];                             // text boxes: everything a label must not cover; what stays in the chart-only view
  let quiet = [];                                        // patches of clear sky behind lettering and doorway stars
  let bare = false, bareAmt = 0;                         // the chart-only view: wanted, and how far the change has got

  // a soft round patch (radius 1), stretched to fit each piece of lettering
  const veil = x.createRadialGradient(0, 0, 0, 0, 0, 1);
  veil.addColorStop(0, 'rgba(0,0,0,.92)'); veil.addColorStop(.68, 'rgba(0,0,0,.86)'); veil.addColorStop(1, 'rgba(0,0,0,0)');

  // --- bottom-left controls: the sky's speed, and a chart-only view ---------
  const bar = document.createElement('div');
  bar.className = 'controls';
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'sky-speed';
  const setLabel = () => { btn.textContent = speed ? 'Sky ×' + speed : 'Sky paused'; btn.setAttribute('aria-label', 'Sky rotation speed: ' + btn.textContent + '. Click to change.'); };
  btn.addEventListener('click', () => { speed = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length]; setLabel(); });
  setLabel();

  // the name, doorways and links fade away and the chart grows to show its whole plate
  const toggle = document.createElement('button');
  toggle.type = 'button'; toggle.className = 'chart-toggle';
  function setBare(on) {
    bare = on;
    document.body.classList.toggle('chart-only', on);
    toggle.textContent = on ? 'Show page' : 'Chart only';
    toggle.title = on ? 'Bring back the name and links' : 'Hide the name and links to see the whole chart';
  }
  toggle.addEventListener('click', () => setBare(!bare));
  setBare(false);
  bar.append(btn, toggle); document.body.appendChild(bar);

  // --- "Atlas" (already home): one smooth swing back to tonight's sky, time back to normal --------
  const brand = document.querySelector('.site-header .brand');
  if (brand) brand.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;     // still allow "open in new tab"
    e.preventDefault();
    speed = reduce ? 0 : 1; setLabel();
    const home = tonight();                                // worked out afresh, in case the page has been open a while
    if (reduce) { rot = home; return; }
    const turn = 2 * Math.PI;
    let delta = ((home - rot) % turn + turn) % turn;       // always turns the way the sky turns
    if (delta < turn / 4) delta += turn;                   // nearly home already: take the long way, so it is seen
    sweep = { from: rot, delta, t: 0, dur: 2.4 };
  });

  function readAccent() { const v = getComputedStyle(root).getPropertyValue('--accent-rgb').trim().split(/\s+/); if (v.length === 3) rgb = v.join(','); }

  // measure the words themselves, not element boxes (grid stretches boxes wider than their text)
  function textBox(el, pad) {
    if (!el) return null;
    let r;
    if (el.textContent.trim()) { const g = document.createRange(); g.selectNodeContents(el); r = g.getBoundingClientRect(); }
    else r = el.getBoundingClientRect();
    return r.width ? { l: r.left - pad, r: r.right + pad, t: r.top - pad, b: r.bottom + pad } : null;
  }
  function measure() {
    const all = (q, pad) => [...document.querySelectorAll(q)].map(e => textBox(e, pad)).filter(Boolean);
    const title = all('.center h1, .center p', 8);
    kept =all('.site-header > *', 6).concat(all('.plate, .sky-speed, .chart-toggle', 6));   // still there in the chart-only view
    avoid = title.concat(all('.star-link .dot', 8), all('.star-link .note b', 4), all('.socials', 6), kept);

    // clear patches; those marked "hides" fade out with the page in the chart-only view
    const patches = (q, pad, hides) => all(q, 0).map(box => ({ box, pad, f: 1, link: null, hides }));
    quiet = [].concat(
      patches('.center h1, .center p', 14, true), patches('.star-link .dot', 20, true), patches('.star-link .note b', 14, true), patches('.socials', 12, true),
      patches('.brand, .plate-title > span, .plate-title em, .hint, #coords, .sky-speed, .chart-toggle', 12, false));
    // a doorway's description only needs room while it is showing
    for (const link of document.querySelectorAll('.star-link')) {
      const box = textBox(link.querySelector('.note span'), 0);
      if (box) quiet.push({ box, pad: 12, f: 0, link, hides: true });
    }
  }
  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    c.width = W * dpr; c.height = H * dpr;
    cx = W * .5; cy = H * .5;
    measure();
    // px per degree: sized to the window's height, so the chart's rim stays in view. Anything passing
    // behind the name softens (see the clear patches below), so the name no longer sets the scale.
    kHome = W > H ? H * .0072 : W * .012;
    kFit = Math.min(kHome, (Math.min(W, H) / 2 - 44) / 105);   // the chart-only view: the whole plate, rim and hour numbers included
    k = kHome + (kFit - kHome) * bareAmt * bareAmt * (3 - 2 * bareAmt);
    if (held) draw(0);                                    // resizing wipes the canvas
  }

  const rad = h => h * Math.PI / 12;
  const P = (ra, dec) => { const a = rot - rad(ra), r = (90 - dec) * k; return [cx + r * Math.cos(a), cy - r * Math.sin(a)]; };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const ss = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
  // ease toward a target: quick to arrive, slower to leave
  const approach = (v, t, dt, up, down) => v + (t - v) * (1 - Math.exp(-dt / (t > v ? up : down)));
  function segDist(px, py, a, b) {
    const dx = b[0] - a[0], dy = b[1] - a[1], u = clamp(((px - a[0]) * dx + (py - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - a[0] - u * dx, py - a[1] - u * dy);
  }
  const onScreen = p => p[0] > 0 && p[0] < W && p[1] > 0 && p[1] < H;

  // where can this constellation's name go? Keep the current side while it still fits.
  function place(con, w) {
    const xs = con.pts.map(p => p[0]), ys = con.pts.map(p => p[1]);
    const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
    const midX = clamp((minX + maxX) / 2, w / 2 + 14, W - w / 2 - 14), midY = clamp((minY + maxY) / 2, 24, H - 24);
    const at = { above: [midX, minY - 28], below: [midX, maxY + 30], right: [maxX + 20 + w / 2, midY], left: [minX - 20 - w / 2, midY] };
    const fits = ([px, py]) => px - w / 2 > 8 && px + w / 2 < W - 8 && py > 18 && py < H - 14 &&
      !(bareAmt > .5 ? kept : avoid).some(q => px + w / 2 > q.l && px - w / 2 < q.r && py + 12 > q.t && py - 14 < q.b);
    const order = (con.side ? [con.side] : []).concat('above', 'below', 'right', 'left');
    const side = order.find(s => fits(at[s]));
    if (side) return { side, x: at[side][0], y: at[side][1] };
    return { side: 'below', x: midX, y: clamp(maxY + 30, 24, H - 24) };   // last resort: stay on screen
  }

  function updateReadout() {
    if (!readout) return;
    let text = '';
    if (mx > -1e3) {
      const dx = mx - cx, dy = cy - my, dec = 90 - Math.hypot(dx, dy) / k;
      if (dec < EDGE_DEC) text = 'Beyond the plate';
      else {
        const hours = (((rot - Math.atan2(dy, dx)) * 12 / Math.PI) % 24 + 24) % 24;
        const hm = Math.floor(hours * 60), dm = Math.round(Math.abs(dec) * 60), two = n => String(n).padStart(2, '0');
        text = `RA ${two(Math.floor(hm / 60))}h ${two(hm % 60)}m   Dec ${dec < 0 ? '−' : '+'}${two(Math.floor(dm / 60))}° ${two(dm % 60)}′`;
      }
    }
    if (text !== shown) { readout.textContent = shown = text; }
  }

  function draw(dt) {
    // the chart-only view eases in and out: the chart grows to show its whole plate, and the page's clear patches fade
    bareAmt = approach(bareAmt, bare ? 1 : 0, dt, .55, .55);
    if (Math.abs(bareAmt - (bare ? 1 : 0)) < .002) bareAmt = bare ? 1 : 0;
    k = kHome + (kFit - kHome) * bareAmt * bareAmt * (3 - 2 * bareAmt);
    const blocked = bareAmt > .5 ? kept : avoid;
    // set every frame, not just on resize: if the browser resets the canvas (a graphics-driver hiccup, wake from sleep,
    // a display change) the transform falls back to 1:1, the chart shrinks on a scaled display and old frames pile up
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.clearRect(0, 0, W, H);
    const base = touch ? .2 : .13;                         // how visible the figures are at rest

    // --- grid ----------------------------------------------------------
    x.lineWidth = 1; x.strokeStyle = 'rgba(190,205,235,.075)';
    for (const d of DEC_RINGS) { x.beginPath(); x.arc(cx, cy, (90 - d) * k, 0, 6.2832); x.stroke(); }
    for (let h = 0; h < 24; h++) {                         // hour lines, kept out of the crowded pole
      const [x1, y1] = P(h, 62), [x2, y2] = P(h, EDGE_DEC);
      x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2, y2); x.stroke();
    }
    // double border + ticks every 10 minutes of RA
    const R = (90 - EDGE_DEC) * k;
    x.strokeStyle = 'rgba(190,205,235,.22)';
    x.beginPath(); x.arc(cx, cy, R, 0, 6.2832); x.stroke();
    x.beginPath(); x.arc(cx, cy, R + 7, 0, 6.2832); x.stroke();
    for (let m = 0; m < 24 * 6; m++) {
      const a = rot - rad(m / 6), r2 = R + (m % 6 === 0 ? 7 : 3.5);
      x.beginPath(); x.moveTo(cx + R * Math.cos(a), cy - R * Math.sin(a)); x.lineTo(cx + r2 * Math.cos(a), cy - r2 * Math.sin(a)); x.stroke();
    }
    x.fillStyle = 'rgba(190,205,235,.42)'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = '300 10px Inter, system-ui, sans-serif'; x.letterSpacing = '2px';
    for (let h = 0; h < 24; h += 2) {
      const a = rot - rad(h), r = R + 22, lx = cx + r * Math.cos(a), ly = cy - r * Math.sin(a);
      if (!blocked.some(q => lx + 12 > q.l && lx - 12 < q.r && ly + 6 > q.t && ly - 6 < q.b)) x.fillText(h + 'h', lx, ly);   // skip numbers that would sit on text
    }
    x.letterSpacing = '0px';

    // --- which constellation is being pointed at? ------------------------------
    for (const s of STARS) { s.p = P(s.ra, s.dec); s.lit = 0; }
    let best = null, bestScore = 120;
    for (const con of SKY) {
      con.pts = con.members.map(i => STARS[i].p);
      con.d = 1e9;
      if (!onControl) for (const [i, j] of con.lines) con.d = Math.min(con.d, segDist(mx, my, STARS[i].p, STARS[j].p));
      const score = con.d - (con === focus ? 24 : 0);    // a little stickiness so it doesn't flicker between two
      if (con.pts.some(onScreen) && score < bestScore) { bestScore = score; best = con; }
    }
    focus = best;

    // --- constellations ---------------------------------------------------
    x.lineWidth = 1;
    for (const con of SKY) {
      // only the figure being pointed at lights up, in step with its name
      con.f = approach(con.f, con === focus ? ss(165, 70, con.d) : 0, dt, .16, .36);
      for (const i of con.members) STARS[i].lit = Math.max(STARS[i].lit, con.f);
      const rest = base * .8, A = rest + (.8 - rest) * con.f;

      x.strokeStyle = `rgba(${rgb},${A * .75})`;
      x.beginPath();
      for (const [i, j] of con.lines) { x.moveTo(...STARS[i].p); x.lineTo(...STARS[j].p); }
      x.stroke();
    }

    // --- stars ---------------------------------------------------------------
    for (const s of STARS) {
      const [px, py] = s.p;
      if (px < -8 || px > W + 8 || py < -8 || py > H + 8) continue;
      const a = s.a + (1 - s.a) * s.lit, r = s.r + .5 * s.lit;
      x.fillStyle = `rgba(${s.tint},${a})`; x.beginPath(); x.arc(px, py, r, 0, 6.2832); x.fill();
      if (s.ringed) { x.strokeStyle = `rgba(${rgb},${.28 + .5 * s.lit})`; x.beginPath(); x.arc(px, py, r + 4, 0, 6.2832); x.stroke(); }
    }

    // --- clear sky behind lettering: everything drawn so far is mostly erased there, with a soft edge ----
    x.save();
    x.globalCompositeOperation = 'destination-out';
    x.fillStyle = veil;
    for (const q of quiet) {
      if (q.link) q.f = approach(q.f, touch || q.link.matches(':hover, :focus-visible') ? 1 : 0, dt, .15, .25);
      const amount = q.f * (q.hides ? 1 - bareAmt : 1);
      if (amount < .01) continue;
      const b = q.box, rx = (b.r - b.l) * .65 + q.pad, ry = (b.b - b.t) / 2 + q.pad;
      x.setTransform(dpr * rx, 0, 0, dpr * ry, dpr * (b.l + b.r) / 2, dpr * (b.t + b.b) / 2);
      x.globalAlpha = amount;
      x.fillRect(-1, -1, 2, 2);
    }
    x.restore();

    // --- names: float up as they fade in, drift down as they dissolve (no clipping edge) ----
    for (const con of SKY) {
      const target = con === focus ? ss(165, 70, con.d) : 0;
      con.l = approach(con.l, target, dt, .22, .28);   // seconds-ish: easing in, easing out
      if (con.l < .01) { con.side = null; continue; }
      x.font = 'italic 300 20px Newsreader, Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
      const w = x.measureText(con.name).width + 8, spot = place(con, w);
      if (con.side && spot.side !== con.side) con.l = 0;   // moved to another side: rise again there instead of jumping
      con.side = spot.side;
      const rise = reduce ? 0 : (1 - con.l) * 12;
      x.fillStyle = `rgba(232,236,245,${ss(0, 1, con.l) * .95})`;
      x.fillText(con.name, spot.x, spot.y + rise);
    }

    updateReadout();
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (sweep) {
      sweep.t += dt;
      const u = Math.min(1, sweep.t / sweep.dur), eased = u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
      rot = sweep.from + sweep.delta * eased;
      if (u === 1) sweep = null;
    } else rot += dt * BASE_RATE * speed;
    draw(dt);
  }

  readAccent(); resize();
  addEventListener('resize', resize);
  addEventListener('load', resize);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(resize);

  let lift = 0;
  const point = e => { clearTimeout(lift); mx = e.clientX; my = e.clientY; onControl = !!(e.target.closest && e.target.closest('.star-link, button, a')); };
  const away = () => { mx = my = -1e4; onControl = false; };
  addEventListener('pointermove', point, { passive: true });
  addEventListener('pointerdown', point, { passive: true });
  addEventListener('pointerup', e => { if (e.pointerType === 'touch') lift = setTimeout(away, 1800); }, { passive: true });
  document.addEventListener('mouseout', e => { if (!e.relatedTarget) away(); });
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  const run = () => { if (!raf && !held && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  addEventListener('plate', e => {
    held = e.detail.open;
    if (held) { stop(); if (bare) { setBare(false); bareAmt = 0; draw(0); } }   // a plate opens over the normal chart, not the bare one
    else { away(); run(); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else run(); });
  run();
})();
