// Dress up אוֹתִי. Items unlock by finishing map stages (never bought with stars).
import * as store from '../store.js';
import * as audio from '../audio.js';
import { topbar } from '../nav.js';
import { h, onTap, shakeEl } from '../ui.js';
import { createMascot } from '../mascot.js';

export default function closet(el) {
  const s = store.get();
  el.append(topbar({}));
  const m = createMascot({ size: 260, wearing: store.wearing() });
  const items = h('div', { class: 'closet-items' });
  el.append(h('div', { class: 'closet' }, m.el, items));
  const done = store.chaptersDone();
  const render = () => {
    items.replaceChildren();
    const w = s.closet.wearing || {};
    for (const it of store.CLOSET) {
      const open = done >= it.need || s.settings.open;
      const on = w[it.slot] === it.id;
      const b = h('button', { class: 'citem' + (on ? ' on' : '') + (open ? '' : ' locked'), 'aria-label': open ? 'פריט' : 'נעול' }, it.e);
      onTap(b, () => {
        if (!open) { shakeEl(b); audio.say('locked'); return; }
        store.setWearing(it.slot, on ? null : it.id);
        m.wear(store.wearing()); m.jump(); audio.sfx('star');
        render();
      });
      items.append(b);
    }
  };
  render();
  audio.say('closet');
}
