// "My notebook": a lined school page. The child writes the same letter again and again, right to left,
// up to 100 times per letter (the count is saved, so it can be spread over many days).
// Below the page: bigger / smaller lines, help on/off, show me, erase. There is also a free page.
import * as store from '../store.js';
import * as audio from '../audio.js';
import { BY_ID, LETTERS } from '../data.js';
import { STROKES, TOP, BASE } from '../strokes.js';
import { go, topbar, refreshStars } from '../nav.js';
import { h, btn, onTap, popEl, confetti, flyStar } from '../ui.js';
import { matchInk, leftGap } from '../ink.js';

const Y0 = 0.27, Y1 = 0.88;                      // the part of the letter box one line shows
const SIZES = [68, 92, 124, 168, 230];           // line height in px, smallest to biggest
const GOAL = 100;
const MILESTONES = { 10: 'nb10', 25: 'nb25', 50: 'nb50' };
const strip = s => (s || '').replace(/[^א-ת]/g, '');

export default function notebook(el, params = {}) {
  if (params.free) return page(el, { free: true });
  if (params.name) return page(el, { key: 'name', chars: [...strip(store.get().profile.name)].filter(c => STROKES[c]) });
  if (params.id) return page(el, { key: params.id, chars: [BY_ID[params.id].ch], letter: BY_ID[params.id] });
  return picker(el);
}

function picker(el) {
  el.append(topbar({ replay: () => audio.say('nbPick') }));
  const counts = store.notebook().counts;
  const grid = h('div', { class: 'alpha-grid nb-grid' });
  const card = (cls, big, label, key, params, color) => {
    const n = counts[key] || 0, medals = Math.floor(n / GOAL);
    const b = h('button', { class: 'nb-card ' + cls, style: { '--lc': color, '--p': Math.min(100, n >= GOAL && n % GOAL === 0 ? 100 : n % GOAL) + '%' }, 'aria-label': label },
      h('span', { class: 'nb-ch' }, big), key ? h('span', { class: 'nb-count' }, medals ? '🏅'.repeat(Math.min(3, medals)) : `${n}/${GOAL}`) : h('span', { class: 'nb-count' }, label), key ? h('i', { class: 'nb-bar' }) : '');
    onTap(b, () => { popEl(b); go('notebook', params); });
    grid.append(b);
  };
  card('wide', '✏️', 'דף חופשי', null, { free: true }, '#0E9F94');
  if (strip(store.get().profile.name)) card('wide name', strip(store.get().profile.name), 'השם שלי', 'name', { name: true }, '#E63956');
  for (const id of store.ALPHABET_ORDER) {
    const l = BY_ID[id];
    if (l.final && !store.get().settings.finals) continue;
    card('', l.ch, `האות ${l.name}`, id, { id }, l.color);
  }
  el.append(h('div', { class: 'stage alpha-stage' }, grid));
  audio.say('nbPick');
}

