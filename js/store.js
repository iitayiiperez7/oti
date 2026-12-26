// Progress + settings (localStorage) and parent voice recordings (IndexedDB).
import { LETTERS, BY_ID } from './data.js';
import { WORLDS } from './content.js';

const KEY = 'oti.v1';
const today = () => new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD

const DEFAULT = () => ({
  v: 1,
  profile: { name: '', gender: 'm', setup: false },
  settings: { voice: 'pack', sfx: true, rate: 1, open: false, weekLetter: null, dailyLimit: 0, finals: true, order: 'worlds', nameFirst: false, tolerance: 1 },
  stars: 0,
  letters: {},
  stickers: [],
  closet: { owned: [], wearing: null },
  confusions: {},
  daily: { date: today(), seconds: 0, chest: false, extra: 0 },
  log: {},
  games: 0,
  levels: {},   // game id -> { level: best stars }
  nikud: {},    // niqqud sign id -> true when its lesson is done
  notebook: { counts: {}, size: 2, help: true },   // writing notebook: letter id -> how many times it was written
});

let state = load();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return deepMerge(DEFAULT(), JSON.parse(raw));
  } catch {}
  return DEFAULT();
}
function deepMerge(base, over) {
  for (const k of Object.keys(over || {})) {
    if (over[k] && typeof over[k] === 'object' && !Array.isArray(over[k]) && base[k] && typeof base[k] === 'object' && !Array.isArray(base[k])) {
      base[k] = deepMerge(base[k], over[k]);
    } else base[k] = over[k];
  }
  return base;
}
let saveTimer;
export function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} }, 150);
}
export function get() { return state; }
export function reset() { state = DEFAULT(); try { localStorage.removeItem(KEY); } catch {} save(); }
export function exportJSON() { return JSON.stringify(state); }

// Ask the browser to keep our data (installed PWAs on iOS are not evicted).
try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch {}

// ---------- Journey: worlds (themes) with their letters ----------
// Default order follows Israeli first-grade programs (stretchable sounds first, no look-alike or
// same-sound letters in the same world, each final letter right after its base letter).
export { WORLDS };
const ALPHABET = ['alef', 'bet', 'gimel', 'dalet', 'he', 'vav', 'zayin', 'het', 'tet', 'yod', 'kaf', 'kaf_s', 'lamed', 'mem', 'mem_s',
  'nun', 'nun_s', 'samekh', 'ayin', 'pe', 'pe_s', 'tsadi', 'tsadi_s', 'qof', 'resh', 'shin', 'tav'];
export const ALPHABET_ORDER = ALPHABET;
const NAME_WORLD = { id: 'myname', name: 'הַשֵּׁם שֶׁלִּי', color: '#E63956', bg: ['#FFE0EC', '#FFB3CF'] };

const FINAL_OF = { 'ך': 'kaf_s', 'ם': 'mem_s', 'ן': 'nun_s', 'ף': 'pe_s', 'ץ': 'tsadi_s' };
export function nameLetters() {
  const name = (state.profile.name || '').replace(/[^\u05D0-\u05EA]/g, '');
  const ids = [];
  for (const ch of name) {
    const l = FINAL_OF[ch] ? BY_ID[FINAL_OF[ch]] : LETTERS.find(x => x.ch === ch && !x.final);
    if (l && !ids.includes(l.id)) ids.push(l.id);
  }
  return ids;
}

// Chapters of the journey: [{ world, letters: [ids] }]
export function chapters() {
  const keep = id => state.settings.finals || !BY_ID[id].final;
  let out;
  if (state.settings.order === 'alphabet') {
    const order = ALPHABET.filter(keep);
    out = WORLDS.map((w, i) => ({ world: w, letters: order.slice(i * 3, i * 3 + 3) })).filter(c => c.letters.length);
  } else {
    out = WORLDS.map(w => ({ world: w, letters: w.letters.filter(keep) }));
  }
  if (state.settings.nameFirst) {
    const nl = nameLetters().filter(keep);
    if (nl.length) {
      out = out.map(c => ({ ...c, letters: c.letters.filter(id => !nl.includes(id)) }));
      out.unshift({ world: NAME_WORLD, letters: nl });
    }
  }
  return out;
}
export function chaptersDone() {
  return chapters().filter(c => c.letters.length && c.letters.every(id => L(id).done)).length;
}
export function chapterOf(id) { return chapters().find(c => c.letters.includes(id)); }

