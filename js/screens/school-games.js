// First-grade preparation games. Every game has three open levels (ctx.level) and needs no learned letters.
// Topics follow the MoE reading curriculum: alef-bet order, same-sound letters, vowel letters, final letters, niqqud, syllables.
import * as store from '../store.js';
import * as audio from '../audio.js';
import { BY_ID, BASE_LETTERS, FINAL_LETTERS, LETTERS } from '../data.js';
import { WORDS, WORD, plain } from '../content.js';
import { VOWELS, syllable } from '../voice-lines.js';
import { NIKUD, SAME, SYL, SHORT, firstSign } from '../school.js';
import { h, onTap, shuffle, sample, wait, shakeEl, popEl, wordPic } from '../ui.js';
import { askRound, letterOption, pictureOption, setReplay } from '../quiz.js';
import { createMascot } from '../mascot.js';
import { rounds, setDots } from '../rounds.js';

export const LEVEL_GAMES = [
  { id: 'abc', art: 'אבג', name: 'אוספים לפי הסדר', c: '#E3EEFF', skill: 'סדר האלף־בית' },
  { id: 'hunt', pic: 'tsipor', name: 'הציפור מחפשת', c: '#FFF1D6', skill: 'זיהוי אותיות לפי שם' },
  { id: 'samesound', art: 'ט=ת', name: 'אותו צליל', c: '#FFE6F4', skill: 'אותיות שנשמעות אותו דבר' },
  { id: 'combo', art: 'אוֹ', name: 'מחברים צלילים', c: '#FFF6C9', skill: 'צירופים עם י׳ ו־ו׳' },
  { id: 'shinsin', art: 'שׁ שׂ', name: 'שין או שׂין?', c: '#E2F6E9', skill: 'שׁ ימנית ושׂ שמאלית' },
  { id: 'dagesh', art: 'בּ ב', name: 'סוד הנקודה', c: '#EFE6FF', skill: 'ב כ פ, עם נקודה ובלי' },
  { id: 'fmatch', art: 'מ←ם', name: 'רגילה וסופית', c: '#FFEBDD', skill: 'זוגות של אות רגילה וסופית' },
  { id: 'fgap', pic: 'balon', name: 'מי בסוף?', c: '#E0F7F5', skill: 'השלמת אות סופית במילה' },
  { id: 'fsound', pic: 'radio', name: 'שומעים את הסוף', c: '#E3EEFF', skill: 'זיהוי הצליל הסופי' },
  { id: 'fbasket', pic: 'etz', name: 'נגמר באות...', c: '#E2F6E9', skill: 'מילים לפי אות סופית' },
  { id: 'fgate', art: 'נ ן', name: 'רגילה או סופית?', c: '#FFE8EC', skill: 'מתי כותבים אות סופית' },
  { id: 'vname', art: 'אִ', name: 'איפה הניקוד?', c: '#FFF1D6', skill: 'שמות סימני הניקוד' },
  { id: 'vhouse', pic: 'orez', name: 'איך זה מתחיל?', c: '#FFE6F4', skill: 'התנועה בתחילת המילה' },
  { id: 'readword', pic: 'dag', name: 'קוראים מילה', c: '#E0F7F5', skill: 'קריאת מילים מנוקדות' },
  { id: 'sylbuild', pic: 'kubiyot', name: 'בונים מילה', c: '#FFEBDD', skill: 'הרכבת מילה מהברות' },
  { id: 'sylphone', pic: 'telefon', name: 'טלפון שבור', c: '#E3EEFF', skill: 'מיזוג הברות למילה' },
].map(g => ({ ...g, need: 0, levels: 3 }));

