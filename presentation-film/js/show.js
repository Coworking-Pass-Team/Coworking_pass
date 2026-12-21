/* Show engine: one scrubbed timeline, camera flights, keyboard control and the presenter link.
   Every frame is a function of the playhead and the clock, so back, jump and resume always land on the same picture. */
window.Deck = (function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  // Values are written at once (not lazily), so zero-length sets record true start values and revert cleanly on jumps back
  const timeline = gsap.timeline({paused: true, defaults: {lazy: false}});
  const pages = [], beats = [], flights = [], casts = [], builders = [], sets = Object.create(null), arrivals = [];
  let current = 0, playhead = 0, target = 0, clock = 0, last = 0, ready = false;
  let blank = '', presenter = null, started = 0, digits = '', digitTimer, cursorTimer, flashTimer;
  let progress = false, tester = false, lastSent = '', held = false, filming = false;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  /* ---------- Building blocks used by js/score.js ---------- */
  const now = () => timeline.duration();
  function page(title) { pages.push({title, first: beats.length}); }
  function beat(name, notes, at) { beats.push({name, notes, page: pages.length - 1, time: at ?? now()}); }
  // Sets register themselves; a set returns {group, update(frame)} and is only drawn inside the ranges given to show()
  function set(name, build) { builders.push([name, build]); }
  function show(name, from, to = Infinity) { casts.push({set: sets[name], name, from, to}); }
  // Ends every open range of a set at the given time
  function hide(name, at) { for (const c of casts) if (c.name === name && c.to === Infinity && c.from < at) c.to = at; }

  /* ---------- Film clicks ----------
     A click can carry a video. It arrives showing the video's cover; the next press plays it with sound, a press while it
     plays or after it ends goes on to the following click, back rewinds it to the cover and K pauses or resumes it.
     Shift + → and Shift + ← skip 5 seconds, and its progress bar seeks where it is clicked.
     Leaving the click rewinds it, and the 3D view is not drawn while the video covers it. */
  const clipState = v => v.ended ? 'ended' : !v.paused ? 'playing' : v.currentTime > 0 ? 'paused' : 'ready';
  const minutes = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  const clipTime = v => minutes(v.currentTime) + ' / ' + minutes(v.duration || 0);
  function clip(video) {
    beats[beats.length - 1].clip = video;
    const frame = video.parentElement, bar = frame.querySelector('.seek');
    const mark = () => { frame.dataset.state = clipState(video); post(); };
    ['play', 'pause', 'ended', 'seeked'].forEach(e => video.addEventListener(e, mark));
    if (!bar) return;
    const paint = () => { bar.querySelector('.fill').style.transform = 'scaleX(' + (video.duration ? video.currentTime / video.duration : 0) + ')'; bar.querySelector('.time').textContent = clipTime(video); };
    ['timeupdate', 'seeked', 'loadedmetadata'].forEach(e => video.addEventListener(e, paint));
    // A button, so the page's click-for-next leaves it alone
    bar.addEventListener('click', e => { const r = bar.getBoundingClientRect(); skip(video, clamp((e.clientX - r.left) / r.width) * video.duration - video.currentTime); });
  }
  function skip(video, seconds) { if (video.duration) video.currentTime = clamp(video.currentTime + seconds, 0, video.duration - .05); }
  function rewind(video) { if (!video) return; video.pause(); if (video.currentTime) video.currentTime = 0; }
  // True when the press was spent on the current click's video
  function press(name) {
    const video = beats[current].clip;
    if (!video || playhead !== target) return false;
    const state = clipState(video);
    if (name === 'next' && state === 'ready') { video.play().catch(() => {}); return true; }
    if (name === 'back' && state !== 'ready') { rewind(video); return true; }
    if (name === 'pause' && (state === 'playing' || state === 'paused')) { if (video.paused) video.play().catch(() => {}); else video.pause(); return true; }
    if (name === 'ahead' || name === 'behind') { skip(video, name === 'ahead' ? 5 : -5); return true; }
    return false;
  }

  /* ---------- Camera flights ----------
     key: {at: 0…1, p: [x, y, z], t: [x, y, z], fov, roll, shift, lift, unit}. Missing fields keep the previous value.
     unit is the scale of the world around the subject, so a close-up on a small object keeps the same light and depth. */
  const FIELDS = ['x', 'y', 'z', 'tx', 'ty', 'tz', 'fov', 'roll', 'shift', 'lift', 'unit'];
  const REST = {p: [0, 0, 20], t: [0, 0, 0], fov: 30, roll: 0, shift: 0, lift: 0, unit: 1};
  function fly(at, duration, keys, ease = 'power2.inOut', sway = 1) {
    const before = flights.length ? flights[flights.length - 1].end : REST;
    const cut = keys[0].at === 0;
    let state = {...before};
    const list = (cut ? keys : [{at: 0}, ...keys]).map((k, i, all) => {
      state = {...state, ...k};
      return {at: k.at ?? (i === all.length - 1 ? 1 : i / (all.length - 1)), v: [...state.p, ...state.t, state.fov, state.roll, state.shift, state.lift, state.unit], m: null};
    });
    // Monotone cubic tangents: smooth through every key and never past it
    list.forEach((k, i) => {
      k.m = k.v.map((v, c) => {
        const a = list[i - 1], b = list[i + 1];
        const d0 = a ? (v - a.v[c]) / (k.at - a.at) : null, d1 = b ? (b.v[c] - v) / (b.at - k.at) : null;
        if (d0 === null) return d1; if (d1 === null) return d0;
        if (d0 * d1 <= 0) return 0;
        const h0 = k.at - a.at, h1 = b.at - k.at, m = (d0 * h1 + d1 * h0) / (h0 + h1);
        return Math.sign(m) * Math.min(Math.abs(m), 3 * Math.min(Math.abs(d0), Math.abs(d1)));
      });
    });
    flights.push({at, duration, keys: list, ease: gsap.parseEase(ease), cut, end: state, sway});
  }
  const pose = {}, values = new Float64Array(FIELDS.length);
  let activeFlight = -1;
  function sampleCamera(time) {
    let i = 0;
    while (i < flights.length - 1 && time >= flights[i + 1].at - 1e-6) i++;
    if (i !== activeFlight) {
      if (Math.abs(i - activeFlight) > 1 || flights[Math.max(i, activeFlight)]?.cut) Stage.cut();
      activeFlight = i;
    }
    const f = flights[i], linear = clamp((time - f.at) / f.duration), u = f.ease(linear);
    let k = 0;
    while (k < f.keys.length - 2 && u > f.keys[k + 1].at) k++;
    const a = f.keys[k], b = f.keys[k + 1], h = b.at - a.at, t = clamp((u - a.at) / h), t2 = t * t, t3 = t2 * t;
    const h00 = 2 * t3 - 3 * t2 + 1, h10 = (t3 - 2 * t2 + t) * h, h01 = 3 * t2 - 2 * t3, h11 = (t3 - t2) * h;
    for (let c = 0; c < values.length; c++) values[c] = h00 * a.v[c] + h10 * a.m[c] + h01 * b.v[c] + h11 * b.m[c];
    FIELDS.forEach((name, c) => { pose[name] = values[c]; });
    // Calm breathing orbit plus pointer parallax, silent while the camera travels
    const rest = linear >= 1 ? 1 : Math.max(0, linear - .8) / .2 * f.sway, calm = rest * rest * (3 - 2 * rest) * (held && !filming ? 0 : f.sway);
    const yaw = calm * (Math.sin(clock * .33) * .030 + pointer.x * .055), pitch = calm * (Math.sin(clock * .47 + 1.3) * .011 + pointer.y * .028);
    if (yaw || pitch) {
      const dx = pose.x - pose.tx, dy = pose.y - pose.ty, dz = pose.z - pose.tz, r = Math.hypot(dx, dy, dz);
      const az = Math.atan2(dx, dz) + yaw, el = clamp(Math.asin(dy / r) + pitch, -1.45, 1.45);
      pose.x = pose.tx + r * Math.cos(el) * Math.sin(az); pose.y = pose.ty + r * Math.sin(el); pose.z = pose.tz + r * Math.cos(el) * Math.cos(az);
    }
    return pose;
  }

  /* ---------- Frame ---------- */
  const pointer = {x: 0, y: 0, ax: 0, ay: 0};
  const frame = {clock: 0, dt: 0, time: 0, since: 0, camera: pose};
  // Seconds since the show settled on a beat; 0 while travelling towards it
  const since = i => arrivals[i] == null ? 0 : clock - arrivals[i];
  function draw(dt) {
    timeline.time(playhead);
    sampleCamera(playhead);
    Stage.pose(pose);
    frame.clock = clock; frame.dt = dt; frame.time = playhead;
    for (const lamp of Stage.lamps) lamp.intensity = 0;
    const visible = new Set();
    for (const c of casts) if (playhead >= c.from && playhead < c.to) visible.add(c.set);
    for (const name in sets) {
      const s = sets[name], on = visible.has(s);
      if (s.group) s.group.visible = on;
      if (on || s.always) s.update?.(frame);
    }
    Stage.render(clock, dt);
  }
  function advance(dt) {
    if (playhead === target) return;
    const direction = Math.sign(target - playhead), span = Math.abs(target - playhead), neighbour = beats[current - direction];
    const leg = neighbour ? Math.abs(target - neighbour.time) : span;
    // Clicks during a transition fast-forward whatever lies before the last leg
    const rate = (direction < 0 ? 1.8 : 1) * (span > leg + .001 ? 6 : 1);
    playhead = span <= dt * rate ? target : playhead + direction * dt * rate;
    if (playhead === target) { arrivals[current] = clock; post(); }
  }
  function tick(ms) {
    requestAnimationFrame(tick);
    const dt = Math.min(.25, Math.max(0, (ms - last) / 1000)); last = ms;
    if (!ready || held || document.hidden) return;
    const step = Math.min(dt, .05);
    clock += step;
    pointer.x += (pointer.ax - pointer.x) * Math.min(1, step * 2.4); pointer.y += (pointer.ay - pointer.y) * Math.min(1, step * 2.4);
    advance(step);
    // A film click is drawn once on arrival (that also places its video), then the 3D view rests under it
    if (!blank && !(beats[current].clip && playhead === target && timeline.time() === playhead)) draw(step);
    if (Stage.watch(dt)) document.documentElement.dataset.tier = Stage.tier;
    post();
  }

  /* ---------- Operator controls: identical keys to the original deck ---------- */
  const controls = [
    ['next', 'النقرة التالية', '→ ↓ PgDn Space N Enter · left click'],
    ['back', 'النقرة السابقة', '← ↑ PgUp Backspace · right click'],
    ['fullscreen', 'ملء الشاشة', 'F / F5'], ['black', 'شاشة سوداء', 'B / .'], ['white', 'شاشة بيضاء', 'W / ,'],
    ['presenter', 'نافذة المقدّم', 'P'], ['overview', 'نظرة عامة على النقرات', 'G / O'], ['jump', 'الانتقال إلى صفحة', 'Digits + Enter'],
    ['pause', 'إيقاف المقطع مؤقتاً أو متابعته', 'K'], ['ahead', 'تقديم المقطع 5 ثوانٍ', 'Shift + →'], ['behind', 'إرجاع المقطع 5 ثوانٍ', 'Shift + ←'], ['first', 'النقرة الأولى', 'Home'], ['last', 'النقرة الأخيرة', 'End'], ['replay', 'إعادة حركة النقرة', 'R'], ['help', 'المساعدة', 'H / ?'],
    ['tester', 'اختبار المفاتيح', 'D'], ['progress', 'شريط التقدم', 'L'], ['close', 'إغلاق النافذة', 'Esc']
  ];
  const labels = Object.fromEntries(controls.map(([name, title]) => [name, title])); labels['page digit'] = 'رقم صفحة';
  const bindings = {ArrowRight: 'next', ArrowDown: 'next', PageDown: 'next', ' ': 'next', n: 'next', Enter: 'next', ArrowLeft: 'back', ArrowUp: 'back', PageUp: 'back', Backspace: 'back', f: 'fullscreen', F5: 'fullscreen', b: 'black', '.': 'black', w: 'white', ',': 'white', p: 'presenter', g: 'overview', o: 'overview', Home: 'first', End: 'last', h: 'help', '?': 'help', d: 'tester', l: 'progress', r: 'replay', k: 'pause', Escape: 'close'};
  // Physical key codes keep shortcuts active even when an Arabic keyboard layout is selected
  const codeBindings = {KeyN: 'next', KeyF: 'fullscreen', KeyB: 'black', KeyW: 'white', KeyP: 'presenter', KeyG: 'overview', KeyO: 'overview', KeyH: 'help', KeyD: 'tester', KeyL: 'progress', KeyR: 'replay', KeyK: 'pause'};

  function fit() { $('stage').style.transform = 'translate(-50%,-50%) scale(' + Math.min(innerWidth / 1920, innerHeight / 1080) + ')'; }
  function hud() {
    const b = beats[current];
    $('page').textContent = b.page ? String(b.page).padStart(2, '0') : '';
    $('line').hidden = !progress || !b.page;
    $('line').style.transform = 'scaleX(' + current / Math.max(1, beats.length - 1) + ')';
    $('curtain').style.background = blank || 'black'; $('curtain').style.opacity = blank ? '1' : '0';
  }
  function snapshot() {
    return {type: 'deck-state', current, total: beats.length, title: pages[beats[current].page].title, name: beats[current].name, notes: beats[current].notes, started, blank, progress,
      next: Math.min(current + 1, beats.length - 1), animating: playhead !== target, clip: beats[current].clip ? clipState(beats[current].clip) : '', clipTime: beats[current].clip ? clipTime(beats[current].clip) : ''};
  }
  function post(force = false) {
    if (!ready || !presenter || presenter.closed) return;
    const state = snapshot(), signature = JSON.stringify(state);
    if (force || signature !== lastSent) { presenter.postMessage(state, '*'); lastSent = signature; }
  }
  function go(index, instant = false) {
    if (!ready || !Number.isInteger(index) || index < 0 || index >= beats.length) return;
    const previous = current, jump = Math.abs(index - previous) > 1;
    if (index !== previous) rewind(beats[previous].clip);
    current = index; target = beats[index].time;
    if (!started && index > 0) started = Date.now();
    history.replaceState(null, '', '#' + index);
    if (index !== previous || instant) arrivals[index] = null;
    if (instant || jump) {
      if (jump) {
        $('flash').style.transition = 'none'; $('flash').style.opacity = '1'; void $('flash').offsetWidth;
        clearTimeout(flashTimer); flashTimer = setTimeout(() => { $('flash').style.transition = 'opacity .35s'; $('flash').style.opacity = '0'; }, 60);
      }
      playhead = target; arrivals[index] = clock; Stage.cut();
      if (held) draw(0);
    } else if (playhead === target) arrivals[index] = clock;
    hud(); post();
  }
  function replay() {
    if (!ready) return;
    playhead = current ? beats[current - 1].time : 0; target = beats[current].time; arrivals[current] = null; Stage.cut();
  }
  function clearDigits() { digits = ''; clearTimeout(digitTimer); $('digits').hidden = true; }
  function close() { document.querySelector('dialog[open]')?.close(); clearDigits(); }
  function grid() {
    const cards = $('cards'); cards.replaceChildren();
    pages.forEach((p, n) => {
      const section = document.createElement('section'), heading = document.createElement('h3');
      heading.textContent = (n ? String(n).padStart(2, '0') + ' · ' : '') + p.title; section.append(heading);
      beats.forEach((b, i) => {
        if (b.page !== n) return;
        const button = document.createElement('button'), src = window.DeckThumbs?.[i];
        if (src) { const img = new Image(); img.src = src; img.alt = ''; button.append(img); }
        button.append(document.createTextNode('النقرة ' + (i + 1) + ' · ' + b.name)); button.setAttribute('aria-current', String(i === current));
        button.onclick = () => { close(); go(i); }; section.append(button);
      });
      cards.append(section);
    });
  }
  function action(name) {
    if (!ready) return;
    if (name === 'help' || name === 'overview') { const open = $(name).open; close(); if (!open) { if (name === 'overview') grid(); $(name).showModal(); } return; }
    if (name === 'close') { close(); blank = ''; tester = false; $('tester').hidden = true; hud(); post(); return; }
    if (document.querySelector('dialog[open]')) close();
    switch (name) {
      case 'next': case 'back':
        if (blank) { blank = ''; break; }
        if (press(name)) break;
        go(clamp(current + (name === 'next' ? 1 : -1), 0, beats.length - 1)); return;
      case 'pause': case 'ahead': case 'behind': press(name); break;
      case 'first': go(0); return;
      case 'last': go(beats.length - 1); return;
      case 'replay': replay(); return;
      case 'black': case 'white': blank = blank === name ? '' : name; break;
      case 'presenter': if (!presenter || presenter.closed) presenter = window.open('presenter.html', 'muttakaConsole3d', 'popup,width=1300,height=850'); presenter?.focus(); break;
      case 'fullscreen': (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {}); break;
      case 'tester': tester = !tester; $('tester').hidden = !tester; break;
      case 'progress': progress = !progress; break;
      case 'jump': $('digits').hidden = false; $('digits').textContent = 'اكتب رقم الصفحة ثم اضغط Enter'; break;
      case 'reset': started = Date.now(); break;
    }
    hud(); post();
  }
  function key(e) {
    if (!ready || e.ctrlKey || e.altKey || e.metaKey) return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key, number = /^\d$/.test(k);
    // Shift + arrows skip through the film on a film click, and keep their usual meaning everywhere else
    if (e.shiftKey && (k === 'ArrowRight' || k === 'ArrowLeft') && beats[current].clip && playhead === target && !document.querySelector('dialog[open]')) {
      e.preventDefault(); action(k === 'ArrowRight' ? 'ahead' : 'behind'); return;
    }
    const mapped = number ? 'page digit' : digits && k === 'Enter' ? 'jump' : bindings[k] || codeBindings[e.code];
    if (tester || mapped === 'tester') $('tester').textContent = JSON.stringify(e.key) + ' · ' + e.code + ' ← ' + (mapped ? labels[mapped] + ' (' + mapped + ')' : 'غير مرتبط');
    const modal = document.querySelector('dialog[open]');
    if (modal && (k === 'Enter' || k === ' ') && document.activeElement?.tagName === 'BUTTON') return;
    if (!mapped) return;
    e.preventDefault(); if (e.repeat) return;
    if (number) { digits = (digits + k).slice(-6); $('digits').textContent = 'الصفحة ' + digits; $('digits').hidden = false; clearTimeout(digitTimer); digitTimer = setTimeout(clearDigits, 5000); return; }
    if (mapped === 'jump') { const p = pages[Number(digits)]; close(); if (p) go(p.first); return; }
    clearDigits(); if (modal && ['next', 'back'].includes(mapped)) return; action(mapped);
  }
  function listen() {
    addEventListener('keydown', key);
    addEventListener('contextmenu', e => { e.preventDefault(); if (!document.querySelector('dialog[open]')) action('back'); });
    addEventListener('click', e => {
      const button = e.target.closest('button');
      if (button) { if (button.dataset.action) action(button.dataset.action); return; }
      if (!document.querySelector('dialog[open]')) action('next');
    });
    addEventListener('mousemove', e => {
      pointer.ax = e.clientX / innerWidth * 2 - 1; pointer.ay = e.clientY / innerHeight * 2 - 1;
      document.body.classList.remove('idle'); clearTimeout(cursorTimer); cursorTimer = setTimeout(() => document.body.classList.add('idle'), 2000);
    });
    addEventListener('hashchange', () => { const i = Number(location.hash.slice(1)); if (i !== current) go(i, true); });
    addEventListener('resize', () => { fit(); clearTimeout(listen.timer); listen.timer = setTimeout(Stage.allocate, 180); });
    addEventListener('message', e => {
      if (!ready || !e.data || !presenter || e.source !== presenter) return;
      if (e.data.type === 'hello') post(true);
      if (e.data.type === 'control' && ['next', 'back', 'black', 'reset', 'pause', 'ahead', 'behind'].includes(e.data.action)) action(e.data.action);
    });
    $('world').addEventListener('webglcontextlost', e => { e.preventDefault(); location.reload(); });
  }

  /* ---------- Start ---------- */
  const within = (p, ms) => new Promise(resolve => { const t = setTimeout(resolve, ms); Promise.resolve(p).catch(() => {}).then(() => { clearTimeout(t); resolve(); }); });
  const paint = () => new Promise(r => requestAnimationFrame(() => setTimeout(r, 0)));
  async function start(compose) {
    fit();
    controls.forEach(([name, title, keys]) => { const b = document.createElement('button'), k = document.createElement('kbd'); k.textContent = keys; b.dataset.action = name; b.append(title, k); $('keys').append(b); });
    const bar = value => { $('loader').style.setProperty('--load', value); };
    await within(Promise.all([...[400, 500, 700, 800].map(w => document.fonts.load(w + ' 16px Tajawal', 'مُتَّكَأ')), document.fonts.load('600 16px Geist', 'Muttaka'), document.fonts.load('16px Jet', 'F-01')]).then(() => document.fonts.ready), 5000);
    await Kit.load(); bar(.12); await paint();
    for (const [n, [name, build]] of builders.entries()) {
      sets[name] = build(); sets[name].name = name;
      if (sets[name].group) Stage.scene.add(sets[name].group);
      bar(.12 + .3 * (n + 1) / builders.length); await paint();
    }
    compose({timeline, now, page, beat, beats, fly, show, hide, sets, since, clip});
    await within(Promise.all(Array.from(document.images, img => img.decode())), 8000);
    listen(); ready = true; held = true;
    // Visit every stop and the middle of every transition once, so all shaders and textures are on the GPU before the first click
    const visits = params.has('cold') ? [] : beats.flatMap((b, i) => i ? [(b.time + beats[i - 1].time) / 2, b.time] : [b.time]);
    for (const [n, t] of visits.entries()) { playhead = t; draw(0); bar(.42 + .58 * (n + 1) / visits.length); if (n % 2) await paint(); }
    const saved = Number(location.hash.slice(1)), initial = location.hash && Number.isInteger(saved) && beats[saved] ? saved : 0;
    current = initial; target = beats[initial].time; Stage.cut(); held = false;
    if (location.hash || params.has('fixed')) { playhead = target; arrivals[initial] = clock; } else playhead = 0;
    if (initial) started = Date.now();
    hud(); draw(0); $('loader').classList.add('done'); document.body.classList.add('idle');
    requestAnimationFrame(t => { last = t; tick(t); });
  }

  return {
    start, set, sets, beats, pages, go, action, snapshot, since, timeline, flights,
    get ready() { return ready; }, get playhead() { return playhead; }, get clock() { return clock; },
    // Tooling: freeze the show and draw one exact frame
    still(time, at = 0, beatClock) {
      held = true; filming = false; playhead = time; clock = at; pointer.x = pointer.y = 0;
      let i = 0; while (i < beats.length - 1 && beats[i + 1].time <= time + 1e-6) i++;
      arrivals.fill(null); arrivals[i] = clock - (beatClock ?? 0);
      Stage.cut(); draw(0); draw(1 / 60);
    },
    hold(value) { held = value; },
    // Tooling for films (../video): draw playhead `time` at show clock `at`, `dt` after the frame before, breathing as live
    film(time, at, dt, arrived = {}, cut = false) {
      held = filming = true; playhead = time; clock = at; pointer.x = pointer.y = 0;
      arrivals.length = 0; Object.assign(arrivals, arrived);
      if (cut) Stage.cut();
      draw(dt);
    }
  };
})();
