'use strict';
/* ===== HIỆU ỨNG CHIÊU ĐÁNH XUỐNG BÀN CỜ, RIÊNG CHO TỪNG HỆ =====
   Đạn bay (shot), vụ nổ (blast), quét hàng/cột (line), sét đường đi (path), hút ô (harvest), hóa ô đỏ (redden),
   và mảnh vỡ trên từng ô bị chiêu phá (shatter). Mạnh và rõ hơn hẳn ô nổ thường, nhưng ngắn (≤0,9s). */

const IMPACT = (() => {
  const L = VFX.lib, { TAU, rand, lerp, clamp, easeOut, easeIn, fade, glow, add, over, path } = L;
  const pal = el => VFX.PAL[el] || VFX.PAL.fire;
  /** vẽ fn(g, p, t) trong dur giây (không bị xóa khi chiêu khác chen vào) */
  const draw = (dur, fn, delay = 0) => (dur *= 0.55, delay *= 0.55, FX.add({ type: 'draw', dur: dur + delay, fn: (g, t) => { if (t >= delay) fn(g, clamp((t - delay) / dur), t - delay); } }));
  const lite = () => FX.lite;

  /* ----- những mảnh ghép nhỏ ----- */
  function spike(g, x, y, h, w, c1, c2, a) {
    if (h < 2) return;
    g.globalAlpha = a; path(g, [[x - w, y], [x - w * 0.2, y - h * 0.55], [x, y - h], [x + w * 0.25, y - h * 0.5], [x + w, y]]);
    g.fillStyle = c2; g.fill(); g.strokeStyle = '#0b0618'; g.lineWidth = 1.5; g.stroke();
    path(g, [[x - w * 0.55, y], [x - w * 0.15, y - h * 0.5], [x, y - h], [x, y]]); g.fillStyle = c1; g.fill();   // mặt sáng
  }
  function flame(g, x, y, h, w, P, a, t) {
    const sw = Math.sin(t * 20 + x) * w * 0.3;
    g.globalAlpha = a;
    for (const [k, c] of [[1, P[3]], [0.75, P[2]], [0.45, P[1]], [0.22, P[0]]]) {
      g.beginPath(); g.moveTo(x - w * k, y); g.quadraticCurveTo(x - w * k * 1.1, y - h * k * 0.5, x + sw * k, y - h * k);
      g.quadraticCurveTo(x + w * k * 1.1, y - h * k * 0.5, x + w * k, y); g.closePath(); g.fillStyle = c; g.fill();
    }
  }
  function bolt(g, x1, y1, x2, y2, P, a, jag = 18, w = 4) {
    const n = 7, pts = [[x1, y1]];
    for (let i = 1; i < n; i++) pts.push([lerp(x1, x2, i / n) + rand(-jag, jag), lerp(y1, y2, i / n) + rand(-jag, jag)]);
    pts.push([x2, y2]);
    g.globalAlpha = a; g.lineCap = 'round'; g.lineJoin = 'round';
    for (const [lw, c] of [[w * 3, P[2] + '66'], [w, P[1]], [w * 0.4, '#ffffff']]) { g.strokeStyle = c; g.lineWidth = lw; path(g, pts, false); g.stroke(); }
  }
  function blob(g, x, y, r, c, a, seed = 0, wob = 0.25) {
    g.globalAlpha = a; g.beginPath();
    for (let i = 0; i <= 30; i++) { const q = i / 30 * TAU, rr = r * (1 + Math.sin(q * 3 + seed) * wob * 0.6 + Math.sin(q * 5 + seed * 2) * wob * 0.4); g.lineTo(x + Math.cos(q) * rr, y + Math.sin(q) * rr); }
    g.closePath(); g.fillStyle = c; g.fill();
  }
  function blade(g, x, y, len, ang, P, a) {
    g.save(); g.translate(x, y); g.rotate(ang); g.globalAlpha = a;
    path(g, [[0, -len * 0.5], [len * 0.07, -len * 0.38], [len * 0.05, len * 0.2], [-len * 0.05, len * 0.2], [-len * 0.07, -len * 0.38]]);
    g.fillStyle = P[2]; g.fill(); g.strokeStyle = '#0b0618'; g.lineWidth = 1.2; g.stroke();
    path(g, [[0, -len * 0.5], [len * 0.035, -len * 0.38], [len * 0.025, len * 0.2], [-len * 0.01, len * 0.2], [-len * 0.02, -len * 0.38]]); g.fillStyle = '#ffffff'; g.fill();   // sống kiếm sáng
    g.fillStyle = P[1]; g.fillRect(-len * 0.16, len * 0.2, len * 0.32, len * 0.05); g.fillStyle = '#5a3414'; g.fillRect(-len * 0.03, len * 0.25, len * 0.06, len * 0.2);
    g.restore();
  }
  function star(g, x, y, r, c, a, rot = 0) {
    g.globalAlpha = a; g.beginPath();
    for (let i = 0; i < 8; i++) { const q = rot + i * Math.PI / 4, rr = i % 2 ? r * 0.3 : r; g.lineTo(x + Math.cos(q) * rr, y + Math.sin(q) * rr); }
    g.closePath(); g.fillStyle = c; g.fill();
  }

  /* ----- vụ nổ theo hệ: (g, x, y, R, P, p, t, s) với s là dữ liệu ngẫu nhiên đã gieo sẵn ----- */
  const seedOf = n => Array.from({ length: n }, () => ({ q: rand(0, TAU), d: rand(0.3, 1), r: rand(0.5, 1), k: Math.random() }));
  const BLAST = {
    fire(g, x, y, R, P, p, t, s) {
      add(g); glow(g, x, y, R * 2 * easeOut(p * 3), P[1], fade(p, 0.02, 0.5));
      glow(g, x, y, R * 0.9, '#ffffff', (1 - p) * (p < 0.2 ? 1 : 0.5));
      over(g); for (const o of s.slice(0, 7)) flame(g, x + Math.cos(o.q) * R * 0.55 * o.d, y + Math.sin(o.q) * R * 0.35 * o.d + R * 0.3, R * 1.3 * o.r * Math.sin(Math.min(1, p * 2.2) * Math.PI) , R * 0.28, P, 0.9 * (1 - p * 0.7), t + o.k * 9);
      add(g); for (const o of s) { const d = R * (0.3 + easeOut(p) * 1.4) * o.d; glow(g, x + Math.cos(o.q) * d, y + Math.sin(o.q) * d - p * R * 0.6, 7 * o.r + 3, o.k > 0.5 ? P[1] : P[0], 1 - p); }
      g.globalAlpha = (1 - p) * 0.8; g.strokeStyle = P[1]; g.lineWidth = 6 * (1 - p) + 1; g.beginPath(); g.arc(x, y, R * 1.6 * easeOut(p), 0, TAU); g.stroke();
    },
    ice(g, x, y, R, P, p, t, s) {
      add(g); glow(g, x, y, R * 1.8, P[1], fade(p, 0.02, 0.5) * 0.7);
      over(g); const up = easeOut(clamp(p * 3));
      for (const o of s.slice(0, 9)) { const ex = x + Math.cos(o.q) * R * 0.75 * o.d, ey = y + Math.sin(o.q) * R * 0.55 * o.d + R * 0.35; spike(g, ex, ey, R * 1.25 * o.r * up, R * 0.17, '#ffffff', P[2], 1 - easeIn(clamp((p - 0.65) / 0.35))); }
      add(g); for (const o of s) { const d = R * 1.6 * easeOut(p) * o.d; L.flake(g, x + Math.cos(o.q) * d, y + Math.sin(o.q) * d, 5 + o.r * 6, p * 4 + o.q, P[0], 1 - p); }
      g.globalAlpha = (1 - p); g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, R * 1.5 * easeOut(p), 0, TAU); g.stroke();
    },
    thunder(g, x, y, R, P, p, t, s) {
      add(g); if (p < 0.45 && (t * 30 | 0) % 2 === 0) { bolt(g, x + rand(-30, 30), y - R * 6, x, y, P, 1 - p * 1.5, 26, 5); }
      glow(g, x, y, R * 2.2, P[1], (1 - p) * 0.9); glow(g, x, y, R * 0.7, '#ffffff', (1 - p));
      for (const o of s.slice(0, lite() ? 4 : 8)) if (Math.random() < 0.6) { const d = R * (0.8 + o.d); bolt(g, x, y, x + Math.cos(o.q + t * 3) * d, y + Math.sin(o.q + t * 3) * d, P, (1 - p) * 0.9, 10, 2); }
      g.globalAlpha = 1 - p; g.strokeStyle = P[0]; g.lineWidth = 3; g.beginPath(); g.arc(x, y, R * 1.7 * easeOut(p), 0, TAU); g.stroke();
    },
    poison(g, x, y, R, P, p, t, s) {
      // vũng axit sủi bọt + bắn tung giọt độc + khói độc bốc lên
      const pud = easeOut(clamp(p * 4)), fadeA = 1 - easeIn(clamp((p - 0.6) / 0.4));
      over(g); blob(g, x, y + R * 0.2, R * 1.35 * pud, P[3], fadeA * 0.45, s[0].q, 0.3);
      blob(g, x, y + R * 0.2, R * 1.05 * pud, P[2], fadeA * 0.55, s[1].q, 0.3);
      add(g); blob(g, x - R * 0.3, y, R * 0.35 * pud, P[0], fadeA * 0.35, s[2].q, 0.2);   // ánh bóng trên mặt vũng
      add(g); glow(g, x, y, R * 1.9, P[1], fadeA * 0.55);
      for (const o of s.slice(0, 10)) { const bp = (p * 2.2 + o.k) % 1, bx = x + Math.cos(o.q) * R * 0.8 * o.d, by = y + R * 0.2 + Math.sin(o.q) * R * 0.4 * o.d - bp * R * 0.6;
        g.globalAlpha = fadeA * (1 - bp); g.strokeStyle = P[0]; g.lineWidth = 2; g.beginPath(); g.arc(bx, by, 3 + o.r * 6 * bp, 0, TAU); g.stroke(); }
      over(g); for (const o of s) { const k = easeOut(clamp(p * 1.8)), d = R * 2.1 * k * o.d, hx = x + Math.cos(o.q) * d, hy = y + Math.sin(o.q) * d * 0.8 - Math.sin(k * Math.PI) * R * 0.9 * o.r;
        if (k < 1) blob(g, hx, hy, 4 + o.r * 6, P[1], (1 - k) * 0.95, o.q, 0.2); }
      add(g); for (let i = 0; i < 4; i++) { const k = (p + i / 4) % 1; glow(g, x + Math.sin(i * 2 + t * 2) * R * 0.6, y - k * R * 1.8, R * (0.5 + k * 0.6), P[2], (1 - k) * fadeA * 0.6); }
      if (p < 0.5) { over(g); g.globalAlpha = 1 - p * 2; g.fillStyle = '#e8ffd8'; g.font = `900 ${R * 0.9}px serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('☠', x, y - R * 0.15 - p * R); g.textBaseline = 'alphabetic'; }
    },
    wind(g, x, y, R, P, p, t, s) {
      add(g); glow(g, x, y, R * 1.6, P[1], (1 - p) * 0.6);
      g.lineCap = 'round';
      for (let i = 0; i < 5; i++) { const rr = R * (0.4 + i * 0.28) * easeOut(clamp(p * 2.5)), q0 = t * (9 - i) + i; g.globalAlpha = (1 - p) * 0.9; g.strokeStyle = i % 2 ? P[0] : P[1]; g.lineWidth = 4 - i * 0.5; g.beginPath(); g.arc(x, y, rr, q0, q0 + 2.6); g.stroke(); }
      for (const o of s.slice(0, 10)) { const q = o.q + t * 8, d = R * (0.4 + p * 1.4) * o.d; L.leaf(g, x + Math.cos(q) * d, y + Math.sin(q) * d * 0.7, 7 + o.r * 5, q + 1.5, P[o.k > 0.5 ? 1 : 2], 1 - p); }
    },
    dark(g, x, y, R, P, p, t, s) {
      const imp = p < 0.4 ? 1 - p / 0.4 : 0, burst = p >= 0.4 ? (p - 0.4) / 0.6 : 0;
      over(g); g.globalAlpha = 0.95 * (1 - burst); g.fillStyle = '#05000c'; g.beginPath(); g.arc(x, y, R * (0.3 + imp * 0.7 + burst * 0.4), 0, TAU); g.fill();
      add(g); g.globalAlpha = (1 - burst); g.strokeStyle = P[1]; g.lineWidth = 3; g.beginPath(); g.arc(x, y, R * (0.3 + imp * 0.7 + burst * 0.4), 0, TAU); g.stroke();
      for (const o of s) { const d = R * (imp > 0 ? 0.3 + imp * 1.6 * o.d : 0.3 + easeOut(burst) * 1.9 * o.d); glow(g, x + Math.cos(o.q) * d, y + Math.sin(o.q) * d, 5 + o.r * 6, o.k > 0.5 ? P[1] : P[2], 1 - burst); }
      if (burst > 0) { for (const o of s.slice(0, 6)) { g.globalAlpha = (1 - burst) * 0.8; g.strokeStyle = P[2]; g.lineWidth = 4 * (1 - burst) + 1; g.beginPath(); g.moveTo(x, y);
        const d = R * 2 * easeOut(burst); g.quadraticCurveTo(x + Math.cos(o.q + 0.6) * d * 0.6, y + Math.sin(o.q + 0.6) * d * 0.6, x + Math.cos(o.q) * d, y + Math.sin(o.q) * d); g.stroke(); }
        glow(g, x, y, R * 2.2 * easeOut(burst), P[2], (1 - burst) * 0.8); }
    },
    light(g, x, y, R, P, p, t, s) {
      add(g); const a = fade(p, 0.03, 0.5);
      const col = g.createLinearGradient(x, y - R * 7, x, y); col.addColorStop(0, P[1] + '00'); col.addColorStop(1, P[0]);
      g.globalAlpha = a * 0.85; g.fillStyle = col; g.fillRect(x - R * 0.45 * (1 - p * 0.5), y - R * 7, R * 0.9 * (1 - p * 0.5), R * 7);
      glow(g, x, y, R * 2, P[1], a); star(g, x, y, R * 1.6 * easeOut(p * 2), '#ffffff', a, p * 2); star(g, x, y, R * 1.1, P[1], a * 0.8, -p * 3);
      for (const o of s) { const d = R * 1.6 * easeOut(p) * o.d; star(g, x + Math.cos(o.q) * d, y + Math.sin(o.q) * d - p * 20, 4 + o.r * 5, '#fff8d0', 1 - p, t * 4); }
    },
    earth(g, x, y, R, P, p, t, s) {
      over(g); const up = easeOut(clamp(p * 3.5)), down = 1 - easeIn(clamp((p - 0.7) / 0.3));
      g.strokeStyle = P[3]; g.lineWidth = 3; g.globalAlpha = down;
      for (const o of s.slice(0, 6)) { g.beginPath(); g.moveTo(x, y + R * 0.3); g.lineTo(x + Math.cos(o.q) * R * 1.6 * up * o.d, y + R * 0.3 + Math.sin(o.q) * R * 0.5 * up * o.d); g.stroke(); }
      for (const o of s.slice(0, 8)) spike(g, x + Math.cos(o.q) * R * 0.8 * o.d, y + R * 0.4 + Math.sin(o.q) * R * 0.3, R * 1.4 * o.r * up * down, R * 0.24, P[1], P[3], 1);
      for (const o of s) { const k = easeOut(clamp(p * 1.5)), d = R * 1.8 * k * o.d, rx = x + Math.cos(o.q) * d, ry = y + Math.sin(o.q) * d * 0.6 - Math.sin(k * Math.PI) * R * o.r;
        g.globalAlpha = 1 - k; g.fillStyle = o.k > 0.5 ? P[2] : P[3]; g.fillRect(rx - 4, ry - 4, 8 * o.r + 2, 7 * o.r + 2); }
      add(g); glow(g, x, y + R * 0.3, R * 2, P[2], (1 - p) * 0.5);
    },
    wood(g, x, y, R, P, p, t, s) {
      over(g); const grow = easeOut(clamp(p * 2.5)), a = 1 - easeIn(clamp((p - 0.65) / 0.35));
      g.lineCap = 'round';
      for (const o of s.slice(0, lite() ? 3 : 5)) {
        const len = R * 1.6 * o.r * grow, q = -Math.PI / 2 + (o.k - 0.5) * 2.2, bx = x + Math.cos(o.q) * R * 0.5 * o.d, by = y + R * 0.5;
        const ex = bx + Math.cos(q) * len, ey = by + Math.sin(q) * len, cx = bx + Math.cos(q + 0.8) * len * 0.5, cy = by + Math.sin(q + 0.8) * len * 0.5;
        for (const [w, c] of (lite() ? [[7, P[3]]] : [[8, P[3]], [2.5, P[1]]])) { g.globalAlpha = a; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(cx, cy, ex, ey); g.stroke(); }
        L.leaf(g, ex, ey, 9, q, P[1], a); L.leaf(g, cx, cy, 7, q + 1.2, P[2], a);
      }
      add(g); glow(g, x, y, R * 1.7, P[1], a * 0.5);
      for (const o of s) { const d = R * 1.8 * easeOut(p) * o.d; L.leaf(g, x + Math.cos(o.q) * d, y + Math.sin(o.q) * d - p * 25, 6, o.q + t * 5, P[o.k > 0.5 ? 1 : 0], 1 - p); }
    },
    metal(g, x, y, R, P, p, t, s) {
      over(g);
      for (const [i, o] of s.slice(0, lite() ? 4 : 7).entries()) { const k = clamp((p - i * 0.05) * 4), sx = x + Math.cos(o.q) * R * 0.6 * o.d, sy = y + Math.sin(o.q) * R * 0.4 * o.d;
        if (k > 0 && p < 0.85) blade(g, sx, lerp(sy - R * 4, sy - R * 0.3, easeIn(k)), R * 1.2, Math.PI, P, 1 - easeIn(clamp((p - 0.6) / 0.25))); }
      add(g); const hit = clamp((p - 0.22) * 3);
      if (hit > 0) { glow(g, x, y, R * 2 * easeOut(hit), P[1], (1 - hit)); star(g, x, y, R * 1.8 * easeOut(hit), '#ffffff', 1 - hit, 0.4);
        for (const o of s) { const d = R * 1.8 * easeOut(hit) * o.d; g.globalAlpha = 1 - hit; g.strokeStyle = P[o.k > 0.5 ? 0 : 1]; g.lineWidth = 2; g.beginPath(); g.moveTo(x + Math.cos(o.q) * d * 0.6, y + Math.sin(o.q) * d * 0.6); g.lineTo(x + Math.cos(o.q) * d, y + Math.sin(o.q) * d); g.stroke(); } }
    },
    chaos(g, x, y, R, P, p, t, s) {
      add(g); const a = fade(p, 0.03, 0.45), rot = t * 6;
      for (let i = 0; i < 6; i++) { g.globalAlpha = a * 0.85; g.strokeStyle = ['#ff5a7a', '#ffb02a', '#ffe94a', '#5fe8a0', '#5ab8ff', '#a46bff'][i]; g.lineWidth = 4; g.beginPath(); g.arc(x, y, R * (0.5 + i * 0.22) * easeOut(clamp(p * 2.5)), rot + i, rot + i + 2.2); g.stroke(); }
      over(g); g.globalAlpha = a; g.fillStyle = '#05000f'; g.beginPath(); g.arc(x, y, R * 0.45 * (1 - p), 0, TAU); g.fill();
      add(g); glow(g, x, y, R * 2.2, P[2], a * 0.7); glow(g, x, y, R * 0.6, '#ffffff', a);
      for (const o of s) { const d = R * 1.9 * easeOut(p) * o.d; glow(g, x + Math.cos(o.q + t) * d, y + Math.sin(o.q + t) * d, 5 + o.r * 5, ['#ff5a7a', '#ffe94a', '#5fe8a0', '#5ab8ff', '#a46bff'][o.k * 5 | 0], 1 - p); }
    },
  };
  BLAST.blood = BLAST.fire;

  /* ----- đạn bay theo hệ ----- */
  function projectile(g, x, y, vx, vy, R, el, P, t) {
    const q = Math.atan2(vy, vx);
    add(g); glow(g, x, y, R * 2.4, P[2], 0.9); glow(g, x, y, R, P[1], 1); glow(g, x, y, R * 0.45, '#ffffff', 1);
    for (let i = 1; i <= 5; i++) glow(g, x - Math.cos(q) * R * i * 0.9, y - Math.sin(q) * R * i * 0.9, R * (1.3 - i * 0.18), i % 2 ? P[1] : P[2], 0.6 - i * 0.1);
    over(g);
    if (el === 'poison') { blob(g, x, y, R * 0.9, P[2], 1, t * 6, 0.25); blob(g, x - R * 0.2, y - R * 0.2, R * 0.35, P[0], 0.9, t * 9, 0.2); }
    else if (el === 'ice') { g.save(); g.translate(x, y); g.rotate(q); path(g, [[R * 1.6, 0], [0, -R * 0.5], [-R, 0], [0, R * 0.5]]); g.fillStyle = '#ffffff'; g.fill(); g.strokeStyle = P[2]; g.lineWidth = 2; g.stroke(); g.restore(); }
    else if (el === 'metal') blade(g, x, y, R * 3, q - Math.PI / 2, P, 1);
    else if (el === 'earth') { g.save(); g.translate(x, y); g.rotate(t * 8); path(g, [[-R, -R * 0.6], [R * 0.2, -R], [R, -R * 0.2], [R * 0.7, R * 0.8], [-R * 0.6, R * 0.9]]); g.fillStyle = P[2]; g.fill(); g.strokeStyle = '#0b0618'; g.lineWidth = 2; g.stroke(); g.restore(); }
    else if (el === 'wood') L.leaf(g, x, y, R * 1.5, q, P[1], 1);
    else if (el === 'thunder') { add(g); for (let i = 0; i < 3; i++) bolt(g, x, y, x + rand(-R * 2, R * 2), y + rand(-R * 2, R * 2), P, 0.9, 4, 1.5); }
    else if (el === 'chaos') { add(g); g.globalAlpha = 1; g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, R * 0.9, t * 10, t * 10 + 4); g.stroke(); }
  }
  function shot(el, from, to, dur, size = 12, delay = 0, arc = 0.25) {
    const P = pal(el), dist = Math.hypot(to[0] - from[0], to[1] - from[1]);
    draw(dur, (g, p, t) => {
      const k = easeIn(p) * 0.5 + p * 0.5, lift = Math.sin(k * Math.PI) * dist * arc;
      const x = lerp(from[0], to[0], k), y = lerp(from[1], to[1], k) - lift;
      const k2 = Math.min(1, k + 0.03), x2 = lerp(from[0], to[0], k2), y2 = lerp(from[1], to[1], k2) - Math.sin(k2 * Math.PI) * dist * arc;
      projectile(g, x, y, x2 - x, y2 - y, size, el, P, t);
    }, delay);
  }

  /** Vụ nổ của chiêu tại (x, y), bán kính R. */
  function blast(el, x, y, R, delay = 0) {
    const f = BLAST[el] || BLAST.fire, P = pal(el), s = seedOf(lite() ? 8 : 14);
    draw(0.8, (g, p, t) => f(g, x, y, R, P, p, t, s), delay);
  }

  /* ----- quét đường thẳng theo hệ ----- */
  function line(el, a, b, w) {
    const P = pal(el), len = Math.hypot(b[0] - a[0], b[1] - a[1]), q = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const n = Math.max(4, Math.round(len / w)), s = seedOf(n);
    draw(0.75, (g, p, t) => {
      const head = easeOut(clamp(p * 2.2)), a1 = 1 - easeIn(clamp((p - 0.55) / 0.45));
      const hx = lerp(a[0], b[0], head), hy = lerp(a[1], b[1], head);
      g.save(); g.translate(a[0], a[1]); g.rotate(q);
      const L1 = len * head;
      add(g);
      // dải sáng chính theo hệ
      const band = g.createLinearGradient(0, -w * 0.6, 0, w * 0.6); band.addColorStop(0, P[2] + '00'); band.addColorStop(0.5, P[1]); band.addColorStop(1, P[2] + '00');
      g.globalAlpha = a1 * 0.85; g.fillStyle = band; g.fillRect(0, -w * 0.6, L1, w * 1.2);
      g.globalAlpha = a1; g.fillStyle = '#ffffff'; g.fillRect(0, -w * 0.07, L1, w * 0.14);
      g.restore();
      over(g);
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5) / n; if (u > head) break;
        const cx = lerp(a[0], b[0], u), cy = lerp(a[1], b[1], u), o = s[i], age = clamp((head - u) * 3), aa = a1 * (1 - age * 0.3);
        if (el === 'fire' || el === 'blood') flame(g, cx, cy + w * 0.4, w * 1.4 * o.r * (1 - age * 0.4), w * 0.32, P, aa, t + i);
        else if (el === 'ice' || el === 'earth') spike(g, cx, cy + w * 0.45, w * 1.3 * o.r * easeOut(clamp(age * 3 + 0.2)), w * 0.25, el === 'ice' ? '#ffffff' : P[1], el === 'ice' ? P[2] : P[3], aa);
        else if (el === 'wood') { L.leaf(g, cx, cy - w * 0.3, w * 0.35, o.q, P[1], aa); L.leaf(g, cx, cy + w * 0.3, w * 0.3, o.q + 2, P[2], aa); }
        else if (el === 'poison') blob(g, cx, cy, w * 0.42 * o.r, P[2], aa * 0.9, o.q + t * 4, 0.3);
        else if (el === 'metal') { if (i % 2 === 0) blade(g, cx, cy, w * 1.1, q + Math.PI / 2, P, aa); }
        else if (el === 'light' || el === 'chaos') { add(g); star(g, cx, cy, w * 0.45 * o.r, el === 'chaos' ? ['#ff5a7a', '#ffe94a', '#5fe8a0', '#5ab8ff', '#a46bff'][i % 5] : '#fff8d0', aa, t * 3); over(g); }
        else if (el === 'dark') { add(g); glow(g, cx, cy, w * 0.6, P[2], aa); over(g); g.globalAlpha = aa * 0.8; g.fillStyle = '#05000c'; g.beginPath(); g.arc(cx, cy, w * 0.22 * o.r, 0, TAU); g.fill(); }
        else if (el === 'wind') { add(g); g.globalAlpha = aa; g.strokeStyle = P[1]; g.lineWidth = 2.5; g.beginPath(); g.arc(cx, cy, w * 0.4, t * 10 + i, t * 10 + i + 3.5); g.stroke(); over(g); }
      }
      if (el === 'thunder' && p < 0.6) { add(g); bolt(g, a[0], a[1], hx, hy, P, a1, w * 0.3, 4); bolt(g, a[0], a[1], hx, hy, P, a1 * 0.6, w * 0.5, 2); }
      // đầu quét: chói sáng
      add(g); glow(g, hx, hy, w * 1.6, P[1], a1 * (head < 1 ? 1 : 0.4)); glow(g, hx, hy, w * 0.7, '#ffffff', a1 * (head < 1 ? 1 : 0.3));
    });
  }

  /** Sét đi theo đường các ô (chiêu "paths"). */
  function trail(el, pts, w) {
    const P = pal(el);
    draw(0.65, (g, p, t) => {
      const n = Math.max(2, Math.ceil(pts.length * easeOut(clamp(p * 2.5)))), a = 1 - easeIn(clamp((p - 0.5) / 0.5)), seg = pts.slice(0, n);
      add(g); g.lineCap = 'round'; g.lineJoin = 'round';
      for (const [lw, c] of [[w * 0.9, P[2] + '55'], [w * 0.35, P[1]], [w * 0.12, '#ffffff']]) { g.globalAlpha = a; g.strokeStyle = c; g.lineWidth = lw; path(g, seg, false); g.stroke(); }
      for (const [i, [x, y]] of seg.entries()) glow(g, x, y, w * (0.5 + 0.3 * Math.sin(t * 20 + i)), P[1], a * 0.8);
      const [hx, hy] = seg[seg.length - 1]; glow(g, hx, hy, w * 1.4, '#ffffff', a);
    });
  }

  /** Hút cả loại ô về người tung chiêu: ô lóe lên rồi bay thành dòng. */
  function harvest(el, pts, to, w) {
    const P = pal(el), list = pts.map(p => ({ p, d: rand(0, 0.25), c: rand(-1, 1) }));
    draw(0.85, (g, p, t) => {
      add(g);
      for (const o of list) {
        const k = clamp((p - 0.15 - o.d) / 0.55);
        if (k <= 0) { star(g, o.p[0], o.p[1], w * 0.6 * (0.6 + Math.sin(t * 30) * 0.3), P[1], 0.9, t * 6); glow(g, o.p[0], o.p[1], w * 0.8, P[2], 0.8); continue; }
        if (k >= 1) continue;
        const e = easeIn(k), x = lerp(o.p[0], to[0], e) + Math.sin(k * Math.PI) * 60 * o.c, y = lerp(o.p[1], to[1], e) - Math.sin(k * Math.PI) * 40;
        glow(g, x, y, w * 0.55, P[1], 1 - k * 0.3); glow(g, x, y, w * 0.25, '#ffffff', 1);
      }
      if (p > 0.6) glow(g, to[0], to[1], 90 * (p - 0.6) * 2.5, P[1], (1 - p) * 2.5);
    });
  }

  /** Ô thường hóa ô đỏ: tia lửa từ trên giáng xuống + vòng ấn. */
  function redden(pts, w) {
    const P = ['#fff0e0', '#ff7a5a', '#ff2a3a', '#5a0010'];
    for (const [i, [x, y]] of pts.entries()) draw(0.6, (g, p, t) => {
      add(g); const k = easeOut(clamp(p * 3));
      g.globalAlpha = 1 - p; g.strokeStyle = P[1]; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y - w * 3 * (1 - k)); g.lineTo(x, y); g.stroke();
      glow(g, x, y, w * 1.3 * k, P[2], 1 - p); star(g, x, y, w * 0.9 * k, '#ffffff', 1 - p, p * 3);
      g.globalAlpha = 1 - p; g.strokeStyle = P[1]; g.lineWidth = 2; g.beginPath(); g.arc(x, y, w * 0.8 * easeOut(p), 0, TAU); g.stroke();
    }, i * 0.04);
  }

  /** Mảnh vỡ trên mọi ô bị chiêu phá: lóe màu hệ + vụn bắn ra (vẽ chung một lớp cho nhẹ). */
  function shatter(el, pts, w) {
    if (!pts.length) return;
    const P = pal(el), cap = lite() ? 30 : 70, list = pts.length > cap ? pts.filter((_, i) => i % Math.ceil(pts.length / cap) === 0) : pts;
    const bits = list.map(([x, y]) => ({ x, y, q: rand(0, TAU), q2: rand(0, TAU), v: rand(0.6, 1.2) }));
    draw(0.55, (g, p) => {
      add(g); const k = easeOut(p);
      for (const o of bits) {
        glow(g, o.x, o.y, w * 0.75 * (1 - p * 0.5), P[1], (1 - p) * 0.9);
        for (const q of [o.q, o.q2]) { const d = w * 0.9 * k * o.v; g.globalAlpha = 1 - p; g.fillStyle = P[0]; g.fillRect(o.x + Math.cos(q) * d - 2, o.y + Math.sin(q) * d - 2 + p * p * 30, 4, 4); }
      }
    });
  }

  return { shot, blast, line, trail, harvest, redden, shatter, BLAST };
})();