// ---------- helpers ----------
const SIN = { id: 'sin', ch: 'שׂ', name: 'שׂין', color: '#D63A9C' };
const letter = id => id === 'sin' ? SIN : BY_ID[id];
const nameKey = id => id === 'sin' ? 'sinName' : `n_${id}`;
const isMark = c => /[֑-ׇ]/.test(c || '');
const V = Object.fromEntries(VOWELS.map(v => [v.id, v]));
const isSinWord = w => /^ש[֑-ׇ]*ׂ/.test(w.w);
const TWINS = [['tet', 'tav'], ['kaf', 'qof'], ['alef', 'ayin', 'he'], ['samekh', 'sin', 'shin'], ['het', 'kaf'], ['bet', 'vav']];
const soundsAlike = (a, b) => a === b || TWINS.some(t => t.includes(a) && t.includes(b));
const cycle = (list, n) => { const out = []; while (out.length < n) out.push(...shuffle(list)); return out.slice(0, n); };
const small = { '--s': 'clamp(76px, 13vmin, 116px)' };

function tileFor(l, style = {}) { return h('div', { class: 'tile', style: { '--lc': l.color, ...style } }, l.ch); }
function letterOpt(id) {
  const o = letterOption(letter(id));
  o.wrongSay = ['thisIs', 150, nameKey(id)];
  return o;
}
function textOpt(id, text, wrongSay, color) {
  return { id, el: h('button', { class: 'syl', style: { color: color || '' }, 'aria-label': text }, text), wrongSay };
}
function picOpt(w, rightSay) {
  const o = pictureOption(w, BY_ID[w.first] || BY_ID[w.last], { showWord: false });
  if (rightSay) o.rightSay = rightSay;
  return o;
}
function picture(w) {
  const el = picOpt(w).el;
  onTap(el, () => { popEl(el); audio.say(`w_${w.id}`); }, { sound: null });
  return el;
}
// The word with one letter replaced by an empty box. at: 'first' | 'last'
function gapWord(w, at) {
  const c = [...w.w];
  let i = at === 'last' ? c.length - 1 : 0;
  if (at === 'last') while (i > 0 && isMark(c[i])) i--;
  let end = i + 1; while (isMark(c[end])) end++;
  const box = h('span', { class: 'gapbox' });
  const el = h('div', { class: 'gapword' }, c.slice(0, i).join(''), box, c.slice(end).join(''));
  return { el, fill(ch, color) { box.textContent = ch; box.style.color = color; box.classList.add('full'); } };
}
const heard = () => h('div', { class: 'speech ear', 'aria-hidden': 'true' }, '👂');
const row = () => h('div', { class: 'row' });
const finalWords = () => WORDS.filter(w => w.last);

// ---------- scattered letters board (shared by abc + hunt) ----------
function scatter(ctx, letters) {
  const strip = h('div', { class: 'abc-strip', 'aria-label': 'אותיות שנאספו' });
  const field = h('div', { class: 'scatter' });
  ctx.stage.classList.add('stage-board');
  ctx.stage.replaceChildren(strip, field);
  const m = createMascot({ size: innerWidth < 600 ? 58 : 84, wearing: store.wearing() });
  m.el.classList.add('scout');
  const order = shuffle(letters);
  const jit = order.map(() => [Math.random() - .5, Math.random() - .5, (Math.random() - .5) * 22]);
  const tiles = new Map();
  order.forEach(l => tiles.set(l.id, h('button', { class: 'tile', style: { '--lc': l.color }, 'aria-label': l.name }, l.ch)));
  field.append(...tiles.values(), m.el);
  let perch = [0.5, 0];                      // waits on the strip, so no letter is hidden
  const place = () => {
    const W = field.clientWidth, H = field.clientHeight;
    if (!W || !H) return;
    const cols = Math.max(3, Math.min(order.length, Math.round(Math.sqrt(order.length * W / H))));
    const rows = Math.ceil(order.length / cols);
    const cw = W / cols, ch = H / rows, s = Math.min(cw, ch, 170) * 0.76;
    order.forEach((l, i) => {
      const t = tiles.get(l.id), r = Math.floor(i / cols), inRow = r === rows - 1 ? order.length - r * cols : cols;
      const x = (W - inRow * cw) / 2 + (i % cols + .5) * cw + jit[i][0] * (cw - s) * .8, y = (r + .5) * ch + jit[i][1] * (ch - s) * .8;
      t.style.setProperty('--s', s + 'px');
      t.style.left = x - s / 2 + 'px'; t.style.top = y - s / 2 + 'px'; t.style.rotate = jit[i][2] + 'deg';
      t._at = [x / W, y / H];
    });
    m.el.style.left = perch[0] * W + 'px'; m.el.style.top = perch[1] * H + 'px';
  };
  const ro = new ResizeObserver(place); ro.observe(field); place();
  const old = ctx.cleanup;
  ctx.cleanup = () => { old && old(); ro.disconnect(); };
  return {
    tiles, strip,
    async collect(l) {                       // the bird flies over, picks the letter and puts it on the strip
      const t = tiles.get(l.id);
      perch = t._at; place(); m.mood('happy');
      t.classList.remove('hint'); t.classList.add('taken');
      strip.append(h('div', { class: 'tile pop', style: { '--lc': l.color } }, l.ch));
      strip.lastChild.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      await wait(430);
      m.mood('idle');
    },
    end() { ctx.stage.classList.remove('stage-board'); ctx.cleanup(); ctx.cleanup = old; },
  };
}

