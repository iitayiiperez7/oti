// Audio engine: voice lines + synthesized sound effects.
// Voice priority per key: parent recording (IndexedDB) → voice pack mp3 → device Hebrew TTS.
import { allLines as oldLines } from './phrases.js';
import { allLines as bankLines } from './voice-lines.js';
import { recordings } from './store.js';

// Text of every line (for device-TTS fallback): human bank first, then the old pack.
const LINES = { ...oldLines() };
for (const [k, v] of Object.entries(bankLines())) LINES[k] = v.text;
let ctx = null;
let master, voiceGain, sfxGain;
const cache = new Map();      // key -> AudioBuffer | null (null = missing)
let seqToken = 0;             // increments to cancel the running sequence
let current = null;           // currently playing source
let settings = { voice: 'pack', sfx: true, rate: 1 };
const listeners = new Set();  // talking-state listeners (mascot mouth)

export function onTalk(fn) { listeners.add(fn); return () => listeners.delete(fn); }
function setTalking(v) { listeners.forEach(fn => fn(v)); }

export function configure(s) {
  settings = { ...settings, ...s };
  // The human voice bank is personalized for Elroy; for any other name, swap name lines for neutral ones.
  settings.personal = (settings.childName || '').replace(/[^\u05D0-\u05EA]/g, '') === 'אלרוי';
}
const NEUTRAL = { hello: 'pickMode', morning: 'journey', noon: 'journey', evening: 'journey', back1: 'journey', back2: 'journey',
  good9: 'good1', good10: 'good2', doneLetter: 'good6', tired: 'goodbye', nameWrite: 'letsWrite', nameDone: 'pWrote', oti4: 'oti2' };

export function unlock() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    ctx = new AC();
    master = ctx.createGain(); master.connect(ctx.destination);
    voiceGain = ctx.createGain(); voiceGain.connect(master);
    sfxGain = ctx.createGain(); sfxGain.gain.value = 0.5; sfxGain.connect(master);
    // Play through the iPhone silent switch (Safari 16.4+ Audio Session API).
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
  }
  if (ctx.state !== 'running') ctx.resume();
  // A silent buffer on the first gesture fully unlocks iOS.
  const b = ctx.createBuffer(1, 1, 22050);
  const s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination); s.start(0);
  // Warm up speech synthesis: iOS needs the first speak() inside a tap.
  try {
    speechSynthesis.getVoices();
    if (!unlock.spoke) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); unlock.spoke = true; }
    speechSynthesis.addEventListener && speechSynthesis.addEventListener('voiceschanged', () => { heVoice = undefined; });
  } catch {}
}

async function decode(arrayBuf) {
  return await new Promise((res, rej) => ctx.decodeAudioData(arrayBuf, res, rej));
}

async function loadKey(key) {
  if (cache.has(key)) return cache.get(key);
  let buf = null;
  try {
    const rec = await recordings.get(key);
    if (rec) buf = await decode(await rec.arrayBuffer());
  } catch {}
  if (!buf && settings.voice === 'pack') {
    // human voice bank (audio/v2) first, then the older synthetic pack
    for (const path of [`audio/v2/${key}.mp3`, `audio/${key}.mp3`]) {
      try {
        const r = await fetch(path);
        if (r.ok) { buf = await decode(await r.arrayBuffer()); break; }
      } catch {}
    }
  }
  cache.set(key, buf);
  return buf;
}

export function forget(key) { cache.delete(key); }
async function recordedOnly(key) {
  try { const rec = await recordings.get(key); if (rec) return await decode(await rec.arrayBuffer()); } catch {}
  return null;
}

export function preload(keys) { if (ctx) keys.forEach(k => loadKey(k)); }

function playBuffer(buf, token) {
  return new Promise(resolve => {
    if (token !== seqToken) return resolve();
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = settings.rate || 1;
    src.connect(voiceGain);
    current = src;
    setTalking(true);
    let finished = false;
    const end = () => { if (finished) return; finished = true; if (current === src) { current = null; setTalking(false); } resolve(); };
    src.onended = end;
    // Safety net: a suspended/interrupted AudioContext (iOS calls, Siri…) never fires onended.
    setTimeout(end, (buf.duration / (settings.rate || 1)) * 1000 + 600);
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    src.start();
  });
}

