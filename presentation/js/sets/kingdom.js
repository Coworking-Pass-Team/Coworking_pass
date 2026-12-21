/* Saudi Arabia as a field of hexagonal tiles. One shader drives every state of the map: it assembles in a wave, loses its color
   for the problem, lights up for the solution, carries the launch cities, and finally lifts off to build the comparison board. */
Deck.set('kingdom', function () {
  'use strict';
  const T = THREE, {C, M, mesh, box, cylinder, sphere, solid, merge, lathe, tube, clamp, lerp, smooth, outBack, outCubic, random, patch, depth} = Kit;
  const group = new T.Group(); group.position.set(0, -9, -37);
  const UNITS = .9, R = .152, project = (lon, lat) => [(lon - 45.1) * .9135 * UNITS, -(lat - 24) * UNITS];
  const border = DeckShapes.kingdom.map(p => project(...p));
  const inside = (x, z) => { let c = false; for (let i = 0, j = border.length - 1; i < border.length; j = i++) { const [a, b] = border[i], [d, e] = border[j]; if ((b > z) !== (e > z) && x < (d - a) * (z - b) / (e - b) + a) c = !c; } return c; };
  const edge = (x, z) => { let m = 1e9; for (let i = 0, j = border.length - 1; i < border.length; j = i++) { const [a, b] = border[i], [d, e] = border[j], t = clamp(((x - a) * (d - a) + (z - b) * (e - b)) / ((d - a) ** 2 + (e - b) ** 2)); m = Math.min(m, Math.hypot(x - a - t * (d - a), z - b - t * (e - b))); } return m; };
  // Jeddah and Makkah are nudged apart so both landmarks stay readable at stage scale
  const cities = {riyadh: [1.30, -.64], jeddah: [-5.02, 1.95], makkah: [-3.70, 3.05], dammam: [4.02, -2.05]};
  const s = {reveal: 0, pale: 0, gold: 0, light: 0, fly: 0, night: 0, pins: 0, arcs: 0, towns: 0, plate: 1, demand: 0, calm: 0, scatter: 0};
  const PLAZA = .13, WALL = {columns: 48, x: .21, y: .182, scale: .8, at: [0, 5.2, -1.2]};
  const U = {uTime: {value: 0}, uReveal: {value: 0}, uPale: {value: 0}, uGold: {value: 0}, uLight: {value: 0}, uFly: {value: 0}, uNight: {value: 0}, uDemand: {value: 0}, uCalm: {value: 0}, uScatter: {value: 0}, uCities: {value: []}, uShock: {value: new T.Vector2(99, 0)}};
  U.uCities.value = Object.values(cities).map(([x, z]) => new T.Vector2(x, z));

  /* ---------- Tiles ---------- */
  const rnd = random(7), tiles = [];
  for (let r = -80; r < 80; r++) for (let q = -90; q < 90; q++) {
    const x = R * Math.sqrt(3) * (q + r / 2), z = R * 1.5 * r;
    if (Math.abs(x) < 10 && Math.abs(z) < 8 && inside(x, z)) tiles.push({x, z});
  }
  // The one office everybody is locked into
  const gold = tiles.reduce((a, t) => Math.hypot(t.x + .9, t.z - .75) < Math.hypot(a.x + .9, a.z - .75) ? t : a);
  const count = tiles.length, aTile = new Float32Array(count * 4), aCity = new Float32Array(count * 4), aSlot = new Float32Array(count * 3);
  const noise = (x, z) => Math.sin(x * 1.3 + 2.1) * Math.cos(z * 1.7 - .6) * .5 + Math.sin(x * .7 - z * 1.1) * .5;
  const order = tiles.map((t, i) => i).sort((a, b) => (tiles[a].z - tiles[b].z) || (tiles[a].x - tiles[b].x));
  const columns = WALL.columns, rows = Math.ceil(count / columns);
  order.forEach((i, n) => { const row = Math.floor(n / columns), col = n % columns; aSlot.set([(col - (columns - 1) / 2 + (row % 2) * .5 - .25) * WALL.x, ((rows - 1) / 2 - row) * WALL.y, 0], i * 3); });
  tiles.forEach((t, i) => {
    const e = edge(t.x, t.z), coast = smooth(2.2, 0, Math.hypot(t.x + 4.6, t.z - 4.2) - 1.2);
    const relief = .05 + .10 * (noise(t.x, t.z) * .5 + .5) + .30 * coast * smooth(.1, .9, e);
    const near = Math.min(...Object.values(cities).map(c => Math.hypot(t.x - c[0], t.z - c[1])));
    aTile.set([t.x, t.z, rnd(), lerp(lerp(relief, PLAZA, smooth(.78, .42, near)), t === gold ? .135 : .122, smooth(1.35, .45, Math.hypot(t.x - gold.x, t.z - gold.z)))], i * 4);
    aCity.set([near, Math.hypot(t.x - gold.x, t.z - gold.z), Math.min(e, 1), t === gold ? 1 : 0], i * 4);
  });
  function hexagon(r, h, b) {
    const pos = [], push = (...v) => v.forEach(p => pos.push(...p)), ring = (rad, y) => Array.from({length: 6}, (_, i) => [Math.sin(i * Math.PI / 3) * rad, y, Math.cos(i * Math.PI / 3) * rad]);
    const low = ring(r, -h), mid = ring(r, -b), top = ring(r - b * 1.25, 0);
    for (let i = 0; i < 6; i++) { const j = (i + 1) % 6; push(low[i], low[j], mid[j], low[i], mid[j], mid[i], mid[i], mid[j], top[j], mid[i], top[j], top[i], top[i], top[j], [0, 0, 0]); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3)); g.computeVertexNormals(); return g;
  }
  const hex = new T.InstancedBufferGeometry().copy(hexagon(R * .955, .62, .016)); hex.instanceCount = count;
  hex.setAttribute('aTile', new T.InstancedBufferAttribute(aTile, 4)); hex.setAttribute('aCity', new T.InstancedBufferAttribute(aCity, 4)); hex.setAttribute('aSlot', new T.InstancedBufferAttribute(aSlot, 3));
  const head = `
    attribute vec4 aTile, aCity; attribute vec3 aSlot;
    uniform float uTime, uReveal, uPale, uGold, uLight, uFly, uNight, uDemand, uCalm, uScatter; uniform vec2 uShock, uCities[4];
    float back(float k){ k = clamp(k, 0., 1.) - 1.; return 1. + k * k * (2.4 * k + 1.4); }
    mat3 pitch(float a){ float c = cos(a), s = sin(a); return mat3(1., 0., 0., 0., c, s, 0., -s, c); }
    mat3 roll(float a){ float c = cos(a), s = sin(a); return mat3(c, s, 0., -s, c, 0., 0., 0., 1.); }
    float front(){ return uLight * 13.5 - aCity.y; }
    // Arrival: a swarm of tiles streams up past the camera and locks into place, near coast first
    float landed(){ return clamp((uReveal * 21.5 - length(aTile.xy - vec2(-.4, 7.5)) - aTile.z * 3.6) / 3.9, 0., 1.); }
    float flight(){ return clamp(uFly * 2.1 - .6 * (aSlot.y + 4.) / 8. - aTile.z * .3, 0., 1.); }
    mat3 tileTurn(){
      float k = landed(), f = flight();
      mat3 m = mat3(1.);
      if (k < 1.) m = pitch((1. - k) * (1. - k) * (aTile.z * 9. - 3.)) * roll((1. - k) * (1. - k) * (fract(aTile.z * 7.) * 8. - 4.));
      if (f > 0.) m = roll(sin(f * 3.14159) * (aTile.z - .5) * 5.) * pitch(f * f * (3. - 2. * f) * 1.5707963) * m;
      return m;
    }
    vec3 placeTile(vec3 p){
      float k = landed(), f = flight(), still = smoothstep(.16, .5, aCity.y);
      float y = aTile.w + sin(uTime * .9 + aTile.x * .8 + aTile.y * .7) * .022 * still;
      y += .34 * exp(-pow((front() - .5) * 1.5, 2.)) * step(.0001, uLight) * step(uLight, .9999) * still;
      float ring = uShock.x * 5.2 - aCity.y;
      y += uShock.y * exp(-ring * ring * 5.) * exp(-aCity.y * .45) * sin(ring * 7.) * still;
      // Demand: a crown of rising columns around every launch city, the plaza in the middle stays level
      vec2 c = uCities[0]; for (int i = 1; i < 4; i++) if (distance(aTile.xy, uCities[i]) < distance(aTile.xy, c)) c = uCities[i];
      float facing = smoothstep(.05, .7, dot(normalize(aTile.xy - c + 1e-4), vec2(-.24, .97)));   // keeps the side towards the audience low, where the city name stands
      y += uDemand * (smoothstep(.40, .70, aCity.x) * exp(-max(aCity.x - .70, 0.) * 1.15) * (.30 + 1.05 * aTile.z) * (1. - .9 * facing) + .05 * aTile.z);
      vec3 at = vec3(aTile.x, y, aTile.y), from = vec3((aTile.z - .5) * 20., -5. + 9. * fract(aTile.z * 7.), 6. + 18. * fract(aTile.z * 13.));
      float open = 1. - k; at += from * open * open * open; at.y -= (back(k) - 1.) * -.35;
      if (f > 0.) {
        float e = f * f * (3. - 2. * f), arc = sin(f * 3.14159);
        at = mix(at, vec3(aSlot.x, aSlot.y + 5.2, -1.2), e) + vec3(0., arc * (1.6 + aTile.z * 2.), arc * (aTile.z - .3) * 3.);
        p *= mix(1., .8, e);
      }
      // Scatter: the wall bursts towards the audience as fine gold-white grains
      float g = clamp(uScatter * 1.6 - aTile.z * .6, 0., 1.);
      if (g > 0.) { at += vec3((aTile.z - .5) * 7., (fract(aTile.z * 9.7) - .35) * 5., 1. + 6. * fract(aTile.z * 3.1)) * g; p *= max(0., 1. - g * 1.7); }
      return tileTurn() * p * smoothstep(0., .25, k) + at;
    }`;
  const tileMaterial = patch(new T.MeshStandardMaterial({roughness: .48, metalness: .03}), U, {
    head: head + 'varying vec3 vTint; varying vec3 vGlow; varying float vSide;',
    begin: `transformed = placeTile(position);
      float near = exp(-aCity.x * .50), grain = aTile.z;
      vec3 paper = vec3(.80, .855, .89), mint = vec3(.40, .70, .665), teal = vec3(.0095, .238, .205), navy = vec3(.0095, .058, .155), amber = vec3(.90, .46, .055);
      vec3 base = mix(paper * (.93 + .10 * grain), mint, smoothstep(.12, .62, near + (grain - .5) * .22));
      base = mix(base, teal * 1.25, smoothstep(.46, .95, near + (grain - .5) * .16));
      vec3 vivid = mix(mix(teal * 1.35, mint, .22 + .5 * step(.72, grain)), navy * 1.5, step(grain, .20) * .85);
      vec3 evening = mix(navy * (.9 + .7 * grain), teal * 1.1, smoothstep(.22, .8, near + (grain - .5) * .3));
      vec3 tint = mix(base, vec3(.74, .79, .83) * (.93 + .10 * grain), uPale);
      float lit = smoothstep(.1, .6, front()) * step(.0001, uLight);
      tint = mix(tint, vivid, lit);
      tint = mix(tint, evening, uNight);
      tint = mix(tint, paper * (.97 + .07 * grain), uCalm);
      float edgeLight = exp(-pow((front() - .30) * 2.6, 2.)) * step(.0001, uLight) * step(uLight, .9999);
      tint = mix(tint, amber, clamp(max(aCity.w * uGold, edgeLight * .9), 0., 1.));
      vGlow = amber * (edgeLight * .75 + aCity.w * uGold * .16);
      vTint = tint; vSide = smoothstep(-.02, -.30, position.y);`,
    normal: 'if (uFly > 0. || uReveal < 1.) objectNormal = tileTurn() * objectNormal;',
    fragHead: 'varying vec3 vTint; varying vec3 vGlow; varying float vSide;',
    color: 'diffuseColor.rgb = mix(vTint, vTint * vec3(.50, .58, .66), vSide);',
    emissive: 'totalEmissiveRadiance += vGlow;'
  });
  const field = mesh(hex, tileMaterial); field.frustumCulled = false;
  field.customDepthMaterial = depth(U, {head, begin: 'transformed = placeTile(position);'});
  // Navy base plate: keeps the joints between tiles crisp and gives the map a drawn outline
  const plate = mesh(solid([border.map(([x, z]) => [x * 1.012, -z * 1.014])], .16, .03, {segments: 2}), M.satin('#16385A', {roughness: .5}), {turn: [-Math.PI / 2, 0, 0], at: [0, -.5, 0]});
  const ground = Kit.floor(48); ground.position.y = -.6;
  group.add(field, plate, ground);

  /* ---------- City pins, routes and the light that travels on them ---------- */
  const pins = Object.values(cities).map(([x, z], i) => {
    const g = new T.Group(), p = Kit.pin(i % 2 ? C.teal : '#14857B'), ring = mesh(new T.TorusGeometry(.42, .022, 10, 64), M.light('#F6B545', 1.5), {turn: [Math.PI / 2, 0, 0], at: [0, .06, 0], cast: false, receive: false});
    p.scale.setScalar(1.5); g.add(p, ring); g.position.set(x, .42, z); g.pin = p; g.ring = ring; group.add(g); return g;
  });
  const routes = [['jeddah', 'riyadh', 2.5], ['riyadh', 'dammam', 1.5], ['makkah', 'riyadh', 1.9], ['jeddah', 'dammam', 3.5]].map(([a, b, h], i) => {
    const [ax, az] = cities[a], [bx, bz] = cities[b];
    const curve = new T.QuadraticBezierCurve3(new T.Vector3(ax, .6, az), new T.Vector3((ax + bx) / 2, h * 1.55, (az + bz) / 2 - .5), new T.Vector3(bx, .6, bz));
    const line = mesh(new T.TubeGeometry(curve, 90, .026, 8), M.metal('#F3B145', .3, {metalness: .7}), {receive: false}), spark = mesh(sphere(.075, 16), M.light('#FFC661', 3.4), {cast: false, receive: false});
    group.add(line, spark); return {curve, line, spark, total: line.geometry.index.count, phase: i * .27};
  });

  /* ---------- Small offices that spring up everywhere once one pass opens the network ---------- */
  const towns = (() => {
    const list = [], r = random(21);
    for (const t of [...tiles].sort(() => r() - .5)) {
      if (list.length >= 74) break;
      if (edge(t.x, t.z) < .35 || Math.hypot(t.x - gold.x, t.z - gold.z) < .5 || list.some(o => Math.hypot(o.x - t.x, o.z - t.z) < .92)) continue;
      const near = Math.min(...Object.values(cities).map(c => Math.hypot(t.x - c[0], t.z - c[1])));
      list.push({x: t.x, z: t.z, h: .34 + r() * .34 + .75 * Math.exp(-near * .8), w: .26 + r() * .12, kind: r()});
    }
    const g = new T.InstancedBufferGeometry().copy(box(1, 1, 1, .05, 2)); g.translate(0, .5, 0); g.instanceCount = list.length;
    g.setAttribute('aTown', new T.InstancedBufferAttribute(new Float32Array(list.flatMap(o => [o.x, o.z, o.w, o.h])), 4));
    g.setAttribute('aKind', new T.InstancedBufferAttribute(new Float32Array(list.flatMap(o => [Math.hypot(o.x - gold.x, o.z - gold.z), o.kind])), 2));
    const uniforms = {uLight: U.uLight, uTowns: {value: 0}, uTime: U.uTime};
    const th = `attribute vec4 aTown; attribute vec2 aKind; uniform float uLight, uTowns, uTime; varying vec3 vCell; varying float vKind;
      float grow(){ float k = clamp((uLight * 13.5 - aKind.x - .4) / 2.2, 0., 1.) - 1.; return (1. + k * k * (3. * k + 2.)) * uTowns; }
      vec3 placeTown(vec3 p){ return vec3(p.x * aTown.z, p.y * aTown.w * max(grow(), .0001) + .12, p.z * aTown.z) * vec3(step(.002, grow()), 1., step(.002, grow())) + vec3(aTown.x, 0., aTown.y); }`;
    const m = patch(new T.MeshStandardMaterial({roughness: .5}), uniforms, {
      head: th, begin: 'vCell = position * vec3(aTown.z, aTown.w, aTown.z) / .098; vKind = aKind.y; transformed = placeTown(position);', fragHead: 'varying vec3 vCell; varying float vKind; varying vec3 vFace;',
      color: `vec3 fn = normalize(cross(dFdx(vCell), dFdy(vCell))); float wall = step(abs(fn.y), .5);
        vec2 c = vec2(abs(fn.x) > .5 ? vCell.z : vCell.x, vCell.y), id = floor(c), f = fract(c);
        float pane = wall * smoothstep(.16, .24, f.x) * smoothstep(.84, .76, f.x) * smoothstep(.22, .30, f.y) * smoothstep(.82, .74, f.y);
        float on = step(.42, fract(sin(dot(id + vKind * 37., vec2(12.9898, 78.233))) * 43758.5453));
        vec3 body = vKind < .34 ? vec3(.93, .95, .965) : vKind < .7 ? vec3(.0095, .058, .155) * 1.35 : vec3(.0095, .238, .205) * 1.15;
        diffuseColor.rgb = mix(body, mix(vec3(.05, .12, .2), vec3(1., .62, .18), on), pane);`,
      emissive: 'totalEmissiveRadiance += vec3(1., .55, .14) * pane * on * 1.25;'
    });
    m.onBeforeCompile = (f => sh => { f(sh); sh.fragmentShader = sh.fragmentShader.replace('varying vec3 vFace;', ''); })(m.onBeforeCompile);
    const o = mesh(g, m); o.frustumCulled = false; o.customDepthMaterial = depth(uniforms, {head: th, begin: 'transformed = placeTown(position);'});
    group.add(o); return {mesh: o, uniforms};
  })();

  function update({clock, camera}) {
    U.uTime.value = clock; U.uReveal.value = s.reveal; U.uPale.value = s.pale; U.uGold.value = s.gold; U.uLight.value = s.light; U.uFly.value = s.fly; U.uNight.value = s.night; U.uDemand.value = s.demand; U.uCalm.value = s.calm; U.uScatter.value = s.scatter; field.visible = s.scatter < .999;
    const p = clamp(s.plate * smooth(.25, .9, s.reveal)); plate.visible = p > .01; plate.scale.set(Math.max(.01, p), Math.max(.01, p), 1); plate.position.y = lerp(-2.2, -.5, p);
    ground.visible = s.fly < .5 && s.scatter < .5; ground.material.opacity = .30 * smooth(0, .5, s.reveal) * (1 - smooth(0, .4, s.fly));
    pins.forEach((g, i) => {
      const k = Kit.stagger(s.pins, i, 4, .55), e = outBack(k, 1.4);
      g.visible = k > .001; g.pin.position.y = lerp(3.4, 0, outCubic(k)) + Math.abs(Math.sin(clock * 1.6 + i)) * .05 * k; g.pin.scale.setScalar(1.5 * Math.max(.01, e));
      g.pin.rotation.y = Math.sin(clock * .55 + i * 1.7) * .55 + (1 - k) * 6; const pulse = (clock * .42 + i * .25) % 1;
      g.ring.scale.setScalar(Math.max(.01, k * (.45 + pulse * 1.5))); g.ring.material.color.set('#F6B545').multiplyScalar(1.5 * (1 - pulse * .55)); g.ring.visible = k > .6;
    });
    routes.forEach((r, i) => {
      const k = Kit.stagger(s.arcs, i, routes.length, .5);
      r.line.visible = k > .002; r.line.geometry.setDrawRange(0, Math.floor(r.total * k / 48) * 48);
      const t = k < 1 ? k : (clock * .30 + r.phase) % 1; r.curve.getPoint(t, r.spark.position); r.spark.visible = k > .002 && k * 1 > 0; r.spark.scale.setScalar(k < 1 ? 1.3 : .6 + .6 * Math.sin(t * Math.PI));
    });
    towns.uniforms.uTowns.value = s.towns; towns.mesh.visible = s.towns > .002 && s.light > .002;
  }
  return {group, state: s, update, cities, gold, shock: U.uShock.value, project, R, PLAZA, WALL};
});
