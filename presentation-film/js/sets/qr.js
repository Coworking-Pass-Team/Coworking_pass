/* Live platform: the phone screens break into cubes that build the real QR code of the site. It comes to rest flat and square
   to the audience, so it scans from the seats. For the finale the same cubes turn gold and pour into the name. */
Deck.set('qr', function () {
  'use strict';
  const T = THREE, {C, M, mesh, solid, rect, clamp, lerp, smooth, outBack, outCubic, inOut, random} = Kit;
  const Q = DeckShapes.qr, N = Q.length, MOD = .13, QUIET = 4, CW = (N + QUIET * 2) * MOD + .5, CH = CW + 3.1, QY = .45;
  const group = new T.Group(), s = {card: 0, build: 0, burst: 0, out: 0};
  const K = DeckContent.qr;

  /* ---------- Card: badge, quiet zone, address and API line, all from the slide wording ---------- */
  const art = Kit.drawn(1100, Math.round(1100 * CH / CW), (x, w, h) => {
    x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, w, h);
    const sc = w / CW, top = (CH / 2 - QY - (N + QUIET * 2) * MOD / 2) * sc;
    Kit.pill(x, w / 2 - 380, top - 150, 760, 96, 48, '#E4F4F2', '#9AD3CB', 3); Kit.text(x, K.badge, w / 2, top - 100, {size: 44, weight: 700, color: '#0D6D69', align: 'center'});
    const bottom = top + (N + QUIET * 2) * MOD * sc;
    Kit.text(x, K.url, w / 2, bottom + 62, {size: 40, weight: 700, color: '#132B47', align: 'center', latin: true});
    Kit.text(x, K.sub, w / 2, bottom + 122, {size: 28, weight: 500, color: '#4E677E', align: 'center', latin: !/[\u0600-\u06FF]/.test(K.sub)});
    x.fillStyle = '#F2B03F'; x.fillRect(w / 2 - 70, h - 34, 140, 8);
  });
  const card = new T.Group();
  card.add(mesh(solid([rect(CW, CH, .4, 12)], .2, .05, {segments: 4}), M.satin('#E9EFF3')), mesh(Kit.panel(CW - .1, CH - .1, .36, 12), M.picture(art), {at: [0, 0, .104], cast: false}));
  group.add(card);

  /* ---------- One cube per dark module ---------- */
  const cells = []; Q.forEach((row, r) => [...row].forEach((v, c) => { if (v === '1') cells.push([c, r]); }));
  const count = cells.length, rnd = random(37);
  const cubes = new T.InstancedMesh(Kit.box(1, 1, 1, .12, 2), new T.MeshStandardMaterial({roughness: .42, metalness: .05}), count);
  cubes.castShadow = cubes.receiveShadow = true; cubes.frustumCulled = false; group.add(cubes);
  for (let i = 0; i < count; i++) cubes.setColorAt(i, new T.Color('#132B47'));
  const data = cells.map(([c, r], i) => ({target: new T.Vector3((c - (N - 1) / 2) * MOD, QY - (r - (N - 1) / 2) * MOD, .1 + .06), delay: rnd() * .45, spin: (rnd() - .5) * 9, lift: rnd(), from: new T.Vector3(), tint: new T.Color(), word: new T.Vector3(), phone: i % 4}));
  // Starting pixels: every cube is a pixel of one of the four phone screens in their resting arc
  let ready = false;
  function prepare() {
    const P = Deck.sets.phones, names = ['mobileHome', 'mobileSpaces', 'mobilePricing', 'mobileContact'], GX = 9, GY = 20, canvas = document.createElement('canvas'), x = canvas.getContext('2d', {willReadFrequently: true});
    canvas.width = GX; canvas.height = GY; P.group.updateMatrixWorld(true); group.updateMatrixWorld(true);
    const slots = [0, 1, 2, 3].map(() => []); data.forEach((d, i) => slots[d.phone].push(d));
    const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler();
    slots.forEach((list, p) => {
      x.drawImage(Kit.images[names[p]], 0, 0, GX, GY); const px = x.getImageData(0, 0, GX, GY).data;
      const sx = -(p - 1.5) * 2.6, at = new T.Vector3(sx, -.25 - Math.abs(sx) * .06, -Math.abs(sx) * .45);
      m.compose(at, q.setFromEuler(e.set(.03, sx * .11, 0)), new T.Vector3(.66, .66, .66)).premultiply(P.group.matrixWorld);
      list.forEach((d, j) => {
        const cell = Math.floor(j * GX * GY / list.length), cx = cell % GX, cy = Math.floor(cell / GX);
        d.from.set(((cx + .5) / GX - .5) * 3.18, (.5 - (cy + .5) / GY) * 6.88, .2).applyMatrix4(m); group.worldToLocal(d.from);
        d.tint.setRGB(px[cell * 4] / 255, px[cell * 4 + 1] / 255, px[cell * 4 + 2] / 255, T.SRGBColorSpace);
      });
    });
    // Finale targets: points inside the letters of the name
    const F = Deck.sets.finale; F.group.updateMatrixWorld(true);
    data.forEach((d, i) => { F.sample(d.word, i / count); F.letters.localToWorld(d.word); group.worldToLocal(d.word); });
    ready = true;
  }
  const O = new T.Object3D(), navy = new T.Color('#132B47'), gold = new T.Color('#F6B847'), color = new T.Color(), mid = new T.Vector3();
  function update({clock}) {
    const c = outBack(s.card, 1.0); card.visible = s.card > .002; card.scale.setScalar(Math.max(.001, lerp(.6, 1, c) * (1 - s.out)));
    card.rotation.set((1 - c) * -1.1 + s.out * -1.2, (1 - c) * .5, 0); card.position.set(0, -(1 - c) * 3 - s.out * 2.5, -(1 - c) * 2 - s.out * 3);
    cubes.visible = s.build > .001 && s.burst < .999;
    if (!cubes.visible) return;
    if (!ready) prepare();
    const pixel = 3.18 / 9 * .66 * .92;
    data.forEach((d, i) => {
      const k = clamp((s.build * 1.45 - d.delay) / 1), e = inOut(k), b = clamp((s.burst * 1.5 - d.delay * .9) / .6), f = inOut(b);
      mid.copy(d.from).lerp(d.target, .5); mid.z += 2.4 + d.lift * 2.2; mid.y += 1.2 * (d.lift - .3);
      // Quadratic arc from the screen pixel to the module, then on to the letters
      const a = 1 - e; O.position.set(a * a * d.from.x + 2 * a * e * mid.x + e * e * d.target.x, a * a * d.from.y + 2 * a * e * mid.y + e * e * d.target.y, a * a * d.from.z + 2 * a * e * mid.z + e * e * d.target.z);
      if (b > 0) { const g = 1 - f; O.position.set(g * g * d.target.x + 2 * g * f * ((d.target.x + d.word.x) * .5 + (d.lift - .5) * 3) + f * f * d.word.x, g * g * d.target.y + 2 * g * f * ((d.target.y + d.word.y) * .5 + .6 + d.lift * 1.4) + f * f * d.word.y, g * g * d.target.z + 2 * g * f * ((d.target.z + d.word.z) * .5 + 2.6) + f * f * d.word.z); }
      O.rotation.set(d.spin * (1 - e) * .6 + d.spin * Math.sin(f * Math.PI) * .4, d.spin * (1 - e), (1 - e) * d.spin * .3);
      const size = lerp(pixel, MOD * .94, smooth(.55, 1, k)) * (1 - smooth(.55, 1, b)), depth = lerp(.05, .12, k);
      O.scale.set(Math.max(.001, size), Math.max(.001, size), Math.max(.001, depth * (1 - smooth(.55, 1, b)))); O.updateMatrix(); cubes.setMatrixAt(i, O.matrix);
      color.copy(d.tint).lerp(navy, smooth(.35, .8, k)).lerp(gold, smooth(0, .4, b)); cubes.setColorAt(i, color);
    });
    cubes.instanceMatrix.needsUpdate = true; cubes.instanceColor.needsUpdate = true;
    const glow = Math.max(0, Math.sin(Math.min(1, s.burst * 1.4) * Math.PI)); cubes.material.emissive.set('#FFB43C').multiplyScalar(glow * .9);
  }
  return {group, state: s, update, CW, CH, MOD, QY, N, QUIET, count};
});