// Mascot outfits unlock as chapters are completed – never bought with stars.
export const CLOSET = [
  { id: 'bow', e: '🎀', slot: 'hat', need: 0 },
  { id: 'cap', e: '🧢', slot: 'hat', need: 1 },
  { id: 'sun', e: '🕶️', slot: 'glasses', need: 2 },
  { id: 'sunhat', e: '👒', slot: 'hat', need: 3 },
  { id: 'crown', e: '👑', slot: 'hat', need: 4 },
  { id: 'tophat', e: '🎩', slot: 'hat', need: 5 },
  { id: 'specs', e: '👓', slot: 'glasses', need: 6 },
  { id: 'grad', e: '🎓', slot: 'hat', need: 7 },
];
export function wearing() {
  const w = state.closet.wearing || {};
  const out = {};
  for (const slot of ['hat', 'glasses']) { const it = CLOSET.find(c => c.id === w[slot]); if (it) out[slot] = it.e; }
  return out;
}
export function setWearing(slot, id) {
  state.closet.wearing = { ...(state.closet.wearing || {}), [slot]: id };
  save();
}

// ---------- Path / unlocking ----------
export function path() {
  return chapters().flatMap(c => c.letters).map(id => BY_ID[id]);
}
export function L(id) {
  if (!state.letters[id]) state.letters[id] = { done: false, stars: 0, name: 0, sound: 0, write: 0, seen: 0, n: 0, ok: 0, days: [] };
  if (!state.letters[id].days) state.letters[id].days = [];
  return state.letters[id];
}
export function isUnlocked(id) {
  if (state.settings.open) return true;
  if (state.settings.weekLetter === id) return true;
  const p = path();
  const i = p.findIndex(l => l.id === id);
  if (i <= 0) return true;
  return !!(state.letters[p[i - 1].id] && state.letters[p[i - 1].id].done) || L(id).done;
}
export function nextLetter() {
  if (state.settings.weekLetter && !L(state.settings.weekLetter).done) return state.settings.weekLetter;
  const p = path();
  const n = p.find(l => !L(l.id).done && isUnlocked(l.id));
  return (n || p[p.length - 1]).id;
}
export function learned() { return path().filter(l => L(l.id).done); }

// ---------- Mastery ----------
// Exponential moving estimate per skill: name (recognition), sound (first sound), write (tracing).
export function record(id, skill, correct, confusedWith) {
  const s = L(id);
  const v = s[skill] || 0;
  s[skill] = correct ? v + (1 - v) * 0.22 : v * 0.75;
  s.n++;
  if (correct) { s.ok++; const d = today(); if (!s.days.includes(d)) { s.days.push(d); if (s.days.length > 10) s.days.shift(); } }
  s.seen = Date.now();
  if (!correct && confusedWith && confusedWith !== id) {
    const k = `${id}>${confusedWith}`;
    state.confusions[k] = (state.confusions[k] || 0) + 1;
  }
  logToday({ letter: id });
  save();
}
export function mastery(id) {
  const s = L(id);
  return (s.name + s.sound + s.write) / 3;
}
// "Known" = lesson done, skills mostly solid, and correct answers on at least two different days.
export function isKnown(id) {
  const s = L(id);
  return s.done && mastery(id) >= 0.6 && s.days.length >= 2;
}
// Pick letters for practice: weaker and less recently seen letters come up more often.
export function practicePool(n = 4) {
  const pool = learned();
  if (!pool.length) return [];
  const now = Date.now();
  const weighted = pool.map(l => {
    const s = L(l.id);
    const days = s.seen ? (now - s.seen) / 864e5 : 3;
    const w = (1.15 - mastery(l.id)) * (1 + Math.min(days, 7) / 2) + Math.random() * 0.35;
    return { l, w };
  }).sort((a, b) => b.w - a.w);
  return weighted.slice(0, n).map(x => x.l);
}
export function topConfusions(limit = 5) {
  return Object.entries(state.confusions).sort((a, b) => b[1] - a[1]).slice(0, limit)
    .map(([k, n]) => { const [a, b] = k.split('>'); return { a: BY_ID[a], b: BY_ID[b], n }; })
    .filter(x => x.a && x.b);
}

