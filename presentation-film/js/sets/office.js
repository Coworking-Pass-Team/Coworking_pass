/* Empty seats: the real workspace photo as a window you can look into. The room behind the glass is rebuilt from the perspective of
   the photo, so it has true depth when the camera moves. Its lamps go out one by one while the clock keeps running. */
Deck.set('office', function () {
  'use strict';
  const T = THREE, {C, M, mesh, box, cylinder, solid, rect, merge, clamp, lerp, smooth, outBack, outCubic} = Kit;
  const ORIGIN = [60, 0, 0], group = new T.Group(); group.position.set(...ORIGIN);
  const s = {tag: 0, clock: 0, chair: 0, room: 0};
  const W = 8, H = W * 2 / 3, LAMPS = [[295, 103, 64, 15], [425, 165, 44, 11], [510, 203, 34, 9], [1118, 202, 36, 9], [1195, 165, 46, 11], [1333, 92, 70, 15]];

  const photo = new T.ShaderMaterial({
    uniforms: {map: {value: Kit.picture('photo')}, eye: {value: new T.Vector3()}, lamps: {value: new Float32Array(6).fill(1)}, spots: {value: LAMPS.map(l => new T.Vector4(...l))}, depth: {value: 0}},
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `
      uniform sampler2D map; uniform vec3 eye; uniform float lamps[6], depth; uniform vec4 spots[6]; varying vec2 vUv;
      const float F = 1067.; const vec2 C = vec2(805., 365.);
      void hit(inout float best, float t){ if (t > 0. && t < best) best = t; }
      void main(){
        // Room in meters around the photographer: floor, ceiling, three walls and the two long tables
        vec2 px = vec2(vUv.x * 1600., (1. - vUv.y) * 1067.);
        vec3 p = vec3((px.x - C.x) / F, -(px.y - C.y) / F, -1.) * 1.333, d = p - eye; float best = 60.;
        hit(best, (-1.60 - eye.y) / d.y); hit(best, (1.42 - eye.y) / d.y); hit(best, (-8.2 - eye.z) / d.z);
        hit(best, (-3.19 - eye.x) / d.x); hit(best, (3.15 - eye.x) / d.x);
        float t = (-.85 - eye.y) / d.y; vec3 h = eye + d * t;
        if (t > 0. && t < best && ((h.x > -1.73 && h.x < -.67 && h.z < -1.4 && h.z > -5.5) || (h.x > .71 && h.x < 1.68 && h.z < -1.5 && h.z > -5.85))) best = t;
        h = eye + d * best; h.z = min(h.z, -.2);
        vec2 q = mix(px, vec2(C.x + F * h.x / -h.z, C.y - F * h.y / -h.z), depth), uv = clamp(vec2(q.x / 1600., 1. - q.y / 1067.), .002, .998);
        vec3 c = textureGrad(map, uv, dFdx(vUv), dFdy(vUv)).rgb;
        float on = 0.; vec3 glow = vec3(0.);
        for (int i = 0; i < 6; i++) { vec2 e = (q - spots[i].xy) / spots[i].zw; float m = exp(-dot(e, e) * 1.1); on += lamps[i] / 6.; c *= 1. - .82 * m * (1. - lamps[i]); glow += m * lamps[i] * vec3(1.3, .95, .5) * smoothstep(.25, .8, c.r); }
        float grey = dot(c, vec3(.3, .6, .1));
        c = mix(mix(vec3(grey), c, .55) * vec3(.40, .52, .72), c, smoothstep(0., 1., on));
        gl_FragColor = vec4(c + glow * 1.4, 1.);
      }`
  });
  const picture = mesh(new T.PlaneGeometry(W, H), photo, {cast: false, receive: false});
  const frame = mesh(solid([rect(W + .46, H + .46, .52, 10), rect(W - .05, H - .05, .30, 10).reverse()], .46, .06, {segments: 4}), M.satin('#F1F5F8', {roughness: .42}), {at: [0, 0, .04]});
  const lip = mesh(solid([rect(W + .02, H + .02, .32, 10), rect(W - .12, H - .12, .27, 10).reverse()], .16, .02), M.metal('#F0AE41', .3, {metalness: .75}), {at: [0, 0, .12]});
  const back = mesh(box(W + .2, H + .2, .12, .05), M.satin('#DCE5EC'), {at: [0, 0, -.14]});
  const windowGroup = new T.Group(); windowGroup.add(picture, frame, lip, back);

  // Original caption of the photo
  const text = DeckContent.photoTag, TW = 4.0, TH = .66;
  const tagArt = Kit.drawn(1480, 240, (x, w, h) => { x.fillStyle = '#132B47'; x.fillRect(0, 0, w, h); Kit.text(x, text, w / 2 + 22, h / 2 + 10, {size: 104, weight: 700, color: '#FFFFFF', align: 'center'}); x.fillStyle = '#F2B03F'; x.beginPath(); x.arc(w - 92, h / 2, 17, 0, 7); x.fill(); });
  const tag = new T.Group(); tag.add(mesh(solid([rect(TW, TH, TH / 2, 14)], .14, .035), M.lacquer('#17395C')), mesh(Kit.panel(TW - .09, TH - .09, TH / 2 - .045, 14), new T.MeshStandardMaterial({map: tagArt, roughness: .45}), {at: [0, 0, .074], cast: false}));

  // Wall clock running through empty hours
  const face = Kit.drawn(640, 640, (x, w) => {
    x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, w, w); x.translate(w / 2, w / 2);
    for (let i = 0; i < 60; i++) { x.save(); x.rotate(i / 60 * Math.PI * 2); x.fillStyle = i % 5 ? '#B9C8D5' : '#132B47'; x.fillRect(i % 5 ? -2.5 : -7, -282, i % 5 ? 5 : 14, i % 5 ? 20 : 48); x.restore(); }
  });
  const clock3d = new T.Group(), hour = new T.Group(), minute = new T.Group();
  clock3d.add(mesh(Kit.lathe([[0, -.1], [.98, -.1], [1.06, -.04], [1.08, .08], [1.02, .15], [.95, .15], [.93, .06], [0, .06]], 64), M.lacquer('#17395C'), {turn: [Math.PI / 2, 0, 0]}), mesh(new T.CircleGeometry(.935, 64), new T.MeshStandardMaterial({map: face, roughness: .6}), {at: [0, 0, .066], cast: false}), hour, minute, mesh(cylinder(.07, .07, .07, 24), M.gold(), {at: [0, 0, .13], turn: [Math.PI / 2, 0, 0]}));
  hour.add(mesh(box(.075, .52, .03, .012), M.satin('#132B47'), {at: [0, .2, .095]})); minute.add(mesh(box(.05, .78, .03, .012), M.satin('#18867D'), {at: [0, .32, .12]}));

  const chair = Kit.chair('#1B4670', '#12304F'), ring = mesh(new T.RingGeometry(.5, .54, 64), M.light('#F2B03F', 1.15), {turn: [-Math.PI / 2, 0, 0], cast: false, receive: false});
  const GROUND = -3.55, ground = Kit.floor(30); ground.position.y = GROUND;
  group.add(windowGroup, tag, clock3d, chair, ring, ground);

  const eye = new T.Vector3();
  const REST = new T.Vector3(-3.1, 1.5, 20.2);
  function update({clock, camera}) {
    const u = photo.uniforms, k = Deck.since(3) % 15;
    for (let i = 0; i < 6; i++) { u.lamps.value[i] = 1 - smooth(2.2 + i * .75, 2.5 + i * .75, k) + smooth(11.6 + i * .16, 11.9 + i * .16, k); }
    u.depth.value = s.room;
    // Parallax relative to the resting seat in the audience, where the untouched photo is shown
    eye.set(camera.x - ORIGIN[0], camera.y, camera.z).sub(REST).multiplyScalar(.25); eye.set(clamp(eye.x * 1.15, -.28, .28), clamp(eye.y, -.2, .2), clamp(eye.z * .12, -.25, .25)); u.eye.value.copy(eye);
    windowGroup.rotation.y = Math.sin(clock * .4) * .012 * s.room;
    const g = outBack(s.tag, 1.5); tag.visible = s.tag > .001; tag.position.set(W / 2 - TW / 2 + .34, H / 2 - .10 + Math.sin(clock * 1.1) * .03, lerp(4, .62, g)); tag.scale.setScalar(Math.max(.001, g));
    const c = outBack(s.clock, 1.2); clock3d.visible = s.clock > .001; clock3d.position.set(-W / 2 + .12, -H / 2 + .5 + Math.sin(clock * .9) * .04, lerp(3.5, .78, c)); clock3d.scale.setScalar(Math.max(.001, c * 1.06)); clock3d.rotation.y = .22 + (1 - c) * 4;
    const hours = clock * .55; hour.rotation.z = -hours * .5236; minute.rotation.z = -hours * 6.2832;
    const h = outBack(s.chair, 1.1), x = W / 2 - 1.15; chair.visible = ring.visible = s.chair > .001;
    chair.position.set(x, GROUND + (1 - outCubic(s.chair)) * 3, 2.1); chair.scale.setScalar(Math.max(.001, 2.35 * h)); chair.rotation.y = -.55 + Math.sin(clock * .5) * .55 + (1 - h) * 5;
    const pulse = (clock * .4) % 1; ring.position.set(x, GROUND + .02, 2.1); ring.scale.setScalar(Math.max(.001, (1.5 + pulse * 1.5) * h)); ring.material.color.set('#F2B03F').multiplyScalar(1.15); ring.material.opacity = 1 - pulse; ring.material.transparent = true;
  }
  return {group, state: s, update, ORIGIN, REST, W, H};
});
