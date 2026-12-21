/* Customer journey on a phone: search, compare, book, enter with QR. The screen is the real app; every step pushes in like a
   native page, a finger taps where the customer would, and a small object steps out of the phone to act the step out. */
Deck.set('phone', function () {
  'use strict';
  const T = THREE, {C, M, mesh, box, cylinder, sphere, solid, rect, lathe, merge, clamp, lerp, smooth, outBack, outCubic, inOut} = Kit;
  const W = 3.5, H = 7.2, BEVEL = .085, SW = 3.18, SH = 6.88, STEP = 3.6;
  const group = new T.Group(), rig = new T.Group(), s = {show: 0, away: 0, out: 0}; group.add(rig);
  // Pose for the partner click: small, beside the laptop, holding the entry ticket up to be scanned
  const aside = {p: new T.Vector3(-4.4, -2.2, 3.4), k: .38, yaw: .5};

  // A phone body with any screen material; the face of the screen sits at z = .1785
  function make(screen) {
    const g = new T.Group(), frame = M.metal('#2B4561', .32, {metalness: .7});
    g.add(mesh(solid([rect(W, H, .52, 12)], .34, BEVEL, {segments: 4}), frame),
      mesh(Kit.panel(W - BEVEL * 2, H - BEVEL * 2, .52 - BEVEL, 12), M.lacquer('#0A1420', {roughness: .14, clearcoat: 1}), {at: [0, 0, .1745], cast: false}),
      mesh(merge([[box(.05, .55, .1, .02), [W / 2 + .005, 1.7, 0]], [box(.05, .8, .1, .02), [-W / 2 - .005, 2.0, 0]], [box(.05, .8, .1, .02), [-W / 2 - .005, 1.0, 0]]]), frame));
    const face = mesh(Kit.panel(SW, SH, .38, 12), screen, {at: [0, 0, .1785], cast: false, receive: false});
    g.add(face); g.face = face; return g;
  }

  /* ---------- Screens: the four real captures, the last step is an entry ticket drawn from the platform QR ---------- */
  const ticket = Kit.drawn(640, 1385, (x, w, h) => {
    x.fillStyle = '#F6F8FA'; x.fillRect(0, 0, w, h); x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, w, 118); x.fillStyle = '#E3EAF0'; x.fillRect(0, 118, w, 2);
    const logo = Kit.images.lockup, lh = 64, lw = logo.width * lh / logo.height; x.drawImage(logo, w - 40 - lw, 27, lw, lh);
    const g = x.createLinearGradient(0, 220, w, 1180); g.addColorStop(0, '#132B47'); g.addColorStop(.55, '#18456E'); g.addColorStop(1, '#0D6D69');
    Kit.pill(x, 44, 200, w - 88, 1040, 44, g);
    x.fillStyle = '#F6F8FA'; for (const side of [44, w - 44]) { x.beginPath(); x.arc(side, 820, 30, 0, 7); x.fill(); }
    x.strokeStyle = 'rgba(255,255,255,.35)'; x.setLineDash([14, 12]); x.lineWidth = 4; x.beginPath(); x.moveTo(90, 820); x.lineTo(w - 90, 820); x.stroke(); x.setLineDash([]);
    Kit.pill(x, 112, 260, w - 224, w - 224, 28, '#FFFFFF');
    const q = DeckShapes.qr, n = q.length, cell = (w - 224 - 56) / n;
    x.fillStyle = '#132B47'; q.forEach((row, r) => [...row].forEach((v, c) => { if (v === '1') x.fillRect(140 + c * cell, 288 + r * cell, cell + .6, cell + .6); }));
    const gold = x.createLinearGradient(110, 0, w - 110, 0); gold.addColorStop(0, '#F2B03F'); gold.addColorStop(1, 'rgba(242,176,63,.2)'); x.fillStyle = gold; x.fillRect(110, 900, w - 220, 12);
    x.fillStyle = 'rgba(255,255,255,.22)'; for (let i = 0; i < 3; i++) Kit.pill(x, 110, 960 + i * 62, [380, 300, 220][i], 26, 13, 'rgba(255,255,255,.22)');
    x.fillStyle = '#3EB4A7'; x.beginPath(); x.arc(w - 150, 1040, 52, 0, 7); x.fill(); x.strokeStyle = '#FFFFFF'; x.lineWidth = 12; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(w - 174, 1040); x.lineTo(w - 156, 1060); x.lineTo(w - 124, 1022); x.stroke();
  });
  const screens = [Kit.picture('mobileHome'), Kit.picture('mobileSpaces'), Kit.picture('mobilePricing'), ticket];
  const taps = [[.52, .085], [.62, .595], [.5, .05], null];
  const uniforms = {a: {value: screens[0]}, b: {value: screens[0]}, push: {value: 0}, tap: {value: new T.Vector3(.5, .5, 0)}, scan: {value: -1}};
  const screen = new T.ShaderMaterial({uniforms,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform sampler2D a, b; uniform float push, scan; uniform vec3 tap; varying vec2 vUv;
      void main(){
        // The next page enters from the left, the way an Arabic app navigates; the old one drifts right and dims
        vec2 ua = vec2(vUv.x - push * .3, vUv.y), ub = vec2(vUv.x + 1. - push, vUv.y);
        vec3 c = texture2D(a, clamp(ua, .001, .999)).rgb * (1. - .3 * push);
        if (ub.x <= 1.) c = texture2D(b, ub).rgb; else c *= 1. - .25 * smoothstep(.12, 0., vUv.x - push) * step(.001, push);
        float d = length((vUv - tap.xy) * vec2(${SW.toFixed(2)}, ${SH.toFixed(2)})), k = tap.z;
        float ring = exp(-pow((d - .06 - k * .5) / .045, 2.)) * (1. - k) * step(.001, k) + smoothstep(.2, .12, d) * (1. - smoothstep(0., .35, k)) * step(.001, k) * .6;
        c = mix(c, vec3(.094, .525, .490), ring * .55);
        float sweep = exp(-pow((vUv.y - scan) * 26., 2.)) * step(0., scan);
        c += vec3(.24, .71, .65) * sweep * .9;
        gl_FragColor = vec4(c, 1.);
      }`});
  const phone = make(screen); rig.add(phone);

  /* ---------- Props, one per step ---------- */
  const badge = (() => {
    const tex = Kit.drawn(256, 256, (x, w) => { x.fillStyle = '#18867D'; x.fillRect(0, 0, w, w); x.strokeStyle = '#FFFFFF'; x.lineWidth = 26; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(72, 132); x.lineTo(110, 172); x.lineTo(186, 90); x.stroke(); });
    return () => { const g = new T.Group(), ring = Array.from({length: 48}, (_, i) => [Math.cos(i / 48 * 6.283) * .34, Math.sin(i / 48 * 6.283) * .34]);
      g.add(mesh(solid([ring], .1, .03), M.lacquer('#14857B')), mesh(new T.CircleGeometry(.30, 40), new T.MeshStandardMaterial({map: tex, roughness: .4}), {at: [0, 0, .051], cast: false})); return g; };
  })();
  const space = (() => {
    const tex = Kit.drawn(512, 400, (x, w, h) => { x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, w, h); const p = Kit.images.photo; x.drawImage(p, 200, 80, 1200, 700, 16, 16, w - 32, 250); Kit.pill(x, w - 236, 290, 210, 26, 13, '#D9E3EA'); Kit.pill(x, w - 176, 336, 150, 22, 11, '#E8EEF2'); Kit.pill(x, 26, 300, 110, 50, 25, '#E4F4F2'); });
    return () => { const g = new T.Group(); g.add(mesh(solid([rect(1.6, 1.25, .14, 8)], .08, .02), M.satin('#E6ECF1')), mesh(Kit.panel(1.56, 1.21, .12, 8), new T.MeshStandardMaterial({map: tex, roughness: .5}), {at: [0, 0, .044], cast: false})); return g; };
  })();
  const props = [new T.Group(), new T.Group(), new T.Group(), new T.Group()];
  // 1 · search: a magnifier sweeping over the results
  const glass = new T.Group(); glass.add(mesh(new T.TorusGeometry(.46, .085, 16, 56), M.gold()), mesh(new T.CircleGeometry(.43, 40), new T.MeshPhysicalMaterial({color: '#DFF3F1', roughness: .05, transmission: 0, transparent: true, opacity: .32}), {cast: false}),
    mesh(cylinder(.085, .1, .95, 20), M.lacquer('#17395C'), {at: [.62, -.62, 0], turn: [0, 0, Math.PI / 4]}));
  props[0].add(glass);
  // 2 · compare: two spaces side by side, the better one gets the tick
  const cardA = space(), cardB = space(), tickB = badge(); tickB.scale.setScalar(.8); tickB.position.set(.62, .5, .1); cardB.add(tickB); props[1].add(cardA, cardB);
  // 3 · book and pay: a coin drops into the wallet
  const wallet = new T.Group(), flap = mesh(box(1.5, .48, .14, .06), M.lacquer('#18456E'), {at: [0, .3, .2]});
  wallet.add(mesh(box(1.6, 1.08, .42, .14), M.lacquer('#132B47')), flap, mesh(cylinder(.1, .1, .08, 24), M.gold(), {at: [.5, .3, .29], turn: [Math.PI / 2, 0, 0]}));
  const coin = Kit.coin(.3, .08); props[2].add(wallet, coin);
  // 4 · enter: scan frame on the ticket and a confirmation tick
  const corners = []; for (const [sx, sy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) corners.push([box(.42, .07, .05, .02), [sx * 1.08, sy * 1.27, 0]], [box(.07, .42, .05, .02), [sx * 1.27, sy * 1.08, 0]]);
  const frame = mesh(merge(corners), M.light('#3EB4A7', 1.4), {cast: false, receive: false}), done = badge(); done.scale.setScalar(1.25);
  props[3].add(frame, done);
  props.forEach(p => rig.add(p));

  let panel = null;
  function update({clock}) {
    const since = Deck.since(8), k = since > 0 ? Math.floor(since / STEP) % 4 : 0, u = since > 0 ? (since % STEP) / STEP : 0, first = since < STEP;
    const live = 1 - s.away;
    // Screen push and finger tap
    if (s.away > .5) { uniforms.a.value = uniforms.b.value = screens[3]; uniforms.push.value = 1; uniforms.tap.value.z = 0; uniforms.scan.value = -1; }
    else {
      uniforms.a.value = screens[(k + 3) % 4]; uniforms.b.value = screens[k]; uniforms.push.value = first && k === 0 ? 1 : inOut(clamp(u / .2));
      const t = taps[k]; uniforms.tap.value.set(t ? t[0] : 0, t ? t[1] : 0, t && u > .3 && u < .62 ? (u - .3) / .32 : 0);
      uniforms.scan.value = k === 3 && u > .25 && u < .85 ? .81 - Math.abs(Math.sin((u - .25) / .6 * Math.PI * 2)) * .3 : -1;
    }
    if (panel && s.show > .5 && s.away < .01) Copy.sync(panel, k, u);
    // Pose: spins in from edge-on, idles gently
    const e = outBack(s.show, 1.1), w = inOut(s.away);
    rig.visible = s.show > .002 && s.out < .999; rig.scale.setScalar(Math.max(.001, lerp(.6, 1, e) * lerp(1, aside.k, w) * (1 - s.out)));
    rig.rotation.set(.05 + Math.sin(clock * .5) * .02, (1 - e) * Math.PI / 2 - .22 + w * aside.yaw + Math.sin(clock * .35) * .06, Math.sin(clock * .41) * .015 + Math.sin(w * Math.PI) * .3);
    rig.position.set(aside.p.x * w, aside.p.y * w + Math.sin(clock * .8) * .07 + Math.sin(w * Math.PI) * 1.2, aside.p.z * w);
    props.forEach((p, i) => {
      const on = i === k && since > 0 ? outBack(smooth(.12, .3, u), 1.5) * (1 - smooth(.86, .97, u)) * live : 0;
      p.visible = on > .002; p.scale.setScalar(Math.max(.001, on));
    });
    glass.position.set(.6 + Math.sin(clock * 2.1) * .5, -2.45 + Math.cos(clock * 1.7) * .22, 1.05); glass.rotation.set(0, Math.sin(clock) * .3, 0);
    cardA.position.set(-2.75, .45, .5); cardA.rotation.set(0, .35, -.04); cardB.position.set(-2.55, -1.15 + smooth(.4, .7, u) * .25, .95); cardB.rotation.set(0, .3, .04 * Math.sin(clock * 2));
    wallet.position.set(-2.6, -1.9, .7); wallet.rotation.set(.1, .42, 0);
    const drop = clamp((u - .32) / .3); coin.position.set(-2.6, lerp(.4, -1.65, drop * drop), .75); coin.rotation.set(Math.PI / 2, 0, clock * 4); coin.visible = drop < .98;
    flap.rotation.x = -smooth(.2, .45, u) * .6 + smooth(.62, .75, u) * .6;
    frame.position.set(0, 1.115, .32); frame.scale.setScalar(1 + Math.sin(clock * 4) * .02);
    done.position.set(1.55, 2.7, .7); done.scale.setScalar(1.25 * outBack(smooth(.5, .62, u), 2));
  }
  return {group, state: s, update, make, rig, screens, W, H, SW, SH, get panel() { return panel; }, set panel(p) { panel = p; }};
});
