// Finger tracing on canvas. Three scaffold levels (LetterSchool-style, research-backed):
//   'dots'  – tap the numbered start dots in order
//   'trace' – trace each stroke along a visible track, starting at the green dot, following the arrow
//   'write' – write from memory on a faint outline; checked loosely by waypoints
// Feedback comes after each stroke; misses get hints, and after 3 misses the stroke is done together.
import { STROKES, TOP, BASE } from './strokes.js';
import { sfx } from './audio.js';

const Y0 = 0.27, Y1 = 0.88;          // vertical crop of the letter box (covers ל ascender + descenders)
const MAX_W = 0.5;                    // widest letter (ש) ≈ 0.49

export function createTracer(container, ch, { color = '#8A5CF6', mode = 'trace', tolerance = 1, onStroke, onDone, onMiss } = {}) {
  const data = STROKES[ch];
  const canvas = document.createElement('canvas');
  canvas.className = 'trace-canvas';
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'משטח כתיבה');
  container.append(canvas);
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);

  // Resample each stroke into evenly spaced points (in letter units).
  const strokes = data.strokes.map(pts => resample(pts, 0.006));
  const outline = new Path2D(data.outline);
  let scale = 1, ox = 0, oy = 0, W = 0, H = 0;

  let si = 0;                // current stroke index
  let prog = 0;              // furthest sample reached in the current stroke
  let drawing = false;
  let misses = 0;
  let done = false;
  let ink = [];              // free-ink points (write mode) for the current stroke
  const finished = [];       // finished strokes (as resampled points)
  let follower = null;       // {x,y} finger position
  let demo = null;           // demo animation state
  let tappedDots = 0;
  let raf = 0;

  function resize() {
    const box = container.getBoundingClientRect();
    const aspect = MAX_W / (Y1 - Y0) * 1.25;
    let w = box.width, hgt = box.height;
    if (w / hgt > aspect) w = hgt * aspect; else hgt = w / aspect;
    W = Math.max(200, Math.floor(w)); H = Math.max(200, Math.floor(hgt));
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    canvas.width = W * dpr; canvas.height = H * dpr;
    scale = H / (Y1 - Y0);
    ox = (W - data.w * scale) / 2;
    oy = -Y0 * scale;
    draw();
  }
  const toPx = (p) => [ox + p[0] * scale, oy + p[1] * scale];
  const toLetter = (x, y) => [(x - ox) / scale, (y - oy) / scale];

  const tol = () => 0.055 * tolerance;          // corridor half-width in letter units
  const startTol = () => 0.07 * tolerance;

  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    // writing lines (top + base), like a school notebook
    ctx.strokeStyle = '#DCE6F5'; ctx.lineWidth = 3; ctx.setLineDash([10, 10]);
    for (const y of [TOP, BASE]) { ctx.beginPath(); ctx.moveTo(16, oy + y * scale); ctx.lineTo(W - 16, oy + y * scale); ctx.stroke(); }
    ctx.setLineDash([]);

    ctx.save();
    ctx.translate(ox, oy); ctx.scale(scale, scale);
    // the letter shape: light track (trace/dots) or faint ghost (write)
    ctx.fillStyle = mode === 'write' ? 'rgba(31,42,68,.06)' : '#EEF1F8';
    ctx.fill(outline);
    if (mode !== 'write') {
      // a fatter rounded track along the strokes, so the finger has room
      ctx.strokeStyle = '#EEF1F8'; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 0.075;
      for (const s of strokes) polyline(s);
      // dotted centre line for the current stroke
      if (!done && strokes[si]) {
        ctx.strokeStyle = 'rgba(31,42,68,.28)'; ctx.lineWidth = 0.008; ctx.setLineDash([0.012, 0.016]);
        polyline(strokes[si]); ctx.setLineDash([]);
      }
    }
    // finished strokes in colour
    ctx.strokeStyle = color; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 0.06;
    for (const s of finished) polyline(s);
    // progress on current stroke (trace mode) or free ink (write mode)
    if (!done && strokes[si]) {
      if (mode === 'trace' && prog > 0) polyline(strokes[si].slice(0, prog + 1));
      if (mode === 'write' && ink.length > 1) { ctx.lineWidth = 0.05; polyline(ink); }
    }
    // demo animation
    if (demo) {
      ctx.strokeStyle = color; ctx.globalAlpha = 0.55; ctx.lineWidth = 0.06;
      polyline(strokes[demo.si].slice(0, Math.max(1, Math.floor(demo.k))));
      ctx.globalAlpha = 1;
    }
    ctx.restore();

    // start dot + direction arrow for the current stroke
    if (!done && strokes[si] && mode !== 'write') {
      if (mode === 'dots') {
        strokes.forEach((s, i) => { if (i >= tappedDots) dot(toPx(s[0]), i === tappedDots ? '#2E9E5B' : '#A9B3C9', String(i + 1), i === tappedDots); });
      } else {
        const s = strokes[si];
        const p0 = toPx(s[0]);
        arrowAlong(s, prog);
        dot(p0, '#2E9E5B', String(si + 1), prog === 0);
      }
    }
    if (mode === 'write' && !done && strokes[si] && misses >= 1) {
      dot(toPx(strokes[si][0]), '#2E9E5B', String(si + 1), true); // hint: where to start
    }
    // follower (a little ladybug rides along under the finger)
    if (follower && drawing) {
      ctx.font = `${Math.round(scale * 0.075)}px serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('🐞', follower[0], follower[1] - scale * 0.06);
    }
  }
  function polyline(pts) {
    if (pts.length < 2) return;
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.stroke();
  }
  function dot([x, y], fill, label, pulse) {
    const r = Math.max(16, scale * 0.032) * (pulse ? 1 + 0.12 * Math.sin(performance.now() / 180) : 1);
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = fill; ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = `700 ${Math.round(r * 1.1)}px Fredoka, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, x, y + 1);
  }
  function arrowAlong(s, from) {
    // a short arrow just ahead of the progress point, showing direction
    const a = Math.min(s.length - 1, from + 6), b = Math.min(s.length - 1, from + 16);
    if (b <= a) return;
    const [x1, y1] = toPx(s[a]), [x2, y2] = toPx(s[b]);
    const ang = Math.atan2(y2 - y1, x2 - x1);
    const L = Math.max(14, scale * 0.028);
    ctx.save(); ctx.translate(x2, y2); ctx.rotate(ang);
    ctx.fillStyle = 'rgba(46,158,91,.9)';
    ctx.beginPath(); ctx.moveTo(L, 0); ctx.lineTo(-L * 0.6, -L * 0.75); ctx.lineTo(-L * 0.6, L * 0.75); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function loop() {
    draw();
    raf = requestAnimationFrame(loop);
  }

  // ---------- input ----------
  function pos(e) {
    const r = canvas.getBoundingClientRect();
    // map from on-screen size to the drawing size (they differ if CSS shrinks the canvas)
    return [(e.clientX - r.left) * (W / r.width), (e.clientY - r.top) * (H / r.height)];
  }
  canvas.addEventListener('pointerdown', e => {
    if (done || demo) return;
    try { canvas.setPointerCapture(e.pointerId); } catch {}
    const [x, y] = pos(e); const p = toLetter(x, y);
    follower = [x, y];
    if (mode === 'dots') {
      const target = strokes[tappedDots][0];
      if (dist(p, target) < startTol() * 1.6) {
        sfx('pop'); tappedDots++;
        if (tappedDots >= strokes.length) finish();
      } else { miss(); }
      return;
    }
    if (mode === 'trace') {
      const s = strokes[si];
      if (dist(p, s[Math.max(0, prog)]) < startTol() || (prog === 0 && dist(p, s[0]) < startTol())) { drawing = true; }
      else { miss(); }
      return;
    }
    // write: start anywhere; the stroke is judged on lift
    drawing = true; ink = [p];
  });
  canvas.addEventListener('pointermove', e => {
    if (!drawing) return;
    let evs = (e.getCoalescedEvents && e.getCoalescedEvents()) || [];
    if (!evs.length) evs = [e];
    for (const ev of evs) {
      const [x, y] = pos(ev); const p = toLetter(x, y);
      follower = [x, y];
      if (mode === 'write') { if (dist(p, ink[ink.length - 1]) > 0.004) ink.push(p); continue; }
      const s = strokes[si];
      // advance along the stroke while the finger stays near the next samples
      let advanced = false;
      for (let k = prog + 1; k < Math.min(s.length, prog + 14); k++) {
        if (dist(p, s[k]) < tol()) { prog = k; advanced = true; }
      }
      if (advanced && Math.random() < 0.18) sfx('draw');
      // off the track (far from where we are) → this stroke attempt fails
      if (!advanced && dist(p, s[prog]) > tol() * 2.6) { drawing = false; prog = 0; miss(); return; }
      if (prog >= s.length - 3) { completeStroke(); drawing = false; return; }
    }
  });
  const up = () => {
    if (!drawing) return;
    drawing = false; follower = null;
    if (mode === 'write') return judgeInk();
    // lifted early: keep progress if past 85%, else reset this stroke softly
    const s = strokes[si];
    if (prog >= s.length * 0.85) completeStroke();
    else if (prog > 0) { prog = 0; miss(); }
  };
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);

  function judgeInk() {
    const s = strokes[si];
    if (ink.length < 4) { ink = []; return; }
    // forgiving check: start near the stroke start, end near its end, and pass most waypoints in order
    const W8 = 8;
    const way = Array.from({ length: W8 }, (_, i) => s[Math.round(i * (s.length - 1) / (W8 - 1))]);
    let hit = 0, j = 0;
    for (const wp of way) {
      while (j < ink.length && dist(ink[j], wp) > tol() * 1.7) j++;
      if (j < ink.length) hit++; else break;
    }
    const startOk = dist(ink[0], s[0]) < tol() * 2.2;
    if (startOk && hit >= W8 * 0.7) { ink = []; completeStroke(); }
    else { ink = []; miss(); }
  }

  function completeStroke() {
    finished.push(strokes[si]);
    misses = 0; prog = 0;
    sfx('good');
    onStroke && onStroke(si);
    si++;
    if (si >= strokes.length) finish();
  }
  function finish() {
    done = true; follower = null;
    if (mode === 'dots') strokes.forEach(s => finished.includes(s) || finished.push(s));
    draw();
    setTimeout(() => onDone && onDone(), 450);
  }
  function miss() {
    misses++;
    sfx('oops');
    onMiss && onMiss(misses);
    if (misses === 2) showDemo();
    if (misses >= 3) {           // do it together: animate, then count the stroke as done
      showDemo(() => {
        if (mode === 'dots') { tappedDots = Math.min(strokes.length, tappedDots + 1); misses = 0; if (tappedDots >= strokes.length) finish(); }
        else completeStroke();
      });
    }
  }
  function showDemo(after) {
    if (mode === 'dots') { after && setTimeout(after, 400); return; }
    const target = si;
    demo = { si: target, k: 1 };
    const total = strokes[target].length;
    const t0 = performance.now();
    const step = (t) => {
      if (!demo) return;
      demo.k = Math.min(total, ((t - t0) / 900) * total);
      if (demo.k < total) requestAnimationFrame(step);
      else setTimeout(() => { demo = null; after && after(); }, 250);
    };
    requestAnimationFrame(step);
  }

  // Public: play the whole letter as a demo, stroke by stroke.
  async function playDemo() {
    for (let i = si; i < strokes.length; i++) {
      await new Promise(res => {
        demo = { si: i, k: 1 };
        const total = strokes[i].length, t0 = performance.now();
        const step = (t) => { demo.k = Math.min(total, ((t - t0) / 800) * total); if (demo.k < total) requestAnimationFrame(step); else setTimeout(res, 150); };
        requestAnimationFrame(step);
      });
    }
    demo = null;
  }

  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();
  raf = requestAnimationFrame(loop);

  return {
    canvas, playDemo,
    destroy() { cancelAnimationFrame(raf); ro.disconnect(); canvas.remove(); },
  };
}

function dist(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }
function resample(pts, step) {
  const out = [pts[0]];
  let carry = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i];
    const seg = dist(a, b);
    let t = step - carry;
    while (t <= seg) { const k = t / seg; out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); t += step; }
    carry = seg - (t - step);
  }
  const last = pts[pts.length - 1];
  if (dist(out[out.length - 1], last) > step * 0.3) out.push(last);
  return out;
}
