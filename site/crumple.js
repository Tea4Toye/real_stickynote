// Copied from the app: src/renderer/crumple.js. Edit it there.
// Paper crumple: the real note is snapshotted, cut into an irregular triangle mesh and squeezed into a ball.
//
// How paper actually crumples (Witten, "Stress focusing in elastic sheets"): the sheet barely stretches, so the
// squeeze goes into a network of straight ridges that meet at sharp points, with flat facets in between. Each facet
// catches the light at its own angle, which is what makes a crumpled ball read as paper. So this models exactly that:
// flat triangles (facets), vertices pushed in and out of the plane (ridges and points), lit per facet. The edges go
// first, the way hands squeeze a sheet from the outside in, and the ball tumbles slightly as it tightens.
//
// Canvas 2D only (no WebGL), so it runs the same with software rendering. One canvas, about 45 frames, then it's gone.

const rand = seed => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeInOut = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeIn = t => t * t * t;

/** Makes the paper texture: the snapshot clipped to the note's rounded shape, or a plain sheet if there's no snapshot. */
export async function paperTexture({ dataUrl, width, height, radius = 26, color = '#fbe593', text = '' }) {
  const dpr = Math.max(1, window.devicePixelRatio || 1);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  ctx.beginPath(); ctx.roundRect(0, 0, width, height, radius); ctx.clip();
  let drawn = false;
  if (dataUrl) {
    try {
      const img = new Image(); img.src = dataUrl; await img.decode();
      ctx.drawImage(img, 0, 0, width, height); drawn = true;
    } catch { /* fall through to the plain sheet */ }
  }
  if (!drawn) {
    ctx.fillStyle = color; ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = 'rgba(38,40,31,.85)'; ctx.font = '18px "Segoe Print", cursive';
    ctx.fillText(String(text).slice(0, 26), 18, 64);
  }
  return { canvas, dpr, width, height };
}

/**
 * Plays the crumple over `rect` (viewport CSS pixels). Resolves when the ball has gone.
 * `backColor` is the colour of the paper's back, seen when a facet folds over.
 */