async function abc(ctx) {
  const letters = ctx.level === 1 ? BASE_LETTERS.slice(0, 10) : BASE_LETTERS;
  const idle = ctx.level === 1 ? 5000 : 10000;
  const board = scatter(ctx, letters);
  let i = 0, wrong = 0, missHere = 0, busy = false, timer;
  const help = () => { if (ctx.alive && letters[i]) board.tiles.get(letters[i].id).classList.add('hint'); };
  const arm = () => { clearTimeout(timer); if (ctx.level < 3) timer = setTimeout(() => { help(); if (ctx.level === 1) audio.say('abcNext'); }, idle); };
  const prev = ctx.cleanup; ctx.cleanup = () => { clearTimeout(timer); prev(); };
  setReplay(() => audio.say(i ? [`n_${letters[i - 1].id}`, 200, 'abcNext'] : 'abcQ'));
  audio.say('abcQ').then(arm);
  await new Promise(done => letters.forEach(l => onTap(board.tiles.get(l.id), async () => {
    if (busy || !ctx.alive) return;
    if (l !== letters[i]) {
      wrong++; missHere++; audio.sfx('oops'); shakeEl(board.tiles.get(l.id));
      audio.say(['thisIs', 100, `n_${l.id}`, 250, 'abcNext']);
      if (missHere >= 2) help();
      arm(); return;
    }
    busy = true; i++; missHere = 0;
    audio.sfx('pop'); audio.say(`n_${l.id}`);
    await board.collect(l);
    busy = false;
    if (i === letters.length) done(); else arm();
  }, { sound: null })));
  clearTimeout(timer);
  await audio.say(['abcDone', 200, ...letters.slice(0, 3).map(l => `n_${l.id}`)]);
  board.end();
  ctx.total = Math.ceil(letters.length / 2); ctx.mistakes = Math.min(wrong, ctx.total * 2);
}

async function hunt(ctx) {
  const n = [6, 10, 16][ctx.level - 1];
  const letters = ctx.level === 3 ? [...shuffle(BASE_LETTERS).slice(0, n - 4), ...shuffle(FINAL_LETTERS).slice(0, 4)] : shuffle(BASE_LETTERS).slice(0, n);
  const board = scatter(ctx, letters);
  const order = shuffle(letters);
  let i = 0, wrong = 0, missHere = 0, busy = false;
  const ask = () => audio.say(`wh_${order[i].id}`);
  setReplay(ask);
  audio.say(['huntQ', 250, `wh_${order[0].id}`]);
  await new Promise(done => letters.forEach(l => onTap(board.tiles.get(l.id), async () => {
    if (busy || !ctx.alive) return;
    const t = order[i];
    if (l !== t) {
      wrong++; missHere++; audio.sfx('oops'); shakeEl(board.tiles.get(l.id));
      if (!l.final && !t.final) store.record(t.id, 'name', false, l.id);
      audio.say(['thisIs', 100, `n_${l.id}`, 300, `wh_${t.id}`]);
      if (missHere >= 2) board.tiles.get(t.id).classList.add('hint');
      return;
    }
    busy = true; if (!missHere) store.record(l.id, 'name', true);
    i++; missHere = 0; audio.sfx('good');
    await board.collect(l);
    busy = false;
    if (i === order.length) done(); else ask();
  }, { sound: null })));
  await audio.say(audio.praiseKey('found'));
  board.end();
  ctx.total = Math.ceil(n / 2); ctx.mistakes = Math.min(wrong, ctx.total * 2);
}

