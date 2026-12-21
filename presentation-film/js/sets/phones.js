/* Four mobile screens in an arc. Each phone steps forward in turn, in time with its step in the text column. */
Deck.set('phones', function () {
  'use strict';
  const T = THREE, {M, clamp, lerp, smooth, outBack, inOut} = Kit;
  const STEP = 3.6, group = new T.Group(), s = {fan: 0, out: 0, dissolve: 0};
  const P = Deck.sets.phone, names = ['mobileHome', 'mobileSpaces', 'mobilePricing', 'mobileContact'];
  const phones = names.map(n => { const g = P.make(M.picture(Kit.picture(n))); group.add(g); return g; });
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
    });
  }
  return {group, state: s, update, phones, get panel() { return panel; }, set panel(p) { panel = p; }};
});
