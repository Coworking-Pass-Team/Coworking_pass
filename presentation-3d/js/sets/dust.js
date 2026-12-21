/* Fine dust in the light: an endless field around the camera that gives every flight a sense of speed and depth. */
Deck.set('dust', function () {
  'use strict';
  const T = THREE, N = 190, rnd = Kit.random(99), BOX = 22;
  const p = new Float32Array(N * 3), c = new Float32Array(N * 4), palette = ['#F2B03F', '#3EB4A7', '#8FB3CC', '#FFFFFF', '#F2B03F', '#18867D'].map(v => new T.Color(v));
  for (let i = 0; i < N; i++) { p.set([rnd() * BOX, rnd() * BOX, rnd() * BOX], i * 3); const k = palette[i % palette.length]; c.set([k.r, k.g, k.b, .35 + rnd() * .65], i * 4); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('tint', new T.BufferAttribute(c, 4));
  const uniforms = {time: {value: 0}, size: {value: 0}, unit: {value: 1}, amount: {value: 0}, eye: {value: new T.Vector3()}, ahead: {value: new T.Vector3()}};
  const points = new T.Points(g, new T.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false,
    vertexShader: `attribute vec4 tint; uniform float time, size, unit; uniform vec3 eye, ahead; varying vec4 vTint;
      void main(){
        vec3 drift = vec3(sin(time * .21 + position.y * 3.), time * .10 + cos(time * .17 + position.x * 2.), sin(time * .19 + position.z * 3.)) * .55;
        vec3 c = eye / unit + ahead * 9., w = (mod(position + drift - c + ${(BOX / 2).toFixed(1)}, ${BOX.toFixed(1)}) - ${(BOX / 2).toFixed(1)} + c) * unit;
        vec4 v = viewMatrix * vec4(w, 1.); float z = -v.z / unit; gl_Position = projectionMatrix * v;
        gl_PointSize = size * (.010 + .026 * tint.a * tint.a) / max(z, .2); vTint = vec4(tint.rgb, tint.a * smoothstep(.8, 3., z) * smoothstep(19., 12., z)); }`,
    fragmentShader: 'uniform float amount; varying vec4 vTint; void main(){ float r = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(vTint.rgb, vTint.a * amount * smoothstep(1., .35, r)); }'
  }));
  points.frustumCulled = false; points.renderOrder = 5;
  const state = {amount: .55}, dir = new T.Vector3();
  function update({clock, camera}) {
    uniforms.time.value = clock; uniforms.unit.value = camera.unit; uniforms.amount.value = state.amount; uniforms.eye.value.set(camera.x, camera.y, camera.z);
    uniforms.ahead.value.copy(dir.set(camera.tx - camera.x, camera.ty - camera.y, camera.tz - camera.z).normalize());
    uniforms.size.value = Stage.pixels.h / Math.tan(camera.fov * Math.PI / 360);
  }
  return {group: points, state, update};
});