export function crumple(texture, rect, { duration = 900, backColor = '#f3d97a', seed = Date.now(), drop = 22 } = {}) {
  const random = rand(seed >>> 0 || 1);
  const dpr = texture.dpr;
  const W = rect.width, H = rect.height, cx = rect.x + W / 2, cy = rect.y + H / 2;
  const canvas = document.createElement('canvas');
  canvas.className = 'crumple-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.width = Math.round(innerWidth * dpr); canvas.height = Math.round(innerHeight * dpr);
  canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:2147483000;';
  document.body.append(canvas);
  const ctx = canvas.getContext('2d');

  // Mesh: an irregular grid, so ridges don't line up like graph paper.
  const cols = 13, rows = clamp(Math.round(cols * H / W), 7, 18);
  const maxD = Math.hypot(W / 2, H / 2);
  const R = 0.19 * Math.sqrt(W * H); // ball radius: the sheet ends up about a third of its width across
  const verts = [];
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) {
    const edge = i === 0 || j === 0 || i === cols || j === rows;
    const jx = edge && (i === 0 || i === cols) ? 0 : (random() - 0.5) * 0.55;
    const jy = edge && (j === 0 || j === rows) ? 0 : (random() - 0.5) * 0.55;
    const u = clamp((i + jx) / cols), v = clamp((j + jy) / rows);
    const x = (u - 0.5) * W, y = (v - 0.5) * H;
    const d = Math.hypot(x, y) / maxD, theta = Math.atan2(y, x) + (random() - 0.5) * 0.5;
    // Wrap the sheet round a lumpy ball: the middle faces you, the corners end up round the back.
    const phi = clamp(d * Math.PI * 0.94 + (random() - 0.5) * 0.35, 0, Math.PI);
    const lump = 0.8 + random() * 0.3;
    verts.push({
      u, v, x, y, d,
      tx: Math.sin(phi) * Math.cos(theta) * R * lump,
      ty: Math.sin(phi) * Math.sin(theta) * R * lump,
      tz: Math.cos(phi) * R * lump,
      ridge: (random() * 2 - 1),          // in or out of the plane: alternating signs make ridges and points
      delay: Math.pow(1 - d, 1.4) * 0.5 + random() * 0.06, // edges fold in first; the middle holds until halfway
      px: 0, py: 0, pz: 0, sx: 0, sy: 0,
    });
  }
  const tris = [];
  const at = (i, j) => j * (cols + 1) + i;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    // Alternate the diagonal so creases run both ways.
    if ((i + j) % 2) { tris.push([at(i, j), at(i + 1, j), at(i + 1, j + 1)], [at(i, j), at(i + 1, j + 1), at(i, j + 1)]); }
    else { tris.push([at(i, j), at(i + 1, j), at(i, j + 1)], [at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]); }
  }
  // Each triangle's source (texture) basis is fixed, so invert it once.
  const tw = texture.canvas.width, th = texture.canvas.height;
  for (const t of tris) {
    const [a, b, c] = t.map(k => verts[k]);
    const s0x = a.u * tw, s0y = a.v * th, s1x = b.u * tw - s0x, s1y = b.v * th - s0y, s2x = c.u * tw - s0x, s2y = c.v * th - s0y;
    const det = s1x * s2y - s2x * s1y || 1e-6;
    t.inv = [s2y / det, -s1y / det, -s2x / det, s1x / det];
    t.s0 = [s0x, s0y];
    const minX = Math.min(a.u, b.u, c.u) * tw, minY = Math.min(a.v, b.v, c.v) * th;
    t.src = [Math.max(0, Math.floor(minX) - 2), Math.max(0, Math.floor(minY) - 2)];
    t.src.push(Math.min(tw - t.src[0], Math.ceil(Math.max(a.u, b.u, c.u) * tw - minX) + 4), Math.min(th - t.src[1], Math.ceil(Math.max(a.v, b.v, c.v) * th - minY) + 4));
    t.shade = 0.85 + random() * 0.3; // paper fibres: each facet is a touch different
  }

  const light = (() => { const l = [-0.45, -0.6, 0.66]; const n = Math.hypot(...l); return l.map(x => x / n); })();
  const restLight = light[2];
  const F = 900; // perspective
  const spinZ = (random() < 0.5 ? -1 : 1) * (0.35 + random() * 0.25);

  return new Promise(resolve => {
    const start = performance.now();
    let frame;
    const draw = now => {
      const T = clamp((now - start) / duration);
      // Phases: a quick lift (0-10%); the squeeze in beats (5-78%), edges first, then the middle packs in;
      // then the finished ball drops a little, shrinks and fades (78-100%).
      const lift = Math.sin(clamp(T / 0.12) * Math.PI) * 0.035;
      let s = clamp((T - 0.05) / 0.73);
      s = 1 - Math.pow(1 - s, 1.35);
      s = clamp(s + 0.03 * Math.sin(s * Math.PI * 6) * (1 - s)); // three squeezes, like hands working the sheet
      const gone = Math.pow(clamp((T - 0.78) / 0.22), 1.5);
      const scale = (1 + lift) * (1 - 0.6 * gone);
      const rotY = 0.55 * s, rotX = -0.35 * s, rotZ = spinZ * s;
      const cyz = Math.cos(rotY), syz = Math.sin(rotY), cxz = Math.cos(rotX), sxz = Math.sin(rotX), czz = Math.cos(rotZ), szz = Math.sin(rotZ);
      const offY = drop * gone - 6 * Math.sin(clamp(T / 0.2) * Math.PI);

      for (const p of verts) {
        const k = easeInOut(clamp((s - p.delay) / (1 - p.delay)));
        const bend = Math.sin(k * Math.PI);
        // The sheet curls up toward you as its edges fold in, and ridges pop in and out on the way.
        let x = p.x + (p.tx - p.x) * k;
        let y = p.y + (p.ty - p.y) * k;
        let z = p.tz * k + bend * (p.d * R * 1.1 + p.ridge * R * 0.32);
        x += p.ridge * bend * R * 0.12; y -= p.ridge * bend * R * 0.08;
        // Tumble the whole sheet a little.
        let x1 = x * cyz + z * syz, z1 = -x * syz + z * cyz;
        let y1 = y * cxz - z1 * sxz, z2 = y * sxz + z1 * cxz;
        const x2 = x1 * czz - y1 * szz, y2 = x1 * szz + y1 * czz;
        p.px = x2 * scale; p.py = y2 * scale; p.pz = z2 * scale;
        const persp = F / (F - p.pz);
        p.sx = cx + p.px * persp; p.sy = cy + offY + p.py * persp;
      }

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.globalAlpha = 1 - gone;

      // A soft contact shadow that tightens with the ball.
      let minX = Infinity, maxX = -Infinity, maxY = -Infinity;
      for (const p of verts) { if (p.sx < minX) minX = p.sx; if (p.sx > maxX) maxX = p.sx; if (p.sy > maxY) maxY = p.sy; }
      const sw = Math.max(1, (maxX - minX) * 0.5) || 1;
      if (Number.isFinite(maxY) && Number.isFinite(sw)) {
      ctx.setTransform(dpr, 0, 0, dpr * 0.32, 0, 0);
      const g = ctx.createRadialGradient(cx, (maxY + 4) / 0.32, 0, cx, (maxY + 4) / 0.32, sw);
      g.addColorStop(0, `rgba(38,40,31,${0.22 * (0.4 + s * 0.6)})`); g.addColorStop(1, 'rgba(38,40,31,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, (maxY + 4) / 0.32, sw, 0, Math.PI * 2); ctx.fill();
      }

      for (const t of tris) t.z = (verts[t[0]].pz + verts[t[1]].pz + verts[t[2]].pz) / 3;
      tris.sort((a, b) => a.z - b.z);
      for (const t of tris) {
        const a = verts[t[0]], b = verts[t[1]], c = verts[t[2]];
        // Facet normal in 3D for lighting; screen winding tells front from back.
        const e1x = b.px - a.px, e1y = b.py - a.py, e1z = b.pz - a.pz, e2x = c.px - a.px, e2y = c.py - a.py, e2z = c.pz - a.pz;
        let nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x;
        const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
        const area = (b.sx - a.sx) * (c.sy - a.sy) - (c.sx - a.sx) * (b.sy - a.sy);
        const front = area > 0;
        if (nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
        const lit = clamp(nx * light[0] + ny * light[1] + nz * light[2], 0, 1) * (1 + (t.shade - 1) * s);
        const depth = clamp((R - t.z) / (2 * R)) * 0.18 * s;
        // Grow each facet a hair about its centre so neighbours overlap and no seams show.
        const mx = (a.sx + b.sx + c.sx) / 3, my = (a.sy + b.sy + c.sy) / 3;
        const grow = (p, k) => k ? my + (p.sy - my) * 1.04 + Math.sign(p.sy - my) * 0.35 : mx + (p.sx - mx) * 1.04 + Math.sign(p.sx - mx) * 0.35;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.beginPath(); ctx.moveTo(grow(a, 0), grow(a, 1)); ctx.lineTo(grow(b, 0), grow(b, 1)); ctx.lineTo(grow(c, 0), grow(c, 1)); ctx.closePath();
        if (front) {
          ctx.save(); ctx.clip();
          // Affine map from texture pixels to the screen: M = [dst basis] x inverse([src basis]).
          const d1x = b.sx - a.sx, d1y = b.sy - a.sy, d2x = c.sx - a.sx, d2y = c.sy - a.sy;
          const [i00, i01, i10, i11] = t.inv;
          const ma = d1x * i00 + d2x * i01, mb = d1y * i00 + d2y * i01, mc = d1x * i10 + d2x * i11, md = d1y * i10 + d2y * i11;
          const me = a.sx - ma * t.s0[0] - mc * t.s0[1], mf = a.sy - mb * t.s0[0] - md * t.s0[1];
          ctx.setTransform(ma * dpr, mb * dpr, mc * dpr, md * dpr, me * dpr, mf * dpr);
          const [sx, sy, sw2, sh2] = t.src;
          if (sw2 > 0 && sh2 > 0) ctx.drawImage(texture.canvas, sx, sy, sw2, sh2, sx, sy, sw2, sh2);
          ctx.restore();
        } else {
          ctx.fillStyle = backColor; ctx.fill();
        }
        // Light and shadow per facet: brighter than flat paper is a highlight, darker is a crease in shade.
        const delta = (lit - restLight) * Math.min(1, s * 2.2);
        const dark = Math.max(0, -delta) * 0.75 + depth, bright = Math.max(0, delta) * 0.9;
        if (dark > 0.01) { ctx.fillStyle = `rgba(52,40,18,${Math.min(0.55, dark)})`; ctx.fill(); }
        if (bright > 0.01) { ctx.fillStyle = `rgba(255,255,255,${Math.min(0.5, bright)})`; ctx.fill(); }
        // Fold lines: faint dark-light pairs along the ridges once the sheet is well creased.
        if (s > 0.25 && Math.abs(delta) > 0.18) { ctx.strokeStyle = `rgba(60,45,20,${0.12 * s})`; ctx.lineWidth = 0.6; ctx.stroke(); }
      }
      if (T < 1) frame = requestAnimationFrame(draw);
      else { canvas.remove(); resolve(); }
    };
    frame = requestAnimationFrame(draw);
  });
}
