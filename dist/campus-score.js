/* 风过长廊. Nothing is downloaded or played until an explicit click. */
(() => {
 'use strict';
 if (typeof document === 'undefined') return;
 const get = id => document.getElementById(id);
 const box = get('campusScore'), toggle = get('scoreToggle');
 if (!box || !toggle?.addEventListener || !document.body?.classList?.contains || !document.addEventListener) return;
 const options = get('scoreOptions'), panel = get('scorePanel'), slider = get('scoreVolume');
 const scene = get('scoreScene'), level = get('scoreLevel'), status = get('scoreStatus');
 const LOOP = 108, STORAGE = 'bupt-atlas:score:volume:v1';
 const FILES = ['music/arcade-day.mp3', 'music/arcade-dusk.mp3'];
 const clamp = v => Math.min(100, Math.max(0, Math.round(v)));
 let volume = 46;
 try {
  const stored = localStorage.getItem(STORAGE);
  if (stored !== null && Number.isFinite(+stored)) volume = clamp(+stored);
 } catch { /* Private browsing may disallow storage. */ }
 let enabled = false, away = false, dusk = !document.body.classList.contains('day');
 let ctx, master, intro, layers, decoding, voices, epoch = 0, suspendTimer, errorTimer;
 const audible = () => enabled && !away && !document.hidden;
 const opened = open => {
  panel.hidden = !open;
  options.setAttribute('aria-expanded', String(open));
 };
 function clearError() {
  clearTimeout(errorTimer);
  box.removeAttribute('data-error');
 }
 function reflect() {
  const loading = enabled && !voices && audible();
  toggle.setAttribute('aria-pressed', String(enabled));
  toggle.setAttribute('aria-busy', String(loading));
  toggle.title = enabled ? '暂停《风过长廊》' : '播放《风过长廊》';
  status.textContent = loading ? '配乐载入中' : audible() ? '正在播放《风过长廊》' : '配乐已暂停';
 }
 function updateVolume() {
  slider.value = String(volume);
  level.textContent = volume + '%';
  if (voices && audible()) master.gain.setTargetAtTime(volume / 100, ctx.currentTime, .045);
 }
 function setScene() {
  dusk = !document.body.classList.contains('day');
  scene.textContent = dusk ? '黄昏 · 琴铃' : '白昼 · 木弦';
  // The two arrangements share onsets and melody; a constant-sum morph keeps
  // the common line in place, rather than boosting it in the middle.
  if (voices) {
   const t = ctx.currentTime;
   layers[0].gain.setTargetAtTime(dusk ? 0 : 1, t, .47);
   layers[1].gain.setTargetAtTime(dusk ? 1 : 0, t, .47);
  }
 }
 function context() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) throw new Error('Web Audio unavailable');
  ctx = new AC({latencyHint: 'playback'});
  master = ctx.createGain(); master.gain.value = 0;
  intro = ctx.createGain(); intro.gain.value = 0;
  master.connect(intro);
  intro.connect(ctx.destination);
  layers = FILES.map(() => {
   const g = ctx.createGain(); g.gain.value = 0; g.connect(master); return g;
  });
 }
 async function decode() {
  // Keep the 24 kHz recordings at their native rate (about 40 MiB for both
  // decoded stereo tracks, rather than 80 MiB on a 48 kHz device).
  const Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  let decoder = ctx;
  if (Offline) try { decoder = new Offline(2, 1, 24000); } catch { /* Live fallback. */ }
  const abort = new AbortController();
  const timeout = setTimeout(() => abort.abort(), 30000);
  try {
   return await Promise.all(FILES.map(async file => {
    const res = await fetch(file, {mode:'same-origin', credentials:'same-origin', signal:abort.signal});
    if (!res.ok) throw new Error('Music unavailable: ' + res.status);
    const buffer = await decoder.decodeAudioData(await res.arrayBuffer());
    if (buffer.duration < LOOP || buffer.duration > LOOP + 1 || buffer.numberOfChannels !== 2)
     throw new Error('Invalid score length or channels');
    return buffer;
   }));
  } finally {
   clearTimeout(timeout);
   abort.abort();
  }
 }
 function startPair(buffers) {
  const pair = buffers.map((b,i) => {
   const voice = ctx.createBufferSource();
   voice.buffer = b;
   // The file has matching 250 ms pre/post-roll, so MP3 start/end padding
   // never falls in the audible part, including on decoders ignoring gapless tags.
   voice.loopStart = Math.round((b.length - LOOP * b.sampleRate) / 2) / b.sampleRate;
   voice.loopEnd = voice.loopStart + LOOP;
   voice.loop = true;
   voice.connect(layers[i]);
   layers[i].gain.value = i === +dusk ? 1 : 0;
   return voice;
  });
  const when = ctx.currentTime + .045;
  try {
   for (const voice of pair) voice.start(when, voice.loopStart);
   // The loop starts in a previous note's reverberation. Fade that in once;
   // never duck the music at the normal 108 s boundary.
   intro.gain.setTargetAtTime(1, when, .046);
  } catch (error) {
   for (const voice of pair) { try {voice.stop();} catch {} voice.disconnect(); }
   throw error;
  }
  voices = pair;
  decoding = null;
 }
 function pause(immediate) {
  if (!ctx) return;
  const stop = () => {
   if (!audible() && ctx.state !== 'closed') ctx.suspend().catch(() => {});
  };
  if (immediate) {
   // Hidden tabs may throttle timers; mute and freeze now, not on a future frame.
   const t = ctx.currentTime;
   master.gain.cancelScheduledValues(t);
   master.gain.setValueAtTime(0, t);
   stop();
  } else {
   master.gain.setTargetAtTime(0, ctx.currentTime, .025);
   suspendTimer = setTimeout(stop, 180);
  }
 }
 async function reconcile() {
  const ticket = ++epoch;
  clearTimeout(suspendTimer);
  clearError();
  reflect();
  if (!audible()) return pause(away || document.hidden);
  try {
   if (!ctx) context();
   // Resume inside the user's gesture, before any fetch/decode awaits.
   const running = ctx.resume();
   if (!voices && !decoding) decoding = decode().catch(error => { decoding = null; throw error; });
   const [,buffers] = await Promise.all([running, decoding]);
   if (epoch !== ticket || !audible()) return;
   if (!voices) startPair(buffers);
   master.gain.setTargetAtTime(volume/100, ctx.currentTime, .085);
   reflect();
  } catch {
   if (epoch !== ticket) return;
   enabled = false;
   pause(true);
   reflect();
   opened(false);
   box.setAttribute('data-error','');
   status.textContent = '配乐未能播放，请点音符重试';
   errorTimer = setTimeout(clearError, 4800);
  }
 }
 toggle.addEventListener('click', () => { enabled = !enabled; reconcile(); });
 options.addEventListener('click', () => { clearError(); opened(panel.hidden); });
 for (const b of [toggle,options]) {
  // Do not steal the scene's keyboard controls after mouse activation.
  b.addEventListener('mousedown', e => { if (e.button === 0) e.preventDefault(); });
 }
 slider.addEventListener('input', () => {
  volume = clamp(+slider.value);
  updateVolume();
  try { localStorage.setItem(STORAGE, String(volume)); } catch {}
 });
 slider.addEventListener('pointerup', () => slider.blur());
 document.addEventListener('pointerdown', e => { if (!panel.hidden && !box.contains(e.target)) opened(false); });
 document.addEventListener('focusin', e => { if (!panel.hidden && !box.contains(e.target)) opened(false); });
 document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !panel.hidden) {
   if (document.activeElement === slider) options.focus({preventScroll:true});
   opened(false);
  }
 });
 document.addEventListener('visibilitychange', () => { if (enabled || document.hidden) reconcile(); });
 window.addEventListener('pagehide', () => { away = true; reconcile(); });
 window.addEventListener('pageshow', () => { if (away) {away = false; reconcile();} });
 if (typeof MutationObserver !== 'undefined') {
  new MutationObserver(() => {
   if (dusk === document.body.classList.contains('day')) setScene();
  }).observe(document.body, {attributes:true, attributeFilter:['class']});
 } else {
  get('lighting')?.addEventListener('click', () => queueMicrotask(setScene));
 }
 setScene();
 updateVolume();
})();
