/* Domain-relevant 3D particle sculptures for Muttaka (Coworking Pass).
   Each sample returns [x, y, z, colorId] using stable particle indices so
   WebGL morphs cleanly from one 3D form to the next. */
window.MuttakaForms = (function () {
  const tau = 2 * Math.PI;
  const gold = 1, emerald = 2, rust = 4, navy = 5, bright = 6;

  function line(a, b, t, c) {
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, c];
  }
  function path(pts, t, c) {
    const u = t * (pts.length - 1), k = Math.min(pts.length - 2, Math.floor(u));
    return line(pts[k], pts[k + 1], u - k, c);
  }
  // Wireframe + surface-filled 3D box so forms read as solid architectural volumes
  function solidBox(cx, cy, cz, rx, ry, rz, i, u, v, c, edgeC) {
    if ((i % 5) < 2) {
      const corners = Array.from({length: 8}, (_, k) => [cx + (k & 1 ? rx : -rx), cy + (k & 2 ? ry : -ry), cz + (k & 4 ? rz : -rz)]);
      const edge = Math.floor(u * 12), axis = Math.floor(edge / 4), bits = edge % 4;
      const first = [bits * 2, (bits & 1) + (bits >> 1) * 4, bits][axis];
      return line(corners[first], corners[first + (1 << axis)], u * 12 - edge, edgeC || c);
    }
    const face = i % 6, s = (face & 1) ? 1 : -1;
    const a = (u * 2 - 1), b = (v * 2 - 1);
    if (face < 2) return [cx + a * rx, cy + b * ry, cz + s * rz, c];
    if (face < 4) return [cx + s * rx, cy + a * ry, cz + b * rz, c];
    return [cx + a * rx, cy + s * ry, cz + b * rz, c];
  }
  // Extruded 2D quad with 3D depth (front/back faces + outline edges)
  function quad3D(p0, p1, p2, p3, z0, z1, i, u, v, c) {
    const z = z0 + (z1 - z0) * ((i * 0.37) % 1);
    if ((i % 3) === 0) {
      const pts = [[p0[0], p0[1], z0], [p1[0], p1[1], z0], [p2[0], p2[1], z0], [p3[0], p3[1], z0], [p0[0], p0[1], z0]];
      const edge = path(pts, u, c);
      edge[2] = (i % 6 === 0) ? z0 : (i % 6 === 3 ? z1 : z);
      return edge;
    }
    const ax = p0[0] + (p1[0] - p0[0]) * u, ay = p0[1] + (p1[1] - p0[1]) * u;
    const bx = p3[0] + (p2[0] - p3[0]) * u, by = p3[1] + (p2[1] - p3[1]) * u;
    return [ax + (bx - ax) * v, ay + (by - ay) * v, (i % 2 ? z0 : z1) * 0.7 + z * 0.3, c];
  }
  // Rounded rectangle outline in 3D with depth thickness
  function roundedRect(cx, cy, rx, ry, rad, z0, z1, u, v, c) {
    const seg = Math.floor(u * 8), f = (u * 8) - seg;
    const ix = rx - rad, iy = ry - rad;
    const z = z0 + (z1 - z0) * v;
    if (seg === 0) return [cx - ix + 2 * ix * f, cy + ry, z, c];
    if (seg === 1) { const a = Math.PI / 2 - f * Math.PI / 2; return [cx + ix + rad * Math.cos(a), cy + iy + rad * Math.sin(a), z, c]; }
    if (seg === 2) return [cx + rx, cy + iy - 2 * iy * f, z, c];
    if (seg === 3) { const a = -f * Math.PI / 2; return [cx + ix + rad * Math.cos(a), cy - iy + rad * Math.sin(a), z, c]; }
    if (seg === 4) return [cx + ix - 2 * ix * f, cy - ry, z, c];
    if (seg === 5) { const a = -Math.PI / 2 - f * Math.PI / 2; return [cx - ix + rad * Math.cos(a), cy - iy + rad * Math.sin(a), z, c]; }
    if (seg === 6) return [cx - rx, cy - iy + 2 * iy * f, z, c];
    const a = Math.PI - f * Math.PI / 2;
    return [cx - ix + rad * Math.cos(a), cy + iy + rad * Math.sin(a), z, c];
  }
  // 3D cylinder / pillar along Y
  function pillar(cx, y0, y1, cz, r, u, v, c) {
    const a = u * tau;
    return [cx + r * Math.cos(a), y0 + (y1 - y0) * v, cz + r * Math.sin(a), c];
  }

  // Saudi border & cities shared for Form 5 (isometric map + rising 3D city pillars)
  const saudiBorder = [[34.6,28.1],[35,29.35],[36.1,29.5],[36.8,29.9],[37.5,30],[37,30.5],[38,31.5],[39.2,32.15],[40.4,31.95],[42.1,31.1],[44.7,29.2],[46.55,29.1],[47.5,30],[47.8,29.9],[47.7,28.55],[48.45,28.5],[48.8,27.6],[49.4,27.1],[50.15,26.6],[50.2,26],[50.6,25.45],[50.8,24.75],[51.25,24.55],[51.55,24.27],[52.57,22.95],[55.1,22.63],[55.67,22],[55,20],[52,19],[49,18.63],[47.45,17.1],[46.75,17.23],[45.4,17.33],[44.4,17.43],[43.35,17.46],[43.2,16.65],[42.77,16.4],[42.55,17],[41.7,18],[41.4,19],[40.7,19.8],[39.5,20.9],[39.15,21.4],[39,22.4],[38.45,23.7],[37.5,24.45],[37.2,25.5],[36.65,26],[36.05,27],[35.3,27.6]];
  const saudiCities = [
    {lon: 46.68, lat: 24.71, h: 0.56}, // Riyadh
    {lon: 39.19, lat: 21.49, h: 0.44}, // Jeddah
    {lon: 39.86, lat: 21.39, h: 0.40}, // Makkah
    {lon: 50.10, lat: 26.35, h: 0.46}  // Dammam / Khobar
  ];
  function inSaudi(lon, lat) {
    let hit = false;
    for (let i = 0, j = saudiBorder.length - 1; i < saudiBorder.length; j = i++) {
      const a = saudiBorder[i], b = saudiBorder[j];
      if ((a[1] > lat) !== (b[1] > lat) && lon < (b[0] - a[0]) * (lat - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
    }
    return hit;
  }
  function mapIso(lon, lat, elev) {
    const mx = (lon - 45) * 0.082, my = (lat - 24.1) * 0.093;
    // Tilt map back into a 3D isometric table plane with Y as elevation
    return [mx * 0.94, my * 0.52 - 0.14 + elev, my * 0.62];
  }

  // Deterministic 11x11 QR pattern (3 unmistakable finder squares + crisp data modules)
  const qrCells = [];
  (function buildQR() {
    const N = 11;
    function inFinder(r, c, fr, fc) {
      const dr = r - fr, dc = c - fc;
      if (dr < 0 || dr > 4 || dc < 0 || dc > 4) return false;
      if (dr === 0 || dr === 4 || dc === 0 || dc === 4) return true;
      return dr === 2 && dc === 2;
    }
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        const f1 = inFinder(r, c, 0, 0), f2 = inFinder(r, c, 0, N - 5), f3 = inFinder(r, c, N - 5, 0);
        const quiet = (r <= 5 && c <= 5) || (r <= 5 && c >= N - 6) || (r >= N - 6 && c <= 5);
        if (f1 || f2 || f3) qrCells.push([c, r, true]);
        else if (!quiet && ((r * 7 + c * 13 + r * c) % 3 === 0 || (r === 6 && c % 2 === 0))) qrCells.push([c, r, false]);
      }
    }
  })();

  let emblemPts;
  function emblem() {
    if (emblemPts) return emblemPts;
    const W = 768, H = 360, baseY = 204;
    const font = '800 205px Tajawal, "Traditional Arabic", "Segoe UI", serif';
    // Render base letters ('متكأ') cleanly without tashkeel so the two dots of ت stay crisp
    const base = document.createElement('canvas'); base.width = W; base.height = H;
    const bctx = base.getContext('2d');
    bctx.direction = 'rtl'; bctx.textAlign = 'center'; bctx.textBaseline = 'middle';
    bctx.font = font;
    bctx.fillText('متكأ', W / 2, baseY);

    // Extract 100% intact diacritics using 'ب' (identical skeleton to 'ت' with no upper dots)
    // so the shadda bottom curve is never clipped by the two dots of 'ت'
    const refBase = document.createElement('canvas'); refBase.width = W; refBase.height = H;
    const rbctx = refBase.getContext('2d');
    rbctx.direction = 'rtl'; rbctx.textAlign = 'center'; rbctx.textBaseline = 'middle';
    rbctx.font = font;
    rbctx.fillText('مبكأ', W / 2, baseY);

    const full = document.createElement('canvas'); full.width = W; full.height = H;
    const fctx = full.getContext('2d');
    fctx.direction = 'rtl'; fctx.textAlign = 'center'; fctx.textBaseline = 'middle';
    fctx.font = font;
    fctx.fillText('مُبَّكَأ', W / 2, baseY);

    const rbData = rbctx.getImageData(0, 0, W, H).data;
    const fData = fctx.getImageData(0, 0, W, H).data;
    const marks = document.createElement('canvas'); marks.width = W; marks.height = H;
    const mctx = marks.getContext('2d');
    const mImg = mctx.createImageData(W, H);
    for (let i = 0; i < rbData.length; i += 4) {
      const a = Math.max(0, fData[i + 3] - rbData[i + 3]);
      if (a > 60) {
        mImg.data[i] = 0; mImg.data[i + 1] = 0; mImg.data[i + 2] = 0; mImg.data[i + 3] = a;
      }
    }
    mctx.putImageData(mImg, 0, 0);

    // Composite clean base letters ('متكأ') + intact diacritics:
    // lift the shadda + fatha column over 'ت' cleanly above the two dots, while keeping 'ُ' and 'َ' balanced
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    ctx.drawImage(base, 0, 0);
    const tLeft = 362, tRight = 465;
    ctx.drawImage(marks, 0, 0, tLeft, H, 0, -10, tLeft, H);
    ctx.drawImage(marks, tLeft, 0, tRight - tLeft, H, tLeft, -54, tRight - tLeft, H);
    ctx.drawImage(marks, tRight, 0, W - tRight, H, tRight, -10, W - tRight, H);

    const bytes = ctx.getImageData(0, 0, W, H).data;
    emblemPts = [];
    for (let y = 0; y < H; y += 2) {
      for (let x = 0; x < W; x += 2) {
        if (bytes[(y * W + x) * 4 + 3] > 110) emblemPts.push([(x - W / 2) / 275, (H / 2 - y) / 245]);
      }
    }
    return emblemPts;
  }

  function sample(id, i, u, v, w) {
    const t = u * tau, n = i % 20;

    switch (id) {
      // 1: Muttaka 3D Architectural Workspace Mark (navy left wall + emerald roof + gold arch + lamp + desk & chair)
      case 1: {
        if (n < 4) {
          // Left navy wall wing (sloped top like the Muttaka 'M')
          return quad3D([-0.64, -0.44], [-0.64, 0.38], [0.06, 0.14], [-0.30, -0.44], -0.16, 0.14, i, u, v, navy);
        }
        if (n < 8) {
          // Back emerald angled roof wing rising toward top-right peak
          return quad3D([-0.14, 0.24], [0.62, 0.62], [0.62, -0.44], [0.46, -0.44], -0.22, -0.04, i, u, v, emerald);
        }
        if (n < 12) {
          // Front golden inner archway (sloped top beam + right vertical column)
          if (i % 2 === 0) return quad3D([-0.26, 0.06], [0.48, 0.34], [0.48, 0.18], [-0.26, -0.06], 0.02, 0.20, i, u, v, gold);
          return quad3D([0.28, 0.24], [0.48, 0.32], [0.48, -0.44], [0.28, -0.44], 0.02, 0.20, i, u, v, gold);
        }
        if (n < 14) {
          // Hanging pendant lamp inside the archway
          if (i % 3 === 0) return line([0.02, 0.16, 0.05], [0.02, -0.01, 0.05], u, gold);
          const ang = u * Math.PI;
          const rad = 0.095 * Math.sin(ang);
          return [0.02 + rad * Math.cos(v * tau), -0.04 + 0.05 * Math.cos(ang), 0.05 + rad * Math.sin(v * tau), gold];
        }
        // Bold 3D workspace desk + office chair centered clearly inside the archway
        if (n < 17) {
          const part = i % 3;
          if (part === 0) return solidBox(-0.02, -0.23, 0.05, 0.25, 0.026, 0.11, i, u, v, navy, navy);
          const sx = part === 1 ? -0.23 : 0.19;
          return solidBox(sx, -0.34, 0.05, 0.024, 0.11, 0.09, i, u, v, navy, navy);
        }
        // Crisp emerald/navy office chair (backrest, seat, stem, 5-star base)
        const cpart = i % 4;
        if (cpart === 0) return solidBox(0.05, -0.17, 0.09, 0.075, 0.095, 0.022, i, u, v, emerald, navy);
        if (cpart === 1) return solidBox(0.04, -0.29, 0.11, 0.085, 0.024, 0.07, i, u, v, emerald, navy);
        if (cpart === 2) return solidBox(0.04, -0.36, 0.11, 0.016, 0.06, 0.016, i, u, v, navy, navy);
        return solidBox(0.04, -0.43, 0.11, 0.10, 0.014, 0.06, i, u, v, navy, navy);
      }

      // 2: 3D Heavy Padlock (Vendor Lock-in & rigid contracts)
      case 2: {
        if (n < 7) {
          // Thick 3D U-shaped steel shackle arch + vertical legs
          if (u < 0.65) {
            const ang = (u / 0.65) * Math.PI;
            const tubeA = v * tau, tr = 0.048;
            const R = 0.27;
            return [(R + tr * Math.cos(tubeA)) * Math.cos(ang), 0.22 + (R + tr * Math.cos(tubeA)) * Math.sin(ang), tr * Math.sin(tubeA), navy];
          }
          const side = (i % 2 ? 1 : -1) * 0.27;
          const yy = 0.06 + ((u - 0.65) / 0.35) * 0.16;
          return [side + 0.048 * Math.cos(v * tau), yy, 0.048 * Math.sin(v * tau), navy];
        }
        if (n < 17) {
          // Solid 3D padlock body with clear front keyhole recess
          const p = solidBox(0, -0.20, 0, 0.44, 0.32, 0.15, i, u, v, rust, navy);
          const inCircle = (p[0] * p[0] + (p[1] + 0.13) * (p[1] + 0.13)) < 0.0075;
          const inSlot = Math.abs(p[0]) < 0.044 && p[1] < -0.13 && p[1] > -0.35;
          if (p[2] > 0.12 && (inCircle || inSlot)) {
            return [p[0] * 1.08, p[1], 0.155, navy];
          }
          return p;
        }
        // Single crisp golden keyhole silhouette on the front face only (no double-vision in 3D)
        const z = 0.165;
        if (i % 3 !== 0) {
          return [0.084 * Math.cos(t), -0.13 + 0.084 * Math.sin(t), z, gold];
        }
        return path([[-0.036, -0.20, z], [-0.054, -0.35, z], [0.054, -0.35, z], [0.036, -0.20, z]], u, gold);
      }

      // 3: 3D Universal Key + Smart Access Pass Card (Solution: One key for all workspaces)
      case 3: {
        if (n < 10) {
          // 3D Smart Access Pass Card (slightly behind at z=-0.10)
          if (n < 4) return roundedRect(-0.08, 0.06, 0.56, 0.35, 0.08, -0.15, -0.07, u, v, emerald);
          if (n < 6) {
            // Soft card surface fill
            return [-0.08 + (u * 2 - 1) * 0.52, 0.06 + (v * 2 - 1) * 0.31, -0.11 + (w - 0.5) * 0.03, navy];
          }
          if (n < 8) {
            // Gold smart chip on upper-right of card
            return solidBox(0.28, 0.18, -0.06, 0.085, 0.065, 0.015, i, u, v, gold, gold);
          }
          // Contactless NFC waves + card stripes
          if (i % 2 === 0) {
            const ringIdx = (i % 3), r = 0.07 + ringIdx * 0.045;
            const ang = -0.65 + u * 1.3;
            return [-0.40 + r * Math.cos(ang), 0.18 + r * Math.sin(ang), -0.06, bright];
          }
          const ly = (i % 4 === 1) ? -0.12 : -0.19;
          return line([-0.46, ly, -0.06], [0.04, ly, -0.06], u, emerald);
        }
        // Bold 3D Golden Master Key floating in front (z = +0.16), tilted 22 deg
        let kx, ky, kz;
        if (n < 14) {
          // Circular key bow (3D torus ring)
          const R = 0.19, tr = 0.036, a = u * tau, b = v * tau;
          kx = -0.40 + (R + tr * Math.cos(b)) * Math.cos(a);
          ky = (R + tr * Math.cos(b)) * Math.sin(a);
          kz = tr * Math.sin(b);
        } else if (n < 18) {
          // 3D key blade shaft
          const p = solidBox(0.14, 0, 0, 0.36, 0.038, 0.028, i, u, v, gold, gold);
          kx = p[0]; ky = p[1]; kz = p[2];
        } else {
          // Crisp key teeth near tip
          const tooth = i % 3;
          const tx = tooth === 0 ? 0.28 : (tooth === 1 ? 0.37 : 0.45);
          const th = tooth === 1 ? 0.065 : 0.105;
          const p = solidBox(tx, -0.038 - th * 0.5, 0, 0.032, th * 0.5, 0.025, i, u, v, gold, bright);
          kx = p[0]; ky = p[1]; kz = p[2];
        }
        // Tilt key diagonally and lift forward in Z
        const c2 = Math.cos(-0.34), s2 = Math.sin(-0.34);
        return [kx * c2 - ky * s2 + 0.08, kx * s2 + ky * c2 - 0.12, kz + 0.16, (n >= 18 ? bright : gold)];
      }

      // 4: 3D Connected Office Buildings + Central Muttaka Network Hub (B2B2C Ecosystem)
      case 4: {
        if (n < 4) {
          // Left office building (Coworking space A)
          const p = solidBox(-0.56, -0.10, 0.08, 0.16, 0.34, 0.16, i, u, v, navy, navy);
          if (i % 7 === 0) return [-0.56 + (u * 2 - 1) * 0.13, -0.34 + (i % 5) * 0.12, 0.25, gold]; // lit floor bands
          return p;
        }
        if (n < 9) {
          // Central tall iconic coworking tower
          const p = solidBox(0, 0.02, -0.08, 0.19, 0.46, 0.19, i, u, v, navy, emerald);
          if (i % 6 === 0) return [(u * 2 - 1) * 0.15, -0.34 + (i % 7) * 0.12, 0.12, gold];
          return p;
        }
        if (n < 13) {
          // Right office building (Coworking space B)
          const p = solidBox(0.56, -0.14, 0.08, 0.16, 0.30, 0.16, i, u, v, navy, navy);
          if (i % 7 === 0) return [0.56 + (u * 2 - 1) * 0.13, -0.34 + (i % 4) * 0.12, 0.25, gold];
          return p;
        }
        if (n < 16) {
          // Ground platform ring unifying the workspace network
          const r = 0.72 + (v - 0.5) * 0.08;
          return [r * Math.cos(t), -0.45, r * 0.52 * Math.sin(t), emerald];
        }
        // Glowing parabolic 3D connection arcs bridging rooftop to rooftop
        const arc = i % 3;
        const x0 = arc === 0 ? -0.56 : (arc === 1 ? 0 : -0.56);
        const x1 = arc === 0 ? 0 : (arc === 1 ? 0.56 : 0.56);
        const y0 = arc === 0 ? 0.25 : (arc === 1 ? 0.49 : -0.42);
        const y1 = arc === 0 ? 0.49 : (arc === 1 ? 0.17 : -0.42);
        const z0 = arc === 0 ? 0.08 : (arc === 1 ? -0.08 : 0.08);
        const z1 = arc === 0 ? -0.08 : (arc === 1 ? 0.08 : 0.08);
        const archH = arc === 2 ? 0.24 : 0.26;
        const ax = x0 + (x1 - x0) * u;
        const az = z0 + (z1 - z0) * u + (arc === 2 ? 0.28 * Math.sin(u * Math.PI) : 0);
        const ay = y0 + (y1 - y0) * u + archH * Math.sin(u * Math.PI);
        return [ax, ay, az, bright];
      }

      // 5: 3D Isometric Saudi Arabia Map + Rising 3D City Growth Pillars (Market Study)
      case 5: {
        if (n < 8) {
          // 4 tall glowing 3D city pillars rising from Riyadh, Jeddah, Makkah, Dammam
          const city = saudiCities[i % 4];
          const base = mapIso(city.lon, city.lat, 0);
          if (i % 5 === 0) {
            // Glowing base halo ring on the map
            const rr = 0.065 + v * 0.035;
            return [base[0] + rr * Math.cos(t), base[1] + 0.01, base[2] + rr * Math.sin(t), gold];
          }
          if (i % 9 === 0) {
            // Floating beacon crown at top of pillar
            const rr = 0.048 * Math.sqrt(v);
            return [base[0] + rr * Math.cos(t), base[1] + city.h + 0.02, base[2] + rr * Math.sin(t), bright];
          }
          return pillar(base[0], base[1], base[1] + city.h, base[2], 0.034, u, v, (i % 4 === 0 ? bright : emerald));
        }
        if (n < 12) {
          // Crisp golden border outline of Saudi Arabia tilted in 3D isometric plane
          const idx = i % saudiBorder.length, a = saudiBorder[idx], b = saudiBorder[(idx + 1) % saudiBorder.length];
          const p = mapIso(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, 0);
          return [p[0], p[1], p[2], gold];
        }
        // Deterministic interior Saudi map fill in isometric 3D
        let lon = 34.6 + u * 21.1, lat = 16.4 + v * 15.8;
        if (!inSaudi(lon, lat)) {
          const idx = i % saudiBorder.length, a = saudiBorder[idx], b = saudiBorder[(idx + 1) % saudiBorder.length];
          lon = 45 + (a[0] + (b[0] - a[0]) * w - 45) * Math.sqrt(u);
          lat = 24.1 + (a[1] + (b[1] - a[1]) * w - 24.1) * Math.sqrt(u);
        }
        const p = mapIso(lon, lat, 0);
        return [p[0], p[1], p[2], 0];
      }

      // 6: 3D Smartphone + Floating QR Check-in Code (User Experience: Customer Journey)
      case 6: {
        if (n < 7) {
          // Sleek 3D Smartphone outer housing & bezel
          if (n < 4) return roundedRect(0, 0, 0.36, 0.64, 0.09, -0.05, 0.04, u, v, navy);
          if (n < 6) return roundedRect(0, 0, 0.31, 0.58, 0.06, 0.04, 0.045, u, v, emerald);
          // Dynamic Island + bottom home bar
          if (i % 2 === 0) return solidBox(0, 0.51, 0.05, 0.08, 0.018, 0.008, i, u, v, navy, navy);
          return line([-0.11, -0.53, 0.05], [0.11, -0.53, 0.05], u, navy);
        }
        if (n < 18) {
          // Crisp 3D QR Code Matrix floating cleanly in front of the phone screen (z = +0.16)
          const cell = qrCells[i % qrCells.length];
          const step = 0.046;
          const cx = (cell[0] - 5) * step;
          const cy = (5 - cell[1]) * step + 0.02;
          const col = cell[2] ? navy : emerald;
          return [cx + (u - 0.5) * step * 0.84, cy + (v - 0.5) * step * 0.84, 0.16 + (w - 0.5) * 0.03, col];
        }
        // Subtle glowing QR corner scan brackets + button bar below QR
        if (i % 3 === 0) {
          return roundedRect(0, -0.37, 0.22, 0.055, 0.03, 0.07, 0.08, u, v, gold);
        }
        const corner = i % 4, sx = (corner & 1) ? 1 : -1, sy = (corner & 2) ? 1 : -1;
        return path([[sx * 0.22, sy * 0.31 + 0.02, 0.18], [sx * 0.31, sy * 0.31 + 0.02, 0.18], [sx * 0.31, sy * 0.22 + 0.02, 0.18]], u, bright);
      }

      // 7: 3D Open Laptop + Rising Live Occupancy Bars (User Experience: Partner Operations)
      case 7: {
        if (n < 6) {
          // Open Laptop Screen Lid (tilted slightly back at top)
          const p = solidBox(0, 0.14, -0.14, 0.62, 0.36, 0.022, i, u, v, navy, navy);
          p[2] -= (p[1] + 0.22) * 0.14; // natural open-lid tilt
          return p;
        }
        if (n < 11) {
          // Horizontal Laptop Keyboard Deck extending toward viewer + flat X-Z trackpad
          const deck = solidBox(0, -0.25, 0.14, 0.66, 0.022, 0.28, i, u, v, navy, navy);
          if (i % 6 === 0) {
            const row = i % 4;
            return [-0.52 + u * 1.04, -0.22, -0.04 + row * 0.055, gold];
          }
          if (i % 11 === 0) {
            return path([[-0.15, -0.22, 0.22], [0.15, -0.22, 0.22], [0.15, -0.22, 0.36], [-0.15, -0.22, 0.36], [-0.15, -0.22, 0.22]], u, emerald);
          }
          return deck;
        }
        if (n < 18) {
          // 5 Rising 3D Occupancy Bar Columns emerging out of the laptop screen
          const bar = i % 5;
          const heights = [0.16, 0.26, 0.22, 0.38, 0.50];
          const h = heights[bar];
          const bx = -0.38 + bar * 0.19;
          const col = bar >= 3 ? bright : (bar === 2 ? emerald : gold);
          return solidBox(bx, -0.12 + h * 0.5, 0.02, 0.058, h * 0.5, 0.058, i, u, v, col, col);
        }
        // Crisp emerald growth arrow arcing above the occupancy bars
        return path([[-0.42, 0.14, 0.08], [-0.18, 0.24, 0.08], [0.04, 0.22, 0.08], [0.42, 0.48, 0.08], [0.32, 0.48, 0.08], [0.42, 0.48, 0.08], [0.40, 0.38, 0.08]], u, bright);
      }

      // 8: 3D Arabic Calligraphy Emblem (مُتَّكَأ) for Closing / Team
      default: {
        const pts = emblem(), p = pts[Math.floor(u * pts.length)];
        return [p[0], p[1], (w - 0.5) * 0.14, n < 8 ? emerald : (n < 14 ? navy : gold)];
      }
    }
  }
  return {sample};
})();
