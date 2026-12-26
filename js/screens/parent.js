// Parent area: gate → progress, readiness check (ראמ"ה norms), settings, voice recordings, home tips.
import * as store from '../store.js';
import * as audio from '../audio.js';
import { LETTERS, BY_ID, BASE_LETTERS } from '../data.js';
import { allLines } from '../voice-lines.js';
import { wordsFor, worldOf, WORDS } from '../content.js';
const BANK = allLines();
import { go } from '../nav.js';
import { h, shuffle, sample, toast, wordPic } from '../ui.js';
import { applySettings, offlineStatus } from '../app.js';

export default function parent(el, params = {}) {
  el.classList.add('screen-parent');
  gate(el, () => (params.extend ? extend(el) : dashboard(el)));
}

// ---------- gate: a sum a 5-year-old can't do ----------
function gate(el, onPass) {
  const a = 11 + Math.floor(Math.random() * 9), b = 5 + Math.floor(Math.random() * 8);
  let val = '';
  const out = h('div', { class: 'q' }, `${a} + ${b} = ?`);
  const pad = h('div', { class: 'numpad' });
  const back = h('button', { class: 'pbtn ghost', type: 'button' }, 'חזרה למשחק');
  back.addEventListener('click', () => go('home'));
  const press = (k) => {
    if (k === '⌫') val = val.slice(0, -1); else if (val.length < 3) val += k;
    out.textContent = `${a} + ${b} = ${val || '?'}`;
    if (Number(val) === a + b) onPass();
    else if (val.length >= String(a + b).length) { setTimeout(() => { val = ''; out.textContent = `${a} + ${b} = ?`; }, 500); }
  };
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].forEach(k => {
    const btn = h('button', { type: 'button', 'aria-label': k || 'ריק', style: k ? {} : { visibility: 'hidden' } }, k);
    btn.addEventListener('click', () => k && press(k));
    pad.append(btn);
  });
  el.replaceChildren(h('div', { class: 'gate' }, h('h1', {}, 'אזור הורים'), h('p', {}, 'כדי להיכנס, פתרו את התרגיל:'), out, pad, back));
}

function extend(el) {
  const s = store.get();
  s.daily.extra = (s.daily.extra || 0) + 10;
  store.save();
  toast('נוספו 10 דקות להיום');
  go('home');
}

// ---------- dashboard ----------
function dashboard(el) {
  const s = store.get();
  el.replaceChildren();
  const wrap = h('div', { class: 'wrap' });
  el.append(wrap);
  const back = h('button', { class: 'pbtn', type: 'button' }, 'חזרה למשחק');
  back.addEventListener('click', () => { applySettings(); go('home'); });
  wrap.append(h('div', { class: 'phead' }, h('h1', {}, `אזור הורים${s.profile.name ? ' · ' + s.profile.name : ''}`), back));

  wrap.append(summaryCard(s), readinessCard(el, s), lettersCard(s), practiceCard(s), settingsCard(el, s), recordCard(s), tipsCard(s), aboutCard(el, s));
}

function card(title, ...children) { return h('section', { class: 'pcard' }, h('h2', {}, title), ...children); }
const mins = sec => Math.round(sec / 60);

