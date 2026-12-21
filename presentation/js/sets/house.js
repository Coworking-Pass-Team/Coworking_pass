/* Opening: the Muttaka emblem as a real building on a white podium. Seen from the front it is exactly the logo;
   inside there is a desk, a chair and a lamp, and the first click flies the camera through its door. */
Deck.set('house', function () {
  'use strict';
  const T = THREE, {C, M, mesh, box, solid, rounded, lathe, merge, clamp, lerp, outBack, outCubic, smooth} = Kit;
  const group = new T.Group();
  // Logo pixels (1254 px artwork) to units: 100 px = 1, origin at the foot of the mark
  const px = (x, y, r = 0) => [(x - 622.5) / 100, (540 - y) / 100, r / 100];
  const outline = points => [rounded(points.map(p => px(...p)), 12)];
  const s = {base: 0, wall: 0, canopy: 0, arch: 0, floor: 0, lamp: 0, light: 0, desk: 0, chair: 0, word: 0, part: 0};

  /* ---------- Podium ---------- */
  const podium = new T.Group();
  const plinth = mesh(lathe([[0, -.42], [5.5, -.42], [5.6, -.36], [5.6, -.08], [5.57, -.02], [5.5, 0], [0, 0]], 96), M.white(), {at: [0, -2.1, 0]});
  const block = mesh(box(5.9, 2.12, 2.9, .16, 5), M.white(), {at: [0, -1.06, 0]});
  const ground = Kit.floor(60); ground.position.y = -2.52;
  podium.add(plinth, block); group.add(ground);

  /* ---------- Emblem ---------- */
  const above = new T.Plane(new T.Vector3(0, 1, 0), 0);
  const clipped = o => ({...o, clippingPlanes: [above], clipShadows: true});
  const navy = new T.MeshPhysicalMaterial(clipped({color: '#12304F', roughness: .38, metalness: .05, clearcoat: .8, clearcoatRoughness: .2}));
  const wall = mesh(solid(outline([[380, 153, 50], [685, 263, 2], [495, 340, 15], [495, 507, 2], [380, 552.7, 33]]), 2.15, .05, {segments: 4}), navy, {at: [0, 0, .08]});
  const canopy = mesh(solid(outline([[500, 236.5], [865, 57.8, 51], [865, 540, 35], [826, 540], [826, 205.8, 42], [685, 263], [500, 338]]), 2, .045, {segments: 4}), M.lacquer('#14857B', {roughness: .34}), {at: [0, 0, 0]});
  const arch = mesh(solid(outline([[505, 336], [826, 205.8, 42], [826, 540], [749, 540], [749, 313.4, 20], [610, 356.7, 8]]), 1.3, .035, {segments: 4}), M.metal('#FFB43C', .34, {metalness: .72}), {at: [0, 0, -.3]});
  const floor = mesh(solid(outline([[412, 541], [495, 507], [571, 502], [749, 502], [749, 541]]), 1.2, .02), M.satin('#FBE7BC', {roughness: .5}), {at: [0, 0, -.32]});
  const post = mesh(box(.11, 1.55, .11, .03), M.satin('#F9DDA4'), {at: [-.57, 1.145, -.84]});
  const desk = new T.Group();
  desk.add(mesh(merge([[box(1.61, .075, .92, .03), [.46, .847, 0]], [box(.085, .64, .78, .02), [-.152, .49, 0]]]), M.satin('#1B4670', {roughness: .4})),
    mesh(merge([[box(.36, .022, .25, .01), [.72, .896, .12]], [box(.36, .24, .02, .01), [.72, 1.015, -.02], [-.22, 0, 0]]]), M.metal('#C9D5DF', .3)),
    mesh(box(.33, .205, .008, .004), M.light('#CDEBFF', 1.15), {at: [.72, 1.017, -.005], turn: [-.22, 0, 0], cast: false}),
    mesh(Kit.cylinder(.045, .038, .1, 20), M.satin('#FFFFFF'), {at: [.16, .935, .2]}));
  const chair = Kit.chair('#1B4670', '#12304F');
  chair.scale.setScalar(1.04);
  const lamp = Kit.pendant(.8, C.goldDark);

  /* ---------- Wordmark: rises out of the plinth in a wave that runs right to left, the way Arabic is read ---------- */
  const uWord = {value: 0};
  const wave = `float k = clamp(uWord * 1.75 - (3.5 - position.x) / 7. * .75, 0., 1.) - 1.; transformed.y -= (1. - (1. + k * k * (2.1 * k + 1.1))) * 2.9;`;
  const ink = Kit.patch(new T.MeshPhysicalMaterial(clipped({color: '#12304F', roughness: .4, clearcoat: .7, clearcoatRoughness: .22})), {uWord}, {head: 'uniform float uWord;', begin: wave});
  const step = new T.Plane(new T.Vector3(0, 1, 0), 2.1);
  ink.clippingPlanes = [step];
  const word = mesh(merge(DeckShapes.wordmark.map(rings => [solid(rings, .62, .04, {segments: 4})])), ink, {at: [0, 0, 2.05]});
  word.customDepthMaterial = Kit.depth({uWord}, {head: 'uniform float uWord;', begin: wave});
  word.frustumCulled = false;

  const mark = new T.Group();
  mark.add(wall, canopy, arch, floor, post, desk, chair, lamp);
  group.add(podium, mark, word);

  function update({clock}) {
    const base = outCubic(s.base);
    podium.position.y = lerp(-3.4, 0, outBack(s.base, .9)); podium.scale.set(lerp(.72, 1, base), 1, lerp(.72, 1, base));
    podium.visible = s.base > .001; ground.visible = s.part < .5;
    wall.position.y = lerp(-5.2, 0, outBack(s.wall, .9)); wall.visible = s.wall > .001;
    // The canopy lands from the right, the golden door slides forward out of the depth
    const c = outBack(s.canopy, .8);
    canopy.position.set(lerp(5.5, 0, c), lerp(5.2, 0, c), lerp(1.5, 0, c)); canopy.rotation.z = lerp(-.75, 0, c); canopy.visible = s.canopy > .001;
    arch.position.z = lerp(-9.5, -.3, outBack(s.arch, .7)); arch.visible = s.arch > .001;
    floor.scale.x = Math.max(.001, outCubic(s.floor)); floor.visible = s.floor > .001;
    post.scale.y = Math.max(.001, outBack(s.floor, 1.2)); post.visible = s.floor > .3;
    const d = outBack(s.desk, 1.5);
    desk.scale.setScalar(Math.max(.001, d)); desk.position.set(lerp(.6, 0, d), 0, -.28); desk.visible = s.desk > .001;
    const h = outBack(s.chair, 1.2);
    chair.position.set(.56, lerp(2.4, .36, outCubic(s.chair)) - .0, -.72); chair.scale.setScalar(Math.max(.001, 1.0 * h));
    chair.rotation.y = lerp(-7.5, .28, outCubic(s.chair)) + Math.sin(clock * .31) * .16; chair.visible = s.chair > .001;
    // Lamp: drops on its cord, then settles like a pendulum
    const drop = outBack(s.lamp, 1.1), swing = Math.sin(s.lamp * 13) * (1 - s.lamp) * .75 + Math.sin(clock * 1.15) * .035;
    lamp.position.set(.365, lerp(4.2, 2.68, drop), .66); lamp.rotation.z = swing; lamp.visible = s.lamp > .001;
    const flicker = s.light < 1 ? s.light * (Math.sin(s.light * 41) > -.35 ? 1 : .12) : 1;
    lamp.bulb.material.color.set('#FFD58A').multiplyScalar(.5 + 4.6 * flicker);
    Stage.lamps[0].position.set(.365 + Math.sin(swing) * 1, 1.35, .72);
    Stage.lamps[0].color.set('#FFC56E'); Stage.lamps[0].intensity = 2.6 * flicker;
    Stage.lamps[1].position.set(-.2, 2.1, -2.1); Stage.lamps[1].color.set('#FFD391'); Stage.lamps[1].intensity = 2.2 * flicker;
    uWord.value = s.word; word.visible = s.word > .001;
  }
  // Free-standing copy of the emblem for other scenes; origin at its foot
  function emblem() {
    const g = new T.Group(), blue = M.lacquer('#14344F', {roughness: .38}), l = Kit.pendant(.8, C.goldDark), c = Kit.chair('#1B4670', '#12304F');
    const copy = (m, material) => { const n = mesh(m.geometry, material || m.material); n.position.copy(m === arch ? new T.Vector3(0, 0, -.3) : m === post || m === floor ? m.position : new T.Vector3(0, 0, m === wall ? .08 : 0)); return n; };
    const d = new T.Group(); desk.children.forEach(m => { const n = mesh(m.geometry, m.material); n.position.copy(m.position); n.rotation.copy(m.rotation); d.add(n); }); d.position.set(0, 0, -.28);
    l.position.set(.365, 2.68, .66); c.position.set(.56, .36, -.72); c.rotation.y = .28;
    g.add(copy(wall, blue), copy(canopy), copy(arch), copy(floor), copy(post), d, c, l); g.lamp = l; g.chair = c;
    return g;
  }
  return {group, state: s, update, mark, emblem};
});
