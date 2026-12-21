/* Brand and interface: the real home page in a browser window comes apart into its layers, the brand colors step out as
   solid tiles and the same page stands beside it on a phone. */
Deck.set('browser', function () {
  'use strict';
  const T = THREE, {C, M, mesh, box, solid, rect, clamp, lerp, smooth, outBack, outCubic, inOut} = Kit;
  const PW = 9.6, PH = PW * 1000 / 1440, BAR = .56, group = new T.Group(), s = {show: 0, split: 0, chips: 0, phone: 0, out: 0};
  const page = new T.Group(); group.add(page);
  const home = Kit.images.home;
  // Regions of the 1440 × 1000 capture that float forward, with their depth
  const LAYERS = [
    {r: [0, 0, 1440, 82], z: .35}, {r: [486, 156, 468, 42], z: 1.0}, {r: [286, 208, 868, 168], z: 1.45},
    {r: [392, 382, 656, 66], z: .8}, {r: [164, 488, 1112, 512], z: .5}, {r: [212, 910, 1016, 90], z: 1.2}
  ];
  const sample = (() => { const c = document.createElement('canvas'); c.width = c.height = 1; const x = c.getContext('2d'); return (px, py) => { x.drawImage(home, px, py, 1, 1, 0, 0, 1, 1); const d = x.getImageData(0, 0, 1, 1).data; return `rgb(${d[0]},${d[1]},${d[2]})`; }; })();
  const backdrop = Kit.drawn(1440, 1000, x => {
    x.drawImage(home, 0, 0); x.fillStyle = sample(40, 300); LAYERS.slice(1).forEach(({r}) => x.fillRect(r[0] - 2, r[1] - 2, r[2] + 4, r[3] + 4)); x.fillStyle = sample(700, 20); x.fillRect(0, 0, 1440, 80);
  });
  const toPage = (px, py) => [(px / 1440 - .5) * PW, (.5 - py / 1000) * PH];
  const shell = mesh(solid([rect(PW + .24, PH + BAR + .24, .34, 10)], .2, .05), M.satin('#F4F7F9', {roughness: .45}), {at: [0, BAR / 2, -.105]});
  const bar = Kit.drawn(1440, Math.round(1440 * BAR / PW), (x, w, h) => {
    x.fillStyle = '#E9EFF4'; x.fillRect(0, 0, w, h); ['#132B47', '#18867D', '#F2B03F'].forEach((c, i) => { x.fillStyle = c; x.beginPath(); x.arc(w - 40 - i * 34, h / 2, 11, 0, 7); x.fill(); });
    Kit.pill(x, 300, 14, 840, h - 28, (h - 28) / 2, '#FFFFFF'); x.strokeStyle = '#18867D'; x.lineWidth = 3.5; x.strokeRect(330, h / 2 - 3, 18, 15); x.beginPath(); x.arc(339, h / 2 - 3, 6.5, Math.PI, 0); x.stroke();
    Kit.text(x, DeckContent.site, 362, h / 2 + 2, {size: 30, weight: 600, color: '#18456E', align: 'left', latin: true});
  });
  page.add(shell, mesh(new T.PlaneGeometry(PW, BAR), M.picture(bar), {at: [0, PH / 2 + BAR / 2, .001], cast: false}), mesh(new T.PlaneGeometry(PW, PH), M.picture(backdrop), {at: [0, 0, .001], cast: false, receive: false}));
  const layers = LAYERS.map(({r, z}) => {
    const art = Kit.drawn(r[2], r[3], x => x.drawImage(home, r[0], r[1], r[2], r[3], 0, 0, r[2], r[3])), w = r[2] / 1440 * PW, h = r[3] / 1000 * PH;
    const m = mesh(new T.PlaneGeometry(w, h), M.picture(art), {cast: true, receive: false}), [cx, cy] = toPage(r[0] + r[2] / 2, r[1] + r[3] / 2);
    m.position.set(cx, cy, .007); m.userData = {cx, cy, z}; page.add(m); return m;
  });
  // Brand colors as solid tiles: navy for trust, teal for flexibility, gold for hospitality
  const chips = ['#132B47', '#18867D', '#F2B03F'].map((c, i) => { const m = mesh(solid([rect(1.05, 1.05, .22, 8)], .32, .06), c === '#F2B03F' ? M.metal('#F2B03F', .3, {metalness: .6}) : M.lacquer(c)); group.add(m); return m; });
  // The same page on a phone
  const P = Deck.sets.phone, phone = P.make(M.picture(Kit.picture('mobileHome'))); group.add(phone);

  function update({clock}) {
    const e = outBack(s.show, 1.0), out = s.out;
    page.visible = s.show > .002 && out < .999; page.scale.setScalar(Math.max(.001, lerp(.9, 1, e) * (1 - out)));
    page.position.set(-out * 4, out * 1.5, -out * 6); page.rotation.set(Math.sin(clock * .4) * .012, -.06 + Math.sin(clock * .31) * .04 + out * .6, 0);
    const k = inOut(s.split);
    layers.forEach((m, i) => { const d = m.userData; m.position.set(d.cx, d.cy, .007 + d.z * k + Math.sin(clock * .9 + i) * .05 * k); m.rotation.set(Math.sin(clock * .5 + i * 2) * .03 * k, Math.cos(clock * .4 + i) * .05 * k, 0); });
    chips.forEach((m, i) => {
      const f = outBack(Kit.stagger(s.chips, i, 3, .5), 1.6) * (1 - out); m.visible = f > .002; m.scale.setScalar(Math.max(.001, f));
      m.position.set(-PW / 2 + .7 + i * 1.32, -PH / 2 - .62 + Math.sin(clock * 1.2 + i * .8) * .08, 1.7 + i * .1); m.rotation.set(.18 + Math.sin(clock * .7 + i) * .08, .35 - i * .08, Math.sin(clock + i) * .05);
    });
    const p = outBack(s.phone, 1.2); phone.visible = s.phone > .002;
    // On the way out the phone moves to the middle, where the four screens of the next click unfold
    phone.scale.setScalar(Math.max(.001, .66 * p * (1 - smooth(.55, 1, out))));
    phone.position.set(lerp(lerp(9, PW / 2 - .4, outCubic(s.phone)), 0, inOut(out)), lerp(-1.05, 0, inOut(out)) + Math.sin(clock * .8) * .06, lerp(1.9, 2.4, inOut(out))); phone.rotation.set(.04, -.35 * (1 - out) + Math.sin(clock * .45) * .05, .02);
  }
  return {group, state: s, update, phone, PW, PH};
});
