'use strict';
/* ===== HIỆU ỨNG KỸ NĂNG kiểu phim tiên hiệp: thần thú, trận pháp, thiên tượng =====
   Mọi thứ vẽ trên lớp FX toàn màn hình, không chặn thao tác. Mỗi chiêu là một "màn diễn" trong bảng SHOWS. */

const VFX = (() => {
  const TAU = Math.PI * 2;
  /* bảng màu: [lõi sáng, sáng, chính, sâu] */
  const PAL = {
    fire:    ['#fff6c8', '#ffb52e', '#ff4d17', '#a3081c'],
    ice:     ['#ffffff', '#c6f6ff', '#4fc4ff', '#2246c8'],
    thunder: ['#ffffff', '#fff27a', '#b070ff', '#4a1fc0'],
    poison:  ['#f4ffc0', '#a8ff3c', '#1fb85a', '#7a24b8'],
    wind:    ['#ffffff', '#bfffe8', '#33e0ae', '#0b7f98'],
    dark:    ['#f6c8ff', '#c050ee', '#5c179c', '#c8104e'],
    light:   ['#ffffff', '#fff3ae', '#ffce3c', '#ff8fd0'],
    blood:   ['#ffe0dc', '#ff4560', '#b00024', '#4a0014'],
    earth:   ['#fff3d0', '#ffc861', '#c8862f', '#5a3210'],
    wood:    ['#f2ffd8', '#9dff7a', '#2fb45a', '#0e5a2a'],
    metal:   ['#ffffff', '#fff1b8', '#e0b84a', '#6a5a7a'],
    chaos:   ['#ffffff', '#ffd6ff', '#b07bff', '#2a0a5a'],
  };
  const rand = (a, b) => a + Math.random() * (b - a);
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = v => Math.max(0, Math.min(1, v));
  const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);
  const easeIn = t => Math.pow(clamp(t), 3);
  /** hiện dần rồi tắt dần */
  const fade = (p, i = 0.12, o = 0.25) => clamp(Math.min(p / i, (1 - p) / o));

  /* ----- nền tảng ----- */
  const glows = new Map();
  function glowSprite(color) {
    let c = glows.get(color);
    if (c) return c;
    c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, color); gr.addColorStop(0.35, color + 'aa'); gr.addColorStop(1, color + '00');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    glows.set(color, c);
    const img = new Image(); img.onload = () => glows.set(color, img); img.src = c.toDataURL();   // ảnh thường không bị xóa khi mất ngữ cảnh đồ họa
    return c;
  }
  /* Ngân sách vệt sáng mỗi khung hình: máy yếu (FX.lite) vẽ ít hơn để không giật. */
  let frame = -1, budget = 0;
  function glow(g, x, y, r, color, a = 1) {
    if (a <= 0 || r <= 0) return;
    if (frame !== FX.frame) { frame = FX.frame; budget = FX.lite ? 260 : 700; }
    if (--budget < 0 && r < 60) return;
    g.globalAlpha = Math.min(1, a);
    g.drawImage(glowSprite(color), x - r, y - r, r * 2, r * 2);
  }
  /** fn(g, p, t) chạy trong `dur` giây, bắt đầu sau `delay` giây. */
  const SPEED = 0.62;   // mọi màn diễn chạy nhanh hơn: chiêu ngắn gọn, trận không bị chờ
  /* Mỗi lúc chỉ diễn một chiêu: chiêu mới xóa màn cũ, chiêu yếu hơn của quái không chen ngang chiêu lớn của người chơi. */
  let castId = 0, stage = { id: 0, prio: -1, until: 0 };
  const clock = () => performance.now() / 1000;
  function show(dur, fn, delay = 0) {
    dur *= SPEED; delay *= SPEED;
    stage.until = Math.max(stage.until, clock() + dur + delay);
    FX.add({ type: 'draw', cast: castId, dur: dur + delay, fn: (g, t) => { if (t >= delay) fn(g, clamp((t - delay) / dur), t - delay); } });
  }
  /** chạy một lần sau `delay` giây (cùng đồng hồ với hiệu ứng) */
  function later(delay, fn) {
    delay *= SPEED;
    let done = false;
    FX.add({ type: 'draw', cast: castId, dur: delay + 0.1, fn: (g, t) => { if (!done && t >= delay) { done = true; fn(); } } });
  }
  const add = g => { g.globalCompositeOperation = 'lighter'; };
  const over = g => { g.globalCompositeOperation = 'source-over'; };
  function path(g, pts, close = true) {
    g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (close) g.closePath();
  }

  /* ----- phông nền ----- */
  /** Lớp tối dựng sẵn một lần cho mỗi màu (vẽ gradient toàn màn hình mỗi khung rất tốn). */
  const dims = new Map();
  function dimSprite(color) {
    let c = dims.get(color);
    if (c) return c;
    c = document.createElement('canvas'); c.width = 320; c.height = 200;
    const g = c.getContext('2d'), gr = g.createRadialGradient(160, 100, 30, 160, 100, 190);
    gr.addColorStop(0, '#05010eaa'); gr.addColorStop(0.7, '#05010ef4'); gr.addColorStop(1, color);
    g.fillStyle = gr; g.fillRect(0, 0, 320, 200);
    dims.set(color, c);
    const img = new Image(); img.onload = () => dims.set(color, img); img.src = c.toDataURL();   // ảnh thường không bị xóa khi mất ngữ cảnh đồ họa
    return c;
  }
  let holes = [];
  /** Trời tối lại, viền màn hình nhuộm màu hệ. */
  function dim(pal, dur, strength = 0.6) {
    strength *= 0.6;   // nhẹ tay để vẫn nhìn thấy bàn cờ
    show(dur, (g, p) => {
      const { width: w, height: h } = g.canvas, a = fade(p, 0.15, 0.3);
      over(g); g.globalAlpha = a * strength;
      // khoét lỗ ở hai bàn cờ: chỉ làm tối xung quanh, ô cờ luôn nhìn rõ
      g.beginPath(); g.rect(0, 0, w, h);
      for (const r of holes) g.rect(r.x + r.w, r.y, -r.w, r.h);
      g.clip('evenodd');
      g.drawImage(dimSprite(pal[3]), 0, 0, w, h);
    });
  }

  /** Trận pháp xoay: vòng đồng tâm, sao, bát quái. squash < 1 là nằm trên mặt đất. */
  function circle(x, y, r, pal, dur, { squash = 1, spin = 1, delay = 0, runes = '乾兌離震巽坎艮坤', points = 8 } = {}) {
    show(dur, (g, p, t) => {
      const R = r * easeOut(p * 3), a = fade(p, 0.1, 0.3);
      add(g); glow(g, x, y, R * 1.25, pal[2], a * 0.35);
      g.save(); g.translate(x, y); g.scale(1, squash); g.globalAlpha = a;
      for (const [k, w, c] of [[1, 3.5, pal[1]], [0.88, 1.5, pal[0]], [0.62, 2.5, pal[2]], [0.3, 1.5, pal[1]]]) {
        g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(0, 0, R * k, 0, TAU); g.stroke();
      }
      g.rotate(t * spin);
      g.strokeStyle = pal[1]; g.lineWidth = 2;
      for (const off of [0, Math.PI / points * 2]) {
        path(g, Array.from({ length: points }, (_, i) => { const q = off / 2 + i * TAU / points * 3; return [Math.cos(q) * R * 0.62, Math.sin(q) * R * 0.62]; }));
        g.stroke();
      }
      g.rotate(-t * spin * 2);
      g.fillStyle = pal[0]; g.font = `700 ${Math.max(9, R * 0.13)}px serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
      [...runes].forEach((ch, i, all) => {
        g.save(); g.rotate(i * TAU / all.length); g.fillText(ch, 0, -R * 0.755); g.restore();
      });
      g.textBaseline = 'alphabetic';
      g.restore();
    }, delay);
  }

  /* ----- thần long: thân uốn theo đường cong, đầu có sừng, râu, bờm ----- */
  const bez = (P, u) => {
    const v = 1 - u, k = [v * v * v, 3 * v * v * u, 3 * v * u * u, u * u * u];
    return [0, 1].map(i => k[0] * P[0][i] + k[1] * P[1][i] + k[2] * P[2][i] + k[3] * P[3][i]);
  };
  const INK = '#14040c';
  /** Viền + tô một hình khối cho nét sắc, không bị nhòe. */
  function solid(g, fill, lw, ink = INK) { g.fillStyle = fill; g.fill(); if (lw) { g.strokeStyle = ink; g.lineWidth = lw; g.stroke(); } }
  /** Dải thân thuôn dần quanh một đường sống lưng; side = [từ, đến] tính theo bề ngang (-1 bụng … 1 lưng). */
  function ribbon(g, S, from = -1, to = 1) {
    g.beginPath();
    S.forEach((o, i) => { const x = o.x + o.nx * o.w * to, y = o.y + o.ny * o.w * to; if (i) g.lineTo(x, y); else g.moveTo(x, y); });
    for (let i = S.length - 1; i >= 0; i--) { const o = S[i]; g.lineTo(o.x + o.nx * o.w * from, o.y + o.ny * o.w * from); }
    g.closePath();
  }
  /** Móng vuốt cong. */
  function talon(g, x, y, q, l, color = '#fff1c8') {
    g.save(); g.translate(x, y); g.rotate(q);
    g.beginPath(); g.moveTo(0, -l * 0.2); g.quadraticCurveTo(l * 0.8, -l * 0.35, l, l * 0.38); g.quadraticCurveTo(l * 0.55, 0.02 * l, 0, l * 0.2); g.closePath();
    solid(g, color, l * 0.08);
    g.restore();
  }
  /** Chân: đùi to, cẳng gập, bàn xòe 4 vuốt. pts = [hông, khuỷu, cổ chân] */
  function limb(g, [A, K, F], w, fill, belly) {
    const seg = (p, q, w0, w1) => {
      const a = Math.atan2(q[1] - p[1], q[0] - p[0]), s = Math.sin(a), c = Math.cos(a);
      g.beginPath(); g.moveTo(p[0] - s * w0, p[1] + c * w0);
      g.quadraticCurveTo((p[0] + q[0]) / 2 - s * w0 * 1.15, (p[1] + q[1]) / 2 + c * w0 * 1.15, q[0] - s * w1, q[1] + c * w1);
      g.lineTo(q[0] + s * w1, q[1] - c * w1);
      g.quadraticCurveTo((p[0] + q[0]) / 2 + s * w0 * 1.15, (p[1] + q[1]) / 2 - c * w0 * 1.15, p[0] + s * w0, p[1] - c * w0);
      g.closePath(); solid(g, fill, w * 0.16);
    };
    seg(A, K, w, w * 0.5); seg(K, F, w * 0.55, w * 0.34);
    const a = Math.atan2(F[1] - K[1], F[0] - K[0]);
    g.beginPath(); g.arc(F[0], F[1], w * 0.42, 0, TAU); solid(g, belly, w * 0.14);
    for (const d of [-1.05, -0.35, 0.35]) talon(g, F[0] + Math.cos(a + d) * w * 0.3, F[1] + Math.sin(a + d) * w * 0.3, a + d - 0.15, w * 1.05);
    talon(g, F[0], F[1], a + 2.4, w * 0.7);
  }
  /** Ngọn lửa / chỏm bờm uốn lượn, gốc tại (x,y), hướng q. */
  function tuft(g, x, y, q, l, w, bend, color, lw = 0) {
    const c = Math.cos(q), s = Math.sin(q), at = (u, v) => [x + c * u - s * v, y + s * u + c * v];
    g.beginPath(); g.moveTo(...at(0, -w));
    g.bezierCurveTo(...at(l * 0.4, -w * 1.1 + bend * 0.6), ...at(l * 0.65, bend * 1.1), ...at(l, bend * 0.2));
    g.bezierCurveTo(...at(l * 0.6, bend * 0.5 + w * 0.2), ...at(l * 0.35, w * 1.3 + bend * 0.2), ...at(0, w));
    g.closePath(); solid(g, color, lw);
  }

  /* ----- thần long phương Đông (snake = mãng xà) ----- */
  function dragon(P, pal, size, dur, { delay = 0, snake = false, wave = 1, len = 0.55 } = {}) {
    if (!snake) size *= 1.18;
    const at = (u, t) => {
      const [x, y] = bez(P, u), [x2, y2] = bez(P, u + 0.01), a = Math.atan2(y2 - y, x2 - x);
      const s = Math.sin(u * 15 - t * 7) * size * 0.75 * wave;
      return [x - Math.sin(a) * s, y + Math.cos(a) * s];
    };
    let L = 0;
    for (let i = 0, last = P[0]; i <= 24; i++) { const q = bez(P, i / 24); L += Math.hypot(q[0] - last[0], q[1] - last[1]); last = q; }
    len = Math.min(len, 900 / Math.max(1, L));
    const N = 46;
    show(dur, (g, p, t) => {
      const head = lerp(0.02, 1 + len * 0.7, p * p * 0.4 + p * 0.6), a = fade(p, 0.08, 0.16);
      const S = [];
      for (let i = N; i >= 0; i--) {
        const u = head - (i / N) * len;
        if (u < 0 || u > 1.1) continue;
        const k = 1 - i / N, [x, y] = at(u, t), [x2, y2] = at(u + 0.004, t), q = Math.atan2(y2 - y, x2 - x);
        const w = size * (0.05 + 0.5 * Math.min(1, k * 1.9)) * (k > 0.82 ? 1 - (k - 0.82) * 1.3 : 1);
        S.push({ x, y, q, w, k, i: N - i });
      }
      if (S.length < 4) return;
      const H = S[S.length - 1], up = Math.cos(H.q) < 0 ? -1 : 1;   // lưng luôn quay lên phía trên
      for (const o of S) { o.nx = Math.sin(o.q) * up; o.ny = -Math.cos(o.q) * up; }
      add(g);
      for (let i = 0; i < S.length; i += 3) glow(g, S[i].x, S[i].y, S[i].w * 3.2, pal[2], a * 0.42);
      over(g); g.globalAlpha = a; g.lineJoin = 'round'; g.lineCap = 'round';
      const leg = (o, side, far) => {
        const f = [Math.cos(o.q), Math.sin(o.q)], dn = [-o.nx, -o.ny], swing = Math.sin(t * 8 + o.i + (far ? 2 : 0)) * 0.25;
        const A = [o.x, o.y], K = [o.x + dn[0] * size * 0.8 - f[0] * size * (0.25 - swing) * side, o.y + dn[1] * size * 0.8 - f[1] * size * (0.25 - swing) * side];
        const F = [K[0] + dn[0] * size * 0.38 + f[0] * size * 0.7, K[1] + dn[1] * size * 0.38 + f[1] * size * 0.7];
        tuft(g, K[0], K[1], o.q + Math.PI + 0.3 * up, size * 1.1, size * 0.16, Math.sin(t * 9 + o.i) * size * 0.25, pal[1]);
        limb(g, [A, K, F], size * (far ? 0.24 : 0.3), far ? pal[3] : pal[2], pal[1]);
      };
      const legsAt = snake ? [] : [0.3, 0.74].map(k => S.find(o => o.k >= k)).filter(Boolean);
      for (const o of legsAt) leg({ ...o, x: o.x + Math.cos(o.q) * size * 0.45, y: o.y + Math.sin(o.q) * size * 0.45 }, 1, true);
      if (!snake) {
        // bờm lửa dọc sống lưng
        for (let i = 1; i < S.length - 1; i += 2) {
          const o = S[i], q = Math.atan2(o.ny, o.nx), back = o.q + Math.PI, mix = Math.atan2(Math.sin(q) * 0.7 + Math.sin(back), Math.cos(q) * 0.7 + Math.cos(back));
          tuft(g, o.x + o.nx * o.w * 0.65, o.y + o.ny * o.w * 0.65, mix, o.w * (2 + Math.sin(t * 10 + i) * 0.3), o.w * 0.42, Math.sin(t * 8 + i) * o.w * 0.3, i % 4 === 1 ? pal[1] : pal[3], size * 0.035);
        }
        // chỏm đuôi
        const T = S[0], back = Math.atan2(T.y - S[2].y, T.x - S[2].x);
        for (const [d, c, m] of [[-0.55, pal[3], 1.7], [0.55, pal[3], 1.7], [-0.25, pal[2], 2.1], [0.25, pal[2], 2.1], [0, pal[1], 2.6]]) tuft(g, T.x, T.y, back + d, size * m, size * 0.22, Math.sin(t * 9 + d * 6) * size * 0.4, c, size * 0.04);
      }
      // thân: khối liền, lưng sậm, bụng có đốt, vảy xếp lớp
      ribbon(g, S); solid(g, pal[2], size * 0.11);
      ribbon(g, S, 0.4, 0.98); solid(g, pal[3], 0);
      ribbon(g, S, -0.98, -0.34); solid(g, pal[1], 0);
      g.strokeStyle = INK; g.lineWidth = size * 0.035;
      for (const o of S) {
        const fx = Math.cos(o.q), fy = Math.sin(o.q);
        path(g, [[o.x - o.nx * o.w * 0.34, o.y - o.ny * o.w * 0.34], [o.x - o.nx * o.w * 0.97 - fx * o.w * 0.22, o.y - o.ny * o.w * 0.97 - fy * o.w * 0.22]], false); g.stroke();
      }
      g.lineWidth = Math.max(1, size * 0.04);
      for (const [row, off] of [[0.66, 0], [0.26, 1], [-0.12, 0]]) {
        g.strokeStyle = row > 0.5 ? pal[1] : INK;
        for (let i = off; i < S.length - 1; i += 2) {
          const o = S[i], cx = o.x + o.nx * o.w * row, cy = o.y + o.ny * o.w * row;
          g.beginPath(); g.arc(cx, cy, o.w * 0.24, o.q - 1.5, o.q + 1.5); g.stroke();
        }
      }
      add(g); g.globalAlpha = a * 0.7; g.strokeStyle = pal[0]; g.lineWidth = size * 0.07;
      g.beginPath(); S.forEach(o => g.lineTo(o.x + o.nx * o.w * 0.9, o.y + o.ny * o.w * 0.9)); g.stroke();
      over(g); g.globalAlpha = a;
      for (const o of legsAt) leg(o, 1, false);
      const B2 = S[S.length - 3];
      dragonHead(g, H.x, H.y, Math.atan2(H.y - B2.y, H.x - B2.x), size * (snake ? 0.82 : 1.08), pal, a, t, snake);
      add(g);
      for (let i = 0; i < 9; i++) { const o = S[Math.floor(Math.random() * S.length)]; glow(g, o.x + rand(-size, size) * 1.3, o.y + rand(-size, size) * 1.3, rand(size * 0.06, size * 0.22), pal[Math.random() < 0.5 ? 0 : 1], a); }
    }, delay);
  }

  function dragonHead(g, x, y, q, h, pal, a, t, snake) {
    g.save(); g.translate(x, y); g.rotate(q); if (Math.cos(q) < 0) g.scale(1, -1);
    const jaw = 0.34 + Math.sin(t * 9) * 0.08, X = v => v * h;
    const shape = pts => path(g, pts.map(([u, v]) => [X(u), X(v)]));
    add(g); glow(g, X(0.6), 0, X(2.4), pal[2], a * 0.6);
    over(g); g.globalAlpha = a; g.lineJoin = 'round'; g.lineCap = 'round';
    if (!snake) {
      // bờm sau gáy
      for (let i = 0; i < 9; i++) {
        const v = -0.65 + i * 0.15;
        tuft(g, X(-0.15), X(v), Math.PI + v * 0.85, X(1.9 - Math.abs(v) * 0.5 + Math.sin(t * 8 + i) * 0.2), X(0.17), Math.sin(t * 7 + i * 1.4) * X(0.35), [pal[3], pal[2], pal[1]][i % 3], X(0.035));
      }
      // sừng hươu nhiều nhánh
      for (const [dx, dy, k, col] of [[0.18, -0.1, 0.85, '#c79a55'], [0, 0, 1, '#ffe7b0']]) {
        g.save(); g.translate(X(dx), X(dy));
        g.beginPath(); g.moveTo(X(0.12), X(-0.62));
        g.bezierCurveTo(X(-0.3), X(-1.15 * k), X(-0.9), X(-1.2 * k), X(-1.85 * k), X(-1.55 * k));
        g.bezierCurveTo(X(-1.2), X(-1.18 * k), X(-1.05), X(-1.02 * k), X(-0.9), X(-0.98 * k));
        g.lineTo(X(-1.25), X(-0.72 * k)); g.lineTo(X(-0.68), X(-0.86 * k));
        g.bezierCurveTo(X(-0.5), X(-0.75), X(-0.3), X(-0.6), X(-0.22), X(-0.48)); g.closePath();
        solid(g, col, X(0.065));
        g.beginPath(); g.moveTo(X(-0.55), X(-1.05 * k)); g.quadraticCurveTo(X(-0.55), X(-1.5 * k), X(-0.2), X(-1.8 * k)); g.quadraticCurveTo(X(-0.88), X(-1.55 * k), X(-0.9), X(-1.1 * k)); g.closePath();
        solid(g, col, X(0.065));
        g.restore();
      }
    }
    // họng
    shape([[0.1, 0.02], [1.75, -0.08], [1.5 * Math.cos(jaw), 1.5 * Math.sin(jaw) + 0.15], [0.1, 0.25]]); solid(g, '#4a0210', 0);
    add(g); glow(g, X(0.85), X(0.22), X(0.75), pal[1], a); over(g); g.globalAlpha = a;
    // hàm dưới
    g.save(); g.translate(X(0.05), X(0.1)); g.rotate(jaw); g.translate(X(-0.05), X(-0.1));
    for (const [u, l] of [[1.52, 0.38], [1.28, 0.18], [1.05, 0.2], [0.82, 0.17], [0.6, 0.22]]) { shape([[u - 0.09, 0.17], [u, 0.17 - l], [u + 0.07, 0.19]]); solid(g, '#fffbe8', X(0.03)); }
    if (!snake) for (let i = 0; i < 5; i++) tuft(g, X(0.25 + i * 0.24), X(0.46), 2.5 + i * 0.07, X(0.85 - i * 0.07), X(0.09), Math.sin(t * 8 + i) * X(0.2), i % 2 ? pal[1] : pal[3], X(0.025));
    shape([[-0.25, 0.08], [0.55, 0.14], [1.6, 0.12], [1.82, 0.0], [1.74, 0.32], [1.3, 0.46], [0.6, 0.6], [-0.1, 0.58], [-0.45, 0.4]]); solid(g, pal[2], X(0.075));
    shape([[0.1, 0.4], [0.7, 0.42], [1.45, 0.34], [1.2, 0.45], [0.55, 0.57], [0, 0.55]]); solid(g, pal[1], 0);
    g.restore();
    // gai má
    for (const [u, v, d, l] of [[-0.2, 0.05, 2.75, 0.95], [-0.25, 0.22, 2.45, 0.8], [-0.1, -0.1, 3.05, 1.05]]) { shape([[u, v - 0.12], [u + Math.cos(d) * l, v + Math.sin(d) * l], [u + 0.12, v + 0.14]]); solid(g, pal[3], X(0.055)); }
    // sọ, gờ mày, mõm gồ
    shape([[-0.6, -0.3], [-0.3, -0.68], [0.12, -0.74], [0.42, -0.9], [0.62, -0.62], [0.95, -0.4], [1.3, -0.42], [1.52, -0.66], [1.82, -0.58], [1.98, -0.34], [1.97, -0.08], [1.82, 0.12], [1.7, -0.06], [1.2, -0.01], [0.62, 0.07], [0.15, 0.04], [-0.55, 0.3]]);
    const skull = g.createLinearGradient(0, X(-0.9), 0, X(0.2)); skull.addColorStop(0, pal[3]); skull.addColorStop(0.55, pal[2]); skull.addColorStop(1, pal[1]);
    solid(g, skull, X(0.085));
    // vằn sống mũi, lỗ mũi
    g.strokeStyle = INK; g.lineWidth = X(0.045);
    for (const u of [0.9, 1.1, 1.3]) { g.beginPath(); g.moveTo(X(u), X(-0.4)); g.quadraticCurveTo(X(u - 0.12), X(-0.28), X(u - 0.02), X(-0.16)); g.stroke(); }
    g.beginPath(); g.ellipse(X(1.72), X(-0.38), X(0.11), X(0.065), -0.5, 0, TAU); solid(g, INK, 0);
    // răng trên, hai nanh dài
    for (const [u, l] of [[1.68, 0.5], [1.46, 0.2], [1.24, 0.24], [1.02, 0.19], [0.82, 0.36], [0.6, 0.15]]) { shape([[u - 0.1, -0.03], [u - 0.02, l], [u + 0.08, -0.04]]); solid(g, '#fffbe8', X(0.03)); }
    // mắt dữ dưới gờ mày sắc
    shape([[0.2, -0.46], [0.72, -0.4], [0.56, -0.24], [0.3, -0.27]]); solid(g, '#fff25a', X(0.05));
    g.beginPath(); g.ellipse(X(0.52), X(-0.35), X(0.032), X(0.09), 0.2, 0, TAU); solid(g, INK, 0);
    shape([[-0.18, -0.74], [0.32, -0.58], [0.85, -0.38], [0.5, -0.66], [0.1, -0.86], [-0.35, -0.98], [-0.05, -0.76]]); solid(g, pal[3], X(0.05));
    add(g); glow(g, X(0.48), X(-0.34), X(0.5), '#fff25a', a * 0.75);
    // râu rồng / lưỡi chẻ, khói mũi
    if (snake) {
      g.strokeStyle = '#ff4a7a'; g.lineWidth = X(0.08);
      const l = X(2.35 + Math.sin(t * 20) * 0.2);
      path(g, [[X(1.4), X(0.2)], [l, X(0.28)], [l + X(0.35), X(0.1)]], false); g.stroke();
      path(g, [[l, X(0.28)], [l + X(0.35), X(0.46)]], false); g.stroke();
    } else {
      for (const [d, lift] of [[-1, 0.2], [1, 0]]) {
        g.beginPath(); g.moveTo(X(1.82), X(-0.18 - lift * 0.5));
        g.bezierCurveTo(X(2.7), X(d * 0.7), X(1.5), X(d * 1.35 + Math.sin(t * 7) * 0.3), X(-0.2), X(d * 1.15 + Math.sin(t * 7 + 1) * 0.35));
        g.bezierCurveTo(X(-0.9), X(d * 1.05), X(-1.2), X(d * 1.4), X(-1.7), X(d * 1.25 + Math.sin(t * 7 + 2) * 0.4));
        g.strokeStyle = pal[1]; g.lineWidth = X(0.095); g.stroke(); g.strokeStyle = pal[0]; g.lineWidth = X(0.035); g.stroke();
      }
    }
    for (let i = 0; i < 5; i++) { const k = (t * 1.6 + i / 5) % 1; glow(g, X(1.95 + k * 1.3), X(-0.45 - k * 0.5), X(0.12 + k * 0.35), pal[1], a * (1 - k) * 0.7); }
    g.restore();
  }

  /* ----- cự long phương Tây: cánh dơi, cổ cong, đuôi gai, phun hơi thở ----- */
  const DRAKE = {
    fire: { body: '#b2200f', shade: '#560709', belly: '#f0a845', wing: '#e04a14', wingDeep: '#4d0510', horn: '#f6dfae', eye: '#fff25a' },
    dark: { body: '#35154f', shade: '#12041f', belly: '#7d4596', wing: '#8a1763', wingDeep: '#1c0430', horn: '#cdb8e8', eye: '#ff2d5e' },
  };
  /** Dải thuôn theo đường cong bezier trong hệ tọa độ riêng. */
  function taper(P, w0, w1, up = 1, n = 18) {
    return Array.from({ length: n + 1 }, (_, i) => {
      const u = i / n, [x, y] = bez(P, u), [x2, y2] = bez(P, u + 0.01), q = Math.atan2(y2 - y, x2 - x);
      return { x, y, q, w: lerp(w0, w1, u), nx: Math.sin(q) * up, ny: -Math.cos(q) * up };
    });
  }
  function drakeWing(g, s, c, flap, far) {
    const X = ([u, v]) => [u * s, v * s];
    g.save(); g.rotate(flap); if (far) { g.translate(s * 0.35, -s * 0.05); g.scale(0.82, 0.86); }
    const R = X([0.05, 0]), E = X([-0.35, -1.05]), W = X([0.25, -1.75]);
    const tips = [[-0.75, -2.65], [-1.95, -2.15], [-2.35, -1.1], [-1.85, -0.2]].map(X);
    g.beginPath(); g.moveTo(...R); g.lineTo(...E); g.lineTo(...W); g.lineTo(...tips[0]);
    for (let i = 1; i < 4; i++) g.quadraticCurveTo((tips[i - 1][0] + tips[i][0]) / 2 * 0.78 + W[0] * 0.22, (tips[i - 1][1] + tips[i][1]) / 2 * 0.78 + W[1] * 0.22, ...tips[i]);
    g.quadraticCurveTo(-s * 0.95, -s * 0.55, -s * 0.5, s * 0.1); g.closePath();
    const skin = g.createRadialGradient(...W, s * 0.2, ...W, s * 2.5); skin.addColorStop(0, far ? c.wingDeep : c.wing); skin.addColorStop(1, c.wingDeep);
    solid(g, skin, s * 0.05);
    // gân màng
    g.strokeStyle = c.wingDeep; g.lineWidth = s * 0.02;
    for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(...E); g.quadraticCurveTo((E[0] + tips[i][0]) / 2, (E[1] + tips[i][1]) / 2 - s * 0.2, (tips[i][0] + tips[i - 1][0]) / 2 * 0.9 + W[0] * 0.1, (tips[i][1] + tips[i - 1][1]) / 2 * 0.9 + W[1] * 0.1); g.stroke(); }
    // xương cánh
    const bone = (pts, w) => { path(g, pts, false); g.strokeStyle = INK; g.lineWidth = w + s * 0.05; g.stroke(); g.strokeStyle = far ? c.shade : c.body; g.lineWidth = w; g.stroke(); };
    for (const tip of tips) bone([W, [(W[0] + tip[0]) / 2 + s * 0.04, (W[1] + tip[1]) / 2 - s * 0.12], tip], s * 0.065);
    bone([R, E], s * 0.2); bone([E, W], s * 0.14);
    for (const tip of tips) talon(g, tip[0], tip[1], Math.atan2(tip[1] - W[1], tip[0] - W[0]), s * 0.2, c.horn);
    talon(g, W[0], W[1], -0.7, s * 0.38, c.horn);
    g.restore();
  }
  function drakeBody(g, s, c, t) {
    const X = ([u, v]) => [u * s, v * s], shape = pts => path(g, pts.map(X));
    const flap = Math.sin(t * 5.2) * 0.34;
    const spikes = (S, every, l) => { for (let i = 1; i < S.length - 1; i += every) { const o = S[i], bx = o.x + o.nx * o.w * 0.8, by = o.y + o.ny * o.w * 0.8, fx = Math.cos(o.q), fy = Math.sin(o.q), h = l * (0.4 + o.w / s); path(g, [[bx - fx * s * 0.1, by - fy * s * 0.1], [bx + o.nx * h * s - fx * s * 0.2, by + o.ny * h * s - fy * s * 0.2], [bx + fx * s * 0.1, by + fy * s * 0.1]]); solid(g, c.horn, s * 0.03); } };
    const plates = (S, from, to) => { ribbon(g, S, from, to); solid(g, c.belly, 0); g.strokeStyle = c.shade; g.lineWidth = s * 0.025; for (const o of S) { path(g, [[o.x + o.nx * o.w * from, o.y + o.ny * o.w * from], [o.x + o.nx * o.w * to, o.y + o.ny * o.w * to]], false); g.stroke(); } };
    const scales = (S) => { g.strokeStyle = c.shade; g.lineWidth = s * 0.025; for (const [row, off] of [[0.55, 0], [0.1, 1]]) for (let i = off; i < S.length; i += 2) { const o = S[i]; g.beginPath(); g.arc(o.x + o.nx * o.w * row, o.y + o.ny * o.w * row, o.w * 0.24, o.q - 1.5, o.q + 1.5); g.stroke(); } };
    drakeWing(g, s, c, flap + 0.12, true);
    // chân phía xa
    limb(g, [X([-0.25, 0.25]), X([-0.6, 0.85]), X([-0.2, 1.15])], s * 0.2, c.shade, c.shade);
    limb(g, [X([0.8, 0.2]), X([0.85, 0.75]), X([1.3, 0.9])], s * 0.15, c.shade, c.shade);
    // đuôi quất
    const sway = Math.sin(t * 4) * 0.3;
    const tail = taper([X([-0.6, 0.12]), X([-1.7, 0.85]), X([-2.3, -0.35 + sway]), X([-3.15, 0.25 - sway])], s * 0.4, s * 0.05, -1, 20);
    spikes(tail, 2, 0.17); ribbon(g, tail); solid(g, c.body, s * 0.06); plates(tail, -0.95, -0.3); scales(tail);
    const end = tail[tail.length - 1];
    g.save(); g.translate(end.x, end.y); g.rotate(end.q); g.scale(s, s); path(g, [[-0.08, 0], [0.08, -0.3], [0.62, 0], [0.08, 0.3]]); solid(g, c.horn, 0.035); g.restore();
    // thân
    g.beginPath(); g.moveTo(...X([-0.85, 0.05]));
    g.bezierCurveTo(...X([-0.6, -0.5]), ...X([0.1, -0.65]), ...X([0.62, -0.52]));
    g.bezierCurveTo(...X([1.15, -0.35]), ...X([1.2, 0.2]), ...X([0.85, 0.46]));
    g.bezierCurveTo(...X([0.4, 0.72]), ...X([-0.45, 0.66]), ...X([-0.85, 0.05])); g.closePath();
    const hide = g.createLinearGradient(0, -s * 0.6, 0, s * 0.65); hide.addColorStop(0, c.shade); hide.addColorStop(0.45, c.body); hide.addColorStop(1, c.shade);
    solid(g, hide, s * 0.07);
    g.save(); g.clip();
    g.strokeStyle = c.shade; g.lineWidth = s * 0.028;
    for (let row = 0; row < 6; row++) for (let col = 0; col < 10; col++) { g.beginPath(); g.arc(s * (-0.85 + col * 0.2 + (row % 2) * 0.1), s * (-0.45 + row * 0.17), s * 0.12, 0.15, Math.PI - 0.15); g.stroke(); }
    for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(s * (1.0 - i * 0.17), s * (0.2 + i * 0.07), s * 0.16, s * 0.3, -1.0, 0, TAU); solid(g, c.belly, s * 0.03, c.shade); }
    g.restore();
    // cổ cong
    const neck = taper([X([0.55, -0.18]), X([1.45, -0.35]), X([0.75, -1.2]), X([1.55, -1.38])], s * 0.42, s * 0.2, 1);
    spikes(neck, 2, 0.2); ribbon(g, neck); solid(g, c.body, s * 0.07); plates(neck, -0.97, -0.25); scales(neck);
    // đầu
    g.save(); g.translate(...X([1.55, -1.38])); g.rotate(0.12);
    const jaw = 0.36 + Math.sin(t * 8) * 0.07;
    // sừng cong ra sau
    for (const [dy, k, col] of [[-0.12, 0.8, c.shade], [0, 1, c.horn]]) {
      g.beginPath(); g.moveTo(...X([0.08, -0.3 + dy])); g.bezierCurveTo(...X([-0.35, -0.75 * k + dy]), ...X([-0.85, -0.8 * k + dy]), ...X([-1.35 * k, -0.55 * k + dy]));
      g.bezierCurveTo(...X([-0.85, -0.52 * k + dy]), ...X([-0.5, -0.4 + dy]), ...X([-0.2, -0.12 + dy])); g.closePath(); solid(g, col, s * 0.045);
    }
    for (const [u, v, l] of [[-0.05, 0.12, 0.6], [0.02, 0.24, 0.45], [-0.1, 0, 0.7]]) { shape([[u, v - 0.09], [u - l, v + 0.2], [u + 0.1, v + 0.08]]); solid(g, c.shade, s * 0.035); }
    shape([[0, 0.02], [1.1, 0.02], [0.95, 0.5], [0.05, 0.2]]); solid(g, '#3d0208', 0);
    g.save(); g.rotate(jaw);
    for (const [u, l] of [[1.0, 0.24], [0.8, 0.13], [0.6, 0.14], [0.42, 0.12]]) { shape([[u - 0.06, 0.1], [u, 0.1 - l], [u + 0.05, 0.11]]); solid(g, '#fffbe8', s * 0.018); }
    shape([[-0.1, 0.05], [0.5, 0.1], [1.05, 0.07], [1.16, 0.16], [0.78, 0.3], [0.2, 0.36], [-0.15, 0.24]]); solid(g, c.body, s * 0.05);
    shape([[0.55, 0.28], [0.68, 0.46], [0.74, 0.27]]); solid(g, c.horn, s * 0.025);
    g.restore();
    shape([[-0.22, -0.2], [0.05, -0.42], [0.34, -0.4], [0.5, -0.28], [0.9, -0.2], [1.05, -0.36], [1.12, -0.18], [1.32, -0.1], [1.36, 0.04], [1.22, 0.16], [1.12, 0.05], [0.4, 0.07], [0.02, 0.08], [-0.2, 0.14]]);
    solid(g, c.body, s * 0.055);
    for (const [u, l] of [[1.17, 0.3], [0.98, 0.14], [0.8, 0.17], [0.62, 0.13], [0.46, 0.2]]) { shape([[u - 0.07, 0.04], [u - 0.02, l], [u + 0.05, 0.03]]); solid(g, '#fffbe8', s * 0.018); }
    shape([[0.2, -0.24], [0.54, -0.18], [0.4, -0.08], [0.25, -0.1]]); solid(g, c.eye, s * 0.03);
    g.beginPath(); g.ellipse(s * 0.38, -s * 0.15, s * 0.02, s * 0.06, 0.2, 0, TAU); solid(g, INK, 0);
    shape([[-0.12, -0.46], [0.25, -0.34], [0.68, -0.17], [0.36, -0.4], [0.06, -0.52], [-0.3, -0.62]]); solid(g, c.shade, s * 0.03);
    g.beginPath(); g.ellipse(s * 1.12, -s * 0.12, s * 0.065, s * 0.035, -0.4, 0, TAU); solid(g, INK, 0);
    add(g); glow(g, s * 0.37, -s * 0.15, s * 0.34, c.eye, 0.7); glow(g, s * 0.65, s * 0.17, s * 0.4, '#ffd070', 0.8); over(g);
    g.restore();
    // chân gần
    limb(g, [X([-0.45, 0.2]), X([-0.9, 0.82]), X([-0.45, 1.2])], s * 0.27, c.body, c.shade);
    limb(g, [X([0.62, 0.25]), X([0.55, 0.82]), X([1.05, 1.02])], s * 0.19, c.body, c.shade);
    drakeWing(g, s, c, flap - 0.05, false);
  }
  /** Cự long bay theo đường P (mặt hướng về mục tiêu) rồi phun hơi thở vào đó. */
  function drake(P, pal, skin, size, dur, aim, { delay = 0 } = {}) {
    const dir = aim[0] >= P[3][0] ? 1 : -1;
    show(dur, (g, p, t) => {
      const [x, y0] = bez(P, easeOut(p * 1.7)), y = y0 + Math.sin(t * 5.2) * size * 0.1, a = fade(p, 0.08, 0.14);
      const s = size * (0.35 + 0.65 * easeOut(p * 2.6));
      add(g); glow(g, x, y - s * 0.6, s * 3, pal[2], a * 0.45);
      g.save(); g.translate(x, y); g.scale(dir, 1);
      over(g); g.globalAlpha = a; g.lineJoin = 'round'; g.lineCap = 'round';
      drakeBody(g, s, skin, t);
      g.restore();
      add(g);
      for (let i = 0; i < 12; i++) glow(g, x + rand(-2.4, 2) * s, y + rand(-1.8, 1) * s, rand(0.03, 0.09) * s, pal[Math.random() < 0.5 ? 0 : 1], a);
      // hơi thở rồng
      const power = clamp((p - 0.36) * 7) * a;
      if (power <= 0) return;
      const mx = x + dir * s * 2.75, my = y - s * 1.1, q = Math.atan2(aim[1] - my, aim[0] - mx), nx = -Math.sin(q), ny = Math.cos(q);
      const reach = Math.hypot(aim[0] - mx, aim[1] - my) * clamp((p - 0.36) * 5);
      for (let i = 0; i < 70; i++) {
        const k = (i / 70 + t * 2.1) % 1, spread = Math.sin(i * 12.9 + t * 9) * k * s * 0.45;
        glow(g, mx + Math.cos(q) * reach * k + nx * spread, my + Math.sin(q) * reach * k + ny * spread, s * (0.1 + k * 0.42), pal[k < 0.2 ? 0 : k < 0.6 ? 1 : 2], power * (1 - k * 0.45));
      }
      g.globalAlpha = power; g.strokeStyle = pal[0]; g.lineWidth = s * 0.07;
      g.beginPath(); g.moveTo(mx, my);
      for (let i = 1; i <= 8; i++) { const k = i / 8; g.lineTo(mx + Math.cos(q) * reach * k + nx * Math.sin(i * 3 + t * 30) * s * 0.12 * k, my + Math.sin(q) * reach * k + ny * Math.sin(i * 3 + t * 30) * s * 0.12 * k); }
      g.stroke();
      glow(g, mx, my, s * 0.6, pal[0], power);
      if (reach > 10) glow(g, mx + Math.cos(q) * reach, my + Math.sin(q) * reach, s * (0.8 + Math.sin(t * 20) * 0.15), pal[1], power);
    }, delay);
  }

  /* ----- thần điểu: cánh lông nhiều lớp, đuôi dài ----- */
  function wing(g, side, s, flap, pal, a) {
    g.save(); g.scale(side, 1);
    for (const [layer, n, reach, color] of [[0, 10, 1, pal[3]], [1, 9, 0.78, pal[2]], [2, 7, 0.55, pal[1]]]) {
      g.fillStyle = color; g.globalAlpha = a * (0.88 + layer * 0.04);
      for (let i = 0; i < n; i++) {
        const k = i / (n - 1), q = lerp(-1.05, 0.75, k) - flap * (1 - k * 0.6);
        const l = s * reach * (1.25 - k * 0.55), x = Math.cos(q) * l, y = Math.sin(q) * l;
        g.beginPath(); g.moveTo(0, -s * 0.04);
        g.quadraticCurveTo(x * 0.55 + y * 0.18, y * 0.55 - x * 0.2, x, y);
        g.quadraticCurveTo(x * 0.5 - y * 0.1, y * 0.5 + x * 0.12, 0, s * 0.1);
        g.fill();
      }
    }
    g.restore();
  }
  function bird(P, pal, size, dur, { delay = 0, tail = 5, flapRate = 9, crest = true } = {}) {
    show(dur, (g, p, t) => {
      const u = easeOut(p) * 0.6 + p * 0.4, [x, y] = bez(P, u), [x2, y2] = bez(P, u + 0.012);
      const q = Math.atan2(y2 - y, x2 - x), a = fade(p, 0.12, 0.2), s = size * (0.6 + 0.4 * easeOut(p * 2)), flap = Math.sin(t * flapRate) * 0.35;
      add(g); glow(g, x, y, s * 1.8, pal[2], a * 0.45);
      g.save(); g.translate(x, y); g.rotate(q + Math.PI / 2);   // đầu hướng lên trong hệ riêng
      over(g);
      // đuôi
      g.lineCap = 'round';
      for (let i = 0; i < tail; i++) {
        const k = tail > 1 ? i / (tail - 1) - 0.5 : 0, sway = Math.sin(t * 6 + i * 1.3) * s * 0.22;
        const ex = k * s * 1.4 + sway, ey = s * (1.9 - Math.abs(k) * 0.7);
        for (const [w, c] of [[0.11, pal[3]], [0.06, pal[2]], [0.022, pal[0]]]) {
          g.strokeStyle = c; g.lineWidth = s * w; g.globalAlpha = a;
          g.beginPath(); g.moveTo(0, s * 0.2); g.bezierCurveTo(k * s * 0.3 - sway, s * 0.8, ex * 0.4 + sway, ey * 0.75, ex, ey); g.stroke();
        }
        add(g); glow(g, ex, ey, s * 0.18, pal[1], a); over(g);
      }
      for (const side of [-1, 1]) wing(g, side, s, flap, pal, a);
      // thân, cổ, đầu
      g.globalAlpha = a; g.fillStyle = pal[2]; g.beginPath(); g.ellipse(0, 0, s * 0.17, s * 0.38, 0, 0, TAU); g.fill();
      g.fillStyle = pal[1]; g.beginPath(); g.ellipse(0, -s * 0.08, s * 0.09, s * 0.26, 0, 0, TAU); g.fill();
      g.beginPath(); g.arc(0, -s * 0.5, s * 0.13, 0, TAU); g.fill();
      g.fillStyle = '#ffd24a'; path(g, [[-s * 0.06, -s * 0.58], [0, -s * 0.8], [s * 0.06, -s * 0.58]]); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(-s * 0.055, -s * 0.52, s * 0.028, 0, TAU); g.arc(s * 0.055, -s * 0.52, s * 0.028, 0, TAU); g.fill();
      if (crest) for (const k of [-1, 0, 1]) { g.strokeStyle = pal[0]; g.lineWidth = s * 0.03; g.beginPath(); g.moveTo(k * s * 0.05, -s * 0.46); g.quadraticCurveTo(k * s * 0.3, -s * 0.5, k * s * 0.34, -s * (0.2 - Math.abs(k) * 0.05)); g.stroke(); }
      g.restore();
      add(g);
      for (let i = 0; i < 6; i++) glow(g, x + rand(-s, s), y + rand(-s * 0.6, s), rand(2, s * 0.12), pal[Math.random() < 0.5 ? 0 : 1], a);
    }, delay);
  }

  /* ----- thiên thạch, mưa tên, mưa kiếm: vật rơi có đuôi sáng ----- */
  function comet(from, to, r, pal, dur, delay, { rock = true, impact = true } = {}) {
    show(dur, (g, p) => {
      const k = easeIn(p) * 0.6 + p * 0.4, x = lerp(from[0], to[0], k), y = lerp(from[1], to[1], k);
      const q = Math.atan2(to[1] - from[1], to[0] - from[0]), tx = x - Math.cos(q) * r * 7, ty = y - Math.sin(q) * r * 7;
      add(g); g.globalAlpha = 1;
      const gr = g.createLinearGradient(tx, ty, x, y); gr.addColorStop(0, pal[3] + '00'); gr.addColorStop(0.55, pal[2] + 'aa'); gr.addColorStop(1, pal[0]);
      g.fillStyle = gr; path(g, [[tx, ty], [x + Math.sin(q) * r, y - Math.cos(q) * r], [x - Math.sin(q) * r, y + Math.cos(q) * r]]); g.fill();
      glow(g, x, y, r * 2.6, pal[1], 0.95);
      if (rock) {
        over(g); g.globalAlpha = 1; g.fillStyle = pal[3];
        path(g, Array.from({ length: 7 }, (_, i) => { const w = i * TAU / 7 + p * 8, d = r * (i % 2 ? 0.75 : 1); return [x + Math.cos(w) * d, y + Math.sin(w) * d]; })); g.fill();
        add(g); glow(g, x + Math.cos(q) * r * 0.4, y + Math.sin(q) * r * 0.4, r * 1.1, pal[0], 0.9);
      }
    }, delay);
    if (impact) later(delay + dur, () => { FX.ring(to[0], to[1], pal[1], r * 5); FX.burst(to[0], to[1], pal[2], 14, 260, 4); shock(to[0], to[1], r * 4, pal); });
  }
  function shock(x, y, r, pal) {
    show(0.5, (g, p) => {
      add(g); glow(g, x, y, r * (0.5 + easeOut(p)), pal[1], (1 - p) * 0.9);
      g.globalAlpha = 1 - p; g.strokeStyle = pal[0]; g.lineWidth = 3 * (1 - p) + 0.5;
      g.beginPath(); g.ellipse(x, y, r * 1.4 * easeOut(p), r * 0.5 * easeOut(p), 0, 0, TAU); g.stroke();
    });
  }
  function meteors(B, n, pal, r, spread = 1.1) {
    for (let i = 0; i < n; i++) {
      const to = [B.x + rand(0.05, 0.95) * B.w, B.y + rand(0.1, 0.95) * B.h];
      comet([to[0] + B.w * rand(0.35, 0.6), to[1] - B.h * rand(0.9, 1.3)], to, r * rand(0.6, 1.2), pal, rand(0.4, 0.6), rand(0, spread));
    }
  }

  /* ----- băng tuyết ----- */
  function flake(g, x, y, r, rot, color, a) {
    g.globalAlpha = a; g.strokeStyle = color; g.lineWidth = Math.max(1, r * 0.14);
    g.beginPath();
    for (let i = 0; i < 6; i++) {
      const q = rot + i * TAU / 6, c = Math.cos(q), s = Math.sin(q);
      g.moveTo(x, y); g.lineTo(x + c * r, y + s * r);
      for (const d of [-0.8, 0.8]) { g.moveTo(x + c * r * 0.55, y + s * r * 0.55); g.lineTo(x + c * r * 0.55 + Math.cos(q + d) * r * 0.35, y + s * r * 0.55 + Math.sin(q + d) * r * 0.35); }
    }
    g.stroke();
  }
  function blizzard(B, pal, dur, n = 90) {
    const list = Array.from({ length: n }, () => ({ q: rand(0, TAU), d: rand(0.08, 0.85), s: rand(3, 13), v: rand(1.6, 3.4), y: rand(-0.55, 0.55) }));
    show(dur, (g, p, t) => {
      const a = fade(p, 0.15, 0.25), cx = B.cx, cy = B.cy;
      add(g); glow(g, cx, cy, B.w * 0.8, pal[2], a * 0.25);
      for (const f of list) {
        const q = f.q + t * f.v, x = cx + Math.cos(q) * f.d * B.w, y = cy + f.y * B.h + Math.sin(q) * f.d * B.h * 0.22;
        flake(g, x, y, f.s, t * 3 + f.q, pal[f.s > 8 ? 1 : 0], a);
        g.globalAlpha = a * 0.35; g.lineWidth = 1.5; g.beginPath(); g.ellipse(cx, cy + f.y * B.h, f.d * B.w, f.d * B.h * 0.22, 0, q - 0.35, q); g.stroke();
      }
    });
  }
  /** Cụm băng nhọn trồi lên. */
  function crystals(spots, pal, size, dur = 1.1, gap = 0.07) {
    spots.forEach(([x, y], k) => {
      const shards = [[0, 1], [-0.45, 0.65], [0.45, 0.72], [-0.8, 0.4], [0.8, 0.42]].map(([lean, h]) => ({ lean: lean + rand(-0.1, 0.1), h: h * rand(0.85, 1.15) }));
      show(dur, (g, p) => {
        const up = easeOut(p * 4), a = fade(p, 0.05, 0.3);
        add(g); glow(g, x, y, size * 1.4, pal[2], a * 0.6);
        for (const { lean, h } of shards) {
          const H = size * 1.7 * h * up, w = size * 0.2, tx = x + lean * H * 0.7, ty = y - H;
          over(g); g.globalAlpha = a * 0.9;
          g.fillStyle = pal[2]; path(g, [[x - w, y], [tx, ty], [x + w * 0.1, y + w * 0.4]]); g.fill();
          g.fillStyle = pal[1]; path(g, [[x + w * 0.1, y + w * 0.4], [tx, ty], [x + w, y]]); g.fill();
          g.strokeStyle = '#fff'; g.lineWidth = 1.2; path(g, [[x - w, y], [tx, ty], [x + w, y]], false); g.stroke();
        }
      }, k * gap);
    });
  }

  /* ----- gió ----- */
  function tornado(x, yBase, h, w, pal, dur, delay = 0) {
    show(dur, (g, p, t) => {
      const a = fade(p, 0.15, 0.25), grow = easeOut(p * 2), N = 16, drift = Math.sin(t * 2.5) * w * 0.3;
      add(g);
      for (let i = 0; i < N; i++) {
        const k = i / (N - 1), y = yBase - k * h * grow, rx = w * (0.18 + k * k * 0.95), cx = x + drift * k + Math.sin(t * 8 + k * 7) * rx * 0.16;
        glow(g, cx, y, rx, pal[3], a * 0.18);
        for (let j = 0; j < 3; j++) {
          const q = t * (13 - k * 5) + j * TAU / 3 + i * 0.7;
          g.globalAlpha = a * (0.45 + 0.4 * (1 - k)); g.strokeStyle = pal[j]; g.lineWidth = 2 + k * 3;
          g.beginPath(); g.ellipse(cx, y, rx, rx * 0.24, 0, q, q + 1.5); g.stroke();
        }
      }
      for (let i = 0; i < 10; i++) {
        const k = (i / 10 + t * 0.6) % 1, q = t * 9 + i * 2, rx = w * (0.25 + k * k);
        leaf(g, x + drift * k + Math.cos(q) * rx, yBase - k * h * grow + Math.sin(q) * rx * 0.25, 7, q, pal[i % 2 ? 1 : 2], a);
      }
    }, delay);
  }
  function leaf(g, x, y, s, q, color, a) {
    g.save(); g.translate(x, y); g.rotate(q); g.globalAlpha = a; g.fillStyle = color;
    g.beginPath(); g.moveTo(-s, 0); g.quadraticCurveTo(0, -s * 0.8, s, 0); g.quadraticCurveTo(0, s * 0.8, -s, 0); g.fill();
    g.restore();
  }
  /** Cánh hoa / lông vũ bay. */
  function petals(B, pal, n, dur, { swirl = false, size = 9, delay = 0 } = {}) {
    const list = Array.from({ length: n }, () => ({ x: rand(0, 1), y: rand(-0.35, 0.8), v: rand(0.25, 0.7), q: rand(0, TAU), s: size * rand(0.6, 1.4), d: rand(0.1, 0.6) }));
    show(dur, (g, p, t) => {
      const a = fade(p, 0.12, 0.25);
      add(g);
      for (const f of list) {
        const q = f.q + t * (swirl ? 3 : 2);
        const x = swirl ? B.cx + Math.cos(q) * f.d * B.w : B.x + f.x * B.w + Math.sin(q) * 22;
        const y = swirl ? B.cy + Math.sin(q) * f.d * B.h : B.y + (f.y + f.v * t) * B.h;
        leaf(g, x, y, f.s, q * 1.6, pal[Math.floor(f.s) % 3], a);
      }
    }, delay);
  }

  /* ----- kiếm ----- */
  /** Một thanh kiếm, mũi theo hướng q. */
  function sword(g, x, y, len, q, pal, a) {
    g.save(); g.translate(x, y); g.rotate(q);
    add(g); glow(g, 0, 0, len * 0.55, pal[2], a * 0.6);
    over(g); g.globalAlpha = a;
    const w = len * 0.075;
    g.fillStyle = pal[1]; path(g, [[-len * 0.25, -w], [len * 0.38, -w * 0.7], [len * 0.55, 0], [len * 0.38, w * 0.7], [-len * 0.25, w]]); g.fill();
    g.fillStyle = pal[0]; path(g, [[-len * 0.25, -w * 0.25], [len * 0.52, 0], [-len * 0.25, w * 0.25]]); g.fill();
    g.fillStyle = '#ffd24a'; path(g, [[-len * 0.25, -w * 2.6], [-len * 0.19, 0], [-len * 0.25, w * 2.6], [-len * 0.31, 0]]); g.fill();
    g.fillStyle = pal[3]; g.fillRect(-len * 0.46, -w * 0.55, len * 0.17, w * 1.1);
    g.fillStyle = '#ffd24a'; g.beginPath(); g.arc(-len * 0.48, 0, w * 0.8, 0, TAU); g.fill();
    g.restore();
  }
  /** Vạn kiếm quy tông: kiếm hiện thành vòng rồi lao vào mục tiêu. */
  function swordArray(C, T, n, R, len, pal) {
    circle(C[0], C[1], R * 1.15, pal, 1.5, { spin: 2, runes: '劍陣劍陣劍陣劍陣' });
    for (let i = 0; i < n; i++) {
      const base = i * TAU / n, wait = 0.55 + i * 0.035;
      show(wait + 0.32, (g, p, t) => {
        const orbit = base + Math.min(t, wait) * 2.2;
        const sx = C[0] + Math.cos(orbit) * R, sy = C[1] + Math.sin(orbit) * R * 0.75;
        const k = easeIn((t - wait) / 0.32);
        const x = lerp(sx, T[0], k), y = lerp(sy, T[1], k);
        const q = k > 0 ? Math.atan2(T[1] - sy, T[0] - sx) : orbit + Math.PI / 2;
        sword(g, x, y, len, q, pal, clamp(t * 6) * (k < 0.98 ? 1 : 0));
        if (k > 0) { add(g); g.globalAlpha = 0.6; g.strokeStyle = pal[1]; g.lineWidth = 3; path(g, [[lerp(sx, T[0], k * 0.6), lerp(sy, T[1], k * 0.6)], [x, y]], false); g.stroke(); }
      });
      later(wait + 0.32, () => { if (i % 3 === 0) { FX.ring(T[0], T[1], pal[1], 55); FX.burst(T[0], T[1], pal[2], 10, 230, 3); } });
    }
  }
  /** Cự kiếm từ trời cắm xuống. */
  function giantSword(x, y, len, pal, delay = 0) {
    show(1.2, (g, p) => {
      const k = easeIn(p / 0.35), yy = lerp(y - len * 1.8, y - len * 0.42, k), a = fade(p, 0.08, 0.3);
      add(g); g.globalAlpha = a * 0.5;
      const gr = g.createLinearGradient(x - len * 0.2, 0, x + len * 0.2, 0); gr.addColorStop(0, pal[2] + '00'); gr.addColorStop(0.5, pal[1]); gr.addColorStop(1, pal[2] + '00');
      g.fillStyle = gr; g.fillRect(x - len * 0.2, 0, len * 0.4, y);
      sword(g, x, yy, len, Math.PI / 2, pal, a);
    }, delay);
    later(delay + 0.42, () => { FX.quake(22); shock(x, y, len * 0.6, pal); FX.burst(x, y, pal[1], 40, 380, 5); cracks(x, y, len * 0.7, pal); });
  }
  function cracks(x, y, r, pal) {
    const lines = Array.from({ length: 9 }, (_, i) => {
      const q = i * TAU / 9 + rand(-0.2, 0.2); let px = x, py = y;
      return [[px, py], ...Array.from({ length: 4 }, () => { px += Math.cos(q + rand(-0.5, 0.5)) * r / 4; py += Math.sin(q + rand(-0.5, 0.5)) * r / 9; return [px, py]; })];
    });
    show(0.9, (g, p) => {
      add(g);
      for (const l of lines) {
        const n = Math.max(2, Math.ceil(l.length * clamp(p * 4)));
        g.globalAlpha = 1 - p; g.strokeStyle = pal[2]; g.lineWidth = 6; path(g, l.slice(0, n), false); g.stroke();
        g.strokeStyle = pal[0]; g.lineWidth = 1.8; g.stroke();
      }
    });
  }
  /** Vệt chém hình trăng khuyết. */
  function slash(x, y, r, q, pal, delay = 0, dur = 0.34) {
    show(dur, (g, p) => {
      const sweep = easeOut(p * 1.6) * 2.4, a = fade(p, 0.05, 0.45);
      g.save(); g.translate(x, y); g.rotate(q); add(g);
      for (const [k, c, alpha] of [[1.12, pal[3], 0.7], [1, pal[2], 0.9], [0.86, pal[0], 1]]) {
        g.globalAlpha = a * alpha; g.fillStyle = c;
        g.beginPath(); g.arc(0, 0, r * k, -1.2, -1.2 + sweep); g.arc(r * 0.22, 0, r * k * 0.82, -1.2 + sweep, -1.2, true); g.closePath(); g.fill();
      }
      g.restore();
    }, delay);
  }
  function slashes(x, y, r, pal, n, gap = 0.09, spread = r) {
    for (let i = 0; i < n; i++) {
      const px = x + rand(-spread, spread) * 0.6, py = y + rand(-spread, spread) * 0.45;
      slash(px, py, r * rand(0.7, 1.15), rand(0, TAU), pal, i * gap);
      later(i * gap + 0.12, () => FX.burst(px, py, pal[1], 8, 220, 3));
    }
  }

  /* ----- hoa sen, trăng, cột sáng, hào quang ----- */
  function lotus(x, y, r, pal, dur, delay = 0) {
    show(dur, (g, p, t) => {
      const open = easeOut(p * 2.2), a = fade(p, 0.12, 0.28);
      add(g); glow(g, x, y, r * 1.4, pal[2], a * 0.5);
      g.save(); g.translate(x, y); g.scale(1, 0.62);
      for (const [n, k, color, rot] of [[12, 1, pal[3], 0], [10, 0.76, pal[2], 0.3], [8, 0.52, pal[1], 0]]) {
        for (let i = 0; i < n; i++) {
          g.save(); g.rotate(i * TAU / n + rot + t * 0.5 * (k < 0.6 ? -1 : 1));
          const L = r * k * open, W = r * k * 0.24 * (0.35 + open * 0.65);
          over(g); g.globalAlpha = a * 0.85; g.fillStyle = color;
          g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(L * 0.35, -W * 1.6, L * 0.8, -W * 0.7, L, 0); g.bezierCurveTo(L * 0.8, W * 0.7, L * 0.35, W * 1.6, 0, 0); g.fill();
          g.strokeStyle = pal[0]; g.lineWidth = 1.2; g.stroke();
          g.restore();
        }
      }
      g.restore();
      add(g); glow(g, x, y, r * 0.35, pal[0], a);
    }, delay);
  }
  function moon(x, y, r, pal, dur, { crescent = false, delay = 0 } = {}) {
    show(dur, (g, p) => {
      const a = fade(p, 0.18, 0.25), R = r * (0.8 + 0.2 * easeOut(p * 3));
      add(g); glow(g, x, y, R * 2.4, pal[2], a * 0.65);
      over(g); g.globalAlpha = a;
      const gr = g.createRadialGradient(x - R * 0.3, y - R * 0.3, R * 0.1, x, y, R);
      gr.addColorStop(0, pal[0]); gr.addColorStop(0.7, pal[1]); gr.addColorStop(1, pal[2]);
      g.fillStyle = gr;
      g.beginPath();
      if (crescent) { g.arc(x, y, R, 0.5, 5.2); g.quadraticCurveTo(x - R * 0.45, y - R * 0.1, x + Math.cos(0.5) * R, y + Math.sin(0.5) * R); } else g.arc(x, y, R, 0, TAU);
      g.fill();
      if (!crescent) { g.fillStyle = pal[2]; g.globalAlpha = a * 0.35; for (const [dx, dy, s] of [[-0.3, 0.1, 0.22], [0.25, -0.35, 0.15], [0.3, 0.35, 0.18]]) { g.beginPath(); g.arc(x + dx * R, y + dy * R, s * R, 0, TAU); g.fill(); } }
    }, delay);
  }
  function pillar(x, y, w, pal, dur = 0.8, delay = 0) {
    show(dur, (g, p) => {
      const a = fade(p, 0.1, 0.4), W = w * (0.4 + easeOut(p * 3) * 0.6);
      add(g); g.globalAlpha = a;
      const gr = g.createLinearGradient(x - W, 0, x + W, 0);
      gr.addColorStop(0, pal[2] + '00'); gr.addColorStop(0.35, pal[2] + '99'); gr.addColorStop(0.5, pal[0]); gr.addColorStop(0.65, pal[2] + '99'); gr.addColorStop(1, pal[2] + '00');
      g.fillStyle = gr; g.fillRect(x - W, 0, W * 2, y);
      glow(g, x, y, W * 2.4, pal[1], a);
      g.strokeStyle = pal[1]; g.lineWidth = 2.5; g.beginPath(); g.ellipse(x, y, W * 2 * easeOut(p), W * 0.6 * easeOut(p), 0, 0, TAU); g.stroke();
    }, delay);
    later(delay + 0.1, () => FX.burst(x, y, pal[1], 14, 200, 3));
  }
  /** Hạt sáng bay lên (hồi phục, tụ lực). */
  function aura(x, y, r, pal, dur = 1.2, delay = 0) {
    const list = Array.from({ length: 34 }, () => ({ dx: rand(-1, 1), v: rand(0.6, 1.7), o: rand(0, 1), s: rand(3, 9) }));
    show(dur, (g, p, t) => {
      const a = fade(p, 0.12, 0.3);
      add(g); glow(g, x, y, r * 1.2, pal[2], a * 0.45);
      for (const f of list) { const k = (f.o + t * f.v) % 1; glow(g, x + f.dx * r * (1 - k * 0.3), y + r * 0.6 - k * r * 2, f.s, pal[f.s > 6 ? 1 : 0], a * (1 - k)); }
      for (let i = 0; i < 3; i++) { const k = (t * 0.9 + i / 3) % 1; g.globalAlpha = a * (1 - k); g.strokeStyle = pal[1]; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y + r * 0.6 - k * r * 1.6, r * (0.9 - k * 0.3), r * 0.24, 0, 0, TAU); g.stroke(); }
    }, delay);
  }
  /** Hút vào (hoặc tỏa ra nếu out) những luồng sáng xoắn. */
  function vortex(x, y, r, pal, dur, { out = false, n = 46, delay = 0 } = {}) {
    const list = Array.from({ length: n }, () => ({ q: rand(0, TAU), o: rand(0, 1), s: rand(2, 6) }));
    show(dur, (g, p, t) => {
      const a = fade(p, 0.15, 0.2);
      add(g);
      for (const f of list) {
        let k = (f.o + t * 0.9) % 1; if (!out) k = 1 - k;
        const d = r * k, q = f.q + (1 - k) * 4.5 + t * 2;
        g.globalAlpha = a * (1 - k * 0.5); g.strokeStyle = pal[f.s > 4 ? 1 : 2]; g.lineWidth = f.s * 0.6;
        g.beginPath(); g.moveTo(x + Math.cos(q) * d, y + Math.sin(q) * d * 0.8);
        g.quadraticCurveTo(x + Math.cos(q - 0.35) * d * 1.08, y + Math.sin(q - 0.35) * d * 0.86, x + Math.cos(q - 0.7) * d * 1.18, y + Math.sin(q - 0.7) * d * 0.94); g.stroke();
      }
    }, delay);
  }
  function blackhole(x, y, r, pal, dur) {
    vortex(x, y, r * 2.8, pal, dur, { n: 90 });
    show(dur, (g, p, t) => {
      const a = fade(p, 0.2, 0.2), R = r * easeOut(p * 2.5);
      add(g); glow(g, x, y, R * 2.2, pal[2], a * 0.9);
      g.save(); g.translate(x, y); g.rotate(-0.35); g.scale(1, 0.36);
      for (let i = 0; i < 4; i++) { g.globalAlpha = a * (0.9 - i * 0.17); g.strokeStyle = [pal[0], pal[1], pal[3], pal[2]][i]; g.lineWidth = R * 0.2; g.beginPath(); g.arc(0, 0, R * (1.35 + i * 0.28), t * (5 - i), t * (5 - i) + 4.6); g.stroke(); }
      g.restore();
      over(g); g.globalAlpha = a; g.fillStyle = '#05000a'; g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill();
      add(g); g.globalAlpha = a; g.strokeStyle = pal[0]; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, R * 1.03, 0, TAU); g.stroke();
    });
    later(dur * 0.85, () => { FX.ring(x, y, pal[1], r * 6, 0.6); FX.burst(x, y, pal[3], 60, 460, 5); });
  }
  /** Chuông / lồng khiên bảo hộ. */
  function dome(x, y, r, pal, dur, { glyph = '盾', hex = true } = {}) {
    show(dur, (g, p, t) => {
      const a = fade(p, 0.12, 0.3), R = r * (0.7 + 0.3 * easeOut(p * 4));
      add(g); glow(g, x, y, R * 1.5, pal[2], a * 0.5);
      g.globalAlpha = a * 0.9; g.strokeStyle = pal[1]; g.lineWidth = 3;
      g.beginPath(); g.moveTo(x - R, y + R * 0.7); g.bezierCurveTo(x - R * 1.05, y - R * 1.3, x + R * 1.05, y - R * 1.3, x + R, y + R * 0.7); g.stroke();
      g.beginPath(); g.ellipse(x, y + R * 0.7, R, R * 0.25, 0, 0, TAU); g.stroke();
      if (hex) {
        g.lineWidth = 1.3;
        const s = R * 0.24;
        for (let row = -3; row <= 2; row++) for (let col = -3; col <= 3; col++) {
          const hx = x + col * s * 1.75 + (row % 2) * s * 0.87, hy = y + row * s * 1.5;
          if (Math.hypot(hx - x, (hy - y) * 1.1) > R * 0.82) continue;
          g.globalAlpha = a * (0.25 + 0.45 * Math.max(0, Math.sin(t * 7 - row * 0.8 - col * 0.5)));
          path(g, Array.from({ length: 6 }, (_, i) => [hx + Math.sin(i * TAU / 6) * s, hy + Math.cos(i * TAU / 6) * s])); g.stroke();
        }
      }
      g.globalAlpha = a; g.fillStyle = pal[0]; g.font = `900 ${R * 0.6}px serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(glyph, x, y); g.textBaseline = 'alphabetic';
    });
  }

  /* ----- hư ảnh khổng lồ ----- */
  function phantom(x, y, size, dur, pal, draw, { delay = 0, drop = 0 } = {}) {
    show(dur, (g, p, t) => {
      const a = fade(p, 0.18, 0.25), s = size * (0.75 + 0.25 * easeOut(p * 3));
      const yy = y - drop * (1 - easeIn(p / 0.45));
      add(g); glow(g, x, yy, s * 1.5, pal[2], a * 0.55);
      g.save(); g.translate(x, yy); over(g); g.globalAlpha = a * 0.92; g.lineJoin = 'round'; g.lineCap = 'round';
      draw(g, s, pal, t, a);
      g.restore();
    }, delay);
  }
  const both = (g, fn) => { for (const side of [-1, 1]) { g.save(); g.scale(side, 1); fn(); g.restore(); } };
  const poly = (g, s, color, pts) => { g.fillStyle = color; path(g, pts.map(([x, y]) => [x * s, y * s])); g.fill(); };
  /** Bạch Hổ */
  function tigerFace(g, s, pal) {
    both(g, () => {
      poly(g, s, '#e9fff8', [[0.28, -0.62], [0.78, -0.95], [0.8, -0.38]]);
      poly(g, s, pal[3], [[0.4, -0.63], [0.69, -0.8], [0.7, -0.45]]);
      poly(g, s, '#f2fffb', [[0, -0.72], [0.55, -0.62], [0.82, -0.18], [1.12, 0.12], [0.8, 0.2], [1, 0.46], [0.6, 0.48], [0.45, 0.78], [0, 0.9]]);
      for (const [ax, ay, bx, by] of [[0.8, -0.18, 0.45, -0.1], [0.92, 0.14, 0.55, 0.12], [0.8, 0.45, 0.5, 0.34], [0.22, -0.68, 0.1, -0.45], [0.55, -0.55, 0.3, -0.4]]) poly(g, s, pal[3], [[ax, ay - 0.07], [bx, by], [ax, ay + 0.04]]);
      poly(g, s, '#ffe14a', [[0.16, -0.18], [0.5, -0.32], [0.46, -0.1]]);
      poly(g, s, '#14202a', [[0.3, -0.24], [0.36, -0.26], [0.34, -0.14]]);
    });
    poly(g, s, pal[3], [[-0.16, 0.12], [0.16, 0.12], [0, 0.28]]);
    poly(g, s, '#3a0a18', [[-0.36, 0.4], [0.36, 0.4], [0.24, 0.72], [-0.24, 0.72]]);
    both(g, () => { poly(g, s, '#fff', [[0.2, 0.4], [0.32, 0.4], [0.24, 0.62]]); poly(g, s, '#fff', [[0.08, 0.72], [0.18, 0.72], [0.13, 0.56]]); });
    g.fillStyle = pal[3]; g.font = `900 ${s * 0.28}px serif`; g.textAlign = 'center'; g.fillText('王', 0, -s * 0.34);
  }
  /** Huyền Vũ: rùa mang mai lục giác, rắn quấn. */
  function turtle(g, s, pal, t) {
    poly(g, s, pal[3], [[-0.9, 0.2], [-1.15, 0.6], [-0.75, 0.55]]); poly(g, s, pal[3], [[0.9, 0.2], [1.15, 0.6], [0.75, 0.55]]);
    g.fillStyle = pal[2]; g.beginPath(); g.ellipse(0, 0, s, s * 0.7, 0, Math.PI, TAU); g.fill();
    g.fillRect(-s, -1, s * 2, s * 0.2);
    g.strokeStyle = pal[0]; g.lineWidth = s * 0.035; g.beginPath(); g.ellipse(0, 0, s, s * 0.7, 0, Math.PI, TAU); g.closePath(); g.stroke();
    for (const [hx, hy] of [[0, -0.46], [-0.4, -0.3], [0.4, -0.3], [-0.2, -0.1], [0.2, -0.1], [-0.65, -0.08], [0.65, -0.08]]) {
      path(g, Array.from({ length: 6 }, (_, i) => [hx * s + Math.cos(i * TAU / 6) * s * 0.17, hy * s + Math.sin(i * TAU / 6) * s * 0.13])); g.stroke();
    }
    g.fillStyle = pal[2]; g.beginPath(); g.ellipse(s * 1.12, 0, s * 0.24, s * 0.18, 0, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = '#fff27a'; g.beginPath(); g.arc(s * 1.2, -s * 0.05, s * 0.045, 0, TAU); g.fill();
    g.strokeStyle = pal[1]; g.lineWidth = s * 0.11; g.beginPath(); g.moveTo(-s * 1.05, s * 0.1);
    for (let i = 0; i <= 20; i++) { const k = i / 20; g.lineTo((-1.05 + k * 1.9) * s, (0.1 - Math.sin(k * Math.PI) * 0.75 + Math.sin(k * 14 - t * 6) * 0.09) * s); }
    g.stroke();
    g.fillStyle = pal[1]; g.beginPath(); g.ellipse(s * 0.86, s * 0.08, s * 0.13, s * 0.09, 0.4, 0, TAU); g.fill();
  }
  /** Ma thần: mặt quỷ hai sừng. */
  function demon(g, s, pal, t, a) {
    both(g, () => {
      g.fillStyle = pal[3]; g.beginPath(); g.moveTo(s * 0.35, -s * 0.5); g.quadraticCurveTo(s * 1.15, -s * 0.65, s * 0.95, -s * 1.3); g.quadraticCurveTo(s * 0.8, -s * 0.85, s * 0.18, -s * 0.72); g.fill();
      poly(g, s, '#1b0530', [[0, -0.75], [0.52, -0.55], [0.72, -0.05], [0.5, 0.2], [0.52, 0.55], [0.2, 0.9], [0, 0.82]]);
      poly(g, s, pal[2], [[0.72, -0.05], [1.15, -0.2], [0.65, 0.22]]);
      poly(g, s, '#ff2255', [[0.1, -0.14], [0.52, -0.36], [0.4, -0.04]]);
      poly(g, s, '#fff', [[0.14, 0.36], [0.28, 0.36], [0.2, 0.62]]);
    });
    poly(g, s, '#7a0a30', [[-0.34, 0.36], [0.34, 0.36], [0.18, 0.62], [-0.18, 0.62]]);
    g.strokeStyle = pal[1]; g.lineWidth = s * 0.04; path(g, [[0, -0.66 * s], [-0.12 * s, -0.42 * s], [0, -0.22 * s], [0.12 * s, -0.42 * s]]); g.stroke();
    add(g); both(g, () => glow(g, s * 0.32, -s * 0.18, s * 0.3, '#ff2255', a * (0.7 + Math.sin(t * 10) * 0.3)));
  }
  /** Phần Thiên Chưởng: bàn tay lửa giáng xuống. */
  function palm(g, s, pal, t, a) {
    add(g);
    for (let i = 0; i < 17; i++) {   // lưỡi lửa bốc ngược phía trên
      const x = (-0.75 + i * 0.094) * s, h = s * (0.7 + 0.45 * Math.abs(Math.sin(t * 9 + i * 1.7))), y = -s * 0.35 + Math.abs(x) * 0.35;
      g.globalAlpha = a * 0.75; g.fillStyle = pal[i % 3 === 0 ? 1 : i % 3 === 1 ? 2 : 3];
      g.beginPath(); g.moveTo(x - s * 0.14, y); g.quadraticCurveTo(x - s * 0.1, y - h * 0.55, x + Math.sin(t * 7 + i) * s * 0.16, y - h);
      g.quadraticCurveTo(x + s * 0.16, y - h * 0.45, x + s * 0.14, y); g.fill();
    }
    over(g); g.globalAlpha = a * 0.92;
    const finger = (x, y, w, h, tilt) => {
      g.save(); g.translate(x * s, y * s); g.rotate(tilt);
      g.beginPath(); g.moveTo(-w * s / 2, 0); g.lineTo(-w * s / 2, h * s); g.arc(0, h * s, w * s / 2, Math.PI, 0, true); g.lineTo(w * s / 2, 0); g.closePath(); g.fill(); g.stroke();
      g.restore();
    };
    const skin = g.createLinearGradient(0, -s * 0.7, 0, s * 1.0);
    skin.addColorStop(0, pal[3]); skin.addColorStop(0.45, pal[2]); skin.addColorStop(1, pal[1]);
    g.fillStyle = skin; g.strokeStyle = pal[0]; g.lineWidth = s * 0.035;
    [[-0.45, 0.05, 0.25, 0.62, 0.1], [-0.15, 0.12, 0.27, 0.75, 0.03], [0.16, 0.12, 0.27, 0.72, -0.03], [0.46, 0.05, 0.24, 0.55, -0.1]].forEach(f => finger(...f));
    finger(0.55, -0.4, 0.27, 0.55, -1.0);
    g.beginPath(); g.moveTo(-s * 0.6, s * 0.15); g.lineTo(-s * 0.5, -s * 0.6); g.quadraticCurveTo(0, -s * 0.82, s * 0.5, -s * 0.6); g.lineTo(s * 0.6, s * 0.15); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = pal[1]; g.beginPath(); g.arc(0, -s * 0.25, s * 0.28, 0, TAU); g.fill();
    g.fillStyle = pal[3]; g.font = `900 ${s * 0.36}px serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('焚', 0, -s * 0.25); g.textBaseline = 'alphabetic';
  }
  /** Cự chùy */
  function hammer(g, s, pal) {
    g.save(); g.rotate(-0.35);
    g.fillStyle = pal[3]; g.fillRect(-s * 0.1, -s * 1.35, s * 0.2, s * 1.35);
    g.strokeStyle = '#ffd24a'; g.lineWidth = s * 0.05; for (let i = 0; i < 4; i++) { path(g, [[-0.1 * s, (-1.2 + i * 0.22) * s], [0.1 * s, (-1.08 + i * 0.22) * s]], false); g.stroke(); }
    poly(g, s, pal[2], [[-0.8, -0.1], [-0.62, -0.28], [0.62, -0.28], [0.8, -0.1], [0.8, 0.45], [0.62, 0.62], [-0.62, 0.62], [-0.8, 0.45]]);
    poly(g, s, pal[1], [[-0.5, -0.28], [0.5, -0.28], [0.5, 0.62], [-0.5, 0.62]]);
    g.strokeStyle = pal[0]; g.lineWidth = s * 0.05; g.strokeRect(-s * 0.5, -s * 0.28, s, s * 0.9);
    path(g, [[0.1 * s, -0.2 * s], [-0.14 * s, 0.2 * s], [0.06 * s, 0.2 * s], [-0.08 * s, 0.54 * s]], false); g.strokeStyle = '#fff'; g.lineWidth = s * 0.09; g.stroke();
    g.restore();
  }
  /** Nhiếp hồn nhãn: con mắt khổng lồ. */
  function eye(g, s, pal, t, a) {
    const open = Math.min(1, t * 2.5);
    g.fillStyle = '#1a0010'; g.beginPath(); g.moveTo(-s, 0); g.quadraticCurveTo(0, -s * 0.95 * open, s, 0); g.quadraticCurveTo(0, s * 0.95 * open, -s, 0); g.fill();
    g.strokeStyle = pal[1]; g.lineWidth = s * 0.05; g.stroke();
    g.save(); g.clip();
    const gr = g.createRadialGradient(0, 0, s * 0.05, 0, 0, s * 0.45); gr.addColorStop(0, pal[0]); gr.addColorStop(0.5, pal[1]); gr.addColorStop(1, pal[2]);
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, s * 0.45, 0, TAU); g.fill();
    g.strokeStyle = '#ffd0d8'; g.lineWidth = s * 0.02;
    g.beginPath(); for (let q = 0; q < 14; q += 0.2) { const d = s * 0.03 * q, w = q + t * 6; g.lineTo(Math.cos(w) * d, Math.sin(w) * d); } g.stroke();
    g.fillStyle = '#05000a'; g.beginPath(); g.ellipse(0, 0, s * 0.07, s * 0.3, 0, 0, TAU); g.fill();
    g.restore();
    for (let i = -3; i <= 3; i++) { g.strokeStyle = pal[2]; g.lineWidth = s * 0.04; path(g, [[i * s * 0.24, -s * 0.5 * open * (1 - Math.abs(i) * 0.2)], [i * s * 0.32, -s * 0.75 * open * (1 - Math.abs(i) * 0.14)]], false); g.stroke(); }
    add(g); glow(g, 0, 0, s * 0.5, pal[1], a * 0.6);
  }
  /** Đôi cánh thiên sứ và vầng hào quang. */
  function angel(g, s, pal, t, a) {
    for (const side of [-1, 1]) { g.save(); g.translate(side * s * 0.1, 0); wing(g, side, s, Math.sin(t * 4) * 0.18 + 0.2, ['#fff', '#fff8dc', '#ffd978', '#e89a2c'], a); g.restore(); }
    g.globalAlpha = a; g.fillStyle = '#fffbe8';
    g.beginPath(); g.moveTo(0, -s * 0.2); g.quadraticCurveTo(s * 0.34, s * 0.35, s * 0.28, s * 0.95); g.quadraticCurveTo(0, s * 0.8, -s * 0.28, s * 0.95); g.quadraticCurveTo(-s * 0.34, s * 0.35, 0, -s * 0.2); g.fill();
    g.beginPath(); g.arc(0, -s * 0.38, s * 0.16, 0, TAU); g.fill();
    g.strokeStyle = pal[2]; g.lineWidth = s * 0.06; g.beginPath(); g.ellipse(0, -s * 0.68, s * 0.3, s * 0.09, 0, 0, TAU); g.stroke();
    add(g); glow(g, 0, -s * 0.68, s * 0.45, pal[1], a * 0.8); glow(g, 0, 0, s * 0.5, pal[1], a * 0.18);
  }
  function spiderWeb(x, y, r, pal, dur) {
    show(dur, (g, p, t) => {
      const grow = easeOut(p * 2.5), a = fade(p, 0.08, 0.3), n = 12;
      add(g); glow(g, x, y, r, pal[2], a * 0.4);
      g.globalAlpha = a; g.strokeStyle = pal[1]; g.lineWidth = 2;
      for (let i = 0; i < n; i++) { const q = i * TAU / n; path(g, [[x, y], [x + Math.cos(q) * r * grow, y + Math.sin(q) * r * grow]], false); g.stroke(); }
      for (let k = 1; k <= 6; k++) {
        const d = r * k / 6.4 * grow;
        g.beginPath(); g.moveTo(x + d, y);
        for (let i = 1; i <= n; i++) { const q = i * TAU / n, m = q - TAU / n / 2; g.quadraticCurveTo(x + Math.cos(m) * d * 0.85, y + Math.sin(m) * d * 0.85, x + Math.cos(q) * d, y + Math.sin(q) * d); }
        g.stroke();
      }
      // nhện độc bò ở tâm
      g.translate(x, y); g.scale(r / 150, r / 150); g.translate(-x, -y);
      over(g); g.globalAlpha = a; g.strokeStyle = pal[3]; g.lineWidth = 5;
      for (const side of [-1, 1]) for (let i = 0; i < 4; i++) {
        const w = Math.sin(t * 12 + i) * 5;
        path(g, [[x + side * 10, y + (i - 1.5) * 7], [x + side * 34, y + (i - 1.5) * 19 - 12 + w], [x + side * 46, y + (i - 1.5) * 27 + w]], false); g.stroke();
      }
      g.fillStyle = pal[3]; g.beginPath(); g.ellipse(x, y + 8, 18, 22, 0, 0, TAU); g.arc(x, y - 16, 11, 0, TAU); g.fill();
      g.fillStyle = pal[1]; path(g, [[x, y - 2], [x + 8, y + 10], [x, y + 22], [x - 8, y + 10]]); g.fill();
    });
  }
  function poisonCloud(B, pal, dur, n = 26, delay = 0) {
    const list = Array.from({ length: n }, () => ({ x: rand(0, 1), y: rand(0.15, 1), r: rand(0.09, 0.22), q: rand(0, TAU), v: rand(0.05, 0.25) }));
    show(dur, (g, p, t) => {
      const a = fade(p, 0.2, 0.3);
      add(g);
      for (const f of list) {
        const x = B.x + f.x * B.w + Math.sin(f.q + t * 1.8) * 26, y = B.y + (f.y - f.v * t) * B.h;
        glow(g, x, y, f.r * B.w, pal[f.q > 3 ? 3 : 2], a * 0.55);
        g.globalAlpha = a * 0.8; g.strokeStyle = pal[1]; g.lineWidth = 1.6; g.beginPath(); g.arc(x, y, 3 + f.r * 20, 0, TAU); g.stroke();
      }
      g.fillStyle = pal[0]; g.textAlign = 'center';
      for (let i = 0; i < 4; i++) { const f = list[i]; g.globalAlpha = a * 0.75; g.font = `${B.w * f.r * 0.55}px serif`; g.fillText('☠', B.x + f.x * B.w, B.y + (f.y - f.v * t * 1.4) * B.h); }
    }, delay);
  }
  /** Sóng biển máu dâng. */
  function tide(B, pal, dur) {
    show(dur, (g, p, t) => {
      const a = fade(p, 0.18, 0.25), level = B.y + B.h * (1.05 - 0.62 * Math.sin(Math.min(1, p * 1.15) * Math.PI * 0.75));
      for (let layer = 0; layer < 5; layer++) {
        const col = [pal[3], pal[2], pal[1], pal[2], pal[1]][layer], base = level + layer * 34;
        const top = x => base + Math.sin(x * 0.026 + t * (4 + layer * 0.8) + layer * 2) * 20 + Math.sin(x * 0.071 - t * 6) * 6;
        const x0 = B.x - 60, x1 = B.x + B.w + 60, edge = x => Math.sin(Math.PI * clamp((x - x0) / (x1 - x0))) ;
        const depth = g.createLinearGradient(0, base - 20, 0, base + 90);
        depth.addColorStop(0, col); depth.addColorStop(1, col + '00');
        over(g); g.globalAlpha = a * 0.75; g.fillStyle = depth;
        g.beginPath(); for (let x = x0; x <= x1; x += 12) g.lineTo(x, top(x) + (1 - edge(x)) * 70);
        for (let x = x1; x >= x0; x -= 30) g.lineTo(x, base + 20 + edge(x) * 75);
        g.closePath(); g.fill();
        add(g); g.globalAlpha = a * 0.65; g.strokeStyle = pal[1]; g.lineWidth = 2.5;
        g.beginPath(); for (let x = x0; x <= x1; x += 12) g.lineTo(x, top(x) + (1 - edge(x)) * 70); g.stroke();
        for (let i = 0; i < 4; i++) { const x = x0 + ((i * 0.27 + layer * 0.13 + t * 0.15) % 1) * (x1 - x0); glow(g, x, top(x) - 8, 9, pal[0], a * edge(x)); }
      }
    });
  }
  /** Mây giông và sét đánh liên hồi. */
  function storm(B, pal, dur, strikes) {
    const clouds = Array.from({ length: 16 }, () => ({ x: rand(-0.15, 1.15), y: rand(-0.06, 0.14), r: rand(0.14, 0.28), v: rand(-0.12, 0.12) }));
    show(dur, (g, p, t) => {
      const a = fade(p, 0.15, 0.25);
      for (const c of clouds) {
        const x = B.x + (c.x + c.v * t) * B.w, y = B.y + c.y * B.h;
        over(g); glow(g, x, y, c.r * B.w, '#160a33', a);
        add(g); if (Math.random() < 0.08) glow(g, x, y, c.r * B.w * 0.8, pal[2], a * 0.8);
      }
    });
    for (let i = 0; i < strikes; i++) {
      later(0.2 + i * (dur - 0.5) / strikes, () => {
        const x = B.x + rand(0.08, 0.92) * B.w, y = B.y + rand(0.35, 0.95) * B.h, m = x + rand(-60, 60);
        FX.bolt([[m, B.y - 30], [m + rand(-50, 50), (B.y + y) / 2], [x, y]], pal[i % 2 ? 1 : 2], 0.4, 5);
        FX.bolt([[(m + x) / 2, (B.y + y) / 2], [x + rand(-90, 90), y - rand(0, 70)]], pal[2], 0.3, 2);
        shock(x, y, 40, pal); FX.quake(7);
      });
    }
  }
  function arrow(from, to, pal, delay, size = 1) {
    const q = Math.atan2(to[1] - from[1], to[0] - from[0]);
    show(0.32, (g, p) => {
      const x = lerp(from[0], to[0], easeIn(p) * 0.5 + p * 0.5), y = lerp(from[1], to[1], easeIn(p) * 0.5 + p * 0.5), L = 55 * size;
      add(g); g.globalAlpha = 0.85; g.strokeStyle = pal[2]; g.lineWidth = 6 * size; path(g, [[x - Math.cos(q) * L * 2, y - Math.sin(q) * L * 2], [x, y]], false); g.stroke();
      g.strokeStyle = pal[0]; g.lineWidth = 2 * size; path(g, [[x - Math.cos(q) * L, y - Math.sin(q) * L], [x, y]], false); g.stroke();
      g.fillStyle = pal[0]; path(g, [[x + Math.cos(q) * 15 * size, y + Math.sin(q) * 15 * size], [x + Math.cos(q + 2.5) * 11 * size, y + Math.sin(q + 2.5) * 11 * size], [x + Math.cos(q - 2.5) * 11 * size, y + Math.sin(q - 2.5) * 11 * size]]); g.fill();
      glow(g, x, y, 22 * size, pal[1], 1);
    }, delay);
    later(delay + 0.32, () => FX.burst(to[0], to[1], pal[1], 7, 180, 3));
  }
  /** Quạt tiên xòe ra phẩy gió. */
  function fan(x, y, r, pal, dir, delay = 0) {
    show(0.65, (g, p) => {
      const open = easeOut(p * 3), a = fade(p, 0.08, 0.4), span = 2.1 * open, base = -Math.PI / 2 - span / 2 + (p - 0.4) * 1.8 * dir;
      g.save(); g.translate(x, y); over(g);
      for (let i = 0; i < 11; i++) {
        g.globalAlpha = a * 0.85; g.fillStyle = i % 2 ? pal[2] : pal[1];
        g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r, base + span * i / 11, base + span * (i + 1) / 11); g.closePath(); g.fill();
      }
      g.strokeStyle = pal[0]; g.lineWidth = 2.5; for (let i = 0; i <= 11; i++) { const q = base + span * i / 11; path(g, [[0, 0], [Math.cos(q) * r, Math.sin(q) * r]], false); g.stroke(); }
      add(g); g.lineWidth = 7; g.strokeStyle = pal[1]; for (const k of [1.18, 1.38]) { g.globalAlpha = a * 0.6; g.beginPath(); g.arc(0, 0, r * k, base, base + span); g.stroke(); }
      g.restore();
    }, delay);
  }

  /* ----- màn xuất chiêu của đại chiêu ----- */
  const faces = new Map();
  function cutIn(art, name, hero, pal) {
    let img = faces.get(art);
    if (!img) { img = new Image(); img.src = art; faces.set(art, img); }
    show(1.15, (g, p) => {
      const { width: w, height: h } = g.canvas, inn = easeOut(p * 4), out = easeIn((p - 0.75) * 4), a = 1 - out;
      const H = Math.min(130, h * 0.17), y = h - H * 0.85, x = -w * (1 - inn) + w * out;
      over(g); g.globalAlpha = a * 0.92;
      g.save(); g.translate(x, 0);
      const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, pal[3]); gr.addColorStop(0.45, '#0d0620'); gr.addColorStop(1, pal[3] + '00');
      g.fillStyle = gr; path(g, [[0, y - H / 2], [w, y - H * 0.7], [w, y + H * 0.3], [0, y + H / 2]]); g.fill();
      add(g); g.strokeStyle = pal[1]; g.lineWidth = 3; path(g, [[0, y - H / 2], [w, y - H * 0.7]], false); g.stroke(); path(g, [[0, y + H / 2], [w, y + H * 0.3]], false); g.stroke();
      for (let i = 0; i < 14; i++) { const lx = (i * 137 + p * 2600) % w, ly = y - H * 0.45 + (i * 53) % H; g.globalAlpha = a * 0.5; g.lineWidth = 2; path(g, [[lx, ly], [lx + 90, ly - 6]], false); g.stroke(); }
      const s = H * 1.35, px = w * 0.08;
      glow(g, px + s / 2, y, s * 0.8, pal[2], a * 0.8);
      over(g); g.globalAlpha = a;
      if (img.complete && img.naturalWidth) g.drawImage(img, px, y - s * 0.55, s, s);
      g.textAlign = 'left'; g.lineJoin = 'round';
      g.font = `900 ${Math.min(46, w * 0.05)}px "Noto Serif", Georgia, serif`;
      g.lineWidth = 6; g.strokeStyle = '#14061f'; g.strokeText(name, px + s + 20, y + 4);
      g.fillStyle = pal[0]; g.fillText(name, px + s + 20, y + 4);
      g.font = `700 ${Math.min(18, w * 0.022)}px "Noto Serif", Georgia, serif`; g.fillStyle = pal[1]; g.fillText(`✦ ${hero} ✦`, px + s + 22, y + 34);
      g.restore();
    });
  }

  /* ===== MÀN DIỄN CHO TỪNG CHIÊU =====
     c: { B: khung bàn cờ người tung {x,y,w,h,cx,cy}, C: chỗ người tung, T: chỗ đối thủ, k: tỉ lệ theo cỡ bàn, P: bảng màu } */
  const arc = (a, b, lift, bend = 0) => [a, [lerp(a[0], b[0], 0.25) + bend, Math.min(a[1], b[1]) - lift], [lerp(a[0], b[0], 0.72) - bend, Math.min(a[1], b[1]) - lift * 0.4], b];
  const grid = (B, list) => list.map(([x, y]) => [B.x + x * B.w, B.y + y * B.h]);

  const SHOWS = {
    /* Diệp Viêm: hỏa long và thiên thạch */
    fire: [
      c => { circle(c.B.cx, c.B.cy, c.B.w * 0.36, c.P, 1.1); meteors(c.B, 4, c.P, 17 * c.k, 0.35); dragon([[c.B.x, c.B.y + c.B.h * 0.92], [c.B.x + c.B.w * 1.05, c.B.y + c.B.h * 0.9], [c.B.x - c.B.w * 0.05, c.B.y + c.B.h * 0.2], c.T], c.P, 34 * c.k, 1.6, { delay: 0.05, len: 0.62 }); },
      c => { swordArray([c.B.cx, c.B.cy], c.T, 18, c.B.w * 0.38, 125 * c.k, c.P); vortex(c.B.cx, c.B.cy, c.B.w * 0.5, c.P, 1.2); },
      c => {
        dim(c.P, 2.4); circle(c.B.cx, c.B.cy, c.B.w * 0.55, c.P, 2.2, { squash: 0.55, runes: '焚天滅世焚天滅世' });
        meteors(c.B, 26, c.P, 19 * c.k, 1.3);
        const dir = c.T[0] >= c.B.cx ? 1 : -1;
        drake([[c.B.cx - dir * c.B.w * 0.8, c.B.cy + c.B.h * 0.5], [c.B.cx - dir * c.B.w * 0.5, c.B.cy - c.B.h * 0.1], [c.B.cx - dir * c.B.w * 0.3, c.B.cy + c.B.h * 0.25], [c.B.cx - dir * c.B.w * 0.1, c.B.cy + c.B.h * 0.17]], c.P, DRAKE.fire, 108 * c.k, 2.4, c.T, { delay: 0.1 });
        comet([c.B.cx + c.B.w * 0.7, c.B.y - c.B.h * 0.5], [c.B.cx, c.B.cy], 62 * c.k, c.P, 0.8, 1.0);
        later(1.8, () => { FX.flash(c.P[1], 0.7); FX.quake(26); });
      },
    ],
    /* Xích Liên: phượng hoàng */
    phoenix: [
      c => { bird(arc([c.B.x, c.B.y + c.B.h], [c.B.x + c.B.w, c.B.y], 40), c.P, 72 * c.k, 1.15, { tail: 3 }); bird(arc([c.B.x + c.B.w, c.B.y + c.B.h], [c.B.x, c.B.y], 40), c.P, 72 * c.k, 1.15, { tail: 3, delay: 0.15 }); },
      c => { lotus(c.B.cx, c.B.cy + c.B.h * 0.12, c.B.w * 0.44, c.P, 1.7); bird([[c.B.cx, c.B.y + c.B.h * 0.9], [c.B.cx, c.B.cy], [c.B.cx, c.B.y + c.B.h * 0.3], [c.B.cx, c.B.y - 60]], c.P, 120 * c.k, 1.5, { delay: 0.2 }); aura(c.C[0], c.C[1], 50, c.P, 1.4); },
      c => {
        dim(c.P, 2.4); circle(c.B.cx, c.B.cy, c.B.w * 0.5, c.P, 2.2, { runes: '朱雀降世朱雀降世' });
        bird([[c.B.x - 160, c.B.y + c.B.h], [c.B.cx - c.B.w * 0.1, c.B.cy + 60], [c.B.cx, c.B.y], c.T], c.P, 250 * c.k, 2.3, { tail: 9, flapRate: 7 });
        petals(c.B, c.P, 55, 2.2, { size: 12 }); meteors(c.B, 10, c.P, 12 * c.k, 1.4);
        later(1.9, () => { shock(c.T[0], c.T[1], 130, c.P); FX.flash(c.P[1], 0.8); FX.quake(20); });
      },
    ],
    /* Liệt Dương: quyền kình và hỏa chưởng */
    ember: [
      c => { for (const [i, x] of [[0, 0.3], [1, 0.7]]) { phantom(c.B.x + x * c.B.w, c.B.cy, 70 * c.k, 0.8, c.P, palm, { delay: i * 0.22, drop: c.B.h * 0.5 }); later(0.4 + i * 0.22, () => { shock(c.B.x + x * c.B.w, c.B.cy + 40, 90 * c.k, c.P); FX.quake(14); }); } vortex(c.C[0], c.C[1], 80, c.P, 0.8); },
      c => { dome(c.B.cx, c.B.cy, c.B.w * 0.42, PAL.light, 1.7, { glyph: '金', hex: true }); circle(c.B.cx, c.B.cy + c.B.h * 0.32, c.B.w * 0.4, c.P, 1.6, { squash: 0.32 }); aura(c.C[0], c.C[1], 55, PAL.light, 1.4); },
      c => {
        dim(c.P, 2.2); circle(c.B.cx, c.B.cy + c.B.h * 0.2, c.B.w * 0.52, c.P, 2, { squash: 0.45, runes: '焚天神掌焚天神掌' });
        phantom(c.B.cx, c.B.cy, c.B.w * 0.46, 1.8, c.P, palm, { drop: c.B.h * 1.1 });
        later(0.8, () => { FX.quake(30); FX.flash(c.P[1], 0.9); cracks(c.B.cx, c.B.cy + c.B.h * 0.3, c.B.w * 0.7, c.P); shock(c.B.cx, c.B.cy + c.B.h * 0.2, c.B.w * 0.45, c.P); meteors(c.B, 12, c.P, 12 * c.k, 0.3); });
      },
    ],
    /* Tuyết Dao: băng tâm và băng long */
    ice: [
      c => { comet(c.C, [c.B.cx, c.B.cy], 20 * c.k, c.P, 0.45, 0, { rock: false }); crystals(grid(c.B, [[0.25, 0.6], [0.75, 0.5], [0.5, 0.85]]), c.P, 90 * c.k, 1.2, 0.14); blizzard(c.B, c.P, 1.3, 55); circle(c.B.cx, c.B.cy, c.B.w * 0.34, c.P, 1.1, { runes: '寒冰寒冰寒冰寒冰' }); },
      c => { lotus(c.B.cx, c.B.cy, c.B.w * 0.46, c.P, 1.7); aura(c.C[0], c.C[1], 55, c.P, 1.5); petals(c.B, c.P, 26, 1.6, { swirl: true, size: 7 }); },
      c => {
        dim(c.P, 2.5); blizzard(c.B, c.P, 2.4, 150); circle(c.B.cx, c.B.cy, c.B.w * 0.52, c.P, 2.2, { runes: '玄冰風雪玄冰風雪' });
        dragon([[c.B.x - 60, c.B.y], [c.B.x + c.B.w * 1.2, c.B.y + c.B.h * 0.2], [c.B.x - c.B.w * 0.25, c.B.y + c.B.h * 0.95], c.T], c.P, 46 * c.k, 2.4, { delay: 0.1, len: 0.72 });
        crystals(grid(c.B, [[0.15, 0.95], [0.38, 0.9], [0.62, 0.93], [0.85, 0.96], [0.25, 0.62], [0.74, 0.58]]), c.P, 68 * c.k, 1.4, 0.12);
        later(1.5, () => { FX.flash('#dffaff', 0.9); FX.quake(18); });
      },
    ],
    /* Hàn Thiết: huyền băng và Huyền Vũ */
    glacier: [
      c => { phantom(c.B.cx, c.B.cy - 10, 75 * c.k, 0.85, c.P, hammer, { drop: c.B.h * 0.6 }); later(0.4, () => { crystals(grid(c.B, [[0.2, 0.8], [0.35, 0.75], [0.65, 0.75], [0.8, 0.8]]), c.P, 55 * c.k, 0.9, 0.05); cracks(c.B.cx, c.B.cy + 40, c.B.w * 0.45, c.P); FX.quake(18); }); },
      c => { phantom(c.B.cx, c.B.cy + c.B.h * 0.12, c.B.w * 0.34, 1.9, c.P, turtle); dome(c.B.cx, c.B.cy, c.B.w * 0.5, c.P, 1.8, { glyph: '' }); circle(c.B.cx, c.B.cy + c.B.h * 0.36, c.B.w * 0.48, c.P, 1.8, { squash: 0.3, runes: '玄武護體玄武護體' }); },
      c => {
        dim(c.P, 2.4, 0.7); blizzard(c.B, c.P, 2.2, 70); circle(c.B.cx, c.B.cy, c.B.w * 0.56, c.P, 2, { runes: '絕對零度絕對零度', spin: 0.3 });
        const ring = [];
        for (let i = 0; i < 12; i++) ring.push([c.B.cx + Math.cos(i * TAU / 12) * c.B.w * 0.4, c.B.cy + Math.sin(i * TAU / 12) * c.B.h * 0.4 + 30]);
        crystals(ring, c.P, 62 * c.k, 1.5, 0.05); later(0.75, () => { crystals([[c.B.cx, c.B.cy + c.B.h * 0.28]], c.P, 170 * c.k, 1.4); FX.flash('#e8fcff', 1); FX.quake(24); });
        crystals([c.T], c.P, 60, 1.3);
      },
    ],
    /* Nguyệt Hàn: trăng lạnh và tiễn */
    luna: [
      c => { moon(c.B.x + c.B.w * 0.2, c.B.y + c.B.h * 0.2, 44 * c.k, c.P, 1.2, { crescent: true }); arrow(c.C, c.T, c.P, 0.35, 2.6 * c.k); arrow([c.B.x + c.B.w * 0.2, c.B.y + c.B.h * 0.2], [c.B.cx, c.B.y + c.B.h * 0.9], c.P, 0.45, 1.6 * c.k); },
      c => { moon(c.B.cx, c.B.y + c.B.h * 0.3, c.B.w * 0.2, c.P, 1.8, { crescent: true }); pillar(c.B.cx, c.B.y + c.B.h * 0.85, 60 * c.k, c.P, 1.5, 0.2); aura(c.C[0], c.C[1], 55, c.P, 1.5); petals(c.B, c.P, 30, 1.7, { size: 7 }); },
      c => {
        dim(c.P, 2.4, 0.7); moon(c.B.cx, c.B.y + c.B.h * 0.16, c.B.w * 0.18, c.P, 2.3);
        for (let i = 0; i < 56; i++) arrow([c.B.cx + rand(-60, 60), c.B.y + c.B.h * 0.16], i % 5 === 0 ? c.T : [c.B.x + rand(0, 1) * c.B.w, c.B.y + rand(0.35, 1) * c.B.h], c.P, 0.4 + i * 0.022, rand(1.5, 2.4) * c.k);
        later(1.7, () => { crystals([c.T], c.P, 55, 1); blizzard(c.B, c.P, 0.9, 40); });
      },
    ],
    /* Lôi Phong: lôi xà, lôi thuẫn, lôi long */
    thunder: [
      c => { circle(c.B.cx, c.B.cy, c.B.w * 0.34, c.P, 1.1, { spin: 2 }); dragon(arc([c.B.x, c.B.cy + 120], c.T, 120, 60), c.P, 26 * c.k, 1.25, { snake: true, wave: 1.8, len: 0.7 }); dragon(arc([c.B.x + c.B.w, c.B.y + c.B.h * 0.9], c.T, 60, -80), c.P, 18 * c.k, 1.15, { snake: true, wave: 1.8, len: 0.6, delay: 0.12 }); storm(c.B, c.P, 1.0, 4); },
      c => { dome(c.B.cx, c.B.cy, c.B.w * 0.44, c.P, 1.8, { glyph: '雷' }); circle(c.B.cx, c.B.cy, c.B.w * 0.52, c.P, 1.7, { spin: 2.4 }); vortex(c.C[0], c.C[1], 110, PAL.ice, 1.2); },
      c => {
        dim(c.P, 2.5); storm(c.B, c.P, 2.3, 16); circle(c.B.cx, c.B.cy + c.B.h * 0.25, c.B.w * 0.52, c.P, 2.2, { squash: 0.42, runes: '萬雷天劫萬雷天劫' });
        dragon([[c.B.cx, c.B.y - 90], [c.B.x - c.B.w * 0.2, c.B.cy], [c.B.x + c.B.w * 1.2, c.B.y + c.B.h * 0.9], c.T], c.P, 46 * c.k, 2.3, { delay: 0.2, len: 0.72 });
        later(1.8, () => { FX.flash(c.P[1], 0.9); pillar(c.T[0], c.T[1], 36, c.P, 0.7); FX.quake(24); });
      },
    ],
    /* Tử Điện: ảnh trảm */
    flash: [
      c => { slashes(c.T[0], c.T[1], 70, c.P, 3, 0.12, 40); slashes(c.B.cx, c.B.cy, 130 * c.k, c.P, 3, 0.12, c.B.w * 0.35); },
      c => { for (let i = 0; i < 6; i++) { const q = i * TAU / 6; phantom(c.B.cx + Math.cos(q) * c.B.w * 0.3, c.B.cy + Math.sin(q) * c.B.h * 0.3, 40 * c.k, 0.55, c.P, (g, s, P) => { sword(g, 0, 0, s * 2.4, q + Math.PI / 2, P, g.globalAlpha); }, { delay: i * 0.08 }); } vortex(c.C[0], c.C[1], 90, c.P, 1.2, { out: true }); storm(c.B, c.P, 1.2, 4); },
      c => {
        dim(c.P, 2.2, 0.72);
        for (let i = 0; i < 9; i++) { const q = i * 0.7; slash(c.B.cx, c.B.cy, c.B.w * (0.24 + i * 0.025), q, c.P, i * 0.11, 0.45); slash(c.T[0], c.T[1], 85, -q, c.P, i * 0.11); later(i * 0.11, () => FX.bolt([[c.B.cx - Math.cos(q) * c.B.w * 0.6, c.B.cy - Math.sin(q) * c.B.h * 0.6], [c.B.cx + Math.cos(q) * c.B.w * 0.6, c.B.cy + Math.sin(q) * c.B.h * 0.6]], c.P[i % 2 ? 1 : 2], 0.5, 4)); }
        later(1.15, () => { FX.flash('#fff', 0.5); FX.quake(24); slash(c.B.cx, c.B.cy, c.B.w * 0.6, -0.5, c.P, 0, 0.7); });
      },
    ],
    /* Lôi Chấn: chùy sét */
    tempest: [
      c => { phantom(c.B.cx, c.B.cy, 80 * c.k, 0.8, c.P, hammer, { drop: c.B.h * 0.6 }); later(0.38, () => { cracks(c.B.cx, c.B.cy + 40, c.B.w * 0.55, c.P); shock(c.B.cx, c.B.cy + 40, 120 * c.k, c.P); storm(c.B, c.P, 0.6, 3); FX.quake(20); }); },
      c => { vortex(c.C[0], c.C[1], 170, c.P, 1.5); vortex(c.B.cx, c.B.cy, c.B.w * 0.55, PAL.ice, 1.4); circle(c.B.cx, c.B.cy, c.B.w * 0.4, c.P, 1.5, { spin: 3, runes: '聚雷入體聚雷入體' }); aura(c.C[0], c.C[1], 60, c.P, 1.5); },
      c => {
        dim(c.P, 2.4); storm(c.B, c.P, 2.2, 12);
        phantom(c.B.cx, c.B.cy + 20, c.B.w * 0.32, 1.7, c.P, hammer, { drop: c.B.h * 1.1 });
        later(0.76, () => { FX.flash('#fff', 0.8); FX.quake(32); cracks(c.B.cx, c.B.cy + c.B.h * 0.2, c.B.w * 0.75, c.P); shock(c.B.cx, c.B.cy + c.B.h * 0.2, c.B.w * 0.5, c.P); pillar(c.T[0], c.T[1], 40, c.P, 0.8); });
      },
    ],
    /* Vân Tịch: cổ độc */
    poison: [
      c => { for (let i = 0; i < 12; i++) arrow(c.C, i % 3 === 0 ? c.T : [c.B.x + rand(0.1, 0.9) * c.B.w, c.B.y + rand(0.2, 0.9) * c.B.h], c.P, i * 0.035, 0.8 * c.k); poisonCloud(c.B, c.P, 1.4, 14, 0.25); },
      c => { spiderWeb(c.B.cx, c.B.cy, c.B.w * 0.46, c.P, 1.8); vortex(c.T[0], c.T[1], 100, c.P, 1.3); },
      c => {
        dim(c.P, 2.5); poisonCloud(c.B, c.P, 2.4, 36); circle(c.B.cx, c.B.cy + c.B.h * 0.3, c.B.w * 0.52, c.P, 2.2, { squash: 0.4, runes: '萬毒朝宗萬毒朝宗' });
        for (const [i, dx] of [[0, -0.42], [1, 0], [2, 0.42]]) dragon([[c.B.cx, c.B.y + c.B.h * 1.05], [c.B.cx + dx * c.B.w * 1.4, c.B.cy + 40], [c.B.cx + dx * c.B.w * 0.5, c.B.y], c.T], c.P, 24 * c.k, 2.1, { delay: i * 0.18, snake: true, wave: 1.3, len: 0.75 });
      },
    ],
    /* Bách Hoa: hoa độc */
    blossom: [
      c => { petals(c.B, [PAL.light[3], PAL.poison[1], '#ffd0ec'], 55, 1.4, { swirl: true }); poisonCloud(c.B, c.P, 1.2, 10); },
      c => { lotus(c.B.cx, c.B.cy, c.B.w * 0.48, ['#ffffff', '#ffc6e8', '#ff72bc', '#7fd860'], 1.9); aura(c.C[0], c.C[1], 60, PAL.poison, 1.6); aura(c.B.cx, c.B.cy, c.B.w * 0.3, PAL.light, 1.5, 0.2); },
      c => {
        const P = ['#ffffff', '#ffc6e8', '#ff5fb0', '#8a24b8'];
        dim(P, 2.5, 0.65); petals(c.B, P, 130, 2.4, { size: 12 }); petals(c.B, P, 50, 2.2, { swirl: true, size: 11 });
        lotus(c.B.cx, c.B.cy, c.B.w * 0.5, P, 2.2);
        grid(c.B, [[0.15, 0.2], [0.85, 0.25], [0.2, 0.85], [0.82, 0.8]]).forEach(([x, y], i) => lotus(x, y, c.B.w * 0.17, i % 2 ? P : c.P, 1.5, 0.3 + i * 0.18));
        lotus(c.T[0], c.T[1], 85, P, 1.5, 0.9);
      },
    ],
    /* Lăng Phong: phong nhận và Bạch Hổ */
    wind: [
      c => { for (let i = 0; i < 4; i++) { const y = c.B.y + c.B.h * (0.2 + i * 0.2); slash(c.B.x + c.B.w * (i % 2 ? 0.7 : 0.3), y, 190 * c.k, i % 2 ? 2.9 : 0.2, c.P, i * 0.09, 0.55); } tornado(c.B.cx, c.B.y + c.B.h * 0.92, c.B.h * 0.55, c.B.w * 0.13, c.P, 1.0); slash(c.T[0], c.T[1], 75, 0.4, c.P, 0.35); },
      c => { tornado(c.C[0], c.C[1] + 60, 150, 55, c.P, 1.6); circle(c.B.cx, c.B.cy + c.B.h * 0.3, c.B.w * 0.42, c.P, 1.6, { squash: 0.34, spin: 4 }); petals(c.B, c.P, 40, 1.6, { swirl: true }); },
      c => {
        dim(c.P, 2.5);
        for (const [i, x] of [[0, 0.18], [1, 0.82], [2, 0.5]]) tornado(c.B.x + x * c.B.w, c.B.y + c.B.h, c.B.h * (i === 2 ? 1.05 : 0.8), c.B.w * 0.17, c.P, 2.1, i * 0.12);
        phantom(c.B.cx, c.B.cy, c.B.w * 0.34, 1.7, c.P, tigerFace, { delay: 0.45 });
        later(1.0, () => { FX.quake(22); FX.ring(c.B.cx, c.B.cy, c.P[1], c.B.w * 0.7, 0.8); slashes(c.T[0], c.T[1], 85, c.P, 5, 0.1, 50); });
      },
    ],
    /* Phi Yến: quạt gió và đàn yến */
    swallow: [
      c => { fan(c.B.cx, c.B.y + c.B.h * 0.82, c.B.w * 0.36, c.P, 1); slash(c.T[0], c.T[1], 70, 0.2, c.P, 0.25); slash(c.T[0], c.T[1], 70, 3.1, c.P, 0.38); },
      c => { fan(c.B.x + c.B.w * 0.3, c.B.cy + 60, c.B.w * 0.26, c.P, 1); fan(c.B.x + c.B.w * 0.7, c.B.cy + 60, c.B.w * 0.26, c.P, -1, 0.2); for (let i = 0; i < 6; i++) bird(arc([c.B.x - 30, c.B.y + c.B.h * (0.3 + i * 0.1)], [c.B.x + c.B.w + 30, c.B.y + c.B.h * (0.2 + i * 0.08)], 90 - i * 25), c.P, 26 * c.k, 1.3, { delay: i * 0.08, tail: 2, flapRate: 18, crest: false }); aura(c.C[0], c.C[1], 55, c.P, 1.4); },
      c => {
        dim(c.P, 2.4, 0.65); tornado(c.B.cx, c.B.y + c.B.h, c.B.h, c.B.w * 0.3, c.P, 2.1); fan(c.B.cx, c.B.y + c.B.h * 0.95, c.B.w * 0.5, c.P, 1);
        for (let i = 0; i < 16; i++) bird(arc([c.B.cx + rand(-0.5, 0.5) * c.B.w, c.B.y + c.B.h], i % 2 ? c.T : [c.B.x + rand(0, 1) * c.B.w, c.B.y - 40], rand(40, 160), rand(-140, 140)), c.P, rand(24, 40) * c.k, 1.4, { delay: i * 0.07, tail: 2, flapRate: 18, crest: false });
        later(1.2, () => slashes(c.T[0], c.T[1], 80, c.P, 8, 0.07, 60));
      },
    ],
    /* Mặc Uyên: ma công */
    dark: [
      c => { for (let i = 0; i < 3; i++) { slash(c.T[0] - 26 + i * 26, c.T[1], 62, 0.5, c.P, i * 0.06, 0.45); slash(c.B.x + c.B.w * (0.32 + i * 0.18), c.B.cy, 130 * c.k, 0.5, c.P, 0.18 + i * 0.06, 0.45); } vortex(c.T[0], c.T[1], 80, c.P, 0.9); },
      c => { circle(c.B.cx, c.B.cy, c.B.w * 0.46, ['#ffd0e0', '#ff3a6a', '#8a0a3a', '#3a0020'], 1.8, { runes: '血祭魔功血祭魔功', points: 5, spin: -1.5 }); phantom(c.B.cx, c.B.cy, c.B.w * 0.26, 1.6, c.P, demon, { delay: 0.2 }); aura(c.C[0], c.C[1], 60, PAL.blood, 1.5); },
      c => {
        dim(c.P, 2.7, 0.8); blackhole(c.B.cx, c.B.cy, c.B.w * 0.15, c.P, 1.9);
        const dir = c.T[0] >= c.B.cx ? 1 : -1;
        drake([[c.B.cx, c.B.cy], [c.B.cx - dir * c.B.w * 0.3, c.B.cy], [c.B.cx - dir * c.B.w * 0.2, c.B.cy + c.B.h * 0.2], [c.B.cx - dir * c.B.w * 0.08, c.B.cy + c.B.h * 0.18]], c.P, DRAKE.dark, 104 * c.k, 2.1, c.T, { delay: 0.55 });
        phantom(c.T[0], c.T[1], 75, 1.1, c.P, demon, { delay: 1.4 });
        later(1.65, () => { FX.flash(c.P[1], 0.8); FX.quake(24); });
      },
    ],
    /* Huyết Cơ: huyết nguyệt */
    crimson: [
      c => { const P = PAL.blood; slash(c.B.cx, c.B.cy, c.B.w * 0.36, 0.7, P, 0, 0.5); slash(c.B.cx, c.B.cy, c.B.w * 0.36, 2.45, P, 0.16, 0.5); slash(c.T[0], c.T[1], 78, 1.4, P, 0.3); vortex(c.C[0], c.C[1], 90, P, 1); },
      c => { phantom(c.B.cx, c.B.cy, c.B.w * 0.36, 1.8, PAL.blood, eye); circle(c.T[0], c.T[1], 70, PAL.blood, 1.5, { runes: '迷魂迷魂迷魂迷魂', spin: -3 }); vortex(c.T[0], c.T[1], 110, c.P, 1.4); },
      c => {
        const P = PAL.blood;
        dim(P, 2.6, 0.78); moon(c.B.cx, c.B.y + c.B.h * 0.22, c.B.w * 0.19, P, 2.4); tide(c.B, P, 2.3);
        for (let i = 0; i < 5; i++) slash(c.T[0], c.T[1], 90, i * 1.3, P, 0.5 + i * 0.18);
        petals(c.B, P, 40, 2.2, { size: 8 }); later(1.7, () => { FX.flash(P[1], 0.8); vortex(c.C[0], c.C[1], 160, P, 0.8); });
      },
    ],
    /* Seraphina: thánh quang */
    light: [
      c => { arrow(c.C, c.T, c.P, 0.2, 3 * c.k); pillar(c.T[0], c.T[1], 26, c.P, 0.7, 0.5); grid(c.B, [[0.3, 0.8], [0.7, 0.8]]).forEach(([x, y], i) => pillar(x, y, 30 * c.k, c.P, 0.8, i * 0.15)); },
      c => { phantom(c.B.cx, c.B.cy, c.B.w * 0.27, 1.8, c.P, angel); aura(c.C[0], c.C[1], 60, c.P, 1.6); circle(c.B.cx, c.B.cy + c.B.h * 0.34, c.B.w * 0.44, c.P, 1.7, { squash: 0.32, runes: '✦✧✦✧✦✧✦✧' }); petals(c.B, ['#ffffff', '#fff3c4', '#ffe9a0'], 34, 1.7, { size: 10 }); },
      c => {
        dim(c.P, 2.6, 0.6); circle(c.B.cx, c.B.y + c.B.h * 0.14, c.B.w * 0.45, c.P, 2.4, { squash: 0.3, runes: '✦✧✦✧✦✧✦✧' });
        phantom(c.B.cx, c.B.cy - c.B.h * 0.05, c.B.w * 0.46, 2.3, c.P, angel);
        for (let i = 0; i < 6; i++) pillar(i === 5 ? c.T[0] : c.B.x + c.B.w * (0.1 + i * 0.2), i === 5 ? c.T[1] : c.B.y + c.B.h * rand(0.72, 0.96), 34 * c.k, c.P, 0.9, 0.6 + i * 0.16);
        petals(c.B, ['#ffffff', '#fff3c4', '#ffe9a0'], 60, 2.4, { size: 11 }); later(1.5, () => FX.flash('#fff7c8', 0.8));
      },
    ],
    /* Arthur: thánh kiếm */
    paladin: [
      c => { slash(c.T[0], c.T[1], 80, 0.8, c.P, 0.1); slash(c.T[0], c.T[1], 80, 2.35, c.P, 0.22); crossCut(c); },
      c => { dome(c.B.cx, c.B.cy, c.B.w * 0.46, c.P, 1.8, { glyph: '✚' }); circle(c.B.cx, c.B.cy + c.B.h * 0.34, c.B.w * 0.46, c.P, 1.7, { squash: 0.3, runes: '✚✦✚✦✚✦✚✦' }); aura(c.C[0], c.C[1], 60, c.P, 1.5); },
      c => {
        dim(c.P, 2.4, 0.65); circle(c.B.cx, c.B.cy + c.B.h * 0.3, c.B.w * 0.54, c.P, 2.2, { squash: 0.38, runes: 'EXCALIBUR✦✦✦' });
        pillar(c.B.cx, c.B.y + c.B.h * 0.85, 80 * c.k, c.P, 1.6, 0.35);
        giantSword(c.B.cx, c.B.y + c.B.h * 0.85, c.B.h * 0.85, c.P, 0.2);
        later(0.65, () => { FX.flash('#fff3ae', 1); slash(c.T[0], c.T[1], 130, 0.9, c.P, 0, 0.7); });
      },
    ],
  };
  // chiêu 1 của Arthur: nhát chém chữ thập trên bàn cờ
  function crossCut(c) { slash(c.B.cx, c.B.cy, c.B.w * 0.34, 0.75, c.P, 0, 0.5); slash(c.B.cx, c.B.cy, c.B.w * 0.34, 2.4, c.P, 0.12, 0.5); }

  /** Gọi khi một bên tung chiêu. */
  function play(battle, side, caster, lv) {
    const kit = kitOf(caster), list = SHOWS[kit], rc = side.board.cv.getBoundingClientRect();
    if (!list || !rc.width) return;
    const B = { x: rc.left, y: rc.top, w: rc.width, h: rc.height, cx: rc.left + rc.width / 2, cy: rc.top + rc.height / 2 };
    const c = { B, C: battle.pos(side, caster), T: battle.pos(side.foe, battle.targetOf(side)), k: Math.max(0.4, B.w / 640), P: PAL[caster.el] || PAL.fire };
    holes = [side.board, side.foe.board].map(b => b && b.cv && b.cv.getBoundingClientRect()).filter(r => r && r.width).map(r => ({ x: r.left, y: r.top, w: r.width, h: r.height }));
    const prio = (side.player ? 10 : 0) + lv;
    // đang có màn diễn: chiêu thường (1, 2) chỉ bắn một luồng sáng gọn, không bày cả màn mới chồng lên
    if (clock() < stage.until && lv < 3) { mini(c, lv); sound(caster.el, lv); return; }
    sound(caster.el, lv);
    if (!side.player && clock() < stage.until && prio < stage.prio) return;   // quái không chen ngang chiêu lớn hơn: chỉ nghe tiếng
    if (FX.lite && !side.player && lv < 3) return;                       // máy yếu: bỏ màn diễn chiêu thường của quái
    if (fxLiteWanted() && (!side.player || lv < 3)) { mini(c, lv); return; }   // hiệu ứng gọn: chỉ đại chiêu của mình mới diễn cả màn
    const old = stage.id;
    FX.items = FX.items.filter(it => it.cast == null || it.cast !== old);
    castId++; stage = { id: castId, prio, until: 0 };
    list[lv - 1](c);
    if (lv === 3 && side.player) cutIn(heroArt(caster.id), SKILLS[kit][2].name, caster.name, c.P);
  }
  /** Bản rút gọn: luồng sáng từ người tung chiêu tới mục tiêu và vòng nổ nhỏ. */
  function mini(c, lv) {
    const [a, b] = [c.C, c.T];
    show(0.5, (g, p) => {
      const k = easeOut(p * 1.6), x = lerp(a[0], b[0], k), y = lerp(a[1], b[1], k) - Math.sin(k * Math.PI) * 50;
      add(g); glow(g, x, y, 26 + lv * 8, c.P[1], fade(p, 0.05, 0.3)); glow(g, x, y, 10, '#ffffff', fade(p, 0.05, 0.3));
      if (p > 0.6) glow(g, b[0], b[1], 70 * (p - 0.6) * 2.5, c.P[2], (1 - p) * 2.5);
    });
  }
  function sound(el, lv) {
    const f = { fire: [220, 'sawtooth', -140], ice: [1200, 'triangle', -700], thunder: [90, 'square', 500], poison: [300, 'sine', 180], wind: [500, 'sine', 600], dark: [140, 'sawtooth', -80], light: [660, 'triangle', 500], earth: [70, 'sawtooth', 60], wood: [400, 'sine', 300], metal: [1500, 'square', -900], chaos: [110, 'sine', 900], water: [520, 'sine', -200], astral: [880, 'triangle', 400], soul: [180, 'sine', -60] }[el];
    if (!f) return;
    for (let i = 0; i < lv; i++) later(i * 0.16, () => SFX.tone(f[0] * (1 + i * 0.25), 0.35, f[1], 0.05, f[2]));
  }

  /* Bộ công cụ cho các tệp hiệu ứng khác (vfx2.js) */
  const lib = { TAU, PAL, rand, lerp, clamp, easeOut, easeIn, fade, glow, show, later, add, over, path, dim, circle, bez, dragon, drake, DRAKE, bird, wing, comet, shock, meteors,
    flake, blizzard, crystals, tornado, leaf, petals, sword, swordArray, giantSword, cracks, slash, slashes, lotus, moon, pillar, aura, vortex, blackhole, dome,
    phantom, both, poly, tigerFace, turtle, demon, palm, hammer, eye, angel, poisonCloud, tide, storm, arrow, fan, solid, tuft, talon, INK, arc, grid };
  return { play, SHOWS, PAL, lib };
})();
