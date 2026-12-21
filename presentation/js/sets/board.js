/* Competitive edge: the map's own tiles fly up to form a wall, and the comparison table turns over on it row by row.
   The Muttaka column stands in front; three revenue blocks below collect coins in turn. */
Deck.set('board', function () {
  'use strict';
  const T = THREE, {C, M, mesh, box, solid, rect, clamp, lerp, smooth, outBack, outCubic, inOut} = Kit, K = DeckContent.market;
  const group = new T.Group(), table = new T.Group(), s = {title: 0, rows: 0, hero: 0, revenue: 0, spin: 0}; group.add(table);
  const W = 8.9, COL = [2.15, 2.95, 3.62], GAP = .09, ROW = .98, Q = 190;
  const X = [W / 2 - COL[0] / 2, W / 2 - COL[0] - GAP - COL[1] / 2, W / 2 - COL[0] - COL[1] - GAP * 2 - COL[2] / 2];
  function slab(w, h, d, color, draw, o = {}) {
    const g = new T.Group(), r = o.r ?? .16, art = Kit.drawn(Math.round((w - .04) * Q), Math.round((h - .04) * Q), (x, a, b) => { x.fillStyle = color; x.fillRect(0, 0, a, b); draw(x, a, b); });
    g.add(mesh(solid([rect(w, h, r, 8)], d, .03), M.satin(o.edge || color, {roughness: .5})), mesh(Kit.panel(w - .04, h - .04, Math.max(.02, r - .02), 8), new T.MeshStandardMaterial({map: art, roughness: .55}), {at: [0, 0, d / 2 + .0012], cast: false})); return g;
  }
  const title = slab(W, 1.0, .22, '#132B47', (x, w, h) => {
    Kit.text(x, K.title, w - 54, h / 2 + 8, {size: 60, weight: 700, color: '#FFFFFF'});
    Kit.pill(x, 44, h / 2 - 34, 404, 68, 34, 'rgba(62,180,167,.20)', '#3EB4A7', 3); Kit.text(x, K.badge, 246, h / 2 + 3, {size: 37, weight: 600, color: '#BDEBE5', align: 'center', latin: true});
  }, {r: .24});
  title.position.y = 3.62; table.add(title);
  const heads = K.head.map((t, i) => slab(COL[i], .66, .16, i === 2 ? '#18867D' : '#DCE6ED', (x, w, h) => Kit.text(x, t, w - 34, h / 2 + 6, {size: 44, weight: 700, color: i === 2 ? '#FFFFFF' : '#4E677E'})));
  heads.forEach((h, i) => { h.position.set(X[i], 2.70, 0); table.add(h); });
  const rows = K.rows.map((cells, r) => {
    const g = new T.Group(); g.position.y = 1.80 - r * (ROW + GAP); table.add(g);
    g.cells = cells.map((t, i) => {
      const c = slab(COL[i], ROW, i === 2 ? .26 : .16, i === 2 ? '#E4F4F2' : '#FFFFFF', (x, w, h) => {
        const size = i === 0 ? 47 : 44, limit = w - (i === 2 ? 96 : 60); x.font = `700 ${size}px Tajawal`; const wide = x.measureText(t).width > limit;
        Kit.text(x, t, w - 34, h / 2 + 6, {size, weight: i === 1 ? 500 : 700, color: ['#132B47', '#4E677E', '#0D6D69'][i], width: wide ? limit : 0, lead: 56});
        if (i === 2) { x.fillStyle = '#18867D'; x.beginPath(); x.arc(52, h / 2, 25, 0, 7); x.fill(); x.strokeStyle = '#FFFFFF'; x.lineWidth = 7; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(41, h / 2 + 1); x.lineTo(49, h / 2 + 10); x.lineTo(64, h / 2 - 9); x.stroke(); }
      }, {edge: i === 2 ? '#18867D' : '#E4ECF1'});
      c.position.x = X[i]; g.add(c); return c;
    });
    return g;
  });
  const BW = (W - .3) / 3, boxes = K.revenue.map(([a, b], i) => {
    const g = slab(BW, 1.42, .5, '#FFFFFF', (x, w, h) => { Kit.text(x, a, w - 34, h * .34, {size: /[A-Z]/.test(a) ? 56 : 59, weight: 800, color: '#18867D', latin: /[A-Z]/.test(a)}); Kit.text(x, b, w - 34, h * .72, {size: 38, weight: 500, color: '#18456E'}); x.fillStyle = ['#18867D', '#F2B03F', '#18456E'][i]; x.fillRect(0, h - 12, w, 12); }, {r: .22, edge: '#E4ECF1'});
    g.position.set(W / 2 - BW / 2 - i * (BW + .15), -3.62, .12); table.add(g);
    g.coins = Array.from({length: 4}, (_, k) => { const c = Kit.coin(.22, .075); g.add(c); return c; }); return g;
  });

  function update({clock}) {
    const loop = Deck.since(7);
    const t = outBack(s.title, .9); title.visible = s.title > .001; title.position.z = lerp(6, 0, t); title.rotation.x = (1 - t) * -1.2;
    heads.forEach((h, i) => { const k = outBack(clamp(s.title * 1.5 - .3 - i * .12), 1); h.visible = k > .001; h.scale.setScalar(Math.max(.001, k)); h.position.z = i === 2 ? .16 * s.hero : 0; });
    const active = loop > 1.2 ? Math.floor((loop - 1.2) / 1.7) % 4 : -1, part = ((loop - 1.2) / 1.7) % 1;
    rows.forEach((g, r) => {
      const k = Kit.stagger(s.rows, r, 4, .55), e = outBack(k, 1.1); g.visible = k > .001; g.rotation.x = (1 - e) * -Math.PI * .62; g.position.z = (1 - outCubic(k)) * 2.2;
      const h = outBack(Kit.stagger(s.hero, r, 4, .6), 1.5), lift = r === active ? Math.sin(clamp(part) * Math.PI) : 0;
      g.cells[2].position.z = lerp(0, .20, h) + lift * .42; g.cells[2].scale.setScalar(1 + lift * .035); g.cells[1].position.z = -lift * .06;
    });
    boxes.forEach((g, i) => {
      const k = Kit.stagger(s.revenue, i, 3, .5), e = outBack(k, 1.3); g.visible = k > .001; g.position.y = lerp(-8.5, -3.62, e); g.rotation.x = (1 - e) * .9;
      const cycle = loop > .4 ? (loop - .4) % 7.2 : 0;
      g.coins.forEach((c, n) => { const at = i * .75 + n * .34, f = clamp((cycle - at) / .5), gone = smooth(6.4, 6.9, cycle); c.visible = cycle > at && gone < 1; c.position.set(-BW / 2 + .42 + Math.sin(n * 2.4) * .02, lerp(3.2, .755 + n * .082, outBack(f, .6)), .02); c.rotation.y = n + (1 - f) * 6; c.scale.setScalar(Math.max(.001, smooth(0, .25, f) * (1 - gone))); });
    });
    table.rotation.y = s.spin * Math.PI / 2; table.scale.set(lerp(1, .34, inOut(s.spin)), lerp(1, .72, inOut(s.spin)), 1); table.visible = s.spin < .999;
  }
  return {group, state: s, update, W};
});