function summaryCard(s) {
  const path = store.path();
  const done = path.filter(l => store.L(l.id).done).length;
  const known = path.filter(l => store.isKnown(l.id)).length;
  const days = [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - (6 - i)); return d.toLocaleDateString('en-CA'); });
  const maxS = Math.max(60, ...days.map(d => (s.log[d] || {}).s || 0));
  const week = days.reduce((t, d) => t + ((s.log[d] || {}).s || 0), 0);
  const dayName = d => new Date(d + 'T12:00').toLocaleDateString('he-IL', { weekday: 'narrow' });
  return card('סיכום',
    h('div', { class: 'stats' },
      stat(`${done}/${path.length}`, 'אותיות שנלמדו בשיעור'),
      stat(`${known}`, 'אותיות מבוססות (נכון ב־2 ימים שונים)'),
      stat(`${mins(s.daily.seconds)}′`, 'דקות היום'),
      stat(`${mins(week)}′`, 'דקות ב־7 ימים'),
      stat(`${s.stars}`, 'כוכבים'),
    ),
    h('div', { class: 'week-bars', style: { marginTop: '16px' }, 'aria-label': 'דקות לפי יום' },
      ...days.map(d => h('div', {}, h('i', { style: { height: Math.round(((s.log[d] || {}).s || 0) / maxS * 70) + 'px' } }), h('span', {}, dayName(d))))),
  );
}
function stat(b, t) { return h('div', { class: 'stat' }, h('b', {}, b), h('span', {}, t)); }

// Readiness vs. the ראמ"ה "יסודות" grade-1 screening norms.
function readinessCard(el, s) {
  const base = BASE_LETTERS;
  const names = base.filter(l => store.L(l.id).name >= 0.6).length;
  const last = (s.checks || [])[s.checks?.length - 1];
  const tag = (v, ok, mid) => h('span', { class: 'tag ' + (v >= ok ? 'ok' : v >= mid ? 'mid' : 'low') }, v >= ok ? 'תקין' : v >= mid ? 'למעקב' : 'לחיזוק');
  const start = h('button', { class: 'pbtn', type: 'button' }, last ? 'בדיקה חוזרת' : 'התחלת בדיקה (כ־5 דקות)');
  start.addEventListener('click', () => readinessCheck(el));
  const rows = [h('span', {}, `זיהוי שם/צליל של אותיות לפי המשחק: ${names}/22`), tag(names, 18, 11)];
  if (last) {
    rows.push(h('b', { style: { gridColumn: '1 / -1', marginTop: '8px' } }, `בדיקה אחרונה (${new Date(last.date).toLocaleDateString('he-IL')}):`));
    rows.push(h('span', {}, `שמות/צלילי אותיות: ${last.letters}/22`), tag(last.letters, 18, 11));
    rows.push(h('span', {}, `עיצור פותח (בחירת תמונה): ${last.first}/6`), tag(last.first, 5, 4));
    rows.push(h('span', {}, `עיצור סוגר (הילד אומר): ${last.last}/6`), tag(last.last, 4, 3));
  }
  return card('מוכנות לכיתה א׳',
    h('p', {}, 'בדיקה קצרה שמבוססת על שלוש המשימות הראשונות במבדק "יסודות" של ראמ״ה, שנערך בתחילת כיתה א׳. ספי ה"תקין": לפחות 18 מתוך 22 אותיות, 5 מתוך 6 בעיצור הפותח, ו־4 מתוך 6 בעיצור הסוגר. זו לא אבחנה. היא עוזרת לראות על מה כדאי לשחק יותר.'),
    h('div', { class: 'norm' }, ...rows),
    h('div', { style: { marginTop: '14px' } }, start));
}

