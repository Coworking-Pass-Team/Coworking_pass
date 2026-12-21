/* Film runtime shared by the ad and the tour: one paused GSAP timeline that tools/render.js seeks frame by frame.
   A page composes its scenes, then calls Film.define({duration, cues, seek}). Open a page with ?play to watch it in real time,
   or with ?t=12.5 to hold one frame. Every frame is a pure function of the film time, so renders are repeatable. */
window.Film = (function () {
  'use strict';
  const FPS = 30;
  const params = new URLSearchParams(location.search);
  const timeline = gsap.timeline({paused: true, defaults: {lazy: false}});
  const layer = document.getElementById('film');
  let duration = 0, cues = [], shots = [], hook = null, ready = false, last = null;

  /* ---------- Captions: Arabic moves per word, never per letter ---------- */
  // One line of text as word spans; words wrapped in *stars* take the accent colour
  function words(text, into) {
    let accent = false;
    text.split(' ').forEach((token, i) => {
      if (i) into.append(' ');
      if (token.startsWith('*')) accent = true;
      const span = document.createElement('span');
      span.className = 'w' + (accent ? ' accent' : '');
      span.textContent = token.replace(/\*/g, '');
      into.append(span);
      if (token.endsWith('*')) accent = false;
    });
    return into;
  }
  const el = (tag, cls, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; parent?.append(e); return e; };

  // A caption block: optional kicker (small label with a rule), title, optional line under it
  function caption({kicker, title, sub}, cls = '') {
    const box = el('section', 'caption ' + cls, layer);
    if (kicker) { const k = el('div', 'kicker', box); el('i', '', k); words(kicker, el('span', '', k)); }
    words(title, el('h2', '', box));
    if (sub) words(sub, el('p', '', box));
    gsap.set(box, {autoAlpha: 0});
    return box;
  }

  // Words rise out of a soft blur one after another; the kicker's rule draws from the right
  function reveal(box, at) {
    const tl = timeline;
    tl.set(box, {autoAlpha: 1}, at);
    const rule = box.querySelector('.kicker i'), kick = box.querySelectorAll('.kicker .w'), title = box.querySelectorAll('h2 .w'), sub = box.querySelectorAll('p .w');
    if (rule) tl.fromTo(rule, {scaleX: 0}, {scaleX: 1, duration: .5, ease: 'power2.out'}, at);
    if (kick.length) tl.fromTo(kick, {autoAlpha: 0, y: 10}, {autoAlpha: 1, y: 0, duration: .4, stagger: .05, ease: 'power2.out'}, at + .08);
    tl.fromTo(title, {autoAlpha: 0, y: 34, filter: 'blur(10px)'}, {autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: .62, stagger: .075, ease: 'power3.out'}, at + (kick.length ? .2 : 0));
    if (sub.length) tl.fromTo(sub, {autoAlpha: 0, y: 14}, {autoAlpha: 1, y: 0, duration: .5, stagger: .035, ease: 'power2.out'}, at + .45 + title.length * .075);
  }
  function conceal(box, at, duration = .38) {
    timeline.to(box.querySelectorAll('.w, .kicker i'), {autoAlpha: 0, y: -14, duration, stagger: .012, ease: 'power2.in'}, at);
    timeline.set(box, {autoAlpha: 0}, at + duration + .2);
  }

  /* ---------- Veils ---------- */
  // A plaster veil over a cut between scenes that do not follow each other
  const veil = el('div', 'veil', layer);
  gsap.set(veil, {autoAlpha: 0});
  // Sound effects (tools/sfx.py): when each file hits after it starts, and how loud it sits under the narration
  const SOUNDS = {tap: [0, .35], whoosh: [.165, .3], pop: [.16, .22], card: [.29, .5], unlock: [.395, .4], shutter: [.075, .35]};
  // A cue that makes the named sound hit at film time `at`
  function sound(name, at) {
    const [hit, gain] = SOUNDS[name];
    return {file: `sfx/${name}.mp3`, at: +Math.max(0, at - hit).toFixed(3), gain};
  }

  function dip(at, before = .42, after = .55) {
    timeline.fromTo(veil, {autoAlpha: 0}, {autoAlpha: 1, duration: before, ease: 'power1.in', immediateRender: false}, at - before);
    timeline.to(veil, {autoAlpha: 0, duration: after, ease: 'power1.out'}, at);
  }
  function fadeOut(at, length) { timeline.fromTo(veil, {autoAlpha: 0}, {autoAlpha: 1, duration: length, ease: 'sine.in', immediateRender: false}, at); }

  /* ---------- Playhead ---------- */
  function seek(t) {
    t = Math.min(duration, Math.max(0, t));
    const step = last === null ? 0 : t - last;
    // Consecutive frames move by one frame; anything else (first frame, scrubbing) starts clean
    const jump = last === null || step < 0 || step > .26;
    hook?.(t, jump ? 1 / FPS : step, jump);
    timeline.time(t);
    last = t;
  }

  function define(film) {
    duration = film.duration; cues = film.cues || []; shots = film.shots || []; hook = film.seek || null;
    if (timeline.duration() < duration) timeline.set({}, {}, duration);
    document.documentElement.style.setProperty('--film-length', duration);
    seek(Number(params.get('t')) || 0);
    ready = true;
    if (params.has('play')) {
      const start = performance.now();
      const loop = now => { seek(((now - start) / 1000) % duration); requestAnimationFrame(loop); };
      requestAnimationFrame(loop);
    }
  }

  return {FPS, timeline, layer, words, caption, reveal, conceal, dip, fadeOut, define, seek, sound,
    get duration() { return duration; }, get cues() { return cues; }, get shots() { return shots; }, get ready() { return ready; }};
})();
