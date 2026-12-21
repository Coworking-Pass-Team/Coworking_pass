/* The solution: one golden key and one Universal Pass card. The key opens the lock on the map; the card grows out of the freed
   office, becomes the hero of the slide and then lies down to turn into the platform of the next one. */
Deck.set('pass', function () {
  'use strict';
  const T = THREE, {C, M, mesh, box, solid, rounded, rect, merge, clamp, lerp, smooth, outBack, outCubic, inOut} = Kit;
  const group = new T.Group();
  const s = {key: 0, card: 0, flat: 0, away: 0, drop: 0};

  /* ---------- Key: the bow carries the outline of the Muttaka house ---------- */
  const key = new T.Group(), circle = (r, n = 56) => Array.from({length: n}, (_, i) => [Math.cos(i / n * Math.PI * 2) * r, Math.sin(i / n * Math.PI * 2) * r]);
  const door = rounded([[-.40, -.36, .07], [-.40, .20, .08], [.02, .04, .02], [.40, .26, .08], [.40, -.36, .07]], 8).reverse();
  const gold = M.metal('#FFB63E', .32, {metalness: .84});
  key.add(mesh(solid([circle(.74), door], .26, .06, {segments: 5}), gold),
    mesh(merge([[Kit.lathe([[0, -3.02], [.10, -3.02], [.13, -2.97], [.13, -1.02], [.19, -.98], [.19, -.88], [.14, -.84], [.14, -.74], [.21, -.70], [.21, -.60], [.0, -.60]], 32)], [box(.46, .17, .13, .03), [.27, -2.78, 0]], [box(.34, .17, .13, .03), [.21, -2.47, 0]], [box(.46, .17, .13, .03), [.27, -2.16, 0]]]), gold));

  /* ---------- Universal Pass card ---------- */
  const CW = 5.4, CH = 3.4, art = Kit.drawn(1728, 1088, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#132B47'); g.addColorStop(.52, '#18456E'); g.addColorStop(1, '#0D6D69'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    // Kingdom outline set in fine hexagons, the same grid as the map
    const pts = DeckShapes.kingdom, inside = (a, b) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [p, q] = pts[i], [r, t] = pts[j]; if ((q > b) !== (t > b) && a < (r - p) * (b - q) / (t - q) + p) c = !c; } return c; };
    for (let r = 0; r < 60; r++) for (let c = 0; c < 70; c++) {
      const lon = 34.2 + c * .335 + (r % 2) * .167, lat = 32.4 - r * .275; if (!inside(lon, lat)) continue;
      const px = 620 + (lon - 34.2) * 48, py = 60 + (32.4 - lat) * 55; x.fillStyle = `rgba(160,222,214,${.07 + .15 * Math.abs(Math.sin(c * 12.9 + r * 78.2))})`; x.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + Math.PI / 6; x.lineTo(px + Math.cos(a) * 7.6, py + Math.sin(a) * 7.6); } x.fill();
    }
    Kit.pill(x, w - 470, 74, 396, 150, 34, '#FFFFFF'); const logo = Kit.images.lockup, lh = 104, lw = logo.width * lh / logo.height; x.drawImage(logo, w - 272 - lw / 2, 97, lw, lh);
    // Chip and contactless mark
    const chip = x.createLinearGradient(96, 380, 286, 520); chip.addColorStop(0, '#FFDC94'); chip.addColorStop(1, '#E39A22'); Kit.pill(x, 104, 392, 190, 146, 26, chip); x.strokeStyle = 'rgba(140,84,8,.55)'; x.lineWidth = 4;
    x.beginPath(); x.moveTo(104, 440); x.lineTo(172, 440); x.lineTo(172, 490); x.lineTo(104, 490); x.moveTo(294, 440); x.lineTo(226, 440); x.lineTo(226, 490); x.lineTo(294, 490); x.moveTo(199, 392); x.lineTo(199, 440); x.moveTo(199, 490); x.lineTo(199, 538); x.stroke();
    x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 9; x.lineCap = 'round'; for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(330, 465, 30 + i * 26, -.72, .72); x.stroke(); }
    const name = DeckContent.passName || 'Universal Pass'; Kit.text(x, name, 100, 838, {size: 158, weight: 700, color: '#FFFFFF', align: 'left', latin: !/[\u0600-\u06FF]/.test(name)});
    const line = x.createLinearGradient(104, 0, 900, 0); line.addColorStop(0, '#F2B03F'); line.addColorStop(1, 'rgba(242,176,63,0)'); x.fillStyle = line; x.fillRect(104, 946, 900, 10);
  });
  const card = new T.Group(), faceMaterial = new T.MeshPhysicalMaterial({map: art, roughness: .36, metalness: .12, clearcoat: 1, clearcoatRoughness: .07});
  const rear = Kit.drawn(512, 322, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#0D6D69'); g.addColorStop(1, '#132B47'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#0B1B2E'; x.fillRect(0, 40, w, 58); });
  card.add(mesh(solid([rect(CW, CH, .32, 12)], .10, .03, {segments: 4}), M.metal('#F0AE41', .26, {metalness: .85})), mesh(Kit.panel(CW - .08, CH - .08, .28, 12), faceMaterial, {at: [0, 0, .054], cast: false}), mesh(Kit.panel(CW - .08, CH - .08, .28, 12), new T.MeshStandardMaterial({map: rear, roughness: .4}), {at: [0, 0, -.054], turn: [0, Math.PI, 0], cast: false}));
  group.add(key, card);

  /* ---------- Poses: filled in by the score from the resting camera ---------- */
  const poses = {key: [], card: [], platform: null, slot: null};
  const pose = (p, q, k) => ({p: new T.Vector3(...p), q: q.clone(), k});
  const q = new T.Quaternion(), wobble = new T.Quaternion(), e = new T.Euler();
  function along(target, list, value) {
    const i = Math.min(list.length - 2, Math.floor(value)), t = inOut(value - i), a = list[i], b = list[i + 1];
    target.position.lerpVectors(a.p, b.p, t); target.quaternion.slerpQuaternions(a.q, b.q, t); target.scale.setScalar(Math.exp(lerp(Math.log(a.k), Math.log(b.k), t)));
    return i + t;
  }
  function update({clock}) {
    if (!poses.card.length) return;
    key.visible = s.key > .001 && s.away < .999; card.visible = s.card > .001;
    along(key, poses.key, s.key); const hero = clamp(s.key - 3);
    key.position.y += Math.sin(clock * 1.25) * .07 * hero; key.quaternion.multiply(wobble.setFromEuler(e.set(0, Math.sin(clock * .7) * .38 * hero, Math.sin(clock * .9) * .05 * hero)));
    key.scale.multiplyScalar(1 - s.away); key.position.y += s.away * 3;
    along(card, poses.card, s.card * (poses.card.length - 1));
    const idle = clamp((s.card - .9) * 10) * (1 - s.flat);
    card.position.y += Math.sin(clock * .95 + 1) * .06 * idle; card.quaternion.multiply(wobble.setFromEuler(e.set(Math.sin(clock * .6) * .05 * idle, Math.sin(clock * .5) * .16 * idle, 0)));
    if (s.flat > 0) { const f = inOut(s.flat), P = poses.platform; card.position.lerp(P.p, f); card.position.y += Math.sin(f * Math.PI) * .8; card.quaternion.slerp(P.q, f); card.scale.setScalar(lerp(card.scale.x, P.k, f)); }
    // Drop: the pass slides into its place on the map like a card into a reader
    if (s.drop > 0) { const d = inOut(s.drop), P = poses.slot; card.position.lerp(P.p, d); card.position.y += Math.sin(d * Math.PI) * 1.2; card.quaternion.slerp(P.q, d); card.scale.setScalar(Math.max(.001, lerp(card.scale.x, P.k, d))); card.visible = s.drop < .999; }
  }
  return {group, state: s, update, poses, pose, CW, CH, card};
});
