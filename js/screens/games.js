// Games hub + practice games. Letter games use only learned letters (spaced review picks weaker
// ones more often). Sound games follow the MoE phonological ladder: rhyme → syllables → first sound → last sound.
import * as store from '../store.js';
import * as audio from '../audio.js';
import { LETTERS, BY_ID, BASE_LETTERS } from '../data.js';
import { VOWELS, syllable } from '../voice-lines.js';
import { WORDS } from '../content.js';
import { go, topbar, refreshStars } from '../nav.js';
import { h, btn, onTap, shuffle, sample, wait, confetti, flyStar, shakeEl, popEl, wordPic } from '../ui.js';
import { askRound, letterOption, pictureOption, replay, setReplay } from '../quiz.js';
import { createMascot } from '../mascot.js';
import { rounds, setDots } from '../rounds.js';
import { LEVEL_GAMES, RUN } from './school-games.js';

const SPECIAL = ['🦄', '🐉', '🌈', '🍦', '🎠', '🦖', '🧁', '🪁', '🎡', '🐙', '🦩', '🍉'];
const ALL_WORDS = WORDS.filter(w => w.first).map(w => ({ ...w, letter: BY_ID[w.first] }));
const SAME_SOUND = [['kaf', 'qof'], ['tet', 'tav'], ['alef', 'ayin'], ['het', 'kaf_s'], ['samekh', 'shin']];
const sameSound = (a, b) => a === b || SAME_SOUND.some(p => p.includes(a) && p.includes(b));
const PAIRS = [['bet', 'kaf'], ['dalet', 'resh'], ['he', 'het'], ['het', 'tav'], ['he', 'tav'], ['vav', 'zayin'], ['vav', 'nun_s'],
  ['gimel', 'nun'], ['samekh', 'mem_s'], ['ayin', 'tsadi'], ['tet', 'mem'], ['kaf', 'pe'], ['dalet', 'kaf_s'], ['vav', 'yod']];
const RHYMES = [['balon', 'limon', 'shaon', 'sabon', 'telefon', 'chalon', 'iton', 'avirom', 'vilon'], ['kof', 'of', 'tof'], ['ner', 'zer'],
  ['tsvaim', 'bgadim', 'tsaatsuim', 'kafkafim'], ['etz', 'chets'], ['otobus', 'sus', 'kaktus'], ['zikit', 'kapit', 'karit', 'mechonit', 'monit'],
  ['chamor', 'tsipor', 'ramzor', 'traktor'], ['tut', 'chanut'], ['degel', 'kaduregel'], ['yam', 'sulam', 'hipopotam'], ['har', 'tsabar', 'davar', 'parpar']];
const WORD = Object.fromEntries(WORDS.map(w => [w.id, { ...w, letter: BY_ID[w.first] || BY_ID[w.last] }]));
const FINAL_OF = { 'כ': 'kaf_s', 'מ': 'mem_s', 'נ': 'nun_s', 'פ': 'pe_s', 'צ': 'tsadi_s' };
const plain = s => s.replace(/[֑-ׇ]/g, '');

export const GAMES = [
  { id: 'balloons', pic: 'balon', e: '🎈', name: 'בלונים', need: 2, skill: 'זיהוי אות לפי שמה', c: '#FFE3E8' },
  { id: 'listen', pic: 'radio', e: '👂', name: 'מה שמעתי?', need: 2, skill: 'שם וצליל של אות', c: '#E3EEFF' },
  { id: 'basket', pic: 'sal', e: '🧺', name: 'סל הצלילים', need: 2, skill: 'צירוף פותח (צליל ראשון)', c: '#FFF1D6' },
  { id: 'memory', pic: 'kubiyot', e: '🃏', name: 'זיכרון', need: 3, skill: 'אות ↔ מילה', c: '#EFE6FF' },
  { id: 'claps', pic: 'tof', e: '🥁', name: 'מחיאות כפיים', need: 0, skill: 'חלוקה להברות', c: '#E2F6E9' },
  { id: 'rhyme', pic: 'gitara', e: '🎵', name: 'מתחרזים', need: 0, skill: 'חריזה', c: '#FFE6F4' },
  { id: 'train', pic: 'rakevet', e: '🚂', name: 'רכבת האותיות', need: 3, skill: 'סדר האלף־בית', c: '#E0F7F5' },
  { id: 'twins', pic: 'kafkafim', e: '👯', name: 'תאומות', need: 'pair', skill: 'אותיות דומות', c: '#FFEBDD' },
  { id: 'last', pic: 'derech', e: '🏁', name: 'צליל הסוף', need: 4, skill: 'עיצור סוגר', c: '#E9F0FF' },
  { id: 'read', pic: 'sefer', e: '📖', name: 'קוראים!', need: 8, skill: 'קריאת צירופים (כיתה א׳)', c: '#FFF6C9' },
];

