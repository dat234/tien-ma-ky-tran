'use strict';
/* ===== ĐỒ HỌA: biểu tượng ô cờ, hạt hiệu ứng, âm thanh ===== */

const TILE = { SWORD: 0, HEART: 1, ENERGY: 2, GOLD: 3, BOOK: 4 };
const TILE_COLORS = ['#d9e4ff', '#ff7fa4', '#37b6ff', '#ffd24a', '#c9935a'];
const SPRITE_SIZE = 128;
const sprites = {};

function makeSprite(draw) {
  const c = document.createElement('canvas');
  c.width = c.height = SPRITE_SIZE;
  const g = c.getContext('2d');
  g.translate(64, 64);
  g.lineJoin = g.lineCap = 'round';
  draw(g);
  return c;
}
function gemBase(g, c1, c2, rim) {
  const gr = g.createRadialGradient(-18, -22, 6, 0, 0, 66);
  gr.addColorStop(0, c1); gr.addColorStop(1, c2);
  g.fillStyle = gr;
  g.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = Math.PI / 8 + i * Math.PI / 4;
    g.lineTo(Math.cos(a) * 60, Math.sin(a) * 60);
  }
  g.closePath(); g.fill();
  g.lineWidth = 5; g.strokeStyle = rim; g.stroke();
  g.lineWidth = 1.5; g.strokeStyle = 'rgba(255,255,255,.35)';
  g.beginPath(); g.arc(0, 0, 49, 0, Math.PI * 2); g.stroke();
}
function drawSword(g, red) {
  gemBase(g, red ? '#ff6a4a' : '#5a6b96', red ? '#4d0610' : '#161d38', red ? '#ffcf6b' : '#9fb0dd');
  g.save(); g.rotate(Math.PI / 4);
  const blade = g.createLinearGradient(-10, 0, 10, 0);
  blade.addColorStop(0, red ? '#ffd0a0' : '#ffffff'); blade.addColorStop(.5, red ? '#ff4b2b' : '#c6d4ff'); blade.addColorStop(1, red ? '#a80f18' : '#7b8cbd');
  g.fillStyle = blade;
  g.beginPath(); g.moveTo(0, -50); g.lineTo(10, -34); g.lineTo(8, 16); g.lineTo(-8, 16); g.lineTo(-10, -34); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 2; g.stroke();
  g.beginPath(); g.moveTo(0, -42); g.lineTo(0, 12); g.stroke();
  g.fillStyle = '#ffc94d';
  g.beginPath(); g.moveTo(-25, 14); g.quadraticCurveTo(0, 26, 25, 14); g.lineTo(21, 26); g.quadraticCurveTo(0, 32, -21, 26); g.closePath(); g.fill();
  g.fillStyle = '#6b3b1c'; g.fillRect(-5, 27, 10, 17);
  g.fillStyle = '#ffc94d'; g.beginPath(); g.arc(0, 47, 7, 0, 7); g.fill();
  g.restore();
}
function drawHeart(g, red) {
  gemBase(g, red ? '#ffb35c' : '#7d4a72', red ? '#700a14' : '#2a1232', red ? '#ffe08a' : '#e49ac6');
  const gr = g.createRadialGradient(-12, -14, 4, 0, 4, 46);
  gr.addColorStop(0, red ? '#ffd5c0' : '#ffe0ee'); gr.addColorStop(.35, red ? '#ff2d2d' : '#ff6f9f'); gr.addColorStop(1, red ? '#8a0010' : '#c2255c');
  g.fillStyle = gr;
  g.beginPath();
  g.moveTo(0, 36);
  g.bezierCurveTo(-52, 4, -40, -36, -18, -33);
  g.bezierCurveTo(-8, -32, -2, -24, 0, -17);
  g.bezierCurveTo(2, -24, 8, -32, 18, -33);
  g.bezierCurveTo(40, -36, 52, 4, 0, 36);
  g.fill();
  g.strokeStyle = '#fff3'; g.lineWidth = 4; g.stroke();
  if (red) { g.fillStyle = '#ffe08a'; g.fillRect(-4, -12, 8, 28); g.fillRect(-14, -2, 28, 8); }
  g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(-20, -19, 8, 5, -.7, 0, 7); g.fill();
}
function drawBagua(g) {
  gemBase(g, '#1f78d8', '#06173f', '#6fd6ff');
  g.strokeStyle = '#a9ecff'; g.lineWidth = 4; g.shadowColor = '#4fd0ff'; g.shadowBlur = 8;
  const tri = [[1, 1, 1], [0, 1, 1], [1, 0, 1], [0, 0, 1], [0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0]];
  tri.forEach((t, i) => {
    g.save(); g.rotate(i * Math.PI / 4);
    t.forEach((solid, k) => {
      const y = -31 - k * 7;
      g.beginPath();
      if (solid) { g.moveTo(-10, y); g.lineTo(10, y); }
      else { g.moveTo(-10, y); g.lineTo(-3, y); g.moveTo(3, y); g.lineTo(10, y); }
      g.stroke();
    });
    g.restore();
  });
  g.shadowBlur = 0;
  const R = 23;
  g.fillStyle = '#eafaff'; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill();
  g.fillStyle = '#0b62c4'; g.beginPath();
  g.arc(0, 0, R, -Math.PI / 2, Math.PI / 2);
  g.arc(0, R / 2, R / 2, Math.PI / 2, -Math.PI / 2);
  g.arc(0, -R / 2, R / 2, Math.PI / 2, -Math.PI / 2, true);
  g.fill();
  g.beginPath(); g.arc(0, -R / 2, 4, 0, 7); g.fill();
  g.fillStyle = '#eafaff'; g.beginPath(); g.arc(0, R / 2, 4, 0, 7); g.fill();
}
function drawGold(g) {
  gemBase(g, '#7a5a1e', '#2b1c05', '#ffd86b');
  const gr = g.createLinearGradient(-35, -35, 35, 35);
  gr.addColorStop(0, '#fff6b8'); gr.addColorStop(.45, '#ffc728'); gr.addColorStop(1, '#a86a00');
  g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 40, 0, 7); g.fill();
  g.strokeStyle = '#7a4c00'; g.lineWidth = 3; g.stroke();
  g.beginPath(); g.arc(0, 0, 32, 0, 7); g.stroke();
  g.fillStyle = '#3a2604'; g.fillRect(-10, -10, 20, 20);
  g.strokeRect(-12, -12, 24, 24);
  g.fillStyle = '#7a4c00'; g.font = 'bold 15px serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  [['天', 0, -22], ['寶', 0, 22], ['通', 22, 0], ['元', -22, 0]].forEach(([ch, x, y]) => g.fillText(ch, x, y));
}
function drawBook(g) {
  gemBase(g, '#3f6b55', '#0c231b', '#8fe0b4');
  g.save(); g.rotate(-.12);
  g.fillStyle = '#f3e3bd'; g.fillRect(-27, -33, 60, 72);
  g.fillStyle = '#8b4a23'; g.fillRect(-33, -38, 60, 72);
  g.fillStyle = '#5c2c12'; g.fillRect(-33, -38, 11, 72);
  g.strokeStyle = '#ffd27a'; g.lineWidth = 2.5; g.strokeRect(-17, -31, 38, 58);
  g.beginPath(); g.arc(2, -2, 13, 0, 7); g.stroke();
  g.beginPath();
  for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * 4 * Math.PI / 5; g.lineTo(2 + Math.cos(a) * 13, -2 + Math.sin(a) * 13); }
  g.closePath(); g.stroke();
  g.restore();
}
function buildSprites() {
  sprites['0'] = makeSprite(g => drawSword(g, false));
  sprites['0r'] = makeSprite(g => drawSword(g, true));
  sprites['1'] = makeSprite(g => drawHeart(g, false));
  sprites['1r'] = makeSprite(g => drawHeart(g, true));
  sprites['2'] = makeSprite(drawBagua);
  sprites['3'] = makeSprite(drawGold);
  sprites['4'] = makeSprite(drawBook);
}
/* Canvas phụ có thể bị trình duyệt xóa trắng khi card đồ họa quá tải (mất ngữ cảnh 2D) — khi đó bàn cờ mất hết ô.
   Vì vậy mỗi hình vẽ xong được chép sang ảnh thường (không bị xóa); trong lúc ảnh chưa tải xong thì dùng tạm canvas. */