// ---------- same sound ----------
function samesound(ctx) {
  const pairs = cycle(SAME, 8);
  const wordsOf = id => id === 'sin' ? WORDS.filter(isSinWord) : WORDS.filter(w => w.first === id);
  return rounds(ctx, 8, async i => {
    const p = pairs[i];
    if (ctx.level === 1) {
      const [a, b] = Math.random() < .5 ? [p.a, p.b] : [p.b, p.a];
      const others = shuffle(BASE_LETTERS.filter(l => !soundsAlike(l.id, a) && !soundsAlike(l.id, b))).slice(0, 2).map(l => l.id);
      const opts = shuffle([b, ...others]).map(letterOpt);
      opts.find(o => o.id === b).rightSay = [nameKey(a), 100, nameKey(b), 150, 'sameYes'];
      const r = row(); ctx.stage.append(tileFor(letter(a)), r);
      return askRound(r, { prompt: [...(i === 0 ? ['sameIntro', 300] : []), 'sameQ', 100, nameKey(a)], options: opts, correct: b, praise: false });
    }
    const t = Math.random() < .5 ? p.a : p.b;
    const w = sample(wordsOf(t));
    const opts = shuffle([p.a, p.b]).map(letterOpt);
    const r = row();
    let gap = null;
    if (ctx.level === 3) gap = gapWord(w, 'first');
    ctx.stage.append(picture(w), gap ? gap.el : h('div', { class: 'gapword' }, w.w), r);
    const res = await askRound(r, { prompt: ['startQ', 100, `w_${w.id}`], options: opts, correct: t, kind: 'sound',
      onRight: () => gap && gap.fill(letter(t).ch, letter(t).color) });
    return res;
  });
}

function shinsin(ctx) {
  const list = shuffle([...cycle(WORDS.filter(isSinWord), 4), ...cycle(WORDS.filter(w => w.first === 'shin'), 4)]);
  return rounds(ctx, 8, async i => {
    const intro = i === 0 ? ['shinIntro', 300] : [];
    const r = row();
    if (ctx.level === 3) {
      const w = list[i], t = isSinWord(w) ? 'sin' : 'shin';
      ctx.stage.append(picture(w), r);
      const opts = [textOpt('shin', 'שׁ', ['s_shin'], BY_ID.shin.color), textOpt('sin', 'שׂ', ['s_samekh'], SIN.color)];
      opts.forEach(o => { o.rightSay = [`ws_${w.id}`]; });
      return askRound(r, { prompt: [...intro, 'startQ', 100, `w_${w.id}`], options: opts, correct: t, praise: false });
    }
    const v = ctx.level === 1 ? V.a : sample(VOWELS), t = Math.random() < .5 ? 'shin' : 'sin';
    const key = id => `sy_${id === 'sin' ? 'samekh' : 'shin'}_${v.id}`;
    ctx.stage.append(heard(), r);
    const opts = ['shin', 'sin'].map(id => textOpt(id, 'ש' + (id === 'sin' ? 'ׂ' : 'ׁ') + v.mark, [key(id)], letter(id).color));
    return askRound(r, { prompt: [...intro, ...(i < 2 ? ['whatHeard', 200] : []), key(t)], options: opts, correct: t, kind: 'listen', praise: i % 2 === 1 });
  });
}

