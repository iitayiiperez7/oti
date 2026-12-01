// A world (theme) to explore: its scene, its letters, and its words. Tap a picture to hear
// "בָּ, בָּ, בָּנָנָה!". The "find" game asks for something here that starts with a known letter.
import * as store from '../store.js';
import * as audio from '../audio.js';
import { BY_ID } from '../data.js';
import { WORLDS, wordsIn } from '../content.js';
import { go, topbar, refreshStars } from '../nav.js';
import { h, btn, onTap, shuffle, sample, wait, popEl, shakeEl, wordPic, flyStar } from '../ui.js';
import { replay, setReplay } from '../quiz.js';

export default function world(el, { id }) {
  const w = WORLDS.find(x => x.id === id);
  el.classList.add('screen-world');
  el.style.setProperty('--wc', w.color);
  el.style.background = `linear-gradient(180deg, ${w.bg[0]}, ${w.bg[1]})`;
  el.append(topbar({ onHome: () => go('journey'), replay: () => replay() }));
  const words = wordsIn(id);
  let alive = true, finding = null;

  const hero = h('div', { class: 'world-hero' },
    h('img', { src: `img/scene/${id}.jpg`, alt: '', onerror: "this.style.visibility='hidden'" }),
    h('h1', { class: 'world-name' }, w.name));
  const letters = h('div', { class: 'world-letters' }, ...w.letters.map(lid => {
    const l = BY_ID[lid];
    const open = store.isUnlocked(lid);
    const t = h('button', { class: 'tile' + (open ? '' : ' is-locked') + (store.L(lid).done ? ' is-done' : ''), style: { '--lc': l.color }, 'aria-label': `האות ${l.name}` }, l.ch);
    onTap(t, () => {
      if (!store.isUnlocked(lid)) { shakeEl(t); audio.say([`n_${lid}`, 300, 'locked']); return; }
      go('lesson', { id: lid, world: id });
    });
    return t;
  }));
  const findBtn = btn([h('span', { 'aria-hidden': 'true' }, '🔎'), h('small', {}, 'מצא')], () => startFind(), 'sun find-btn', { 'aria-label': 'משחק מצא' });
  const grid = h('div', { class: 'word-grid' });
  const cards = new Map();
  for (const word of words) {
    const c = h('button', { class: 'wcard', 'aria-label': word.w.replace(/[֑-ׇ]/g, '') }, wordPic(word), h('span', { class: 'wcard-word' }, word.w));
    onTap(c, () => onCard(word, c), { sound: null });
    cards.set(word.id, c);
    grid.append(c);
  }
  el.append(h('div', { class: 'world-body' }, h('div', { class: 'world-top' }, hero, h('div', { class: 'world-side' }, letters, findBtn)), grid));
  setReplay(() => audio.say([`world_${id}`, 300, 'exploreHint']));
  audio.say([`world_${id}`, 400, 'exploreHint']);

  async function onCard(word, c) {
    popEl(c);
    if (!finding) { audio.sfx('tap'); audio.say(word.last && word.first == null ? [`we_${word.id}`] : [`ws_${word.id}`]); return; }
    if (finding.busy) return;
    if (word.first === finding.letter) {
      finding.busy = true;
      c.classList.add('ok'); audio.sfx('good');
      store.record(finding.letter, 'sound', true);
      await audio.say([`ws_${word.id}`, 200, audio.praiseKey('sound')]);
      c.classList.remove('ok');
      finding.round++;
      finding.busy = false;
      nextFind();
    } else {
      audio.sfx('oops'); shakeEl(c);
      store.record(finding.letter, 'sound', false, word.first);
      await audio.say(['thisIsWord', 100, `w_${word.id}`, 300, 'findHere', 100, `n_${finding.letter}`]);
    }
  }

  function startFind() {
    // letters that appear in this world and that the child has learned (or this world's letters)
    const learned = new Set(store.learned().map(l => l.id));
    const firsts = [...new Set(words.map(x => x.first).filter(Boolean))];
    let pool = firsts.filter(f => learned.has(f));
    if (pool.length < 2) pool = firsts.filter(f => w.letters.includes(f) || learned.has(f));
    if (!pool.length) pool = firsts;
    finding = { pool: shuffle(pool), round: 0, busy: false, letter: null };
    el.classList.add('is-finding');
    nextFind();
  }
  async function nextFind() {
    if (!alive) return;
    if (finding.round >= 4) {
      el.classList.remove('is-finding');
      finding = null;
      store.addStars(1);
      flyStar(findBtn, 1); setTimeout(refreshStars, 900);
      await audio.say('gameDone');
      return;
    }
    finding.letter = finding.pool[finding.round % finding.pool.length];
    const l = BY_ID[finding.letter];
    findBtn.querySelector('small').textContent = l.ch;
    findBtn.style.setProperty('--c', l.color);
    const prompt = ['findHere', 100, `n_${finding.letter}`];
    setReplay(() => audio.say(prompt));
    await audio.say(prompt);
  }

  return () => { alive = false; };
}
