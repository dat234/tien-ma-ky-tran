'use strict';
/* ===== BỘ MÁY BẢN ĐỒ =====
   Vẽ theo ô 256px kiểu bản đồ số: mỗi mức phóng có ô riêng, phóng to tới đâu vẽ chi tiết tới đó
   (rừng, núi, ruộng, làng mạc, đường sá). Trên các ô là lớp nhãn, mốc địa danh, sương mù, thời tiết, ngày đêm. */
const MTILE = 256;
const MAPC = {
  R: 0, cam: { u: 0.5, v: 0.5, z: 3 }, W: 300, H: 300, dpr: 1, tdpr: 1, cv: null, g: null,
  tiles: new Map(), queue: [], raf: 0, dirty: true, hooks: {}, anim: null, roads: [[], [], []], alive: false,
  bounds: null, parts: [], fogCv: null, lastT: 0, follow: null,
};
const mkCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const wpx = z => MTILE * 2 ** z;

/* ---------- hình vẽ nhỏ (cây, núi, nhà...) vẽ sẵn một lần ---------- */
const SPR_CACHE = new Map();
const ROOF = { vn: '#b8442c', hv: '#a83a2a', w: '#566890', in: '#c8803a', my: '#b86a30', tien: '#2fa088', than: '#e0a830' };
const MOUNT_COL = [['#b49a74', '#7a6248', '#5a4632'], ['#a8dcc4', '#5c9c88', '#3c6c60'], ['#e0c890', '#9a7a50', '#6a5030']];
const SPR = {
  tree: (g, s) => { g.fillStyle = '#6a4a2a'; g.fillRect(-s * 0.06, -s * 0.3, s * 0.12, s * 0.3); circ(g, 0, -s * 0.55, s * 0.36, '#4f9e44', '#24502a', s); circ(g, -s * 0.1, -s * 0.66, s * 0.12, 'rgba(255,255,220,.35)'); },
  jtree: (g, s) => { circ(g, -s * 0.18, -s * 0.45, s * 0.3, '#2f7a36', '#163a1c', s); circ(g, s * 0.18, -s * 0.5, s * 0.32, '#3a8a3e', '#163a1c', s); circ(g, 0, -s * 0.72, s * 0.28, '#46984a', '#163a1c', s); },
  pine: (g, s, v) => { g.fillStyle = '#5a3e22'; g.fillRect(-s * 0.05, -s * 0.18, s * 0.1, s * 0.18); for (let k = 0; k < 3; k++) tri(g, 0, -s * (1 - k * 0.24), s * (0.2 + k * 0.08), s * 0.42, v ? '#e8f2f8' : '#2f6a42', v ? '#7a90a0' : '#173a22', s); if (v) for (let k = 0; k < 3; k++) tri(g, 0, -s * (1 - k * 0.24), s * (0.12 + k * 0.05), s * 0.14, '#fff'); },
  snowpine: (g, s) => SPR.pine(g, s, 1),
  palm: (g, s) => { g.strokeStyle = '#7a5a30'; g.lineWidth = s * 0.09; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(s * 0.15, -s * 0.4, s * 0.05, -s * 0.8); g.stroke(); g.strokeStyle = '#2f8a3a'; g.lineWidth = s * 0.11; g.lineCap = 'round'; for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k - 2) * 0.62; g.beginPath(); g.moveTo(s * 0.05, -s * 0.8); g.quadraticCurveTo(s * 0.05 + Math.cos(a) * s * 0.3, -s * 0.8 + Math.sin(a) * s * 0.3 - s * 0.05, s * 0.05 + Math.cos(a) * s * 0.42, -s * 0.8 + Math.sin(a) * s * 0.2 + s * 0.12); g.stroke(); } },
  bamboo: (g, s) => { for (let k = 0; k < 4; k++) { const x = (k - 1.5) * s * 0.16, h = s * (0.75 + (k % 2) * 0.2); g.strokeStyle = k % 2 ? '#5aa83a' : '#3f8a2a'; g.lineWidth = s * 0.07; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + s * 0.03, -h); g.stroke(); g.fillStyle = '#6cc04a'; g.beginPath(); g.ellipse(x + s * 0.1, -h + s * 0.08, s * 0.12, s * 0.04, -0.5, 0, 7); g.fill(); } },
  bush: (g, s) => { circ(g, 0, -s * 0.25, s * 0.25, '#8a9a4a', '#4a5428', s); },
  grass: (g, s) => { g.strokeStyle = '#7a8a3a'; g.lineWidth = s * 0.08; g.lineCap = 'round'; for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(k * s * 0.12, 0); g.lineTo(k * s * 0.22, -s * 0.4); g.stroke(); } },
  acacia: (g, s) => { g.strokeStyle = '#5a3e22'; g.lineWidth = s * 0.07; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -s * 0.5); g.stroke(); g.fillStyle = '#6a8a30'; g.strokeStyle = '#34461a'; g.lineWidth = s * 0.05; g.beginPath(); g.ellipse(0, -s * 0.58, s * 0.42, s * 0.12, 0, 0, 7); g.fill(); g.stroke(); },
  cactus: (g, s) => { g.strokeStyle = '#3f7a3a'; g.lineCap = 'round'; g.lineWidth = s * 0.16; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -s * 0.7); g.moveTo(-s * 0.2, -s * 0.3); g.lineTo(-s * 0.2, -s * 0.5); g.moveTo(s * 0.2, -s * 0.38); g.lineTo(s * 0.2, -s * 0.58); g.stroke(); },
  dune: (g, s) => { g.strokeStyle = '#c8a060'; g.lineWidth = s * 0.08; g.beginPath(); g.moveTo(-s * 0.45, 0); g.quadraticCurveTo(-s * 0.05, -s * 0.35, s * 0.45, 0); g.stroke(); g.strokeStyle = 'rgba(255,250,220,.7)'; g.lineWidth = s * 0.05; g.beginPath(); g.moveTo(-s * 0.3, -s * 0.05); g.quadraticCurveTo(-s * 0.05, -s * 0.28, s * 0.15, -s * 0.12); g.stroke(); },
  deadtree: (g, s) => { g.strokeStyle = '#3a2a24'; g.lineWidth = s * 0.07; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -s * 0.6); g.moveTo(0, -s * 0.35); g.lineTo(-s * 0.22, -s * 0.55); g.moveTo(0, -s * 0.45); g.lineTo(s * 0.2, -s * 0.7); g.stroke(); },
  peach: (g, s) => { g.fillStyle = '#7a5038'; g.fillRect(-s * 0.06, -s * 0.3, s * 0.12, s * 0.3); circ(g, 0, -s * 0.55, s * 0.36, '#ffb4cc', '#b0567a', s); for (let k = 0; k < 4; k++) circ(g, Math.cos(k * 1.7) * s * 0.2, -s * 0.55 + Math.sin(k * 1.7) * s * 0.18, s * 0.05, '#fff0f6'); },
  flower: (g, s) => { ['#ff8ab0', '#ffe070', '#ffffff', '#b8a0ff'].forEach((c, k) => circ(g, (k - 1.5) * s * 0.14, -s * 0.1 - (k % 2) * s * 0.1, s * 0.07, c)); },
  crystal: (g, s) => { [[-0.12, 0.6, '#b8a0ff'], [0.1, 0.8, '#90e0ff'], [0.26, 0.45, '#ffd0ff']].forEach(([x, h, c]) => { g.fillStyle = c; g.strokeStyle = '#4a3a8a'; g.lineWidth = s * 0.04; g.beginPath(); g.moveTo(s * x, -s * h); g.lineTo(s * (x + 0.08), -s * h * 0.7); g.lineTo(s * (x + 0.06), 0); g.lineTo(s * (x - 0.06), 0); g.lineTo(s * (x - 0.08), -s * h * 0.7); g.closePath(); g.fill(); g.stroke(); }); },
  cloud: (g, s) => { g.fillStyle = 'rgba(150,170,220,.35)'; g.beginPath(); g.ellipse(0, -s * 0.08, s * 0.5, s * 0.12, 0, 0, 7); g.fill(); [[-0.25, 0.22, 0.2], [0.05, 0.32, 0.26], [0.3, 0.2, 0.18]].forEach(([x, y, r]) => circ(g, s * x, -s * y, s * r, '#ffffff')); },
  bones: (g, s) => { g.strokeStyle = '#eee4d0'; g.lineWidth = s * 0.08; g.lineCap = 'round'; g.beginPath(); g.moveTo(-s * 0.25, -s * 0.05); g.lineTo(s * 0.2, -s * 0.2); g.moveTo(-s * 0.2, -s * 0.25); g.lineTo(s * 0.25, 0); g.stroke(); circ(g, s * 0.05, -s * 0.35, s * 0.1, '#eee4d0'); },
  lava: (g, s) => { g.strokeStyle = '#ff7a20'; g.shadowColor = '#ff4000'; g.shadowBlur = s * 0.3; g.lineWidth = s * 0.08; g.beginPath(); g.moveTo(-s * 0.4, -s * 0.05); g.lineTo(-s * 0.1, -s * 0.15); g.lineTo(s * 0.05, 0); g.lineTo(s * 0.4, -s * 0.12); g.stroke(); g.shadowBlur = 0; },
  rock: (g, s) => { g.fillStyle = '#8a8478'; g.strokeStyle = '#4a463e'; g.lineWidth = s * 0.05; g.beginPath(); g.moveTo(-s * 0.3, 0); g.lineTo(-s * 0.2, -s * 0.25); g.lineTo(s * 0.05, -s * 0.32); g.lineTo(s * 0.3, 0); g.closePath(); g.fill(); g.stroke(); },
  snowrock: (g, s) => { g.fillStyle = '#e6eef4'; g.strokeStyle = '#8aa0b0'; g.lineWidth = s * 0.05; g.beginPath(); g.moveTo(-s * 0.3, 0); g.lineTo(-s * 0.15, -s * 0.22); g.lineTo(s * 0.1, -s * 0.28); g.lineTo(s * 0.3, 0); g.closePath(); g.fill(); g.stroke(); },
  rice: (g, s) => { g.fillStyle = '#c8e070'; g.strokeStyle = '#6a8a30'; g.lineWidth = s * 0.04; for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { g.fillStyle = (a + b) % 2 ? '#bcd86a' : '#9cc85a'; g.fillRect(-s * 0.42 + a * s * 0.42, -s * 0.34 + b * s * 0.17, s * 0.4, s * 0.16); g.strokeRect(-s * 0.42 + a * s * 0.42, -s * 0.34 + b * s * 0.17, s * 0.4, s * 0.16); } },
  karst: (g, s) => { [[-0.2, 0.85, 0.2], [0.14, 1, 0.22], [0.36, 0.6, 0.15]].forEach(([x, h, w]) => { const X = s * x, H = s * h, Wd = s * w; g.fillStyle = '#7a9a72'; g.strokeStyle = '#34482e'; g.lineWidth = s * 0.05; g.beginPath(); g.moveTo(X - Wd, 0); g.bezierCurveTo(X - Wd * 1.1, -H * 0.6, X - Wd * 0.7, -H, X, -H); g.bezierCurveTo(X + Wd * 0.7, -H, X + Wd * 1.1, -H * 0.6, X + Wd, 0); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#4f9a48'; g.beginPath(); g.ellipse(X, -H + s * 0.06, Wd * 0.75, s * 0.08, 0, 0, 7); g.fill(); }); },
  mount: (g, s, v) => {
    const [L, D, O] = MOUNT_COL[v & 3], snow = v & 4;
    g.lineJoin = 'round'; g.lineWidth = s * 0.045; g.strokeStyle = O;
    g.fillStyle = L; g.beginPath(); g.moveTo(-s * 0.5, 0); g.lineTo(-s * 0.04, -s * 0.78); g.lineTo(s * 0.06, 0); g.closePath(); g.fill();
    g.fillStyle = D; g.beginPath(); g.moveTo(s * 0.06, 0); g.lineTo(-s * 0.04, -s * 0.78); g.lineTo(s * 0.5, 0); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(-s * 0.5, 0); g.lineTo(-s * 0.04, -s * 0.78); g.lineTo(s * 0.5, 0); g.stroke();
    if (snow) { g.fillStyle = '#fbfdff'; g.beginPath(); g.moveTo(-s * 0.2, -s * 0.5); g.lineTo(-s * 0.04, -s * 0.78); g.lineTo(s * 0.17, -s * 0.48); g.lineTo(s * 0.06, -s * 0.52); g.lineTo(-s * 0.04, -s * 0.44); g.lineTo(-s * 0.1, -s * 0.52); g.closePath(); g.fill(); g.stroke(); }
  },
  hill: (g, s, v) => { const [L, D, O] = MOUNT_COL[v & 3]; g.fillStyle = L; g.strokeStyle = O; g.lineWidth = s * 0.05; g.beginPath(); g.moveTo(-s * 0.5, 0); g.quadraticCurveTo(0, -s * 0.6, s * 0.5, 0); g.closePath(); g.fill(); g.stroke(); g.fillStyle = D; g.globalAlpha = 0.5; g.beginPath(); g.moveTo(s * 0.05, -s * 0.3); g.quadraticCurveTo(s * 0.3, -s * 0.2, s * 0.5, 0); g.lineTo(s * 0.1, 0); g.closePath(); g.fill(); g.globalAlpha = 1; },
  volcano: (g, s) => { g.fillStyle = '#5a3a2a'; g.strokeStyle = '#2a1410'; g.lineWidth = s * 0.05; g.beginPath(); g.moveTo(-s * 0.5, 0); g.lineTo(-s * 0.12, -s * 0.7); g.lineTo(s * 0.12, -s * 0.7); g.lineTo(s * 0.5, 0); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ff8a20'; g.shadowColor = '#ff4000'; g.shadowBlur = s * 0.4; g.beginPath(); g.ellipse(0, -s * 0.7, s * 0.13, s * 0.05, 0, 0, 7); g.fill(); g.shadowBlur = 0; g.strokeStyle = '#ff6a10'; g.lineWidth = s * 0.06; g.beginPath(); g.moveTo(-s * 0.04, -s * 0.66); g.quadraticCurveTo(-s * 0.15, -s * 0.35, -s * 0.08, -s * 0.05); g.stroke(); },
  house: (g, s, v) => { const roofs = Object.values(ROOF), roof = roofs[v % roofs.length], n = v >= 100 ? 3 : 2; for (let k = 0; k < n; k++) { const x = (k - (n - 1) / 2) * s * 0.34, y = -(k % 2) * s * 0.12, w = s * 0.28; g.fillStyle = '#f4e8c8'; g.strokeStyle = '#4a3420'; g.lineWidth = s * 0.04; g.fillRect(x - w / 2, y - w * 0.7, w, w * 0.7); g.strokeRect(x - w / 2, y - w * 0.7, w, w * 0.7); g.fillStyle = roof; g.beginPath(); g.moveTo(x - w * 0.68, y - w * 0.66); g.lineTo(x, y - w * 1.25); g.lineTo(x + w * 0.68, y - w * 0.66); g.closePath(); g.fill(); g.stroke(); } },
  town: (g, s, v) => { const roofs = Object.values(ROOF), roof = roofs[v % roofs.length]; g.fillStyle = '#d8c8a0'; g.strokeStyle = '#4a3420'; g.lineWidth = s * 0.045; g.fillRect(-s * 0.45, -s * 0.32, s * 0.9, s * 0.32); g.strokeRect(-s * 0.45, -s * 0.32, s * 0.9, s * 0.32); for (let k = -2; k <= 2; k++) g.fillRect(k * s * 0.18 - s * 0.04, -s * 0.38, s * 0.08, s * 0.06); [[-0.22, 0.5], [0.04, 0.62], [0.26, 0.48]].forEach(([x, h]) => { const X = s * x, w = s * 0.2; g.fillStyle = '#f4e8c8'; g.fillRect(X - w / 2, -s * h, w, s * h - s * 0.3); g.strokeRect(X - w / 2, -s * h, w, s * h - s * 0.3); g.fillStyle = roof; g.beginPath(); g.moveTo(X - w * 0.75, -s * h); g.lineTo(X, -s * h - w * 0.8); g.lineTo(X + w * 0.75, -s * h); g.closePath(); g.fill(); g.stroke(); }); g.fillStyle = '#5a3a20'; g.fillRect(-s * 0.06, -s * 0.18, s * 0.12, s * 0.18); },
  wave: (g, s, v) => { g.strokeStyle = v ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.5)'; g.lineWidth = s * 0.08; g.lineCap = 'round'; g.beginPath(); g.moveTo(-s * 0.4, 0); g.quadraticCurveTo(-s * 0.2, -s * 0.2, 0, 0); g.quadraticCurveTo(s * 0.2, -s * 0.2, s * 0.4, 0); g.stroke(); },
  star: (g, s, v) => { const c = ['#ffffff', '#ffe9a8', '#c8b0ff', '#a8e0ff'][v & 3]; g.fillStyle = c; g.shadowColor = c; g.shadowBlur = s * 0.6; g.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, r = k % 2 ? s * 0.1 : s * 0.4; g.lineTo(Math.cos(a) * r, -s * 0.4 + Math.sin(a) * r); } g.closePath(); g.fill(); g.shadowBlur = 0; },
};
function circ(g, x, y, r, fill, stroke, s) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = fill; g.fill(); if (stroke) { g.strokeStyle = stroke; g.lineWidth = s * 0.05; g.stroke(); } }
function tri(g, x, y, hw, h, fill, stroke, s) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + hw, y + h); g.lineTo(x - hw, y + h); g.closePath(); g.fillStyle = fill; g.fill(); if (stroke) { g.strokeStyle = stroke; g.lineWidth = s * 0.04; g.stroke(); } }
/** Lấy (hoặc vẽ mới) một hình nhỏ; điểm neo ở chân hình. */
function sprite(name, size, v = 0) {
  const s = Math.max(4, Math.round(size)), key = `${name}|${s}|${v}|${MAPC.tdpr}`;
  let c = SPR_CACHE.get(key);
  if (!c) {
    const d = MAPC.tdpr, W = Math.ceil(s * 1.3 * d), H = Math.ceil(s * 1.25 * d);
    c = mkCanvas(W, H);
    const g = c.getContext('2d');
    g.setTransform(d, 0, 0, d, W / 2, H - s * 0.1 * d);
    SPR[name](g, s, v);
    c.ax = W / 2 / d; c.ay = (H - s * 0.1 * d) / d; c.w = W / d; c.h = H / d;
    if (SPR_CACHE.size > 900) SPR_CACHE.clear();
    SPR_CACHE.set(key, c);
  }
  return c;
}