const spriteURLs = {};
/** Chép canvas sang ảnh thường ở nền (toBlob mã hóa ngoài luồng chính, không làm giật khung hình). */
function keepSprite(map, key, canvas) {
  if (!canvas.toBlob) return;
  canvas.toBlob(b => {
    if (!b) return;
    const img = new Image();
    img.onload = () => { if (map.get(key) === canvas) map.set(key, img); };
    img.src = URL.createObjectURL(b);
  });
}
function stabilize(store, key, canvas) {
  const url = canvas.toDataURL(), img = new Image();
  img.onload = () => { store[key] = img; };
  img.src = url;
  return url;
}
const _buildSprites = buildSprites;
buildSprites = function () {
  _buildSprites();
  for (const k of Object.keys(sprites)) spriteURLs[k] = stabilize(sprites, k, sprites[k]);
};
const spriteURL = key => spriteURLs[key] || sprites[key].toDataURL();

/* Hiệu ứng gọn: người chơi tự bật, hoặc mặc định trên iPhone/iPad (máy yếu, dễ quá tải đồ họa). */
const IS_IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const fxLiteWanted = () => typeof S !== 'undefined' && S && (S.fxLite != null ? S.fxLite : IS_IOS);

/* ----- Lớp hiệu ứng toàn màn hình ----- */
const FX = {
  cv: null, g: null, parts: [], items: [], shake: 0, frame: 0, lite: false, avg: 1 / 60,
  init() {
    this.cv = document.getElementById('fx');
    this.g = this.cv.getContext('2d');
    const rs = () => { this.cv.width = innerWidth; this.cv.height = innerHeight; };
    addEventListener('resize', rs); rs();
    let last = performance.now();
    const loop = now => {
      const raw = (now - last) / 1000, dt = Math.min(0.05, raw); last = now;
      // tự giảm chi tiết khi máy không kịp 40 khung/giây, tăng lại khi đã mượt
      this.avg += (Math.min(0.1, raw) - this.avg) * 0.05;
      if (fxLiteWanted()) this.lite = true;
      else if (!this.lite && this.avg > 1 / 40) this.lite = true;
      else if (this.lite && this.avg < 1 / 56) this.lite = false;
      this.frame++;
      this.update(dt);
      // bàn cờ dùng bước thời gian thật (tối đa 0,12s): máy lag thì ô vẫn rơi bù kịp, không để bàn cờ trống
      if (typeof Battle !== 'undefined' && Battle.cur) Battle.cur.draw(Math.min(0.12, raw), now / 1000);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  },
  clear() { this.parts = []; this.items = []; },
  burst(x, y, color, n = 8, speed = 160, size = 3) {
    if (this.parts.length > (this.lite ? 250 : 600)) return;
    if (this.lite) n = Math.ceil(n / 2);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = speed * (0.3 + Math.random());
      this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, life: 0.4 + Math.random() * 0.4, t: 0, color, size: size * (0.5 + Math.random()) });
    }
  },
  add(item) { item.t = 0; this.items.push(item); return item; },
  text(x, y, str, color = '#fff', size = 20) {
    const texts = this.items.filter(it => it.type === 'text');
    if (texts.length >= 12) this.items.splice(this.items.indexOf(texts[0]), 1);
    this.add({ type: 'text', x: x + (Math.random() * 30 - 15), y, str, color, size, dur: 1.1 }); },
  ring(x, y, color, r = 60, dur = 0.45) { this.add({ type: 'ring', x, y, color, r, dur }); },
  beam(x1, y1, x2, y2, color, width = 14) { this.add({ type: 'beam', x1, y1, x2, y2, color, width, dur: 0.35 }); },
  orb(x1, y1, x2, y2, color, size = 14, dur = 0.45, arc = 80) { this.add({ type: 'orb', x1, y1, x2, y2, color, size, dur, arc }); },
  bolt(points, color = '#c9a0ff', dur = 0.55, width = 4) {
    const jag = [];
    for (let i = 0; i < points.length - 1; i++) {
      const [ax, ay] = points[i], [bx, by] = points[i + 1];
      for (let k = 0; k < 3; k++) {
        const f = k / 3, j = k ? 11 : 4;
        jag.push([ax + (bx - ax) * f + (Math.random() - .5) * j, ay + (by - ay) * f + (Math.random() - .5) * j]);
      }
    }
    jag.push(points[points.length - 1]);
    this.add({ type: 'bolt', pts: jag, color, dur, width });
  },
  /* Chớp màn hình và dòng tên chiêu: luôn chỉ có một cái, cái mới thay cái cũ (chồng nhiều lớp sẽ che mất bàn cờ). */
  flash(color, dur = 0.35) {
    if (this.items.some(it => it.type === 'flash' && it.t < 0.25)) return;
    this.items = this.items.filter(it => it.type !== 'flash');
    this.add({ type: 'flash', color, dur });
  },
  banner(str, color) { this.items = this.items.filter(it => it.type !== 'banner'); this.add({ type: 'banner', str, color, dur: 1.0 }); },
  // đã bỏ rung lắc màn hình (dịch cả trang mỗi khung gây giật/lag trên điện thoại)
  quake() {},
  update(dt) {
    const g = this.g;
    g.clearRect(0, 0, this.cv.width, this.cv.height);
    if (this.shake > 0.2) {
      const app = document.getElementById('app');
      app.style.transform = `translate(${(Math.random() - .5) * this.shake}px,${(Math.random() - .5) * this.shake}px)`;
      this.shake *= Math.pow(0.02, dt);
    } else if (this.shake) { this.shake = 0; document.getElementById('app').style.transform = ''; }

    g.save();
    this.items = this.items.filter(it => (it.t += dt) < it.dur);
    for (const it of this.items) {
      const p = it.t / it.dur;
      g.globalCompositeOperation = 'source-over';
      g.globalAlpha = 1; g.shadowBlur = 0;
      if (it.type === 'draw') {
        g.save(); it.fn(g, it.t); g.restore();
      } else if (it.type === 'text') {
        g.globalAlpha = p > .7 ? (1 - p) / .3 : 1;
        g.font = `900 ${it.size}px "Noto Serif", Georgia, serif`;
        g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = '#12081f';
        g.strokeText(it.str, it.x, it.y - p * 50);
        g.fillStyle = it.color; g.fillText(it.str, it.x, it.y - p * 50);
      } else if (it.type === 'ring') {
        g.globalCompositeOperation = 'lighter';
        g.globalAlpha = 1 - p; g.strokeStyle = it.color; g.lineWidth = 10 * (1 - p) + 1;
        g.beginPath(); g.arc(it.x, it.y, it.r * (0.2 + p), 0, 7); g.stroke();
      } else if (it.type === 'beam') {
        g.globalCompositeOperation = 'lighter';
        g.globalAlpha = 1 - p; g.strokeStyle = it.color;
        for (const w of [it.width * 1.8, it.width, it.width / 3]) {
          if (w > it.width) { g.globalAlpha = (1 - p) * 0.3; g.lineWidth = w; g.beginPath(); g.moveTo(it.x1, it.y1); g.lineTo(it.x2, it.y2); g.stroke(); g.globalAlpha = 1 - p; continue; }
          g.lineWidth = w * (1 - p) + 1;
          g.beginPath(); g.moveTo(it.x1, it.y1); g.lineTo(it.x2, it.y2); g.stroke();
          g.strokeStyle = '#fff';
        }
      } else if (it.type === 'orb') {
        const x = it.x1 + (it.x2 - it.x1) * p, y = it.y1 + (it.y2 - it.y1) * p - Math.sin(p * Math.PI) * it.arc;
        g.globalCompositeOperation = 'lighter';
        const gr = g.createRadialGradient(x, y, 0, x, y, it.size * 2);
        gr.addColorStop(0, '#fff'); gr.addColorStop(.35, it.color); gr.addColorStop(1, 'transparent');
        g.fillStyle = gr; g.beginPath(); g.arc(x, y, it.size * 2, 0, 7); g.fill();
        if (this.frame % 2) this.burst(x, y, it.color, 1, 50, it.size / 4);
      } else if (it.type === 'bolt') {
        g.globalCompositeOperation = 'lighter';
        const shown = Math.max(2, Math.ceil(it.pts.length * Math.min(1, p * 2.5)));
        g.globalAlpha = p > .6 ? (1 - p) / .4 : 1;
        for (const [w, c] of [[it.width * 4, it.color + '55'], [it.width * 2, it.color], [it.width * .6, '#fff']]) {
          g.lineWidth = w; g.strokeStyle = c; g.beginPath();
          for (let i = 0; i < shown; i++) g.lineTo(it.pts[i][0], it.pts[i][1]);
          g.stroke();
        }
      } else if (it.type === 'flash') {
        g.globalAlpha = (1 - p) * 0.18; g.fillStyle = it.color; g.fillRect(0, 0, this.cv.width, this.cv.height);
      } else if (it.type === 'banner') {
        const a = p < .15 ? p / .15 : p > .75 ? (1 - p) / .25 : 1;
        const y = Math.max(26, this.cv.height * 0.035);   // sát mép trên, không đè lên bàn cờ
        g.globalAlpha = a * .75; g.fillStyle = '#0b0618'; g.fillRect(0, y - 22, this.cv.width, 44);
        g.globalAlpha = a; g.font = '900 24px "Noto Serif", Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.lineWidth = 6; g.strokeStyle = '#0b0618'; g.strokeText(`✦ ${it.str} ✦`, this.cv.width / 2 + (1 - a) * 60, y);
        g.fillStyle = it.color;
        g.fillText(`✦ ${it.str} ✦`, this.cv.width / 2 + (1 - a) * 60, y);
        g.textBaseline = 'alphabetic';
      }
    }
    g.globalCompositeOperation = 'lighter';
    g.shadowBlur = 0;
    this.parts = this.parts.filter(q => (q.t += dt) < q.life);
    for (const q of this.parts) {
      q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 220 * dt;
      g.globalAlpha = 1 - q.t / q.life; g.fillStyle = q.color;
      g.fillRect(q.x - q.size, q.y - q.size, q.size * 2, q.size * 2);
    }
    g.restore();
  },
};

