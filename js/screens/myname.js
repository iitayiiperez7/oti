// "I write my name": trace each letter of the child's name, right to left.
// MoE 2026: the child's name is the literacy anchor; writing it is an end-of-kindergarten goal.
import * as store from '../store.js';
import * as audio from '../audio.js';
import { LETTERS } from '../data.js';
import { STROKES } from '../strokes.js';
import { go, topbar } from '../nav.js';
import { h, btn, confetti, wait } from '../ui.js';
import { createTracer } from '../trace.js';
import { createMascot } from '../mascot.js';
import { setReplay, replay } from '../quiz.js';

export default function myname(el) {
  const s = store.get();
  const chars = [...(s.profile.name || '')].filter(c => STROKES[c]);
  el.append(topbar({ replay: () => replay() }));
  const stage = h('div', { class: 'stage' });
  el.append(stage);
  let alive = true;

  if (!chars.length) {
    const m = createMascot({ size: 200 });
    stage.append(m.el, btn('⚙️ אזור הורים', () => go('parent'), 'white'));
    audio.say('nameNone');
    return () => { alive = false; };
  }

  const letterOf = c => LETTERS.find(l => l.ch === c);
  const strip = h('div', { class: 'row', style: { direction: 'rtl', gap: '8px' } },
    ...chars.map(c => h('div', { class: 'tile', style: { '--lc': (letterOf(c) || {}).color || '#8A5CF6', '--s': 'clamp(56px,10vmin,90px)' } }, c)));
  const wrap = h('div', { class: 'trace-wrap' });
  stage.append(strip, wrap);

  (async () => {
    await audio.say(['nameWrite']);
    for (let i = 0; i < chars.length; i++) {
      if (!alive) return;
      [...strip.children].forEach((t, k) => { t.classList.toggle('ok', k < i); t.classList.toggle('hint', k === i); });
      const l = letterOf(chars[i]);
      let tracer;
      await new Promise(res => {
        tracer = createTracer(wrap, chars[i], { color: l ? l.color : '#8A5CF6', mode: 'trace', tolerance: s.settings.tolerance || 1, onDone: res,
          onMiss: n => n === 1 && audio.say('startGreen') });
        const p = l ? [`n_${l.id}`] : [];
        setReplay(() => audio.say(p));
        audio.say(p);
      });
      audio.sfx('good');
      await wait(300);
      tracer.destroy();
    }
    [...strip.children].forEach(t => { t.classList.remove('hint'); t.classList.add('ok'); });
    confetti({ count: 120 });
    audio.sfx('win');
    store.addStars(2);
    await audio.say(['nameDone', 300, 'childName']);
  })();

  return () => { alive = false; };
}