function page(el, { free = false, key, chars = [], letter = null }) {
  const nb = store.notebook();
  const color = letter ? letter.color : '#2F6FED';
  const letterOf = c => LETTERS.find(l => l.ch === c);
  const intro = free ? ['nbFree'] : key === 'name' ? ['nameWrite'] : [`n_${key}`, 250, 'nbWrite'];
  let alive = true, raf = 0, dirty = true;
  let count = key ? nb.counts[key] || 0 : 0;
  const startCount = count;

  // ---------- frame ----------
  const badge = h('div', { class: 'nb-progress' });
  const showCount = () => {
    if (free) return;
    const inRound = count % GOAL || (count ? GOAL : 0);
    badge.style.setProperty('--p', inRound + '%');
    badge.replaceChildren(h('b', {}, String(inRound)), h('span', {}, ` / ${GOAL}`), h('i', {}));
  };
  showCount();
  el.append(topbar({ onHome: () => go('notebook'), replay: () => audio.say(intro), middle: free ? '' : badge }));
  const paper = h('div', { class: 'nb-paper' });
  const canvas = h('canvas', { class: 'nb-canvas', role: 'img', 'aria-label': 'דף מחברת לכתיבה' });
  paper.append(canvas);
  const tool = (icon, label, fn, cls = '') => { const b = btn(h('span', { class: 'nb-tool' }, h('span', { 'aria-hidden': 'true' }, icon), h('small', {}, label)), fn, 'white nb-btn ' + cls, { 'aria-label': label }); return b; };
  const smaller = tool('➖', 'קטן', () => resize(-1)), bigger = tool('➕', 'גדול', () => resize(1));
  const bar = h('div', { class: 'nb-bar-tools' }, bigger, smaller);
  let helpBtn = null;
  if (!free) {
    helpBtn = tool('👣', 'עם עזרה', () => { nb.help = !nb.help; store.save(); syncHelp(); dirty = true; });
    bar.append(helpBtn, tool('👀', 'תראה לי', showMe), tool('🧽', 'למחוק', () => { ink = []; clearTimeout(judgeTimer); dirty = true; }));
  } else {
    bar.append(tool('↩️', 'אחורה', () => { freeInk.pop(); dirty = true; }), tool('📄', 'חדש', () => { freeInk = []; dirty = true; }));
    const pens = ['#1F2A44', '#2F6FED', '#E63956', '#2E9E5B'].map((c, i) => { const b = h('button', { class: 'nb-pen' + (i ? '' : ' on'), style: { '--c': c }, 'aria-label': 'צבע ' + ['כחול כהה', 'כחול', 'אדום', 'ירוק'][i] }); onTap(b, () => { pen = c; pens.forEach(p => p.classList.toggle('on', p === b)); }); return b; });
    bar.append(h('div', { class: 'nb-pens' }, ...pens));
  }
  el.append(paper, bar);
  const syncHelp = () => { helpBtn.classList.toggle('on', nb.help); helpBtn.setAttribute('aria-pressed', String(nb.help)); helpBtn.querySelector('small').textContent = nb.help ? 'עם עזרה' : 'לבד'; };
  if (helpBtn) syncHelp();
  const syncSize = () => { smaller.classList.toggle('off', nb.size <= 0); bigger.classList.toggle('off', nb.size >= SIZES.length - 1); };
  function resize(d) { nb.size = Math.max(0, Math.min(SIZES.length - 1, nb.size + d)); store.save(); syncSize(); layout(); }

  // ---------- layout: cells flow right to left, a word (the name) never breaks across lines ----------
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(devicePixelRatio || 1, 2.5);
  let W = 0, H = 0, lineH = 0, scale = 1, cells = [], perPage = 1, rowsN = 1, top0 = 0;
  const written = [];                             // this session's letters: arrays of strokes in letter units
  let cur = 0;                                    // index of the next letter to write (over all pages)
  let ink = [], drawing = null, freeInk = [], pen = '#1F2A44';
  let misses = 0, judgeTimer = 0, demo = null, turn = 0;

  function layout() {
    const r = paper.getBoundingClientRect();
    W = Math.floor(r.width); H = Math.floor(r.height);
    if (W < 40 || H < 40) return;
    canvas.width = W * dpr; canvas.height = H * dpr;
    lineH = Math.min(SIZES[nb.size], H - 12);
    scale = lineH / (Y1 - Y0);
    rowsN = Math.max(1, Math.floor((H - 8) / lineH));
    top0 = (H - rowsN * lineH) / 2;
    cells = [];
    if (!free) {
      const margin = Math.min(26, W * .04), pad = 0.07 * scale;
      const widths = chars.map(c => Math.max(0.24, STROKES[c].w) * scale + pad);
      const unit = widths.reduce((a, b) => a + b, 0), gap = chars.length > 1 ? 0.22 * scale : 0;
      const fit = Math.max(1, Math.floor((W - margin * 2 + gap) / (unit + gap)));
      const spare = Math.max(0, (W - margin * 2 - fit * unit - (fit - 1) * gap)) / fit;
      for (let row = 0; row < rowsN; row++) {
        let x = W - margin;
        for (let u = 0; u < fit; u++) {
          chars.forEach((c, k) => { const w = widths[k] + (chars.length === 1 ? spare : 0); x -= w; cells.push({ x, w, row, c, y: top0 + row * lineH, lastInUnit: k === chars.length - 1, endRow: u === fit - 1 && k === chars.length - 1 }); });
          x -= gap;
        }
      }
      // a name too long for the biggest line: step the size down until it fits
      if (unit > W - margin * 2 && nb.size > 0) { nb.size--; store.save(); syncSize(); return layout(); }
    }
    perPage = Math.max(1, cells.length);
    dirty = true;
  }
  const pageOf = i => Math.floor(i / perPage);
  const cellAt = i => cells[i % perPage];
  const origin = c => [c.x + (c.w - STROKES[c.c].w * scale) / 2, c.y - Y0 * scale];

  // ---------- drawing ----------
  function path(pts, ox, oy, k) {
    ctx.beginPath(); ctx.moveTo(ox + pts[0][0] * k, oy + pts[0][1] * k);
    if (pts.length === 1) ctx.lineTo(ox + pts[0][0] * k + .1, oy + pts[0][1] * k);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(ox + pts[i][0] * k, oy + pts[i][1] * k);
    ctx.stroke();
  }
  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let r = 0; r < rowsN; r++) {              // two writing lines per row, like a first-grade notebook
      const y = top0 + r * lineH, yt = y + (TOP - Y0) * scale, yb = y + (BASE - Y0) * scale;
      ctx.fillStyle = 'rgba(47,111,237,.05)'; ctx.fillRect(0, yt, W, yb - yt);
      ctx.lineWidth = 1.5; ctx.strokeStyle = '#A9C4F0'; line(yt);
      ctx.lineWidth = 2.5; ctx.strokeStyle = '#6E9BE8'; line(yb);
    }
    if (free) { for (const s of freeInk) { ctx.strokeStyle = s.c; ctx.lineWidth = s.w; path(s.p, 0, 0, 1); } return; }
    const p0 = pageOf(cur) * perPage;
    cells.forEach((c, i) => {
      const n = p0 + i, [ox, oy] = origin(c), L = letterOf(c.c);
      if (n < cur) {
        ctx.strokeStyle = key === 'name' ? L.color : color; ctx.lineWidth = Math.max(3, scale * 0.045);
        for (const s of written[n]) path(s, ox, oy, scale);
        return;
      }
      if (nb.help || n === cur && misses > 0) {     // pale letter to trace; it fades along the page
        const fade = misses && n === cur ? 1 : Math.max(.35, 1 - c.row * .3);
        ctx.strokeStyle = `rgba(90,110,150,${.24 * fade})`; ctx.lineWidth = Math.max(3, scale * 0.05);
        for (const s of STROKES[c.c].strokes) path(s, ox, oy, scale);
      }
      if (n === cur) {
        ctx.strokeStyle = '#FFC21A'; ctx.lineWidth = 3; ctx.fillStyle = 'rgba(255,210,63,.16)';
        ctx.beginPath(); ctx.roundRect(c.x + 3, c.y + 3, c.w - 6, lineH - 6, 12); ctx.fill(); ctx.stroke();
        if (nb.help && !ink.length && !demo) {      // green dot: start here
          const [sx, sy] = STROKES[c.c].strokes[0][0];
          ctx.fillStyle = '#2E9E5B'; ctx.beginPath(); ctx.arc(ox + sx * scale, oy + sy * scale, Math.max(5, scale * .03), 0, 7); ctx.fill();
        }
        ctx.strokeStyle = '#1F2A44'; ctx.lineWidth = Math.max(3, scale * 0.045);
        for (const s of ink) path(s, ox, oy, scale);
        if (demo) {
          ctx.strokeStyle = color; ctx.lineWidth = Math.max(3, scale * .05);
          let left = demo.k;
          for (const s of STROKES[c.c].strokes) { if (left <= 0) break; const m = Math.max(1, Math.ceil(Math.min(1, left) * s.length)); path(s.slice(0, m), ox, oy, scale); if (left < 1) { const e = s[m - 1]; ctx.fillStyle = '#2E9E5B'; ctx.beginPath(); ctx.arc(ox + e[0] * scale, oy + e[1] * scale, Math.max(6, scale * .035), 0, 7); ctx.fill(); } left--; }
        }
      }
    });
  }
  function line(y) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  function loop(t) {
    if (!alive) return;
    if (demo) {
      demo.t0 ??= t; const n = STROKES[cellAt(cur).c].strokes.length;
      demo.k = (t - demo.t0) / 850; dirty = true;
      if (demo.k > n + .6) demo = null;
    }
    if (dirty && W) { dirty = false; draw(); }
    raf = requestAnimationFrame(loop);
  }

  // ---------- writing ----------
  let penSeen = false, activeId = null;
  const at = e => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
  canvas.addEventListener('pointerdown', e => {
    if (e.pointerType === 'pen') penSeen = true;
    if (activeId !== null || turn || (penSeen && e.pointerType === 'touch')) return;     // a resting palm next to an Apple Pencil is ignored
    const p = at(e);
    if (free) { drawing = { c: pen, w: Math.max(3, scale * .04), p: [p] }; freeInk.push(drawing); }
    else {
      const c = cellAt(cur), g = Math.max(18, c.w * .25);
      if (p[0] < c.x - g || p[0] > c.x + c.w + g || p[1] < c.y - g || p[1] > c.y + lineH + g) { cue(); return; }
      demo = null; clearTimeout(judgeTimer);
      const [ox, oy] = origin(c);
      drawing = { p: [[(p[0] - ox) / scale, (p[1] - oy) / scale]] }; ink.push(drawing.p);
    }
    activeId = e.pointerId; try { canvas.setPointerCapture(e.pointerId); } catch {}
    dirty = true;
  });
  canvas.addEventListener('pointermove', e => {
    if (e.pointerId !== activeId || !drawing) return;
    const evs = (e.getCoalescedEvents && e.getCoalescedEvents()) || [];
    const o = free ? [0, 0] : origin(cellAt(cur)), k = free ? 1 : scale;
    for (const v of evs.length ? evs : [e]) { const p = at(v); drawing.p.push([(p[0] - o[0]) / k, (p[1] - o[1]) / k]); }
    dirty = true;
  });
  const up = e => {
    if (e.pointerId !== activeId) return;
    activeId = null; drawing = null;
    if (!free) judge();
  };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);

  let lastCue = 0;
  function cue() { const t = Date.now(); if (t - lastCue > 2500) { lastCue = t; audio.sfx('tap'); } demo = null; const s = canvas.style; s.animation = 'none'; void canvas.offsetWidth; s.animation = ''; dirty = true; }

  function judge() {
    const c = cellAt(cur);
    const need = STROKES[c.c].strokes.length;
    const m = matchInk(ink, STROKES[c.c].strokes, (store.get().settings.tolerance || 1) * (misses > 1 ? 1.35 : 1),
      Object.keys(STROKES).filter(k => k !== c.c).map(k => STROKES[k].strokes));
    if (m.ok && c.c === 'ה' && leftGap(ink) < .02) m.ok = false;      // closed on the left: that's a ח
    if (m.ok && c.c === 'ח' && leftGap(ink) > .06) m.ok = false;      // open on the left: that's a ה
    if (m.ok && (ink.length >= need || m.full)) return accept(true);
    // not there yet: leave time to add the missing strokes, then look again
    clearTimeout(judgeTimer);
    judgeTimer = setTimeout(() => {
      if (!alive || activeId !== null || !ink.length) return;
      if (m.ok) return accept(true);
      if (m.length < .5) return;                    // only a small mark so far – keep waiting
      misses++;
      if (misses >= 4) return accept(false);        // enough tries: move on, no dead end
      ink = []; audio.sfx('oops'); dirty = true;
      if (misses === 1) audio.say('tryAgain'); else showMe();
    }, 1700);
  }

  function accept(good) {
    clearTimeout(judgeTimer);
    const c = cellAt(cur);
    written[cur] = ink; ink = []; misses = 0; demo = null; cur++; dirty = true;
    audio.sfx('pop');
    if (!c.lastInUnit) return;
    count = store.countWritten(key); showCount();
    const session = count - startCount, r = count % GOAL || GOAL;
    if (letter && count % 10 === 0) store.record(key, 'write', good);
    if (r % 10 === 0) { store.addStars(1); flyStar(badge, 1); setTimeout(refreshStars, 900); }
    if (r === GOAL) { confetti({ count: 140 }); audio.sfx('win'); store.addStars(5); setTimeout(refreshStars, 900); audio.say('nb100'); }
    else if (MILESTONES[r]) { confetti({ count: 50 }); audio.say(MILESTONES[r]); }
    else if (session === 30) audio.say('nbRest');
    else if (c.endRow) { audio.sfx('good'); audio.say('nbLine'); }
    else if (session % 4 === 0) audio.say(audio.praiseKey('write'));
    if (cur % perPage === 0) turnPage();
  }
  function turnPage() {                             // show the full page for a moment, then flip it
    turn = 1; cur--; draw(); cur++; dirty = false;
    paper.classList.add('turning'); audio.sfx('whoosh');
    setTimeout(() => { dirty = true; }, 420);
    setTimeout(() => { turn = 0; paper.classList.remove('turning'); }, 840);
  }
  function showMe() { if (activeId !== null) return; clearTimeout(judgeTimer); ink = []; demo = { k: 0 }; dirty = true; audio.say('nbShow'); }

  const ro = new ResizeObserver(layout); ro.observe(paper);
  syncSize(); layout();
  raf = requestAnimationFrame(loop);
  audio.say(intro).then(ok => { if (ok && alive && !free && !ink.length && !written.length && count === 0) showMe(); });
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) window.__nb = { cell: () => { const c = cellAt(cur); return { ...c, o: origin(c), scale, cur, perPage, rowsN, ink: ink.length, misses }; }, strokes: STROKES };
  return () => { alive = false; clearTimeout(judgeTimer); cancelAnimationFrame(raf); ro.disconnect(); };
}