/* ---------- vẽ một ô ---------- */
const GR = 128, GM = 20, CG = 4, CN = GR / CG + 1;   // ảnh nền 128px, lề 20px để đặt hình ở mép ô, lưới thô 4px
function tilePolys(list, z, u0, v0, u1, v1, m) { return list.filter(P => boxHit((z >= 5 ? P.hi : P.lo).box, u0, v0, u1, v1, m)).map(P => (z >= 5 ? P.hi : P.lo)); }
/** Vẽ đa giác; bỏ các đỉnh nằm hẳn ngoài ô (cùng một phía với đỉnh trước và sau) để không phải vẽ cả bờ biển lục địa cho một ô nhỏ. */
const CLIPB = [-60, MTILE + 60];
function pathPoly(g, P, px, py, box = null) {
  const xs = P.xs, ys = P.ys, n = xs.length;
  if (!box) { g.moveTo(px(xs[0]), py(ys[0])); for (let i = 1; i < n; i++) g.lineTo(px(xs[i]), py(ys[i])); g.closePath(); return; }
  const [lo, hi] = box, X = new Float32Array(n), Y = new Float32Array(n), C = new Uint8Array(n);
  for (let i = 0; i < n; i++) { const x = px(xs[i]), y = py(ys[i]); X[i] = x; Y[i] = y; C[i] = (x < lo ? 1 : x > hi ? 2 : 0) | (y < lo ? 4 : y > hi ? 8 : 0); }
  g.moveTo(X[0], Y[0]);
  let last = C[0];
  for (let i = 1; i < n; i++) {
    if (i < n - 1 && (last & C[i] & C[i + 1])) continue;
    g.lineTo(X[i], Y[i]); last = C[i];
  }
  g.closePath();
}
const GRAIN = (() => { const a = new Float32Array(128 * 128); for (let i = 0; i < a.length; i++) a[i] = (hashI(i, 17, 3) - 0.5) * 10; return a; })();
function renderTile(R, z, tx, ty) {
  const n = 2 ** z, wp = MTILE * n, u0 = tx / n, v0 = ty / n, u1 = (tx + 1) / n, v1 = (ty + 1) / n, T = REALM_SPEC[R];
  const td = MAPC.tdpr, SZ = Math.round(MTILE * td), cv = mkCanvas(SZ, SZ), g = cv.getContext('2d');
  const px = u => (u - u0) * wp, py = v => (v - v0) * wp, mU = 44 / wp;
  const smp = makeSampler(R, u0 - mU, v0 - mU, u1 + mU, v1 + mU, wp);
  const [deep, shallow] = T.sea;
  g.scale(td, td);
  // ---- biển nền
  g.fillStyle = `rgb(${deep})`; g.fillRect(0, 0, MTILE, MTILE);
  let mask = null, MW = GR + GM * 2, landP = null;
  if (R === 0) {
    landP = tilePolys(PHAM.land, z, u0, v0, u1, v1, mU);
    const waterP = tilePolys(PHAM.water, z, u0, v0, u1, v1, mU), lakes = PHAM.lakes.filter(k => boxHit([k.u - k.ru, k.v - k.rv, k.u + k.ru, k.v + k.rv], u0, v0, u1, v1, mU));
    // biển nông quanh bờ
    g.save(); g.lineJoin = 'round';
    [[34, 0.22], [18, 0.3], [8, 0.5]].forEach(([w, a]) => {
      g.strokeStyle = `rgba(${shallow},${a})`; g.lineWidth = Math.min(w, 2 + w * (z / 9));
      g.beginPath(); landP.forEach(P => pathPoly(g, P, px, py, CLIPB)); waterP.forEach(P => pathPoly(g, P, px, py, CLIPB)); g.stroke();
    });
    g.restore();
    // mặt nạ đất liền (có lề)
    const mc = mkCanvas(MW, MW), mg = mc.getContext('2d', { willReadFrequently: true }), hx = u => (u - u0) * wp / 2 + GM, hy = v => (v - v0) * wp / 2 + GM;
    mg.fillStyle = '#000'; mg.fillRect(0, 0, MW, MW); mg.fillStyle = '#fff';
    mg.beginPath(); landP.forEach(P => pathPoly(mg, P, hx, hy, [-8, MW + 8])); mg.fill();
    mg.fillStyle = '#000'; mg.beginPath(); waterP.forEach(P => pathPoly(mg, P, hx, hy, [-8, MW + 8])); mg.fill();
    lakes.forEach(k => { mg.beginPath(); mg.ellipse(hx(k.u), hy(k.v), Math.max(0.6, k.ru * wp / 2), Math.max(0.6, k.rv * wp / 2), 0, 0, 7); mg.fill(); });
    const d = mg.getImageData(0, 0, MW, MW).data;
    mask = new Uint8Array(MW * MW);
    for (let i = 0; i < mask.length; i++) mask[i] = d[i * 4];
    // hồ: viền nước nông
    g.strokeStyle = `rgba(${shallow},.8)`; g.lineWidth = 3;
    lakes.forEach(k => { g.beginPath(); g.ellipse(px(k.u), py(k.v), Math.max(0.8, k.ru * wp), Math.max(0.8, k.rv * wp), 0, 0, 7); g.stroke(); });
  }
  // ---- lưới thô: màu đất, độ cao
  const CR = new Float32Array(CN * CN), CGr = new Float32Array(CN * CN), CB = new Float32Array(CN * CN), CH = new Float32Array(CN * CN), CT = new Int16Array(CN * CN), CGap = new Float32Array(CN * CN), NB1 = new Float32Array(CN * CN), NB2 = new Float32Array(CN * CN);
  const P = PROC[R], rock = [[150, 128, 98], [128, 172, 150], [184, 160, 118]][R];
  for (let l = 0; l < CN; l++) for (let k = 0; k < CN; k++) {
    const u = u0 + (k * CG / GR) * (u1 - u0), v = v0 + (l * CG / GR) * (v1 - v0), s = smp.at(u, v), i = l * CN + k;
    let [r, gg, b] = BIOMES[BIOME_KEYS[s.b]].rgb;
    const f = 0.9 + s.f * 0.16; r *= f; gg *= f; b *= f;
    if (s.e > 0.05) {
      const t = Math.min(0.7, s.e * 0.85); r += (rock[0] - r) * t; gg += (rock[1] - gg) * t; b += (rock[2] - b) * t;
      const lat = R === 0 ? Math.abs(latOf(v)) : 50;
      if (s.e > 0.62 && (lat > 24 || s.e > 0.9)) { const w = Math.min(1, (s.e - 0.62) * 2.4); r += (250 - r) * w; gg += (252 - gg) * w; b += (255 - b) * w; }
    }
    CR[i] = r; CGr[i] = gg; CB[i] = b; CH[i] = s.h;
    if (R) { // nước Tiên/Thần: tô theo độ sâu, Thần Giới có tinh vân
      CT[i] = -1;
      if (R === 2) { NB1[i] = vnoise(u * 40, v * 40, 77); NB2[i] = vnoise(u * 23, v * 23, 78); }
      if (P.countries.length) { let bi = 0, bd = 1e9, b2 = 1e9; P.countries.forEach((c, ci) => { const dd = (c.u - u) ** 2 + (c.v - v) ** 2; if (dd < bd) { b2 = bd; bd = dd; bi = ci; } else if (dd < b2) b2 = dd; }); CT[i] = bi; CGap[i] = (Math.sqrt(b2) - Math.sqrt(bd)) * wp / 2; }
    }
  }
  // ---- ảnh nền từng điểm ảnh
  const gc = mkCanvas(GR, GR), gctx = gc.getContext('2d'), img = gctx.createImageData(GR, GR), D = img.data;
  const polA = R ? 0.17 * clamp01((7 + T.off - z) / 2.5) : 0, polB = R && z <= 10 + T.off;
  const seeds = R ? P.countries : null, gOff = (hashI(tx, ty, z) * 128) | 0, gOff2 = (hashI(ty, tx, z + 7) * 128) | 0;
  for (let j = 0; j < GR; j++) {
    const gy = (j + 0.5) / CG, l = Math.min(CN - 2, Math.floor(gy)), fy = gy - l;
    for (let i = 0; i < GR; i++) {
      const gx = (i + 0.5) / CG, k = Math.min(CN - 2, Math.floor(gx)), fx = gx - k;
      const a = l * CN + k, b = a + 1, c = a + CN, d = c + 1;
      const w00 = (1 - fx) * (1 - fy), w10 = fx * (1 - fy), w01 = (1 - fx) * fy, w11 = fx * fy;
      let r = CR[a] * w00 + CR[b] * w10 + CR[c] * w01 + CR[d] * w11;
      let gg = CGr[a] * w00 + CGr[b] * w10 + CGr[c] * w01 + CGr[d] * w11;
      let bb = CB[a] * w00 + CB[b] * w10 + CB[c] * w01 + CB[d] * w11;
      const grain = GRAIN[((j + gOff) & 127) * 128 + ((i + gOff2) & 127)];
      const o = (j * GR + i) * 4;
      let cov;
      if (R === 0) {
        cov = mask[(j + GM) * MW + i + GM] / 255;
        if (cov <= 0) { D[o + 3] = 0; continue; }
        if (cov < 1) { const t = 1 - cov; r += (T.shore[0] - r) * t; gg += (T.shore[1] - gg) * t; bb += (T.shore[2] - bb) * t; }
      } else {
        const h = CH[a] * w00 + CH[b] * w10 + CH[c] * w01 + CH[d] * w11;
        const gxh = ((CH[b] - CH[a]) * (1 - fy) + (CH[d] - CH[c]) * fy) / CG, gyh = ((CH[c] - CH[a]) * (1 - fx) + (CH[d] - CH[b]) * fx) / CG;
        const dist = h / (Math.sqrt(gxh * gxh + gyh * gyh) + 1e-9);   // khoảng cách tới bờ, tính bằng điểm ảnh
        if (dist < -0.5) {   // nước (biển mây / hư không)
          const t = clamp01(-h / 0.4);
          r = shallow[0] + (deep[0] - shallow[0]) * t; gg = shallow[1] + (deep[1] - shallow[1]) * t; bb = shallow[2] + (deep[2] - shallow[2]) * t;
          if (R === 2) { const nb = NB1[a] * w00 + NB1[b] * w10 + NB1[c] * w01 + NB1[d] * w11; r += nb * 60 * (1 - t * 0.5); bb += nb * 40; gg += (NB2[a] * w00 + NB2[b] * w10 + NB2[c] * w01 + NB2[d] * w11 - 0.5) * 30; }
          if (dist > -5) { const sh = (5 + dist) / 5 * 0.35; r *= 1 - sh; gg *= 1 - sh; bb *= 1 - sh * 0.6; }   // bóng vách của lục địa trôi nổi
          D[o] = r + grain; D[o + 1] = gg + grain; D[o + 2] = bb + grain; D[o + 3] = 255;
          continue;
        }
        cov = clamp01(dist + 0.5);
        if (dist < 2.5) { const t = 1 - dist / 2.5; r += (T.shore[0] - r) * t * 0.8; gg += (T.shore[1] - gg) * t * 0.8; bb += (T.shore[2] - bb) * t * 0.8; }
        if (polA > 0 || polB) {   // màu và biên giới quốc gia: nội suy từ lưới thô
          if (polA > 0) { const c2 = seeds[CT[fx < 0.5 ? (fy < 0.5 ? a : c) : (fy < 0.5 ? b : d)]].rgb; r += (c2[0] - r) * polA; gg += (c2[1] - gg) * polA; bb += (c2[2] - bb) * polA; }
          if (polB) { const gap = CGap[a] * w00 + CGap[b] * w10 + CGap[c] * w01 + CGap[d] * w11; if (gap < 2) { const t = (1 - gap / 2) * 0.5; r *= 1 - t; gg *= 1 - t * 0.9; bb *= 1 - t * 0.6; } }
        }
        if (cov < 1) {   // khử răng cưa mép: trộn với màu nước nông
          r = shallow[0] + (r - shallow[0]) * cov; gg = shallow[1] + (gg - shallow[1]) * cov; bb = shallow[2] + (bb - shallow[2]) * cov; cov = 1;
        }
      }
      D[o] = r + grain; D[o + 1] = gg + grain; D[o + 2] = bb + grain; D[o + 3] = cov * 255;
    }
  }
  gctx.putImageData(img, 0, 0);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.drawImage(gc, 0, 0, MTILE, MTILE);
  const landAt = (x, y) => {   // x,y: toạ độ trong ô (px)
    if (R === 0) { const i = Math.round(x / 2 + GM), j = Math.round(y / 2 + GM); return i >= 0 && j >= 0 && i < MW && j < MW ? mask[j * MW + i] / 255 : 0; }
    return smp.at(u0 + x / wp, v0 + y / wp).h > 0.012 ? 1 : 0;
  };
  // ---- sông
  drawRivers(g, R, z, px, py, u0, v0, u1, v1, mU);
  // ---- biên giới (Phàm Giới)
  if (R === 0) drawPolitics(g, z, px, py, landP, u0, v0, u1, v1, mU);
  // ---- đường sá
  const items = [];
  drawRoads(g, R, z, px, py, u0, v0, u1, v1, mU, landAt, items);
  // ---- hình nhỏ: núi, cây, ruộng, sóng
  placeSymbols(R, z, tx, ty, wp, u0, v0, smp, landAt, items);
  items.sort((a, b) => a[1] - b[1]);
  for (const [c, y, x] of items) g.drawImage(c, x - c.ax, y - c.ay, c.w, c.h);
  return cv;
}
function drawRivers(g, R, z, px, py, u0, v0, u1, v1, m) {
  const list = R === 0 ? PHAM_RIVERS : PROC_RIVERS[R], col = R === 0 ? 'rgb(96,170,220)' : R === 1 ? 'rgb(170,205,250)' : 'rgb(170,140,255)';
  g.lineCap = 'round'; g.lineJoin = 'round';
  for (const rv of list) {
    const need = R === 0 ? (rv.w >= 3 ? 2.6 : rv.w >= 2 ? 4.5 : 6) : 2 + REALM_SPEC[R].off * 0.6 + (4 - rv.w) * 1.2;
    if (z < need || !boxHit(rv.box, u0, v0, u1, v1, m)) continue;
    const pts = z >= 7 + REALM_SPEC[R].off * 0.5 ? rv.hi : rv.lo;
    g.strokeStyle = col; g.lineWidth = Math.min(rv.w * 2.4, Math.max(0.8, rv.w * 0.32 * (z - need + 1.5)));
    g.beginPath(); pts.forEach(([u, v], i) => (i ? g.lineTo(px(u), py(v)) : g.moveTo(px(u), py(v)))); g.stroke();
  }
}
function drawPolitics(g, z, px, py, landP, u0, v0, u1, v1, m) {
  const C = PHAM.countryCells, cs = PHAM.countries;
  g.save();
  // vùng màu các nước (thu nhỏ mới thấy)
  const tint = 0.2 * clamp01((6.5 - z) / 2.5);
  g.beginPath(); landP.forEach(P => pathPoly(g, P, px, py, CLIPB)); g.clip();
  if (tint > 0) {
    C.forEach((cell, i) => { if (cell.length < 3) return; g.globalAlpha = tint; g.fillStyle = cs[i].color; g.beginPath(); cell.forEach((p, k) => (k ? g.lineTo(px(p[0]), py(p[1])) : g.moveTo(px(p[0]), py(p[1])))); g.closePath(); g.fill(); });
    g.globalAlpha = tint * 1.4; g.fillStyle = '#ffd24a'; g.beginPath(); pathPoly(g, PHAM.dv, px, py, CLIPB); g.fill();
  }
  g.globalAlpha = 1;
  // biên giới các nước khác (không vẽ trong lãnh thổ Đại Việt)
  if (z >= 2.4 && z < 10) {
    g.save(); g.beginPath(); g.rect(-10, -10, MTILE + 20, MTILE + 20); pathPoly(g, PHAM.dv, px, py, CLIPB); g.clip('evenodd');
    g.strokeStyle = 'rgba(120,60,140,.75)'; g.lineWidth = z < 5 ? 1 : 1.6; g.setLineDash([4, 3]);
    g.beginPath();
    C.forEach((cell, i) => cell.forEach((p, k) => { const j = p[2]; if (j > i && cs[j].ci !== cs[i].ci) { const q = cell[(k + 1) % cell.length]; g.moveTo(px(p[0]), py(p[1])); g.lineTo(px(q[0]), py(q[1])); } }));
    g.stroke(); g.restore();
  }
  // tỉnh của Đại Việt
  if (z >= 5.5 && boxHit(PHAM.dv.box, u0, v0, u1, v1, m)) {
    g.save(); g.beginPath(); pathPoly(g, PHAM.dv, px, py, CLIPB); g.clip();
    if (z < 9) { const a = 0.12 * clamp01((9 - z) / 2); PHAM.provCells.forEach((cell, i) => { g.globalAlpha = a; g.fillStyle = ['#ffb070', '#ffd070', '#a0e070', '#70d0ff', '#c0a0ff', '#ff90b0', '#90f0c0', '#f0f080'][PHAM.provinces[i].ri]; g.beginPath(); cell.forEach((p, k) => (k ? g.lineTo(px(p[0]), py(p[1])) : g.moveTo(px(p[0]), py(p[1])))); g.fill(); }); g.globalAlpha = 1; }
    g.strokeStyle = 'rgba(150,70,50,.55)'; g.lineWidth = z < 8 ? 0.8 : 1.3; g.setLineDash([3, 2]);
    g.beginPath(); PHAM.provCells.forEach((cell, i) => cell.forEach((p, k) => { if (p[2] > i) { const q = cell[(k + 1) % cell.length]; g.moveTo(px(p[0]), py(p[1])); g.lineTo(px(q[0]), py(q[1])); } })); g.stroke();
    g.restore();
  }
  g.restore();
  // biên giới Đại Việt
  if (z >= 3) {
    g.save(); g.setLineDash([]); g.lineJoin = 'round';
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = z < 6 ? 3 : 5;
    const line = () => { g.beginPath(); PHAM.border.forEach(([u, v], i) => (i ? g.lineTo(px(u), py(v)) : g.moveTo(px(u), py(v)))); };
    line(); g.stroke(); g.strokeStyle = '#c0302a'; g.lineWidth = z < 6 ? 1.4 : 2.4; g.setLineDash([6, 3]); line(); g.stroke();
    g.restore();
  }
}
const ROAD_STYLE = {
  road: { w: [4.2, 2.6], c: ['#6a4a28', '#f4dc98'], dash: null, z: 4 },
  trail: { w: [3, 1.6], c: ['rgba(90,60,30,.6)', '#e8cf9a'], dash: null, z: 6.5 },
  sea: { w: [1.6], c: ['rgba(255,255,255,.75)'], dash: [5, 5], z: 2 },
  sky: { w: [2], c: ['rgba(255,240,180,.85)'], dash: [3, 4], z: 2 },
};
function drawRoads(g, R, z, px, py, u0, v0, u1, v1, m, landAt, items) {
  const off = REALM_SPEC[R].off;
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  // đường nối các khu dân cư sinh tự động
  for (let tier = 2; tier >= 0; tier--) {
    const L = SETTLE_LV[tier] + off;
    if (z < L || (tier > 0 && z > L + 3.6)) continue;   // đường xa chỉ hiện khi nhìn rộng
    const n = 2 ** L, c0 = Math.floor((u0 - m) * n) - 1, c1 = Math.floor((u1 + m) * n) + 1, r0 = Math.floor((v0 - m) * n) - 1, r1 = Math.floor((v1 + m) * n) + 1;
    const segs = [];
    for (let cy = r0; cy <= r1; cy++) for (let cx = c0; cx <= c1; cx++) {
      const a = settlementAt(R, tier, cx, cy);
      if (!a) continue;
      for (const [dx, dy] of [[1, 0], [0, 1], [1, 1]]) {
        const b = settlementAt(R, tier, cx + dx, cy + dy);
        if (!b || hashI(cx * 3 + dx, cy * 3 + dy, 404 + tier) < 0.25) continue;
        const mu = (a.u + b.u) / 2, mv = (a.v + b.v) / 2;
        if (!isLand(R, mu, mv)) continue;
        segs.push([a, b, (hashI(cx, cy, 7 + dx * 2 + dy) - 0.5) * 0.35]);
      }
    }
    const w = [1.6, 2.2, 3][tier];
    [[w + 1.4, tier === 2 ? '#6a4a28' : 'rgba(90,60,30,.55)'], [w, tier === 2 ? '#f0d890' : '#e6cf9c']].forEach(([lw, col]) => {
      g.strokeStyle = col; g.lineWidth = lw; g.setLineDash(tier === 0 ? [4, 3] : []); g.beginPath();
      for (const [a, b, bend] of segs) { const ax = px(a.u), ay = py(a.v), bx = px(b.u), by = py(b.v); g.moveTo(ax, ay); g.quadraticCurveTo((ax + bx) / 2 - (by - ay) * bend, (ay + by) / 2 + (bx - ax) * bend, bx, by); }
      g.stroke();
    });
  }
  g.setLineDash([]);
  // đường của bản đồ chính (nối làng, địa danh, thành thị)
  const list = MAPC.roads[R] || [];
  for (const st of ['sea', 'sky', 'road', 'trail']) {
    const S2 = ROAD_STYLE[st], need = S2.z + off;
    if (z < need) continue;
    const rs = list.filter(r => r.type === st && boxHit(r.box, u0, v0, u1, v1, m));
    if (!rs.length) continue;
    S2.w.forEach((w, k) => {
      g.strokeStyle = S2.c[k]; g.lineWidth = w * Math.min(1.4, 0.6 + (z - need) * 0.15); g.setLineDash(S2.dash || []);
      g.beginPath(); rs.forEach(r => r.pts.forEach(([u, v], i) => (i ? g.lineTo(px(u), py(v)) : g.moveTo(px(u), py(v))))); g.stroke();
    });
  }
  g.restore();
}
function placeSymbols(R, z, tx, ty, wp, u0, v0, smp, landAt, items) {
  const off = REALM_SPEC[R].off, gx0 = tx * MTILE, gy0 = ty * MTILE, mv = R === 0 ? 0 : R === 1 ? 1 : 2;
  const houses = [];
  // khu dân cư
  for (let tier = 2; tier >= 0; tier--) {
    const L = SETTLE_LV[tier] + off;
    if (z < L) continue;
    const n = 2 ** L, m = 30 / wp;
    for (let cy = Math.floor((v0 - m) * n); cy <= Math.floor((v0 + MTILE / wp + m) * n); cy++) for (let cx = Math.floor((u0 - m) * n); cx <= Math.floor((u0 + MTILE / wp + m) * n); cx++) {
      const s = settlementAt(R, tier, cx, cy);
      if (!s) continue;
      const x = (s.u - u0) * wp, y = (s.v - v0) * wp, v = Object.keys(ROOF).indexOf(s.style);
      houses.push([x, y]);
      items.push([tier === 2 ? sprite('town', 26, v) : sprite('house', tier ? 18 : 13, v + (tier ? 100 : 0)), y, x]);
    }
  }
  const near = (x, y, r) => houses.some(([a, b]) => Math.abs(a - x) < r && Math.abs(b - y) < r * 0.8);
  // lưới đặt hình: ô 11px cho cây, 22px cho núi, 34px cho mặt nước
  const grid = (cell, fn) => {
    const c0 = Math.floor((gx0 - 34) / cell), c1 = Math.floor((gx0 + MTILE + 34) / cell), r0 = Math.floor((gy0 - 34) / cell), r1 = Math.floor((gy0 + MTILE + 34) / cell);
    for (let cy = r0; cy <= r1; cy++) for (let cx = c0; cx <= c1; cx++) {
      const x = cx * cell + hashI(cx, cy, cell * 3 + z) * cell - gx0, y = cy * cell + hashI(cx, cy, cell * 5 + z) * cell - gy0;
      fn(x, y, hashI(cx, cy, cell + z * 13 + R));
    }
  };
  const mountains = [];
  grid(22, (x, y, r) => {
    if (landAt(x, y) < 0.95) return;
    const s = smp.at(u0 + x / wp, v0 + y / wp);
    if (s.e > 0.2 + r * 0.25) { const big = 15 + s.e * 26; mountains.push([x, y, big]); const snow = s.e > 0.62 && (R || Math.abs(latOf(v0 + y / wp)) > 24 || s.e > 0.9); items.push([sprite('mount', big, mv + (snow ? 4 : 0)), y, x]); }
    else if (s.e > 0.1 && r < 0.45) { mountains.push([x, y, 12]); items.push([sprite('hill', 15, mv), y, x]); }
    else if (BIOME_KEYS[s.b] === 'volcano' && r < 0.05) items.push([sprite('volcano', 26), y, x]);
  });
  const inMount = (x, y) => mountains.some(([a, b, s]) => Math.abs(a - x) < s * 0.45 && y < b + 2 && y > b - s * 0.7);
  grid(11, (x, y, r) => {
    const L = landAt(x, y);
    if (L < 0.95) return;
    if (near(x, y, 14) || inMount(x, y)) return;
    const s = smp.at(u0 + x / wp, v0 + y / wp), B = BIOMES[BIOME_KEYS[s.b]];
    if (s.e > 0.35) return;
    const dens = B.d * (0.35 + s.f * 1.1);
    if (r > dens) return;
    let k = r / dens, pick = B.sym[0][0];
    for (const [nm, w] of B.sym) { if (k < w) { pick = nm; break; } k -= w; }
    const size = { karst: 20, rice: 13, cloud: 22, dune: 14, jtree: 13, bamboo: 12, lava: 12, bones: 10, crystal: 12, flower: 9, grass: 9 }[pick] || 11;
    items.push([sprite(pick, size * (z >= 10 + off ? 1.2 : 1)), y, x]);
  });
  grid(36, (x, y, r) => {
    if (landAt(x, y) > 0.02) return;
    if (R === 0) { if (r < 0.06) items.push([sprite('wave', 10), y, x]); }
    else if (R === 1) { if (r < 0.14) items.push([sprite('cloud', 18 + r * 80), y, x]); }
    else if (r < 0.35) items.push([sprite('star', 5 + r * 14, Math.floor(r * 40) & 3), y, x]);
  });
}
/* sông đã làm mềm sẵn (hai mức chi tiết) */
const prepRiver = (w, ptsUV) => { const lo = ptsUV, hi = roughenOpen(ptsUV, 3, 0.13); return { w, lo, hi, box: polyBox(hi) }; };
function roughenOpen(pts, depth, amt) {
  let out = pts;
  for (let d = 0; d < depth; d++) {
    const next = [out[0]];
    for (let i = 1; i < out.length; i++) {
      const a = out[i - 1], b = out[i], r = hashI(Math.round(a[0] * 1e6), Math.round(b[1] * 1e6), d * 13 + 3) * 2 - 1;
      next.push([(a[0] + b[0]) / 2 - (b[1] - a[1]) * r * amt, (a[1] + b[1]) / 2 + (b[0] - a[0]) * r * amt], b);
    }
    out = next;
  }
  return out;
}
const PHAM_RIVERS = GEO_RIVERS.map(([name, w, pts]) => Object.assign(prepRiver(w, pts.map(LL)), { name }));
const PROC_RIVERS = [null, PROC[1].rivers.map(([name, w, pts]) => Object.assign(prepRiver(w, pts), { name })), PROC[2].rivers.map(([name, w, pts]) => Object.assign(prepRiver(w, pts), { name }))];

