// The journey: a horizontal road of worlds that starts at the RIGHT and moves LEFT (Hebrew reading direction).
// Each world is a station: its illustrated scene (tap to explore) and its letters (tap to learn).
import * as store from '../store.js';
import * as audio from '../audio.js';
import { BY_ID } from '../data.js';
import { go, topbar } from '../nav.js';
import { h, onTap, shakeEl, confetti, popEl } from '../ui.js';
import { createMascot } from '../mascot.js';

export default function journey(el, params = {}) {
  const chapters = store.chapters();
  const current = store.nextLetter();
  el.append(topbar({ onHome: () => go('home') }));
  const road = h('div', { class: 'journey', dir: 'rtl' });
  el.append(road);
  let currentStation = null, currentTile = null;

  chapters.forEach((ch, ci) => {
    const w = ch.world;
    const unlocked = ch.letters.some(id => store.isUnlocked(id));
    const done = ch.letters.every(id => store.L(id).done);
    const st = h('section', { class: 'station' + (unlocked ? '' : ' locked') + (done ? ' done' : ''), style: { '--wc': w.color, '--wbg1': w.bg[0], '--wbg2': w.bg[1] } });
    const scene = h('button', { class: 'station-scene', 'aria-label': plain(w.name) },
      w.id === 'myname'
        ? h('div', { class: 'station-name-art' }, '💗')
        : h('img', { src: `img/scene/${w.id}.jpg`, alt: '', onerror: "this.style.visibility='hidden'" }),
      h('span', { class: 'station-name' }, w.name),
      done ? h('span', { class: 'station-badge', 'aria-hidden': 'true' }, '⭐') : '',
      unlocked ? '' : h('span', { class: 'station-lock', 'aria-hidden': 'true' }, '🔒'));
    onTap(scene, () => {
      if (!unlocked) { shakeEl(scene); audio.say('locked'); return; }
      if (w.id === 'myname') return go('myname');
      go('world', { id: w.id });
    });
    const stops = h('div', { class: 'station-stops' });
    ch.letters.forEach((id, i) => {
      const l = BY_ID[id];
      const s = store.L(id);
      const open = store.isUnlocked(id);
      const tile = h('button', { class: 'tile stop-tile' + (s.done ? ' is-done' : '') + (open ? '' : ' is-locked') + (id === current ? ' is-current' : ''), style: { '--lc': l.color }, 'aria-label': `האות ${l.name}` }, l.ch);
      const stars = h('div', { class: 'stop-stars', 'aria-hidden': 'true' }, s.done ? '⭐'.repeat(s.stars || 1) : '');
      onTap(tile, () => {
        if (!store.isUnlocked(id)) { shakeEl(tile); audio.say([`n_${id}`, 300, 'locked']); return; }
        go('lesson', { id, world: w.id });
      });
      if (i) stops.append(h('span', { class: 'stop-dots', 'aria-hidden': 'true' }));
      stops.append(h('div', { class: 'stop' }, tile, stars));
      if (id === current) { currentStation = st; currentTile = tile; }
    });
    st.append(scene, stops);
    road.append(st);
    if (ci < chapters.length - 1) road.append(h('div', { class: 'road-link', 'aria-hidden': 'true' }, h('span'), h('span'), h('span'), h('b', {}, '←')));
  });

  // mascot sits on the current station
  let oti = null;
  if (currentStation) {
    oti = createMascot({ size: 92, wearing: store.wearing() });
    const l = BY_ID[current];
    oti.setLetter(l.ch, l.color);
    oti.el.classList.add('station-oti');
    currentStation.append(oti.el);
  }
  requestAnimationFrame(() => {
    if (currentStation) currentStation.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'instant' });
  });

  (async () => {
    if (params.celebrateChapter) { confetti({ count: 140 }); await audio.say('chapterDone'); }
    if (params.unlocked && currentTile) {
      audio.sfx('unlock'); popEl(currentTile);
      await audio.say('unlocked');
    } else if (!params.celebrateChapter) {
      audio.say('journey');
    }
  })();
}

function plain(s) { return s.replace(/[֑-ׇ]/g, ''); }
