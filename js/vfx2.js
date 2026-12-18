'use strict';
/* ===== HIỆU ỨNG CHIÊU CỦA HỆ THỔ, MỘC, KIM VÀ HỖN ĐỘN =====
   Dùng bộ công cụ VFX.lib (vfx.js) và thêm vài thứ riêng: núi, đá văng, dây leo, cây thần, chuông vàng,
   tiền vàng, thái cực, rìu Bàn Cổ, vết nứt không gian, đá ngũ sắc, thần thú Hỗn Độn. */

(() => {
  const L = VFX.lib, { TAU, rand, lerp, clamp, easeOut, easeIn, fade, glow, show, later, add, over, path, solid, INK } = L;
  const PAL = VFX.PAL;
  PAL.void = ['#f0d8ff', '#a46bff', '#3a1a7a', '#05000f'];
  PAL.jade = ['#ffffff', '#c8fff0', '#3fd8a8', '#0a5a4a'];
  const RAINBOW = ['#ff5a7a', '#ffb02a', '#ffe94a', '#5fe8a0', '#5ab8ff', '#a46bff'];

  /* ----- Thổ ----- */
  /** Đá tảng văng lên rồi rơi xuống. */
  function boulders(x, y, n, size, pal, dur = 1.1, delay = 0) {
    const rocks = Array.from({ length: n }, () => ({
      vx: rand(-1, 1) * size * 6, vy: -rand(4, 9) * size, r: size * rand(0.4, 1), q: rand(0, TAU), w: rand(-6, 6),
      pts: Array.from({ length: 7 }, (_, i) => [Math.cos(i * TAU / 7) * rand(0.7, 1.1), Math.sin(i * TAU / 7) * rand(0.7, 1.1)]),
    }));
    show(dur, (g, p, t) => {
      const a = fade(p, 0.05, 0.25);
      for (const o of rocks) {
        const x1 = x + o.vx * t, y1 = y + o.vy * t + size * 18 * t * t;
        g.save(); g.translate(x1, y1); g.rotate(o.q + o.w * t); g.scale(o.r, o.r);
        over(g); g.globalAlpha = a; path(g, o.pts); solid(g, pal[3], 0.12);
        path(g, o.pts.slice(0, 4).map(([u, v]) => [u * 0.8, v * 0.8]), true); g.fillStyle = pal[2]; g.fill();
        g.restore();
        add(g); glow(g, x1, y1, o.r * 1.6, pal[1], a * 0.4);
      }
    }, delay);
  }
  function fist(g, s, pal) {
    const skin = g.createLinearGradient(0, -s, 0, s); skin.addColorStop(0, pal[2]); skin.addColorStop(1, pal[3]);
    g.beginPath(); g.moveTo(-s * 0.7, -s * 1.4); g.lineTo(-s * 0.6, -s * 0.2); g.lineTo(s * 0.6, -s * 0.2); g.lineTo(s * 0.7, -s * 1.4); g.closePath(); solid(g, skin, s * 0.06);
    for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(-s * 0.6 + i * s * 0.4 + s * 0.2, s * 0.25, s * 0.22, s * 0.42, 0, 0, TAU); solid(g, skin, s * 0.06); }
    g.beginPath(); g.ellipse(-s * 0.72, -s * 0.05, s * 0.2, s * 0.45, 0.5, 0, TAU); solid(g, pal[2], s * 0.06);
    g.strokeStyle = pal[3]; g.lineWidth = s * 0.05;
    path(g, [[-s * 0.3, -s * 1.1], [-s * 0.1, -s * 0.7], [-s * 0.25, -s * 0.4]], false); g.stroke();
    path(g, [[s * 0.35, -s * 1.2], [s * 0.15, -s * 0.8]], false); g.stroke();
    g.fillStyle = pal[0]; g.font = `900 ${s * 0.5}px serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('山', 0, -s * 0.8); g.textBaseline = 'alphabetic';
  }
  /** Thái Sơn: ba tầng núi, chóp tuyết, mây quấn, ấn đỏ. */
  function mountain(g, s, pal, t) {
    const peak = (pts, fill, snow) => {
      path(g, pts.map(([u, v]) => [u * s, v * s])); solid(g, fill, s * 0.025);
      if (snow) { const [u, v] = pts[snow]; path(g, [[(u - 0.18) * s, (v + 0.22) * s], [u * s, v * s], [(u + 0.2) * s, (v + 0.24) * s], [(u + 0.06) * s, (v + 0.16) * s], [(u - 0.06) * s, (v + 0.26) * s]]); solid(g, '#ffffff', s * 0.015); }
    };
    const rock = g.createLinearGradient(0, -s, 0, s * 0.6); rock.addColorStop(0, pal[2]); rock.addColorStop(1, pal[3]);
    peak([[-1.3, 0.6], [-0.75, -0.35], [-0.4, 0.05], [0.0, -1.0], [0.45, -0.1], [0.8, -0.5], [1.3, 0.6]], rock, 3);
    peak([[-1.0, 0.6], [-0.55, -0.1], [-0.2, 0.25], [0.3, -0.25], [0.9, 0.6]], pal[3], 0);
    g.strokeStyle = INK; g.lineWidth = s * 0.02;
    for (const [a, b] of [[[0, -1], [-0.15, -0.3]], [[0, -1], [0.2, -0.45]], [[-0.75, -0.35], [-0.8, 0.1]], [[0.8, -0.5], [0.7, 0]]]) { path(g, [[a[0] * s, a[1] * s], [b[0] * s, b[1] * s]], false); g.stroke(); }
    add(g);
    for (let i = 0; i < 5; i++) { const x = (-1.2 + ((i * 0.55 + t * 0.4) % 2.4)) * s; glow(g, x, s * (0.15 + (i % 2) * 0.2), s * 0.35, '#fff6e0', 0.35); }
    over(g); g.fillStyle = '#c8102a'; g.fillRect(-s * 0.16, -s * 0.2, s * 0.32, s * 0.46); g.strokeStyle = '#fff0c8'; g.lineWidth = s * 0.02; g.strokeRect(-s * 0.13, -s * 0.17, s * 0.26, s * 0.4);
    g.fillStyle = '#fff0c8'; g.font = `900 ${s * 0.15}px serif`; g.textAlign = 'center'; g.fillText('泰', 0, -s * 0.02); g.fillText('山', 0, s * 0.16);
  }
  /** Bụi cát / bão cát thổi ngang. */
  function dust(B, pal, dur, n = 70, delay = 0) {
    const list = Array.from({ length: n }, () => ({ y: rand(0, 1), x: rand(0, 1), v: rand(0.6, 1.6), r: rand(1.5, 5), w: rand(0, TAU) }));
    show(dur, (g, p, t) => {
      const a = fade(p, 0.15, 0.25);
      add(g);
      for (const o of list) {
        const x = B.x - 40 + ((o.x + o.v * t) % 1.2) * (B.w + 80), y = B.y + o.y * B.h + Math.sin(t * 6 + o.w) * 14;
        g.globalAlpha = a * 0.7; g.strokeStyle = pal[o.r > 3 ? 1 : 2]; g.lineWidth = o.r * 0.6;
        path(g, [[x - o.r * 7, y], [x, y]], false); g.stroke();
      }
      glow(g, B.cx, B.cy, B.w * 0.7, pal[3], a * 0.35);
    }, delay);
  }
  /** Dòng hạt bay theo đường cong từ A tới B. */
  function stream(A, Bp, pal, dur, n = 40, delay = 0, lift = 80) {
    const list = Array.from({ length: n }, () => ({ o: rand(0, 1), s: rand(-1, 1), r: rand(2, 6) }));
    show(dur, (g, p, t) => {
      const a = fade(p, 0.1, 0.25);
      add(g);
      for (const q of list) {
        const k = (q.o + t * 1.6) % 1, x = lerp(A[0], Bp[0], k) + q.s * 18 * Math.sin(k * 9), y = lerp(A[1], Bp[1], k) - Math.sin(k * Math.PI) * lift + q.s * 12;
        glow(g, x, y, q.r * 2, pal[q.r > 4 ? 1 : 2], a);
      }
    }, delay);
  }

  /* ----- Mộc ----- */
  /** Dây leo mọc từ gốc tới đích, có lá và gai. */
  function vines(list, pal, dur, delay = 0, width = 9) {
    const vs = list.map(([A, Bp]) => { const m = [(A[0] + Bp[0]) / 2 + rand(-80, 80), (A[1] + Bp[1]) / 2 + rand(-60, 30)]; return [A, m, Bp, rand(0, TAU)]; });
    show(dur, (g, p, t) => {
      const grow = easeOut(p * 2.2), a = fade(p, 0.05, 0.25);
      for (const [A, M, Bp, ph] of vs) {
        const N = 26, n = Math.max(2, Math.ceil(N * grow)), pts = [];
        for (let i = 0; i <= n; i++) {
          const u = i / N, x = (1 - u) * (1 - u) * A[0] + 2 * u * (1 - u) * M[0] + u * u * Bp[0], y = (1 - u) * (1 - u) * A[1] + 2 * u * (1 - u) * M[1] + u * u * Bp[1];
          pts.push([x + Math.sin(u * 14 + ph + t * 3) * 10 * (1 - u), y]);
        }
        over(g); g.globalAlpha = a; g.lineCap = 'round';
        for (const [w, c] of [[width + 4, INK], [width, pal[3]], [width * 0.45, pal[2]]]) { g.strokeStyle = c; g.lineWidth = w; path(g, pts, false); g.stroke(); }
        for (let i = 3; i < pts.length - 1; i += 3) {
          const [x, y] = pts[i], [x2, y2] = pts[i + 1], q = Math.atan2(y2 - y, x2 - x), sd = i % 2 ? 1 : -1;
          L.leaf(g, x + Math.cos(q + sd * 1.4) * 12, y + Math.sin(q + sd * 1.4) * 12, 10, q + sd * 0.8, pal[i % 6 ? 1 : 2], a);
          g.fillStyle = '#fff6d8'; path(g, [[x + Math.cos(q - sd * 1.57) * width * 0.4, y + Math.sin(q - sd * 1.57) * width * 0.4], [x + Math.cos(q - sd * 1.2) * width * 1.3, y + Math.sin(q - sd * 1.2) * width * 1.3], [x + Math.cos(q) * 4, y + Math.sin(q) * 4]]); g.fill();
        }
        if (grow > 0.98) { add(g); const [x, y] = pts[pts.length - 1]; glow(g, x, y, 34, pal[1], a); for (let i = 0; i < 5; i++) L.leaf(g, x + Math.cos(i * 1.26 + t * 3) * 18, y + Math.sin(i * 1.26 + t * 3) * 18, 9, i * 1.26 + t * 3, pal[1], a); }
      }
    }, delay);
  }
  /** Cây thần: thân xoắn, rễ, tán lá phát sáng, quả linh. */
  function tree(g, s, pal, t, a) {
    const k = Math.min(1, 0.3 + t * 1.4);
    g.strokeStyle = '#3a2410'; g.lineCap = 'round';
    for (const d of [-1, -0.4, 0.4, 1]) { g.lineWidth = s * 0.08; path(g, [[0, s * 0.8], [d * s * 0.4, s * 0.95], [d * s * 0.75, s * 1.0]], false); g.stroke(); }
    const bark = g.createLinearGradient(-s * 0.2, 0, s * 0.2, 0); bark.addColorStop(0, '#2a1608'); bark.addColorStop(0.5, '#7a4a20'); bark.addColorStop(1, '#2a1608');
    g.beginPath(); g.moveTo(-s * 0.25, s * 0.85); g.bezierCurveTo(-s * 0.05, s * 0.3, -s * 0.3, -s * 0.1, -s * 0.08, -s * 0.5 * k); g.lineTo(s * 0.08, -s * 0.5 * k); g.bezierCurveTo(s * 0.3, -s * 0.1, s * 0.05, s * 0.3, s * 0.25, s * 0.85); g.closePath(); solid(g, bark, s * 0.02);
    for (const [bx, by, ex, ey] of [[-0.05, 0, -0.6, -0.5], [0.05, -0.1, 0.65, -0.45], [0, -0.3, -0.3, -0.85], [0, -0.3, 0.35, -0.9]]) { g.strokeStyle = '#5a3414'; g.lineWidth = s * 0.06; path(g, [[bx * s, by * s], [ex * s * k, ey * s * k]], false); g.stroke(); }
    const blobs = [[0, -0.75, 0.55], [-0.55, -0.55, 0.42], [0.55, -0.55, 0.42], [-0.3, -1.05, 0.38], [0.32, -1.05, 0.38], [0, -1.25, 0.34]];
    for (const [x, y, r] of blobs) { g.beginPath(); g.arc(x * s * k, y * s * k, r * s * k, 0, TAU); solid(g, pal[3], s * 0.02); }
    for (const [x, y, r] of blobs) { g.beginPath(); g.arc(x * s * k - r * s * 0.15, y * s * k - r * s * 0.15, r * s * k * 0.75, 0, TAU); g.fillStyle = pal[2]; g.fill(); }
    add(g);
    for (let i = 0; i < 12; i++) { const [x, y, r] = blobs[i % blobs.length]; glow(g, (x + Math.cos(i * 2.4) * r * 0.6) * s * k, (y + Math.sin(i * 2.4) * r * 0.6) * s * k, s * 0.07 * (1 + Math.sin(t * 6 + i) * 0.4), i % 3 ? pal[1] : '#fff6a0', a); }
    glow(g, 0, -s * 0.8 * k, s * 1.2, pal[1], a * 0.3);
  }

  /* ----- Kim ----- */
  function bell(g, s, pal, t, a) {
    add(g);
    for (let i = 0; i < 3; i++) { const k = (t * 1.2 + i / 3) % 1; g.globalAlpha = a * (1 - k); g.strokeStyle = pal[1]; g.lineWidth = s * 0.05; g.beginPath(); g.ellipse(0, s * 0.75, s * (1 + k * 1.1), s * (0.25 + k * 0.3), 0, 0, TAU); g.stroke(); }
    over(g); g.globalAlpha = a * 0.92;
    const bronze = g.createLinearGradient(-s, 0, s, 0); bronze.addColorStop(0, '#7a5010'); bronze.addColorStop(0.35, pal[1]); bronze.addColorStop(0.55, '#ffffff'); bronze.addColorStop(0.75, pal[2]); bronze.addColorStop(1, '#5a3a08');
    g.beginPath(); g.moveTo(-s * 0.45, -s * 0.85); g.quadraticCurveTo(-s * 0.55, -s * 1.05, 0, -s * 1.05); g.quadraticCurveTo(s * 0.55, -s * 1.05, s * 0.45, -s * 0.85);
    g.bezierCurveTo(s * 0.62, -s * 0.2, s * 0.7, s * 0.4, s * 1.0, s * 0.75); g.lineTo(-s * 1.0, s * 0.75); g.bezierCurveTo(-s * 0.7, s * 0.4, -s * 0.62, -s * 0.2, -s * 0.45, -s * 0.85); g.closePath();
    solid(g, bronze, s * 0.04);
    g.beginPath(); g.arc(0, -s * 1.15, s * 0.14, 0, TAU); solid(g, pal[2], s * 0.03);
    g.strokeStyle = '#5a3a08'; g.lineWidth = s * 0.03;
    for (const y of [-0.55, 0.35, 0.6]) { g.beginPath(); g.moveTo(-s * (0.55 + (y + 0.55) * 0.35), s * y); g.lineTo(s * (0.55 + (y + 0.55) * 0.35), s * y); g.stroke(); }
    g.fillStyle = '#5a3a08'; g.font = `900 ${s * 0.32}px serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    '金鐘罩'.split('').forEach((ch, i) => g.fillText(ch, (i - 1) * s * 0.36, -s * 0.1));
    g.textBaseline = 'alphabetic';
    add(g); glow(g, -s * 0.25, -s * 0.3, s * 0.5, '#ffffff', a * 0.5);
  }
  /** Ném đồng tiền vàng xoay tròn. */
  function coin(from, to, pal, delay, size = 1) {
    show(0.42, (g, p, t) => {
      const k = easeIn(p) * 0.4 + p * 0.6, x = lerp(from[0], to[0], k), y = lerp(from[1], to[1], k) - Math.sin(k * Math.PI) * 60, r = 13 * size;
      add(g); glow(g, x, y, r * 2.6, pal[1], 0.8);
      over(g); g.globalAlpha = 1;
      const w = Math.abs(Math.cos(t * 22)) * r + 2;
      g.beginPath(); g.ellipse(x, y, w, r, 0, 0, TAU); solid(g, pal[2], 2, '#6a4a08');
      g.beginPath(); g.ellipse(x, y, w * 0.75, r * 0.75, 0, 0, TAU); g.strokeStyle = pal[0]; g.lineWidth = 1.5; g.stroke();
      g.fillStyle = '#6a4a08'; g.fillRect(x - w * 0.22, y - r * 0.22, w * 0.44, r * 0.44);
    }, delay);
    later(delay + 0.42, () => { FX.burst(to[0], to[1], pal[1], 8, 200, 3); FX.ring(to[0], to[1], pal[1], 40); });
  }
  /** Vòng kiếm xoay quanh một điểm. */
  function swordRing(x, y, R, n, len, pal, dur, delay = 0) {
    show(dur, (g, p, t) => {
      const a = fade(p, 0.12, 0.25);
      for (let i = 0; i < n; i++) { const q = i * TAU / n + t * 2.4; L.sword(g, x + Math.cos(q) * R, y + Math.sin(q) * R * 0.55, len, q + Math.PI / 2, pal, a); }
    }, delay);
  }

  /* ----- Hỗn Độn ----- */
  function taiji(x, y, r, dur, { delay = 0, spin = 3, trigrams = true } = {}) {
    show(dur, (g, p, t) => {
      const a = fade(p, 0.1, 0.25), R = r * easeOut(p * 3);
      add(g); glow(g, x, y, R * 1.9, '#e38bff', a * 0.5);
      g.save(); g.translate(x, y); g.rotate(t * spin); over(g); g.globalAlpha = a;
      g.beginPath(); g.arc(0, 0, R, 0, TAU); solid(g, '#ffffff', R * 0.05, '#ffd778');
      g.beginPath(); g.arc(0, 0, R, -Math.PI / 2, Math.PI / 2); g.arc(0, R / 2, R / 2, Math.PI / 2, -Math.PI / 2, true); g.arc(0, -R / 2, R / 2, Math.PI / 2, -Math.PI / 2, false); g.closePath(); g.fillStyle = '#120820'; g.fill();
      g.beginPath(); g.arc(0, -R / 2, R * 0.13, 0, TAU); g.fillStyle = '#120820'; g.fill();
      g.beginPath(); g.arc(0, R / 2, R * 0.13, 0, TAU); g.fillStyle = '#ffffff'; g.fill();
      if (trigrams) {
        g.rotate(-t * spin * 1.5);
        for (let i = 0; i < 8; i++) {
          g.save(); g.rotate(i * TAU / 8); g.fillStyle = '#ffd778';
          for (let j = 0; j < 3; j++) { const broken = (i >> j) & 1, yy = -R * (1.25 + j * 0.1), w = R * 0.32; if (broken) { g.fillRect(-w / 2, yy, w * 0.42, R * 0.05); g.fillRect(w * 0.08, yy, w * 0.42, R * 0.05); } else g.fillRect(-w / 2, yy, w, R * 0.05); }
          g.restore();
        }
      }
      g.restore();
    }, delay);
  }
  /** Rìu Bàn Cổ vung từ trời xuống, trục quay ở (x, top). */
  function axeSwing(x, top, len, pal, dur, delay = 0) {
    show(dur, (g, p, t) => {
      const sw = easeIn(clamp(p / 0.4)), q = lerp(-1.9, 0.05, sw), a = fade(p, 0.08, 0.25);
      g.save(); g.translate(x, top); g.rotate(q);
      add(g); glow(g, 0, len * 0.85, len * 0.55, pal[1], a * 0.7);
      if (sw > 0.2 && sw < 1) { g.globalAlpha = a * 0.5; g.strokeStyle = pal[1]; g.lineWidth = len * 0.25; g.beginPath(); g.arc(0, 0, len * 0.88, Math.PI / 2 - 0.9, Math.PI / 2); g.stroke(); }
      over(g); g.globalAlpha = a;
      const haft = g.createLinearGradient(-len * 0.03, 0, len * 0.03, 0); haft.addColorStop(0, '#2a1608'); haft.addColorStop(0.5, '#8a5a2a'); haft.addColorStop(1, '#2a1608');
      g.fillStyle = haft; g.fillRect(-len * 0.03, 0, len * 0.06, len);
      for (let i = 0; i < 5; i++) { g.fillStyle = '#ffd778'; g.fillRect(-len * 0.035, len * (0.15 + i * 0.12), len * 0.07, len * 0.02); }
      const blade = g.createLinearGradient(0, len * 0.6, len * 0.6, len * 0.95); blade.addColorStop(0, pal[2]); blade.addColorStop(0.6, pal[0]); blade.addColorStop(1, pal[1]);
      g.beginPath(); g.moveTo(len * 0.02, len * 0.62); g.quadraticCurveTo(len * 0.35, len * 0.5, len * 0.55, len * 0.6); g.quadraticCurveTo(len * 0.7, len * 0.82, len * 0.55, len * 1.05);
      g.quadraticCurveTo(len * 0.35, len * 1.02, len * 0.02, len * 0.95); g.closePath(); solid(g, blade, len * 0.012);
      g.beginPath(); g.moveTo(-len * 0.02, len * 0.66); g.quadraticCurveTo(-len * 0.22, len * 0.6, -len * 0.3, len * 0.72); g.quadraticCurveTo(-len * 0.22, len * 0.84, -len * 0.02, len * 0.9); g.closePath(); solid(g, blade, len * 0.012);
      g.fillStyle = INK; g.font = `900 ${len * 0.09}px serif`; g.textAlign = 'center'; g.fillText('開', len * 0.3, len * 0.78); g.fillText('天', len * 0.3, len * 0.9);
      g.restore();
    }, delay);
  }
  /** Vết nứt không gian: mép lởm chởm sáng, bên trong là trời sao. */
  function rift(A, Bp, w, pal, dur, delay = 0) {
    const n = 14, jag = Array.from({ length: n + 1 }, (_, i) => [rand(-1, 1), rand(0.4, 1)]), stars = Array.from({ length: 30 }, () => [rand(0, 1), rand(-0.6, 0.6), rand(1, 3)]);
    const q = Math.atan2(Bp[1] - A[1], Bp[0] - A[0]), nx = -Math.sin(q), ny = Math.cos(q), len = Math.hypot(Bp[0] - A[0], Bp[1] - A[1]);
    show(dur, (g, p, t) => {
      const open = Math.sin(clamp(p * 1.25) * Math.PI) * w, reach = easeOut(p * 4), a = fade(p, 0.03, 0.2);
      const at = (i, side) => { const u = i / n * reach, mid = Math.sin(u * Math.PI); return [A[0] + (Bp[0] - A[0]) * u + nx * (jag[i][0] * 12 + side * open * jag[i][1] * mid), A[1] + (Bp[1] - A[1]) * u + ny * (jag[i][0] * 12 + side * open * jag[i][1] * mid)]; };
      const edge = [...Array.from({ length: n + 1 }, (_, i) => at(i, 1)), ...Array.from({ length: n + 1 }, (_, i) => at(n - i, -1))];
      add(g); g.globalAlpha = a; g.strokeStyle = pal[1]; g.lineWidth = 10; path(g, edge); g.stroke();
      over(g); g.globalAlpha = a; path(g, edge); g.fillStyle = '#05000f'; g.fill();
      g.save(); path(g, edge); g.clip(); add(g);
      for (const [u, v, r] of stars) glow(g, A[0] + Math.cos(q) * len * u + nx * v * open, A[1] + Math.sin(q) * len * u + ny * v * open, r * 3, RAINBOW[Math.floor(u * 6)], a);
      g.restore();
      add(g); g.globalAlpha = a; g.strokeStyle = '#ffffff'; g.lineWidth = 2.5; path(g, edge); g.stroke();
    }, delay);
  }
  /** Năm viên đá ngũ sắc bay vòng rồi tụ lại. */
  function stones5(x, y, R, dur, delay = 0) {
    show(dur, (g, p, t) => {
      const a = fade(p, 0.1, 0.2), r = R * (1 - easeIn(clamp((p - 0.55) / 0.45)));
      for (let i = 0; i < 5; i++) {
        const q = i * TAU / 5 + t * 3, sx = x + Math.cos(q) * r, sy = y + Math.sin(q) * r * 0.6, c = RAINBOW[i], s = 16;
        add(g); glow(g, sx, sy, s * 2.6, c, a);
        over(g); g.globalAlpha = a; path(g, [[sx, sy - s * 1.3], [sx + s * 0.8, sy], [sx, sy + s * 1.3], [sx - s * 0.8, sy]]); solid(g, c, 2, '#ffffff');
        path(g, [[sx, sy - s * 1.3], [sx + s * 0.8, sy], [sx, sy]]); g.fillStyle = '#ffffff88'; g.fill();
      }
      if (p > 0.85) { add(g); glow(g, x, y, R * 1.2 * (p - 0.85) * 6, '#ffffff', (1 - p) * 6); }
    }, delay);
  }
  /** Hỗn Độn: thân tròn đỏ vàng không mặt, sáu chân, bốn cánh, bên trong xoáy hỗn mang. */
  function hundun(g, s, pal, t, a) {
    for (const k of [1, 0.75]) for (const side of [-1, 1]) { g.save(); g.translate(side * s * 0.4, -s * 0.2 * k); g.scale(k, k); L.wing(g, side, s * 1.1, Math.sin(t * 6) * 0.3 + 0.1, ['#ffffff', '#ffe08a', '#ff7a2a', '#7a1010'], a); g.restore(); }
    over(g); g.globalAlpha = a;
    for (let i = 0; i < 6; i++) { const x = (-0.6 + i * 0.24) * s, sw = Math.sin(t * 9 + i) * s * 0.05; g.strokeStyle = INK; g.lineWidth = s * 0.16; path(g, [[x, s * 0.4], [x + sw, s * 0.85]], false); g.stroke(); g.strokeStyle = '#c8301a'; g.lineWidth = s * 0.1; g.stroke(); }
    const body = g.createRadialGradient(-s * 0.2, -s * 0.3, s * 0.1, 0, 0, s * 0.95); body.addColorStop(0, '#ffe08a'); body.addColorStop(0.5, '#ff7a2a'); body.addColorStop(1, '#8a1010');
    g.beginPath(); g.ellipse(0, 0, s * 0.9, s * 0.72, 0, 0, TAU); solid(g, body, s * 0.04);
    g.save(); g.clip(); add(g);
    for (let i = 0; i < 5; i++) { g.globalAlpha = a * 0.6; g.strokeStyle = RAINBOW[i + 1]; g.lineWidth = s * 0.05; g.beginPath(); for (let k = 0; k < 40; k++) { const q = k * 0.3 + t * (2 + i * 0.4) + i, d = k * s * 0.018; g.lineTo(Math.cos(q) * d, Math.sin(q) * d * 0.8); } g.stroke(); }
    g.restore();
    add(g); glow(g, 0, 0, s * 0.4, '#ffffff', a * (0.6 + Math.sin(t * 8) * 0.3));
  }
  /** Bóng phân thân trùm áo choàng. */
  function shadeClone(g, s, pal, t, a) {
    const robe = g.createLinearGradient(0, -s, 0, s); robe.addColorStop(0, pal[2]); robe.addColorStop(1, pal[3] + '00');
    g.beginPath(); g.moveTo(0, -s); g.quadraticCurveTo(s * 0.45, -s * 0.95, s * 0.4, -s * 0.4); g.quadraticCurveTo(s * 0.8, s * 0.4, s * 0.6, s * 1.1); g.lineTo(-s * 0.6, s * 1.1); g.quadraticCurveTo(-s * 0.8, s * 0.4, -s * 0.4, -s * 0.4); g.quadraticCurveTo(-s * 0.45, -s * 0.95, 0, -s); g.closePath();
    g.fillStyle = robe; g.fill();
    add(g); for (const d of [-1, 1]) glow(g, d * s * 0.12, -s * 0.55, s * 0.12, pal[1], a);
    L.sword(g, s * 0.5, 0, s * 1.2, -0.9 + Math.sin(t * 6) * 0.2, pal, a);
  }

  /* ===== MÀN DIỄN ===== */
  const P = el => PAL[el];
  Object.assign(VFX.SHOWS, {
    /* Nhạc Sơn: quyền núi, hậu thổ, Thái Sơn áp đỉnh */
    earth: [
      c => { L.phantom(c.B.cx, c.B.cy, 70 * c.k, 0.75, c.P, fist, { drop: c.B.h * 0.6 }); later(0.36, () => { L.shock(c.B.cx, c.B.cy + 40, 120 * c.k, c.P); L.cracks(c.B.cx, c.B.cy + 40, c.B.w * 0.5, c.P); boulders(c.B.cx, c.B.cy + 40, 9, 14 * c.k, c.P, 0.9); FX.quake(18); }); },
      c => { L.dome(c.B.cx, c.B.cy, c.B.w * 0.46, c.P, 1.6, { glyph: '山' }); L.circle(c.B.cx, c.B.cy + c.B.h * 0.34, c.B.w * 0.46, c.P, 1.6, { squash: 0.3, runes: '厚土載物厚土載物' }); L.crystals(L.grid(c.B, [[0.15, 0.85], [0.35, 0.92], [0.65, 0.92], [0.85, 0.85]]), c.P, 60 * c.k, 1.3, 0.06); L.aura(c.C[0], c.C[1], 55, c.P, 1.3); },
      c => {
        L.dim(c.P, 2.3); L.circle(c.B.cx, c.B.cy + c.B.h * 0.25, c.B.w * 0.55, c.P, 2.1, { squash: 0.42, runes: '泰山壓頂泰山壓頂' });
        L.dragon([[c.B.x - 60, c.B.y + c.B.h], [c.B.x + c.B.w * 1.2, c.B.y + c.B.h * 0.85], [c.B.x - c.B.w * 0.2, c.B.y + c.B.h * 0.1], [c.B.x + c.B.w * 1.1, c.B.y - 40]], c.P, 40 * c.k, 1.8, { len: 0.7 });
        L.phantom(c.B.cx, c.B.cy, c.B.w * 0.48, 1.9, c.P, mountain, { drop: c.B.h * 1.2, delay: 0.4 });
        later(1.25, () => { FX.quake(32); FX.flash(c.P[1], 0.8); L.cracks(c.B.cx, c.B.cy + c.B.h * 0.3, c.B.w * 0.8, c.P); L.shock(c.B.cx, c.B.cy + c.B.h * 0.25, c.B.w * 0.5, c.P); boulders(c.B.cx, c.B.cy + c.B.h * 0.3, 18, 18 * c.k, c.P, 1.2); boulders(c.T[0], c.T[1], 6, 10, c.P, 0.8); });
      },
    ],
    /* Hoàng Sa: lưu sa, sa thuẫn, bão cát diệt thế */
    sand: [
      c => { stream(c.C, c.T, c.P, 0.9, 50); L.vortex(c.T[0], c.T[1], 90, c.P, 1.1); dust(c.B, c.P, 1.0, 40); L.vortex(c.B.cx, c.B.cy, c.B.w * 0.3, c.P, 1.0); },
      c => { L.tornado(c.C[0], c.C[1] + 60, 140, 50, c.P, 1.4); L.dome(c.B.cx, c.B.cy, c.B.w * 0.42, c.P, 1.5, { glyph: '沙' }); dust(c.B, c.P, 1.4, 50); },
      c => {
        L.dim(c.P, 2.4, 0.7); dust(c.B, c.P, 2.3, 140);
        for (const [i, x] of [[0, 0.15], [1, 0.85], [2, 0.5]]) L.tornado(c.B.x + x * c.B.w, c.B.y + c.B.h, c.B.h * 0.9, c.B.w * 0.16, c.P, 2.0, i * 0.15);
        L.dragon([[c.B.cx, c.B.y + c.B.h * 1.2], [c.B.cx - c.B.w * 0.6, c.B.cy], [c.B.cx + c.B.w * 0.5, c.B.y - 40], c.T], c.P, 46 * c.k, 2.0, { snake: true, wave: 1.2, len: 0.75, delay: 0.3 });
        later(1.4, () => { L.vortex(c.T[0], c.T[1], 140, c.P, 0.9); FX.quake(20); FX.flash(c.P[1], 0.6); });
      },
    ],
    /* Mộc Thanh Y: dây leo, cây sinh mệnh, Thanh Long hồi xuân */
    wood: [
      c => { vines([[[c.B.x + c.B.w * 0.2, c.B.y + c.B.h], c.T], [[c.B.x + c.B.w * 0.8, c.B.y + c.B.h], c.T], [[c.B.cx, c.B.y + c.B.h], [c.B.cx, c.B.y + c.B.h * 0.3]]], c.P, 1.2); L.petals(c.B, c.P, 26, 1.2, { size: 8 }); },
      c => { L.phantom(c.B.cx, c.B.cy + c.B.h * 0.1, c.B.w * 0.36, 1.8, c.P, tree); L.lotus(c.B.cx, c.B.y + c.B.h * 0.9, c.B.w * 0.3, c.P, 1.6); L.aura(c.C[0], c.C[1], 60, c.P, 1.5); L.petals(c.B, c.P, 30, 1.7, { size: 9 }); },
      c => {
        L.dim(c.P, 2.4, 0.6);
        for (let i = 0; i < 5; i++) L.phantom(c.B.x + c.B.w * (0.1 + i * 0.2), c.B.y + c.B.h * 0.82, c.B.w * 0.12, 1.9, c.P, tree, { delay: i * 0.08 });
        L.dragon([[c.B.x - 60, c.B.y + c.B.h * 0.7], [c.B.x + c.B.w * 1.15, c.B.y + c.B.h * 1.05], [c.B.x - c.B.w * 0.15, c.B.y - c.B.h * 0.1], c.T], c.P, 44 * c.k, 2.2, { len: 0.72, delay: 0.1 });
        vines([[[c.B.x + c.B.w * 0.1, c.B.y + c.B.h], c.T], [[c.B.x + c.B.w * 0.9, c.B.y + c.B.h], c.T], [[c.B.cx, c.B.y + c.B.h], c.T]], c.P, 1.5, 0.6, 12);
        L.petals(c.B, c.P, 70, 2.2, { size: 10 }); L.aura(c.C[0], c.C[1], 60, c.P, 2);
      },
    ],
    /* Mộc Vân Thiên: thương gai, mộc giáp, vạn cức xuyên thiên */
    thorn: [
      c => { for (let i = 0; i < 3; i++) L.arrow([c.C[0], c.C[1] + (i - 1) * 24], c.T, c.P, i * 0.13, 2.2 * c.k + 0.6); L.crystals([c.T], c.P, 46, 0.9); L.crystals(L.grid(c.B, [[0.5, 0.25], [0.5, 0.55], [0.5, 0.85]]), c.P, 50 * c.k, 0.9, 0.08); },
      c => { L.dome(c.B.cx, c.B.cy, c.B.w * 0.44, c.P, 1.6, { glyph: '木' }); vines([[[c.B.x, c.B.y + c.B.h], [c.B.cx, c.B.y + c.B.h * 0.2]], [[c.B.x + c.B.w, c.B.y + c.B.h], [c.B.cx, c.B.y + c.B.h * 0.2]]], c.P, 1.4); L.aura(c.C[0], c.C[1], 55, c.P, 1.4); },
      c => {
        L.dim(c.P, 2.3, 0.65);
        const spikes = []; for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) spikes.push([c.B.x + c.B.w * (0.08 + i * 0.17), c.B.y + c.B.h * (0.4 + r * 0.25)]);
        L.crystals(spikes, c.P, 62 * c.k, 1.4, 0.03);
        L.giantSword(c.B.cx, c.B.y + c.B.h * 0.8, c.B.h * 0.85, c.P, 0.35);
        vines([[[c.B.x, c.B.y + c.B.h], c.T], [[c.B.x + c.B.w, c.B.y + c.B.h * 0.6], c.T]], c.P, 1.4, 0.5, 11);
        later(0.9, () => { for (let i = 0; i < 6; i++) L.arrow(c.C, c.T, c.P, i * 0.08, 1.8); L.crystals([c.T], c.P, 70, 1.2); });
      },
    ],
    /* Kim Linh: tiền vàng, kim chung tráo, Bạch Hổ kim phong */
    metal: [
      c => { for (let i = 0; i < 4; i++) coin(c.C, c.T, c.P, i * 0.1, 1.3); for (let i = 0; i < 8; i++) coin(c.C, [c.B.x + rand(0.1, 0.9) * c.B.w, c.B.y + rand(0.15, 0.9) * c.B.h], c.P, 0.1 + i * 0.05); },
      c => { L.phantom(c.B.cx, c.B.cy, c.B.w * 0.34, 1.7, c.P, bell, { drop: c.B.h * 0.5 }); L.circle(c.B.cx, c.B.cy + c.B.h * 0.36, c.B.w * 0.46, c.P, 1.7, { squash: 0.3, runes: '金鐘罩體金鐘罩體' }); later(0.5, () => { FX.quake(8); FX.ring(c.B.cx, c.B.cy, c.P[1], c.B.w * 0.6, 0.6); }); },
      c => {
        L.dim(c.P, 2.3, 0.7);
        L.phantom(c.B.cx, c.B.cy, c.B.w * 0.36, 1.9, c.P, L.tigerFace, { delay: 0.1 });
        L.swordArray([c.B.cx, c.B.cy], c.T, 16, c.B.w * 0.42, 110 * c.k, c.P);
        later(1.1, () => { L.slashes(c.T[0], c.T[1], 85, c.P, 6, 0.07, 50); L.pillar(c.T[0], c.T[1], 34, c.P, 0.8); FX.quake(20); });
      },
    ],
    /* Kiếm Vô Trần: kiếm khí, kiếm ý, nhất kiếm khai thiên */
    blade: [
      c => { for (let i = 0; i < 4; i++) { const k = i / 3; L.slash(lerp(c.C[0], c.T[0], k), lerp(c.C[1], c.T[1], k), 70 + i * 12, -0.2, c.P, i * 0.06, 0.35); } L.slash(c.B.cx, c.B.cy, c.B.w * 0.45, 1.4, c.P, 0.1, 0.45); },
      c => { swordRing(c.C[0], c.C[1], 80, 8, 70, c.P, 1.5); swordRing(c.B.cx, c.B.cy, c.B.w * 0.36, 12, 90 * c.k, c.P, 1.5, 0.1); L.circle(c.B.cx, c.B.cy, c.B.w * 0.4, c.P, 1.5, { runes: '劍意通玄劍意通玄', spin: 2 }); L.aura(c.C[0], c.C[1], 55, c.P, 1.4); },
      c => {
        L.dim(c.P, 2.1, 0.85);
        rift([c.B.x - 120, c.B.y - 60], [c.B.x + c.B.w + 120, c.B.y + c.B.h + 60], 60, c.P, 1.8, 0.45);
        L.giantSword(c.B.cx, c.B.cy, c.B.h * 0.9, c.P, 0.05);
        later(0.5, () => { FX.flash('#ffffff', 0.7); L.slash(c.B.cx, c.B.cy, c.B.w * 0.7, -0.75, c.P, 0, 0.6); L.slash(c.T[0], c.T[1], 140, -0.75, c.P, 0.05, 0.6); FX.quake(28); });
      },
    ],
    /* Vô Cực: âm dương, hỗn nguyên, khai thiên tích địa */
    chaos: [
      c => { taiji(c.B.cx, c.B.cy, c.B.w * 0.24, 1.1, { spin: 4 }); L.comet([c.B.cx - 30, c.B.cy], c.T, 16, ['#ffffff', '#ffffff', '#c8c8ff', '#8080a0'], 0.45, 0.3, { rock: false }); L.comet([c.B.cx + 30, c.B.cy], c.T, 16, ['#e38bff', '#7a4ac8', '#2a0a5a', '#05000f'], 0.45, 0.42, { rock: false }); },
      c => { taiji(c.B.cx, c.B.cy, c.B.w * 0.3, 1.7, { spin: 1.5 }); stones5(c.B.cx, c.B.cy, c.B.w * 0.42, 1.6); L.aura(c.C[0], c.C[1], 60, c.P, 1.5); L.lotus(c.B.cx, c.B.y + c.B.h * 0.9, c.B.w * 0.32, c.P, 1.6); },
      c => {
        L.dim(c.P, 2.7, 0.88);
        L.vortex(c.B.cx, c.B.cy, c.B.w * 0.8, c.P, 2.5, { out: true, n: 70 });
        taiji(c.B.cx, c.B.y + c.B.h * 0.15, c.B.w * 0.18, 2.4, { spin: 2 });
        axeSwing(c.B.cx + c.B.w * 0.55, c.B.y - c.B.h * 0.15, c.B.h * 1.0, c.P, 1.6, 0.25);
        rift([c.B.cx, c.B.y - c.B.h * 0.2], [c.B.cx - c.B.w * 0.1, c.B.y + c.B.h * 1.15], 70, c.P, 1.8, 0.85);
        later(0.85, () => { FX.flash('#ffffff', 1); FX.quake(34); L.cracks(c.B.cx, c.B.cy + c.B.h * 0.3, c.B.w * 0.9, c.P); L.shock(c.B.cx, c.B.cy, c.B.w * 0.55, c.P); for (let i = 0; i < 6; i++) L.comet([c.B.cx, c.B.y - 80], [c.B.x + rand(0, 1) * c.B.w, c.B.y + rand(0.2, 1) * c.B.h], 12, [RAINBOW[i], RAINBOW[i], RAINBOW[(i + 2) % 6], '#2a0a5a'], 0.4, i * 0.05, { rock: false }); });
        later(1.4, () => { L.pillar(c.T[0], c.T[1], 44, c.P, 0.8); stones5(c.T[0], c.T[1], 70, 0.8); });
      },
    ],
    /* Nguyên Linh: tinh hà, ngũ sắc bổ thiên, vạn tượng quy nguyên */
    genesis: [
      c => { for (let i = 0; i < 7; i++) { const to = i < 2 ? c.T : [c.B.x + rand(0.1, 0.9) * c.B.w, c.B.y + rand(0.2, 0.9) * c.B.h]; L.comet([to[0] + rand(80, 200), to[1] - rand(220, 360)], to, 11 * c.k + 4, [RAINBOW[i % 6], RAINBOW[i % 6], '#ffffff', '#2a0a5a'], 0.45, i * 0.07, { rock: false }); } },
      c => { stones5(c.B.cx, c.B.cy, c.B.w * 0.45, 1.6); L.lotus(c.B.cx, c.B.cy, c.B.w * 0.42, ['#ffffff', '#ffd6ff', '#c57bff', '#5ab8ff'], 1.7, 0.4); L.aura(c.C[0], c.C[1], 60, c.P, 1.5); L.petals(c.B, RAINBOW, 34, 1.6, { swirl: true, size: 9 }); },
      c => {
        L.dim(c.P, 2.6, 0.75); L.vortex(c.B.cx, c.B.cy, c.B.w * 0.9, c.P, 2.4, { out: true, n: 80 });
        L.dragon([[c.B.x - 60, c.B.y + c.B.h], [c.B.x + c.B.w * 1.1, c.B.y + c.B.h * 0.7], [c.B.x, c.B.y], c.T], PAL.jade, 40 * c.k, 2.2, { len: 0.68 });
        L.bird([[c.B.x + c.B.w + 80, c.B.y + c.B.h], [c.B.x, c.B.y + c.B.h * 0.7], [c.B.x + c.B.w, c.B.y + c.B.h * 0.1], c.T], ['#ffffff', '#ffe08a', '#ff5a7a', '#a46bff'], 170 * c.k, 2.2, { tail: 7, delay: 0.15 });
        L.lotus(c.B.cx, c.B.cy, c.B.w * 0.5, ['#ffffff', '#ffd6ff', '#c57bff', '#5ab8ff'], 2.2);
        later(1.6, () => { FX.flash('#ffe8ff', 0.8); stones5(c.T[0], c.T[1], 80, 0.7); FX.quake(18); });
      },
    ],
    /* Thái Hư: hư không trảm, phân thân, Hỗn Độn thôn thiên */
    void: [
      c => { const VP = PAL.void; L.slash(c.T[0], c.T[1], 85, 0.6, VP, 0, 0.45); L.slash(c.T[0], c.T[1], 85, 2.5, VP, 0.12, 0.45); rift([c.B.x + c.B.w * 0.1, c.B.y + c.B.h * 0.2], [c.B.x + c.B.w * 0.9, c.B.y + c.B.h * 0.8], 30, VP, 1.0, 0.05); },
      c => { const VP = PAL.void; for (let i = 0; i < 4; i++) { const q = i * TAU / 4 + 0.6; L.phantom(c.B.cx + Math.cos(q) * c.B.w * 0.3, c.B.cy + Math.sin(q) * c.B.h * 0.28, 60 * c.k, 1.3, VP, shadeClone, { delay: i * 0.08 }); } L.vortex(c.C[0], c.C[1], 100, VP, 1.2, { out: true }); },
      c => {
        const VP = PAL.void;
        L.dim(VP, 2.6, 0.9); L.blackhole(c.B.cx, c.B.cy + c.B.h * 0.15, c.B.w * 0.14, VP, 2.2);
        L.phantom(c.B.cx, c.B.cy - c.B.h * 0.12, c.B.w * 0.34, 2.2, c.P, hundun, { delay: 0.2 });
        rift([c.B.x - 60, c.B.cy - c.B.h * 0.35], [c.B.x + c.B.w + 60, c.B.cy - c.B.h * 0.25], 50, VP, 1.6, 0.1);
        later(1.4, () => { FX.flash('#d8b8ff', 0.8); FX.quake(26); L.vortex(c.T[0], c.T[1], 130, VP, 0.8); });
      },
    ],
  });
})();
