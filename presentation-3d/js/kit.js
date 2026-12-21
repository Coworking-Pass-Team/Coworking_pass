/* Modelling kit shared by every set: brand materials, beveled solids, traced lettering, canvas textures and small props. */
window.Kit = (function () {
  'use strict';
  const T = THREE;
  // Muttaka palette (same tokens as the website)
  const C = {
    ink: '#132B47', navy: '#18456E', teal: '#18867D', tealDark: '#0D6D69', fresh: '#309C8F', mint: '#3EB4A7',
    gold: '#F2B03F', goldDark: '#C0720E', goldSoft: '#FEF0D2', white: '#FFFFFF', plaster: '#F6F8FA', tint: '#E6EEF3', mist: '#C8D8E4', mute: '#4E677E'
  };
  const cache = new Map();
  const memo = (key, make) => { if (!cache.has(key)) cache.set(key, make()); return cache.get(key); };

  /* ---------- Materials ---------- */
  const M = {
    lacquer: (color, o = {}) => memo('lacquer' + color + JSON.stringify(o), () => new T.MeshPhysicalMaterial({color, roughness: .42, metalness: .02, clearcoat: .7, clearcoatRoughness: .18, ...o})),
    satin: (color, o = {}) => memo('satin' + color + JSON.stringify(o), () => new T.MeshStandardMaterial({color, roughness: .58, metalness: .02, ...o})),
    metal: (color, roughness = .28, o = {}) => memo('metal' + color + roughness + JSON.stringify(o), () => new T.MeshStandardMaterial({color, roughness, metalness: 1, ...o})),
    // Light sources: values above 1 bloom in the finishing pass
    light: (color = '#FFC25E', power = 3) => new T.MeshBasicMaterial({color: new T.Color(color).multiplyScalar(power)}),
    picture: (map, o = {}) => new T.MeshBasicMaterial({map, toneMapped: false, ...o}),
    shadow: () => new T.ShadowMaterial({color: '#16324F', opacity: .30})
  };
  M.gold = () => M.metal('#FFB845', .34, {metalness: .8});
  M.steel = () => M.metal('#AEBECC', .24);
  M.white = () => M.satin('#E9EFF3', {roughness: .62});

  /* ---------- Geometry ---------- */
  const mesh = (geometry, material, o = {}) => {
    const m = new T.Mesh(geometry, material);
    m.castShadow = o.cast !== false; m.receiveShadow = o.receive !== false;
    if (o.at) m.position.set(...o.at);
    if (o.turn) m.rotation.set(...o.turn);
    if (o.name) m.name = o.name;
    return m;
  };
  const box = (w, h, d, r = .04, segments = 3) => memo(`box${w},${h},${d},${r},${segments}`, () => new T.RoundedBoxGeometry(w, h, d, segments, Math.min(r, w / 2, h / 2, d / 2)));
  const cylinder = (a, b, h, n = 40, open = false) => memo(`cyl${a},${b},${h},${n},${open}`, () => new T.CylinderGeometry(a, b, h, n, 1, open));
  const sphere = (r, n = 28) => memo(`sph${r},${n}`, () => new T.SphereGeometry(r, n, Math.round(n * .7)));

  // Polygon with rounded corners: points are [x, y, radius]
  function rounded(points, steps = 10) {
    const out = [], n = points.length;
    for (let i = 0; i < n; i++) {
      const [x, y, r = 0] = points[i], a = points[(i + n - 1) % n], b = points[(i + 1) % n];
      if (!r) { out.push([x, y]); continue; }
      const ux = a[0] - x, uy = a[1] - y, vx = b[0] - x, vy = b[1] - y, ul = Math.hypot(ux, uy), vl = Math.hypot(vx, vy);
      const u = [ux / ul, uy / ul], v = [vx / vl, vy / vl], angle = Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1])));
      const cutLength = Math.min(r / Math.tan(angle / 2), ul * .49, vl * .49), radius = cutLength * Math.tan(angle / 2);
      const bis = [u[0] + v[0], u[1] + v[1]], bl = Math.hypot(...bis), dist = radius / Math.sin(angle / 2);
      const cx = x + bis[0] / bl * dist, cy = y + bis[1] / bl * dist;
      const from = Math.atan2(y + u[1] * cutLength - cy, x + u[0] * cutLength - cx);
      let sweep = Math.atan2(y + v[1] * cutLength - cy, x + v[0] * cutLength - cx) - from;
      while (sweep > Math.PI) sweep -= Math.PI * 2;
      while (sweep < -Math.PI) sweep += Math.PI * 2;
      const count = Math.max(2, Math.round(steps * Math.abs(sweep) / 1.6));
      for (let k = 0; k <= count; k++) { const q = from + sweep * k / count; out.push([cx + Math.cos(q) * radius, cy + Math.sin(q) * radius]); }
    }
    return out;
  }
  const rect = (w, h, r, steps) => rounded([[-w / 2, -h / 2, r], [w / 2, -h / 2, r], [w / 2, h / 2, r], [-w / 2, h / 2, r]], steps);
  const shapeOf = rings => {
    const s = new T.Shape(rings[0].map(p => new T.Vector2(p[0], p[1])));
    rings.slice(1).forEach(r => s.holes.push(new T.Path(r.map(p => new T.Vector2(p[0], p[1])))));
    return s;
  };
  // Beveled solid from rings [outer, hole, …]; the front face sits at z = +depth / 2
  function solid(rings, depth, bevel = .04, o = {}) {
    const g = new T.ExtrudeGeometry(shapeOf(rings), {depth: Math.max(.001, depth - bevel * 2), bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: o.segments || 3, curveSegments: 6, steps: 1});
    g.translate(0, 0, -Math.max(.001, depth - bevel * 2) / 2);
    return weighted(g, o.crease || .62, true);
  }
  // Area-weighted smooth normals: large flat faces stay perfectly flat and only the bevels round off
  function weighted(geometry, crease, caps = false) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry, p = g.attributes.position, n = p.count, limit = Math.cos(crease);
    const normals = new Float32Array(n * 3), at = new Map();
    const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), keys = new Array(n);
    for (let i = 0; i < n; i += 3) {
      a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1).sub(a); c.fromBufferAttribute(p, i + 2).sub(a); b.cross(c);
      for (let k = i; k < i + 3; k++) {
        normals[k * 3] = b.x; normals[k * 3 + 1] = b.y; normals[k * 3 + 2] = b.z;
        const key = keys[k] = Math.round(p.getX(k) * 1e4) + ',' + Math.round(p.getY(k) * 1e4) + ',' + Math.round(p.getZ(k) * 1e4);
        if (!at.has(key)) at.set(key, []); at.get(key).push(k);
      }
    }
    const out = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const x = normals[i * 3], y = normals[i * 3 + 1], z = normals[i * 3 + 2], l = Math.hypot(x, y, z) || 1;
      let sx = 0, sy = 0, sz = 0;
      for (const k of at.get(keys[i])) {
        const u = normals[k * 3], v = normals[k * 3 + 1], w = normals[k * 3 + 2], m = Math.hypot(u, v, w) || 1;
        if ((x * u + y * v + z * w) / (l * m) < limit) continue;
        if (caps && Math.abs(w) / m > .9999) { sx = sy = 0; sz = Math.sign(w); break; }
        sx += u; sy += v; sz += w;
      }
      const m = Math.hypot(sx, sy, sz) || 1; out[i * 3] = sx / m; out[i * 3 + 1] = sy / m; out[i * 3 + 2] = sz / m;
    }
    g.setAttribute('normal', new T.BufferAttribute(out, 3));
    return g;
  }
  function tube(points, radius, n = 60, sides = 12, closed = false) {
    return new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p => Array.isArray(p) ? new T.Vector3(...p) : p), closed, 'centripetal'), n, radius, sides, closed);
  }
  const lathe = (profile, n = 48) => new T.LatheGeometry(profile.map(p => new T.Vector2(p[0], p[1])), n);
  // Merge parts that share a material so a detailed prop stays one draw call
  function merge(parts) {
    const list = parts.map(([g, at = [0, 0, 0], turn = [0, 0, 0], scale = 1]) => {
      const c = (g.index ? g.toNonIndexed() : g.clone());
      for (const k of Object.keys(c.attributes)) if (!['position', 'normal', 'uv'].includes(k)) c.deleteAttribute(k);
      if (!c.attributes.uv) c.setAttribute('uv', new T.BufferAttribute(new Float32Array(c.attributes.position.count * 2), 2));
      const s = Array.isArray(scale) ? scale : [scale, scale, scale];
      c.applyMatrix4(new T.Matrix4().compose(new T.Vector3(...at), new T.Quaternion().setFromEuler(new T.Euler(...turn)), new T.Vector3(...s)));
      return c;
    });
    return T.mergeGeometries(list, false);
  }
  // Flat panel with rounded corners and 0–1 UVs, for screens and printed faces
  function panel(w, h, r = .1, steps = 10) {
    const g = new T.ShapeGeometry(shapeOf([rect(w, h, r, steps)]), 6), p = g.attributes.position, uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) / w + .5; uv[i * 2 + 1] = p.getY(i) / h + .5; }
    g.setAttribute('uv', new T.BufferAttribute(uv, 2));
    return g;
  }

  /* ---------- Textures ---------- */
  const images = {};
  const maxAnisotropy = () => Stage.renderer ? Math.min(16, Stage.renderer.capabilities.getMaxAnisotropy()) : 1;
  function finish(t) { t.colorSpace = T.SRGBColorSpace; t.anisotropy = maxAnisotropy(); t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; return t; }
  async function load() {
    await Promise.all(Object.entries(DeckTextures).map(async ([name, uri]) => { const i = new Image(); i.src = uri; await i.decode(); images[name] = i; }));
  }
  const picture = name => memo('tex' + name, () => { const t = finish(new T.Texture(images[name])); t.needsUpdate = true; return t; });
  // Draws with the deck fonts on a canvas sized w × h; the callback receives the 2D context
  function drawn(w, h, draw) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d'); x.textBaseline = 'middle';
    draw(x, w, h);
    return finish(new T.CanvasTexture(c));
  }
  const arabic = /[؀-ۿ]/;
  function text(x, string, px, py, o = {}) {
    x.save();
    x.font = `${o.weight || 700} ${o.size || 40}px ${o.latin ? 'Geist, Tajawal' : 'Tajawal, Geist'}, sans-serif`;
    x.fillStyle = o.color || C.ink; x.textAlign = o.align || 'right'; x.direction = o.dir || (arabic.test(string) ? 'rtl' : 'ltr');
    // Wrapped lines, right to left for Arabic
    if (o.width) {
      const words = string.split(' '), lines = []; let line = '';
      for (const w of words) { const next = line ? line + ' ' + w : w; if (x.measureText(next).width > o.width && line) { lines.push(line); line = w; } else line = next; }
      lines.push(line);
      const lead = o.lead || (o.size || 40) * 1.35;
      lines.forEach((l, i) => x.fillText(l, px, py + (i - (lines.length - 1) / 2) * lead));
    } else x.fillText(string, px, py);
    const width = x.measureText(string).width;
    x.restore();
    return width;
  }
  function pill(x, px, py, w, h, r, fill, stroke, lineWidth = 2) {
    x.beginPath(); x.roundRect(px, py, w, h, r);
    if (fill) { x.fillStyle = fill; x.fill(); }
    if (stroke) { x.strokeStyle = stroke; x.lineWidth = lineWidth; x.stroke(); }
  }

  /* ---------- Props reused across sets ---------- */
  // Office chair from the emblem: curved back, seat, gas lift and five-star base. Seat height is about .5
  const chairParts = () => memo('chair', () => {
    const back = new T.RoundedBoxGeometry(.46, .62, .075, 5, .036), p = back.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, p.getZ(i) + x * x * .62 - Math.pow((y + .31) / .62, 2) * .13); }
    back.computeVertexNormals();
    const seat = new T.RoundedBoxGeometry(.5, .085, .48, 5, .04), s = seat.attributes.position;
    for (let i = 0; i < s.count; i++) { const x = s.getX(i), z = s.getZ(i); s.setY(i, s.getY(i) + x * x * .28 - Math.max(0, z - .1) * .22); }
    seat.computeVertexNormals();
    const legs = [], wheels = [];
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * Math.PI * 2 + .3;
      legs.push([box(.27, .03, .05, .014), [Math.cos(a) * .14, .085, Math.sin(a) * .14], [0, -a, -.10]]);
      wheels.push([sphere(.034, 14), [Math.cos(a) * .27, .034, Math.sin(a) * .27]]);
    }
    return {
      body: merge([[back, [0, .86, -.22], [-.10, 0, 0]], [seat, [0, .5, .02]], [box(.09, .34, .04, .018), [0, .6, -.255], [-.2, 0, 0]]]),
      frame: merge([[cylinder(.028, .028, .34, 18), [0, .29, 0]], [cylinder(.05, .06, .05, 18), [0, .44, 0]], ...legs, ...wheels,
        [box(.035, .2, .05, .015), [.27, .62, -.02]], [box(.035, .2, .05, .015), [-.27, .62, -.02]], [box(.05, .025, .25, .012), [.27, .725, .02]], [box(.05, .025, .25, .012), [-.27, .725, .02]]])
    };
  });
  function chair(color = C.navy, frame = C.ink) {
    const g = new T.Group(), p = chairParts();
    g.add(mesh(p.body, M.satin(color, {roughness: .5})), mesh(p.frame, M.satin(frame, {roughness: .4, metalness: .25})));
    return g;
  }
  function desk(w = 1.8, d = .72, color = C.navy) {
    const g = new T.Group();
    g.add(mesh(merge([[box(w, .06, d, .025), [0, .72, 0]], [box(.07, .7, d * .86, .02), [-w / 2 + .16, .35, 0]], [box(.07, .7, d * .86, .02), [w / 2 - .16, .35, 0]]]), M.satin(color, {roughness: .46})));
    return g;
  }
  // Pendant lamp. The group origin is the ceiling hook, so rotating it swings the lamp
  function pendant(length = 1, shade = C.goldDark) {
    const g = new T.Group(), profile = [];
    for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI / 2; profile.push([.03 + .29 * Math.sin(a), -.245 * (1 - Math.cos(a))]); }
    const inner = profile.map(([x, y]) => [Math.max(.001, x - .016), y - .012]).reverse();
    const dome = mesh(lathe([...profile, ...inner]), M.metal(shade, .34, {side: T.DoubleSide}), {at: [0, -length, 0]});
    const bulb = mesh(sphere(.105, 22), M.light('#FFD58A', 4.2), {at: [0, -length - .222, 0], cast: false, receive: false});
    g.add(mesh(cylinder(.011, .011, length, 8), M.satin(shade), {at: [0, -length / 2, 0]}), mesh(cylinder(.035, .045, .08, 16), M.satin(shade), {at: [0, -length + .03, 0]}), dome, bulb);
    g.bulb = bulb; g.length = length;
    return g;
  }
  // Map pin from the brand sheet: teal drop with a white eye
  const pinGeometry = () => memo('pin', () => {
    const outer = [], r = .32, n = 34, gap = .95;
    for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + gap + (Math.PI * 2 - gap * 2) * i / n; outer.push([Math.cos(a) * r, .78 + Math.sin(a) * r]); }
    outer.push([.02, .03], [-.02, .03]);
    const hole = []; for (let i = 0; i < 26; i++) { const a = -i / 26 * Math.PI * 2; hole.push([Math.cos(a) * .125, .78 + Math.sin(a) * .125]); }
    return solid([outer, hole], .2, .045, {segments: 4});
  });
  function pin(color = C.teal) {
    const g = new T.Group();
    g.add(mesh(pinGeometry(), M.lacquer(color)), mesh(cylinder(.135, .135, .1, 28), M.satin(C.white), {at: [0, .78, 0], turn: [Math.PI / 2, 0, 0], cast: false}));
    return g;
  }
  // Person token: rounded body and head
  const personParts = () => memo('person', () => merge([
    [lathe([[0, 0], [.15, 0], [.175, .03], [.168, .16], [.13, .34], [.085, .43], [.0, .45]], 28)], [sphere(.112, 24), [0, .585, 0]]]));
  const person = color => mesh(personParts(), M.lacquer(color));
  function coin(r = .2, h = .05) {
    const g = new T.Group();
    g.add(mesh(memo('coin' + r, () => merge([[cylinder(r, r, h, 40)], [new T.TorusGeometry(r * .82, h * .22, 8, 40), [0, h / 2, 0], [Math.PI / 2, 0, 0]], [new T.TorusGeometry(r * .82, h * .22, 8, 40), [0, -h / 2, 0], [Math.PI / 2, 0, 0]], [box(r * .5, h * 1.3, r * .16, .01)], [box(r * .16, h * 1.3, r * .5, .01)]])), M.gold()));
    return g;
  }
  // Shadow-catching floor that lets the light canvas show through
  function floor(radius = 40) {
    const f = new T.Mesh(new T.CircleGeometry(radius, 48), M.shadow());
    f.rotation.x = -Math.PI / 2; f.receiveShadow = true; f.renderOrder = -1;
    return f;
  }

  /* ---------- Motion maths ---------- */
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const outBack = (t, s = 1.6) => { t = clamp(t) - 1; return 1 + t * t * ((s + 1) * t + s); };
  const outCubic = t => 1 - Math.pow(1 - clamp(t), 3);
  const inOut = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  // Progress of item i when n items share one 0–1 state with overlap
  const stagger = (t, i, n, overlap = .7) => { const len = 1 / (1 + (n - 1) * (1 - overlap)); return clamp((t - i * (1 - overlap) * len) / len); };
  function random(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  // Adds GLSL to a lit material and, through depth(), to its shadow pass. uniforms are shared objects {value}
  function patch(material, uniforms, {head = '', begin = '', normal = '', color = '', fragHead = '', emissive = ''}) {
    material.onBeforeCompile = s => {
      Object.assign(s.uniforms, uniforms);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + head)
        .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + normal)
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + begin);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + fragHead)
        .replace('#include <color_fragment>', '#include <color_fragment>\n' + color)
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + emissive);
    };
    material.customProgramCacheKey = () => head + begin + normal + color + emissive;
    return material;
  }
  function depth(uniforms, {head = '', begin = '', fragHead = '', clip = ''}) {
    const m = new T.MeshDepthMaterial();
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, uniforms);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + head).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + begin);
      if (clip) s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + fragHead).replace('void main() {', 'void main() {\n' + clip);
    };
    m.customProgramCacheKey = () => 'depth' + head + begin + clip;
    return m;
  }

  return {C, M, mesh, box, cylinder, sphere, rounded, rect, solid, tube, lathe, merge, weighted, panel, load, images, picture, drawn, text, pill, finish, chair, desk, pendant, pin, person, coin, floor,
    clamp, lerp, smooth, outBack, outCubic, inOut, stagger, random, patch, depth, memo};
})();
