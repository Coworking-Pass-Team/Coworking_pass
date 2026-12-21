// Operator checks from a file URL: structure, copy layout, keyboard both ways, overview, help, key tester, saved click,
// the tour film's presses, presenter mirroring (blackout and the upcoming click), the stills fallback and the lite tier. Run: node tools/verify.js
const assert = require('node:assert/strict');
require('./browser')({width: 1280, height: 720, query: 'cold'}, async ({call, evaluate, send, attach, until, delay, url}) => {
  const key = async (key, code = key) => { for (const type of ['keyDown', 'keyUp']) await call('Input.dispatchKeyEvent', {type, key, code, windowsVirtualKeyCode: {PageDown: 34, PageUp: 33, Home: 36, End: 35, Enter: 13, Escape: 27}[key] || 0}); };
  const current = () => evaluate('Deck.snapshot().current');
  const shift = async key => { for (const type of ['keyDown', 'keyUp']) await call('Input.dispatchKeyEvent', {type, key, code: key, modifiers: 8, windowsVirtualKeyCode: {ArrowRight: 39, ArrowLeft: 37}[key]}); };
  // A jump is drawn on the next frame; wait for it before reading the page
  const jump = async i => { await evaluate(`Deck.go(${i}, true)`); await evaluate('new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))'); };
  const total = await evaluate('Deck.beats.length');
  assert.equal(await evaluate('Deck.pages.length'), 10); assert.equal(total, 15);
  assert.equal(await evaluate('document.documentElement.dir'), 'rtl'); assert.equal(await evaluate('document.documentElement.lang'), 'ar');
  assert.equal(await evaluate('Stage.supported'), true, '3D stage');
  // Offline: every script, font, image and texture came from disk
  assert.deepEqual(await evaluate(`performance.getEntriesByType('resource').map(e => e.name).filter(n => !/^(file|data|blob):/.test(n))`), []);
  assert.ok(await evaluate(`[...document.fonts].filter(f => /Tajawal/.test(f.family) && f.status === 'loaded').length >= 4 && document.fonts.check('600 16px Geist', 'Muttaka')`), 'local fonts');
  // Opening: Wadi Makkah top-left, the Muttaka header mark waits for the first click
  await jump(0);
  const opening = await evaluate(`(() => {
    const m = document.querySelector('#brand-muttaka'), w = document.querySelector('#brand-wadi'), wr = w.getBoundingClientRect();
    return {m: m.querySelector('img').naturalWidth > 0, w: w.querySelector('img').naturalWidth > 0,
      hidden: getComputedStyle(m).visibility === 'hidden' || Number(getComputedStyle(m).opacity) < .05, topLeft: wr.right < innerWidth * .5 && wr.top >= 0 && wr.left >= 0};
  })()`);
  assert.deepEqual(opening, {m: true, w: true, hidden: true, topLeft: true});
  await jump(1);
  assert.deepEqual(await evaluate(`(() => { const m = document.querySelector('#brand-muttaka'), r = m.getBoundingClientRect();
    return {visible: Number(getComputedStyle(m).opacity) > .95, topRight: r.left > innerWidth * .5 && r.top >= 0 && r.right <= innerWidth}; })()`), {visible: true, topRight: true});
  // Every click, newest first: one copy panel (none on the opening and the film), inside the text column, below the header; bilingual notes
  const audit = await evaluate(`(() => {
    const issues = [], header = document.querySelector('.brand-rule').getBoundingClientRect().bottom;
    for (const beat of [...Deck.beats].reverse()) {
      const i = Deck.beats.indexOf(beat); Deck.still(beat.time, Deck.clock, 3);
      const visible = [...document.querySelectorAll('.sequence')].filter(el => getComputedStyle(el).visibility !== 'hidden' && Number(getComputedStyle(el).opacity) > .5);
      if (visible.length !== (i && !beat.clip ? 1 : 0)) issues.push('Panels ' + visible.length + ': ' + beat.name);
      if (!beat.notes.includes('\\n\\n') || !/[ء-ي]/.test(beat.notes) || !/[a-z]{3}/i.test(beat.notes)) issues.push('Notes: ' + beat.name);
      for (const el of visible) { const r = el.getBoundingClientRect(); if (r.top < header || r.bottom > innerHeight || r.left < innerWidth * .46 || r.right > innerWidth) issues.push('Text layout: ' + beat.name); }
    }
    Deck.hold(false); return issues;
  })()`);
  assert.deepEqual(audit, []);
  // The tour film: it arrives on its cover over the scene; the next press plays it, the press after moves on, back rewinds it
  const film = await evaluate('Deck.beats.findIndex(b => b.clip)');
  assert.equal(film, 12, 'film click');
  await jump(film);
  assert.deepEqual(await evaluate(`(() => { const f = document.getElementById('tour-film'), v = f.querySelector('video'), r = v.getBoundingClientRect();
    return {shown: Number(getComputedStyle(f).opacity) > .95, state: f.dataset.state, ready: v.readyState >= 1, below: r.top >= document.querySelector('.brand-rule').getBoundingClientRect().bottom, inside: r.bottom <= innerHeight}; })()`),
    {shown: true, state: 'ready', ready: true, below: true, inside: true});
  await evaluate('document.querySelector("#tour-film video").muted = true');
  await key('PageDown'); assert.equal(await current(), film);
  await until(() => evaluate('Deck.snapshot().clip === "playing" && document.querySelector("#tour-film video").currentTime > .3'), 'film playing');
  await key('k', 'KeyK'); await until(() => evaluate('Deck.snapshot().clip === "paused"'), 'film paused');
  // Shift + arrows skip 5 seconds and stay on the click; the progress bar shows while paused
  const at = await evaluate('document.querySelector("#tour-film video").currentTime');
  await shift('ArrowRight'); await until(() => evaluate(`document.querySelector("#tour-film video").currentTime > ${at} + 4.5`), 'film skipped ahead'); assert.equal(await current(), film);
  await shift('ArrowLeft'); await until(() => evaluate(`Math.abs(document.querySelector("#tour-film video").currentTime - ${at}) < .2`), 'film skipped back'); assert.equal(await current(), film);
  await until(() => evaluate('Number(getComputedStyle(document.querySelector("#tour-film .seek")).opacity) > .95 && /^0:0\\d \\/ 0:[34]\\d$/.test(document.querySelector("#tour-film .time").textContent)'), 'progress bar while paused');
  await key('PageUp'); assert.equal(await current(), film);
  await until(() => evaluate('Deck.snapshot().clip === "ready" && document.querySelector("#tour-film video").currentTime === 0'), 'film rewound');
  await key('PageDown'); await until(() => evaluate('Deck.snapshot().clip === "playing"'), 'film playing again');
  await key('PageDown'); assert.equal(await current(), film + 1);
  assert.ok(await evaluate('document.querySelector("#tour-film video").paused && document.querySelector("#tour-film video").currentTime === 0'), 'film rewound on leaving');
  await evaluate('document.querySelector("#tour-film video").muted = false');
  await jump(0);
  // Keyboard both ways through the whole show (clicks during a transition fast-forward it)
  assert.equal(await current(), 0);
  for (let i = 1; i < total; i++) { await key('PageDown'); assert.equal(await current(), i); }
  await until(() => evaluate('Deck.playhead === Deck.beats[Deck.beats.length - 1].time'), 'arrival at the last click', 600);
  for (let i = total - 2; i >= 0; i--) { await key('PageUp'); assert.equal(await current(), i); }
  await until(() => evaluate('Deck.playhead === Deck.beats[0].time'), 'return to the opening', 600);
  await key('End'); assert.equal(await current(), total - 1); await key('Home'); assert.equal(await current(), 0);
  await key('1', 'Digit1'); await key('Enter'); assert.equal(await current(), 1);
  await key('b', 'KeyB'); assert.equal(await evaluate('Deck.snapshot().blank'), 'black'); await key('PageUp'); assert.equal(await current(), 1); assert.equal(await evaluate('Deck.snapshot().blank'), '');
  await key('w', 'KeyW'); assert.equal(await evaluate('Deck.snapshot().blank'), 'white'); await key('PageDown'); assert.equal(await current(), 1);
  await key('g', 'KeyG'); assert.equal(await evaluate('document.querySelectorAll("#cards button").length'), total);
  await until(() => evaluate('Array.from(document.querySelectorAll("#cards img")).filter(i => i.complete && i.naturalWidth > 0).length === Deck.beats.length'), 'overview images');
  await evaluate('document.querySelector("#cards button").click()'); assert.equal(await current(), 0);
  await key('h', 'KeyH'); assert.ok(await evaluate('document.getElementById("help").open')); await key('Escape'); assert.ok(!await evaluate('document.getElementById("help").open'));
  await key('d', 'KeyD'); await key('End'); assert.match(await evaluate('document.getElementById("tester").textContent'), /last/); await key('d', 'KeyD');
  await key('l', 'KeyL'); const progress = await evaluate('Deck.snapshot().progress'); await key('l', 'KeyL'); assert.notEqual(await evaluate('Deck.snapshot().progress'), progress);
  // The click survives a reload
  await until(() => evaluate('location.hash === "#14"'), 'saved click in the address');
  await call('Page.reload'); await until(() => evaluate('window.Deck?.ready && Deck.snapshot().current === Deck.beats.length - 1'), 'saved click');
  // Presenter: handshake, controls, bilingual notes, blackout and the upcoming click mirrored
  await key('p', 'KeyP'); let target;
  await until(async () => { target = (await send('Target.getTargets')).targetInfos.find(t => t.url.includes('/presenter.html')); return target; }, 'presenter');
  const desk = await attach(target.targetId);
  await until(() => desk.evaluate(`document.querySelector("#counter")?.textContent === "النقرة ${total} / ${total}"`), 'presenter handshake');
  assert.equal(await desk.evaluate('document.documentElement.dir'), 'rtl');
  assert.equal(await desk.evaluate('document.querySelector("#next").dataset.blank'), 'end');
  await desk.evaluate('document.querySelector("[data-action=back]").click()'); await until(async () => await current() === total - 2, 'presenter back');
  await until(() => desk.evaluate(`document.querySelector("#next img").getAttribute("src") === DeckThumbs[${total - 1}] && document.querySelector("#now img").getAttribute("src") === DeckThumbs[${total - 2}]`), 'upcoming click mirrored');
  await until(() => desk.evaluate('document.querySelector("#notes p[lang=ar]") !== null && document.querySelector("#notes p[lang=en]") !== null'), 'bilingual notes');
  await key('b', 'KeyB'); await until(() => desk.evaluate('document.querySelector("#now").dataset.blank === "black"'), 'blackout mirrored');
  await desk.evaluate('document.querySelector("[data-action=black]").click()'); await until(async () => await evaluate('Deck.snapshot().blank') === '', 'blackout cleared from the presenter');
  await until(() => desk.evaluate('document.querySelector("#now").dataset.blank === ""'), 'blackout clear mirrored');
  // Fallback without WebGL: the same show over stills
  await call('Page.navigate', {url: url + '?stills&cold#3'}); await until(() => evaluate('window.Deck?.ready && Deck.snapshot().current === 3'), 'stills mode');
  assert.equal(await evaluate('Stage.supported'), false);
  await until(() => evaluate('[...document.querySelectorAll("img.still")].some(i => i.getAttribute("src") === DeckStills[3] && i.complete && i.naturalWidth > 0 && getComputedStyle(i).opacity === "1")'), 'still of click 4');
  await key('PageDown'); await until(() => evaluate('Deck.playhead === Deck.beats[4].time'), 'stills transition', 600);
  assert.ok(await evaluate('[...document.querySelectorAll("img.still")].some(i => i.getAttribute("src") === DeckStills[4] && getComputedStyle(i).opacity === "1")'));
  // Lite tier
  await call('Page.navigate', {url: url + '?lite&cold'}); await until(() => evaluate('window.Deck?.ready && Stage.tier === "lite"'), 'lite tier');
  console.log('Offline file URL, RTL, 10 pages / 15 clicks, copy layout, tour film (play, pause, skip, rewind, move on), keyboard both ways, overview, help, key tester, saved click, presenter mirroring, stills fallback and lite tier passed.');
}).catch(e => { console.error(e); process.exitCode = 1; });
