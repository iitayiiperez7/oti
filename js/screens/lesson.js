// One letter lesson (~5 min): warm-up review → meet → hear the first sound → which picture? →
// write (dots → trace → from memory) → find the letter → celebrate.
import * as store from '../store.js';
import * as audio from '../audio.js';
import { BY_ID, LETTERS } from '../data.js';
import { WORDS, wordsFor } from '../content.js';
import { go, topbar, refreshStars } from '../nav.js';
import { h, btn, onTap, shuffle, sample, wait, confetti, flyStar, popEl, wordPic } from '../ui.js';
import { createMascot } from '../mascot.js';
import { askRound, letterOption, pictureOption, replay, setReplay } from '../quiz.js';
import { createTracer } from '../trace.js';

const SAME_SOUND = [['kaf', 'qof'], ['tet', 'tav'], ['alef', 'ayin'], ['het', 'kaf_s'], ['samekh', 'shin']];
const sameSound = (a, b) => a === b || SAME_SOUND.some(p => p.includes(a) && p.includes(b));

export default function lesson(el, { id, world }) {
  const L = BY_ID[id];
  const W = wordsFor(id, world);            // this letter's words, the current world's first
  const back = world ? 'journey' : 'alphabet';
  const s = store.get();
  el.style.background = `linear-gradient(180deg, ${tint(L.color, .82)}, ${tint(L.color, .93)})`;
  el.style.setProperty('--lc', L.color);
  const prog = h('div', { class: 'lesson-progress', 'aria-hidden': 'true' });
  el.append(topbar({ replay: () => replay(), middle: prog, onHome: () => go(back) }));
  const stage = h('div', { class: 'stage' });
  el.append(stage);
  let alive = true;
  let mistakes = 0;
  const others = store.learned().filter(x => x.id !== id);

  const steps = [];
  if (others.length >= 2) steps.push(warmup);
  steps.push(meet, hearWords, pickPicture, write, findLetter);
  steps.forEach(() => prog.append(h('i')));
  const mark = (i) => [...prog.children].forEach((d, k) => { d.className = k < i ? 'done' : k === i ? 'now' : ''; });

  audio.preload([`i_${id}`, `ss_${id}`, `n_${id}`, `q_${id}`, `wh_${id}`, `shape_${id}`, `say_${id}`, ...W.slice(0, 5).flatMap(w => [`w_${w.id}`, L.final ? `we_${w.id}` : `ws_${w.id}`])]);

  (async () => {
    for (let i = 0; i < steps.length; i++) {
      if (!alive) return;
      mark(i);
      stage.replaceChildren();
      await steps[i]();
    }
    if (alive) celebrate();
  })();

  // ---------- steps ----------
  async function warmup() {
    const pool = shuffle(store.practicePool(4).filter(x => x.id !== id)).slice(0, 3);
    let first = true;
    for (const t of pool) {
      if (!alive) return;
      stage.replaceChildren();
      const useSound = !t.final && Math.random() < 0.5;
      const prompt = useSound ? [`s_${t.id}`, 300, `s_${t.id}`] : [`n_${t.id}`];
      const distract = shuffle(LETTERS.filter(x => x.id !== t.id && x.id !== id && !sameSound(x.id, t.id) && (others.includes(x) || Math.random() < 0.3))).slice(0, 1);
      const row = h('div', { class: 'row' });
      stage.append(h('div', { class: 'speech' }, '👂'), row);
      const opts = shuffle([t, ...distract]).map(x => letterOption(x));
      const r = await askRound(row, { prompt: first ? ['warmup', 300, ...prompt] : prompt, options: opts, correct: t.id, kind: 'listen', praise: Math.random() < 0.5 });
      first = false;
      store.record(t.id, useSound ? 'sound' : 'name', r.firstTry, null);
    }
  }

  async function meet() {
    const m = createMascot({ size: 150, wearing: store.wearing() });
    m.setLetter(L.ch, L.color);
    const big = h('button', { class: 'bigletter', style: { '--lc': L.color }, 'aria-label': L.name }, L.ch);
    let card;
    if (L.final) {
      const base = BY_ID[L.base];
      card = h('div', { class: 'meet-card' },
        h('div', { class: 'final-pair' }, h('span', { style: { color: base.color } }, base.ch), h('span', { class: 'arrow' }, '←'), big),
        h('div', { class: 'meet-name' }, L.name));
      big.style.fontSize = 'inherit';
    } else {
      card = h('div', { class: 'meet-card' }, big, h('div', { class: 'meet-name' }, `${L.name} · ${L.snd}`));
    }
    stage.append(h('div', { class: 'meet' }, m.el, card));
    const intro = L.final ? ['finalIntro', 300, `i_${id}`, 400, `ss_${id}`] : [`i_${id}`, 400, `ss_${id}`];
    setReplay(() => audio.say([...intro, 500, `shape_${id}`]));
    onTap(big, () => { popEl(big); m.jump(); audio.say([`i_${id}`, 300, `ss_${id}`]); });
    m.mood('happy');
    await audio.say([...(L.final ? [] : ['newLetter', 300]), ...intro, 600, `shape_${id}`]);
    m.mood('idle');
    if (!alive) return;
    await audio.say([`say_${id}`]);
    await wait(1600);                       // time for the child to say it out loud
    if (!alive) return;
    m.jump(); audio.say(audio.praiseKey());
    await nextButton();
  }

  async function hearWords() {
    const words = W.slice(0, 4);
    const row = h('div', { class: 'row' });
    stage.append(h('div', { class: 'tile', style: { '--lc': L.color, '--s': 'clamp(70px,12vmin,110px)' } }, L.ch), row);
    const heard = new Set();
    const instr = L.final ? 'tapPicturesEnd' : 'tapPictures';
    setReplay(() => audio.say(instr));
    let resolveAll;
    const allHeard = new Promise(r => (resolveAll = r));
    for (const w of words) {
      const o = pictureOption(w, L, { highlight: L.final ? 'last' : 'first' });
      const seq = L.final ? [`we_${w.id}`] : [`ws_${w.id}`];
      onTap(o.el, async () => {
        popEl(o.el); o.el.classList.add('heard');
        await audio.say(seq);
        heard.add(w.id);
        if (heard.size === words.length) resolveAll();
      });
      row.append(o.el);
    }
    await audio.say(instr);
    await allHeard;
    await wait(300);
    await audio.say(audio.praiseKey('listen'));
  }

  async function pickPicture() {
    const rounds = shuffle(W.slice(0, 6)).slice(0, 3);
    const letterOf = w => BY_ID[(L.final ? w.last : w.first)] || BY_ID[w.first] || L;
    for (const target of rounds) {
      if (!alive) return;
      stage.replaceChildren();
      const row = h('div', { class: 'row' });
      stage.append(h('div', { class: 'tile', style: { '--lc': L.color, '--s': 'clamp(70px,12vmin,110px)' } }, L.ch), row);
      // distractors: words whose first sound is clearly different (for finals: words not ending with this letter)
      const pool = WORDS.filter(w => w.id !== target.id && (L.final ? w.last !== id : (w.first && w.first !== id && !sameSound(w.first, id))));
      const picks = shuffle(pool).filter((p, i, a) => a.findIndex(q => (q.first || q.last) === (p.first || p.last)) === i).slice(0, 2);
      const opts = shuffle([target, ...picks]).map(w => {
        const o = pictureOption(w, letterOf(w), { showWord: false });
        o.letterId = L.final ? w.last : w.first;
        o.rightSay = [L.final ? `we_${w.id}` : `ws_${w.id}`];
        return o;
      });
      const r = await askRound(row, { prompt: [`q_${id}`], options: opts, correct: target.id, kind: 'sound',
        onWrong: (o) => store.record(id, 'sound', false, o.letterId) });
      mistakes += r.mistakes;
      if (r.firstTry) store.record(id, 'sound', true);
    }
  }

  async function write() {
    const modes = ['dots', 'trace', 'write'];
    const icons = h('div', { class: 'trace-steps', 'aria-hidden': 'true' }, ...modes.map(() => h('span', {}, '✏️')));
    const wrap = h('div', { class: 'trace-wrap' });
    stage.append(icons, wrap);
    let totalMiss = 0;
    for (let i = 0; i < modes.length; i++) {
      if (!alive) return;
      [...icons.children].forEach((c, k) => c.classList.toggle('on', k <= i));
      const mode = modes[i];
      let tracer;
      const done = new Promise(res => {
        tracer = createTracer(wrap, L.ch, {
          color: L.color, mode, tolerance: s.settings.tolerance || 1,
          onMiss: (n) => { totalMiss++; if (n === 1 && mode !== 'dots') audio.say('startGreen'); },
          onDone: res,
        });
      });
      const prompt = mode === 'dots' ? ['tapDots'] : mode === 'trace' ? ['startGreen'] : ['withoutHelp'];
      setReplay(() => audio.say(prompt));
      if (mode === 'trace') { await tracer.playDemo(); }
      audio.say(i === 0 ? ['letsWrite', 300, ...prompt] : prompt);
      await done;
      await audio.say(mode === 'write' ? 'pWrote' : audio.praiseKey('write'));
      tracer.destroy();
    }
    store.record(id, 'write', totalMiss <= 2);
    if (totalMiss <= 2) store.record(id, 'write', true);
    mistakes += Math.floor(totalMiss / 3);
  }

  async function findLetter() {
    const n = 8;
    const sim = (L.similar || []).map(x => BY_ID[x]).filter(Boolean);
    const rest = shuffle(LETTERS.filter(x => x.id !== id && !sim.includes(x)));
    const distract = [...sim, ...rest].slice(0, n - 3);
    const items = shuffle([L, L, L, ...distract]);
    const grid = h('div', { class: 'grid', style: { gridTemplateColumns: `repeat(${innerWidth > innerHeight ? 4 : 3}, auto)` } });
    stage.append(grid);
    const prompt = [`wh_${id}`];
    setReplay(() => audio.say(prompt));
    let found = 0, miss = 0;
    await new Promise(resolve => {
      items.forEach((x, i) => {
        const o = letterOption(x, { font: i % 3 === 1 ? 'Fredoka' : '' });
        onTap(o.el, async () => {
          if (o.el.classList.contains('ok')) return;
          if (x.id === id) {
            o.el.classList.add('ok'); audio.sfx('pop'); found++;
            if (found === 3) { store.record(id, 'name', miss === 0); await audio.say(audio.praiseKey('found')); resolve(); }
          } else {
            miss++; mistakes++;
            audio.sfx('oops'); o.el.classList.add('shake');
            setTimeout(() => o.el.classList.remove('shake'), 400);
            store.record(id, 'name', false, x.id);
            audio.say(['thisIs', `n_${x.id}`, 400, ...prompt]);
          }
        }, { sound: null });
        grid.append(o.el);
      });
      audio.say(['findAll', 200, ...prompt]);
    });
  }

  function nextButton() {
    return new Promise(res => {
      el.querySelector('.dock-next')?.remove();
      const dock = h('div', { class: 'dock-next' });
      dock.append(btn(h('span', { class: 'next-arrow', 'aria-hidden': 'true' }, '◀'), () => { dock.remove(); res(); }, 'green round', { 'aria-label': 'הבא' }));
      el.append(dock);
    });
  }

  async function celebrate() {
    const stars = mistakes <= 1 ? 3 : mistakes <= 4 ? 2 : 1;
    const chaptersBefore = store.chaptersDone();
    const first = store.completeLetter(id, stars);
    store.addStars(stars);
    const chapterNow = store.chaptersDone() > chaptersBefore;
    const m = createMascot({ size: 170, wearing: store.wearing() });
    m.setLetter(L.ch, L.color); m.mood('happy');
    const w = W[0];
    const sticker = h('div', { class: 'sticker', style: { '--lc': L.color, '--rot': '-6deg', width: 'clamp(150px,26vmin,220px)' } },
      wordPic(w, 'sticker-img'), h('span', { class: 'sl' }, L.ch));
    const starsEl = h('div', { class: 'reward-stars', 'aria-label': `${stars} כוכבים` },
      ...[1, 2, 3].map(k => h('span', { class: k <= stars ? '' : 'off', style: { animationDelay: (k * 0.25) + 's' } }, '⭐')));
    const tip = h('p', { class: 'speech', style: { fontSize: '17px', maxWidth: '46ch', fontFamily: 'Heebo' } }, '💡 להורים: ' + L.tip);
    const cont = btn(h('span', { class: 'next-arrow', 'aria-hidden': 'true' }, '◀'), () => {
      ov.remove();
      go(back, { unlocked: first, celebrateChapter: chapterNow });
    }, 'green big round', { 'aria-label': 'המשך' });
    const ov = h('div', { class: 'overlay' }, starsEl, h('div', { class: 'row' }, m.el, sticker), cont, tip);
    document.body.append(ov);
    confetti();
    audio.sfx('win');
    flyStar(starsEl, stars);
    setTimeout(refreshStars, 900);
    await audio.say(['doneLetter', 300, ...(first ? ['newSticker'] : [audio.praiseKey()])]);
  }

  return () => { alive = false; document.querySelectorAll('.overlay:not(.tired)').forEach(o => o.remove()); };
}

function tint(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  const r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const mix = c => Math.round(c + (255 - c) * k);
  return `rgb(${mix(r)}, ${mix(g)}, ${mix(b)})`;
}