// The hub is split by school topic. Items starting with '@' open another screen.
const SECTIONS = [
  { name: 'אותיות', c: '#2F6FED', games: ['abc', 'hunt', 'balloons', 'listen', 'memory', 'train', 'twins'] },
  { name: 'צלילים', c: '#D63A9C', games: ['samesound', 'combo', 'shinsin', 'dagesh', 'basket', 'last'] },
  { name: 'אותיות סופיות', c: '#F2780C', games: ['fmatch', 'fgap', 'fsound', 'fbasket', 'fgate'] },
  { name: 'ניקוד וקריאה', c: '#7B4FE0', games: ['@nikud', 'vname', 'vhouse', 'readword', 'read'] },
  { name: 'הברות וחרוזים', c: '#2E9E5B', games: ['sylbuild', 'sylphone', 'claps', 'rhyme'] },
  { name: 'כתיבה', c: '#0E9F94', games: ['@notebook', '@myname'] },
];
const SCREENS = {
  '@nikud': { id: '@nikud', name: 'פרק הניקוד', art: 'אָ', c: '#EFE6FF', need: 0 },
  '@notebook': { id: '@notebook', name: 'המחברת שלי', art: '✏️', c: '#E0F7F5', need: 0 },
  '@myname': { id: '@myname', name: 'השם שלי', pic: 'michchol', e: '✏️', c: '#FFE8EC', need: 0 },
};
const ALL_GAMES = [...GAMES, ...LEVEL_GAMES];
const gameOf = id => SCREENS[id] || ALL_GAMES.find(g => g.id === id);

function learnedIds() { return store.learned().map(l => l.id); }
function twinPairs() { const ids = learnedIds(); return PAIRS.filter(([a, b]) => ids.includes(a) && ids.includes(b)); }
function isOpen(g) {
  if (store.get().settings.open) return true;
  if (g.need === 'pair') return twinPairs().length > 0;
  return store.learned().length >= g.need;
}

export default function games(el, params = {}) {
  if (params.game) {
    const g = gameOf(params.game);
    if (g.levels && !params.level) return pickLevel(el, g);
    return play(el, params.game, params.level);
  }
  el.append(topbar({}));
  const list = h('div', { class: 'games-hub' });
  el.append(list);
  for (const s of SECTIONS) {
    const grid = h('div', { class: 'games-grid' });
    list.append(h('h2', { class: 'games-title', style: { '--c': s.c } }, s.name), grid);
    for (const id of s.games) grid.append(gameCard(gameOf(id)));
  }
  if (lastScroll) requestAnimationFrame(() => { list.scrollTop = lastScroll; });
  list.addEventListener('scroll', () => { lastScroll = list.scrollTop; }, { passive: true });
  audio.say('letsPlay');
}
let lastScroll = 0;

function gameCard(g) {
  const open = isOpen(g);
  const art = g.art ? h('span', { class: 'ge ge-art', 'aria-hidden': 'true' }, g.art)
    : h('img', { class: 'ge-img', src: `img/w/${g.pic}.jpg`, alt: '', loading: 'lazy', onerror: e => e.target.replaceWith(h('span', { class: 'ge', 'aria-hidden': 'true' }, g.e)) });
  const card = h('button', { class: 'game-card' + (open ? '' : ' locked'), style: { '--c': g.c }, 'aria-label': g.name }, art, h('b', {}, g.name));
  if (g.levels) card.append(h('span', { class: 'lvl-pips', 'aria-hidden': 'true' }, ...[1, 2, 3].map(l => h('i', { class: store.levelStars(g.id, l) ? 'on' : '' }))));
  onTap(card, () => {
    if (!open) { shakeEl(card); audio.say('locked'); return; }
    if (g.id[0] === '@') go(g.id.slice(1)); else go('games', { game: g.id });
  });
  return card;
}

