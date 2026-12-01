// Sticker album: one sticker per letter learned (the collection IS the progress record), plus surprise stickers.
import * as store from '../store.js';
import * as audio from '../audio.js';
import { topbar } from '../nav.js';
import { h, onTap, shakeEl, popEl, wordPic } from '../ui.js';
import { wordsFor, worldOf } from '../content.js';

export default function album(el) {
  const s = store.get();
  el.append(topbar({}));
  const grid = h('div', { class: 'album-grid' });
  el.append(h('div', { class: 'stage', style: { justifyContent: 'flex-start' } }, grid));
  store.path().forEach((l, i) => {
    const has = s.stickers.includes(l.id);
    const w = wordsFor(l.id, (worldOf(l.id) || {}).id)[0];
    const st = h('button', { class: 'sticker' + (has ? '' : ' empty'), style: { '--lc': l.color, '--rot': `${(i % 5 - 2) * 2.5}deg` }, 'aria-label': l.name },
      has && w ? wordPic(w, 'sticker-img') : '', h('span', { class: 'sl' }, l.ch));
    onTap(st, () => {
      if (!has) { shakeEl(st); audio.say(`n_${l.id}`); return; }
      popEl(st);
      audio.say([`i_${l.id}`, 300, l.final ? `we_${w.id}` : `ws_${w.id}`]);
    });
    grid.append(st);
  });
  (s.special || []).forEach((e, i) => {
    const st = h('button', { class: 'sticker', style: { '--rot': `${(i % 3 - 1) * 5}deg` }, 'aria-label': 'מדבקה מיוחדת' }, h('span', { class: 'se' }, e));
    onTap(st, () => { popEl(st); audio.sfx('star'); });
    grid.append(st);
  });
  audio.say('album');
}