function dagesh(ctx) {
  const ids = [['bet'], ['bet', 'kaf'], ['bet', 'kaf', 'pe']][ctx.level - 1];
  const SOFT = { bet: 'vav', kaf: 'het', pe: 'fe' };
  return rounds(ctx, 8, async i => {
    const l = BY_ID[ids[i % ids.length]];
    const vs = shuffle(VOWELS).slice(0, ctx.level === 3 ? 2 : 1);
    const make = (hard, v) => { const key = `sy_${hard ? l.id : SOFT[l.id]}_${v.id}`; return { ...textOpt(key, l.ch + (hard ? 'ּ' : '') + v.mark, [key], hard ? l.color : '#4A5677') }; };
    const opts = shuffle(vs.flatMap(v => [make(true, v), make(false, v)]));
    const t = sample(opts), r = row();
    ctx.stage.append(heard(), r);
    return askRound(r, { prompt: [...(i === 0 ? ['dageshIntro', 300] : []), ...(i < 2 ? ['whatHeard', 200] : []), t.id], options: opts, correct: t.id, kind: 'listen', praise: i % 2 === 1 });
  });
}

// ---------- vowel letters: letter + yod / vav makes a new sound ----------
const HELPERS = [{ v: 'i', t: 'י' }, { v: 'o', t: 'וֹ' }, { v: 'u', t: 'וּ' }];
async function combo(ctx) {
  if (ctx.level === 1) {
    const cards = HELPERS.map(x => h('div', { class: 'syl combo-card' }, syllable(BY_ID.alef, V[x.v])));
    const skip = h('button', { class: 'btn green round', 'aria-label': 'הבא' }, h('span', { class: 'next-arrow', 'aria-hidden': 'true' }, '◀'));
    ctx.stage.replaceChildren(h('div', { class: 'row' }, ...cards), skip);
    setReplay(() => {});
    let go; const skipped = new Promise(r => { go = r; });
    onTap(skip, () => go());
    const talk = (async () => {
      if (!await audio.say(['comboIntro', 200])) return;
      for (const [i, k] of ['comboI', 'comboO', 'comboU'].entries()) {
        cards.forEach((c, j) => c.classList.toggle('on', i === j));
        if (!await audio.say([k, 250])) return;
      }
    })();
    await Promise.race([skipped, talk]);
  }
  const letters = cycle(BASE_LETTERS.filter(l => !['vav', 'yod', 'alef', 'ayin', 'he'].includes(l.id)), 8);
  const vs = cycle(HELPERS, 9);
  return rounds(ctx, 8, async i => {
    const l = ctx.level === 1 ? BY_ID.alef : letters[i];
    const x = vs[i], key = `sy_${l.id}_${x.v}`, whole = syllable(l, V[x.v]);
    const base = whole.replace(/י$|וֹ$|וּ$/, '');
    const build = h('div', { class: 'combo-build' }), a = h('div', { class: 'syl' }), b = h('div', { class: 'syl empty' });
    build.append(a, b);
    const prompt = ['comboQ', 200, key];
    let extra = 0;
    ctx.stage.append(build);
    if (ctx.level === 3) {
      a.classList.add('empty');
      const r0 = row(); ctx.stage.append(r0);
      const others = shuffle(BASE_LETTERS.filter(o => !soundsAlike(o.id, l.id) && o.id !== 'vav' && o.id !== 'yod')).slice(0, 2);
      const first = await askRound(r0, { prompt, options: shuffle([l, ...others]).map(o => letterOption(o)), correct: l.id, praise: false });
      extra = first.mistakes; r0.remove(); a.classList.remove('empty');
    }
    a.textContent = base.replace(/ִ/, ''); a.style.color = l.color;
    const r = row(); ctx.stage.append(r);
    const opts = HELPERS.map(o => textOpt(o.v, o.t, [`sy_${l.id}_${o.v}`]));
    const res = await askRound(r, { prompt, options: opts, correct: x.v, praise: false,
      onRight: () => { b.classList.remove('empty'); b.textContent = x.t; build.classList.add('joined'); setTimeout(() => { a.textContent = whole; b.remove(); }, 380); } });
    await audio.say([200, key, ...(i % 3 === 2 ? [200, audio.praiseKey('sound')] : [])]);
    return { mistakes: res.mistakes + extra };
  });
}

// ---------- niqqud ----------
export const onAlef = s => 'א' + (s.id === 'hirik' ? 'ִ' : s.mark);
export function signOption(s) { return textOpt(s.id, onAlef(s), [`nk_${s.id}`], s.color); }