// ---------- level picker: three open levels, the next suggested one glows ----------
function pickLevel(el, g) {
  el.append(topbar({ onHome: () => go('games'), replay: () => audio.say('pickLevel') }));
  const next = [1, 2, 3].find(l => !store.levelStars(g.id, l)) || 3;
  const row = h('div', { class: 'row levels' }, ...[1, 2, 3].map(l => {
    const n = store.levelStars(g.id, l);
    const b = h('button', { class: `level-btn l${l}` + (l === next ? ' next' : ''), 'aria-label': `שלב ${l}` },
      h('b', {}, String(l)), h('span', { class: 'level-stars', 'aria-hidden': 'true' }, ...[1, 2, 3].map(k => h('i', { class: k <= n ? '' : 'off' }, '⭐'))));
    onTap(b, () => { popEl(b); go('games', { game: g.id, level: l }); });
    return b;
  }));
  el.append(h('div', { class: 'stage' }, h('h2', { class: 'level-title' }, g.name), row));
  audio.say('pickLevel');
}

// ---------- shared round runner ----------
function play(el, id, level) {
  const g = gameOf(id);
  const dots = h('div', { class: 'round-dots', 'aria-hidden': 'true' });
  el.append(topbar({ onHome: () => go('games'), replay: () => replay(), middle: dots }));
  const stage = h('div', { class: 'stage' });
  el.append(stage);
  const ctx = { el, stage, dots, alive: true, mistakes: 0, total: 0, level };
  const run = { balloons, listen, basket, memory, claps, rhyme, train, twins, last, read, ...RUN }[id];
  run(ctx).then(() => ctx.alive && finish(ctx, g)).catch(e => console.error(e));
  return () => { ctx.alive = false; ctx.cleanup && ctx.cleanup(); document.querySelectorAll('.overlay:not(.tired)').forEach(o => o.remove()); };
}

async function finish(ctx, g) {
  const acc = ctx.total ? 1 - ctx.mistakes / (ctx.total * 2) : 1;
  const stars = acc > 0.85 ? 3 : acc > 0.6 ? 2 : 1;
  store.addStars(stars);
  if (ctx.level) store.saveLevel(g.id, ctx.level, stars);
  const s = store.get();
  s.games = (s.games || 0) + 1;
  let special = null;
  if (Math.random() < 0.25) {            // occasional surprise – unexpected rewards don't undermine motivation
    s.special = s.special || [];
    const left = SPECIAL.filter(x => !s.special.includes(x));
    if (left.length) { special = sample(left); s.special.push(special); }
  }
  store.save();
  const m = createMascot({ size: 150, wearing: store.wearing() }); m.mood('happy');
  const starsEl = h('div', { class: 'reward-stars' }, ...[1, 2, 3].map(k => h('span', { class: k <= stars ? '' : 'off', style: { animationDelay: k * 0.25 + 's' } }, '⭐')));
  const ov = h('div', { class: 'overlay' }, starsEl, m.el,
    special ? h('div', { class: 'sticker', style: { width: '150px', '--rot': '5deg' } }, h('span', { class: 'se' }, special)) : '',
    h('div', { class: 'row' },
      btn(h('span', { 'aria-hidden': 'true' }, '🔁'), () => { ov.remove(); go('games', { game: g.id, level: ctx.level }); }, 'sun round', { 'aria-label': 'שוב' }),
      ctx.level && ctx.level < 3 ? btn(h('span', { class: 'next-arrow', 'aria-hidden': 'true' }, '◀'), () => { ov.remove(); go('games', { game: g.id, level: ctx.level + 1 }); }, 'green round', { 'aria-label': 'השלב הבא' }) : '',
      btn(h('span', { 'aria-hidden': 'true' }, '🎮'), () => { ov.remove(); go('games'); }, 'white round', { 'aria-label': 'למשחקים' }),
      btn(h('span', { 'aria-hidden': 'true' }, '🏠'), () => { ov.remove(); go('home'); }, 'white round', { 'aria-label': 'למסלול' })));
  document.body.append(ov);
  confetti(); audio.sfx('win'); flyStar(starsEl, stars); setTimeout(refreshStars, 900);
  await audio.say(['gameDone', ...(special ? [400, 'surprise'] : [])]);
}