function readinessCheck(el) {
  const s = store.get();
  const res = { date: Date.now(), letters: 0, first: 0, last: 0, missed: [] };
  const wrap = h('div', { class: 'wrap' });
  el.replaceChildren(wrap);
  const box = h('div', { class: 'pcard check-card' });
  wrap.append(h('div', { class: 'phead' }, h('h1', {}, 'בדיקת מוכנות'), cancelBtn()), box);
  function cancelBtn() { const b = h('button', { class: 'pbtn ghost', type: 'button' }, 'ביטול'); b.addEventListener('click', () => dashboard(el)); return b; }
  const yesNo = (onAnswer) => {
    const y = h('button', { class: 'pbtn', type: 'button', style: { background: 'var(--leaf)', fontSize: '20px', minWidth: '120px' } }, '✓ נכון');
    const n = h('button', { class: 'pbtn danger', type: 'button', style: { fontSize: '20px', minWidth: '120px' } }, '✗ לא');
    y.addEventListener('click', () => onAnswer(true)); n.addEventListener('click', () => onAnswer(false));
    return h('div', { style: { display: 'flex', gap: '12px', justifyContent: 'center', marginTop: '10px' } }, y, n);
  };
  // Part 1: 22 letters, unpointed, random order. Name OR sound counts.
  const letters = shuffle(BASE_LETTERS);
  let i = 0;
  const part1 = () => {
    if (i >= letters.length) return intro2();
    const l = letters[i];
    box.replaceChildren(
      h('p', {}, `חלק 1 מתוך 3 · אות ${i + 1} מתוך 22. שאלו: "איזו אות זאת?" שם האות או הצליל שלה – שניהם נחשבים נכון.`),
      h('div', { class: 'check-letter' }, l.ch),
      yesNo(ok => { if (ok) res.letters++; else res.missed.push(l.id); i++; part1(); }));
  };
  // Part 2a: opening consonant – choose 1 of 4 pictures.
  const items2 = shuffle(BASE_LETTERS.filter(l => !['alef', 'ayin', 'he'].includes(l.id))).slice(0, 6);
  let j = 0;
  const intro2 = () => {
    box.replaceChildren(h('p', {}, 'חלק 2 מתוך 3: עכשיו הילד/ה בוחר/ת לבד. האפליקציה משמיעה צליל ומראה ארבע תמונות. הילד/ה לוחץ/ת על התמונה שמתחילה בצליל.'), startBtn(part2));
  };
  const startBtn = (fn) => { const b = h('button', { class: 'pbtn', type: 'button', style: { fontSize: '20px' } }, 'המשך'); b.addEventListener('click', fn); return b; };
  const part2 = () => {
    if (j >= items2.length) return intro3();
    const t = items2[j];
    const target = sample(WORDS.filter(w => w.first === t.id));
    const others = shuffle(LETTERS.filter(x => !x.final && x.id !== t.id && x.lat !== t.lat && WORDS.some(w => w.first === x.id))).slice(0, 3).map(x => sample(WORDS.filter(w => w.first === x.id)));
    const opts = shuffle([target, ...others]);
    const row = h('div', { class: 'row', style: { gap: '12px' } });
    opts.forEach(w => {
      const b = h('button', { class: 'pic noword', type: 'button', style: { '--s': '130px' } }, wordPic(w));
      b.addEventListener('click', () => { if (w === target) res.first++; j++; audio.stop(); part2(); });
      row.append(b);
    });
    const again = h('button', { class: 'pbtn ghost small', type: 'button' }, '🔊 להשמיע שוב');
    const play = () => audio.say([`s_${t.id}`, 400, `s_${t.id}`, 400, `q_${t.id}`]);
    again.addEventListener('click', play);
    box.replaceChildren(h('p', {}, `פריט ${j + 1} מתוך 6`), row, again);
    play();
  };
  // Part 2b: closing consonant – the child says the last sound; parent marks.
  const enders = shuffle(WORDS.filter(w => /[שרלמםנןס]$/.test(w.w.replace(/[֑-ׇ]/g, '')) && !/ /.test(w.w))).slice(0, 6);
  let k2 = 0;
  const intro3 = () => {
    box.replaceChildren(h('p', {}, 'חלק 3 מתוך 3: האפליקציה משמיעה מילה. שאלו: "מה הצליל בסוף המילה?" (למשל: נֵר ← ר). צליל נכון או שם האות – שניהם נחשבים נכון.'), startBtn(part3));
  };
  const part3 = () => {
    if (k2 >= enders.length) return done();
    const w = enders[k2];
    const again = h('button', { class: 'pbtn ghost small', type: 'button' }, '🔊 להשמיע שוב');
    again.addEventListener('click', () => audio.say(`w_${w.id}`));
    box.replaceChildren(h('p', {}, `מילה ${k2 + 1} מתוך 6`), h('div', { style: { width: '160px', margin: '0 auto' } }, wordPic(w)), h('div', { class: 'check-letter', style: { fontSize: '48px' } }, w.w), again,
      yesNo(ok => { if (ok) res.last++; k2++; part3(); }));
    audio.say(`w_${w.id}`);
  };
  const done = () => {
    s.checks = s.checks || [];
    s.checks.push(res);
    store.save();
    dashboard(el);
    toast('הבדיקה נשמרה');
  };
  part1();
}