function vname(ctx) {
  const set = [['kamatz', 'hirik', 'holam', 'shuruk'], ['kamatz', 'patach', 'hirik', 'holam', 'shuruk', 'segol', 'tsere'], NIKUD.map(n => n.id)][ctx.level - 1].map(id => NIKUD.find(n => n.id === id));
  const list = cycle(set, 9);
  return rounds(ctx, ctx.level === 3 ? 9 : 8, async i => {
    const t = list[i], r = row();
    ctx.stage.append(r);
    const opts = shuffle([t, ...shuffle(set.filter(s => s !== t)).slice(0, ctx.level + 1)]).map(signOption);
    return askRound(r, { prompt: [`wk_${t.id}`], options: opts, correct: t.id, kind: 'found', praise: i % 2 === 1 });
  });
}

const signV = w => { const s = NIKUD.find(n => n.id === firstSign(w.on)); return s && s.v; };
function vhouse(ctx) {
  const vs = (ctx.level === 1 ? ['a', 'i', 'o'] : ['a', 'i', 'o', 'u', 'e']).map(id => V[id]);
  const list = cycle(vs, 8);
  const used = new Set();
  return rounds(ctx, 8, async i => {
    const v = list[i];
    const pool = WORDS.filter(w => signV(w) === v.id && !used.has(w.id));
    const w = sample(pool); used.add(w.id);
    const r = row();
    ctx.stage.append(picture(w), r);
    const opts = [v, ...shuffle(vs.filter(x => x !== v)).slice(0, [1, 2, 4][ctx.level - 1])].sort((a, b) => VOWELS.indexOf(a) - VOWELS.indexOf(b))
      .map(x => ({ ...textOpt(x.id, syllable(BY_ID.alef, x), [`sy_alef_${x.id}`]), rightSay: [`ws_${w.id}`] }));
    return askRound(r, { prompt: ['vowelQ', 100, `w_${w.id}`], options: opts, correct: v.id, praise: false });
  });
}

function readword(ctx) {
  const pool = ctx.level === 1 ? SHORT.map(id => WORD[id]) : SYL.filter(s => ctx.level === 2 ? s.parts.length === 2 : s.parts.length > 2).map(s => WORD[s.id]);
  const list = cycle(pool, 8);
  return rounds(ctx, 8, async i => {
    const w = list[i], r = row();
    const others = shuffle(pool.filter(x => x !== w && plain(x.w) !== plain(w.w))).sort((a, b) => (b.first === w.first) - (a.first === w.first));
    const near = ctx.level === 1 ? shuffle(others).slice(0, 2) : others.slice(0, 2);
    const word = h('button', { class: 'readword', 'aria-label': 'לשמוע את המילה' }, w.w);
    onTap(word, () => audio.say(`w_${w.id}`), { sound: null });
    ctx.stage.append(word, r);
    if (i === 0) audio.say('readWord');
    return askRound(r, { prompt: [`w_${w.id}`], options: shuffle([w, ...near]).map(x => picOpt(x, [`w_${x.id}`])), correct: w.id, praise: i % 2 === 1, quiet: true });
  });
}

