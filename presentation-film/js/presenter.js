/* Presenter console. It mirrors the audience window from still previews instead of running a second 3D view,
   so the laptop's GPU stays with the show. Blackout, white screen and the upcoming click are mirrored. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), thumbs = window.DeckThumbs || [], C = window.DeckContent;
  const heads = [C.opening.title, ...C.pages.flatMap(p => p.beats.map(b => b.headline))];
  let state = null, lastNotes = '';
  const control = action => window.opener?.postMessage({type: 'control', action}, '*');
  function show(figure, i, blank, caption) {
    const img = figure.querySelector('img'), src = thumbs[i] || '';
    if (img.dataset.i !== String(i)) { img.dataset.i = i; if (src) img.src = src; else img.removeAttribute('src'); }
    figure.classList.toggle('empty', !src); figure.dataset.blank = blank || '';
    figure.querySelector('figcaption').textContent = caption;
  }
  function clocks() {
    const seconds = state?.started ? Math.max(0, Math.floor((Date.now() - state.started) / 1000)) : 0;
    $('timer').textContent = [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, '0')).join(':');
    $('clock').textContent = new Date().toLocaleTimeString('en-GB', {hour: '2-digit', minute: '2-digit'});
  }
  addEventListener('message', e => {
    if (!window.opener || e.source !== window.opener || e.data?.type !== 'deck-state') return;
    state = e.data;
    $('counter').textContent = 'النقرة ' + (state.current + 1) + ' / ' + state.total; $('title').textContent = state.title;
    // The tour film's state, so the speaker knows what the next press will do
    if (state.clip) $('title').textContent += ' · ' + {ready: 'التالي يشغّل المقطع', playing: 'المقطع يعمل · K للإيقاف', paused: 'المقطع متوقف · K للمتابعة', ended: 'انتهى المقطع'}[state.clip] + ' · ' + state.clipTime;
    if (state.notes !== lastNotes) {
      lastNotes = state.notes;
      $('notes').replaceChildren(...state.notes.split(/\n\s*\n/).map(s => { const p = document.createElement('p'), ar = /[\u0600-\u06ff]/.test(s); p.lang = ar ? 'ar' : 'en'; p.dir = ar ? 'rtl' : 'ltr'; p.textContent = s; return p; }));
    }
    const last = state.current >= state.total - 1;
    show($('now'), state.current, state.blank, 'النقرة ' + (state.current + 1) + ' · ' + heads[state.current]);
    show($('next'), state.next, last ? 'end' : '', last ? 'نهاية العرض' : 'النقرة ' + (state.next + 1) + ' · ' + heads[state.next]);
    $('now').classList.toggle('moving', !!state.animating);
    clocks();
  });
  document.querySelectorAll('button').forEach(b => b.onclick = () => control(b.dataset.action));
  const map = {PageDown: 'next', ArrowRight: 'next', ArrowDown: 'next', n: 'next', Enter: 'next', ' ': 'next', PageUp: 'back', ArrowLeft: 'back', ArrowUp: 'back', Backspace: 'back', b: 'black', '.': 'black', k: 'pause'};
  const codeMap = {KeyN: 'next', KeyB: 'black', KeyK: 'pause'};
  addEventListener('keydown', e => {
    if (e.target.tagName === 'BUTTON' && ['Enter', ' '].includes(e.key)) return;
    // Shift + arrows skip 5 seconds through the tour film
    const action = e.shiftKey && e.key === 'ArrowRight' ? 'ahead' : e.shiftKey && e.key === 'ArrowLeft' ? 'behind' : map[e.key] || codeMap[e.code];
    if (action) { e.preventDefault(); if (!e.repeat) control(action); }
  });
  clocks(); setInterval(clocks, 500); window.opener?.postMessage({type: 'hello'}, '*');
})();