let heVoice;
function hebrewVoice() {
  if (heVoice !== undefined) return heVoice;
  try {
    const vs = speechSynthesis.getVoices();
    heVoice = vs.find(v => /he[-_]IL/i.test(v.lang) && /enhanced|premium/i.test(v.name))
      || vs.find(v => /^he/i.test(v.lang)) || null;
    if (!vs.length) heVoice = undefined; // not loaded yet, retry later
  } catch { heVoice = null; }
  return heVoice || null;
}
export function hasDeviceHebrew() { return !!hebrewVoice(); }

function tts(text, token) {
  return new Promise(resolve => {
    if (token !== seqToken || !('speechSynthesis' in window)) return resolve();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'he-IL';
    const v = hebrewVoice(); if (v) u.voice = v;
    u.rate = 0.85 * (settings.rate || 1);
    u.pitch = 1.15;
    let done = false;
    const finish = () => { if (done) return; done = true; setTalking(false); resolve(); };
    u.onend = finish; u.onerror = finish;
    setTimeout(finish, 1500 + text.length * 160); // iOS sometimes never fires onend
    setTalking(true);
    speechSynthesis.speak(u);
  });
}

// Play one key (or raw text via {tts}) and resolve when finished.
async function playOne(item, token) {
  if (token !== seqToken) return;
  if (typeof item === 'number') return new Promise(r => setTimeout(r, item));
  if (item && item.tts) return tts(item.tts, token);
  if (!settings.personal && NEUTRAL[item]) item = NEUTRAL[item];
  if (item === 'childName') {
    const rec = ctx && settings.personal ? await loadKey('childName') : (ctx ? await recordedOnly('childName') : null);
    if (token !== seqToken) return;
    if (rec) return playBuffer(rec, token);
    return settings.childName ? tts(settings.childName, token) : undefined;
  }
  const buf = ctx ? await loadKey(item) : null;
  if (token !== seqToken) return;
  if (buf) return playBuffer(buf, token);
  const text = LINES[item];
  if (text) return tts(text, token);
}

// say('i_bet') or say(['ss_bet', 300, 'w_bet_0']) – cancels anything already talking.
export async function say(seq) {
  stop();
  const token = seqToken;
  const items = Array.isArray(seq) ? seq : [seq];
  for (const it of items) {
    await playOne(it, token);
    if (token !== seqToken) return false;
  }
  return true;
}

export function stop() {
  seqToken++;
  if (current) { try { current.onended = null; current.stop(); } catch {} current = null; }
  try { speechSynthesis.cancel(); } catch {}
  setTalking(false);
}

if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) window.__otiAudio = { state: () => ctx && ctx.state, say, stop };

export function textOf(key) { return LINES[key] || ''; }

// ---------- Sound effects (synthesized, no files) ----------
function tone(freq, t0, dur, type = 'sine', vol = 0.4, slideTo) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(sfxGain); o.start(t0); o.stop(t0 + dur + 0.02);
}

export function sfx(name) {
  if (!ctx || !settings.sfx) return;
  const t = ctx.currentTime;
  switch (name) {
    case 'tap': tone(660, t, 0.08, 'triangle', 0.25); break;
    case 'pop': tone(500, t, 0.12, 'sine', 0.5, 1400); break;
    case 'good': tone(784, t, 0.12, 'triangle'); tone(1047, t + 0.1, 0.18, 'triangle'); break;
    case 'oops': tone(330, t, 0.18, 'sine', 0.3, 250); break;
    case 'star': [1047, 1319, 1568, 2093].forEach((f, i) => tone(f, t + i * 0.07, 0.15, 'triangle', 0.25)); break;
    case 'win': [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, t + i * 0.11, 0.2, 'triangle', 0.3)); break;
    case 'whoosh': tone(300, t, 0.25, 'sawtooth', 0.08, 1200); break;
    case 'draw': tone(880 + Math.random() * 300, t, 0.05, 'sine', 0.06); break;
    case 'unlock': [392, 523, 659, 784].forEach((f, i) => tone(f, t + i * 0.09, 0.22, 'square', 0.12)); break;
  }
}

export const PRAISE = ['good1', 'good2', 'good3', 'good4', 'good5', 'good6', 'good7', 'good8', 'good9', 'good10'];
// Mix generic praise with the process praise that fits the task (found / sound / write / listen).
export function praiseKey(kind) {
  const specific = { found: 'pFound', sound: 'pSound', write: 'pWrite', listen: 'pListen', tried: 'pTried' }[kind];
  if (specific && Math.random() < 0.45) return specific;
  return PRAISE[Math.floor(Math.random() * PRAISE.length)];
}
