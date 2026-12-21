/* The Saudi flexible-work market: launch cities rise as landmarks from the map while demand lifts the tiles around them. */
Deck.set('market', function () {
  'use strict';
  const T = THREE, {C, M, mesh, box, cylinder, sphere, solid, rounded, rect, lathe, merge, clamp, lerp, smooth, outBack, outCubic} = Kit;
  const map = Deck.sets.kingdom, group = new T.Group(), s = {rise: 0, labels: 0, sink: 0, lit: 0}; group.position.copy(map.group.position);
  const uLit = {value: 0};
  // Curtain wall: fine floor lines, some of them lit
  // At dusk the floor lines light up like occupied storeys
  const facade = (color, o = {}) => {
    const m = new T.MeshStandardMaterial({color, roughness: o.roughness ?? .26, metalness: o.metalness ?? .35});
    return Kit.patch(m, {uLit}, {head: 'varying vec3 vObj;', begin: 'vObj = position;', fragHead: 'varying vec3 vObj; uniform float uLit; float floorLine;',
      color: `float fl = fract(vObj.y * ${(o.floors || 9).toFixed(1)}); floorLine = smoothstep(.74, .80, fl) * smoothstep(1., .94, fl); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.78, .86, .91), floorLine * ${(o.lines ?? .75).toFixed(2)});`,
      emissive: `totalEmissiveRadiance += vec3(1., .64, .28) * floorLine * uLit * ${(o.glow ?? 1.3).toFixed(2)};`});
  };
  const navy = facade('#1A4468'), teal = facade('#18867D'), pale = facade('#DDE6EC', {metalness: .05, roughness: .5, lines: .0, glow: 0}), steel = facade('#B7C6D2', {floors: 14, metalness: .75, roughness: .3, lines: .45, glow: .9});

  function kingdomCentre() {
    const g = new T.Group(), hole = []; for (let i = -8; i <= 8; i++) { const x = i / 8 * .27; hole.push([x, 1.95 + (x / .27) ** 2 * 1.0]); }
    g.add(mesh(solid([[[.45, 0], [.47, .9], [.44, 2.0], [.36, 2.98], ...hole.reverse(), [-.36, 2.98], [-.44, 2.0], [-.47, .9], [-.45, 0]]], .40, .07, {segments: 4}), navy), mesh(box(.66, .075, .17, .03), M.gold(), {at: [0, 2.93, 0]}), mesh(box(1.5, .22, .82, .06), pale, {at: [0, .11, 0]}));
    return g;
  }
  function faisaliah() {
    const g = new T.Group(), legs = [], top = new T.Vector3(0, 2.35, 0);
    for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const a = new T.Vector3(x * .27, 0, z * .27), d = top.clone().sub(a), e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize())); legs.push([cylinder(.022, .03, d.length(), 10), a.clone().add(top).multiplyScalar(.5).toArray(), [e.x, e.y, e.z]]); }
    const body = new T.CylinderGeometry(.13, .33, 1.45, 4, 1); body.rotateY(Math.PI / 4);
    g.add(mesh(merge([...legs, [cylinder(.006, .02, .5, 8), [0, 2.55, 0]]]), M.metal('#C6D2DC', .3)), mesh(body.toNonIndexed(), teal, {at: [0, .725, 0]}), mesh(sphere(.135, 28), M.gold(), {at: [0, 1.66, 0]})); g.children[1].geometry.computeVertexNormals();
    return g;
  }
  function jeddahTower() {
    const g = new T.Group(), H = 3.9, N = 60, R = 26, pos = [], idx = [];
    for (let j = 0; j <= R; j++) { const y = j / R, r = .44 * Math.pow(1 - y, 1.15) + .012; for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, w = .40 + .60 * Math.pow(Math.abs(Math.cos(a * 1.5)), 2.2); pos.push(Math.cos(a) * r * w, y * H, Math.sin(a) * r * w); if (i < N && j < R) { const k = j * (N + 1) + i; idx.push(k, k + N + 1, k + 1, k + 1, k + N + 1, k + N + 2); } } }
    const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); b.setIndex(idx); b.computeVertexNormals();
    g.add(mesh(b, steel), mesh(cylinder(.15, .12, .04, 24), M.gold(), {at: [.18, 2.5, .08]})); return g;
  }
  function clockTower() {
    const g = new T.Group(), dial = Kit.drawn(256, 256, (x, w) => { x.fillStyle = '#18867D'; x.fillRect(0, 0, w, w); x.fillStyle = '#FFFFFF'; x.beginPath(); x.arc(128, 128, 104, 0, 7); x.fill(); x.strokeStyle = '#132B47'; x.lineCap = 'round'; x.lineWidth = 15; x.beginPath(); x.moveTo(128, 128); x.lineTo(128, 52); x.stroke(); x.beginPath(); x.moveTo(128, 128); x.lineTo(180, 150); x.stroke(); });
    const parts = [[box(1.5, .5, .8, .04), [0, .25, 0]], [box(.34, 2.3, .34, .03), [0, 1.35, 0]], [box(.46, .46, .46, .03), [0, 2.62, 0]]];
    for (const [x, z, h] of [[-.55, .18, 1.25], [.55, .18, 1.25], [-.34, -.22, 1.55], [.34, -.22, 1.55]]) parts.push([box(.25, h, .25, .025), [x, .4 + h / 2, z]], [new T.ConeGeometry(.15, .2, 4), [x, .5 + h, z], [0, Math.PI / 4, 0]]);
    g.add(mesh(merge(parts), facade('#E7E1D4', {floors: 11, metalness: .02, roughness: .6, lines: .0, glow: .5})), mesh(merge([[new T.ConeGeometry(.2, .55, 24), [0, 3.1, 0]], [cylinder(.012, .02, .5, 10), [0, 3.5, 0]]]), M.satin('#18867D')));
    for (let i = 0; i < 4; i++) g.add(mesh(new T.PlaneGeometry(.40, .40), new T.MeshStandardMaterial({map: dial, roughness: .5, emissive: '#FFFFFF', emissiveMap: dial, emissiveIntensity: .25}), {at: [Math.sin(i * Math.PI / 2) * .233, 2.62, Math.cos(i * Math.PI / 2) * .233], turn: [0, i * Math.PI / 2, 0], cast: false}));
    g.add(mesh(new T.TorusGeometry(.085, .02, 10, 30, Math.PI * 1.5), M.gold(), {at: [0, 3.83, 0], turn: [0, 0, Math.PI * .75 + Math.PI]})); return g;
  }
  function ithra() {
    const g = new T.Group(), pebble = (x, y, z, a, b, c, tilt) => { const m = mesh(sphere(1, 40), steel, {at: [x, y, z], turn: [0, 0, tilt]}); m.scale.set(a, b, c); return m; };
    g.add(pebble(0, 1.12, 0, .40, 1.25, .33, -.10), pebble(.52, .42, .16, .46, .46, .36, .5), pebble(-.5, .36, .12, .40, .38, .34, -.35), pebble(.12, .30, .48, .36, .32, .28, .1)); return g;
  }

  const label = name => {
    const w = name.length * .165 + .62, h = .46, g = new T.Group();
    const art = Kit.drawn(Math.round(w * 300), Math.round(h * 300), (x, a, b) => { x.fillStyle = '#132B47'; x.fillRect(0, 0, a, b); Kit.text(x, name, a / 2, b / 2 + 7, {size: 82, weight: 700, color: '#FFFFFF', align: 'center'}); });
    g.add(mesh(solid([rect(w, h, h / 2, 12)], .10, .025), M.gold()), mesh(Kit.panel(w - .05, h - .05, h / 2 - .025, 12), new T.MeshStandardMaterial({map: art, roughness: .5}), {at: [0, 0, .054], cast: false})); return g;
  };
  const places = [
    {city: 'riyadh', parts: [[kingdomCentre(), -.36, .10, .98, .25], [faisaliah(), .66, -.42, .92, .4]], tag: [.05, 1.0]},
    {city: 'jeddah', parts: [[jeddahTower(), .04, -.35, .86, .4]], tag: [-.35, .85]},
    {city: 'makkah', parts: [[clockTower(), .25, .05, .80, .55]], tag: [.35, 1.05]},
    {city: 'dammam', parts: [[ithra(), -.1, -.1, .95, .35]], tag: [.05, .95]}
  ].map(p => {
    const g = new T.Group(), [x, z] = map.cities[p.city]; g.position.set(x, map.PLAZA, z);
    p.parts.forEach(([m, dx, dz, k, r]) => { m.position.set(dx, 0, dz); m.scale.setScalar(k); m.rotation.y = r - .75; m.userData.k = k; g.add(m); });
    const t = label(DeckContent.cities[p.city]); t.position.set(p.tag[0], .5, p.tag[1]); g.add(t); group.add(g); return {...p, g, label: t};
  });

  function update({clock, camera}) {
    uLit.value = s.lit;
    places.forEach((p, i) => {
      const k = Kit.stagger(s.rise, i, 4, .55);
      p.parts.forEach(([m], j) => { const e = outBack(clamp(k * 1.25 - j * .25), 1.1) * (1 - s.sink); m.visible = e > .002; m.scale.set(m.userData.k, Math.max(.001, e) * m.userData.k, m.userData.k); });
      const l = outBack(Kit.stagger(s.labels, i, 4, .6), 1.6) * (1 - s.sink); p.label.visible = l > .002; p.label.scale.setScalar(Math.max(.001, l) * 1.08);
      p.label.rotation.set(-.42, Math.atan2(camera.x - group.position.x - p.g.position.x, camera.z - group.position.z - p.g.position.z), 0, 'YXZ'); p.label.position.y = .5 + Math.sin(clock * 1.1 + i) * .03;
    });
  }
  return {group, state: s, update};
});