function lettersCard(s) {
  const grid = h('div', { class: 'lgrid' });
  for (const l of store.path()) {
    const st = store.L(l.id);
    const bar = (v, label) => h('div', { class: 'metric' }, h('small', {}, label), h('div', { class: 'bar', role: 'img', 'aria-label': `${label} ${Math.round(v * 100)}%` }, h('i', { style: { width: Math.round(v * 100) + '%' } })));
    grid.append(h('div', { class: 'lcell' + (store.isKnown(l.id) ? ' known' : '') },
      h('span', { class: 'lch', style: { color: l.color } }, l.ch),
      h('div', { class: 'metrics' }, bar(st.name, 'שם'), bar(st.sound, 'צליל'), bar(st.write, 'כתיבה'))));
  }
  return card('התקדמות לפי אות', h('p', {}, 'שלושה מדדים לכל אות: זיהוי לפי שם, צליל פותח, וכתיבה. ירוק = מבוססת (נלמדה, ויש תשובות נכונות בשני ימים שונים).'), grid);
}

function practiceCard(s) {
  const weak = store.learned().sort((a, b) => store.mastery(a.id) - store.mastery(b.id)).slice(0, 5);
  const conf = store.topConfusions(5);
  const counts = store.notebook().counts;
  const wrote = store.ALPHABET_ORDER.filter(id => counts[id]);
  return card('כדאי לתרגל',
    weak.length ? h('p', {}, 'האותיות שכדאי לחזור עליהן: ', ...weak.map(l => h('span', { class: 'pill', style: { color: l.color, fontWeight: 800 } }, l.ch))) : h('p', {}, 'עוד אין מספיק נתונים. אחרי כמה שיעורים יופיע כאן מה כדאי לתרגל.'),
    conf.length ? h('p', {}, 'בלבולים נפוצים: ', ...conf.map(c => h('span', { class: 'pill' }, `${c.a.ch} ↔ ${c.b.ch} (${c.n})`))) : '',
    conf.length ? h('p', {}, 'בלבול בין אותיות דומות (ב/כ, ד/ר, ה/ח/ת, ו/ז/ן) הוא חלק רגיל מהלמידה. משחק "תאומות" מתרגל בדיוק את זה.') : '',
    wrote.length || counts.name ? h('p', {}, 'כמה פעמים נכתבה כל אות במחברת: ', counts.name ? h('span', { class: 'pill' }, `השם שלי: ${counts.name}`) : '', ...wrote.map(id => h('span', { class: 'pill' }, `${BY_ID[id].ch}: ${counts[id]}`))) : '');
}

