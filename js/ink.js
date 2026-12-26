// Does free handwriting look like the letter? Compares shapes only: stroke order, speed and small shifts don't matter.
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
function even(strokes, step = 0.012) {              // evenly spaced points along all strokes
  const out = [];
  for (const s of strokes) {
    out.push(s[0]);
    let last = s[0];
    for (const p of s) {
      let d = dist(last, p);
      while (d >= step) { last = [last[0] + (p[0] - last[0]) * step / d, last[1] + (p[1] - last[1]) * step / d]; out.push(last); d = dist(last, p); }
    }
  }
  return out;
}
const box = pts => { const x = pts.map(p => p[0]), y = pts.map(p => p[1]); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; };

// evenly spaced points that also know which way the line runs there (0..PI, so drawing direction doesn't matter)
function withDir(pts) {
  return pts.map((p, i) => {
    const a = pts[Math.max(0, i - 3)], b = pts[Math.min(pts.length - 1, i + 3)];
    const ok = dist(a, b) > .01 && dist(a, b) < .1;
    return [p[0], p[1], ok ? (Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI) % Math.PI : null];
  });
}
const turn = (a, b) => { if (a === null || b === null) return 0; const d = Math.abs(a - b); return Math.min(d, Math.PI - d); };

// How well the ink covers the model and stays on it, 0..1 each.
export function compare(ink, model, tolerance = 1) {
  const M = withDir(even(model)), I0 = withDir(even(ink.filter(s => s.length)));
  const a = box(I0), b = box(M);
  // a child's letter may sit a little off, or be somewhat bigger or smaller: line it up, within limits
  const lim = (v, m) => Math.max(-m, Math.min(m, v));
  const hI = a[3] - a[1], hM = b[3] - b[1], wI = a[2] - a[0], wM = b[2] - b[0];
  const k = Math.max(.72, Math.min(1.4, Math.max(hM, wM) / Math.max(hI, wI, .01)));
  const ci = [(a[0] + a[2]) / 2, (a[1] + a[3]) / 2], cm = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2];
  const dx = lim(cm[0] - ci[0], .11), dy = lim(cm[1] - ci[1], .09);
  const I = I0.map(p => [ci[0] + dx + (p[0] - ci[0]) * k, ci[1] + dy + (p[1] - ci[1]) * k, p[2]]);
  const tol = 0.05 * tolerance;
  const near = (p, list) => list.some(q => dist(p, q) < tol && turn(p[2], q[2]) < 1);
  const share = (list, other) => list.filter(p => near(p, other)).length / list.length;
  const mean = (list, other) => list.reduce((t, p) => t + Math.min(.12, Math.min(...other.map(q => dist(p, q)))), 0) / list.length;
  return { cover: share(M, I), clean: share(I, M), off: mean(M, I) + mean(I, M),
    strokes: Math.min(...model.map(s => share(withDir(even([s])), I))) };
}

// ink, model: arrays of strokes in letter units. others: models of the other letters – if the ink is
// clearly closer to one of them, it isn't this letter.
// Returns { ok, full, length } – length = how much was written compared to the model.
export function matchInk(ink, model, tolerance = 1, others = []) {
  const length = even(ink.filter(s => s.length)).length / even(model).length;
  if (length < .45 || length > 2.2) return { ok: false, full: false, length };
  const c = compare(ink, model, tolerance);
  let ok = c.cover > .74 && c.clean > .7 && c.strokes > .5;
  if (ok && others.length) {
    const best = Math.min(...others.map(o => compare(ink, o, tolerance).off));
    if (best < c.off * .72 && c.off - best > .012) ok = false;
  }
  return { ok, full: ok && c.cover > .92, length, ...c };
}

// ה and ח differ only in the small gap above the left leg. Size of that gap in the ink, in letter units.
export function leftGap(ink) {
  const I = even(ink.filter(s => s.length)), b = box(I);
  const ys = I.filter(p => p[0] < b[0] + (b[2] - b[0]) * .4).map(p => p[1]).sort((x, y) => x - y);
  let gap = 0;
  for (let i = 1; i < ys.length; i++) if (ys[i] < b[1] + (b[3] - b[1]) * .75) gap = Math.max(gap, ys[i] - ys[i - 1]);
  return gap;
}
