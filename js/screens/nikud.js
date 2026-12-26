// The niqqud chapter: a list of the nine signs, and a short lesson for each one:
// meet the sign → tap letters that wear it → words that start with it → a few questions.
import * as store from '../store.js';
import * as audio from '../audio.js';
import { BY_ID, BASE_LETTERS } from '../data.js';
import { WORDS } from '../content.js';
import { VOWELS, syllable } from '../voice-lines.js';
import { NIKUD, dotted, firstSign } from '../school.js';
import { go, topbar, refreshStars } from '../nav.js';
import { h, btn, onTap, shuffle, sample, wait, popEl, confetti, flyStar } from '../ui.js';
import { askRound, pictureOption, setReplay, replay } from '../quiz.js';
import { createMascot } from '../mascot.js';
import { onAlef, signOption } from './school-games.js';

export default function nikud(el, params = {}) {
  const sign = NIKUD.find(n => n.id === params.sign);
  return sign ? lesson(el, sign) : list(el);
}

function list(el) {
  el.append(topbar({ replay: () => audio.say(['nikudIntro', 300, 'nikudPick']) }));
  const done = store.get().nikud;
  const next = NIKUD.find(n => !done[n.id]);
  const grid = h('div', { class: 'nikud-grid' });
  for (const n of NIKUD) {
    const b = h('button', { class: 'nikud-card' + (done[n.id] ? ' is-done' : '') + (n === next ? ' next' : ''), style: { '--c': n.color }, 'aria-label': n.name },
      h('span', { class: 'nikud-sign' }, onAlef(n)), h('b', {}, n.name), done[n.id] ? h('span', { class: 'nikud-star', 'aria-hidden': 'true' }, '⭐') : '');
    onTap(b, () => { popEl(b); go('nikud', { sign: n.id }); });
    grid.append(b);
  }
  el.append(h('div', { class: 'stage alpha-stage' }, grid));
  audio.say(Object.keys(done).length ? 'nikudPick' : ['nikudIntro', 300, 'nikudPick']);
}