// ---------- settings ----------
function settingsCard(el, s) {
  const st = s.settings;
  const f = (label, hint, control) => h('div', { class: 'field' }, h('label', {}, label, hint ? h('span', { class: 'hint' }, hint) : ''), control);
  const seg = (opts, cur, on) => {
    const g = h('div', { class: 'seg', role: 'group' });
    opts.forEach(([v, t]) => {
      const b = h('button', { type: 'button', class: String(cur) === String(v) ? 'on' : '' }, t);
      b.addEventListener('click', () => { [...g.children].forEach(c => c.classList.remove('on')); b.classList.add('on'); on(v); store.save(); applySettings(); });
      g.append(b);
    });
    return g;
  };
  const name = h('input', { type: 'text', dir: 'auto', value: s.profile.name || '', 'aria-label': 'שם' });
  name.addEventListener('change', () => { s.profile.name = name.value.trim(); store.save(); applySettings(); });
  const week = h('select', { 'aria-label': 'אות השבוע' }, h('option', { value: '' }, '— בלי —'), ...LETTERS.map(l => h('option', { value: l.id, selected: st.weekLetter === l.id }, `${l.ch} – ${l.name.replace(/[֑-ׇ]/g, '')}`)));
  week.addEventListener('change', () => { st.weekLetter = week.value || null; store.save(); });
  const rate = h('input', { type: 'range', min: '0.8', max: '1.15', step: '0.05', value: st.rate || 1, 'aria-label': 'מהירות דיבור' });
  rate.addEventListener('change', () => { st.rate = Number(rate.value); store.save(); applySettings(); audio.unlock(); audio.say('i_bet'); });
  const devHe = audio.hasDeviceHebrew();
  return card('הגדרות',
    f('שם הילד/ה', 'האותיות של השם יופיעו ראשונות במסלול', name),
    f('פנייה', null, seg([['m', 'בן'], ['f', 'בת']], s.profile.gender, v => (s.profile.gender = v))),
    f('סדר האותיות במסע', 'מומלץ: עולמות לפי תוכניות כיתה א׳ (מ, ר, ש, ל קודם; אותיות דומות לא באותו עולם). במסך "כל האותיות" אפשר תמיד לבחור כל אות.', seg([['worlds', 'עולמות (מומלץ)'], ['alphabet', 'א־ב']], st.order === 'alphabet' ? 'alphabet' : 'worlds', v => (st.order = v))),
    f('אותיות השם קודם', null, seg([[true, 'כן'], [false, 'לא']], !!st.nameFirst, v => (st.nameFirst = v))),
    f('אות השבוע בגן', 'האות שהגן לומד השבוע נפתחת מיד ומופיעה כבאה בתור', week),
    f('אותיות סופיות', null, seg([[true, 'כן'], [false, 'לא']], st.finals, v => (st.finals = v))),
    f('לפתוח את כל האותיות', 'כשהילד/ה כבר מכיר/ה חלק מהאותיות', seg([[false, 'לפי הסדר'], [true, 'הכול פתוח']], st.open, v => (st.open = v))),
    f('הגבלת זמן יומית', 'בסוף הזמן אוֹתִי הולך לישון בעדינות, בלי עונש', seg([[0, 'בלי'], [10, '10′'], [15, '15′'], [20, '20′'], [30, '30′']], st.dailyLimit, v => (st.dailyLimit = Number(v)))),
    f('קושי הכתיבה', 'כמה סטייה מהקו מותרת בעקיבה', seg([[1.35, 'קל'], [1, 'רגיל'], [0.8, 'מאתגר']], st.tolerance || 1, v => (st.tolerance = Number(v)))),
    f('הקול', devHe ? 'אפשר להשתמש בקול העברי של המכשיר' : 'במכשיר הזה לא נמצא קול עברי מובנה', seg([['pack', 'חבילת הקול'], ['device', 'קול המכשיר']], st.voice, v => (st.voice = v))),
    f('מהירות דיבור', null, rate),
    f('צלילי משחק', null, seg([[true, 'פועלים'], [false, 'כבויים']], st.sfx, v => (st.sfx = v))),
  );
}

