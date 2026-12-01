// All the letters, in alef-bet order (right to left). Every letter is open here: free choice.
import * as store from '../store.js';
import * as audio from '../audio.js';
import { BY_ID } from '../data.js';
import { go, topbar } from '../nav.js';
import { h, onTap, popEl } from '../ui.js';

export default function alphabet(el) {
  el.append(topbar({ onHome: () => go('home') }));
  const grid = h('div', { class: 'alpha-grid', dir: 'rtl' });
  const nameIds = store.nameLetters();
  for (const id of store.ALPHABET_ORDER) {
    const l = BY_ID[id];
    if (l.final && !store.get().settings.finals) continue;
    const s = store.L(id);
    const t = h('button', { class: 'alpha-tile' + (s.done ? ' is-done' : ''), style: { '--lc': l.color }, 'aria-label': `האות ${l.name}` },
      h('span', { class: 'alpha-ch' }, l.ch),
      h('span', { class: 'alpha-stars', 'aria-hidden': 'true' }, s.done ? '⭐'.repeat(s.stars || 1) : ''),
      nameIds.includes(id) ? h('span', { class: 'alpha-heart', 'aria-hidden': 'true' }, '💗') : '');
    onTap(t, () => { popEl(t); go('lesson', { id }); });
    grid.append(t);
  }
  el.append(h('div', { class: 'stage alpha-stage' }, grid));
  audio.say('alphabet');
}
