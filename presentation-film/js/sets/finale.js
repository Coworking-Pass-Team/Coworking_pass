/* Finale: the name مُتَّكَأ rises out of a white plinth, its gold marks drop into place one by one and the lamp of the emblem
   swings in above it, the same warm light the show opened with. */
Deck.set('finale', function () {
  'use strict';
  const T = THREE, {C, M, mesh, solid, lathe, clamp, lerp, smooth, outBack, outCubic} = Kit;
  const SCALE = 2.35, group = new T.Group(), s = {base: 0, word: 0, marks: 0, lamp: 0, light: 0};
  const plinth = mesh(lathe([[0, -.5], [4.3, -.5], [4.4, -.44], [4.4, -.07], [4.36, -.01], [4.28, 0], [0, 0]], 96), M.white());
  const floor = Kit.floor(30); floor.position.y = -.5;
  const above = new T.Plane(new T.Vector3(0, 1, 0), 0);
  const letters = new T.Group(); letters.scale.setScalar(SCALE);
  const navy = new T.MeshPhysicalMaterial({color: '#12304F', roughness: .36, metalness: .05, clearcoat: .85, clearcoatRoughness: .18, clippingPlanes: [above], clipShadows: true});
  const word = mesh(Kit.merge(DeckShapes.emblemBase.map(r => [Kit.solid(r, .42, .035, {segments: 4})])), navy);
  letters.add(word);
  const marks = DeckShapes.emblemMarks.map(r => { const m = mesh(Kit.solid(r, .3, .03, {segments: 4}), M.metal('#FFB843', .3, {metalness: .8})); letters.add(m); return m; });
  const lamp = Kit.pendant(1.9, C.goldDark);
  group.add(plinth, floor, letters, lamp);

  // Random points inside the letters (with their holes), for the cubes that pour into the name
  const shapes = DeckShapes.emblemBase, inside = (ring, x, y) => { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [a, b] = ring[i], [d, e] = ring[j]; if ((b > y) !== (e > y) && x < (d - a) * (y - b) / (e - b) + a) c = !c; } return c; };
  const rnd = Kit.random(11);
  function sample(out, t) {
    for (let n = 0; n < 400; n++) { const x = -1.23 + rnd() * 2.47, y = rnd() * 1.16; if (shapes.some(([outer, ...holes]) => inside(outer, x, y) && !holes.some(h => inside(h, x, y)))) return out.set(x, y, (rnd() - .5) * .3); }
    return out.set(0, .5, 0);
  }
  function update({clock}) {
    above.constant = -group.position.y;
    const b = outBack(s.base, .9); plinth.visible = s.base > .002; plinth.position.y = lerp(-2.6, 0, b); plinth.scale.set(lerp(.7, 1, outCubic(s.base)), 1, lerp(.7, 1, outCubic(s.base)));
    floor.visible = s.base > .5;
    word.position.y = lerp(-1.4, 0, outCubic(s.word)); word.visible = s.word > .001;
    marks.forEach((m, i) => { const k = Kit.stagger(s.marks, i, marks.length, .45); m.visible = k > .001; m.position.y = lerp(2.4, 0, outBack(k, 1.9)); m.rotation.y = (1 - outCubic(k)) * 5; });
    const drop = outBack(s.lamp, 1.1), swing = Math.sin(s.lamp * 13) * (1 - s.lamp) * .7 + Math.sin(clock * 1.1) * .04;
    lamp.visible = s.lamp > .001; lamp.position.set(.9, lerp(10, 6.6, drop), .5); lamp.rotation.z = swing;
    const flicker = s.light < 1 ? s.light * (Math.sin(s.light * 41) > -.35 ? 1 : .12) : 1;
    lamp.bulb.material.color.set('#FFD58A').multiplyScalar(.5 + 4.4 * flicker);
    const L = Stage.lamps[0]; L.position.set(.9 + Math.sin(swing) * 1.9, 6.6 - 1.9 - .5, .6).add(group.position); L.color.set('#FFC56E'); L.intensity = 3.2 * flicker;
  }
  return {group, state: s, update, letters, sample, SCALE};
});
