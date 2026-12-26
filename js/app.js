// Boot: wire settings into audio, track play time, guard the daily limit, start at the splash.
import * as store from './store.js';
import * as audio from './audio.js';
import { go, currentScreen } from './nav.js';
import { h, btn } from './ui.js';
import { createMascot } from './mascot.js';

export function applySettings() {
  const s = store.get();
  audio.configure({ voice: s.settings.voice, sfx: s.settings.sfx, rate: s.settings.rate, childName: s.profile.name });
}
applySettings();

// No pinch-zoom / double-tap zoom on iOS (user-scalable=no is ignored since iOS 10).
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('dblclick', e => e.preventDefault(), { passive: false });

// Play-time tracking (counts only kid screens, only while visible).
const KID = new Set(['home', 'journey', 'world', 'alphabet', 'lesson', 'games', 'album', 'closet', 'myname', 'nikud', 'notebook']);
setInterval(() => {
  if (document.visibilityState !== 'visible' || !KID.has(currentScreen())) return;
  store.tick(10);
  if (store.timeUp() && !document.querySelector('.overlay.tired')) showTired();
}, 10000);

export function showTired() {
  audio.stop();
  const m = createMascot({ size: 200, wearing: store.wearing() });
  m.mood('happy');
  const ov = h('div', { class: 'overlay tired' },
    h('div', { style: { fontSize: '70px' } }, '🌙'),
    m.el,
    h('p', { class: 'speech' }, 'אוֹתִי קְצָת עָיֵף. נִפָּגֵשׁ מָחָר!'),
    btn('הורים: עוד 10 דקות', () => { ov.remove(); go('parent', { extend: true }); }, 'white'));
  document.body.append(ov);
  audio.say('tired');
}

const devHost = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && !location.search.includes('sw=1');
const swOn = 'serviceWorker' in navigator && location.protocol !== 'file:' && !devHost;
// Ask the active service worker something ('fill' = download whatever is still missing, 'status' = how much is stored).
function swAsk(type, ms = 4000) {
  const ask = navigator.serviceWorker.ready.then(reg => new Promise(res => {
    const ch = new MessageChannel();
    ch.port1.onmessage = e => res(e.data);
    reg.active.postMessage(type, [ch.port2]);
  }));
  return Promise.race([ask, new Promise(res => setTimeout(() => res(null), ms))]).catch(() => null);
}
// { done, total } files stored for offline use, or null when there is no service worker.
export const offlineStatus = () => swOn ? swAsk('status') : Promise.resolve(null);
if (swOn) {
  // A new version took over: finish its downloads, and if nobody is playing yet, start using it right away.
  let had = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (had && currentScreen() === 'start') return location.reload();
    had = true; swAsk('fill');
  });
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').then(() => swAsk('fill')).catch(() => {}));
}

go('start');