function lesson(el, S) {
  let alive = true, mistakes = 0;
  const STEPS = 4;
  const dots = h('div', { class: 'round-dots', 'aria-hidden': 'true' });
  const setDots = n => dots.replaceChildren(...Array.from({ length: STEPS }, (_, i) => h('i', { class: i < n ? 'done' : '' })));
  el.append(topbar({ onHome: () => go('nikud'), replay: () => replay(), middle: dots }));
  const stage = h('div', { class: 'stage' });
  el.append(stage);

  // how a letter looks with this sign, and the recording of its sound
  const write = l => l.ch === 'ו' ? null : dotted(l) + S.mark;
  const soundKey = l => `sy_${l.id}_${S.v}`;
  const words = shuffle(WORDS.filter(w => firstSign(w.on) === S.id)).slice(0, 4);

  const next = (glow = true) => new Promise(res => {
    const b = btn(h('span', { class: 'next-arrow', 'aria-hidden': 'true' }, '◀'), () => { dock.remove(); res(); }, 'green round', { 'aria-label': 'הבא' });
    const dock = h('div', { class: 'dock-next' }, b);
    if (glow) popEl(b);
    el.append(dock);
  });

  async function meet() {
    const m = createMascot({ size: 150, wearing: store.wearing() });
    m.setLetter(onAlef(S), S.color); m.mood('happy');
    const big = h('button', { class: 'nikud-big', style: { color: S.color }, 'aria-label': S.name }, onAlef(S));
    stage.append(h('div', { class: 'meet' }, m.el, h('div', { class: 'meet-card' }, big, h('div', { class: 'meet-name' }, S.name))));
    const say = [`nk_${S.id}`, 350, `kd_${S.id}`];
    setReplay(() => audio.say(say));
    onTap(big, () => { popEl(big); audio.say(say); }, { sound: null });
    await audio.say(say);
    if (alive) await next();
  }

  async function letters() {
    if (!S.v) return;
    const pick = shuffle(BASE_LETTERS.filter(l => l.id !== 'vav' && !(l.id === 'yod' && S.v === 'i'))).slice(0, 6);
    const grid = h('div', { class: 'grid syl-grid' });
    stage.append(grid);
    setReplay(() => audio.say('nikudTry'));
    const heard = new Set();
    let ready; const enough = new Promise(r => { ready = r; });
    for (const l of pick) {
      const b = h('button', { class: 'syl', style: { color: l.color } }, write(l));
      onTap(b, () => { popEl(b); b.classList.add('ok'); audio.say(soundKey(l)); heard.add(l.id); if (heard.size >= 4) ready(); }, { sound: null });
      grid.append(b);
    }
    audio.say('nikudTry');
    await enough;
    if (alive) await next();
  }

  async function hear() {
    const row = h('div', { class: 'row' });
    stage.append(h('div', { class: 'syl', style: { color: S.color } }, onAlef(S)), row);
    setReplay(() => audio.say('nikudWords'));
    const heard = new Set();
    let ready; const all = new Promise(r => { ready = r; });
    for (const w of words) {
      const o = pictureOption(w, { color: S.color });
      onTap(o.el, async () => { popEl(o.el); o.el.classList.add('heard'); await audio.say(`ws_${w.id}`); heard.add(w.id); if (heard.size === words.length) ready(); }, { sound: null });
      row.append(o.el);
    }
    audio.say('nikudWords');
    await all;
  }

  async function quiz() {
    const kinds = S.v ? ['name', 'read', 'name', 'read'] : ['name', 'name', 'name'];
    for (const kind of kinds) {
      if (!alive) return;
      stage.replaceChildren();
      const row = h('div', { class: 'row' });
      stage.append(row);
      let r;
      if (kind === 'name') {
        const opts = shuffle([S, ...shuffle(NIKUD.filter(n => n !== S)).slice(0, 2)]).map(signOption);
        r = await askRound(row, { prompt: [`wk_${S.id}`], options: opts, correct: S.id, praise: false });
      } else {
        const l = sample(BASE_LETTERS.filter(x => x.id !== 'vav' && !(x.id === 'yod' && S.v === 'i')));
        const others = shuffle(VOWELS.filter(v => v.id !== S.v)).slice(0, 2);
        const mk = (id, text) => ({ id, el: h('button', { class: 'syl' }, text), wrongSay: [`sy_${l.id}_${id}`] });
        const opts = shuffle([mk(S.v, write(l)), ...others.map(v => mk(v.id, syllable(l, v)))]);
        r = await askRound(row, { prompt: ['whatHeard', 200, soundKey(l)], options: opts, correct: S.v, kind: 'listen' });
      }
      mistakes += r.mistakes;
    }
  }

  (async () => {
    for (const [i, step] of [meet, letters, hear, quiz].entries()) {
      if (!alive) return;
      setDots(i); stage.replaceChildren();
      await step();
      await wait(150);
    }
    if (!alive) return;
    setDots(STEPS);
    const stars = mistakes <= 1 ? 3 : mistakes <= 3 ? 2 : 1;
    store.doneNikud(S.id); store.addStars(stars);
    const m = createMascot({ size: 160, wearing: store.wearing() });
    m.setLetter(onAlef(S), S.color); m.mood('happy');
    const starsEl = h('div', { class: 'reward-stars' }, ...[1, 2, 3].map(k => h('span', { class: k <= stars ? '' : 'off', style: { animationDelay: k * .25 + 's' } }, '⭐')));
    const ov = h('div', { class: 'overlay' }, starsEl, m.el,
      btn(h('span', { class: 'next-arrow', 'aria-hidden': 'true' }, '◀'), () => { ov.remove(); go('nikud'); }, 'green big round', { 'aria-label': 'המשך' }));
    document.body.append(ov);
    confetti(); audio.sfx('win'); flyStar(starsEl, stars); setTimeout(refreshStars, 900);
    audio.say('nikudDone');
  })().catch(e => console.error(e));

  return () => { alive = false; document.querySelectorAll('.overlay:not(.tired)').forEach(o => o.remove()); };
}
