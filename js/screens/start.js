// Splash (unlocks audio on the first tap) + one-time parent setup.
import * as store from '../store.js';
import * as audio from '../audio.js';
import { go } from '../nav.js';
import { h, btn, wait } from '../ui.js';
import { createMascot } from '../mascot.js';
import { applySettings } from '../app.js';

export default function start(el) {
  const s = store.get();
  if (!s.profile.setup) return setup(el);

  const m = createMascot({ size: 230, letter: 'א', wearing: store.wearing() });
  m.setLetter('א', '#E63956');
  const play = btn(h('span', { class: 'next-arrow', 'aria-hidden': 'true' }, '▶'), async () => {
    audio.unlock();
    m.mood('happy'); m.jump();
    const back = Object.keys(s.letters).length > 0;
    const hr = new Date().getHours();
    const tod = hr >= 5 && hr < 12 ? 'morning' : hr >= 12 && hr < 17 ? 'noon' : 'evening';
    const seq = back ? [Math.random() < .5 ? tod : (Math.random() < .5 ? 'back1' : 'back2'), 400, 'pickMode'] : ['hello', 400, 'pickMode'];
    go('home', { greet: seq });
  }, 'big green round', { 'aria-label': 'מתחילים', style: 'width:calc(var(--tap)*1.6);height:calc(var(--tap)*1.6);font-size:calc(var(--tap)*.7)' });

  el.append(
    h('h1', { class: 'start-title' }, 'אוֹתִי'),
    h('p', { class: 'start-sub' }, s.profile.name ? `שלום ${s.profile.name}!` : 'לומדים אותיות'),
    m.el,
    play,
  );
}

function setup(el) {
  const s = store.get();
  el.classList.add('screen-parent');
  let gender = s.profile.gender || 'm';
  const name = h('input', { type: 'text', dir: 'auto', placeholder: 'למשל: יונתן', value: s.profile.name || '', autocomplete: 'off', 'aria-label': 'שם הילד/ה' });
  const seg = h('div', { class: 'seg', role: 'group' });
  const mk = (val, label) => {
    const b = h('button', { type: 'button', class: gender === val ? 'on' : '' }, label);
    b.addEventListener('click', () => { gender = val; [...seg.children].forEach(c => c.classList.remove('on')); b.classList.add('on'); });
    return b;
  };
  seg.append(mk('m', 'בן'), mk('f', 'בת'));
  const go1 = h('button', { class: 'pbtn', type: 'button', style: 'font-size:20px;padding:14px 28px' }, 'מתחילים');
  go1.addEventListener('click', () => {
    audio.unlock();
    s.profile.name = name.value.trim();
    s.profile.gender = gender;
    s.profile.setup = true;
    store.save(); applySettings();
    go('start');
  });
  el.append(h('div', { class: 'wrap' },
    h('div', { class: 'pcard', style: 'margin-top:8vh' },
      h('h1', {}, 'ברוכים הבאים לאוֹתִי 👋'),
      h('p', {}, 'משחק לימוד אותיות לגן חובה ולקראת כיתה א׳, שנבנה לפי תוכנית הלימודים החדשה של משרד החינוך (תשפ״ו). שני פרטים קטנים, ואפשר להתחיל:'),
      h('div', { class: 'field' }, h('label', {}, 'איך קוראים לילד/ה?', h('span', { class: 'hint' }, 'האותיות של השם יופיעו ראשונות – השם הוא ה"עוגן" הראשון לקריאה.')), name),
      h('div', { class: 'field' }, h('label', {}, 'איך לפנות?', h('span', { class: 'hint' }, 'לברכות ולטקסטים.')), seg),
      h('p', {}, '💡 באייפון/אייפד: לוחצים על כפתור השיתוף ב־Safari ← "הוספה למסך הבית". כך המשחק נפתח במסך מלא, עובד בלי אינטרנט, וההתקדמות נשמרת.'),
      h('div', { style: 'display:flex;justify-content:flex-end' }, go1),
    )));
}