/* ---------- nhãn địa lý cố định ---------- */
const GEO_LABELS = [[], [], []];
(() => {
  const L0 = GEO_LABELS[0], add = (R, t, u, v, st, z0, z1, pr) => GEO_LABELS[R].push({ t, u, v, st, z0, z1, pr });
  GEO_CONTINENTS.forEach(([t, lon, lat]) => add(0, t, mercU(lon), mercV(lat), 'cont', 1.4, 3.8, 90));
  GEO_SEAS.forEach(([t, lon, lat, k]) => add(0, t, mercU(lon), mercV(lat), k ? 'sea' : 'ocean', [1.4, 3, 4.6][k], [5, 7, 9][k], 70 - k * 8));
  GEO_COUNTRIES.forEach(([t, , seeds]) => { if (t === 'Băng Nguyên') return; const [lon, lat] = seeds[0]; add(0, t.toUpperCase(), mercU(lon), mercV(lat), 'country', 2.8, 6.6, 60); });
  add(0, 'ĐẠI VIỆT', mercU(105.6), mercV(16.8), 'country', 3.2, 5.6, 99);
  DV_REGIONS.forEach(([t, list]) => { const lat = list.reduce((s, p) => s + p[1], 0) / list.length, lon = list.reduce((s, p) => s + p[2], 0) / list.length; add(0, t.toUpperCase(), mercU(lon), mercV(lat), 'region', 5.4, 7.4, 62); });
  DV_REGIONS.forEach(([, list]) => list.forEach(([t, lat, lon]) => add(0, t, mercU(lon), mercV(lat), 'prov', 7, 10.6, 55)));
  [['HY MÃ LẠP SƠN', 84, 28.8, 3.4, 7], ['THIÊN SƠN', 80, 42.4, 4, 7], ['CÔN LÔN SƠN', 85, 36, 4, 7], ['HOÀNG LIÊN SƠN', 103.9, 22.05, 6.6, 9.5], ['DÃY TRƯỜNG SƠN', 106.7, 16.9, 5.6, 9], ['DÃY ALPES', 10, 46.4, 4.4, 8],
    ['DÃY ANDES', -70, -22, 3, 7], ['DÃY ROCKY', -112, 45, 3, 7], ['DÃY URAL', 59.5, 60, 3.4, 7], ['DÃY ATLAS', -2, 32.4, 4, 7], ['DÃY KAVKAZ', 44, 42.4, 4.4, 8], ['CAO NGUYÊN TÂY TẠNG', 88, 33, 3.8, 6.5], ['TÂY NGUYÊN', 108.1, 13.0, 6, 8.6],
    ['CAO NGUYÊN ĐÁ ĐỒNG VĂN', 105.3, 23.12, 8, 10.6], ['SA MẠC SAHARA', 10, 23, 3, 6.5], ['SA MẠC GOBI', 105, 43, 3.4, 7], ['SA MẠC Ả RẬP', 47, 22, 3.4, 7], ['SA MẠC TAKLAMAKAN', 83, 39, 4, 7], ['HOANG MẠC KALAHARI', 22, -23, 3.4, 7],
    ['ĐẠI HOANG MẠC NAM HẢI', 132, -25, 3, 7], ['RỪNG AMAZON', -62, -6, 3, 7], ['ĐỒNG BẰNG SÔNG HỒNG', 106.15, 20.65, 7.2, 9.2], ['ĐỒNG BẰNG SÔNG CỬU LONG', 105.7, 9.9, 6.6, 8.8], ['QUẦN THỂ TRÀNG AN', 105.88, 20.25, 10.4, 12.6]]
    .forEach(([t, lon, lat, z0, z1]) => add(0, t, mercU(lon), mercV(lat), 'range', z0, z1, 50));
  GEO_LAKES.forEach(([t, lon, lat]) => add(0, t, mercU(lon), mercV(lat), 'lake', 9.6, 20, 30));
  GEO_RIVERS.forEach(([t, w, pts]) => { const p = pts[Math.floor(pts.length / 2)]; add(0, t, mercU(p[0]), mercV(p[1]), 'river', w >= 3 ? 4.6 : w >= 2 ? 7.2 : 9, w >= 3 ? 8 : 11, 25); });
  [1, 2].forEach(R => {
    const G = PROC_GEO[R], o = REALM_SPEC[R].off;
    G.continents.forEach(([t, list]) => { const x = list.reduce((s, p) => s + p[0] * p[2], 0) / list.reduce((s, p) => s + p[2], 0), y = list.reduce((s, p) => s + p[1] * p[2], 0) / list.reduce((s, p) => s + p[2], 0); add(R, t.toUpperCase(), ...RP(x, y), 'cont', 1.4, 4 + o * 0.5, 90); });
    G.seas.forEach(([t, x, y, k]) => add(R, t, ...RP(x, y), k ? 'sea' : 'ocean', k ? 2.6 : 1.4, k ? 6 + o : 5 + o * 0.7, 70));
    G.countries.forEach(([t, x, y]) => add(R, t.toUpperCase(), ...RP(x, y), 'country', 2.8 + o * 0.25, 6.6 + o * 0.7, 60));
    G.ranges_names.forEach(([t, x, y]) => add(R, t, ...RP(x, y), 'range', 2.6 + o * 0.3, 6.5 + o * 0.6, 50));
    G.rivers.forEach(([t, w, pts]) => { const p = pts[Math.floor(pts.length / 2)]; add(R, t, ...RP(...p), 'river', 3 + o * 0.5, 8 + o, 25); });
  });
})();
const LABEL_STYLE = [
  { cont: ['700 15px Georgia,serif', '#5a3a1a', 'rgba(255,248,225,.85)', 4], ocean: ['italic 600 14px Georgia,serif', '#e4f6ff', 'rgba(20,60,110,.6)', 5], sea: ['italic 600 12px Georgia,serif', '#e4f6ff', 'rgba(20,60,110,.55)', 3], country: ['700 11px system-ui,sans-serif', '#5a2a6a', 'rgba(255,255,255,.85)', 1.5], region: ['700 11px system-ui,sans-serif', '#2a5a2a', 'rgba(255,255,255,.85)', 2], prov: ['700 11px system-ui,sans-serif', '#7a3a1a', 'rgba(255,255,255,.85)', 0.5], range: ['italic 600 11px Georgia,serif', '#6a4a2a', 'rgba(255,250,230,.8)', 2], lake: ['italic 10px Georgia,serif', '#1a5a9a', 'rgba(255,255,255,.8)', 0], river: ['italic 10px Georgia,serif', '#2a6aaa', 'rgba(255,255,255,.75)', 0] },
  { cont: ['700 15px Georgia,serif', '#3a5a7a', 'rgba(255,255,255,.85)', 4], ocean: ['italic 600 14px Georgia,serif', '#5a7ab0', 'rgba(255,255,255,.7)', 5], sea: ['italic 600 12px Georgia,serif', '#5a7ab0', 'rgba(255,255,255,.7)', 3], country: ['700 11px system-ui,sans-serif', '#6a3a7a', 'rgba(255,255,255,.85)', 1.5], range: ['italic 600 11px Georgia,serif', '#2a6a5a', 'rgba(255,255,255,.8)', 2], river: ['italic 10px Georgia,serif', '#4a6ab0', 'rgba(255,255,255,.8)', 0] },
  { cont: ['700 15px Georgia,serif', '#fff0c0', 'rgba(40,20,70,.75)', 4], ocean: ['italic 600 14px Georgia,serif', '#d8c8ff', 'rgba(20,10,40,.7)', 5], sea: ['italic 600 12px Georgia,serif', '#d8c8ff', 'rgba(20,10,40,.7)', 3], country: ['700 11px system-ui,sans-serif', '#4a2a10', 'rgba(255,240,200,.85)', 1.5], range: ['italic 600 11px Georgia,serif', '#5a3a1a', 'rgba(255,240,200,.8)', 2], river: ['italic 10px Georgia,serif', '#6a4ab0', 'rgba(255,240,220,.8)', 0] },
];
const TW_CACHE = new Map();
function textW(g, font, t) { const k = font + t; let w = TW_CACHE.get(k); if (w == null) { g.font = font; w = g.measureText(t).width; if (TW_CACHE.size > 3000) TW_CACHE.clear(); TW_CACHE.set(k, w); } return w; }
/* Lớp nhãn & mốc: mỗi phần tử {x, y, w, h, pr, draw}; xếp theo độ ưu tiên, bỏ những cái đè lên nhau. */
function layoutAndDraw(g, items) {
  items.sort((a, b) => b.pr - a.pr);
  const placed = [];
  for (const it of items) {
    const x0 = it.x - it.w / 2 - (it.ox || 0), y0 = it.y - it.h / 2 - (it.oy || 0), x1 = x0 + it.w, y1 = y0 + it.h;
    if (x1 < -40 || y1 < -40 || x0 > MAPC.W + 40 || y0 > MAPC.H + 40) continue;
    if (!it.force && placed.some(p => !(x1 < p[0] || x0 > p[2] || y1 < p[1] || y0 > p[3]))) continue;
    placed.push([x0 - 2, y0 - 1, x1 + 2, y1 + 1]);
    it.draw(g);
  }
}
function textItem(g, t, x, y, style, pr, R) {
  const [font, col, halo, sp] = style;
  const w = textW(g, font, t) + t.length * sp, h = parseInt(font.match(/(\d+)px/)[1], 10) + 4;
  return { x, y, w, h, pr, draw: g2 => {
    g2.font = font; g2.textAlign = 'center'; g2.textBaseline = 'middle';
    if (sp && 'letterSpacing' in g2) g2.letterSpacing = `${sp}px`;
    g2.lineJoin = 'round'; g2.strokeStyle = halo; g2.lineWidth = 3.2; g2.strokeText(t, x, y); g2.fillStyle = col; g2.fillText(t, x, y);
    if (sp && 'letterSpacing' in g2) g2.letterSpacing = '0px';
  } };
}