// ---------- recordings ----------
function recordCard(s) {
  const body = h('div');
  const sel = h('select', { 'aria-label': 'מה להקליט' },
    h('option', { value: 'general' }, 'השם של הילד/ה ומשפטים כלליים'),
    ...LETTERS.map(l => h('option', { value: l.id }, `האות ${l.ch}`)));
  let stream = null, rec = null, recKey = null, chunks = [];
  const supported = !!(navigator.mediaDevices && window.MediaRecorder);
  const keysFor = (v) => {
    if (v === 'general') return [['childName', `השם: ${s.profile.name || '(לא הוגדר)'}`], ...['hello', 'pickMode', 'newLetter', 'good1', 'good9', 'pSound', 'pFound', 'tryAgain', 'together', 'startGreen'].map(k => [k, BANK[k].text])];
    const l = BY_ID[v];
    const keys = ['n_', 'i_', 'ss_', 's_', 'shape_', 'say_', 'wh_', 'q_'].map(p => p + l.id).filter(k => BANK[k]);
    const words = wordsFor(l.id, (worldOf(l.id) || {}).id).slice(0, 4).flatMap(w => [`w_${w.id}`, l.final ? `we_${w.id}` : `ws_${w.id}`]);
    return [...keys, ...words].filter(k => BANK[k]).map(k => [k, BANK[k].text]);
  };
  async function render() {
    const have = new Set(await store.recordings.keys());
    body.replaceChildren(...keysFor(sel.value).map(([k, t]) => {
      const row = h('div', { class: 'rec-row' }, h('span', { class: 'rt' }, t), have.has(k) ? h('span', { class: 'has' }, 'מוקלט ✓') : '');
      const r = h('button', { class: 'pbtn small', type: 'button' }, recKey === k ? '■ עצירה' : '● הקלטה');
      r.addEventListener('click', () => toggleRec(k));
      const p = h('button', { class: 'pbtn ghost small', type: 'button' }, '▶');
      p.addEventListener('click', () => { audio.unlock(); audio.forget(k); audio.say(k); });
      row.append(r, p);
      if (have.has(k)) {
        const d = h('button', { class: 'pbtn danger small', type: 'button' }, '✕');
        d.addEventListener('click', async () => { await store.recordings.del(k); audio.forget(k); render(); });
        row.append(d);
      }
      return row;
    }));
  }
  async function toggleRec(k) {
    if (rec && recKey === k) { rec.stop(); return; }
    if (rec) rec.stop();
    try {
      stream = stream || await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    } catch { toast('אין גישה למיקרופון'); return; }
    const mime = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find(m => MediaRecorder.isTypeSupported(m)) || '';
    rec = new MediaRecorder(stream, mime ? { mimeType: mime } : {});
    chunks = []; recKey = k;
    rec.ondataavailable = e => e.data.size && chunks.push(e.data);
    rec.onstop = async () => {
      const blob = new Blob(chunks, { type: rec.mimeType || mime || 'audio/mp4' });
      rec = null; const key = recKey; recKey = null;
      if (blob.size > 800) { await store.recordings.set(key, blob); audio.forget(key); toast('נשמר'); }
      render();
    };
    rec.start();
    render();
  }
  sel.addEventListener('change', render);
  render();
  return card('להקליט את הקול שלכם',
    h('p', {}, 'ילדים מתחברים במיוחד לקול של הורה. כל משפט שתקליטו יחליף את הקול המובנה. כדאי להתחיל מהשם של הילד/ה, משמות האותיות ומהצלילים (בָּ, מָ...). את צלילי ה"נמשכים" אפשר להקליט ארוכים: "מממ", "ססס", "ששש".'),
    supported ? '' : h('p', { style: { color: 'var(--berry-d)' } }, 'בדפדפן הזה אין אפשרות הקלטה.'),
    h('div', { class: 'field' }, h('label', {}, 'מה להקליט'), sel), body);
}

function tipsCard(s) {
  const next = BY_ID[store.nextLetter()];
  return card('איך עוזרים מהבית',
    h('ul', {},
      h('li', {}, 'מעט וקבוע: 10–15 דקות ביום עדיף על שעה פעם בשבוע. אחרי שיעור אחד או שניים כדאי לעצור בנקודה טובה.'),
      h('li', {}, 'לשבת ביחד: משחק משותף משפר את הלמידה. אמרו בקול יחד עם אוֹתִי, ושאלו "מה עוד מתחיל ב...?".'),
      h('li', {}, 'לשבח את המאמץ ולא את הילד: "הקשבת טוב לצליל!" עדיף על "אתה גאון". כך קל יותר לנסות שוב אחרי טעות.'),
      h('li', {}, 'השם קודם: האותיות של השם הן העוגן הראשון לקריאה. כתבו את השם על דלת החדר, על ציורים ועל כוס.'),
      h('li', {}, 'כתיבה: מתחילים מלמעלה, מימין לשמאל, בכתב דפוס. בגן לא לומדים כתב יד.'),
      h('li', {}, 'לא לחץ: לפי משרד החינוך אין חובה לדעת את כל האותיות בסוף הגן. הממוצע בכניסה לכיתה א׳ הוא 18 מתוך 22.'),
    ),
    next ? h('p', {}, h('b', {}, `רעיון לאות הבאה (${next.ch}): `), next.tip) : '');
}

