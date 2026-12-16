'use strict';

// Orthographic 3-D model. World coordinates are right, up, towards the reader.

// The same depth buffer covers panels, pins, paper, shaft and crank.

function createMachine() {
  const canvas = $('machine3d'), ctx = canvas.getContext('2d');
  const tau = Math.PI * 2, rad = Math.PI / 180, sin = Math.sin, cos = Math.cos;
  const parts = [];
  let part;
  function group(y = 0, z = 0, handle = false) {
    part = { y, z, angle: 0, faces: [], points: [], projected: [], handle, shown: true };
    parts.push(part);
    return part;
  }
  function paint(rgb, metal = 0) {
    return { r: rgb >> 16 & 255, g: rgb >> 8 & 255, b: rgb & 255, metal };
  }
  function texture(w, h, paintFn) {
    const surface = document.createElement('canvas');
    surface.width = w;
    surface.height = h;
    const brush = surface.getContext('2d', { willReadFrequently: true });
    const mat = { w, h, metal: 0, update(fn) {
        brush.save();
        fn(brush, w, h);
        brush.restore();
        mat.data = new Uint32Array(brush.getImageData(0, 0, w, h).data.buffer);
      } };
    mat.update(paintFn);
    return mat;
  }
  function vertex(p, u, v) {
    const i = part.points.length;
    part.points.push(p);
    part.projected.push([0, 0, 0, u, v]);
    return i;
  }
  function quad(a, b, c, d, mat) {
    const i = vertex(a, 0, 0), j = vertex(b, 1, 0), k = vertex(c, 1, 1), l = vertex(d, 0, 1);
    part.faces.push([i, j, k, mat], [i, k, l, mat]);
  }
  // Box material order is front, right, top, back, left, bottom.
  function box(x, y, z, w, h, d, mat) {
    const a = x - w / 2, b = x + w / 2, c = y + h / 2, e = y - h / 2, f = z + d / 2, g = z - d / 2;
    const m = n => Array.isArray(mat) ? (mat[n] || mat[0]) : mat;
    quad([a, c, f], [b, c, f], [b, e, f], [a, e, f], m(0));
    quad([b, c, f], [b, c, g], [b, e, g], [b, e, f], m(1));
    quad([a, c, g], [b, c, g], [b, c, f], [a, c, f], m(2));
    quad([b, c, g], [a, c, g], [a, e, g], [b, e, g], m(3));
    quad([a, c, g], [a, c, f], [a, e, f], [a, e, g], m(4));
    quad([a, e, f], [b, e, f], [b, e, g], [a, e, g], m(5));
  }
  // Revolve a radius profile along x, y, or z. Profile coordinates run along the axis.
  function lathe(axis, x, y, z, profile, mat, count = 24) {
    const rings = [];
    for (const [offset, r] of profile) {
      const ring = [];
      for (let i = 0; i < count; i++) {
        const t = tau * i / count, a = r * cos(t), b = r * sin(t);
        const p = axis === 0 ? [x + offset, y + a, z + b] : axis === 1 ? [x + a, y + offset, z + b] : [x + a, y + b, z + offset];
        ring.push(vertex(p, 0, 0));
      }
      rings.push(ring);
    }
    for (let j = 1; j < rings.length; j++) {
      const a = rings[j - 1], b = rings[j];
      for (let i = 0; i < count; i++) {
        const k = (i + 1) % count;
        part.faces.push([a[i], b[i], b[k], mat], [a[i], b[k], a[k], mat]);
      }
    }
    for (const ring of [rings[0], rings[rings.length - 1]]) {
      for (let j = 1; j < count - 1; j++)
        part.faces.push([ring[0], ring[j], ring[j + 1], mat]);
    }
  }
  function cylinder(axis, x, y, z, r, h, mat, n) {
    lathe(axis, x, y, z, [[-h / 2, r], [h / 2, r]], mat, n);
  }
  function atAngle(x, y, z, rotation, fn) {
    const start = part.points.length;
    fn();
    for (let i = start; i < part.points.length; i++) {
      const p = part.points[i], a = p[1], b = p[2];
      p[0] += x;
      p[1] = y + a * cos(rotation) - b * sin(rotation);
      p[2] = z + a * sin(rotation) + b * cos(rotation);
    }
  }
  let W, H, frame, pixels, depth, hit, scale;
  const rgb = (r, g, b) => 0xff000000 | (Math.min(255, b) << 16) | (Math.min(255, g) << 8) | Math.min(255, r);
  function triangle(a, b, c, mat, handle) {
    const ax = a[0], ay = a[1], bx = b[0], by = b[1], cx = c[0], cy = c[1];
    const ux = bx - ax, uy = by - ay, vx = cx - ax, vy = cy - ay;
    const det = ux * vy - uy * vx;
    if (Math.abs(det) < .00001)
      return;
    const z0 = a[2], uz = b[2] - z0, vz = c[2] - z0;
    const dzx = (uz * vy - vz * uy) / det, dzy = (vz * ux - uz * vx) / det;
    // The visible side faces the eye. The light comes from above and left.
    const nz = 1 / Math.sqrt(1 + dzx * dzx + dzy * dzy);
    const light = (.36 * dzx + .68 * dzy + .63) * nz;
    const gloss = mat.metal * Math.pow(Math.max(0, (.20 * dzx + .38 * dzy + .90) * nz), 16);
    const f = .59 + .53 * Math.max(0, light) + .05 * nz;
    const data = mat.data, flat = data ? 0 : rgb(mat.r * f + gloss, mat.g * f + gloss, mat.b * f + gloss);
    const first = Math.max(0, Math.ceil(Math.min(ay, by, cy) - .5));
    const last = Math.min(H, Math.ceil(Math.max(ay, by, cy) - .5));
    let du = 0, dv = 0, eu = 0, ev = 0;
    if (data) {
      du = ((b[3] - a[3]) * vy - (c[3] - a[3]) * uy) / det;
      dv = ((b[4] - a[4]) * vy - (c[4] - a[4]) * uy) / det;
      eu = ((c[3] - a[3]) * ux - (b[3] - a[3]) * vx) / det;
      ev = ((c[4] - a[4]) * ux - (b[4] - a[4]) * vx) / det;
    }
    for (let row = first; row < last; row++) {
      const y = row + .5;
      let p, q;
      const ab = (ay > y) !== (by > y), ac = (ay > y) !== (cy > y);
      if (ab)
        p = ax + (y - ay) * ux / uy;
      if (ac)
        q = ax + (y - ay) * vx / vy;
      if (!ab || !ac) {
        const j = bx + (y - by) * (cx - bx) / (cy - by);
        if (!ab)
          p = j;
        else
          q = j;
      }
      const start = Math.max(0, Math.ceil(Math.min(p, q) - .5));
      const end = Math.min(W, Math.ceil(Math.max(p, q) - .5));
      const yy = y - ay, xx = start + .5 - ax;
      let z = z0 + dzx * xx + dzy * yy;
      let u = a[3] + du * xx + eu * yy, v = a[4] + dv * xx + ev * yy;
      for (let i = row * W + start, e = row * W + end; i < e; i++, z += dzx, u += du, v += dv) {
        if (z <= depth[i])
          continue;
        if (data) {
          const s = Math.min(mat.w - 1, Math.max(0, u * mat.w | 0));
          const t = Math.min(mat.h - 1, Math.max(0, v * mat.h | 0));
          const color = data[t * mat.w + s];
          // A cut in the tape leaves the recessed bed (or the cutter) visible.
          if ((color >>> 24) < 128)
            continue;
          pixels[i] = rgb((color & 255) * f, (color >> 8 & 255) * f, (color >> 16 & 255) * f);
        }
        else
          pixels[i] = flat;
        depth[i] = z;
        hit[i] = handle;
      }
    }
  }
  let yaw = 27, pitch = 13, active = false;
  function project(moving = false) {
    const size = canvas.getBoundingClientRect();
    if (!size.width || !size.height)
      return;
    const ratio = moving ? Math.min(1.4, Math.max(.99, 510 / size.width)) : Math.min(2.6, Math.max(2.2, devicePixelRatio));
    const width = Math.round(size.width * ratio), height = Math.round(size.height * ratio);
    if (W !== width || H !== height) {
      W = canvas.width = width;
      H = canvas.height = height;
      frame = ctx.createImageData(W, H);
      pixels = new Uint32Array(frame.data.buffer);
      depth = new Float32Array(W * H);
      hit = new Uint8Array(W * H);
    }
    pixels.fill(0);
    depth.fill(-1e8);
    hit.fill(0);
    const sy = sin(yaw * rad), cy = cos(yaw * rad), sp = sin(pitch * rad), cp = cos(pitch * rad);
    // Include the full handle sweep in the framing; the body stays still while cranking.
    function extent(x, y, z) {
      const mid = sy * x + cy * z;
      return [cy * x - sy * z, cp * y - sp * mid];
    }
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    function fit(x, y, z) {
      const [u, v] = extent(x, y, z);
      minX = Math.min(minX, u);
      maxX = Math.max(maxX, u);
      minY = Math.min(minY, v);
      maxY = Math.max(maxY, v);
    }
    for (let x of [-223, 223])
      for (let y of [-183, 175])
        for (let z of [-108, 122])
          fit(x, y, z);
    // Reserve the full feed path so the machine stays put as both lengths change.
    for (const x of [-121, 121]) {
      for (const inlet of [true, false])
        for (let i = 0; i <= 16; i++) {
          const [y, z] = tapePath(inlet, (inlet ? 170 : 174) * i / 16);
          fit(x, y, z);
        }
    }
    for (const x of [-204, 204])
      for (const z of [-108, 216])
        fit(x, -242, z);
    for (let t = 0; t < tau; t += tau / 24)
      for (let x of [223, 350])
        fit(x, 12 + 100 * cos(t), 100 * sin(t));
    scale = Math.min(.935 * W / (maxX - minX), .91 * H / (maxY - minY));
    const ox = (W - scale * (maxX + minX)) / 2, oy = (H + scale * (maxY + minY)) / 2;
    for (const obj of parts) {
      if (!obj.shown)
        continue;
      const ca = cos(obj.angle), sa = sin(obj.angle), pts = obj.projected;
      for (let j = 0; j < pts.length; j++) {
        const src = obj.points[j], dst = pts[j], x = src[0], y = obj.y + ca * src[1] - sa * src[2], z = obj.z + sa * src[1] + ca * src[2];
        const mid = sy * x + cy * z;
        dst[0] = ox + scale * (cy * x - sy * z);
        dst[1] = oy - scale * (cp * y - sp * mid);
        dst[2] = scale * (sp * y + cp * mid);
      }
      for (let j = 0; j < obj.faces.length; j++) {
        const face = obj.faces[j];
        triangle(pts[face[0]], pts[face[1]], pts[face[2]], face[3], obj.handle ? 1 : 0);
      }
    }
    ctx.putImageData(frame, 0, 0);
    if (pitch >= 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'destination-over';
      ctx.setTransform(scale * cy, scale * sy * sp, -scale * sy, scale * cy * sp, ox, oy + scale * 242 * cp);
      const sh = ctx.createRadialGradient(0, 0, 10, 0, 0, 332);
      sh.addColorStop(0, 'rgba(64,30,4,.44)');
      sh.addColorStop(.66, 'rgba(82,40,8,.23)');
      sh.addColorStop(1, 'rgba(96,47,2,0)');
      ctx.scale(1, .57);
      ctx.fillStyle = sh;
      ctx.fillRect(-340, -340, 680, 680);
      ctx.restore();
    }
  }
  // Materials are made locally, including the paper fibres and brass fasteners.
  const wood = paint(0xc68446);
  const rim = paint(0x9d582c);
  const edge = paint(0x7b4527);
  const tan = paint(0xebb773);
  const ink = paint(0x182d39);
  const dark = paint(0x101c24);
  const navy = paint(0x2e5064, 12);
  const gold = paint(0xe59a39, 86);
  const brass = paint(0xb3722f, 72);
  const yellow = paint(0xffcc62, 39);
  const iron = paint(0x647584, 74);
  const silver = paint(0xa7b1b0, 70);
  const red = paint(0xde3b14, 55);
  const rubber = paint(0x271e17);
  function kraft(w, h, base, decorate) {
    return texture(w, h, (g, w, h) => {
      g.fillStyle = base;
      g.fillRect(0, 0, w, h);
      let seed = 349;
      function rnd() { seed = Math.imul(seed, 1664525) + 1013904223 | 0; return (seed >>> 0) / 4294967296; }
      for (let j = 0; j < w * h / 9; j++) {
        g.fillStyle = rnd() < .55 ? '#7b310c25' : '#fff8ce43';
        g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 3, .5 + rnd() * 1.3);
      }
      if (decorate)
        decorate(g, w, h);
    });
  }
  function border(g, w, h) {
    g.lineWidth = 3;
    g.strokeStyle = '#7e4019a8';
    g.setLineDash([11, 8]);
    g.strokeRect(11, 11, w - 22, h - 22);
    g.setLineDash([]);
  }
  function write(g, str, x, y, sz, color, font = 'Meiryo, sans-serif') {
    g.fillStyle = color;
    g.font = 'bold ' + sz + 'px ' + font;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(str, x, y);
  }
  // Only the fixed printing on the cardboard uses these faces. Fit the ink itself
  // to the panel, including when a different local typeface is substituted.
  const mincho = '"Yu Mincho", "Hiragino Mincho ProN", "Noto Serif CJK JP", "MS PMincho", serif';
  const slab = 'Rockwell, "Roboto Slab", "DejaVu Serif", Georgia, serif';
  function imprint(g, text, x, y, face, height, width, spacing, color, weight = 0) {
    g.save();
    g.font = 'bold 64px ' + face;
    g.letterSpacing = spacing + 'px';
    g.textAlign = 'left';
    g.textBaseline = 'alphabetic';
    const m = g.measureText(text);
    const sy = height / Math.max(1, m.actualBoundingBoxAscent + m.actualBoundingBoxDescent);
    const sx = Math.min(sy, width / Math.max(1, m.actualBoundingBoxLeft + m.actualBoundingBoxRight));
    g.translate(x, y);
    g.scale(sx, sy);
    const dx = (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2;
    const dy = (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
    g.fillStyle = color;
    if (weight) {
      g.lineJoin = 'round';
      g.lineWidth = weight;
      g.strokeStyle = color;
      g.strokeText(text, dx, dy);
    }
    g.fillText(text, dx, dy);
    g.restore();
  }
  const craft = kraft(590, 346, '#dfaa6e'), walnut = kraft(370, 215, '#b5743d');
  const flute = texture(882, 20, (g, w, h) => {
    g.fillStyle = '#643418';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#e7a963';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(0, 19);
    for (let i = 0; i < w; i += 18)
      g.quadraticCurveTo(i + 9, -13, i + 18, 19);
    g.stroke();
    g.fillStyle = '#ecad68';
    g.fillRect(0, 0, w, 3);
    g.fillRect(0, h - 3, w, 3);
  });
  const onBack = kraft(842, 622, '#d59a58', (g, w, h) => {
    border(g, w, h);
    imprint(g, 'HACKING LAB', w / 2, 250, slab, 75, 672, 4, '#202e3a', 1.2);
    imprint(g, 'ONLINE', w / 2, 351, slab, 70, 396, 6, '#a13316', 1.2);
    imprint(g, 'HLO CIPHER MILL', w / 2, 452, slab, 43, 576, 5, '#202e3a', .8);
    imprint(g, 'MODEL  HLO-137', w / 2, 525, slab, 24, 300, 4, '#492914');
    g.fillStyle = '#693913';
    for (const x of [125, 600])
      g.fillRect(x, 523, 117, 4);
    g.fillStyle = '#653919';
    for (const sign of [-1, 1]) {
      g.save();
      g.translate(w / 2, 351);
      g.scale(sign, 1);
      g.fillRect(222, -7, 106, 4);
      g.fillRect(222, 4, 106, 3);
      g.translate(340, 0);
      g.rotate(Math.PI / 4);
      g.fillRect(-6, -6, 12, 12);
      g.restore();
    }
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 5; j++) {
        g.beginPath();
        g.arc(371 + 25 * i, 76 + 24 * j, 8, 0, tau);
        g.fillStyle = i + j === 4 ? '#24364b' : '#b67538';
        g.fill();
      }
  });
  const sideBoard = kraft(380, 652, '#cd9052', border);
  const lid = kraft(888, 400, '#e1ac70', (g, w, h) => {
    border(g, w, h);
    g.fillStyle = '#894e25';
    g.fillRect(0, h * .5 - 2, w, 4);
    g.fillStyle = '#ffe3a740';
    g.fillRect(10, h * .5 - 30, w - 20, 60);
    for (const x of [90, w - 172]) {
      g.fillStyle = '#38302b';
      g.fillRect(x, 100, 84, 25);
      g.fillRect(x, h - 125, 84, 25);
    }
  });
  const leftPaper = kraft(188, 670, '#edbd7c', border);
  const leftBoard = texture(188, 670, () => { });
  function boardLabels() {
    leftBoard.update((g, w, h) => {
      g.putImageData(new ImageData(new Uint8ClampedArray(leftPaper.data.buffer), w, h), 0, 0);
      for (const [name, line, y] of [['input', 'paper', 112], ['key', 'drum', 296], ['output', 'paper', 553]]) {
        if (lang === 'ja') {
          // Leave more room between the strokes of 鍵.
          const dense = name === 'key';
          imprint(g, msg(name), 94, y - 18, mincho, dense ? 53 : 46, 150, 7, '#2d1e11', dense ? 0 : 1.8);
          imprint(g, msg(line), 94, y + 40, mincho, 33, 150, 3, '#402413', 1.7);
        }
        else {
          imprint(g, msg(name).toUpperCase(), 94, y - 18, slab, 33, 150, 3, '#2d1e11', .6);
          imprint(g, msg(line).toUpperCase(), 94, y + 40, slab, 28, 150, 3, '#402413', .6);
        }
        g.fillStyle = '#784621';
        g.fillRect(50, y + 14, 88, 3);
      }
    });
  }
  boardLabels();
  const rightBoard = kraft(188, 670, '#e9b370', border);
  const tick = texture(780, 61, (g, wid, h) => {
    g.fillStyle = '#493227';
    g.fillRect(0, 0, wid, h);
    w.forEach((n, i) => write(g, String(n), 390 + (i - 2) * 132, 33, 47, '#ffdf9b', 'Consolas,monospace'));
  });
  function rowFace(label) {
    return (g, w, h) => {
      g.fillStyle = '#172f47';
      g.fillRect(0, 0, w, h);
      write(g, label, w / 2, 65, lang === 'ja' ? 68 : 50, '#ffcf69', 'Arial,Meiryo,sans-serif');
      write(g, msg('rowCount'), w / 2, 139, 39, '#fff4cf');
    };
  }
  const rowBadge = texture(164, 182, rowFace(' '));
  // A split-flap display has two fixed half-characters behind one hinged leaf.
  // The top shows the next character and the bottom retains the previous one.
  function splitFlap(y, output) {
    const x = 173, halfWidth = 25, height = 27, gap = .56, pivotZ = 116.5;
    const casing = paint(0x38251a);
  const steel = paint(0x39454c, 28);
    const half = (height + gap) / 2;
    const stock = new Map();
    const sheet = document.createElement('canvas');
    const W = sheet.width = 200, H = sheet.height = 216;
    const g = sheet.getContext('2d', { willReadFrequently: true });
    function glyph(letter) {
      if (!stock.has(letter)) {
        const bg = g.createLinearGradient(0, 0, 0, H);
        bg.addColorStop(0, '#384550');
        bg.addColorStop(.49, '#222d36');
        bg.addColorStop(.5, '#141b21');
        bg.addColorStop(1, '#253039');
        g.fillStyle = bg;
        g.fillRect(0, 0, W, H);
        g.fillStyle = '#61717b';
        g.fillRect(0, 0, W, 3);
        g.fillStyle = '#0d1116';
        g.fillRect(0, H - 3, W, 3);
        g.fillStyle = output ? '#ffad63' : '#fff6d8';
        g.textAlign = 'center';
        g.font = 'bold 202px Arial, sans-serif';
        const cap = g.measureText('H').actualBoundingBoxAscent;
        if (letter === '␣') {
          // A punched space has a visible mark. A pending result is completely blank.
          g.fillRect(38, 88, 15, 60);
          g.fillRect(W - 53, 88, 15, 60);
          g.fillRect(38, 133, W - 76, 15);
        }
        else {
          const baseline = Math.min((H + cap) / 2, H - 10 - g.measureText(letter).actualBoundingBoxDescent);
          g.fillText(letter, W / 2, baseline, W - 20);
        }
        const pixels = new Uint32Array(g.getImageData(0, 0, W, H).data.buffer);
        stock.set(letter, [pixels.subarray(0, W * H / 2), pixels.subarray(W * H / 2)]);
      }
      return stock.get(letter);
    }
    const face = () => ({ w: W, h: H / 2, metal: 0 });
    const top = face(), bottom = face(), front = face(), back = face();
    box(x, y, 109, 59, 64, 6, edge);
    box(x, y, 112, 56, 60, 5, casing);
    box(x, y + half, 115, 2 * halfWidth, height - gap, 1, [top, steel, steel, dark, steel, steel]);
    box(x, y - half, 115, 2 * halfWidth, height - gap, 1, [bottom, steel, steel, dark, steel, steel]);
    for (const side of [-1, 1]) {
      const dx = x + side * 26;
      box(dx, y, 115, 3.5, 10, 4, brass);
      cylinder(0, dx, y, pivotZ, 2.4, 6, gold, 12);
    }
    // Local +Y sweeps out toward +Z and then down. The back is read from hinge to tip.
    const leaf = group(y, pivotZ);
    const L = x - halfWidth, R = x + halfWidth, d = .72;
    quad([L, height, d], [R, height, d], [R, gap, d], [L, gap, d], front);
    quad([L, gap, -d], [R, gap, -d], [R, height, -d], [L, height, -d], back);
    for (const u of [L, R])
      quad([u, gap, -d], [u, gap, d], [u, height, d], [u, height, -d], steel);
    for (const v of [gap, height])
      quad([L, v, d], [R, v, d], [R, v, -d], [L, v, -d], steel);
    part = body;
    return function display(previous, next, p) {
      const before = glyph(p >= 1 ? next : previous), after = glyph(p <= 0 ? previous : next);
      top.data = after[0];
      bottom.data = before[1];
      front.data = before[0];
      back.data = after[1];
      leaf.shown = p > 0 && p < 1;
      if (leaf.shown) {
        // Speed up as the flap drops, then let it rebound slightly against the stop.
        const u = p / flapTiming.contact;
        const angle = u < 1 ? u * (.48 + .52 * u) : 1 - .03 * sin(Math.PI * (p - flapTiming.contact) / (1 - flapTiming.contact));
        leaf.angle = Math.PI * angle;
      }
    };
  }
  const lanes = [-88, -44, 0, 44, 88];
  const tapeZ = 113.5, outputY = -127, restY = -82, clearance = 15, holeRadius = 10;
  const beds = [paint(0x092031), paint(0x401e16)];
  const paper = (base) => (g, w, h) => {
    g.fillStyle = base;
    g.fillRect(0, 0, w, h);
  };
  const tapes = [texture(720, 162, paper('#ffedc6')), texture(720, 162, paper('#ffedc6'))];
  function fastener(x, y, z) {
    cylinder(2, x, y, z, 7.5, 2, edge, 20);
    lathe(2, x, y, z, [[.7, 6.7], [3.5, 6.2], [5.6, 3.6]], gold, 20);
    box(x, y, z + 5.7, 7.3, 1.6, .8, edge);
  }
  // A recessed central well, four separate cardboard rails, lid and case back.
  const body = group();
  box(0, 0, -54, 440, 336, 100, [edge, sideBoard, craft, onBack, sideBoard, walnut]);
  box(0, 0, 6, 264, 329, 5, dark);
  for (const s of [-1, 1]) {
    box(s * 174, 0, 47, 92, 336, 102, [walnut, sideBoard, craft, wood, sideBoard, walnut]);
    box(s * 174, 0, 102, 93, 336, 9, [s < 0 ? leftBoard : rightBoard, rim, wood]);
    for (const y of [-151, 151])
      fastener(s > 0 ? 211 : -204, y, 107);
    for (const y of [-144, 144]) {
      cylinder(2, s * 198, y, -105, 7, 5, brass, 20);
    }
    for (const z of [-77, 158])
      cylinder(1, 173 * s, -237, z, 17, 9, rubber);
    if (s === -1)
      for (let j = 0; j < 6; j++)
        box(-220.6, 78 - j * 22, 0, 2, 9, 110, edge);
    if (s === 1)
      for (const y of [118, 101, -107, -124])
        box(220.4, y, 0, 1.7, 6, 89, edge);
  }
  // A small brass maker's plate on the left rail, between the key and the output.
  const serialPlate = texture(408, 132, (g, w, h) => {
    g.fillStyle = '#192e3d';
    g.fillRect(0, 0, w, h);
    g.lineWidth = 5;
    g.strokeStyle = '#efbc6a';
    g.strokeRect(8, 8, w - 16, h - 16);
    imprint(g, 'HLO-137', w / 2, h / 2, slab, 56, 338, 2, '#ffdf98', 1);
  });
  box(-174, -44, 108, 84, 29, 3, brass);
  box(-174, -44, 110, 81, 26, 2, [serialPlate, edge, rim]);
  box(0, 169, 1, 447, 11, 214, [flute, rim, lid, rim, rim, walnut]);
  box(0, -166, 0, 447, 12, 214, [flute, rim, craft, wood, rim, walnut]);
  box(0, 120, 52, 258, 92, 98, [craft, walnut, craft]);
  box(0, -129, 52, 258, 74, 98, [craft, walnut, craft]);
  box(0, -70, 51, 257, 46, 91, [ink, edge, rim]);
  box(0, 72, 103, 258, 6, 12, edge);
  box(0, -45, 98, 256, 6, 12, edge);
  box(0, 152, 106, 254, 20, 10, [tick, edge, rim]);
  for (const [i, y] of [112, outputY].entries()) {
    box(0, y, 104, 256, 62, 9, edge);
    box(0, y, 109, 248, 58, 5, beds[i]);
    quad([-120, y + 27, tapeZ], [120, y + 27, tapeZ], [120, y - 27, tapeZ], [-120, y - 27, tapeZ], tapes[i]);
    for (const offset of [-28.5, 28.5])
      cylinder(0, 0, y + offset, 114, 3.1, 244, brass, 16);
  }
  // The reader and punch each have a pair of feed rollers. One revolution
  // advances a row (54 model units), with three small feed holes per side.
  const pitchLength = 54, rollerRadius = pitchLength / tau;
  function drive(y, z) {
    part = body;
    for (const sign of [-1, 1]) {
      box(sign * 127, y - 2, z, 12, 23, 39, [brass, rim, gold]);
      cylinder(0, sign * 134, y, z + 9, 5, 4, silver, 16);
    }
    const rolls = [];
    for (const side of [-1, 1]) {
      const roll = group(y, z + side * (rollerRadius + .7));
      rolls.push(roll);
      part = roll;
      cylinder(0, 0, 0, 0, rollerRadius, 245, rubber, 24);
      for (const x of [-112, -66, 66, 112]) {
        cylinder(0, x, 0, 0, rollerRadius + .28, 9, brass, 24);
      }
      for (let i = 0; i < 4; i++) {
        atAngle(0, 0, 0, i * tau / 4, () => box(0, rollerRadius - .25, 0, 125, .8, 1.6, iron));
      }
    }
    part = body;
    return position => {
      rolls[0].angle = tau * position;
      rolls[1].angle = -tau * position;
    };
  }
  box(0, 175, 83, 270, 3, 39, [edge, edge, ink]);
  const inletDrive = drive(184, 83), outletDrive = drive(-164, tapeZ);
  // A recessed receiving shelf beneath the outlet.
  box(0, -228, 54, 405, 12, 320, [flute, rim, walnut, edge, sideBoard, edge]);
  box(0, -223, 172, 253, 6, 155, [edge, edge, beds[1]]);
  for (const side of [-1, 1]) {
    box(side * 174, -195, 0, 49, 52, 189, [walnut, sideBoard, craft]);
    box(side * 128, -216, 175, 8, 14, 149, [rim, walnut, tan]);
    fastener(side * 174, -195, 95);
  }
  // Distance along the paper, measured away from the mouth. The inlet bends
  // back over the lid. The outlet turns towards the viewer and settles flat.
  function tapePath(inlet, s) {
    if (inlet) {
      if (s <= 23)
        return [174 + s, 83, 0];
      const angle = (s - 23) / 53;
      return [197 + 53 * sin(angle), 30 + 53 * cos(angle), angle];
    }
    const a = Math.min(Math.PI / 2, Math.max(0, (s - 17) / 46));
    return [-154 - Math.min(s, 17) - 46 * sin(a), tapeZ + 46 * (1 - cos(a)) + Math.max(0, s - 17 - 23 * Math.PI), a];
  }
  // The paper passes over a recessed feed drum and down a curved exit guide.
  // These sit behind the paper, so real cutouts reveal a dark bed like the windows.
  box(0, 175, 25, 257, 3, 96, [edge, walnut, ink]);
  const spindle = group(197, 30);
  part = spindle;
  cylinder(0, 0, 0, 0, 52.6, 239, beds[0], 48);
  for (const sign of [-1, 1]) {
    cylinder(0, sign * 122, 0, 0, 53, 4, edge, 48);
    cylinder(0, sign * 125, 0, 0, 39, 5, brass, 40);
    cylinder(0, sign * 129, 0, 0, 22, 6, ink, 36);
    cylinder(0, sign * 134, 0, 0, 10, 6, gold, 20);
    box(sign * 138, 0, 0, 3, 3, 12, edge);
    for (let i = 0; i < 5; i++)
      cylinder(0, sign * 128, 30 * cos(i * tau / 5), 30 * sin(i * tau / 5), 4.5, 2, edge, 12);
  }
  part = body;
  function guidePoint(s, x) {
    const [y, z, a] = tapePath(false, s);
    return [x, y - 3 * sin(a), z - 3 * cos(a)];
  }
  for (let i = 0; i < 16; i++) {
    quad(guidePoint(i * 6, -119), guidePoint(i * 6, 119), guidePoint((i + 1) * 6, 119), guidePoint((i + 1) * 6, -119), beds[1]);
  }
  function exterior(inlet) {
    const direction = inlet ? 1 : -1, offset = inlet ? 68 : 27, max = inlet ? 170 : 174;
    const sheet = group();
  const rimColor = paint(0xbe843c);
    part = sheet;
    const rows = 5, mat = texture(480, rows * 108, paper('#ffedc6'));
    const steps = 32, points = [];
    for (let i = 0; i <= steps; i++) {
      // The two edge faces keep the paper visible even when viewed end-on.
      const a = vertex([-120, 0, 0], 0, 0);
      vertex([120, 0, 0], 1, 0);
      vertex([-120, 0, 0], 0, 0);
      vertex([120, 0, 0], 1, 0);
      points.push(a);
      if (i) {
        const b = a - 4;
        sheet.faces.push([b, b + 1, a + 1, mat], [b, a + 1, a, mat]);
        for (const j of [0, 1])
          sheet.faces.push([b + j, a + j, a + j + 2, rimColor], [b + j, a + j + 2, b + j + 2, rimColor]);
      }
    }
    part = body;
    let stamp = '';
    function drawStock(g, width, height, values) {
      const shade = g.createLinearGradient(0, 0, width, 0);
      for (const [at, color] of [[0, '#bd8746'], [.025, '#f8e0aa'], [.24, '#fff0c4'], [.9, '#ffe7ad'], [1, '#d19b57']])
        shade.addColorStop(at, color);
      g.fillStyle = shade;
      g.fillRect(0, 0, width, height);
      g.fillStyle = '#b7884d39';
      for (const x of lanes)
        g.fillRect(width / 2 + 2 * x - 1, 0, 2, height);
      function hole(x, y, r) {
        g.beginPath();
        g.arc(x, y, r, 0, tau);
        g.strokeStyle = r > 7 ? '#b67e39' : '#bc925a';
        g.lineWidth = r > 7 ? 3 : 1.5;
        g.stroke();
        g.fillStyle = '#000';
        g.globalCompositeOperation = 'destination-out';
        g.fill();
        g.globalCompositeOperation = 'source-over';
      }
      values.forEach((n, j) => {
        const y = (j + .5) * 108;
        for (const x of [12, width - 12])
          for (const shift of [-36, 0, 36])
            hole(x, y + shift, 4.7);
        w.forEach((bit, i) => { if (n & bit)
          hole(width / 2 + lanes[i] * 2, y, 2 * holeRadius); });
      });
    }
    return position => {
      const available = inlet ? (tape.length - 1 - position) * pitchLength - 5 : position * pitchLength + 34;
      const end = Math.min(available, max);
      const start = inlet ? Math.max(0, (-position - .5) * pitchLength - offset) : 0;
      sheet.shown = end > start;
      if (!sheet.shown)
        return;
      // A sliding texture spans just the visible rows, even on a 64-character tape.
      const origin = position + .5 + direction * offset / pitchLength;
      const first = Math.floor(origin + (inlet ? 0 : -max / pitchLength));
      const values = Array.from({ length: rows }, (_, j) => {
        const i = first + j;
        return i < 0 || i >= tape.length ? 0 : inlet ? code(i) : answer(i);
      });
      const id = values.join();
      if (id !== stamp) {
        mat.update((g, a, b) => drawStock(g, a, b, values));
        stamp = id;
      }
      points.forEach((base, i) => {
        const s = start + (end - start) * i / steps;
        const [y, z, angle] = tapePath(inlet, s);
        const v = (origin + direction * s / pitchLength - first) / rows;
        for (let j = 0; j < 4; j++) {
          const p = sheet.points[base + j], edge = j < 2 ? 0 : 1.6;
          p[1] = y - edge * sin(angle);
          p[2] = z - edge * cos(angle);
          sheet.projected[base + j][4] = v;
        }
      });
    };
  }
  const stock = exterior(true), delivery = exterior(false);
  function transport(inRow, outRow) {
    loadStock(inRow);
    delivery(outRow);
    outletDrive(outRow);
  }
  function loadStock(row) {
    spindle.angle = row * pitchLength / 53;
    stock(row);
    inletDrive(row);
  }
  const inputDisplay = splitFlap(112, false), outputDisplay = splitFlap(outputY, true);
  box(173, 13, 109, 59, 64, 6, edge);
  box(173, 13, 113, 54, 59, 4, [rowBadge, brass, tan]);
  for (const x of lanes) {
    box(x, 78, 107, 11, 12, 10, brass);
    cylinder(1, x, 82, 115, 3, 13, iron, 12);
    box(x, -59, 119, 30, 21, 46, brass);
    box(x, -59, 142, 20, 15, 4, ink);
  }
  const drumY = 13, drumZ = 58;
  cylinder(0, 0, drumY, drumZ, 16, 277, brass);
  for (const s of [-1, 1]) {
    cylinder(0, s * 119, drumY, drumZ, 51, 12, gold, 48);
    cylinder(0, s * 112, drumY, drumZ, 50, 4, brass, 48);
  }
  for (const sign of [-1, 1]) {
    box(0, drumY + sign * 17, 120, 254, 2.9, 4, yellow);
    box(sign * 126, drumY, 116, 3, 36, 12, yellow);
    box(sign * 126, drumY, 94, 4, 6, 44, brass);
  }
  const drum = group(drumY, drumZ);
  cylinder(0, 0, 0, 0, 50, 224, navy, 64);
  const studs = [];
  for (let j = 0; j < 8; j++) {
    const row = [];
    for (let i = 0; i < 5; i++) {
      const x = lanes[i];
      part = drum;
      atAngle(x, 0, 0, j * tau / 8, () => {
        cylinder(2, 0, 0, 49.6, 10.8, 2, iron, 16);
        cylinder(2, 0, 0, 50.5, 9.3, 1, dark, 18);
      });
      const peg = group(drumY, drumZ);
      atAngle(x, 0, 0, j * tau / 8, () => lathe(2, 0, 0, 0, [[50, 9], [54, 9], [57, 7.8], [58, 5.6]], gold, 16));
      row.push(peg);
    }
    studs.push(row);
  }
  const rams = lanes.map(x => {
    const post = group();
    const nose = tapeZ + clearance;
    box(x, -59.5, nose + 9, 9, 1, 6, silver);
    const head = group();
    // The flat steel end faces the paper (-Z). The brass cap faces the viewer.
    cylinder(2, x, restY, nose + 3, holeRadius, 6, silver);
    lathe(2, x, restY, nose, [[6, 11], [7, 12], [12, 12], [14, 10]], iron);
    lathe(2, x, restY, nose, [[14, 7], [16, 6], [17, 4]], gold, 16);
    return { post, head };
  });
  // Local right-hand shaft along X. Negative X rotation raises the front of the drum.
  const mount = group(12, 0);
  cylinder(0, 224, 0, 0, 42, 9, edge, 40);
  cylinder(0, 229, 0, 0, 33, 6, brass, 36);
  cylinder(0, 250, 0, 0, 14, 53, iron, 32);
  for (let i = 0; i < 4; i++)
    cylinder(0, 233, 24 * cos(tau * i / 4), 24 * sin(tau * i / 4), 4, 5, gold, 14);
  const crank = group(12, 0, true);
  cylinder(0, 243, 0, 0, 49, 14, rim, 48);
  cylinder(0, 250, 0, 0, 45, 4, wood, 48);
  for (let j = 0; j < teeth; j++)
    atAngle(243, 0, 0, tau * j / teeth, () => box(0, 52, 0, 15, 11, 10, tan));
  for (let i = 0; i < 8; i++)
    cylinder(0, 252, 32 * cos(tau * i / 8), 32 * sin(tau * i / 8), 7.4, 1.5, edge, 20);
  cylinder(0, 256, 0, 0, 21, 11, brass, 30);
  box(275, -39, 0, 14, 78, 21, brass);
  box(282.2, -39, 0, 2, 69, 14, gold);
  for (let y of [0, -78]) {
    cylinder(0, 275, y, 0, 14, 16, brass, 28);
    cylinder(0, 284, y, 0, 10, 4, gold, 24);
  }
  cylinder(0, 287, 0, 0, 6, 4, iron, 20);
  box(289, 0, 0, 2, 2, 9, dark);
  cylinder(0, 291, -78, 0, 7, 18, silver, 24);
  lathe(0, 297, -78, 0, [[0, 10], [3, 16], [8, 18], [14, 17], [34, 16], [42, 18], [47, 17], [51, 12]], red, 36);
  cylinder(0, 349, -78, 0, 5, 2, brass, 18);
  part = body;
  function printTape(index, a, b, feed, mask = 0, drop = 0, press = 0) {
    tapes[index].update((g, width, height) => {
      const fade = g.createLinearGradient(0, 0, 0, height);
      fade.addColorStop(0, '#ca9856');
      fade.addColorStop(.23, '#fff3ca');
      fade.addColorStop(.8, '#ffedc1');
      fade.addColorStop(1, '#cb9b59');
      g.fillStyle = fade;
      g.fillRect(0, 0, width, height);
      for (let x of lanes) {
        g.fillStyle = '#8f56182a';
        g.fillRect(width / 2 + x * 3 - 2, 0, 3, height);
      }
      // Offset the shadow while the tip is above the tape. It closes up on contact.
      if (mask && drop > 0) {
        const gap = 1 - press;
        const y = height * (.5 - (restY - outputY) * (1 - drop) / 54) + gap * 19;
        w.forEach((k, i) => {
          if (!(mask & k))
            return;
          const x = width / 2 + lanes[i] * 3 + gap * 10;
          const shadow = g.createRadialGradient(x, y, 15 * press, x, y, 33 + gap * 22);
          shadow.addColorStop(0, 'rgba(60,25,15,' + (.24 + .32 * press) + ')');
          shadow.addColorStop(1, '#3c190f00');
          g.fillStyle = shadow;
          g.fillRect(x - 54, y - 54, 108, 108);
        });
      }
      function hole(x, y, r) {
        g.beginPath();
        g.arc(x, y, r, 0, tau);
        if (r > 7) {
          const lip = g.createLinearGradient(x, y - r, x, y + r);
          lip.addColorStop(0, '#41230e');
          lip.addColorStop(.67, index ? '#af421e' : '#245072');
          lip.addColorStop(1, '#fffcdd');
          g.lineWidth = 6;
          g.strokeStyle = lip;
          g.stroke();
        }
        g.globalCompositeOperation = 'destination-out';
        g.fillStyle = 'black';
        g.fill();
        g.globalCompositeOperation = 'source-over';
      }
      for (let x of [18, width - 18])
        for (let j = -4; j <= 3; j++)
          hole(x, 27 + (j + feed * 3) * 54, 7);
      for (let [n, y] of [[a, height * (.5 + feed)], [b, height * (feed - .5)]]) {
        w.forEach((k, i) => { if (n & k)
          hole(width / 2 + 3 * lanes[i], y, holeRadius * 3); });
      }
    });
  }
  let labelRow = 0, lastInput = '', lastOutput = '', loading = 0;
  function insert() {
    if (reduced.matches || document.body.classList.contains('unrolled'))
      return;
    const start = performance.now();
    function thread(time) {
      // The example starts with the first row in the window. A custom tape
      // stops one row earlier, ready for the first turn.
      const t = clamp((time - start) / (pos === 0 ? 850 : 650));
      const row = pos - (pos + 2.55) * (1 - smooth(t));
      loadStock(row);
      if (pos === 0) {
        printTape(0, 0, code(0), clamp(row + 1));
        lastInput = '';
      }
      project(t < 1 || !!drag);
      loading = t < 1 ? requestAnimationFrame(thread) : 0;
    }
    thread(start);
  }
  function sync(from, to, t, eject = to === tape.length - 1 && t === 1 ? 1 : 0) {
    if (loading) {
      cancelAnimationFrame(loading);
      loading = 0;
    }
    const moving = from !== to && t < 1, feed = smooth(t / feedEnd);
    const row = from + feed * (to - from), now = t >= feedEnd ? to : from, cutDone = t >= stroke.cut;
    const { lower, align, cut, release, clear, home } = stroke;
    const drop = smooth((t - lower) / (align - lower)) - smooth((t - clear) / (home - clear));
    const press = smooth((t - align) / (cut - align)) - smooth((t - release) / (clear - release));
    // Pass through the opening just after contact, then clear the paper before lifting.
    const through = smooth((t - cut) / .02) - smooth((t - release) / .02);
    const nextRow = t < feedEnd ? 0 : now % 8 + 1;
    if (nextRow !== labelRow) {
      labelRow = nextRow;
      rowBadge.update(rowFace(labelRow ? msg('row', { n: labelRow }) : ' '));
    }
    // Clear both windows on the feed, even for A → A. No intermediate letters.
    if (t < flapTiming.feed) {
      inputDisplay(from < 0 ? '' : symbols[code(from)], '', t / flapTiming.clear);
      outputDisplay(from < 0 ? '' : symbols[answer(from)], '', t / flapTiming.clear);
    }
    else {
      inputDisplay('', to < 0 ? '' : symbols[code(to)], (t - flapTiming.feed) / (feedEnd - flapTiming.feed));
      outputDisplay('', to < 0 ? '' : symbols[answer(to)], (t - cut) / (1 - cut));
    }
    const input = [code(from), code(to), feed];
    const mask = answer(to);
    // An extra advance after the last punch clears the final row, without
    // turning the key drum or punching a second copy.
    const output = eject ? [mask, 0, eject, 0, 0, 0] : [answer(from), cutDone ? mask : 0, feed, mask, drop, press];
    transport(row, row + eject);
    const inputId = input.join(), outputId = output.join();
    if (inputId !== lastInput) {
      printTape(0, ...input);
      lastInput = inputId;
    }
    if (outputId !== lastOutput) {
      printTape(1, ...output);
      lastOutput = outputId;
    }
    drum.angle = -row * tau / 8;
    crank.angle = -smooth(t) * tau;
    studs.forEach((arr, r) => arr.forEach((peg, j) => {
      peg.angle = drum.angle;
      peg.shown = !!(key[r] & w[j]);
    }));
    for (let i = 0; i < 5; i++) {
      const { post, head } = rams[i], punch = !!(mask & w[i]);
      head.y = punch ? (outputY - restY) * drop : 0;
      head.z = post.z = punch ? -(clearance * press + 2 * through) : 0;
      for (const point of post.points)
        point[1] = point[1] > -59.5 ? -59 : restY + head.y;
    }
    active = moving || (eject > 0 && eject < 1);
    project(active || !!drag);
  }
  const presets = { front: [0, 0], angle: [27, 13], right: [90, 0], back: [180, 0] };
  const choices = [...document.querySelectorAll('[data-view]')];
  const wrap = deg => (deg % 360 + 360) % 360;
  let drag = null, camFrame = 0;
  function labelView() {
    $('viewState').textContent = msg('orientation', { yaw: Math.round(yaw) % 360, pitch: Math.round(pitch) });
  }
  function setView(y, p, fast = false) {
    yaw = wrap(y);
    pitch = Math.min(90, Math.max(-90, p));
    for (const node of choices) {
      const preset = presets[node.dataset.view];
      node.setAttribute('aria-pressed', String(Math.abs(yaw - preset[0]) < .001 && Math.abs(pitch - preset[1]) < .001));
    }
    labelView();
    project(fast || active);
  }
  function cancelMove() {
    cancelAnimationFrame(camFrame);
    camFrame = 0;
  }
  function choose(name) {
    cancelMove();
    const [goalY, goalP] = presets[name], y = yaw, p = pitch;
    const distance = wrap(goalY - y + 180) - 180, t0 = performance.now();
    if (reduced.matches || Math.abs(distance) + Math.abs(goalP - p) < 1) {
      setView(goalY, goalP);
      return;
    }
    function animate(t) {
      const f = clamp((t - t0) / 340);
      if (f < 1) {
        setView(y + distance * smooth(f), p + (goalP - p) * smooth(f), true);
        camFrame = requestAnimationFrame(animate);
      }
      else {
        camFrame = 0;
        setView(goalY, goalP);
      }
    }
    camFrame = requestAnimationFrame(animate);
  }
  choices.forEach(b => b.onclick = () => choose(b.dataset.view));
  function overKnob(e) {
    const r = canvas.getBoundingClientRect();
    const x = Math.floor((e.clientX - r.left) * W / r.width), y = Math.floor((e.clientY - r.top) * H / r.height);
    return x >= 0 && x < W && y >= 0 && y < H && hit[y * W + x] === 1;
  }
  canvas.addEventListener('pointerdown', e => {
    if (e.button !== 0 || !e.isPrimary || drag)
      return;
    cancelMove();
    canvas.setPointerCapture(e.pointerId);
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw, pitch, rotate: false, onArm: overKnob(e) };
    canvas.dataset.cursor = 'hold';
  });
  canvas.addEventListener('pointermove', e => {
    if (!drag) {
      canvas.dataset.cursor = overKnob(e) ? 'turn' : '';
      return;
    }
    if (drag.id !== e.pointerId)
      return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.rotate && Math.hypot(dx, dy) < 4)
      return;
    drag.rotate = true;
    const y = drag.yaw - dx * 215 / canvas.clientWidth, p = drag.pitch + dy * 156 / canvas.clientHeight;
    cancelMove();
    camFrame = requestAnimationFrame(() => { camFrame = 0; setView(y, p, true); });
  });
  function release(e) {
    if (!drag || drag.id !== e.pointerId)
      return;
    const d = drag;
    drag = null;
    cancelMove();
    delete canvas.dataset.cursor;
    if (d.rotate && e.type === 'pointerup') {
      setView(d.yaw - (e.clientX - d.x) * 215 / canvas.clientWidth, d.pitch + (e.clientY - d.y) * 156 / canvas.clientHeight);
    }
    else {
      setView(yaw, pitch);
      if (e.type === 'pointerup' && d.onArm && !d.rotate && !busy && !going)
        turn();
    }
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
    canvas.addEventListener(type, release);
  canvas.addEventListener('keydown', e => {
    if (e.ctrlKey || e.altKey || e.metaKey)
      return;
    const d = e.shiftKey ? 5 : 15;
    const moves = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, d], ArrowDown: [0, -d] };
    if (Object.hasOwn(moves, e.key)) {
      e.preventDefault();
      cancelMove();
      const [a, b] = moves[e.key];
      setView(yaw + a, pitch + b);
    }
    else if (e.key === 'Home') {
      e.preventDefault();
      choose('angle');
    }
    else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!busy && !going && !e.repeat)
        turn();
    }
  });
  new ResizeObserver(() => project(active)).observe(canvas);
  function translate() {
    boardLabels();
    labelView();
    // During a turn the drum label is blank until the tape finishes moving.
    rowBadge.update(rowFace(labelRow ? msg('row', { n: labelRow }) : ' '));
    project(active || !!drag);
  }
  labelView();
  return { sync, insert, translate, repaint: () => project(active || !!drag) };
}
