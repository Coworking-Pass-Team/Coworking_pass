/* One ecosystem for both sides: space partners (B2B), Muttaka in the middle and customers (B2C) stand on the pass, now lying
   flat as a platform. Seats travel to the customers, payments travel back, and both ends ring at the same moment. */
Deck.set('network', function () {
  'use strict';
  const T = THREE, {C, M, mesh, solid, rect, lathe, clamp, lerp, smooth, outBack, outCubic} = Kit;
  // G: scale of this group in the world, K: scale of the pass card it stands on (both set by the score)
  const G = .62, K = 1.17, PW = 5.4 * K / G, PH = 3.4 * K / G;
  const group = new T.Group(), s = {plate: 0, nodes: 0, flow: 0, labels: 0, leave: 0};
  const X = 3.45, Z = -.3, foot = () => mesh(lathe([[0, 0], [1.16, 0], [1.22, .04], [1.22, .15], [1.17, .2], [0, .2]], 56), M.white());

  /* ---------- Platform face: printed over the pass as it lands ---------- */
  const art = Kit.drawn(2048, Math.round(2048 * PH / PW), (x, w, h) => {
    const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#132B47'); g.addColorStop(.55, '#18456E'); g.addColorStop(1, '#0D6D69'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    const u = v => (v / PW + .5) * w, v = z => (z / PH + .5) * h, R = 1.22 / PW * w;
    x.strokeStyle = 'rgba(166,222,215,.10)'; x.lineWidth = 2;
    for (let r = 0; r < 40; r++) for (let c = 0; c < 70; c++) { const cx = c * 34 + (r % 2) * 17, cy = r * 29.5; x.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + Math.PI / 6; x.lineTo(cx + Math.cos(a) * 15, cy + Math.sin(a) * 15); } x.closePath(); x.stroke(); }
    // Routes between the three stations
    x.setLineDash([22, 18]); x.lineCap = 'round'; x.lineWidth = 7; x.strokeStyle = 'rgba(242,176,63,.75)';
    x.beginPath(); x.moveTo(u(-X), v(Z + 1.55)); x.bezierCurveTo(u(-X * .5), v(Z + 2.35), u(X * .5), v(Z + 2.35), u(X), v(Z + 1.55)); x.stroke(); x.setLineDash([]);
    for (const k of [-1, 0, 1]) {
      const glow = x.createRadialGradient(u(k * X), v(Z), R * .9, u(k * X), v(Z), R * 1.7); glow.addColorStop(0, k ? 'rgba(62,180,167,.45)' : 'rgba(242,176,63,.55)'); glow.addColorStop(1, 'rgba(62,180,167,0)');
      x.fillStyle = glow; x.beginPath(); x.arc(u(k * X), v(Z), R * 1.7, 0, 7); x.fill();
      x.strokeStyle = k ? '#3EB4A7' : '#F2B03F'; x.lineWidth = 6; x.beginPath(); x.arc(u(k * X), v(Z), R * 1.14, 0, 7); x.stroke();
    }
  });
  const face = new T.MeshPhysicalMaterial({map: art, roughness: .34, clearcoat: 1, clearcoatRoughness: .08, transparent: true, opacity: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2});
  const plate = mesh(Kit.panel(PW - .1, PH - .1, .32 * K / G, 14), face, {turn: [-Math.PI / 2, 0, 0], at: [0, .004, 0], cast: false});
  group.add(plate);

  /* ---------- Stations: partners on the right, customers on the left, the way Arabic is read ---------- */
  const rings = [], stations = [X, 0, -X].map(x => {
    const g = new T.Group(), ring = mesh(new T.RingGeometry(1.27, 1.36, 72), M.light('#F2B03F', 1.2), {turn: [-Math.PI / 2, 0, 0], at: [0, .025, 0], cast: false, receive: false});
    ring.material.transparent = true; g.position.set(x, 0, Z); g.add(foot(), ring); rings.push(ring); group.add(g); return g;
  });
  const tower = Deck.sets.lock.building(), annex = Deck.sets.lock.building();
  tower.scale.setScalar(.62); tower.position.set(-.30, .2, -.10); tower.rotation.y = -.30; annex.scale.set(.48, .36, .48); annex.position.set(.55, .2, .35); annex.rotation.y = -.30;
  stations[0].add(tower, annex);
  const emblem = Deck.sets.house.emblem(); emblem.scale.setScalar(.6); emblem.position.y = .2; stations[1].add(emblem);
  const people = [['#18867D', .42, .18, 2.05], ['#F2B03F', -.18, .55, 1.7], ['#18456E', -.44, -.22, 2.35]].map(([c, x, z, k]) => { const p = Kit.person(c); p.position.set(x, .2, z); p.scale.setScalar(k); stations[2].add(p); return p; });

  // Floating name plates from the slide wording
  const labels = DeckContent.network.map((name, i) => {
    const latin = !/[؀-ۿ]/.test(name), w = .5 + name.length * (latin ? .26 : .2), h = .62, g = new T.Group();
    const tex = Kit.drawn(Math.round(w * 260), Math.round(h * 260), (x, a, b) => { x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, a, b); Kit.text(x, name, a / 2, b / 2 + 4, {size: 92, weight: 700, color: i === 1 ? '#0D6D69' : '#132B47', align: 'center', latin}); });
    g.add(mesh(solid([rect(w, h, h / 2, 12)], .12, .03), i === 1 ? M.gold() : M.satin('#DDE6EC')), mesh(Kit.panel(w - .07, h - .07, h / 2 - .035, 12), new T.MeshStandardMaterial({map: tex, roughness: .5}), {at: [0, 0, .064], cast: false}));
    g.position.set([X, 0, -X][i], 0, Z + 1.75); group.add(g); return g;
  });

  /* ---------- Flows ---------- */
  const coins = Array.from({length: 6}, () => { const c = Kit.coin(.26, .075); group.add(c); return c; });
  const seats = Array.from({length: 4}, (_, i) => { const c = Kit.chair(i % 2 ? '#18867D' : '#1B4670', '#12304F'); group.add(c); return c; });
  const pay = new T.CatmullRomCurve3([[-X, .55, Z + 1.0], [-X * .55, .5, Z + 1.95], [0, .5, Z + 1.55], [X * .55, .5, Z + 1.95], [X, .55, Z + 1.0]].map(p => new T.Vector3(...p)));
  const book = new T.CatmullRomCurve3([[X, 2.35, Z + .2], [X * .5, 3.15, Z + .55], [0, 3.0, Z + .9], [-X * .5, 3.15, Z + .55], [-X, 1.75, Z + .2]].map(p => new T.Vector3(...p)));
  const at = new T.Vector3(), CYCLE = 5.2;

  function update({clock, camera}) {
    face.opacity = s.plate; plate.visible = s.plate > .002;
    stations.forEach((g, i) => { const k = Kit.stagger(s.nodes, [2, 1, 0][i], 3, .6), e = outBack(k, 1.3) * (1 - outCubic(s.leave)); g.visible = e > .002; g.scale.setScalar(Math.max(.001, e)); g.rotation.y = (1 - outCubic(k)) * 3.2; });
    emblem.rotation.y = Math.sin(clock * .5) * .28; emblem.lamp.rotation.z = Math.sin(clock * 1.3) * .05;
    people.forEach((p, i) => { p.position.y = .2 + Math.pow(Math.abs(Math.sin(clock * 1.7 + i * 1.1)), 6) * .16; p.rotation.y = Math.sin(clock * .6 + i) * .5; });
    const yaw = Math.atan2(camera.x - group.position.x, camera.z - group.position.z);
    labels.forEach((g, i) => { const k = outBack(Kit.stagger(s.labels, [2, 1, 0][i], 3, .5), 1.6) * (1 - s.leave); g.visible = k > .002; g.scale.setScalar(Math.max(.001, k)); g.position.y = .55 + Math.sin(clock * 1.2 + i) * .04; g.rotation.set(-.35, yaw, 0, 'YXZ'); });
    const on = clamp(s.flow) * (1 - s.leave);
    coins.forEach((c, i) => {
      const t = (clock / CYCLE + i / coins.length) % 1, k = on * smooth(0, .07, t) * smooth(1, .93, t); pay.getPoint(t, at);
      c.visible = k > .01; c.position.copy(at); c.position.y += Math.abs(Math.sin(t * Math.PI * 4)) * .5; c.rotation.set(Math.PI / 2, 0, clock * 2.4 + i); c.scale.setScalar(Math.max(.001, k));
    });
    seats.forEach((c, i) => {
      const t = (clock / (CYCLE * 1.15) + i / seats.length + .12) % 1, k = on * smooth(0, .08, t) * smooth(1, .92, t); book.getPoint(t, at);
      c.visible = k > .01; c.position.copy(at); c.position.y -= .3; c.rotation.set(Math.sin(t * 6.28) * .22, clock * .9 + i * 1.7, Math.cos(t * 6.28) * .16); c.scale.setScalar(Math.max(.001, k * .62));
    });
    // Both ends ring at the same instant: one shared, synchronized record
    const p = (clock / (CYCLE / coins.length)) % 1;
    rings.forEach((r, i) => { r.scale.setScalar(1 + p * .3); r.material.opacity = on * (1 - p) * .9; r.material.color.set(i === 1 ? '#F2B03F' : '#3EB4A7').multiplyScalar(1.2); r.visible = on > .01; });
    const lamp = Stage.lamps[0]; lamp.position.set(0, 1.16, Z + .38).multiplyScalar(G).add(group.position); lamp.color.set('#FFC56E'); lamp.intensity = 1.2 * smooth(.3, .7, s.nodes) * (1 - s.leave);
  }
  return {group, state: s, update, G, K};
});
