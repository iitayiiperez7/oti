// Small DOM + effects helpers shared by all screens.
import { sfx } from './audio.js';

export function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'style' && typeof v === 'object') {
      for (const [p, val] of Object.entries(v)) {
        if (val == null || val === '') continue;
        if (p.startsWith('--')) el.style.setProperty(p, val); else el.style[p] = val;
      }
    }
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k === 'html') el.innerHTML = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat()) {
    if (c == null || c === false) continue;
    el.append(c.nodeType ? c : document.createTextNode(String(c)));
  }
  return el;
}

// Tap handler that fires on pointerup (fast on iOS) and plays a click.
export function onTap(el, fn, { sound = 'tap' } = {}) {
  let down = false;
  el.addEventListener('pointerdown', e => { down = true; el.classList.add('is-pressed'); });
  el.addEventListener('pointerleave', () => { down = false; el.classList.remove('is-pressed'); });
  el.addEventListener('pointercancel', () => { down = false; el.classList.remove('is-pressed'); });
  el.addEventListener('pointerup', e => {
    el.classList.remove('is-pressed');
    if (!down) return; down = false;
    if (sound) sfx(sound);
    fn(e);
  });
  // keyboard access for parents/testing
  el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(e); } });
  if (!el.hasAttribute('tabindex') && el.tagName !== 'BUTTON') el.setAttribute('tabindex', '0');
  return el;
}

export function btn(content, fn, cls = '', attrs = {}) {
  const b = h('button', { class: 'btn ' + cls, type: 'button', ...attrs }, content);
  onTap(b, fn);
  return b;
}

export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const sample = a => a[Math.floor(Math.random() * a.length)];
export const wait = ms => new Promise(r => setTimeout(r, ms));
export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// Illustration for a vocabulary word (falls back to the written word if the image is missing).
export function wordPic(word, cls = '') {
  const img = h('img', { class: 'pic-img ' + cls, src: `img/w/${word.id}.jpg`, alt: '', draggable: 'false', decoding: 'async' });
  img.addEventListener('error', () => {
    const f = h('span', { class: 'pic-fallback ' + cls }, word.w.replace(/[֑-ׇ]/g, ''));
    img.replaceWith(f);
  }, { once: true });
  return img;
}

// ---------- Confetti (canvas, hand-rolled) ----------
export function confetti({ count = 90, duration = 1800 } = {}) {
  if (reducedMotion()) return;
  const c = h('canvas', { class: 'confetti' });
  document.body.append(c);
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const W = c.width = innerWidth * dpr, H = c.height = innerHeight * dpr;
  const ctx = c.getContext('2d');
  const colors = ['#E63956', '#FFD23F', '#2F6FED', '#2E9E5B', '#8A5CF6', '#F2780C', '#0E9F94'];
  const parts = Array.from({ length: count }, () => ({
    x: W / 2 + (Math.random() - .5) * W * .3, y: H * .45,
    vx: (Math.random() - .5) * 26 * dpr, vy: (-Math.random() * 22 - 8) * dpr,
    r: (6 + Math.random() * 8) * dpr, a: Math.random() * 6, va: (Math.random() - .5) * .4,
    c: colors[Math.floor(Math.random() * colors.length)], shape: Math.random() < .5 ? 0 : 1,
  }));
  const t0 = performance.now();
  (function frame(t) {
    const k = (t - t0) / duration;
    ctx.clearRect(0, 0, W, H);
    for (const p of parts) {
      p.vy += 0.9 * dpr; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.a += p.va;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.globalAlpha = Math.max(0, 1 - k * k);
      ctx.fillStyle = p.c;
      if (p.shape) ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); else { ctx.beginPath(); ctx.arc(0, 0, p.r / 2.2, 0, 7); ctx.fill(); }
      ctx.restore();
    }
    if (k < 1) requestAnimationFrame(frame); else c.remove();
  })(t0);
}

// Star(s) fly from an element to the star counter.
export function flyStar(fromEl, n = 1) {
  const target = document.querySelector('.starcount');
  if (!fromEl || !target || reducedMotion()) return;
  const a = fromEl.getBoundingClientRect(), b = target.getBoundingClientRect();
  for (let i = 0; i < n; i++) {
    const s = h('div', { class: 'flystar' }, '⭐');
    s.style.left = a.left + a.width / 2 + 'px'; s.style.top = a.top + a.height / 2 + 'px';
    document.body.append(s);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    s.animate([{ transform: 'translate(-50%,-50%) scale(1)' }, { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.6)` }],
      { duration: 700 + i * 120, easing: 'cubic-bezier(.5,-0.3,.6,1)', fill: 'forwards' }).onfinish = () => {
      s.remove(); target.classList.remove('bump'); void target.offsetWidth; target.classList.add('bump'); sfx('star');
    };
  }
}

export function shakeEl(el) {
  el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
}
export function popEl(el) {
  el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
}

export function toast(text) {
  const t = h('div', { class: 'toast', role: 'status' }, text);
  document.body.append(t);
  setTimeout(() => t.classList.add('out'), 2200);
  setTimeout(() => t.remove(), 2700);
}