/* ---------- vòng vẽ ---------- */
const toScreen = (u, v) => { const wp = wpx(MAPC.cam.z); return [(u - MAPC.cam.u) * wp + MAPC.W / 2, (v - MAPC.cam.v) * wp + MAPC.H / 2]; };
const toWorld = (x, y) => { const wp = wpx(MAPC.cam.z); return [MAPC.cam.u + (x - MAPC.W / 2) / wp, MAPC.cam.v + (y - MAPC.H / 2) / wp]; };
function mapRequest() { MAPC.dirty = true; if (!MAPC.raf && MAPC.alive) MAPC.raf = requestAnimationFrame(mapFrame); }
function tileKey(R, z, x, y) { return `${R}/${z}/${x}/${y}`; }
function getTile(R, z, x, y) {
  const k = tileKey(R, z, x, y), t = MAPC.tiles.get(k);
  if (t) { MAPC.tiles.delete(k); MAPC.tiles.set(k, t); }   // dùng gần đây → đưa lên cuối
  return t;
}
function mapFrame(now) {
  MAPC.raf = 0;
  if (!MAPC.alive || !MAPC.cv.isConnected) { MAPC.alive = false; return; }
  const dt = Math.min(0.1, (now - (MAPC.lastT || now)) / 1000); MAPC.lastT = now;
  let more = false;
  if (MAPC.anim) more = MAPC.anim(now) !== false || more;
  if (MAPC.inertia) { const I = MAPC.inertia, wp = wpx(MAPC.cam.z); MAPC.cam.u -= I.vx * dt / wp; MAPC.cam.v -= I.vy * dt / wp; I.vx *= 0.9; I.vy *= 0.9; clampCam(); if (Math.hypot(I.vx, I.vy) < 20) MAPC.inertia = null; more = true; }
  const t0 = performance.now();
  // dựng ô còn thiếu, mỗi khung tối đa ~12ms
  while (MAPC.queue.length && performance.now() - t0 < 12) {
    const [R, z, x, y] = MAPC.queue.shift(), k = tileKey(R, z, x, y);
    if (MAPC.tiles.has(k) || R !== MAPC.R) continue;
    try { MAPC.tiles.set(k, renderTile(R, z, x, y)); } catch (e) { console.error(e); MAPC.tiles.set(k, mkCanvas(1, 1)); }
    while (MAPC.tiles.size > 72) MAPC.tiles.delete(MAPC.tiles.keys().next().value);
    MAPC.dirty = true;
  }
  if (MAPC.queue.length) more = true;
  const fx = !!(MAPC.hooks.animating && MAPC.hooks.animating());
  if (MAPC.dirty || more) { drawMap(dt); MAPC.dirty = false; if (MAPC.queue.length) more = true; MAPC.fxT = 0; }
  // lớp hiệu ứng riêng (mưa, tuyết, vòng sáng nhân vật): vẽ ~30 khung/giây, không vẽ lại cả bản đồ
  if (MAPC.fxc && (fx || MAPC.fxOn)) {
    if (now - (MAPC.fxT || 0) > 33) {
      const f = MAPC.fxg, d = MAPC.dpr;
      f.setTransform(d, 0, 0, d, 0, 0); f.clearRect(0, 0, MAPC.W, MAPC.H);
      if (fx && MAPC.hooks.fxdraw) MAPC.hooks.fxdraw(f, Math.min(0.1, (now - (MAPC.fxT || now)) / 1000 || 0.033));
      MAPC.fxT = now; MAPC.fxOn = fx;
    }
  }
  if (more || fx) MAPC.raf = requestAnimationFrame(mapFrame);
}
function drawMap(dt) {
  const g = MAPC.g, { W, H, dpr } = MAPC, R = MAPC.R, T = REALM_SPEC[R], cam = MAPC.cam;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.fillStyle = `rgb(${T.sea[0]})`; g.fillRect(0, 0, W, H);
  const zt = Math.max(0, Math.min(Math.round(cam.z), Math.ceil(T.zMax))), sc = 2 ** (cam.z - zt), ts = MTILE * sc, n = 2 ** zt;
  const ox = W / 2 - cam.u * n * ts, oy = H / 2 - cam.v * n * ts;
  const x0 = Math.max(0, Math.floor(-ox / ts)), x1 = Math.min(n - 1, Math.floor((W - ox) / ts)), y0 = Math.max(0, Math.floor(-oy / ts)), y1 = Math.min(n - 1, Math.floor((H - oy) / ts));
  const want = [];
  g.imageSmoothingEnabled = true;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const sx = ox + x * ts, sy = oy + y * ts, t = getTile(R, zt, x, y);
    if (t) { g.drawImage(t, Math.floor(sx), Math.floor(sy), Math.ceil(ts + 1), Math.ceil(ts + 1)); continue; }
    want.push([R, zt, x, y, Math.hypot(sx + ts / 2 - W / 2, sy + ts / 2 - H / 2)]);
    // tạm vẽ ô cha (mờ hơn) trong lúc chờ
    for (let up = 1; up <= 6 && zt - up >= 0; up++) {
      const f = 2 ** up, p = getTile(R, zt - up, Math.floor(x / f), Math.floor(y / f));
      if (!p) continue;
      const sw = p.width / f, sxp = (x % f) * sw, syp = (y % f) * sw;
      if (p.width > 1) g.drawImage(p, sxp, syp, sw, sw, Math.floor(sx), Math.floor(sy), Math.ceil(ts + 1), Math.ceil(ts + 1));
      break;
    }
  }
  want.sort((a, b) => a[4] - b[4]);
  MAPC.queue = want.map(w => w.slice(0, 4));
  const H2 = MAPC.hooks;
  if (H2.under) H2.under(g, dt);
  if (H2.fog) drawFog(g, H2.fog(R));
  // nhãn + mốc
  const items = [], st = LABEL_STYLE[R];
  for (const L of GEO_LABELS[R]) {
    if (cam.z < L.z0 || cam.z > L.z1) continue;
    const [x, y] = toScreen(L.u, L.v);
    if (x < -200 || y < -50 || x > W + 200 || y > H + 50) continue;
    if (H2.hidden && H2.hidden(L.u, L.v)) continue;
    items.push(textItem(g, L.t, x, y, st[L.st] || st.country, L.pr, R));
  }
  settleLabels(g, items);
  if (H2.items) H2.items(g, items);
  layoutAndDraw(g, items);
  if (H2.over) H2.over(g, dt);
  drawScale(g);
}
/* nhãn khu dân cư sinh tự động */
function settleLabels(g, items) {
  const R = MAPC.R, off = REALM_SPEC[R].off, cam = MAPC.cam, [ua, va] = toWorld(-20, -20), [ub, vb] = toWorld(MAPC.W + 20, MAPC.H + 20);
  const night = MAPC.hooks.night ? MAPC.hooks.night() : 0;
  for (let tier = 2; tier >= 0; tier--) {
    const L = SETTLE_LV[tier] + off;
    if (cam.z < L - 0.4) continue;
    const n = 2 ** L;
    if ((ub - ua) * n * (vb - va) * n > 400) continue;
    for (let cy = Math.floor(va * n); cy <= Math.floor(vb * n); cy++) for (let cx = Math.floor(ua * n); cx <= Math.floor(ub * n); cx++) {
      const s = settlementAt(R, tier, cx, cy);
      if (!s || (MAPC.hooks.hidden && MAPC.hooks.hidden(s.u, s.v))) continue;
      const [x, y] = toScreen(s.u, s.v), font = ['600 10px system-ui,sans-serif', '700 10.5px system-ui,sans-serif', '700 12px system-ui,sans-serif'][tier];
      const it = textItem(g, s.name, x, y + 8 + tier * 3, [font, R === 2 ? '#3a2408' : '#2a1a0a', 'rgba(255,250,235,.85)', 0], 20 + tier * 12, R);
      if (night > 0.3) { const d0 = it.draw; it.draw = g2 => { g2.globalCompositeOperation = 'lighter'; const gr = g2.createRadialGradient(x, y - 6, 0, x, y - 6, 16 + tier * 6); gr.addColorStop(0, `rgba(255,200,90,${0.5 * night})`); gr.addColorStop(1, 'rgba(255,160,40,0)'); g2.fillStyle = gr; g2.fillRect(x - 30, y - 36, 60, 60); g2.globalCompositeOperation = 'source-over'; d0(g2); }; }
      items.push(it);
    }
  }
}
/* sương mù: chỗ chưa khám phá phủ mây */
let FOG_TEX = null;
function fogTexture(R) {
  if (FOG_TEX && FOG_TEX.R === R) return FOG_TEX.c;
  const N = 128, c = mkCanvas(N, N), g = c.getContext('2d'), img = g.createImageData(N, N);
  const P = 16, per = (x, y, s) => { const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy), h = (a, b) => hashI(((a % P) + P) % P, ((b % P) + P) % P, s); const a = h(ix, iy), b = h(ix + 1, iy), cc = h(ix, iy + 1), d = h(ix + 1, iy + 1); return a + (b - a) * ux + (cc - a) * uy + (a - b - cc + d) * ux * uy; };
  const base = [[226, 218, 196], [246, 248, 255], [44, 26, 74]][R], hi = [[250, 246, 236], [255, 255, 255], [96, 64, 150]][R];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const n = per(x / 8, y / 8, 3) * 0.6 + per(x / 4, y / 4, 4) * 0.3 + per(x / 2, y / 2, 5) * 0.1, o = (y * N + x) * 4;
    for (let k = 0; k < 3; k++) D(img, o + k, base[k] + (hi[k] - base[k]) * n);
    img.data[o + 3] = 238 + n * 17;
  }
  g.putImageData(img, 0, 0);
  FOG_TEX = { R, c };
  return c;
}
function D(img, i, v) { img.data[i] = v; }
function drawFog(g, F) {
  if (!F || F.all) return;
  const { W, H } = MAPC, s = 0.5, fw = Math.ceil(W * s), fh = Math.ceil(H * s);
  if (!MAPC.fogCv || MAPC.fogCv.width !== fw || MAPC.fogCv.height !== fh) MAPC.fogCv = mkCanvas(fw, fh);
  const f = MAPC.fogCv.getContext('2d'), wp = wpx(MAPC.cam.z);
  f.setTransform(1, 0, 0, 1, 0, 0); f.globalCompositeOperation = 'source-over'; f.clearRect(0, 0, fw, fh);
  const pat = f.createPattern(fogTexture(MAPC.R), 'repeat'), [cu, cv] = [MAPC.cam.u * wp * s * 0.35, MAPC.cam.v * wp * s * 0.35];
  f.save(); f.translate(-(cu % 128), -(cv % 128)); f.fillStyle = pat; f.fillRect(0, 0, fw + 256, fh + 256); f.restore();
  f.globalCompositeOperation = 'destination-out';
  for (const [u, v, r] of F.circles) {
    const [x, y] = toScreen(u, v), rr = r * wp;
    if (rr < 1.5 || x + rr < 0 || y + rr < 0 || x - rr > W || y - rr > H) continue;
    const X = x * s, Y = y * s, RR = rr * s, gr = f.createRadialGradient(X, Y, RR * 0.72, X, Y, RR);
    gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    f.fillStyle = gr; f.beginPath(); f.arc(X, Y, RR, 0, 7); f.fill();
  }
  g.save(); g.imageSmoothingEnabled = true; g.drawImage(MAPC.fogCv, 0, 0, W, H); g.restore();
}
function niceKm(km) { const p = 10 ** Math.floor(Math.log10(km)), m = km / p; return (m >= 5 ? 5 : m >= 2 ? 2 : 1) * p; }
function drawScale(g) {
  const R = MAPC.R, wp = wpx(MAPC.cam.z), kpp = kmPerUnit(R, MAPC.cam.v) / wp, km = niceKm(kpp * 90), w = km / kpp, x = 10, y = MAPC.H - 14;
  g.save(); g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(x - 4, y - 16, w + 8, 22);
  g.strokeStyle = '#222'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y - 5); g.lineTo(x, y); g.lineTo(x + w, y); g.lineTo(x + w, y - 5); g.stroke();
  g.fillStyle = '#222'; g.font = '600 10px system-ui,sans-serif'; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  g.fillText(km >= 1 ? `${fmtKm(km)} km` : `${Math.round(km * 1000)} m`, x + 2, y - 5);
  g.restore();
}
const fmtKm = km => (km >= 1e6 ? `${km / 1e6} triệu` : km >= 1000 ? km.toLocaleString('vi-VN') : km);