// ---------- final letters ----------
const finals = FINAL_LETTERS;
async function fmatch(ctx) {
  if (ctx.level === 3) return finalMemory(ctx);
  const list = cycle(finals, 8);
  return rounds(ctx, 8, async i => {
    const f = list[i], b = BY_ID[f.base], r = row();
    const [show, answer, side] = ctx.level === 1 ? [b, f, finals] : [f, b, finals.map(x => BY_ID[x.base])];
    ctx.stage.append(tileFor(show), r);
    const opts = shuffle([answer, ...shuffle(side.filter(x => x !== answer)).slice(0, 2)]).map(x => letterOption(x));
    opts.find(o => o.id === answer.id).rightSay = [`n_${b.id}`, 150, `n_${f.id}`];
    const q = ctx.level === 1 ? ['finQ', 80, `n_${b.id}`] : ['finBackQ'];
    return askRound(r, { prompt: [...(i === 0 ? ['finIntro', 350] : []), ...q], options: opts, correct: answer.id, praise: false });
  });
}
async function finalMemory(ctx) {
  const cards = shuffle(finals.flatMap(f => [{ k: f.id, l: f }, { k: f.id, l: BY_ID[f.base] }]));
  const grid = h('div', { class: 'memory-grid', style: { '--cols': innerWidth > innerHeight ? 5 : 3 } });
  ctx.stage.append(grid);
  setReplay(() => audio.say('finMemory')); audio.say('finMemory');
  let open = [], matched = 0, wrong = 0, lock = false;
  setDots(ctx, 5, 0);
  await new Promise(done => cards.forEach(c => {
    const card = h('button', { class: 'mcard', 'aria-label': 'קלף' }, h('div', { class: 'mcard-in' }, h('div', { class: 'mcard-face mcard-back' }, '⭐'),
      h('div', { class: 'mcard-face mcard-front', style: { color: c.l.color } }, c.l.ch)));
    onTap(card, async () => {
      if (lock || !ctx.alive || card.classList.contains('open')) return;
      card.classList.add('open'); audio.sfx('whoosh'); audio.say(`n_${c.l.id}`);
      open.push({ c, card });
      if (open.length < 2) return;
      lock = true; const [a, b] = open; open = [];
      await wait(1100);
      if (a.c.k === b.c.k) {
        [a, b].forEach(x => x.card.classList.add('matched')); audio.sfx('good'); setDots(ctx, 5, ++matched);
        if (matched === 5) { await audio.say('memoryDone'); done(); }
      } else { wrong++; [a, b].forEach(x => x.card.classList.remove('open')); }
      lock = false;
    }, { sound: null });
    grid.append(card);
  }));
  ctx.total = 5; ctx.mistakes = Math.min(10, Math.max(0, wrong - 6));
}

const finalsFor = (t, n) => shuffle([t, ...shuffle(finals.filter(f => f !== t)).slice(0, n - 1)]);
function finalRound(ctx, words, i, { gap, prompt }) {
  const w = words[i], t = BY_ID[w.last], r = row();
  const g = gap ? gapWord(w, 'last') : null;
  ctx.stage.append(picture(w), g ? g.el : heard(), r);
  const opts = finalsFor(t, [2, 3, 5][ctx.level - 1]).map(x => letterOption(x));
  opts.forEach(o => { o.rightSay = [`we_${w.id}`]; Object.entries(small).forEach(([k, v]) => o.el.style.setProperty(k, v)); });
  return askRound(r, { prompt: [prompt, 100, `w_${w.id}`], options: opts, correct: t.id, praise: false, onRight: () => g && g.fill(t.ch, t.color) });
}
// even spread over the five final letters
const spread = n => cycle(finals, n).map((f, i, a) => { const l = finalWords().filter(w => w.last === f.id); return shuffle(l)[a.slice(0, i).filter(x => x === f).length % l.length]; });
function fgap(ctx) { const ws = spread(8); return rounds(ctx, 8, i => finalRound(ctx, ws, i, { gap: true, prompt: 'finGap' })); }
function fsound(ctx) { const ws = spread(8); return rounds(ctx, 8, i => finalRound(ctx, ws, i, { gap: false, prompt: 'finHear' })); }

function fbasket(ctx) {
  const ws = spread(8);
  return rounds(ctx, 8, async i => {
    const w = ws[i], t = BY_ID[w.last], r = row();
    ctx.stage.append(tileFor(t, small), r);
    const others = shuffle(WORDS.filter(x => x.last !== t.id && (ctx.level < 3 || x.last) && !(t.id === 'kaf_s' && plain(x.w).endsWith('ח')))).slice(0, ctx.level);
    return askRound(r, { prompt: [`q_${t.id}`], options: shuffle([w, ...others]).map(x => picOpt(x, [x.last ? `we_${x.id}` : `w_${x.id}`])), correct: w.id, praise: false });
  });
}

