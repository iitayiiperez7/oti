// Generic "listen and choose" round with the research-based error ladder:
//   miss 1 → gentle sound, name what was tapped (a teaching moment), repeat the prompt
//   miss 2 → remove one wrong choice, repeat the prompt
//   miss 3 → highlight the answer and do it together
// No timers, no lives.
import * as audio from './audio.js';
import { h, onTap, shakeEl, wait, wordPic } from './ui.js';

let replayFn = null;
export function setReplay(fn) { replayFn = fn; }
export function replay() { replayFn && replayFn(); }

export function letterOption(l, { font } = {}) {
  const el = h('button', { class: 'tile', style: { '--lc': l.color, fontFamily: font || '' }, 'aria-label': l.name }, l.ch);
  return { id: l.id, el, letter: l, wrongSay: ['thisIs', 200, `n_${l.id}`] };
}
export function pictureOption(word, letter, { showWord = true, highlight = 'first' } = {}) {
  const wordEl = h('span', { class: 'pic-word' });
  // colour the first (or last) letter in the written word
  const chars = [...word.w];
  const isMark = c => /[֑-ׇ]/.test(c);
  let idx = highlight === 'last' ? chars.length - 1 : 0;
  if (highlight === 'last') { while (idx > 0 && isMark(chars[idx])) idx--; }
  let end = idx + 1; while (end < chars.length && isMark(chars[end])) end++;
  const before = chars.slice(0, idx).join(''), mid = chars.slice(idx, end).join(''), after = chars.slice(end).join('');
  wordEl.append(before, h('span', { class: 'first' }, mid), after);
  const el = h('button', { class: 'pic' + (showWord ? '' : ' noword'), style: { '--lc': letter ? letter.color : '' }, 'aria-label': word.w.replace(/[֑-ׇ]/g, '') },
    wordPic(word), wordEl);
  return { id: word.id, el, word, wrongSay: ['thisIsWord', 100, `w_${word.id}`] };
}

// Ask one round. Resolves { mistakes, firstTry } once the right option is tapped.
export function askRound(container, { prompt, options, correct, kind = 'found', praise = true, onWrong, onRight, quiet = false }) {
  return new Promise(resolve => {
    let mistakes = 0, settled = false, busy = false;
    const sayPrompt = () => audio.say(prompt);
    setReplay(sayPrompt);
    options.forEach(o => {
      onTap(o.el, async () => {
        if (settled || busy) return;
        if (o.id === correct) {
          settled = true;
          o.el.classList.remove('hint');
          o.el.classList.add('ok');
          audio.sfx('good');
          onRight && onRight(o);
          if (praise) await audio.say([...(o.rightSay || []), audio.praiseKey(kind)]);
          else if (o.rightSay) await audio.say(o.rightSay);
          await wait(250);
          resolve({ mistakes, firstTry: mistakes === 0 });
          return;
        }
        mistakes++;
        busy = true;
        audio.sfx('oops');
        shakeEl(o.el);
        onWrong && onWrong(o, mistakes);
        if (mistakes === 1) {
          await audio.say([...(o.wrongSay || []), 300, ...prompt]);
        } else if (mistakes === 2) {
          o.el.classList.add('dim');
          await audio.say([Math.random() < .5 ? 'tryAgain' : 'tryAgain2', 200, ...prompt]);
        } else {
          options.forEach(x => x.id !== correct && x.el.classList.add('dim'));
          const c = options.find(x => x.id === correct);
          c && c.el.classList.add('hint');
          await audio.say(['together', 200, ...prompt]);
        }
        busy = false;
      }, { sound: null });
      container.append(o.el);
    });
    if (!quiet) sayPrompt();
  });
}