function pool(n = 4) {
  const p = store.practicePool(n);
  return p.length ? p : BASE_LETTERS.slice(0, n);
}
function distractorsFor(t, k, { learnedOnly = false } = {}) {
  const ids = learnedIds();
  const sim = (t.similar || []).map(x => BY_ID[x]).filter(x => x && (!learnedOnly || ids.includes(x.id)));
  const rest = shuffle(LETTERS.filter(x => x.id !== t.id && !sameSound(x.id, t.id) && !sim.includes(x) && (ids.includes(x.id) || (!learnedOnly && Math.random() < .25))));
  return shuffle([...sim.slice(0, 1), ...rest]).slice(0, k);
}

// ---------- 🎈 balloons: pop the balloons with the named letter ----------
async function balloons(ctx) {
  const field = h('div', { class: 'balloon-field' });
  ctx.stage.append(field);
  ctx.stage.style.justifyContent = 'stretch';
  const targets = shuffle(pool(3)).slice(0, 2);
  const ids = learnedIds();
  const GOAL = 5;
  for (let ti = 0; ti < targets.length; ti++) {
    const t = targets[ti];
    let popped = 0, wrong = 0;
    const chip = h('div', { class: 'target-chip' }, h('div', { class: 'tile', style: { '--lc': t.color } }, t.ch), h('span', { style: { fontSize: '30px' } }, '🎈'));
    ctx.dots.replaceChildren(chip);
    const prompt = ['balloons', 200, `n_${t.id}`];
    setReplay(() => audio.say(prompt));
    await audio.say(prompt);
    const others = shuffle(LETTERS.filter(x => x.id !== t.id && (ids.includes(x.id) || (t.similar || []).includes(x.id))));
    await new Promise(resolve => {
      const live = new Set();
      let last = 0, raf;
      const spawn = () => {
        const isT = Math.random() < 0.42;
        const l = isT ? t : (others.length ? sample(others) : sample(LETTERS.filter(x => x.id !== t.id)));
        const b = h('div', { class: 'balloon', role: 'button', 'aria-label': l.name, style: { background: isT ? t.color : sample(['#F2780C', '#2F6FED', '#2E9E5B', '#D63A9C', '#7B4FE0', '#0E9F94']) } }, l.ch);
        if (!isT && b.style.background === t.color) b.style.background = '#1B8FD0';
        const W = field.clientWidth, H = field.clientHeight;
        const obj = { b, l, x: 20 + Math.random() * Math.max(10, W - 150), y: H + 20, v: (H / 7.5) * (0.85 + Math.random() * 0.3), wob: Math.random() * 6 };
        b.style.left = obj.x + 'px';
        b.style.transform = `translateY(${obj.y}px)`;
        onTap(b, () => {
          if (b.classList.contains('popped')) return;
          if (l.id === t.id) {
            b.classList.add('popped'); audio.sfx('pop'); popped++; live.delete(obj);
            setTimeout(() => b.remove(), 260);
            store.record(t.id, 'name', true);
            if (popped >= GOAL) { cancelAnimationFrame(raf); live.forEach(o => o.b.remove()); audio.say(audio.praiseKey('found')).then(resolve); }
          } else {
            wrong++; audio.sfx('oops'); shakeEl(b);
            store.record(t.id, 'name', false, l.id);
            audio.say(['thisIs', `n_${l.id}`]);
            obj.v *= 2.4;
          }
        }, { sound: null });
        field.append(b); live.add(obj);
      };
      const tick = (time) => {
        if (!ctx.alive) return;
        const dt = Math.min(0.05, (time - (tick.t || time)) / 1000); tick.t = time;
        if (time - last > 1100 && live.size < 7) { spawn(); last = time; }
        for (const o of live) {
          o.y -= o.v * dt; o.wob += dt * 2;
          o.b.style.transform = `translate(${Math.sin(o.wob) * 10}px, ${o.y}px)`;
          if (o.y < -200) { o.b.remove(); live.delete(o); }
        }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      ctx.cleanup = () => cancelAnimationFrame(raf);
    });
    ctx.total += 1; ctx.mistakes += Math.min(2, Math.floor(wrong / 2));
  }
}

// ---------- 👂 listen: which letter did we hear (name or sound)? ----------
function listen(ctx) {
  const p = pool(5);
  return rounds(ctx, 8, async (i) => {
    const t = p[i % p.length];
    const useSound = !t.final && i % 2 === 1;
    const prompt = useSound ? [`wl_${t.id}`] : ['whichLetter', 200, `n_${t.id}`];
    const row = h('div', { class: 'row' });
    ctx.stage.append(h('div', { class: 'speech', style: { fontSize: '48px' } }, '👂'), row);
    const opts = shuffle([t, ...distractorsFor(t, 2)]).map(x => letterOption(x));
    const r = await askRound(row, { prompt, options: opts, correct: t.id, kind: 'listen', praise: i % 3 === 2,
      onWrong: o => store.record(t.id, useSound ? 'sound' : 'name', false, o.id) });
    if (r.firstTry) store.record(t.id, useSound ? 'sound' : 'name', true);
    return r;
  });
}

// ---------- 🧺 basket: what starts with this letter? (opening sound) ----------
function basket(ctx) {
  const p = pool(4).filter(x => !x.final);
  const letters = p.length ? p : BASE_LETTERS.slice(0, 3);
  let inBasket = 0;
  return rounds(ctx, 8, async (i) => {
    const t = letters[i % letters.length];
    const target = sample(ALL_WORDS.filter(w => w.first === t.id));
    const others = shuffle(ALL_WORDS.filter(w => !w.letter.final && !sameSound(w.letter.id, t.id))).filter((w, k, a) => a.findIndex(q => q.letter.id === w.letter.id) === k).slice(0, 2);
    const head = h('div', { class: 'row' }, h('div', { class: 'tile', style: { '--lc': t.color, '--s': 'clamp(70px,12vmin,110px)' } }, t.ch), h('span', { style: { fontSize: 'clamp(60px,10vmin,90px)' } }, '🧺'), h('b', { style: { fontSize: '34px' } }, String(inBasket)));
    const row = h('div', { class: 'row' });
    ctx.stage.append(head, row);
    const opts = shuffle([target, ...others]).map(w => { const o = pictureOption(w, w.letter, { showWord: false }); o.rightSay = [`ws_${w.id}`]; o.lid = w.letter.id; return o; });
    const r = await askRound(row, { prompt: [`q_${t.id}`], options: opts, correct: target.id, kind: 'sound', praise: false,
      onWrong: o => store.record(t.id, 'sound', false, o.lid) });
    if (r.firstTry) store.record(t.id, 'sound', true);
    inBasket++;
    return r;
  });
}

// ---------- 🃏 memory: match a letter with a picture that starts with it ----------
async function memory(ctx) {
  const pairsN = Math.min(innerWidth > innerHeight ? 4 : 3, Math.max(2, store.learned().length));
  const letters = shuffle(pool(6).filter(x => !x.final && ALL_WORDS.some(w => w.first === x.id))).slice(0, pairsN);
  if (letters.length < 2) letters.push(...BASE_LETTERS.slice(0, 2 - letters.length));
  const cards = shuffle(letters.flatMap(l => { const w = sample(ALL_WORDS.filter(x => x.first === l.id)); return [{ k: l.id, type: 'l', l }, { k: l.id, type: 'w', l, w }]; }));
  const grid = h('div', { class: 'memory-grid', style: { '--cols': cards.length > 6 ? 4 : 3 } });
  ctx.stage.append(grid);
  setReplay(() => audio.say('memory'));
  audio.say('memory');
  let open = [], matched = 0, wrong = 0, lock = false;
  setDots(ctx, letters.length, 0);
  await new Promise(resolve => {
    for (const c of cards) {
      const front = c.type === 'l'
        ? h('div', { class: 'mcard-face mcard-front', style: { color: c.l.color } }, c.l.ch)
        : h('div', { class: 'mcard-face mcard-front pic-face' }, wordPic(c.w));
      const card = h('button', { class: 'mcard', 'aria-label': 'קלף' }, h('div', { class: 'mcard-in' }, h('div', { class: 'mcard-face mcard-back' }, '⭐'), front));
      onTap(card, async () => {
        if (lock || card.classList.contains('open') || card.classList.contains('matched')) return;
        card.classList.add('open'); audio.sfx('whoosh');
        audio.say(c.type === 'l' ? `n_${c.l.id}` : `w_${c.w.id}`);
        open.push({ c, card });
        if (open.length < 2) return;
        lock = true;
        const [a, b] = open; open = [];
        await wait(900);
        if (a.c.k === b.c.k && a.c.type !== b.c.type) {
          a.card.classList.add('matched'); b.card.classList.add('matched');
          audio.sfx('good'); matched++;
          setDots(ctx, letters.length, matched);
          store.record(a.c.k, 'sound', true);
          const w = a.c.w || b.c.w;
          await audio.say([`n_${a.c.l.id}`, 300, `ws_${w.id}`]);
          if (matched === letters.length) { await audio.say('memoryDone'); resolve(); }
        } else {
          wrong++;
          a.card.classList.remove('open'); b.card.classList.remove('open');
        }
        lock = false;
      }, { sound: null });
      grid.append(card);
    }
  });
  ctx.total = letters.length; ctx.mistakes = Math.min(ctx.total * 2, Math.max(0, wrong - letters.length));
}

// ---------- 🥁 claps: how many syllables? ----------
export function syllableCount(w) {
  const chars = [...w];
  let n = 0;
  for (let i = 0; i < chars.length; i++) {
    const c = chars[i];
    if (/[ֱ-ֹֻ]/.test(c) && c !== 'ֹ') n++;               // vowel points (hataf…kubutz), holam counted below
    if (c === 'ֹ') n++;                                       // holam (incl. holam male)
    if (c === 'ּ' && chars[i - 1] === 'ו') {                 // shuruk = vav + dagesh with no vowel on the previous letter
      let j = i - 2; let prevHasVowel = false;
      while (j >= 0 && /[֑-ׇ]/.test(chars[j])) { if (/[ְ-ֻ]/.test(chars[j]) && chars[j] !== 'ְ') prevHasVowel = true; j--; }
      if (!prevHasVowel) n++;
    }
  }
  return Math.max(1, n);
}
function claps(ctx) {
  // skip words whose syllable count is ambiguous in speech (vocal shva, hataf, patach genuva)
  const words = shuffle(ALL_WORDS.filter(w => !/[ְֱֲֳ]/.test(w.w) && !/ַ[חעה]$/.test(w.w))
    .filter((w, k, a) => a.findIndex(q => q.w === w.w) === k).filter(w => { const n = syllableCount(w.w); return n >= 1 && n <= 4; }));
  // balance 1–4 syllable words
  const byN = [1, 2, 3, 4].map(n => words.filter(w => syllableCount(w.w) === n));
  const list = shuffle([...byN[0].slice(0, 2), ...byN[1].slice(0, 2), ...byN[2].slice(0, 2), ...byN[3].slice(0, 2)]);
  return rounds(ctx, list.length, async (i) => {
    const w = list[i];
    const n = syllableCount(w.w);
    const pic = pictureOption(w, w.letter).el;
    const clapsEl = h('div', { class: 'claps', 'aria-live': 'polite' });
    const slot = h('div');
    ctx.stage.append(pic, clapsEl, slot);
    const prompt = ['clapQ', 300, `w_${w.id}`];
    setReplay(() => audio.say(prompt));
    onTap(pic, () => audio.say(`w_${w.id}`), { sound: null });
    await audio.say(prompt);
    let mistakes = 0;
    for (let attempt = 0; attempt < 3; attempt++) {
      if (!ctx.alive) return null;
      const drum = h('button', { class: 'drum', 'aria-label': 'תוף' }, '🥁');
      slot.replaceChildren(drum);
      clapsEl.replaceChildren();
      const count = await new Promise(resolve => {
        let c = 0, timer;
        onTap(drum, () => {
          c++; audio.sfx('pop'); popEl(drum);
          clapsEl.append(h('span', {}, '👏'));
          clearTimeout(timer); timer = setTimeout(() => resolve(c), 1500);
        }, { sound: null });
      });
      drum.disabled = true;
      if (count === n) {
        audio.sfx('good');
        await audio.say([`count${n}`, 300, audio.praiseKey('listen')]);
        return { mistakes };
      }
      mistakes++;
      audio.sfx('oops');
      // model it: say the word, then show the right number of claps one by one
      clapsEl.replaceChildren();
      await audio.say(['together', 200, `w_${w.id}`]);
      for (let k = 0; k < n; k++) { clapsEl.append(h('span', { class: 'pop' }, '👏')); audio.sfx('pop'); audio.say(`count${k + 1}`); await wait(700); }
      await wait(400);
      if (attempt === 2) return { mistakes };
      await audio.say(prompt);
    }
    return { mistakes };
  });
}

// ---------- 🎵 rhyme: what rhymes with ___? ----------
function rhyme(ctx) {
  const fams = shuffle(RHYMES).slice(0, 6);
  return rounds(ctx, fams.length, async (i) => {
    const fam = shuffle(fams[i]);
    const target = WORD[fam[0]], answer = WORD[fam[1]];
    if (!target || !answer) return null;
    const end2 = plain(target.w).slice(-2);
    const seen = new Set([plain(target.w), plain(answer.w)]);
    const others = shuffle(ALL_WORDS.filter(w => plain(w.w).slice(-2) !== end2 && !seen.has(plain(w.w))))
      .filter((w, k, arr) => arr.findIndex(q => plain(q.w) === plain(w.w)) === k).slice(0, 2);
    const top = pictureOption(target, target.letter).el;
    onTap(top, () => audio.say(`w_${target.id}`), { sound: null });
    const row = h('div', { class: 'row' });
    ctx.stage.append(top, row);
    const opts = shuffle([answer, ...others]).map(w => { const o = pictureOption(w, w.letter, { showWord: false }); o.rightSay = [`w_${target.id}`, 200, `w_${w.id}`]; return o; });
    return askRound(row, { prompt: ['rhymeQ', 200, `w_${target.id}`], options: opts, correct: answer.id, kind: 'listen' });
  });
}

// ---------- 🚂 train: which letter is missing in the alphabet train? ----------
function train(ctx) {
  const ab = BASE_LETTERS;
  return rounds(ctx, 6, async () => {
    const len = 4;
    const start = Math.floor(Math.random() * (ab.length - len + 1));
    const seq = ab.slice(start, start + len);
    const gap = 1 + Math.floor(Math.random() * (len - 1));
    const t = seq[gap];
    const trainEl = h('div', { class: 'train' }, h('div', { class: 'car' }, h('span', { style: { fontSize: 'clamp(60px,11vmin,100px)' } }, '🚂')));
    seq.forEach((l, i) => trainEl.append(h('div', { class: 'car' + (i === gap ? ' gap' : '') }, h('div', { class: 'tile', style: { '--lc': l.color } }, l.ch), h('div', { class: 'wheels' }, '⚫⚫'))));
    const row = h('div', { class: 'row' });
    ctx.stage.append(trainEl, row);
    const near = shuffle(ab.filter(x => x !== t && Math.abs(ab.indexOf(x) - ab.indexOf(t)) <= 4 && !seq.includes(x))).slice(0, 2);
    const opts = shuffle([t, ...near]).map(x => letterOption(x));
    const names = seq.flatMap((l, i) => i === gap ? [500] : [`n_${l.id}`, 150]);
    return askRound(row, { prompt: [...names, 300, 'trainQ'], options: opts, correct: t.id, kind: 'found', praise: false,
      onRight: () => audio.say(seq.flatMap(l => [`n_${l.id}`, 100])) });
  });
}

// ---------- 👯 twins: tell look-alike letters apart ----------
function twins(ctx) {
  const pairs = twinPairs();
  return rounds(ctx, 8, async (i) => {
    const [a, b] = pairs[i % pairs.length].map(x => BY_ID[x]);
    const t = Math.random() < .5 ? a : b;
    const row = h('div', { class: 'row' });
    ctx.stage.append(h('div', { class: 'speech', style: { fontSize: '44px' } }, '👯'), row);
    const opts = shuffle([a, b]).map(x => { const o = letterOption(x); o.el.style.setProperty('--s', 'clamp(120px,24vmin,200px)'); return o; });
    const r = await askRound(row, { prompt: i === 0 ? ['twins', 300, `wh_${t.id}`] : [`wh_${t.id}`], options: opts, correct: t.id, kind: 'found', praise: i % 2 === 1,
      onWrong: o => store.record(t.id, 'name', false, o.id) });
    if (r.firstTry) store.record(t.id, 'name', true);
    return r;
  });
}

// ---------- 🔚 last: which letter does the word end with? ----------
function lastLetterOf(w) {
  const p = plain(w.w);
  const ch = p[p.length - 1];
  const fin = LETTERS.find(l => l.final && l.ch === ch);
  return fin || LETTERS.find(l => !l.final && l.ch === ch);
}
function last(ctx) {
  const ids = learnedIds();
  const ok = ALL_WORDS.filter(w => {
    const l = lastLetterOf(w);
    if (!l || ['he', 'alef', 'ayin', 'vav', 'yod'].includes(l.id)) return false;
    if (['bet', 'kaf', 'pe'].includes(l.id)) return false;       // soft endings (v/ch/f) would confuse
    if (/[ַ][חעה]$/.test(w.w)) return false;                   // patach genuva
    const base = l.final ? l.base : l.id;
    return ids.includes(l.id) || ids.includes(base) || store.get().settings.open;
  });
  const list = shuffle(ok).slice(0, 8);
  if (!list.length) return rounds(ctx, 0, async () => null);
  return rounds(ctx, list.length, async (i) => {
    const w = list[i];
    const t = lastLetterOf(w);
    const pic = pictureOption(w, t, { highlight: 'last', showWord: false }).el;
    onTap(pic, () => audio.say(`w_${w.id}`), { sound: null });
    const row = h('div', { class: 'row' });
    ctx.stage.append(pic, row);
    const opts = shuffle([t, ...distractorsFor(t, 2, { learnedOnly: true }).filter(x => x.id !== t.id)]).slice(0, 3).map(x => letterOption(x));
    if (!opts.some(o => o.id === t.id)) opts[0] = letterOption(t);
    return askRound(row, { prompt: ['lastQ', 200, `w_${w.id}`], options: shuffle(opts), correct: t.id, kind: 'sound' });
  });
}

// ---------- 📖 read: consonant + vowel units (first-grade preview) ----------
function read(ctx) {
  const learned = store.learned().filter(l => !l.final && l.id !== 'vav');
  const letters = learned.length >= 3 ? learned : BASE_LETTERS.filter(l => l.id !== 'vav').slice(0, 6);
  const nV = Math.min(VOWELS.length, 1 + Math.floor(Math.max(0, learned.length - 8) / 4));   // add vowels gradually
  const vowels = VOWELS.slice(0, Math.max(1, nV));
  return rounds(ctx, 8, async (i) => {
    const sameLetter = vowels.length > 1 && i % 2 === 1;
    const l = sample(letters), v = sample(vowels);
    let opts;
    if (sameLetter) opts = shuffle(VOWELS.filter(x => x !== v)).slice(0, 2).map(x => [l, x]);
    else opts = shuffle(letters.filter(x => x !== l && !sameSound(x.id, l.id))).slice(0, 2).map(x => [x, v]);
    const all = shuffle([[l, v], ...opts]);
    const row = h('div', { class: 'row' });
    ctx.stage.append(h('div', { class: 'speech', style: { fontSize: '44px' } }, '📖'), row);
    const options = all.map(([L, V]) => {
      const txt = syllable(L, V);
      const el = h('button', { class: 'syl', 'aria-label': txt }, txt);
      return { id: `${L.id}_${V.id}`, el, wrongSay: [`sy_${L.id}_${V.id}`] };
    });
    return askRound(row, { prompt: i === 0 ? ['readQ', 300, `sy_${l.id}_${v.id}`] : [`sy_${l.id}_${v.id}`], options, correct: `${l.id}_${v.id}`, kind: 'listen', praise: i % 2 === 0 });
  });
}