function aboutCard(el, s) {
  const reset = h('button', { class: 'pbtn danger', type: 'button' }, 'איפוס התקדמות');
  let armed = false;
  reset.addEventListener('click', () => {
    if (!armed) { armed = true; reset.textContent = 'לחצו שוב כדי למחוק הכול'; setTimeout(() => { armed = false; reset.textContent = 'איפוס התקדמות'; }, 4000); return; }
    store.reset(); applySettings(); go('start');
  });
  const copy = h('button', { class: 'pbtn ghost', type: 'button' }, 'העתקת גיבוי');
  copy.addEventListener('click', async () => { try { await navigator.clipboard.writeText(store.exportJSON()); toast('הועתק'); } catch { toast('לא הצלחתי להעתיק'); } });
  return card('על השיטה',
    h('p', {}, 'אוֹתִי נבנה לפי תוכנית הלימודים החדשה בשפה ואוריינות של משרד החינוך (תשפ״ו), לפי תוכניות הקריאה הנפוצות בכיתה א׳ (קסם וחברים, קוראים בא׳), ולפי מחקרים על למידה דיגיטלית בגיל הרך. מה זה אומר בפועל:'),
    h('ul', {},
      h('li', {}, 'שם, צורה וצליל של כל אות נלמדים ביחד. יחידת הצליל היא צירוף (עיצור ותנועה), למשל בָּ.'),
      h('li', {}, 'כתיבה בשלושה שלבים: נקודות, עקיבה, ואז מהזיכרון, עם כיווני כתיבה מלמעלה ומימין.'),
      h('li', {}, 'חזרה מרווחת: אותיות שקשות יותר חוזרות יותר. אות "מבוססת" רק אחרי הצלחה בשני ימים שונים.'),
      h('li', {}, 'בלי פרסומות, בלי טיימרים, בלי "חיים" ובלי חנות. התלבושות נפתחות כשמסיימים שלב.'),
    ),
    offlineLine(),
    h('p', { style: { fontSize: '14px' } }, 'קרדיטים: הקריינות בקול Erinome של Google (Chirp 3 HD, עברית), שעבר בדיקת דיוק בזיהוי דיבור. האיורים נוצרו במיוחד בעזרת Flux 2. גופנים Heebo ו־Fredoka (רישיון SIL OFL 1.1). נתוני סדר וכיוון הקווים מבוססים על how-to-write-letters מאת Moti Sorkin (רישיון MIT), עם התאמות.'),
    h('div', { style: { display: 'flex', gap: '10px', flexWrap: 'wrap' } }, copy, reset));
}

// How much of the app is stored on the device for use without internet.
function offlineLine() {
  const p = h('p', { style: { fontSize: '14px', fontWeight: '700' } });
  p.hidden = true;
  offlineStatus().then(s => {
    if (!s) return;
    p.textContent = s.done >= s.total
      ? 'עבודה בלי אינטרנט: כל הקבצים כבר שמורים במכשיר ✓'
      : `הורדה לעבודה בלי אינטרנט: ${s.done} מתוך ${s.total} קבצים. כדאי להשאיר את האפליקציה פתוחה ב־Wi‑Fi עד שההורדה תסתיים.`;
    p.hidden = false;
  });
  return p;
}
