/* WebGL stage: renderer, studio lighting, contact-hardening shadows, camera and the cinematic finishing pass.
   Everything renders into one HDR target and is graded in a single composite, so text and 3D share the same light canvas. */
window.Stage = (function () {
  'use strict';
  const T = THREE, WIDTH = 1920, HEIGHT = 1080;
  const params = new URLSearchParams(location.search);
  const canvas = document.getElementById('world');

  // Quality tiers. The stage starts at the best tier the GPU is expected to hold and steps down if frames run long.
  const TIERS = [
    {name: 'lite', height: 720, samples: 4, shadow: 1024, ao: false, blur: false},
    {name: 'medium', height: 900, samples: 4, shadow: 1024, ao: false, blur: true},
    {name: 'high', height: 1080, samples: 4, shadow: 2048, ao: true, blur: true}
  ];

  /* ---------- Fallback without WebGL: the same timeline, copy and controls over pre-rendered stills ---------- */
  // Each beat has a still of its 3D layer (tools/make-thumbnails.js). Between two beats the stills cross-fade with the playhead,
  // so travelling, reversing and jumping behave exactly like the 3D show.
  function stills(reason) {
    const list = window.DeckStills || [], scene = new T.Scene(), camera = new T.PerspectiveCamera(30, WIDTH / HEIGHT, .06, 260);
    const grade = {dusk: 0, flash: 0, dim: 0, glow: .9, exposure: 1.05, key: 2.45, ambient: .68, shadow: 1, spread: 9, veil: 0, haze: 0, hazeNear: 30, hazeFar: 70};
    const lamps = [0, 1].map(() => new T.PointLight('#FFC56E', 0, 12, 2)), key = new T.DirectionalLight('#FFFDF8', 2.3);
    const layers = [0, 1].map(() => { const img = new Image(); img.className = 'still'; img.alt = ''; img.decoding = 'async'; canvas.before(img); return img; });
    canvas.hidden = true; document.documentElement.dataset.stills = reason;
    const ease = x => x * x * (3 - 2 * x), set = (img, i, opacity) => { const src = list[i] || ''; if (img.dataset.i !== String(i)) { img.dataset.i = i; img.src = src; img.hidden = !src; } img.style.opacity = opacity; };
    function render() {
      const beats = Deck.beats, t = Deck.playhead;
      if (!beats.length) return;
      let i = 0; while (i < beats.length - 1 && beats[i + 1].time <= t + 1e-6) i++;
      if (t < beats[0].time) { set(layers[0], 0, ease(Math.max(0, t / beats[0].time))); set(layers[1], 0, 0); return; }
      const j = Math.min(i + 1, beats.length - 1), u = j === i ? 0 : (t - beats[i].time) / (beats[j].time - beats[i].time);
      set(layers[0], i, 1); set(layers[1], j, ease(Math.min(1, Math.max(0, (u - .3) / .5))));
    }
    return {
      supported: false, stills: true, reason, software: false, gpu: '', scene, camera, renderer: null, grade, lamps, key, keyOffset: new T.Vector3(),
      WIDTH, HEIGHT, pose() {}, project() {}, render, watch: () => false, allocate() {}, cut() {}, tier: 'stills', setTier() {}, pixels: {w: 1600, h: 900}
    };
  }

  /* ---------- Contact-hardening soft shadows (replaces the basic shadow lookup) ---------- */
  (function softShadows() {
    const chunk = T.ShaderChunk.shadowmap_pars_fragment;
    const from = chunk.lastIndexOf('#else', chunk.lastIndexOf('float getShadow( sampler2D shadowMap'));
    const to = chunk.indexOf('#endif', chunk.indexOf('return mix( 1.0, shadow, shadowIntensity );', from));
    T.ShaderChunk.shadowmap_pars_fragment = chunk.slice(0, from) + `#else
      vec2 softDisk( int i, int n, float phi ) {
        float r = sqrt( ( float( i ) + 0.5 ) / float( n ) ), a = float( i ) * 2.39996323 + phi;
        return vec2( cos( a ), sin( a ) ) * r;
      }
      // shadowRadius carries the penumbra growth per unit of normalized light depth
      float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
        vec3 c = shadowCoord.xyz / shadowCoord.w;
        c.z += shadowBias;
        if ( c.x < 0.0 || c.x > 1.0 || c.y < 0.0 || c.y > 1.0 || c.z > 1.0 ) return 1.0;
        int taps = shadowMapSize.x > 1500.0 ? 28 : 14;
        float phi = fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) ) * 6.2831853;
        float reach = min( shadowRadius * 0.11, 0.05 ), sum = 0.0, hits = 0.0;
        for ( int i = 0; i < 12; i ++ ) {
          float d = textureLod( shadowMap, c.xy + softDisk( i, 12, phi ) * reach, 0. ).r;
          if ( d < c.z ) { sum += d; hits += 1.0; }
        }
        if ( hits < 0.5 ) return 1.0;
        float spread = clamp( ( c.z - sum / hits ) * shadowRadius, 1.3 / shadowMapSize.x, reach );
        float lit = 0.0;
        for ( int i = 0; i < 28; i ++ ) {
          if ( i >= taps ) break;
          lit += step( c.z, textureLod( shadowMap, c.xy + softDisk( i, taps, phi ) * spread, 0. ).r );
        }
        return mix( 1.0, lit / float( taps ), shadowIntensity );
      }
    ` + chunk.slice(to);
  })();

  let renderer;
  if (params.has('stills')) return stills('forced');
  try {
    renderer = new T.WebGLRenderer({canvas, antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance'});
  } catch (error) {
    return stills('no WebGL 2');
  }
  const gl = renderer.getContext();
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  const gpu = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';
  const software = /swiftshader|basic render|llvmpipe|software/i.test(gpu);
  // A software rasteriser cannot hold the frame rate; the pre-rendered stills look better there (?gl keeps 3D anyway)
  if (software && !params.has('gl') && !params.has('lite')) { renderer.dispose(); renderer.forceContextLoss(); return stills('software ' + gpu); }
  let tier = params.has('lite') || software ? 0 : params.has('medium') ? 1 : 2;

  renderer.setPixelRatio(1);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.BasicShadowMap;
  renderer.info.autoReset = false;
  renderer.localClippingEnabled = true;

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(30, WIDTH / HEIGHT, .06, 260);

  /* ---------- Studio: image-based light built from soft boxes, one key light, two movable lamps ---------- */
  (function environment() {
    const studio = new T.Scene(), box = new T.BoxGeometry(1, 1, 1);
    const add = (color, power, x, y, z, w, h, d) => {
      const m = new T.Mesh(box, new T.MeshBasicMaterial({color: new T.Color(color).multiplyScalar(power), side: T.DoubleSide}));
      m.position.set(x, y, z); m.scale.set(w, h, d); studio.add(m);
    };
    add('#DCE7EF', .78, 0, 5, 0, 40, 24, 40);       // cool alabaster room
    add('#FFFFFF', 3.6, -3, 15.5, 1, 14, .2, 10);    // ceiling soft box
    add('#FFFFFF', 3.3, -18.5, 6, 5, .2, 14, 12);    // tall window, left
    add('#F3FAFF', 2.2, 18.5, 5, -2, .2, 12, 13);   // fill, right
    add('#FFF6E6', 2.3, 2, 5, 19, 26, 9, .2);       // wide front card
    add('#2C9C92', 1.3, 0, 2, -19, 30, 7, .2);      // teal bounce from the back
    add('#C9D8E3', .9, 0, -6.6, 0, 38, .2, 38);     // floor bounce
    const pmrem = new T.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(studio, .035).texture;
    scene.environmentIntensity = .74;
    pmrem.dispose();
  })();

  const key = new T.DirectionalLight('#FFFDF8', 2.3);
  const keyOffset = new T.Vector3(-8.5, 17, 11);
  key.castShadow = true;
  key.shadow.bias = -.0006;
  key.shadow.normalBias = .018;
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 61;
  scene.add(key, key.target);
  const lamps = [0, 1].map(() => {
    const lamp = new T.PointLight('#FFC46B', 0, 0, 1.6);
    scene.add(lamp);
    return lamp;
  });

  /* ---------- Render targets ---------- */
  let main, aoA, aoB, chain = [], pixels = {w: 0, h: 0};
  const half = (w, h, type = T.HalfFloatType) => new T.WebGLRenderTarget(Math.max(2, w | 0), Math.max(2, h | 0), {type, depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter});
  function allocate() {
    const q = TIERS[tier], box = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    const h = Math.round(Math.max(360, Math.min(q.height, box.height * dpr || q.height))), w = Math.round(h * 16 / 9);
    if (main && w === pixels.w && h === pixels.h && main.samples === q.samples) return;
    [main, aoA, aoB, ...chain].forEach(t => { if (t) { t.depthTexture?.dispose(); t.dispose(); } });
    pixels = {w, h};
    renderer.setSize(w, h, false);
    main = new T.WebGLRenderTarget(w, h, {type: T.HalfFloatType, samples: q.samples, minFilter: T.LinearFilter, magFilter: T.LinearFilter});
    main.depthTexture = new T.DepthTexture(w, h, T.UnsignedIntType);
    aoA = half(w / 2, h / 2, T.UnsignedByteType);
    aoB = half(w / 2, h / 2, T.UnsignedByteType);
    chain = [2, 4, 8, 16, 32].map(d => half(w / d, h / d));
    key.shadow.mapSize.set(q.shadow, q.shadow);
    if (key.shadow.map) { key.shadow.map.dispose(); key.shadow.map = null; }
  }

  /* ---------- Full-screen passes ---------- */
  const quad = new T.Mesh(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)));
  quad.frustumCulled = false;
  const quadScene = new T.Scene(), quadCamera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  quadScene.add(quad);
  const VERT = 'in vec3 position; out vec2 vUv; void main(){ vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }';
  const pass = (fragment, uniforms) => new T.RawShaderMaterial({glslVersion: T.GLSL3, vertexShader: VERT, fragmentShader: 'precision highp float; precision highp sampler2D; in vec2 vUv; out vec4 o;\n' + fragment,
    uniforms: Object.fromEntries(Object.entries(uniforms).map(([k, v]) => [k, {value: v}])), depthTest: false, depthWrite: false, blending: T.NoBlending});
  function run(material, target) {
    quad.material = material;
    renderer.setRenderTarget(target);
    renderer.render(quadScene, quadCamera);
  }

  // Scalable ambient obscurance at half resolution: grounds every object on the floor and in its corners
  const aoPass = pass(`
    uniform sampler2D depth; uniform mat4 inv; uniform vec2 px; uniform float reach, scale, unit;
    vec3 at(vec2 u){ vec4 p = inv * vec4(vec3(u, texture(depth, u).r) * 2. - 1., 1.); return p.xyz / (p.w * unit); }
    void main(){
      float d = texture(depth, vUv).r; if (d > .99999) { o = vec4(1.); return; }
      vec3 p = at(vUv), l = p - at(vUv - vec2(px.x, 0.)), r = at(vUv + vec2(px.x, 0.)) - p, b = p - at(vUv - vec2(0., px.y)), t = at(vUv + vec2(0., px.y)) - p;
      vec3 n = normalize(cross(abs(l.z) < abs(r.z) ? l : r, abs(b.z) < abs(t.z) ? b : t));
      float phi = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.2831853, sum = 0., r2 = reach * reach;
      float screen = min(reach * scale / -p.z, .16);
      for (int i = 0; i < 11; i++) {
        float q = (float(i) + .5) / 11., a = float(i) * 2.39996323 * 2.6 + phi;
        vec3 v = at(vUv + vec2(cos(a), sin(a) * 1.7778) * q * screen) - p;
        float vv = dot(v, v), f = max(r2 - vv, 0.) / r2;
        sum += f * f * max((dot(v, n) - .012 - .0016 * -p.z) / (vv + .02), 0.);
      }
      float ao = max(0., 1. - sum * reach * .30);
      o = vec4(mix(ao, 1., smoothstep(26., 60., -p.z)), fract(d * 255.), 0., 1.);
    }`, {depth: null, inv: new T.Matrix4(), px: new T.Vector2(), reach: .85, scale: 1, unit: 1});
  const aoBlur = pass(`
    uniform sampler2D map, depth; uniform vec2 dir; uniform vec3 range;
    float z(vec2 u){ float d = texture(depth, u).r * 2. - 1.; return 2. * range.x * range.y / (range.y + range.x - d * (range.y - range.x)) / range.z; }
    void main(){
      float c = z(vUv), s = texture(map, vUv).r, w = 1.;
      for (int i = 1; i <= 3; i++) for (int k = -1; k <= 1; k += 2) {
        vec2 u = vUv + dir * float(i * k) * 1.4; float g = (1. - float(i) * .22) * max(0., 1. - abs(z(u) - c) * 2.2);
        s += texture(map, u).r * g; w += g;
      }
      o = vec4(vec3(s / w), 1.);
    }`, {map: null, depth: null, dir: new T.Vector2(), range: new T.Vector3()});

  const brightPass = pass(`
    uniform sampler2D map; uniform vec2 px;
    vec4 pick(vec2 u){ vec4 c = min(texture(map, u), vec4(24.)); float m = max(c.r, max(c.g, c.b)); return vec4(c.rgb * smoothstep(1.55, 3.1, m) / (1. + m * .05), 1.); }
    void main(){ o = (pick(vUv + px * vec2(-.5, -.5)) + pick(vUv + px * vec2(.5, -.5)) + pick(vUv + px * vec2(-.5, .5)) + pick(vUv + px * vec2(.5, .5))) * .25; }`, {map: null, px: new T.Vector2()});
  const downPass = pass(`
    uniform sampler2D map; uniform vec2 px;
    void main(){ o = texture(map, vUv) * .25 + (texture(map, vUv + px * vec2(-1., -1.)) + texture(map, vUv + px * vec2(1., -1.)) + texture(map, vUv + px * vec2(-1., 1.)) + texture(map, vUv + px * vec2(1., 1.))) * .1875; }`, {map: null, px: new T.Vector2()});
  const upPass = pass(`
    uniform sampler2D map; uniform vec2 px; uniform float gain;
    void main(){ vec3 s = vec3(0.);
      for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) s += texture(map, vUv + px * vec2(float(x), float(y))).rgb * (x == 0 ? 2. : 1.) * (y == 0 ? 2. : 1.);
      o = vec4(s / 16. * gain, 1.); }`, {map: null, px: new T.Vector2(), gain: 1});
  upPass.blending = T.AdditiveBlending;
  upPass.transparent = true;

  // Grade: camera motion blur, ambient occlusion, light canvas, glow, neutral tone curve, vignette and dither
  const gradePass = pass(`
    uniform sampler2D map, depth, ao, glow; uniform mat4 inv, prev; uniform vec2 res; uniform vec3 eye;
    uniform float useAo, shutter, glowPower, dusk, exposure, time, flash, dim, veil; uniform vec4 haze;
    vec3 neutral(vec3 c){
      // Khronos neutral toe removes the specular lift so brand colors stay true; short shoulder keeps white print white
      float x = min(c.r, min(c.g, c.b)); c -= x < .08 ? x - 6.25 * x * x : .04;
      float peak = max(c.r, max(c.g, c.b)); if (peak < .86) return c;
      float p = 1. - .0196 / (peak + .14 - .86); c *= p / peak;
      return mix(c, vec3(p), 1. - 1. / (.12 * (peak - p) + 1.));
    }
    vec3 toSrgb(vec3 c){ return mix(c * 12.92, 1.055 * pow(max(c, 0.), vec3(.41666)) - .055, step(.0031308, c)); }
    float ell(vec2 u, vec2 c, vec2 r){ return length((u - c) / r); }
    vec3 canvasColor(vec2 u){
      vec2 s = vec2(u.x, 1. - u.y);
      vec3 c = mix(vec3(.976, .984, .992), vec3(.937, .957, .973), s.y);
      c = mix(c, vec3(1.), .92 * (1. - smoothstep(0., .74, ell(s, vec2(.28, .52), vec2(.56, .70)))));
      c = mix(c, vec3(.094, .525, .490), .085 * (1. - smoothstep(0., 1., ell(s, vec2(.20, .66), vec2(.42, .52)))));
      c = mix(c, vec3(.949, .690, .247), .075 * (1. - smoothstep(0., 1., ell(s, vec2(.93, .94), vec2(.34, .44)))));
      vec3 night = mix(vec3(.80, .85, .895), vec3(.60, .68, .755), smoothstep(0., 1.1, ell(s, vec2(.32, .45), vec2(.62, .74))));
      return mix(c, night, dusk);
    }
    void main(){
      float d = texture(depth, vUv).r;
      vec4 c = texture(map, vUv);
      if (shutter > 0.) {
        vec4 w = inv * vec4(vec3(vUv, d) * 2. - 1., 1.), q = prev * vec4(w.xyz / w.w, 1.);
        vec2 v = (vUv - (q.xy / q.w * .5 + .5)) * shutter; float l = length(v); v *= min(1., .075 / max(l, 1e-5));
        if (l > .0011) {
          float j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5;
          c *= 1.; for (int i = 1; i < 11; i++) c += texture(map, clamp(vUv - v * ((float(i) + j) / 10. - .5), .001, .999)); c /= 11.;
        }
      }
      vec3 base = canvasColor(vUv);
      vec3 lit = c.a > .001 ? toSrgb(neutral(c.rgb / c.a * exposure)) : vec3(0.);
      vec4 far = inv * vec4(vec3(vUv, d) * 2. - 1., 1.);
      float cover = clamp(c.a, 0., 1.) * (1. - haze.z * smoothstep(haze.x, haze.y, length(far.xyz / far.w - eye) / haze.w));
      float paper = veil * smoothstep(.470, .560, vUv.x);
      cover *= 1. - .985 * paper;
      vec3 rgb = mix(base, lit, cover);
      if (useAo > .5) { float a = mix(1., texture(ao, vUv).r, cover); rgb *= mix(vec3(.30, .40, .52), vec3(1.), a); }
      vec3 g = texture(glow, vUv).rgb * glowPower * (1. - .9 * paper); float m = max(g.r, max(g.g, g.b));
      rgb = mix(rgb, toSrgb(g / max(m, 1e-4)), 1. - exp(-m * 1.15));
      vec2 e = vUv - .5; rgb *= 1. - .10 * smoothstep(.35, .95, length(e * vec2(1.15, 1.)));
      rgb = mix(rgb, vec3(.074, .168, .278), dim);
      rgb = mix(rgb, vec3(1.), flash);
      rgb += (fract(52.9829189 * fract(dot(gl_FragCoord.xy + fract(time) * 61., vec2(.06711056, .00583715)))) - .5) / 190.;
      o = vec4(rgb, 1.);
    }`, {map: null, depth: null, ao: null, glow: null, inv: new T.Matrix4(), prev: new T.Matrix4(), res: new T.Vector2(), useAo: 1, shutter: 0, glowPower: .9, dusk: 0, exposure: 1.02, time: 0, flash: 0, dim: 0, veil: 0, haze: new T.Vector4(40, 90, 0, 1), eye: new T.Vector3()});

  /* ---------- Camera ---------- */
  const eye = new T.Vector3(), look = new T.Vector3(), axis = new T.Vector3();
  const viewProjection = new T.Matrix4(), previous = new T.Matrix4();
  let cut = true;
  // grade is animated by the timeline: dusk (cooler canvas), flash (white), dim (navy), glow, plus light controls
  const grade = {dusk: 0, flash: 0, dim: 0, glow: .9, exposure: 1.05, key: 2.45, ambient: .68, shadow: 1, spread: 9, veil: 0, haze: 0, hazeNear: 30, hazeFar: 70};
  let unit = 1;
  function pose(p) {
    eye.set(p.x, p.y, p.z); look.set(p.tx, p.ty, p.tz);
    camera.position.copy(eye); camera.up.set(0, 1, 0); camera.lookAt(look);
    if (p.roll) camera.rotateZ(p.roll);
    camera.fov = p.fov;
    unit = p.unit || 1; camera.near = .06 * unit; camera.far = 260 * Math.max(unit, .06);
    // A lens shift keeps the subject in the left column without bending its perspective
    camera.setViewOffset(WIDTH, HEIGHT, p.shift * WIDTH, (p.lift || 0) * HEIGHT, WIDTH, HEIGHT);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld(true);
  }
  function project(v, out) {
    axis.copy(v).project(camera);
    out.x = (axis.x * .5 + .5) * WIDTH; out.y = (.5 - axis.y * .5) * HEIGHT; out.visible = axis.z < 1;
    return out;
  }

  const size = new T.Vector2(), shadowFocus = new T.Vector3();
  function aimLight(focus, spread) {
    const radius = spread * unit;
    // Snapped to shadow texels so penumbras do not crawl while the camera moves
    const c = key.shadow.camera, texel = radius * 2 / key.shadow.mapSize.x;
    shadowFocus.copy(focus);
    key.target.position.copy(shadowFocus);
    key.position.copy(shadowFocus).addScaledVector(axis.copy(keyOffset).normalize(), 34 * unit);
    c.near = unit; c.far = 61 * unit; key.shadow.normalBias = .018 * unit;
    key.target.updateMatrixWorld(); key.updateMatrixWorld();
    c.left = c.bottom = -radius; c.right = c.top = radius; c.updateProjectionMatrix();
    key.shadow.radius = 60 * .42 / (spread * 2);
    key.shadow.bias = -.00012 - texel / unit * .012;
  }

  function render(time, dt) {
    const q = TIERS[tier];
    key.intensity = grade.key;
    key.shadow.intensity = grade.shadow;
    scene.environmentIntensity = grade.ambient;
    aimLight(look, grade.spread);
    renderer.info.reset();
    renderer.setRenderTarget(main);
    renderer.setClearColor(0, 0);
    renderer.clear();
    renderer.render(scene, camera);

    viewProjection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    const u = gradePass.uniforms;
    u.inv.value.copy(viewProjection).invert();
    if (cut) { previous.copy(viewProjection); cut = false; }

    if (q.ao) {
      aoPass.uniforms.depth.value = main.depthTexture;
      aoPass.uniforms.inv.value.copy(camera.projectionMatrixInverse);
      aoPass.uniforms.px.value.set(1 / main.width, 1 / main.height);
      aoPass.uniforms.scale.value = .5 * camera.projectionMatrix.elements[0]; aoPass.uniforms.unit.value = unit;
      run(aoPass, aoA);
      aoBlur.uniforms.depth.value = main.depthTexture;
      aoBlur.uniforms.range.value.set(camera.near, camera.far, unit);
      aoBlur.uniforms.map.value = aoA.texture; aoBlur.uniforms.dir.value.set(1 / aoA.width, 0); run(aoBlur, aoB);
      aoBlur.uniforms.map.value = aoB.texture; aoBlur.uniforms.dir.value.set(0, 1 / aoA.height); run(aoBlur, aoA);
    }
    brightPass.uniforms.map.value = main.texture; brightPass.uniforms.px.value.set(1 / main.width, 1 / main.height);
    run(brightPass, chain[0]);
    for (let i = 1; i < chain.length; i++) {
      downPass.uniforms.map.value = chain[i - 1].texture; downPass.uniforms.px.value.set(1 / chain[i - 1].width, 1 / chain[i - 1].height);
      run(downPass, chain[i]);
    }
    renderer.autoClear = false;
    for (let i = chain.length - 1; i > 0; i--) {
      upPass.uniforms.map.value = chain[i].texture; upPass.uniforms.px.value.set(1 / chain[i].width, 1 / chain[i].height);
      run(upPass, chain[i - 1]);
    }
    renderer.autoClear = true;

    u.map.value = main.texture; u.depth.value = main.depthTexture; u.ao.value = aoA.texture; u.glow.value = chain[0].texture;
    u.prev.value.copy(previous); u.res.value.set(main.width, main.height);
    u.useAo.value = q.ao ? 1 : 0;
    u.shutter.value = q.blur && dt > 0 ? Math.min(1.6, .5 / 60 / dt * 1.5) : 0;
    u.glowPower.value = grade.glow; u.dusk.value = grade.dusk; u.flash.value = grade.flash; u.dim.value = grade.dim;
    u.exposure.value = grade.exposure; u.time.value = time % 60;
    u.veil.value = grade.veil; u.haze.value.set(grade.hazeNear, grade.hazeFar, grade.haze, unit); u.eye.value.copy(camera.position);
    run(gradePass, null);
    previous.copy(viewProjection);
  }

  // Step down one tier when the average frame stays long; never oscillates back up on its own
  let slow = 0, seen = 0;
  function watch(dt) {
    if (tier === 0 || document.hidden || dt > .25 || params.has('fixed')) { slow = 0; return false; }
    seen++;
    slow += ((dt > 1 / 38 ? 1 : 0) - slow) * .02;
    if (seen > 120 && slow > .62) { tier--; slow = 0; seen = 0; allocate(); return true; }
    return false;
  }

  allocate();
  return {
    supported: true, software, gpu, scene, camera, renderer, grade, lamps, key, keyOffset, WIDTH, HEIGHT,
    pose, project, render, watch, allocate,
    cut() { cut = true; },
    get tier() { return TIERS[tier].name; },
    setTier(name) { tier = Math.max(0, TIERS.findIndex(q => q.name === name)); allocate(); },
    get pixels() { return pixels; }
  };
})();