function fgate(ctx) {
  const ends = spread(8), starts = cycle(WORDS.filter(w => finals.some(f => f.base === w.first)), 8);
  return rounds(ctx, 8, async i => {
    const atEnd = ctx.level === 1 || i % 2 === 0;
    const w = atEnd ? ends[i] : starts[i];
    const f = atEnd ? BY_ID[w.last] : finals.find(x => x.base === w.first), b = BY_ID[f.base];
    const t = atEnd ? f : b, r = row(), g = gapWord(w, atEnd ? 'last' : 'first');
    const more = ctx.level === 3 ? shuffle(finals.filter(x => x !== f)).slice(0, 1).flatMap(x => [x, BY_ID[x.base]]) : [];
    ctx.stage.append(picture(w), g.el, r);
    const opts = shuffle([f, b, ...more]).map(x => { const o = letterOption(x); o.wrongSay = ['gateTip']; o.rightSay = [`w_${w.id}`]; o.el.style.setProperty('--s', small['--s']); return o; });
    return askRound(r, { prompt: ['gateQ', 100, `w_${w.id}`], options: opts, correct: t.id, praise: i % 3 === 2, onRight: () => g.fill(t.ch, t.color) });
  });
}

// ---------- syllables ----------
const bySyl = n => SYL.filter(s => s.parts.length === n);
const partKeys = s => s.parts.flatMap((_, i) => [`syl_${s.id}_${i}`, 420]);
function sylbuild(ctx) {
  const list = cycle(bySyl(ctx.level + 1), 6);
  return rounds(ctx, 6, async i => {
    const s = list[i], w = WORD[s.id];
    const slots = s.parts.map(() => h('div', { class: 'syl empty' }));
    const r = row(); r.classList.add('blocks');
    ctx.stage.append(picture(w), h('div', { class: 'slots' }, ...slots), r);
    const prompt = ['buildQ', 100, `w_${w.id}`, 350, ...partKeys(s)];
    setReplay(() => audio.say(prompt));
    audio.say(prompt);
    let k = 0, mistakes = 0, miss = 0;
    // never show the blocks already in order
    let order = shuffle(s.parts.map((_, j) => j)); if (order.every((x, j) => x === j)) order = order.reverse();
    await new Promise(done => {
      const els = order.map(j => {
        const b = h('button', { class: 'syl' }, s.parts[j]);
        onTap(b, () => {
          if (b.classList.contains('used') || k >= s.parts.length) return;
          if (s.parts[j] !== s.parts[k]) {
            mistakes++; miss++; audio.sfx('oops'); shakeEl(b);
            audio.say([`syl_${s.id}_${j}`, 300, ...(miss > 1 ? [`syl_${s.id}_${k}`] : ['tryAgain'])]);
            if (miss > 1) els[order.findIndex((x, q) => s.parts[x] === s.parts[k] && !els[q].classList.contains('used'))].classList.add('hint');
            return;
          }
          els.forEach(e => e.classList.remove('hint'));
          b.classList.add('used'); slots[k].textContent = s.parts[k]; slots[k].classList.replace('empty', 'full');
          audio.sfx('pop'); miss = 0; k++;
          audio.say(`syl_${s.id}_${k - 1}`).then(ok => { if (k === s.parts.length && ok) done(); });
        }, { sound: null });
        return b;
      });
      r.append(...els);
    });
    slots[0].parentNode.classList.add('joined'); audio.sfx('good');
    await audio.say([150, `w_${w.id}`, 200, ...(i % 2 ? [audio.praiseKey('found')] : [])]);
    return { mistakes };
  });
}

function sylphone(ctx) {
  const pool = bySyl(ctx.level + 1), list = cycle(pool, 6);
  return rounds(ctx, 6, async i => {
    const s = list[i], r = row();
    const m = createMascot({ size: 130, wearing: store.wearing() });
    ctx.stage.append(m.el, r);
    const opts = shuffle([s, ...shuffle(pool.filter(x => x !== s)).slice(0, 2)]).map(x => picOpt(WORD[x.id], [`w_${x.id}`]));
    return askRound(r, { prompt: [...(i === 0 ? ['phoneQ', 400] : []), ...partKeys(s)], options: opts, correct: s.id, kind: 'listen', praise: i % 2 === 1 });
  });
}

export const RUN = { abc, hunt, samesound, combo, shinsin, dagesh, fmatch, fgap, fsound, fbasket, fgate, vname, vhouse, readword, sylbuild, sylphone };
