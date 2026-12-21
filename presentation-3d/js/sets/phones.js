/* Four mobile screens in an arc. Each phone steps forward in turn, in time with its card in the text column. */
Deck.set('phones', function () {
  'use strict';
  const T = THREE, {C, M, mesh, solid, rect, clamp, lerp, smooth, outBack, outCubic, inOut} = Kit;
  const STEP = 3.6, group = new T.Group(), s = {fan: 0, out: 0, dissolve: 0};
  const P = Deck.sets.phone, names = ['mobileHome', 'mobileSpaces', 'mobilePricing', 'mobileContact'];
  const phones = names.map(n => { const g = P.make(M.picture(Kit.picture(n))); group.add(g); return g; });
  const labels = DeckContent.screens.map((name, i) => {
    const w = 2.15, h = .56, g = new T.Group();
    const tex = Kit.drawn(Math.round(w * 280), Math.round(h * 280), (x, a, b) => { x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, a, b); Kit.text(x, name, a - 46, b / 2 + 5, {size: 66, weight: 700, color: '#132B47'}); Kit.text(x, '0' + (i + 1), 44, b / 2 + 5, {size: 56, weight: 800, color: '#18867D', align: 'left', latin: true}); });
    g.add(mesh(solid([rect(w, h, h / 2, 12)], .1, .025), M.satin('#DDE6EC')), mesh(Kit.panel(w - .06, h - .06, h / 2 - .03, 12), new T.MeshStandardMaterial({map: tex, roughness: .5}), {at: [0, 0, .054], cast: false}));
    group.add(g); return g;
  });
  let panel = null;
  const slot = i => (i - 1.5) * 2.6;   // right to left reading order: home on the right
  function update({clock}) {
    const since = Deck.since(11), k = since > 0 ? Math.floor(since / STEP) % 4 : -1, u = since > 0 ? (since % STEP) / STEP : 0;
    if (panel && s.fan > .9 && s.out < .01 && k >= 0) Copy.sync(panel, k, u);
    const f = inOut(s.fan);
    phones.forEach((g, i) => {
      const x = -slot(i), lift = i === k ? Math.sin(clamp(u / .18) * Math.PI / 2) * (1 - smooth(.85, 1, u)) : 0, wake = outBack(clamp(s.fan * 1.6 - i * .2), 1.2);
      g.visible = wake > .002 && s.dissolve < .999;
      g.position.set(lerp(0, x, f), lerp(0, -.25 - Math.abs(x) * .06, f) + lift * .3 + Math.sin(clock * .8 + i) * .05, lerp(i * -.02, -Math.abs(x) * .45, f) + lift * 1.4);
      g.rotation.set(.03, lerp(0, x * .11, f) + Math.sin(clock * .4 + i) * .03, 0);
      g.scale.setScalar(Math.max(.001, .66 * wake * (1 + lift * .1) * (1 - s.out) * (1 - smooth(.25, 1, s.dissolve))));
      const l = labels[i], show = outBack(clamp(s.fan * 1.8 - .8 - i * .12), 1.6) * (1 - s.out) * (1 - s.dissolve);
      l.visible = show > .002; l.scale.setScalar(Math.max(.001, show * (1 + lift * .08))); l.position.set(x, -3.15 + lift * .15, -Math.abs(x) * .45 + 1.0 + lift * 1.2); l.rotation.set(-.12, x * .09, 0);
    });
  }
  return {group, state: s, update, phones, get panel() { return panel; }, set panel(p) { panel = p; }};
});
