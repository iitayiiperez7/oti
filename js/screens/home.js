// Home: the child picks where to go. Everything flows right-to-left; the journey door is first (rightmost).
import * as store from '../store.js';
import * as audio from '../audio.js';
import { BY_ID } from '../data.js';
import { WORD } from '../content.js';
import { go, topbar } from '../nav.js';
import { h, btn, onTap, sample, popEl } from '../ui.js';
import { createMascot } from '../mascot.js';

export default function home(el, params = {}) {
  const cur = store.nextLetter();
  const ch = store.chapterOf(cur) || store.chapters()[0];
  const world = ch.world;
  const L = BY_ID[cur];

  const gear = btn(h('span', { 'aria-hidden': 'true' }, '⚙️'), () => go('parent'), 'iconbtn gear', { 'aria-label': 'אזור הורים' });
  el.append(topbar({ home: false, middle: h('h1', { class: 'home-title' }, 'אוֹתִי') }));
  el.querySelector('.topbar-side').append(gear);

  const m = createMascot({ size: 170, wearing: store.wearing() });
  m.setLetter(L.ch, L.color);
  const bubble = h('p', { class: 'speech home-speech' }, store.get().profile.name ? `היי ${store.get().profile.name}!` : 'היי!');
  const hero = h('div', { class: 'home-hero' }, m.el, bubble);
  onTap(m.el, () => { m.jump(); audio.say(sample(['oti1', 'oti2', 'oti3', 'oti4', 'oti5'])); }, { sound: null });

  const door = (cls, label, art, onClick, aria) => {
    const b = h('button', { class: 'door ' + cls, 'aria-label': aria || label }, art, h('span', { class: 'door-label' }, label));
    onTap(b, () => { popEl(b); onClick(); });
    return b;
  };
  const sceneImg = world.id === 'myname' ? h('div', { class: 'door-art letters' }, ...store.nameLetters().slice(0, 3).map(id => h('span', { style: { color: BY_ID[id].color } }, BY_ID[id].ch)))
    : h('img', { class: 'door-scene', src: `img/scene/${world.id}.jpg`, alt: '', onerror: "this.style.visibility='hidden'" });
  const journeyDoor = door('journey', `המסע · ${plain(world.name)}`, h('div', { class: 'door-art scene' }, sceneImg,
    h('span', { class: 'door-letter', style: { '--lc': L.color } }, L.ch)), () => go('journey'), 'מסע העולמות');
  const pic = id => h('img', { class: 'door-pic', src: `img/w/${id}.jpg`, alt: '', onerror: "this.style.visibility='hidden'" });
  const grid = h('nav', { class: 'home-grid' },
    journeyDoor,
    door('alpha', 'כל האותיות', h('div', { class: 'door-art letters' }, h('span', { style: { color: '#E63956' } }, 'א'), h('span', { style: { color: '#2F6FED' } }, 'ב'), h('span', { style: { color: '#2E9E5B' } }, 'ג')), () => go('alphabet')),
    door('games', 'משחקים', h('div', { class: 'door-art' }, pic('kadur')), () => go('games')),
    door('nikud', 'ניקוד', h('div', { class: 'door-art letters' }, h('span', { style: { color: '#7B4FE0' } }, 'אָ'), h('span', { style: { color: '#F2780C' } }, 'אִ')), () => go('nikud')),
    door('notebook', 'המחברת שלי', h('div', { class: 'door-art notebook-art' }, h('span', {}, 'א א א')), () => go('notebook')),
    door('name', 'השם שלי', h('div', { class: 'door-art' }, pic('michchol')), () => go('myname')),
    door('album', 'אלבום', h('div', { class: 'door-art' }, pic('sefer')), () => go('album')),
    door('closet', 'הארון', h('div', { class: 'door-art' }, pic('kova')), () => go('closet')),
  );
  el.append(h('div', { class: 'home-body' }, hero, grid));

  (async () => {
    if (params.greet) {
      m.mood('happy');
      await audio.say(params.greet);
      m.mood('idle');
    }
  })();
}

function plain(s) { return s.replace(/[֑-ׇ]/g, ''); }
