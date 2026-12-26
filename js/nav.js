// Screen router + shared kid top bar.
import * as audio from './audio.js';
import * as store from './store.js';
import { h, btn } from './ui.js';

const root = () => document.getElementById('app');
let cleanup = null;
let current = null;
let goToken = 0;

const loaders = {
  start: () => import('./screens/start.js'),
  home: () => import('./screens/home.js'),
  journey: () => import('./screens/journey.js'),
  map: () => import('./screens/journey.js'),
  world: () => import('./screens/world.js'),
  alphabet: () => import('./screens/alphabet.js'),
  lesson: () => import('./screens/lesson.js'),
  games: () => import('./screens/games.js'),
  album: () => import('./screens/album.js'),
  closet: () => import('./screens/closet.js'),
  parent: () => import('./screens/parent.js'),
  nikud: () => import('./screens/nikud.js'),
  notebook: () => import('./screens/notebook.js'),
  myname: () => import('./screens/myname.js'),
};

export function currentScreen() { return current; }

export async function go(name, params = {}) {
  const token = ++goToken;
  audio.stop();
  if (cleanup) { try { cleanup(); } catch (e) { console.error(e); } cleanup = null; }
  const mod = await loaders[name]();
  if (token !== goToken) return;
  const el = h('section', { class: `screen screen-${name}` });
  root().replaceChildren(el);
  current = name;
  document.body.dataset.screen = name;
  try { cleanup = mod.default(el, params) || null; } catch (e) { console.error(e); }
}

// Kid top bar: home on the start side (right), stars on the end side (left).
export function topbar({ home = true, onHome, replay, middle, stars = true } = {}) {
  const bar = h('header', { class: 'topbar' });
  const start = h('div', { class: 'topbar-side' });
  const end = h('div', { class: 'topbar-side end' });
  if (home) start.append(btn(h('span', { 'aria-hidden': 'true' }, '🏠'), onHome || (() => go('home')), 'iconbtn', { 'aria-label': 'למסלול' }));
  if (replay) start.append(btn(h('span', { 'aria-hidden': 'true' }, '👂'), replay, 'iconbtn replay', { 'aria-label': 'לשמוע שוב' }));
  if (stars) end.append(h('div', { class: 'starcount', 'aria-label': 'כוכבים' }, h('span', { 'aria-hidden': 'true' }, '⭐'), h('b', {}, String(store.get().stars))));
  bar.append(start, h('div', { class: 'topbar-mid' }, middle || ''), end);
  return bar;
}

export function refreshStars() {
  const b = document.querySelector('.starcount b');
  if (b) b.textContent = String(store.get().stars);
}
