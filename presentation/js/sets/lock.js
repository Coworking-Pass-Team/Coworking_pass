/* The problem, on one tile of the map: an office wrapped in chains, a padlock and contracts that never end.
   The keyhole is a real opening; behind it lies the next scene, and the camera flies straight through. */
Deck.set('lock', function () {
  'use strict';
  const T = THREE, {C, M, mesh, box, cylinder, solid, rounded, rect, merge, clamp, lerp, smooth, outBack, outCubic, random} = Kit;
  const map = Deck.sets.kingdom, SCALE = .1;
  const group = new T.Group();
  group.position.set(map.group.position.x + map.gold.x, map.group.position.y + .135, map.group.position.z + map.gold.z);
  group.scale.setScalar(SCALE);
  const s = {build: 0, chain: 0, lock: 0, snap: 0, scroll: 0, papers: 0, turn: 0, open: 0, burst: 0, free: 0, portal: 0};

  /* ---------- Office ---------- */
  const W = 1.9, H = 3.3, D = 1.5, office = new T.Group();
  const shell = [[box(W, H, D, .07), [0, H / 2, 0]], [box(W + .16, .12, D + .16, .04), [0, H + .02, 0]], [box(W + .16, .16, D + .16, .04), [0, .08, 0]], [box(.5, .26, .4, .05), [.35, H + .2, -.15]], [box(.3, .18, .3, .05), [-.45, H + .16, .1]]];
  const glass = [], lit = [], r = random(5);
  for (let f = 0; f < 5; f++) {
    const y = .74 + f * .56;
    for (const x of [-.63, -.21, .21, .63]) { if (f === 0 && Math.abs(x) < .3) continue; [[[x, y, D / 2], 0], [[-x, y, -D / 2], 0]].forEach(([at]) => glass.push([box(.3, .36, .05, .015, 2), at])); }
    for (const z of [-.45, 0, .45]) for (const side of [-1, 1]) glass.push([box(.05, .36, .3, .015, 2), [side * W / 2, y, z]]);
  }
  office.add(mesh(merge(shell), M.satin('#E6ECF1', {roughness: .6})), mesh(merge(glass), M.satin('#234768', {roughness: .18, metalness: .35})), mesh(box(.62, .78, .06, .03), M.satin('#12304F', {roughness: .3}), {at: [0, .5, D / 2]}));
  const warm = mesh(merge([[box(.3, .36, .05, .015, 2), [-.63, 1.30, D / 2 + .004]], [box(.3, .36, .05, .015, 2), [.21, 2.42, D / 2 + .004]], [box(.05, .36, .3, .015, 2), [-W / 2 - .004, 1.86, 0]], [box(.05, .36, .3, .015, 2), [-W / 2 - .004, .74, .45]]]), M.light('#FFCB74', 1.25), {cast: false});
  office.add(warm);

  /* ---------- Chains: two crossed loops, every link an instance ---------- */
  const link = new T.TorusGeometry(.098, .031, 10, 20); link.scale(1.5, 1, 1);
  const loops = [], a = W / 2 + .17, b = D / 2 + .17, corner = .22;
  const track = Kit.rounded([[a, b, corner], [-a, b, corner], [-a, -b, corner], [a, -b, corner]], 8), lengths = [0];
  track.forEach((p, i) => { const q = track[(i + 1) % track.length]; lengths.push(lengths[i] + Math.hypot(q[0] - p[0], q[1] - p[1])); });
  const total = lengths[lengths.length - 1], N = Math.round(total / .225);
  const spot = d => { d = ((d % total) + total) % total; let i = 0; while (lengths[i + 1] < d) i++; const p = track[i], q = track[(i + 1) % track.length], t = (d - lengths[i]) / (lengths[i + 1] - lengths[i]); return [lerp(p[0], q[0], t), lerp(p[1], q[1], t)]; };
  for (const tilt of [.86, -.86]) for (let i = 0; i < N; i++) {
    const [x, z] = spot(i / N * total + 1.1), [x2, z2] = spot(i / N * total + 1.14), y = 1.55 + tilt * x / a, y2 = 1.55 + tilt * x2 / a;
    const push = tilt > 0 ? 0 : .055, n = Math.hypot(x, z);
    loops.push({p: new T.Vector3(x + x / n * push, y, z + z / n * push), t: new T.Vector3(x2 - x, y2 - y, z2 - z).normalize(), order: i / N, roll: i % 2 * Math.PI / 2 + .35, v: new T.Vector3(x * (1.6 + r() * 2.4), 1.2 + r() * 3.4, z * (1.8 + r() * 2.4) + .6), w: (r() - .5) * 26});
  }
  const chain = new T.InstancedMesh(link, M.metal('#8494A3', .3), loops.length); chain.castShadow = chain.receiveShadow = true; chain.frustumCulled = false;

  /* ---------- Padlock with a true keyhole ---------- */
  const lock = new T.Group(), LY = 1.42, LZ = D / 2 + .62;
  const arc = (cx, cy, rad, from, to, n) => Array.from({length: n + 1}, (_, i) => { const q = from + (to - from) * i / n; return [cx + Math.cos(q) * rad, cy + Math.sin(q) * rad]; });
  const keyhole = grow => [...arc(0, .08, .155 + grow, -Math.PI * .34, Math.PI * 1.34, 26), [-.115 - grow, -.30 - grow], [.115 + grow, -.30 - grow]];
  const navy = M.lacquer('#17395C', {roughness: .34});
  lock.add(mesh(solid([rect(1.42, 1.2, .24, 8), keyhole(0).reverse()], .16, .035, {segments: 4}), navy, {at: [0, 0, .17]}), mesh(solid([rect(1.42, 1.2, .24, 8), rect(.9, .84, .1).reverse()], .34, .04), navy, {at: [0, 0, -.08]}),
    mesh(solid([rounded([[-.30, -.46, .16], [.30, -.46, .16], [.30, .40, .28], [-.30, .40, .28]], 8), keyhole(.004).reverse()], .05, .014), M.gold(), {at: [0, 0, .262]}));
  const hood = [], hw = .40;
  for (let i = 0; i <= 5; i++) hood.push(new T.Vector3(-hw, i / 5 * .34 - .14, 0));
  for (let i = 1; i <= 18; i++) { const q = Math.PI - i / 18 * Math.PI; hood.push(new T.Vector3(Math.cos(q) * hw, .20 + Math.sin(q) * hw, 0)); }
  for (let i = 1; i <= 5; i++) hood.push(new T.Vector3(hw, .20 - i / 5 * .34, 0));
  const shackle = new T.Group(); shackle.add(mesh(new T.TubeGeometry(new T.CatmullRomCurve3(hood), 80, .088, 18), M.metal('#B9C7D3', .2), {at: [hw, 0, 0]}));
  lock.add(shackle);
  // What you see through the keyhole: the next room, sampled as if it stood well behind the lock
  const DEPTH = 1.2, HALF = .95, portalZ = .085;
  const view = new T.ShaderMaterial({
    uniforms: {map: {value: Kit.picture('photo')}, on: {value: 0}, light: {value: 1}},
    vertexShader: 'varying vec3 vPos; varying vec3 vEye; void main(){ vPos = position; vEye = (inverse(modelMatrix) * vec4(cameraPosition, 1.)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform sampler2D map; uniform float on, light; varying vec3 vPos; varying vec3 vEye;
      void main(){ vec3 d = vPos - vEye; vec2 h = vPos.xy + d.xy * (${DEPTH.toFixed(2)} / max(-d.z, 1e-4)); vec2 uv = vec2(h.x / ${HALF.toFixed(3)}, h.y / ${(HALF * 2 / 3).toFixed(4)}) * .5 + .5;
        vec3 c = texture2D(map, clamp(uv, 0., 1.)).rgb * light; gl_FragColor = vec4(mix(vec3(.004, .010, .022), c, on), 1.); }`
  });
  const portal = mesh(new T.PlaneGeometry(1.1, 1.0), view, {at: [0, 0, portalZ], cast: false, receive: false});
  lock.add(portal); lock.position.set(0, LY, LZ);

  /* ---------- The contract that keeps unrolling, and the ones that rain down ---------- */
  const paper = Kit.drawn(512, 720, (x, w, h) => {
    x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, w, h); x.fillStyle = '#18456E'; x.fillRect(170, 44, 172, 16); x.fillStyle = '#C9D6E0';
    for (let i = 0; i < 17; i++) { const y = 100 + i * 28 + Math.floor(i / 4) * 16, l = [1, .96, 1, .62][i % 4]; x.fillRect(w - 54 - 404 * l, y, 404 * l, 9); }
    x.strokeStyle = '#C0720E'; x.lineWidth = 6; x.beginPath(); x.arc(112, 636, 40, 0, 7); x.stroke(); x.beginPath(); x.arc(112, 636, 29, 0, 7); x.stroke();
    x.strokeStyle = '#18456E'; x.lineWidth = 5; x.beginPath(); x.moveTo(300, 650); x.bezierCurveTo(340, 590, 350, 690, 390, 630); x.bezierCurveTo(410, 600, 420, 670, 452, 636); x.stroke();
  });
  const paperMaterial = new T.MeshStandardMaterial({map: paper, roughness: .85, side: T.DoubleSide});
  const path = [[H + .10, -.2], [H + .12, .4], [H + .05, D / 2 + .05], [H - .3, D / 2 + .10], [2.4, D / 2 + .085], [1.2, D / 2 + .085], [.45, D / 2 + .10], [.08, D / 2 + .34], [.0, D / 2 + .8], [-.07, D / 2 + 1.5], [-.085, D / 2 + 2.5], [-.085, D / 2 + 3.6]];
  const spine = new T.CatmullRomCurve3(path.map(([y, z]) => new T.Vector3(0, y, z)), false, 'centripetal'), STEPS = 150, span = spine.getLength(), RW = .52;
  const ribbon = new T.BufferGeometry(), rp = [], ru = [], ri = [];
  for (let i = 0; i <= STEPS; i++) { const p = spine.getPointAt(i / STEPS), v = -(i / STEPS) * span / (RW * 1.406); for (const k of [-1, 1]) { rp.push(k * RW / 2, p.y, p.z); ru.push(k * .5 + .5, v); } if (i) { const j = i * 2; ri.push(j - 2, j, j - 1, j - 1, j, j + 1); } }
  ribbon.setAttribute('position', new T.Float32BufferAttribute(rp, 3)); ribbon.setAttribute('uv', new T.Float32BufferAttribute(ru, 2)); ribbon.setIndex(ri); ribbon.computeVertexNormals();
  const long = paper.clone(); long.wrapS = long.wrapT = T.RepeatWrapping; long.needsUpdate = true;
  const scroll = mesh(ribbon, new T.MeshStandardMaterial({map: long, roughness: .85, side: T.DoubleSide})); scroll.position.x = -.60;
  const coil = mesh(cylinder(1, 1, RW, 30), M.satin('#F4F7F9', {roughness: .85}), {turn: [0, 0, Math.PI / 2]}); coil.position.x = -.60;
  const sheets = [[-2.2, 1.1, .5], [1.75, 2.0, -.4], [2.35, .5, .9], [-1.65, 2.75, -.9], [.75, 2.9, .3], [-2.9, -.4, 1.4], [2.7, -1.3, 2.1]].map(([x, z, turn], i) => {
    const g = new T.PlaneGeometry(.66, .93, 5, 7), p = g.attributes.position; for (let k = 0; k < p.count; k++) p.setZ(k, Math.pow(p.getX(k) * 1.1, 2) * .16 + Math.sin(p.getY(k) * 2.6 + i) * .022); g.computeVertexNormals();
    const m = mesh(g, paperMaterial); m.userData = {x, z, turn, i}; return m;
  });
  group.add(office, chain, lock, scroll, coil, ...sheets);

  const O = new T.Object3D(), axis = new T.Vector3(1, 0, 0), q1 = new T.Quaternion(), q2 = new T.Quaternion();
  function update({clock, camera}) {
    office.scale.set(1, Math.max(.001, outBack(s.build, .9)), 1); office.visible = s.build > .001;
    const breathe = Math.sin(clock * 1.3) * .5 + .5;
    chain.visible = s.chain > .001 && s.burst < .999;
    const drop = s.burst * 1.5;
    if (chain.visible) loops.forEach((l, i) => {
      const k = clamp((s.chain * 1.75 - l.order * .75) / 1), e = outCubic(k), out = (1 - e) * 2.2;
      q1.setFromUnitVectors(axis, l.t); q2.setFromAxisAngle(axis, l.roll + (1 - e) * 5 + l.w * drop); O.quaternion.copy(q1).multiply(q2);
      O.position.set(l.p.x * (1 + out) + l.v.x * drop, l.p.y + (1 - e) * 1.6 + l.v.y * drop - 5.2 * drop * drop, l.p.z * (1 + out) + l.v.z * drop);
      O.position.multiplyScalar(1); O.scale.setScalar(Math.max(.0001, smooth(0, .3, k) * (1 - smooth(.55, 1, s.burst)))); O.updateMatrix(); chain.setMatrixAt(i, O.matrix);
    });
    chain.instanceMatrix.needsUpdate = true;
    // The lock falls in, snaps shut, then hangs with a little weight
    const inK = outBack(s.lock, .9), hang = Math.sin(clock * 1.1) * .012 * (1 - s.turn);
    lock.visible = s.lock > .001 && s.free < .999;
    lock.position.set(0, lerp(5.4, LY, inK) - s.free * s.free * 4.5, LZ + s.free * 1.2); lock.rotation.set(s.free * 2.4, 0, (1 - inK) * .5 + hang * (1 - s.portal)); lock.scale.setScalar(1 - smooth(.6, 1, s.free));
    const gap = (1 - s.snap) * .26 + outBack(s.open, 1.6) * .30;
    shackle.position.set(-hw, .60 + gap, -.06); shackle.rotation.y = -outCubic(s.open) * 1.1;
    portal.visible = true; view.uniforms.on.value = s.portal; view.uniforms.light.value = 1;
    const n = Math.floor(STEPS * s.scroll), end = spine.getPointAt(clamp(s.scroll)), rad = lerp(.17, .085, s.scroll), tan = spine.getTangentAt(clamp(s.scroll));
    scroll.visible = coil.visible = s.scroll > .001 && s.free < .999; ribbon.setDrawRange(0, n * 6);
    coil.position.set(-.60, end.y - tan.z * -rad * 1, end.z + tan.y * -rad); coil.scale.set(rad, 1, rad);
    const away = s.free; scroll.position.y = -away * 3.4 * away; coil.position.y -= away * 3.4 * away;
    sheets.forEach(m => {
      const {x, z, turn, i} = m.userData, k = Kit.stagger(s.papers, i, 7, .62), e = 1 - Math.pow(1 - k, 2), air = 1 - e;
      m.visible = k > .001 && away < .999;
      const lift = away * (2.5 + i * .5);
      m.position.set(x + Math.sin(k * 9 + i) * air * 1.1 + away * x * 1.2, -.112 + air * 6.2 + lift + i * .004, z + Math.cos(k * 8 + i * 2) * air * .9);
      m.rotation.set(-Math.PI / 2 + Math.sin(k * 11 + i) * air * 1.3 + away * 2, Math.cos(k * 10 + i) * air * 1.1, turn + air * 4 + away * 3); m.scale.setScalar(1 - smooth(.5, 1, away));
    });
    warm.material.color.set('#FFCB74').multiplyScalar(lerp(.95 + breathe * .25, 1.9, s.burst));
  }
  // Local point of this set in world units, for the camera
  const at = (x, y, z) => [group.position.x + x * SCALE, group.position.y + y * SCALE, group.position.z + z * SCALE];
  const building = () => { const g = new T.Group(); office.children.forEach(m => { const c = new T.Mesh(m.geometry, m.material); c.position.copy(m.position); c.castShadow = c.receiveShadow = true; g.add(c); }); g.children[3].material = M.light('#FFCB74', 1.5); return g; };
  return {group, state: s, update, at, SCALE, building, link, keyhole: {x: 0, y: LY + .06, z: LZ + portalZ, front: LZ + .25}, portal: {DEPTH, HALF}};
});