// ---------- Game levels ----------
export function levelStars(game, level) { return (state.levels[game] || {})[level] || 0; }
export function saveLevel(game, level, stars) {
  const g = state.levels[game] || (state.levels[game] = {});
  g[level] = Math.max(g[level] || 0, stars); save();
}
export function doneNikud(id) { state.nikud[id] = true; save(); }

// ---------- Writing notebook ----------
export function notebook() { return state.notebook; }
export function countWritten(key) { const c = state.notebook.counts; c[key] = (c[key] || 0) + 1; save(); return c[key]; }

// ---------- Rewards ----------
export function addStars(n) { state.stars += n; save(); }
export function spendStars(n) { if (state.stars < n) return false; state.stars -= n; save(); return true; }
export function completeLetter(id, stars) {
  const s = L(id);
  const first = !s.done;
  s.done = true;
  s.stars = Math.max(s.stars, stars);
  if (!state.stickers.includes(id)) state.stickers.push(id);
  if (state.settings.weekLetter === id) state.settings.weekLetter = null;
  save();
  return first;
}

// ---------- Time + daily ----------
function rollDay() {
  if (state.daily.date !== today()) state.daily = { date: today(), seconds: 0, chest: false, extra: 0 };
}
export function tick(sec) {
  rollDay();
  state.daily.seconds += sec;
  const d = state.log[today()] || (state.log[today()] = { s: 0, letters: [] });
  d.s += sec;
  // keep ~90 days
  const keys = Object.keys(state.log).sort();
  while (keys.length > 90) delete state.log[keys.shift()];
  save();
}
function logToday({ letter }) {
  const d = state.log[today()] || (state.log[today()] = { s: 0, letters: [] });
  if (letter && !d.letters.includes(letter)) d.letters.push(letter);
}
export function timeUp() {
  rollDay();
  const lim = state.settings.dailyLimit;
  return lim > 0 && state.daily.seconds >= (lim + state.daily.extra) * 60;
}
export function chestAvailable() { rollDay(); return !state.daily.chest; }
export function openChest() { rollDay(); state.daily.chest = true; save(); }

// ---------- Parent recordings (IndexedDB) ----------
function db() {
  return new Promise((res, rej) => {
    const r = indexedDB.open('oti-recordings', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('recs');
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
export const recordings = {
  async get(key) {
    try {
      const d = await db();
      return await new Promise(res => {
        const q = d.transaction('recs').objectStore('recs').get(key);
        q.onsuccess = () => res(q.result || null); q.onerror = () => res(null);
      });
    } catch { return null; }
  },
  async set(key, blob) {
    const d = await db();
    return new Promise((res, rej) => {
      const t = d.transaction('recs', 'readwrite'); t.objectStore('recs').put(blob, key);
      t.oncomplete = res; t.onerror = () => rej(t.error);
    });
  },
  async del(key) {
    const d = await db();
    return new Promise(res => { const t = d.transaction('recs', 'readwrite'); t.objectStore('recs').delete(key); t.oncomplete = res; });
  },
  async keys() {
    try {
      const d = await db();
      return await new Promise(res => {
        const q = d.transaction('recs').objectStore('recs').getAllKeys();
        q.onsuccess = () => res(q.result || []); q.onerror = () => res([]);
      });
    } catch { return []; }
  },
};
