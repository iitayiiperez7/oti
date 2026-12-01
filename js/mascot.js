// "אוֹתִי" – the app's original mascot. A round violet bird-creature with a letter badge on its belly.
import { onTalk } from './audio.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

const TEMPLATE = `
<svg viewBox="0 0 200 230" class="oti-svg" aria-hidden="true">
  <ellipse class="oti-shadow" cx="100" cy="218" rx="56" ry="8"/>
  <g class="oti-bodywrap">
    <g class="oti-feet">
      <ellipse cx="76" cy="203" rx="17" ry="9" fill="#FFB627"/>
      <ellipse cx="124" cy="203" rx="17" ry="9" fill="#FFB627"/>
    </g>
    <g class="oti-wing oti-wing-l"><ellipse cx="26" cy="132" rx="15" ry="28" fill="#6E3FE0" transform="rotate(22 26 132)"/></g>
    <g class="oti-wing oti-wing-r"><ellipse cx="174" cy="132" rx="15" ry="28" fill="#6E3FE0" transform="rotate(-22 174 132)"/></g>
    <g class="oti-tuft">
      <path d="M96 46 C88 26 92 12 100 6 C104 18 104 32 102 46 Z" fill="#6E3FE0"/>
      <path d="M90 50 C76 38 72 26 74 18 C84 26 92 36 96 48 Z" fill="#9B74FA"/>
      <path d="M108 50 C120 40 126 28 126 20 C116 26 108 36 104 48 Z" fill="#9B74FA"/>
    </g>
    <path class="oti-body" d="M100 40 C150 40 180 80 180 128 C180 176 146 206 100 206 C54 206 20 176 20 128 C20 80 50 40 100 40 Z" fill="#8A5CF6"/>
    <path d="M60 66 C70 54 86 48 100 48" stroke="#B49BFF" stroke-width="7" stroke-linecap="round" fill="none" opacity=".7"/>
    <ellipse class="oti-belly" cx="100" cy="150" rx="52" ry="46" fill="#F1E9FF"/>
    <text class="oti-badge" x="100" y="152" text-anchor="middle" dominant-baseline="central"></text>
    <g class="oti-eyes">
      <g class="oti-eye"><circle cx="72" cy="90" r="23" fill="#fff"/><circle class="oti-pupil" cx="76" cy="93" r="11" fill="#1F2A44"/><circle cx="80" cy="88" r="4" fill="#fff"/></g>
      <g class="oti-eye"><circle cx="128" cy="90" r="23" fill="#fff"/><circle class="oti-pupil" cx="132" cy="93" r="11" fill="#1F2A44"/><circle cx="136" cy="88" r="4" fill="#fff"/></g>
    </g>
    <g class="oti-happyeyes">
      <path d="M56 94 Q72 74 88 94" stroke="#1F2A44" stroke-width="7" fill="none" stroke-linecap="round"/>
      <path d="M112 94 Q128 74 144 94" stroke="#1F2A44" stroke-width="7" fill="none" stroke-linecap="round"/>
    </g>
    <circle cx="54" cy="116" r="9" fill="#FF7AA2" opacity=".55"/>
    <circle cx="146" cy="116" r="9" fill="#FF7AA2" opacity=".55"/>
    <g class="oti-beak">
      <path class="oti-beak-low" d="M90 114 L110 114 L100 128 Z" fill="#F29E0C"/>
      <path d="M86 108 Q100 98 114 108 L100 120 Z" fill="#FFB627"/>
    </g>
    <text class="oti-hat" x="100" y="40" text-anchor="middle" dominant-baseline="central"></text>
    <text class="oti-glasses" x="100" y="92" text-anchor="middle" dominant-baseline="central"></text>
  </g>
</svg>`;

export function createMascot({ size = 160, letter = null, wearing = null } = {}) {
  const el = document.createElement('div');
  el.className = 'oti';
  el.style.setProperty('--oti-size', size + 'px');
  el.innerHTML = TEMPLATE;
  const badge = el.querySelector('.oti-badge');
  const hat = el.querySelector('.oti-hat');
  const glasses = el.querySelector('.oti-glasses');

  const api = {
    el,
    setLetter(ch, color) {
      badge.textContent = ch || '';
      badge.setAttribute('fill', color || '#1F2A44');
    },
    wear(items) {
      const w = items || {};
      hat.textContent = w.hat || '';
      glasses.textContent = w.glasses || '';
    },
    mood(m) {
      el.classList.remove('is-happy', 'is-think', 'is-sad');
      if (m && m !== 'idle') el.classList.add('is-' + m);
    },
    jump() {
      el.classList.remove('is-jump'); void el.offsetWidth; el.classList.add('is-jump');
    },
    shake() {
      el.classList.remove('is-shake'); void el.offsetWidth; el.classList.add('is-shake');
    },
    destroy() { off(); },
  };
  const off = onTalk(v => el.classList.toggle('is-talking', v));
  // Detach talking listener once the element leaves the DOM.
  const mo = new MutationObserver(() => { if (!el.isConnected) { off(); mo.disconnect(); } });
  requestAnimationFrame(() => el.parentNode && mo.observe(document.body, { childList: true, subtree: true }));
  api.setLetter(letter);
  api.wear(wearing);
  // Blink at random intervals.
  const blink = () => {
    if (!el.isConnected) return;
    el.classList.add('is-blink');
    setTimeout(() => el.classList.remove('is-blink'), 140);
    setTimeout(blink, 2200 + Math.random() * 3000);
  };
  setTimeout(blink, 1500);
  el.addEventListener('click', () => api.jump());
  return api;
}
