// Round runner shared by all games: progress dots, one round after another, mistakes add up for the stars.
import { h } from './ui.js';

export function setDots(ctx, n, done) {
  ctx.dots.replaceChildren(...Array.from({ length: n }, (_, i) => h('i', { class: i < done ? 'done' : '' })));
}

export async function rounds(ctx, n, make) {
  for (let i = 0; i < n; i++) {
    if (!ctx.alive) return;
    setDots(ctx, n, i);
    ctx.stage.replaceChildren();
    const r = await make(i);
    if (!r) continue;
    ctx.total++; ctx.mistakes += Math.min(2, r.mistakes);
  }
  setDots(ctx, n, n);
}