/* ---------- camera & cử chỉ ---------- */
function clampCam() {
  const T = REALM_SPEC[MAPC.R], c = MAPC.cam, B = MAPC.bounds;
  const fitZ = B ? Math.log2(Math.max(MAPC.W / ((B[2] - B[0]) * MTILE), MAPC.H / ((B[3] - B[1]) * MTILE))) : T.zMin;
  const zMin = Math.max(T.zMin, Math.min(T.zMax - 1, fitZ));
  c.z = Math.max(zMin, Math.min(T.zMax, c.z));
  const b = B || [0, 0, 1, 1];
  c.u = Math.max(b[0], Math.min(b[2], c.u)); c.v = Math.max(b[1], Math.min(b[3], c.v));
  MAPC.zMinNow = zMin;
}
function zoomAt(z, sx, sy) {
  const [u, v] = toWorld(sx, sy);
  MAPC.cam.z = z; clampCam();
  const [u2, v2] = toWorld(sx, sy);
  MAPC.cam.u += u - u2; MAPC.cam.v += v - v2; clampCam(); mapRequest();
}
/** Bay tới điểm (u,v) mức phóng z: xa thì thu nhỏ giữa chừng như bản đồ số. */
function flyTo(u, v, z, ms = 900, done) {
  const c = MAPC.cam, s = { u: c.u, v: c.v, z: c.z }, t0 = performance.now();
  const distPx = Math.hypot(u - s.u, v - s.v) * wpx(Math.min(s.z, z)), bump = Math.max(0, Math.log2(distPx / Math.max(MAPC.W, MAPC.H)) * 0.9);
  MAPC.inertia = null;
  MAPC.anim = now => {
    const t = Math.min(1, (now - t0) / ms), e = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
    c.z = s.z + (z - s.z) * e - bump * Math.sin(Math.PI * e);
    // nội suy vị trí theo không gian điểm ảnh để không trượt khi phóng
    const k = (2 ** -c.z - 2 ** -s.z) / ((2 ** -z - 2 ** -s.z) || 1e-12), f = Math.abs(z - s.z) > 0.01 && !bump ? Math.max(0, Math.min(1, k)) : e;
    c.u = s.u + (u - s.u) * f; c.v = s.v + (v - s.v) * f;
    clampCam(); MAPC.dirty = true;
    if (t >= 1) { MAPC.anim = null; if (done) done(); return false; }
    return true;
  };
  mapRequest();
}
function bindMapInput(cv) {
  const pts = new Map();
  let drag = null, pinch = null, lastTap = 0, hist = [];
  const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.onpointerdown = e => {
    if (MAPC.lock) return;
    cv.setPointerCapture(e.pointerId);
    pts.set(e.pointerId, pos(e)); MAPC.inertia = null; if (MAPC.anim && !MAPC.animKeep) MAPC.anim = null;
    if (pts.size === 1) { const [x, y] = pos(e); drag = { x, y, u: MAPC.cam.u, v: MAPC.cam.v, t: performance.now(), moved: false }; hist = [[x, y, performance.now()]]; }
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), z: MAPC.cam.z, mid: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }; drag = null; }
  };
  cv.onpointermove = e => {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, pos(e));
    if (pinch && pts.size >= 2) {
      const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      zoomAt(pinch.z + Math.log2(d / pinch.d), mid[0], mid[1]);
      const wp = wpx(MAPC.cam.z); MAPC.cam.u -= (mid[0] - pinch.mid[0]) / wp; MAPC.cam.v -= (mid[1] - pinch.mid[1]) / wp; pinch.mid = mid; clampCam(); mapRequest();
      return;
    }
    if (!drag) return;
    const [x, y] = pos(e);
    if (Math.abs(x - drag.x) + Math.abs(y - drag.y) > 6) drag.moved = true;
    if (!drag.moved) return;
    const wp = wpx(MAPC.cam.z);
    MAPC.cam.u = drag.u - (x - drag.x) / wp; MAPC.cam.v = drag.v - (y - drag.y) / wp; clampCam();
    MAPC.follow = null;
    hist.push([x, y, performance.now()]); if (hist.length > 5) hist.shift();
    mapRequest();
  };
  const up = e => {
    if (!pts.has(e.pointerId)) return;
    pts.delete(e.pointerId);
    if (pinch) { if (pts.size < 2) pinch = null; drag = null; return; }
    if (!drag) return;
    const now = performance.now();
    if (!drag.moved && now - drag.t < 450) {
      const [x, y] = pos(e);
      if (now - lastTap < 300) { lastTap = 0; zoomAt(MAPC.cam.z + 1, x, y); }
      else { lastTap = now; MAPC.hooks.tap && MAPC.hooks.tap(x, y); }
    } else if (drag.moved && hist.length > 1) {
      const a = hist[0], b = hist[hist.length - 1], dt = (b[2] - a[2]) / 1000;
      if (dt > 0 && dt < 0.25) MAPC.inertia = { vx: (b[0] - a[0]) / dt, vy: (b[1] - a[1]) / dt };
      mapRequest();
    }
    drag = null;
  };
  cv.onpointerup = up; cv.onpointercancel = up;
  cv.onwheel = e => { e.preventDefault(); if (MAPC.lock) return; const [x, y] = pos(e); zoomAt(MAPC.cam.z - e.deltaY * (e.deltaMode ? 0.05 : 0.0022), x, y); };
}
function mountMap(cv) {
  MAPC.cv = cv; MAPC.g = cv.getContext('2d', { alpha: false });
  let fxc = cv.parentNode.querySelector('canvas.mapfx');
  if (!fxc) { fxc = document.createElement('canvas'); fxc.className = 'mapfx'; cv.after(fxc); }
  MAPC.fxc = fxc; MAPC.fxg = fxc.getContext('2d'); MAPC.fxOn = true;
  MAPC.dpr = Math.min(2, window.devicePixelRatio || 1); MAPC.tdpr = Math.min(typeof FX !== 'undefined' && FX.lite ? 1 : 1.5, MAPC.dpr);
  const fit = () => {
    const r = cv.getBoundingClientRect();
    MAPC.W = Math.max(50, r.width); MAPC.H = Math.max(50, r.height);
    cv.width = Math.round(MAPC.W * MAPC.dpr); cv.height = Math.round(MAPC.H * MAPC.dpr);
    if (MAPC.fxc) { MAPC.fxc.width = cv.width; MAPC.fxc.height = cv.height; }
    clampCam(); mapRequest();
  };
  fit();
  if (MAPC.ro) MAPC.ro.disconnect();
  MAPC.ro = new ResizeObserver(fit); MAPC.ro.observe(cv);
  bindMapInput(cv);
  MAPC.alive = true; mapRequest();
}
function setRealm(R) { if (MAPC.R !== R) { MAPC.R = R; MAPC.tiles.clear(); MAPC.queue = []; FOG_TEX = null; } }