/* ----- Âm thanh tổng hợp ----- */
const SFX = {
  ctx: null, last: {},
  tone(freq, dur = 0.12, type = 'triangle', vol = 0.08, slide = 0) {
    if (!S || !S.sound) return;
    try {
      this.ctx = this.ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (this.ctx.state === 'suspended') this.ctx.resume();
      const t = this.ctx.currentTime, o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t);
      if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g); g.connect(this.ctx.destination); o.start(t); o.stop(t + dur);
    } catch (e) { /* không có âm thanh */ }
  },
  match(combo) { this.tone(420 + combo * 70, 0.14, 'triangle', 0.07, 220); },
  boom() { this.tone(140, 0.3, 'sawtooth', 0.09, -100); },
  skill() { this.tone(260, 0.5, 'sine', 0.12, 700); },
  win() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => this.tone(f, 0.3, 'triangle', 0.1), i * 130)); },
  lose() { [330, 262, 196].forEach((f, i) => setTimeout(() => this.tone(f, 0.4, 'sine', 0.1), i * 200)); },
  notes(list, gap, dur, type = 'triangle', vol = 0.09) { list.forEach((f, i) => setTimeout(() => this.tone(f, dur, type, vol), i * gap)); },
  /** Nâng cấp: cộng càng cao hợp âm càng dài và cao. */
  upgrade(plus) {
    this.tone(180, 0.25, 'sawtooth', 0.07, 400);
    this.notes([523, 659, 784, 988, 1175, 1319, 1568].slice(0, 3 + Math.floor(plus / 3)).map(f => f * (1 + plus * 0.03)), 75, 0.25);
    if (plus >= 7) setTimeout(() => this.notes([2093, 2637, 3136, 2637, 3136, 4186], 60, 0.2, 'sine', 0.05), 450);
  },
  /** Đồ hiếm rơi ra: 1 Sử Thi · 2 Truyền Thuyết / đồ bộ · 3 Chí Tôn. */
  rare(level) {
    if (level >= 3) { this.tone(80, 1.2, 'sawtooth', 0.1, 300); this.notes([523, 784, 1047, 1319, 1568, 2093, 2637, 3136], 110, 0.6); this.notes([1568, 2093, 2637, 3136, 4186], 190, 0.5, 'sine', 0.06); }
    else if (level === 2) this.notes([659, 880, 1109, 1319, 1760], 100, 0.4);
    else this.notes([587, 784, 988], 90, 0.3);
  },
};

// iPhone/Safari chỉ cho phát tiếng sau khi người chơi chạm màn hình: mở khóa âm thanh ở lần chạm đầu
addEventListener('pointerdown', function unlock() {
  try { SFX.ctx = SFX.ctx || new (window.AudioContext || window.webkitAudioContext)(); SFX.ctx.resume(); } catch (e) { /* bỏ qua */ }
  removeEventListener('pointerdown', unlock);
}, { once: true });
