/* Partner journey on a laptop: verify, publish, receive guests with QR, settle every month. The lid opens on a schematic
   dashboard whose bars rise out of the screen; each step sends a small object out of the laptop. */
Deck.set('laptop', function () {
  'use strict';
  const T = THREE, {C, M, mesh, box, cylinder, solid, rect, merge, tube, clamp, lerp, smooth, outBack, outCubic, inOut} = Kit;
  const BW = 7.6, BD = 5.0, BT = .26, LH = 4.9, LT = .14, STEP = 3.6;
  const group = new T.Group(), s = {rise: 0, open: 0, out: 0};
  const shell = M.metal('#3A5068', .36, {metalness: .62});

  /* ---------- Base with keyboard ---------- */
  const keys = Kit.drawn(1520, 1000, (x, w, h) => {
    x.fillStyle = '#2F4459'; x.fillRect(0, 0, w, h);
    for (let r = 0; r < 5; r++) for (let c = 0; c < 14; c++) Kit.pill(x, 70 + c * 98 + (r % 2) * 20, 40 + r * 88, 84, 74, 12, '#1D2E40');
    Kit.pill(x, 330, 40 + 5 * 88, 860, 74, 12, '#1D2E40'); Kit.pill(x, 470, 560, 580, 380, 26, '#36506A');
  });
  const base = new T.Group();
  base.add(mesh(solid([rect(BW, BD, .32, 10)], BT, .06, {segments: 3}), shell, {turn: [-Math.PI / 2, 0, 0]}),
    mesh(Kit.panel(BW - .5, BD - .45, .2, 8), new T.MeshStandardMaterial({map: keys, roughness: .6, metalness: .2}), {turn: [-Math.PI / 2, 0, 0], at: [0, BT / 2 + .002, 0], cast: false}));
  group.add(base);

  /* ---------- Lid with the schematic dashboard (shapes only, no figures) ---------- */
  const SW = BW - .5, SH = LH - .55, PX = 2048, PY = Math.round(2048 * SH / SW);
  const chart = {x: 640, y: 560, w: 1000, h: 520};   // chart card on the dashboard, in pixels
  const dash = Kit.drawn(PX, PY, (x, w, h) => {
    x.fillStyle = '#F4F7F9'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#132B47'; x.fillRect(w - 300, 0, 300, h);
    Kit.pill(x, w - 270, 34, 240, 96, 22, '#FFFFFF'); const logo = Kit.images.lockup, lh = 62, lw = logo.width * lh / logo.height; x.drawImage(logo, w - 150 - lw / 2, 51, lw, lh);
    for (let i = 0; i < 6; i++) { Kit.pill(x, w - 270, 180 + i * 84, 240, 60, 16, i === 1 ? '#18867D' : 'rgba(255,255,255,.07)'); Kit.pill(x, w - 210, 202 + i * 84, i === 1 ? 140 : 110, 16, 8, i === 1 ? 'rgba(255,255,255,.85)' : 'rgba(255,255,255,.28)'); x.fillStyle = i === 1 ? '#F2B03F' : 'rgba(255,255,255,.4)'; x.beginPath(); x.arc(w - 58, 210 + i * 84, 11, 0, 7); x.fill(); }
    x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, w - 300, 120); x.fillStyle = '#E3EAF0'; x.fillRect(0, 120, w - 300, 3);
    Kit.pill(x, 640, 34, 760, 54, 27, '#F1F5F8'); x.fillStyle = '#D5E0E8'; x.beginPath(); x.arc(70, 60, 30, 0, 7); x.fill(); x.fillStyle = '#F2B03F'; x.beginPath(); x.arc(150, 60, 14, 0, 7); x.fill();
    [['#18867D', .72], ['#18456E', .55], ['#F2B03F', .64], ['#3EB4A7', .46]].forEach(([c, f], i) => {
      const px = w - 340 - (i + 1) * 410 + 30; Kit.pill(x, px, 170, 380, 300, 26, '#FFFFFF'); x.fillStyle = c; x.beginPath(); x.arc(px + 316, 232, 30, 0, 7); x.fill();
      Kit.pill(x, px + 36, 300, 240 * f + 60, 40, 20, '#132B47'); Kit.pill(x, px + 36, 370, 260, 18, 9, '#E3EAF0'); Kit.pill(x, px + 36, 410, 260 * f, 18, 9, c);
    });
    Kit.pill(x, chart.x - 40, chart.y - 60, chart.w + 80, chart.h + 120, 30, '#FFFFFF');
    x.strokeStyle = '#E8EEF2'; x.lineWidth = 3; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(chart.x, chart.y + i * chart.h / 4); x.lineTo(chart.x + chart.w, chart.y + i * chart.h / 4); x.stroke(); }
    Kit.pill(x, 40, chart.y - 60, 560, chart.h + 120, 30, '#FFFFFF');
    for (let i = 0; i < 6; i++) { const y = chart.y + 10 + i * 92; x.fillStyle = '#E3EAF0'; x.beginPath(); x.arc(110, y + 24, 26, 0, 7); x.fill(); Kit.pill(x, 160, y + 6, 240, 18, 9, '#D5E0E8'); Kit.pill(x, 160, y + 34, 160, 14, 7, '#E8EEF2'); Kit.pill(x, 450, y + 10, 110, 34, 17, ['#E4F4F2', '#FEF0D2', '#E4F4F2', '#E4F4F2', '#FEF0D2', '#E4F4F2'][i]); }
  });
  const lid = new T.Group(); lid.position.set(0, BT / 2, -BD / 2 + .08);
  lid.add(mesh(solid([rect(BW, LH, .32, 10)], LT, .045), shell, {at: [0, LH / 2, -LT / 2]}),
    mesh(Kit.panel(BW - .12, LH - .12, .27, 10), M.lacquer('#0A1420', {roughness: .14}), {at: [0, LH / 2, .004], cast: false}),
    mesh(Kit.panel(SW, SH, .08, 6), M.picture(dash), {at: [0, LH / 2 + .05, .008], cast: false, receive: false}));
  group.add(lid);
  // Bars standing out of the chart: pixel space of the dashboard to lid space
  const toLid = (px, py) => [(px / PX - .5) * SW, (.5 - py / PY) * SH + LH / 2 + .05];
  const bars = Array.from({length: 7}, (_, i) => {
    const [x, y] = toLid(chart.x + 70 + i * 140, chart.y + chart.h), m = mesh(box(.3, 1, .16, .03), i === 6 ? M.gold() : M.lacquer(i % 2 ? '#18456E' : '#18867D'));
    m.geometry = m.geometry.clone(); m.geometry.translate(0, .5, 0); m.position.set(x, y, .09); lid.add(m); return m;
  });
  const [ax, ay] = toLid(chart.x + 70, chart.y + chart.h - 100), [bx, by] = toLid(chart.x + chart.w - 60, chart.y + 30);
  const trend = new T.CatmullRomCurve3([[ax, ay, .32], [ax + (bx - ax) * .3, ay + (by - ay) * .38, .36], [ax + (bx - ax) * .55, ay + (by - ay) * .34, .4], [ax + (bx - ax) * .8, ay + (by - ay) * .78, .44], [bx, by, .48]].map(p => new T.Vector3(...p)));
  const arrow = mesh(new T.TubeGeometry(trend, 80, .055, 10), M.gold(), {cast: false}), head = mesh(new T.ConeGeometry(.16, .38, 20), M.gold(), {cast: false});
  head.position.copy(trend.getPoint(1)); head.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), trend.getTangent(1)); lid.add(arrow, head);

  /* ---------- Props, one per step ---------- */
  const checkTex = Kit.drawn(256, 256, (x, w) => { x.fillStyle = '#18867D'; x.fillRect(0, 0, w, w); x.strokeStyle = '#FFFFFF'; x.lineWidth = 26; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(72, 132); x.lineTo(110, 172); x.lineTo(186, 90); x.stroke(); });
  const tick = () => { const g = new T.Group(), ring = Array.from({length: 48}, (_, i) => [Math.cos(i / 48 * 6.283) * .34, Math.sin(i / 48 * 6.283) * .34]); g.add(mesh(solid([ring], .1, .03), M.lacquer('#14857B')), mesh(new T.CircleGeometry(.3, 40), new T.MeshStandardMaterial({map: checkTex, roughness: .4}), {at: [0, 0, .051], cast: false})); return g; };
  const props = [new T.Group(), new T.Group(), new T.Group(), new T.Group()];
  // 1 · verify: the commercial registration document receives its seal
  const paper = Kit.drawn(600, 780, (x, w, h) => { x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, w, h); x.fillStyle = '#132B47'; x.fillRect(0, 0, w, 16); for (let i = 0; i < 9; i++) Kit.pill(x, 60 + (i % 3 ? 0 : 120), 110 + i * 62, i % 3 ? 480 : 360, 18, 9, i % 3 ? '#E3EAF0' : '#C9D6E0'); x.strokeStyle = '#F2B03F'; x.lineWidth = 8; x.beginPath(); x.arc(140, 680, 56, 0, 7); x.stroke(); });
  const doc = new T.Group(), seal = tick(); doc.add(mesh(box(1.7, 2.2, .05, .02), M.satin('#F1F5F8')), mesh(new T.PlaneGeometry(1.62, 2.12), new T.MeshStandardMaterial({map: paper, roughness: .7}), {at: [0, 0, .027], cast: false})); seal.position.set(.55, -.75, .09); doc.add(seal); props[0].add(doc);
  // 2 · publish: listings leave the screen and line up
  const photo = Kit.drawn(512, 400, (x, w, h) => { x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, w, h); x.drawImage(Kit.images.photo, 200, 80, 1200, 700, 16, 16, w - 32, 250); Kit.pill(x, w - 236, 290, 210, 26, 13, '#D9E3EA'); Kit.pill(x, w - 176, 336, 150, 22, 11, '#E8EEF2'); Kit.pill(x, 26, 300, 110, 50, 25, '#E4F4F2'); });
  const listings = [0, 1, 2].map(() => { const g = new T.Group(); g.add(mesh(solid([rect(1.6, 1.25, .14, 8)], .08, .02), M.satin('#E6ECF1')), mesh(Kit.panel(1.56, 1.21, .12, 8), new T.MeshStandardMaterial({map: photo, roughness: .5}), {at: [0, 0, .044], cast: false})); props[1].add(g); return g; });
  // 3 · receive: a light beam reads the guest's ticket
  const beam = mesh(cylinder(.05, .05, 1, 12, true), new T.MeshBasicMaterial({color: new T.Color('#3EB4A7').multiplyScalar(2.2), transparent: true, opacity: .8, depthWrite: false}), {cast: false, receive: false});
  beam.geometry = beam.geometry.clone(); beam.geometry.translate(0, .5, 0); const arrived = tick(); arrived.scale.setScalar(1.3); props[2].add(beam, arrived);
  // 4 · settle: the month closes into a stack of coins
  const coins = Array.from({length: 7}, () => { const c = Kit.coin(.36, .1); props[3].add(c); return c; });
  props.forEach(p => group.add(p));

  let panel = null;
  const a = new T.Vector3(), b = new T.Vector3(), q = new T.Quaternion(), Y = new T.Vector3(0, 1, 0);
  function update({clock}) {
    const since = Deck.since(9), k = since > 0 ? Math.floor(since / STEP) % 4 : 0, u = since > 0 ? (since % STEP) / STEP : 0;
    if (panel && s.open > .5 && s.out < .01) Copy.sync(panel, k, u);
    const e = outBack(s.rise, 1.1);
    group.visible = s.rise > .002;
    base.position.y = lerp(-6, 0, e); lid.position.y = base.position.y + BT / 2;
    lid.rotation.x = lerp(Math.PI / 2, -.2, inOut(s.open));
    const grow = since > 0 ? .55 + .45 * smooth(0, STEP * 4, since % (STEP * 4)) : .55;
    bars.forEach((m, i) => { const h = (.35 + i * .16) * grow * outBack(clamp(s.open * 2.2 - 1.1 - i * .06), 1.4) * (1 - s.out) + .001; m.scale.set(1, Math.max(.001, h * (1 + Math.sin(clock * 1.6 + i) * .03)), 1); m.visible = s.open > .5; });
    const show = k === 3 ? smooth(.1, .6, u) * (1 - s.out) : 0; arrow.visible = head.visible = show > .01;
    arrow.geometry.setDrawRange(0, Math.floor(arrow.geometry.index.count * show / 3) * 3); head.position.copy(trend.getPoint(Math.max(.01, show))); head.quaternion.setFromUnitVectors(Y, trend.getTangent(Math.max(.01, show)));
    props.forEach((p, i) => { const on = i === k && since > 0 ? outBack(smooth(.1, .28, u), 1.4) * (1 - smooth(.86, .97, u)) * (1 - s.out) : 0; p.visible = on > .002; p.scale.setScalar(Math.max(.001, on)); });
    doc.position.set(-5.0, 2.9 + Math.sin(clock * 1.1) * .08, -.6); doc.rotation.set(-.05, .42, .06); seal.scale.setScalar(Math.max(.001, outBack(smooth(.42, .55, u), 2.2)));
    listings.forEach((g, i) => { const f = outCubic(smooth(.12 + i * .1, .42 + i * .1, u)); g.position.set(lerp(0, (i - 1) * 2.2, f), lerp(2.6, 3.0 + (i === 1 ? .3 : 0) + Math.sin(clock * 1.3 + i) * .05, f), lerp(-2.4, 1.2 + (i === 1 ? .25 : 0), f)); g.rotation.set(-.1, (1 - i) * .22, (1 - i) * -.04); g.scale.setScalar(Math.max(.001, f)); });
    // Beam from the top of the screen to the guest's phone
    const phone = Deck.sets.phone;
    if (k === 2 && phone.rig.visible) {
      lid.localToWorld(a.set(0, LH - .1, .05)); phone.rig.localToWorld(b.set(0, 1.1, .2)); group.worldToLocal(a); group.worldToLocal(b);
      beam.position.copy(a); beam.quaternion.copy(q.setFromUnitVectors(Y, b.clone().sub(a).normalize())); beam.scale.set(1, a.distanceTo(b) * smooth(.15, .4, u), 1); beam.material.opacity = .55 + .35 * Math.sin(clock * 18);
      arrived.position.copy(b).add(a.set(0, 1.0, .3)); arrived.scale.setScalar(1.3 * outBack(smooth(.45, .58, u), 2.2));
    } else beam.scale.y = .001;
    coins.forEach((c, i) => { const f = clamp((u - .18 - i * .07) / .14); c.position.set(2.45, lerp(4.5, BT / 2 + .05 + i * .102, f * f), 1.55); c.rotation.set(0, i * .7, 0); c.visible = f > 0; });
  }
  return {group, state: s, update, lid, BW, BD, LH, SW, SH, get panel() { return panel; }, set panel(p) { panel = p; }};
});
