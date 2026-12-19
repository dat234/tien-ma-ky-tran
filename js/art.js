'use strict';
/* ===== TRANH VẼ VECTOR: tướng, quái, boss, trang bị (tự vẽ, không dùng ảnh ngoài) =====
   Muốn dùng ảnh riêng: bỏ ảnh vào thư mục assets/ rồi khai báo trong CUSTOM_ART, ví dụ
     const CUSTOM_ART = { fire: 'assets/diep-viem.png', 'Lang Vương Hắc Nha': 'assets/lang-vuong.png', sword_4_0: 'assets/hien-vien.png' };
   Khóa là mã tướng (fire/ice/thunder), tên quái, hoặc mã trang bị. */
const CUSTOM_ART = {};

const artCache = new Map();
/* Hình SVG vẽ lại rất tốn trên máy yếu (iPhone 8): chuyển dần sang ảnh PNG ở nền, lần vẽ sau dùng ảnh PNG. */
(() => {
  const set = artCache.set.bind(artCache), queue = [], ready = [];
  let loading = 0, timer = 0;
  // 1) nạp hình SVG (trình duyệt giải mã ở nền), 2) mỗi nhịp chép vài hình sang PNG, tối đa ~8ms để không giật
  function pump() {
    timer = 0;
    while (loading < 4 && queue.length) {
      const [key, url] = queue.pop(), img = new Image();   // hình mới yêu cầu (đang hiện trên màn) làm trước
      loading++;
      img.onload = () => { loading--; ready.push([key, url, img]); kick(); };
      img.onerror = () => { loading--; kick(); };
      img.src = url;
    }
    const t0 = performance.now();
    while (ready.length && performance.now() - t0 < 8) {
      const [key, url, img] = ready.shift();
      if (artCache.get(key) !== url) continue;
      try {
        // chân dung 240px, biểu tượng đồ 132px; bản đồ và cảnh giữ đúng khổ (tối đa 2400px) để không bị mờ
        const nw = img.naturalWidth || 132, nh = img.naturalHeight || 132, small = key.includes('|') ? 240 : nw <= 200 && nh <= 200 ? 132 : 0;
        const k = small ? small / Math.max(nw, nh) : Math.min(1, 2400 / Math.max(nw, nh)), c = document.createElement('canvas');
        c.width = Math.round(nw * k); c.height = Math.round(nh * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        set(key, c.toDataURL('image/png'));
      } catch (e) { queue.length = 0; ready.length = 0; return; }   // trình duyệt không cho chép SVG: giữ hình SVG
    }
    if (ready.length || queue.length) kick();
  }
  const kick = () => { if (!timer) timer = setTimeout(pump, 40); };
  artCache.set = (key, url) => {
    set(key, url);
    if (typeof url === 'string' && url.startsWith('data:image/svg')) { queue.push([key, url]); kick(); }
    return artCache;
  };
})();
const svgURL = (body, defs = '') => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200"><defs>${defs}</defs>${body}</svg>`);

/* ----- hình cơ bản ----- */
const P = (d, fill, stroke = '#120a1e', sw = 2.5, extra = '') => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
const C = (x, y, r, fill, extra = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
const E = (x, y, rx, ry, fill, extra = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`;
const mirror = s => `<g>${s}</g><g transform="translate(200 0) scale(-1 1)">${s}</g>`;
const LG = (id, c1, c2, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>`;
const RG = (id, c1, c2, o2 = 1) => `<radialGradient id="${id}"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}" stop-opacity="${o2}"/></radialGradient>`;
/* Biểu cảm đang vẽ: calm (bình thường) · fierce (tung chiêu) · hurt (trúng đòn) · tired (yếu máu) · happy (thắng) */
let MOOD = 'calm';
const MOODS = ['calm', 'fierce', 'hurt', 'tired', 'happy'];
function eye(x, y, color, r = 7) {
  const glow = C(x, y, r * 2.2, color, `opacity="${MOOD === 'fierce' ? .5 : .28}"`);
  if (MOOD === 'hurt') return glow + P(`M${x - r} ${y - r * .8} L${x + r * .9} ${y} L${x - r} ${y + r * .8}`, 'none', color, r * .45);
  if (MOOD === 'happy') return glow + P(`M${x - r} ${y + r * .3} Q${x} ${y - r} ${x + r} ${y + r * .3}`, 'none', color, r * .42);
  const ball = E(x, y, r, r * .72, color) + E(x, y, r * .22, r * .66, '#140409') + C(x - r * .35, y - r * .3, r * .22, '#fff');
  if (MOOD === 'tired') return glow + ball + P(`M${x - r * 1.15} ${y + r * .1} Q${x} ${y - r * 1.3} ${x + r * 1.15} ${y + r * .1}Z`, '#120a1e', '#120a1e', 1);
  if (MOOD === 'fierce') return glow + ball + P(`M${x - r * 1.7} ${y - r * 1.7} L${x + r * 1.3} ${y - r * .65}`, 'none', '#120a1e', r * .55);
  return glow + ball;
}
/** Dấu hiệu cảm xúc vẽ đè lên chân dung. */
function moodMarks() {
  switch (MOOD) {
    case 'fierce': return `<g transform="translate(152 46)">${[0, 90, 180, 270].map(a => `<path d="M4 -10 Q10 -4 4 -2" transform="rotate(${a})" fill="none" stroke="#ff2a3a" stroke-width="5" stroke-linecap="round"/>`).join('')}</g>`;
    case 'hurt': return P('M150 40 l6 12 13 -4 -8 11 10 9 -13 1 -2 13 -7 -11 -12 6 5 -12 -11 -7 13 -3Z', '#ffe24a', '#ff6a1f', 2) + P('M136 66 Q143 78 136 83 Q129 78 136 66Z', '#bfe8ff', '#3a7ac0', 1.5);
    case 'tired': return P('M62 30 V48 M76 26 V46 M90 24 V42', 'none', '#7a5ac8', 3, 'opacity=".75"') + P('M138 64 Q145 76 138 81 Q131 76 138 64Z M150 80 Q155 88 150 92 Q145 88 150 80Z', '#bfe8ff', '#3a7ac0', 1.5);
    case 'happy': return ['M152 40 l3 9 9 3 -9 3 -3 9 -3 -9 -9 -3 9 -3Z', 'M40 52 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2Z', 'M166 74 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2Z'].map(d => P(d, '#fff6a8', '#ffb02a', 1.5)).join('');
    default: return '';
  }
}

const PALETTE = {
  fire:    { a: '#ff8a3d', b: '#8f1d12', dark: '#2c0a0a', glow: '#ffb347', eye: '#ffe066' },
  ice:     { a: '#9fe3ff', b: '#1d5f9e', dark: '#081a33', glow: '#7fe0ff', eye: '#b8fbff' },
  thunder: { a: '#c79bff', b: '#47208a', dark: '#150930', glow: '#c58bff', eye: '#fff27a' },
};

function backdrop(p, rank) {
  let rays = '';
  for (let i = 0; i < 24; i++) {
    const a = i * Math.PI / 12;
    rays += `<path d="M100 100 L${100 + Math.cos(a - .06) * 140} ${100 + Math.sin(a - .06) * 140} L${100 + Math.cos(a + .06) * 140} ${100 + Math.sin(a + .06) * 140} Z" fill="${p.glow}" opacity="${rank === 'boss' ? .2 : .08}"/>`;
  }
  let runes = '';
  '乾兌離震巽坎艮坤'.split('').forEach((ch, i) => {
    const a = i * Math.PI / 4;
    runes += `<text x="${100 + Math.cos(a) * 84}" y="${105 + Math.sin(a) * 84}" font-size="13" text-anchor="middle" fill="${p.glow}" opacity=".7" font-family="serif">${ch}</text>`;
  });
  return `<rect width="200" height="200" fill="url(#bg)"/>${rays}
    <circle cx="100" cy="100" r="73" fill="none" stroke="${p.glow}" stroke-width="1.5" opacity=".5"/>
    <circle cx="100" cy="100" r="95" fill="none" stroke="${rank === 'boss' ? '#ffd778' : p.glow}" stroke-width="${rank === 'boss' ? 4 : 1.5}" opacity=".6"/>${runes}`;
}
function particles(p, el, seed) {
  let s = '';
  for (let i = 0; i < 14; i++) {
    const x = (seed * 37 + i * 53) % 180 + 10, y = (seed * 91 + i * 71) % 180 + 10, r = 2 + (i % 3);
    if (el === 'ice') s += `<path d="M${x - r * 2} ${y}h${r * 4}M${x} ${y - r * 2}v${r * 4}M${x - r} ${y - r}l${r * 2} ${r * 2}M${x + r} ${y - r}l${-r * 2} ${r * 2}" stroke="#e8fbff" stroke-width="1.2" opacity=".75"/>`;
    else if (el === 'thunder') s += `<path d="M${x} ${y - r * 3}l${-r} ${r * 3}h${r}l${-r} ${r * 3}" fill="none" stroke="#e6d0ff" stroke-width="1.5" opacity=".7"/>`;
    else if (el !== 'fire') s += `<circle cx="${x}" cy="${y}" r="${r}" fill="${p.eye}" opacity=".75"/><circle cx="${x}" cy="${y}" r="${r * 2.4}" fill="${p.glow}" opacity=".2"/>`;
    else s += `<path d="M${x} ${y - r * 2.5}q${r * 1.6} ${r * 2} 0 ${r * 3.2}q${-r * 1.6} ${-r * 1.2} 0 ${-r * 3.2}" fill="${i % 2 ? '#ffd45e' : '#ff7a2b'}" opacity=".8"/>`;
  }
  return s;
}

/* ----- Tướng ----- */
function animeFace(skin, iris) {
  const head = P('M70 78 Q70 50 100 50 Q130 50 130 78 Q130 108 100 124 Q70 108 70 78Z', skin, '#6b3a35', 1.8);
  const nose = P('M100 90 L97 101 L101 102', 'none', '#b07560', 1.4);
  const open = (w = 6) => E(86, 87, 6.5, w, '#fff') + C(87, 87.5, 4.8, iris) + C(87, 88, 2.2, '#1a0d1a') + C(85, 85, 1.7, '#fff');
  const blush = mirror(E(79, 99, 6, 3, '#ff7a8a', 'opacity=".45"'));
  switch (MOOD) {
    case 'fierce': return head + mirror(P('M76 76 L96 84', 'none', '#2a1520', 4.2) + E(86, 89, 6.5, 4.2, '#fff') + C(87, 89, 4.4, iris) + C(87, 89, 7, iris, 'opacity=".35"') + C(87, 89, 2, '#1a0d1a'))
      + nose + P('M90 106 Q100 103 110 106 Q108 120 100 121 Q92 120 90 106Z', '#5a1020', '#3a0a14', 1.6) + P('M92 107.5 H108', 'none', '#fff', 2.4);
    case 'hurt': return head + mirror(P('M77 76 Q86 81 95 77', 'none', '#2a1520', 3.2) + P('M80 83 L92 88 L80 93', 'none', '#2a1520', 3))
      + nose + P('M90 107 H110 V115 H90Z', '#fff', '#6b2a2a', 1.8) + P('M90 111 H110 M95 107 V115 M100 107 V115 M105 107 V115', 'none', '#9a4a4a', 1);
    case 'tired': return head + mirror(P('M77 80 Q86 78 95 83', 'none', '#2a1520', 3) + E(86, 89, 6.5, 4.4, '#fff') + C(87, 90, 4.2, iris) + C(87, 90, 2, '#1a0d1a')
      + P('M79 86 Q86 83 93 86', 'none', '#2a1520', 2.8) + P('M80 96 Q86 98 92 96', 'none', '#8a6a8a', 1.4))
      + nose + E(100, 112, 3.6, 3, '#5a1020');
    case 'happy': return head + mirror(P('M77 76 Q86 71 95 76', 'none', '#2a1520', 3) + P('M80 89 Q86 82 92 89', 'none', '#2a1520', 3.2)) + blush
      + nose + P('M89 106 Q100 108 111 106 Q108 119 100 119 Q92 119 89 106Z', '#7a1a2a', '#4a0a14', 1.6) + E(100, 115, 5, 2.6, '#ff8a9a');
    default: return head + mirror(P('M77 80 Q86 74 95 79', 'none', '#2a1520', 3.2) + open())
      + nose + P('M92 110 Q100 113 108 110', 'none', '#a4424a', 2.4);
  }
}
const HERO_ART = {
  fire: () => ({
    defs: LG('robe', '#e8432a', '#5c0d12') + LG('hair', '#4a1c1c', '#140608') + LG('blade', '#fff4c2', '#ff5a1f'),
    body: P('M150 14 L162 22 L62 168 L50 160 Z', 'url(#blade)', '#ffd778', 2)
      + P('M52 70 Q40 20 100 28 Q164 22 150 90 Q168 130 156 168 L132 120 L68 120 L44 160 Q38 110 52 70Z', 'url(#hair)')
      + P('M28 200 Q34 138 78 122 L122 122 Q166 138 172 200Z', 'url(#robe)')
      + P('M78 122 L100 168 L122 122 L112 120 L100 142 L88 120Z', '#fff0d0')
      + mirror(P('M30 196 Q36 150 66 132 L80 140 Q56 158 52 200Z', '#a81c18', '#ffd778', 2.5) + P('M78 122 L100 170 L100 200', 'none', '#ffd778', 4))
      + P('M88 110 L88 128 Q100 136 112 128 L112 110Z', '#f1c4a4', 'none')
      + animeFace('#f9d3b4', '#e2541f')
      + P('M68 82 Q62 40 102 40 Q142 40 132 86 Q128 62 112 56 Q112 68 96 74 Q102 64 100 58 Q86 74 70 70Z', 'url(#hair)')
      + P('M86 42 Q82 14 100 12 Q118 14 114 42Z', 'url(#hair)')
      + P('M84 40 L90 28 L100 36 L110 28 L116 40 Q100 34 84 40Z', '#ffcb4a', '#7a3d00', 1.8) + C(100, 36, 4, '#ff3b2f')
      + P('M96 62 q4 -9 4 -9 q6 7 0 13 q-4 -1 -4 -4Z', '#ff5a1f', 'none'),
  }),
  ice: () => ({
    defs: LG('robe', '#d9f6ff', '#3f86c4') + LG('hair', '#f2fbff', '#7fb4e6') + LG('ice', '#ffffff', '#58c8ff'),
    body: `<path d="M158 24 Q198 100 150 178" fill="none" stroke="url(#ice)" stroke-width="7" stroke-linecap="round"/><path d="M158 24 L150 178" stroke="#e8fbff" stroke-width="1.5"/>`
      + P('M56 70 Q52 26 100 28 Q148 26 144 70 Q156 130 178 178 Q146 168 136 140 L64 140 Q54 172 20 182 Q46 130 56 70Z', 'url(#hair)', '#3d6c9c')
      + P('M36 200 Q44 140 80 124 L120 124 Q156 140 164 200Z', 'url(#robe)', '#1d4f80')
      + P('M80 124 L100 160 L120 124 L110 122 L100 138 L90 122Z', '#fff', '#1d4f80', 1.5)
      + mirror(P('M44 190 Q50 152 74 134 Q70 168 76 200 L48 200Z', '#ffffffaa', '#58a8e0', 2))
      + P('M64 172 Q100 188 136 172', 'none', '#2f6fb0', 6) + C(100, 180, 6, '#aef0ff', 'stroke="#1d4f80" stroke-width="2"')
      + P('M89 110 L89 128 Q100 134 111 128 L111 110Z', '#fbdccb', 'none')
      + animeFace('#fde6d8', '#2e9fe0')
      + P('M68 84 Q60 38 100 38 Q140 38 132 84 Q124 56 104 52 Q104 70 84 76 Q92 64 90 58 Q76 66 68 84Z', 'url(#hair)', '#3d6c9c')
      + mirror(P('M70 70 Q60 116 72 148 Q62 130 62 96Z', 'url(#hair)', '#3d6c9c', 1.5) + P('M68 52 L40 36 M66 58 L38 56', 'none', '#bfeaff', 3) + C(40, 36, 4, '#e8fbff') + C(38, 56, 3, '#7fe0ff'))
      + P('M100 32 L108 46 L100 58 L92 46Z', 'url(#ice)', '#1d5f9e', 1.8),
  }),
  thunder: () => ({
    defs: LG('robe', '#6a39c9', '#1a0a3a') + LG('hair', '#efe3ff', '#8a63d8') + RG('orb', '#ffffff', '#b57bff'),
    body: P('M164 40 L156 200', 'none', '#6d4a26', 7) + C(165, 36, 24, '#b57bff', 'opacity=".35"') + C(165, 36, 14, 'url(#orb)') + P('M148 38 Q148 14 166 12 M182 34 Q184 58 166 62', 'none', '#ffd778', 4)
      + P('M42 108 Q36 30 100 20 Q164 30 158 108 Q150 140 100 142 Q50 140 42 108Z', 'url(#robe)', '#ffd778', 3)
      + P('M24 200 Q36 138 74 124 L126 124 Q164 138 176 200Z', 'url(#robe)')
      + mirror(P('M74 124 L96 160 L90 200', 'none', '#ffd778', 3.5) + P('M44 170 l14 -8 -4 12 14 -6', 'none', '#fff27a', 2.5))
      + P('M60 96 Q56 46 100 44 Q144 46 140 96 Q132 128 100 132 Q68 128 60 96Z', '#12062a', 'none')
      + animeFace('#e9c3a6', '#8b4dff')
      + P('M66 82 L60 54 L78 62 L80 40 L96 56 L108 36 L114 58 L136 46 L132 84 Q122 62 108 62 L110 74 L96 62 Q84 74 66 82Z', 'url(#hair)', '#3a1d73')
      + P('M70 100 Q84 96 98 112 L102 112 Q116 96 130 100 Q124 128 100 132 Q76 128 70 100Z', '#2b1458', '#b57bff', 2)
      + mirror(C(87, 87.5, 8, '#c58bff', 'opacity=".4"'))
      + P('M100 156 l-9 18 h8 l-5 16 16 -22 h-8 l6 -12Z', '#fff27a', '#7a5a00', 1.5),
  }),
};

/* ----- Quái ----- */
const horns = (c1, c2, spread = 0) => mirror(P(`M76 66 Q${40 - spread} ${52 - spread} ${40 - spread} ${12 - spread / 2} Q58 38 90 50Z`, c1) + P(`M54 44 l8 -6 M62 52 l8 -7`, 'none', c2, 2));
const fangs = (y = 138) => mirror(P(`M86 ${y} L90 ${y + 18} L95 ${y + 2}Z`, '#fff8e6', '#5a3d2a', 1.5));
const shoulders = p => mirror(P('M12 200 Q12 142 66 140 L82 170 L60 200Z', 'url(#skin)') + P('M30 150 L18 120 L48 144Z M52 142 L50 114 L68 142Z', '#e8d8b0') + C(46, 168, 8, p.eye));

const CREATURES = {
  wolf: p => shoulders(p) + mirror(P('M66 80 L40 20 L90 56Z', 'url(#skin)') + P('M62 70 L50 36 L80 58Z', p.a, 'none'))
    + P('M100 44 Q146 48 150 96 L170 112 L146 116 L158 138 L128 134 L118 168 L100 180 L82 168 L72 134 L42 138 L54 116 L30 112 L50 96 Q54 48 100 44Z', 'url(#skin)')
    + P('M82 112 L100 100 L118 112 L116 150 L100 168 L84 150Z', '#e8e0ee')
    + P('M88 120 Q100 112 112 120 L100 134Z', '#1a0d14') + P('M84 148 Q100 158 116 148 L100 172Z', '#5a0d18') + fangs(148)
    + mirror(P('M64 82 L94 96 L90 102 L66 94Z', '#12060e', 'none') + eye(78, 94, p.eye, 8)) + P('M92 56 L100 84 L108 56', 'none', p.eye, 3),
  fox: p => mirror(P('M76 190 Q4 180 14 96 Q34 150 74 150Z', 'url(#skin)') + P('M70 196 Q8 214 6 152 Q30 184 70 170Z', p.a))
    + mirror(P('M62 90 L38 14 L94 60Z', 'url(#skin)') + P('M60 76 L48 34 L82 62Z', '#ffe7cf', 'none'))
    + P('M100 48 Q144 52 148 104 L164 116 L136 126 L100 172 L64 126 L36 116 L52 104 Q56 52 100 48Z', 'url(#skin)')
    + mirror(P('M56 112 Q80 118 100 146 L100 170 L66 128Z', '#fff4e4', 'none') + P('M66 92 Q80 86 94 102 Q78 104 66 92Z', '#14060a', 'none') + eye(80, 97, p.eye, 6))
    + C(100, 146, 6, '#1a0d14') + P('M100 66 q6 -10 0 -16 q-6 6 0 16', p.eye, 'none'),
  spider: p => mirror(['M78 100 Q40 50 14 74 L8 120', 'M76 116 Q30 92 10 140 L16 176', 'M80 132 Q40 130 34 168 L44 196', 'M86 144 Q66 164 70 196'].map(d => P(d, 'none', '#120a1e', 11) + P(d, 'none', p.b, 6)).join(''))
    + E(100, 78, 44, 46, 'url(#skin)', 'stroke="#120a1e" stroke-width="3"') + P('M100 44 L112 72 L100 100 L88 72Z', p.a) + E(100, 134, 36, 32, 'url(#skin)', 'stroke="#120a1e" stroke-width="3"')
    + mirror(eye(86, 128, p.eye, 8) + eye(72, 116, p.eye, 4.5) + eye(90, 112, p.eye, 4) + P('M86 154 Q76 176 92 184 Q88 170 96 160Z', '#f5ead0')),
  lizard: p => shoulders(p) + P('M100 14 L112 44 L130 28 L130 58 L154 50 L144 80 L56 80 L46 50 L70 58 L70 28 L88 44Z', p.a)
    + P('M100 46 Q146 48 150 88 Q148 114 126 130 L118 170 Q100 186 82 170 L74 130 Q52 114 50 88 Q54 48 100 46Z', 'url(#skin)')
    + mirror(E(68, 88, 17, 15, p.dark, 'stroke="#120a1e" stroke-width="2"') + eye(68, 88, p.eye, 10) + C(92, 156, 3, '#14060a'))
    + P('M80 140 Q100 152 120 140', 'none', '#14060a', 3) + P('M100 146 L100 188 L92 198 M100 188 L108 198', 'none', '#ff4d6a', 4)
    + [60, 74, 88].map((y, i) => C(100, y, 5 - i, p.a)).join(''),
  bat: p => mirror(P('M82 96 Q60 30 4 40 Q22 62 12 96 Q34 88 38 116 Q56 106 62 134 Q70 124 86 130Z', 'url(#skin)') + P('M82 96 L12 44 M82 104 L38 112 M84 112 L62 130', 'none', p.a, 2.5))
    + mirror(P('M76 80 L64 34 L98 68Z', 'url(#skin)')) + E(100, 112, 36, 44, 'url(#skin)', 'stroke="#120a1e" stroke-width="3"')
    + mirror(eye(86, 100, p.eye, 9)) + P('M84 126 Q100 142 116 126 Q100 134 84 126Z', '#3d0712') + fangs(128),
  oni: p => shoulders(p) + horns('#f3e2bd', '#8a6a3a')
    + P('M100 42 Q150 44 152 100 Q154 150 124 172 L100 180 L76 172 Q46 150 48 100 Q50 44 100 42Z', 'url(#skin)')
    + mirror(P('M56 80 L96 96 L92 106 L60 96Z', p.dark) + eye(76, 100, p.eye, 9) + P('M70 140 L66 108 L84 134Z', '#fff4dc'))
    + P('M88 118 Q100 106 112 118 Q106 126 100 124 Q94 126 88 118Z', p.dark) + P('M72 140 Q100 130 128 140 Q122 168 100 168 Q78 168 72 140Z', '#4a0812')
    + P('M78 141 l7 10 7 -9 8 10 8 -10 7 9 7 -10', 'none', '#fff4dc', 3) + P('M100 52 L108 70 L100 84 L92 70Z', p.eye),
  demon: p => mirror(P('M70 150 Q20 90 8 30 Q40 60 52 52 Q56 90 90 110Z', p.dark, p.a, 2)) + shoulders(p) + horns('url(#metal)', '#fff', 6)
    + P('M100 46 Q140 48 140 96 Q138 140 100 170 Q62 140 60 96 Q60 48 100 46Z', 'url(#skin)')
    + mirror(P('M66 84 L98 100 L94 104 L68 96Z', '#0d040a', 'none') + eye(80, 100, p.eye, 8) + P('M62 110 L84 126 L72 134Z', p.dark, 'none'))
    + P('M80 138 Q100 150 120 138 L112 152 L100 146 L88 152Z', '#1a0408') + fangs(140) + P('M100 54 L110 74 L100 92 L90 74Z', '#ff3355', '#ffd778', 2),
  king: p => mirror(P('M76 150 Q10 130 2 20 Q30 52 44 40 Q42 72 66 70 Q60 96 94 108Z', '#2a0716', '#ff4f7b', 2.5)) + shoulders(p)
    + mirror(P('M74 74 Q22 74 14 6 Q40 48 84 50Z', 'url(#metal)') + P('M82 58 Q58 36 66 4 Q74 34 96 48Z', 'url(#metal)'))
    + P('M100 48 Q142 50 142 98 Q140 142 100 176 Q60 142 58 98 Q58 50 100 48Z', 'url(#skin)')
    + P('M66 62 L70 28 L86 48 L100 18 L114 48 L130 28 L134 62 Q100 50 66 62Z', '#ffcb4a', '#6b3a00', 2.5) + C(100, 46, 6, '#ff1f4f')
    + mirror(P('M64 84 L98 102 L94 108 L66 96Z', '#0d0208', 'none') + eye(80, 102, '#ff2a4d', 9) + P('M64 116 Q78 128 76 150', 'none', '#ff2a4d', 3))
    + P('M78 138 Q100 154 122 138 Q114 164 100 164 Q86 164 78 138Z', '#14020a') + fangs(142) + P('M92 74 L100 90 L108 74 L100 62Z', '#ff2a4d', 'none'),
  golem: p => mirror(P('M14 200 L8 140 L34 112 L70 128 L66 200Z', 'url(#skin)') + P('M24 140 L40 156 L32 182', 'none', p.eye, 3))
    + P('M66 124 L134 124 L146 200 L54 200Z', 'url(#skin)') + P('M62 52 L96 36 L138 54 L146 102 L120 132 L78 132 L54 100Z', 'url(#skin)')
    + P('M54 100 L80 92 L78 132 M146 102 L120 94 L120 132 M96 36 L100 66', 'none', p.dark, 3)
    + mirror(P('M70 80 L94 88 L90 96 L72 92Z', p.eye, 'none') + C(82, 89, 12, p.eye, 'opacity=".35"'))
    + P('M82 112 L92 106 L100 114 L108 106 L118 112', 'none', p.eye, 3.5) + C(100, 164, 24, p.eye, 'opacity=".3"') + P('M100 146 L116 164 L100 184 L84 164Z', p.eye),
  frost: p => mirror(P('M60 130 L10 96 L40 140 L6 156 L56 164Z', '#d8f6ff', '#2a6ea8') + P('M70 96 L38 46 L82 72Z', '#d8f6ff', '#2a6ea8'))
    + P('M100 10 L116 56 L84 56Z', '#eafcff', '#2a6ea8') + E(100, 152, 52, 46, 'url(#skin)', 'stroke="#2a6ea8" stroke-width="3"')
    + C(100, 88, 40, 'url(#skin)', 'stroke="#2a6ea8" stroke-width="3"') + mirror(eye(86, 82, p.eye, 8) + P('M70 66 L96 76', 'none', '#143a5e', 4))
    + P('M80 104 l8 8 6 -7 6 8 6 -8 6 7 8 -8', 'none', '#143a5e', 3) + P('M100 134 L112 154 L100 178 L88 154Z', '#ffffff', '#2a6ea8'),
  bear: p => shoulders(p) + mirror(C(58, 56, 22, 'url(#skin)', 'stroke="#120a1e" stroke-width="3"') + C(58, 56, 10, p.b))
    + C(100, 104, 58, 'url(#skin)', 'stroke="#120a1e" stroke-width="3"') + E(100, 132, 32, 26, '#eef6ff', 'stroke="#120a1e" stroke-width="2"')
    + P('M86 118 Q100 110 114 118 L100 132Z', '#14101c') + P('M80 140 Q100 168 120 140 Q100 148 80 140Z', '#5a1020') + fangs(143)
    + mirror(P('M64 80 L94 92', 'none', '#14101c', 5) + eye(80, 94, p.eye, 7)) + P('M100 56 L106 72 L100 82 L94 72Z', p.eye),
  wraith: p => P('M100 22 Q156 28 156 100 Q160 150 186 190 Q156 176 148 196 Q132 168 120 198 Q108 172 96 198 Q82 170 70 196 Q62 172 36 192 Q48 150 44 100 Q46 28 100 22Z', 'url(#skin)', p.glow, 3, 'opacity=".93"')
    + P('M100 46 Q134 50 132 96 Q130 130 100 138 Q70 130 68 96 Q66 50 100 46Z', '#07030f', 'none')
    + mirror(eye(86, 88, p.eye, 9) + P('M52 130 Q18 120 14 92 L28 104 L26 84 L40 102 L46 90 Q50 112 66 118Z', 'url(#skin)', p.glow, 2)) + E(100, 116, 9, 13, p.glow, 'opacity=".65"'),
  dragon: p => mirror(P('M76 76 Q40 60 18 12 Q46 36 62 34 Q58 52 88 58Z', '#f6e6c0') + P('M60 104 L14 84 L42 112 L10 128 L56 134Z', p.a))
    + P('M62 150 Q46 186 70 200 L130 200 Q154 186 138 150Z', 'url(#skin)') + [166, 180, 193].map(y => P(`M78 ${y} Q100 ${y + 10} 122 ${y}`, 'none', p.a, 4)).join('')
    + P('M100 36 L122 56 Q150 66 146 100 L128 118 L130 150 Q100 176 70 150 L72 118 L54 100 Q50 66 78 56Z', 'url(#skin)')
    + P('M100 36 L110 60 L100 52 L90 60Z', p.eye) + mirror(P('M60 74 L96 92 L92 100 L64 90Z', p.dark) + eye(78, 94, p.eye, 8) + E(88, 134, 5, 3.5, '#14060a')
      + P('M80 128 Q36 130 26 164 Q18 182 6 176', 'none', p.glow, 3.5))
    + P('M76 148 Q100 160 124 148 L114 166 L100 160 L86 166Z', '#4a0812') + fangs(150),
  eagle: p => mirror(P('M78 112 Q40 40 4 30 L22 62 L6 66 L28 92 L12 100 L40 118 L26 132 Q60 140 84 142Z', 'url(#skin)') + P('M28 50 L80 118 M20 80 L80 128', 'none', p.a, 2.5))
    + P('M100 120 Q138 130 134 190 L116 178 L100 198 L84 178 L66 190 Q62 130 100 120Z', 'url(#skin)')
    + P('M100 40 Q138 44 136 92 Q134 124 100 132 Q66 124 64 92 Q62 44 100 40Z', '#f2ecff') + P('M82 44 L74 14 L96 34 L100 8 L108 34 L128 16 L118 46Z', p.a)
    + P('M82 98 Q100 86 118 98 Q118 124 100 148 Q104 126 98 120 Q82 116 82 98Z', '#ffc233', '#6b3a00', 2.5)
    + mirror(P('M66 68 L96 84', 'none', '#1a0d2a', 5) + eye(80, 84, p.eye, 7.5)),
  lion: p => { let mane = ''; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; mane += P(`M${100 + Math.cos(a - .28) * 52} ${106 + Math.sin(a - .28) * 52} Q${100 + Math.cos(a) * 104} ${106 + Math.sin(a) * 104} ${100 + Math.cos(a + .28) * 52} ${106 + Math.sin(a + .28) * 52}Z`, i % 2 ? '#ff7a1f' : '#ffc233', '#6b2200', 2); }
    return mane + C(100, 106, 56, 'url(#skin)', 'stroke="#120a1e" stroke-width="3"') + E(100, 130, 30, 24, '#ffe8c4') + P('M86 118 Q100 110 114 118 L100 132Z', '#3a1208')
      + P('M80 140 Q100 166 120 140 Q100 148 80 140Z', '#5a1020') + fangs(142) + mirror(P('M62 82 L94 96', 'none', '#3a1208', 5) + eye(78, 96, p.eye, 8)); },
  kirin: p => mirror(P('M70 100 Q20 80 10 130 Q34 112 46 124 Q22 140 26 176 Q50 140 76 142Z', p.a) + P('M74 74 Q38 62 34 26 Q50 50 66 46 Q62 60 86 62Z', '#ffd778'))
    + P('M100 2 L110 52 L90 52Z', '#fff2a8', '#7a5200') + P('M64 150 L52 200 L148 200 L136 150Z', 'url(#skin)')
    + P('M100 46 Q138 52 136 94 L124 146 Q100 172 76 146 L64 94 Q62 52 100 46Z', 'url(#skin)')
    + E(100, 142, 24, 18, '#e9dcff') + mirror(eye(80, 92, p.eye, 9) + E(91, 140, 3.5, 5, '#2a1050') + P('M90 150 Q44 148 36 186', 'none', '#fff2a8', 3))
    + [[100, 70], [88, 82], [112, 82], [100, 96]].map(([x, y]) => P(`M${x - 8} ${y} Q${x} ${y + 12} ${x + 8} ${y}`, 'none', '#fff2a8', 2.5)).join(''),
  skeleton: p => shoulders(p) + P('M58 112 Q46 40 100 36 Q154 40 142 112 L130 124 L130 150 L70 150 L70 124Z', '#eee6d2')
    + P('M52 82 Q50 24 100 22 Q150 24 148 82 L130 66 L108 72 L100 90 L92 72 L70 66Z', 'url(#metal)') + P('M100 24 Q130 -6 162 14 Q132 14 112 32Z', p.a)
    + mirror(E(80, 98, 16, 14, '#120818') + C(80, 98, 10, p.eye, 'opacity=".4"') + C(80, 98, 5, p.eye))
    + P('M100 108 L92 124 L108 124Z', '#120818') + P('M72 136 H128 M82 130 V148 M94 130 V150 M106 130 V150 M118 130 V148', 'none', '#2a1c2a', 3),
  witch: p => P('M40 200 Q46 140 80 126 L120 126 Q154 140 160 200Z', 'url(#skin)') + P('M58 80 Q42 140 54 172 L80 128 L120 128 L146 172 Q158 140 142 80Z', '#1b0d24')
    + animeFace('#d9ddc8', p.a) + P('M70 80 Q80 56 100 58 Q120 56 130 80 Q112 68 100 70 Q88 68 70 80Z', '#1b0d24')
    + P('M26 70 Q100 40 174 70 Q100 66 26 70Z', '#241038', p.glow, 3) + P('M58 62 Q82 20 134 4 Q116 20 142 60 Q100 48 58 62Z', '#241038', p.glow, 3)
    + P('M62 56 Q100 44 138 56', 'none', '#ffd778', 5) + C(100, 49, 6, p.eye) + mirror(C(87, 87.5, 7, p.eye, 'opacity=".45"')),
  construct: p => mirror(P('M10 200 L14 140 L48 126 L68 148 L60 200Z', 'url(#metal)') + C(38, 156, 9, p.eye))
    + P('M62 134 L138 134 L146 200 L54 200Z', 'url(#metal)') + P('M60 50 L100 30 L140 50 L146 108 L122 132 L78 132 L54 108Z', 'url(#metal)')
    + P('M68 76 L132 76 L124 100 L76 100Z', '#0d0818') + mirror(C(86, 88, 12, p.eye, 'opacity=".35"') + C(86, 88, 6, p.eye) + P('M54 70 L34 52 L40 84 L54 92Z', 'url(#metal)'))
    + P('M84 112 H116 M88 120 H112', 'none', p.eye, 3) + P('M100 40 L108 54 L100 66 L92 54Z', p.eye)
    + C(100, 168, 22, 'none', `stroke="${p.eye}" stroke-width="3"`) + C(100, 168, 11, p.eye),
  mage: p => P('M170 30 L160 200', 'none', '#5a3a1c', 8) + C(171, 28, 22, p.glow, 'opacity=".4"') + C(171, 28, 12, p.eye)
    + P('M30 200 Q40 134 76 120 L124 120 Q160 134 170 200Z', 'url(#skin)') + animeFace('#d8c4b4', p.a)
    + P('M72 98 Q86 108 100 102 Q114 108 128 98 Q134 150 100 188 Q66 150 72 98Z', '#e9e4f0', '#6a5a80') + P('M82 108 Q100 100 118 108', 'none', '#bcb2cc', 5)
    + P('M40 72 Q100 46 160 72 Q100 66 40 72Z', p.dark, '#ffd778', 3) + P('M64 62 Q86 6 132 6 Q114 22 138 62 Q100 50 64 62Z', p.dark, '#ffd778', 3)
    + P('M100 26 l4 9 10 1 -8 7 3 10 -9 -6 -9 6 3 -10 -8 -7 10 -1Z', '#ffd778', 'none') + mirror(C(87, 87.5, 7, p.eye, 'opacity=".5"')),
  eyeball: p => mirror(P('M64 80 Q30 20 4 44 Q26 48 20 74 Q40 66 42 94Z', p.dark, p.a, 2.5) + P('M68 140 Q30 144 34 176 Q38 194 18 194 M84 152 Q70 176 82 198', 'none', 'url(#skin)', 10))
    + C(100, 100, 62, 'url(#skin)', 'stroke="#120a1e" stroke-width="3"') + E(100, 100, 52, 40, '#f4ecf0', 'stroke="#3a0820" stroke-width="3"')
    + C(100, 100, 27, p.a) + C(100, 100, 27, 'none', `stroke="${p.eye}" stroke-width="4"`) + E(100, 100, 7, 24, '#100208') + C(90, 90, 6, '#fff')
    + mirror(P('M50 96 L70 100 L56 108 M54 82 L72 94', 'none', '#c0203a', 2)) + P('M100 10 L110 38 L90 38Z', p.eye),
  serpent: p => P('M24 200 Q14 152 70 150 Q140 150 150 182 Q156 200 126 200Z', 'url(#skin)') + P('M44 186 Q90 170 136 188', 'none', p.a, 4)
    + P('M100 28 Q164 38 160 112 Q144 146 100 154 Q56 146 40 112 Q36 38 100 28Z', 'url(#skin)') + mirror(P('M60 64 Q76 52 90 70 Q76 86 60 64Z', p.a) + P('M58 100 Q70 94 82 108 Q68 114 58 100Z', p.a, 'none'))
    + P('M100 58 Q130 62 128 96 Q122 126 100 136 Q78 126 72 96 Q70 62 100 58Z', p.b) + mirror(eye(88, 90, p.eye, 6.5) + P('M90 124 L94 138 L97 125Z', '#fff8e6', '#5a3d2a', 1.2))
    + P('M100 136 L100 156 L93 165 M100 156 L107 165', 'none', '#ff4d6a', 3) + P('M100 66 L106 78 L100 88 L94 78Z', p.eye),
  scorpion: p => mirror(P('M64 124 Q22 116 14 74 Q30 82 40 74 Q26 60 42 46 Q52 74 74 104Z', 'url(#skin)') + P('M70 150 L30 168 M74 160 L40 190 M80 166 L58 198', 'none', p.b, 7))
    + P('M100 112 Q150 100 152 58 Q152 18 120 16 Q98 18 104 40', 'none', '#120a1e', 22) + P('M100 112 Q150 100 152 58 Q152 18 120 16 Q98 18 104 40', 'none', p.b, 15)
    + [[150, 70], [146, 40], [124, 20]].map(([x, y]) => C(x, y, 5, p.a)).join('') + P('M104 40 L92 24 L116 30Z', p.eye, '#120a1e', 2)
    + E(100, 140, 46, 36, 'url(#skin)', 'stroke="#120a1e" stroke-width="3"') + P('M70 130 Q100 118 130 130', 'none', p.a, 4) + mirror(eye(86, 140, p.eye, 6) + eye(76, 132, p.eye, 3.5)) + P('M88 160 L92 170 L96 160 M104 160 L108 170 L112 160', 'none', '#fff8e6', 3),
  treant: p => mirror(P('M64 130 Q24 112 12 66 M34 104 Q16 104 6 92 M26 86 Q18 70 22 56', 'none', '#3a2410', 9))
    + [[60, 56, 34], [100, 38, 40], [140, 56, 34], [78, 30, 26], [124, 28, 26]].map(([x, y, r]) => C(x, y, r, p.a, `stroke="${p.b}" stroke-width="3"`)).join('')
    + P('M48 200 L58 84 Q100 66 142 84 L152 200Z', 'url(#skin)') + P('M70 96 Q74 140 66 196 M130 96 Q126 150 134 196 M100 160 V198', 'none', p.dark, 3)
    + mirror(E(80, 120, 12, 10, '#120a1e') + eye(80, 120, p.eye, 6.5)) + P('M78 150 Q100 138 122 150 Q112 170 100 166 Q88 170 78 150Z', '#120a1e')
    + [[70, 60], [130, 64], [100, 24]].map(([x, y]) => C(x, y, 5, p.eye, 'opacity=".8"')).join(''),
  slime: p => E(100, 182, 78, 12, p.dark, 'opacity=".6"') + P('M24 176 Q26 70 100 48 Q174 70 176 176 Q140 188 100 184 Q60 188 24 176Z', 'url(#skin)', p.glow, 3, 'opacity=".94"')
    + E(68, 86, 16, 9, '#fff', 'opacity=".55" transform="rotate(-25 68 86)"') + C(122, 150, 12, p.eye, 'opacity=".45"') + C(70, 160, 7, p.eye, 'opacity=".35"')
    + mirror(eye(82, 118, p.eye, 10)) + P('M84 142 Q100 156 116 142', 'none', '#120a1e', 4) + P('M150 120 Q160 150 152 170', 'none', p.a, 5, 'opacity=".7"'),
  mantis: p => mirror(P('M90 56 Q70 20 44 8', 'none', p.b, 3) + P('M74 118 Q34 120 26 80 Q22 54 40 34 Q36 66 54 90 Q62 102 82 106Z', p.a, '#120a1e', 3) + P('M40 34 L30 40 M36 50 L26 54 M34 64 L24 68', 'none', '#fff8e6', 3))
    + P('M78 112 L122 112 L134 200 L66 200Z', 'url(#skin)') + P('M86 130 H114 M84 150 H116 M82 170 H118', 'none', p.dark, 3)
    + P('M100 46 L146 74 L100 118 L54 74Z', 'url(#skin)') + mirror(E(72, 74, 15, 19, p.dark, 'stroke="#120a1e" stroke-width="2"') + eye(72, 74, p.eye, 11)) + P('M92 104 L100 118 L108 104', 'none', '#120a1e', 3),
  turtle: p => P('M8 168 Q14 66 100 54 Q186 66 192 168Z', 'url(#skin)', '#120a1e', 3)
    + [[100, 86], [64, 108], [136, 108], [100, 130], [40, 140], [160, 140]].map(([x, y]) => P(`M${x - 18} ${y} L${x - 9} ${y - 15} L${x + 9} ${y - 15} L${x + 18} ${y} L${x + 9} ${y + 15} L${x - 9} ${y + 15}Z`, p.b, p.a, 2.5)).join('')
    + [[60, 70], [100, 56], [140, 70]].map(([x, y]) => P(`M${x - 8} ${y + 6} L${x} ${y - 16} L${x + 8} ${y + 6}Z`, p.a, '#120a1e', 2)).join('')
    + E(100, 162, 38, 32, p.a, 'stroke="#120a1e" stroke-width="3"') + mirror(eye(86, 156, p.eye, 7)) + P('M88 178 Q100 186 112 178', 'none', '#120a1e', 3),
  crab: p => mirror(P('M52 116 Q10 100 12 56 Q28 42 46 56 L36 70 Q40 88 62 104Z', 'url(#skin)', '#120a1e', 3) + P('M12 56 Q24 70 36 70', 'none', p.a, 3)
      + P('M60 150 L20 162 L8 186 M64 160 L34 182 L28 198', 'none', p.b, 6) + P('M88 100 L80 70', 'none', p.b, 6) + eye(80, 64, p.eye, 8))
    + E(100, 134, 62, 42, 'url(#skin)', 'stroke="#120a1e" stroke-width="3"') + P('M56 122 Q100 100 144 122', 'none', p.a, 4)
    + P('M86 150 l7 8 7 -8 7 8 7 -8', 'none', '#fff8e6', 3) + C(130, 104, 5, '#e8fbff', 'opacity=".7"') + C(140, 88, 3.5, '#e8fbff', 'opacity=".7"'),
  minotaur: p => shoulders(p) + mirror(P('M70 74 Q18 76 8 30 Q28 54 64 52Z', '#f3e2bd', '#5a3d2a', 2.5) + P('M68 80 L52 72 L66 92Z', 'url(#skin)'))
    + P('M100 48 Q142 50 144 100 Q142 150 100 172 Q58 150 56 100 Q58 50 100 48Z', 'url(#skin)') + P('M76 60 Q100 46 124 60 Q110 70 100 66 Q90 70 76 60Z', p.dark)
    + mirror(P('M64 90 L94 100', 'none', '#120a1e', 5) + eye(80, 104, p.eye, 8)) + E(100, 142, 28, 22, p.a, 'stroke="#120a1e" stroke-width="2.5"')
    + mirror(E(90, 142, 4, 6, '#120a1e')) + C(100, 158, 9, 'none', 'stroke="#ffcb4a" stroke-width="4"'),
  owl: p => mirror(P('M64 100 Q20 88 6 150 Q30 136 40 156 Q46 132 60 150 Q62 124 76 130Z', 'url(#skin)', '#120a1e', 2.5) + P('M68 52 L54 18 L84 46Z', 'url(#skin)'))
    + P('M100 40 Q154 46 150 112 Q146 168 100 186 Q54 168 50 112 Q46 46 100 40Z', 'url(#skin)')
    + E(100, 100, 50, 42, p.a, 'stroke="#120a1e" stroke-width="2.5"') + mirror(C(78, 98, 19, '#120a1e') + eye(78, 98, p.eye, 12))
    + P('M92 114 L100 134 L108 114Z', '#ffc233', '#6b3a00', 2) + [150, 162, 174].map(y => P(`M84 ${y} Q92 ${y + 6} 100 ${y} Q108 ${y + 6} 116 ${y}`, 'none', p.dark, 2.5)).join(''),
  mushroom: p => P('M64 108 L58 190 Q100 202 142 190 L136 108Z', 'url(#skin)') + P('M16 112 Q24 24 100 20 Q176 24 184 112 Q100 128 16 112Z', p.b, '#120a1e', 3)
    + [[60, 64, 12], [104, 44, 14], [146, 72, 11], [80, 94, 8], [128, 100, 7], [36, 96, 6]].map(([x, y, r]) => C(x, y, r, p.a, 'stroke="#120a1e" stroke-width="2"')).join('')
    + mirror(eye(84, 142, p.eye, 7.5)) + P('M88 166 Q100 174 112 166', 'none', '#120a1e', 3.5) + [[30, 150], [170, 140], [160, 176]].map(([x, y]) => C(x, y, 4, p.glow, 'opacity=".6"')).join(''),
  shark: p => P('M100 34 L124 0 L116 38Z', 'url(#skin)') + mirror(P('M40 140 L4 172 L50 160Z', 'url(#skin)'))
    + P('M100 30 Q172 48 172 120 Q162 172 100 188 Q38 172 28 120 Q28 48 100 30Z', 'url(#skin)') + P('M44 140 Q100 196 156 140 Q140 180 100 186 Q60 180 44 140Z', '#eef6ff', 'none')
    + P('M50 128 Q100 178 150 128 Q100 150 50 128Z', '#3a0a14') + P('M56 132 l6 9 6 -7 6 9 6 -8 6 10 6 -10 6 8 6 -9 6 7 6 -9 6 9', 'none', '#fff8e6', 2.5)
    + mirror(P('M48 96 L82 106', 'none', '#120a1e', 4) + eye(62, 104, p.eye, 7)) + mirror(P('M40 116 L48 112 M42 124 L50 120', 'none', p.dark, 2.5)),
  boar: p => shoulders(p) + mirror(P('M66 62 L50 26 L88 50Z', 'url(#skin)')) + P('M80 46 L86 26 L94 44 L100 22 L106 44 L114 26 L120 46Z', p.dark)
    + P('M100 44 Q146 48 146 102 Q144 150 100 172 Q56 150 54 102 Q54 48 100 44Z', 'url(#skin)') + E(100, 140, 26, 20, p.a, 'stroke="#120a1e" stroke-width="2.5"')
    + mirror(E(90, 140, 4, 6, '#120a1e') + P('M78 150 Q58 140 56 112 Q70 132 88 136Z', '#fff8e6', '#5a3d2a', 1.5) + P('M64 90 L92 100', 'none', '#120a1e', 4) + eye(80, 104, '#ff3a3a', 6.5)),
  ape: p => mirror(P('M8 200 Q4 136 60 120 L76 160 L56 200Z', 'url(#skin)') + C(32, 186, 16, p.a, 'stroke="#120a1e" stroke-width="2"'))
    + P('M100 40 Q150 44 152 100 Q152 150 100 168 Q48 150 48 100 Q50 44 100 40Z', 'url(#skin)') + P('M100 74 Q138 76 136 112 Q132 150 100 156 Q68 150 64 112 Q62 76 100 74Z', p.a)
    + P('M62 84 Q100 66 138 84 L132 94 Q100 82 68 94Z', p.dark) + mirror(eye(84, 100, p.eye, 7)) + mirror(E(94, 118, 3, 4, '#120a1e'))
    + P('M80 130 Q100 124 120 130 Q116 152 100 152 Q84 152 80 130Z', '#4a0812') + fangs(130),
  knight: p => mirror(P('M8 200 L14 140 L54 124 L70 150 L60 200Z', 'url(#metal)') + P('M14 140 Q34 118 54 124', 'none', p.a, 5))
    + P('M100 6 Q120 20 116 44 Q108 26 100 24Z', p.a) + P('M56 44 Q100 18 144 44 L150 140 Q100 176 50 140Z', 'url(#metal)', '#120a1e', 3)
    + P('M66 88 H134 V102 H66Z', '#0d0818') + P('M100 102 V150', 'none', '#0d0818', 6) + mirror(C(84, 95, 9, p.eye, 'opacity=".4"') + C(84, 95, 4.5, p.eye))
    + P('M70 120 H130 M74 134 H126', 'none', '#4a4668', 2.5) + P('M100 44 V80 M88 58 H112', 'none', p.a, 4),
};
const ICON_CREATURE = {
  '🐍': 'serpent', '🦂': 'scorpion', '🌳': 'treant', '🫧': 'slime', '🦗': 'mantis', '🐢': 'turtle', '🦀': 'crab', '🐂': 'minotaur', '🦉': 'owl', '🍄': 'mushroom', '🦈': 'shark', '🐗': 'boar', '🦍': 'ape', '🛡️': 'knight',
  '🐺': 'wolf', '🦊': 'fox', '🕷️': 'spider', '🦎': 'lizard', '🦇': 'bat', '👹': 'oni', '👿': 'demon', '😈': 'king', '🗿': 'golem', '⛄': 'frost',
  '🐻‍❄️': 'bear', '👻': 'wraith', '🐉': 'dragon', '🐲': 'dragon', '🦅': 'eagle', '🦁': 'lion', '🦄': 'kirin', '💀': 'skeleton', '🧙‍♀️': 'witch', '🤖': 'construct', '🧙': 'mage', '👁️': 'eyeball',
};

/** Ảnh chân dung của tướng (có id) hoặc quái, theo biểu cảm mood. */
function unitArt(u, mood = 'calm') {
  const heroId = HERO_ART[u.id] ? u.id : null;
  const custom = CUSTOM_ART[heroId || u.name];
  if (custom) return custom;
  const rank = u.rank || 'normal';
  const cacheKey = (heroId || `${u.icon}|${u.el}|${rank}`) + '|' + mood;
  if (artCache.has(cacheKey)) return artCache.get(cacheKey);
  MOOD = mood;
  try { return drawUnit(u, heroId, rank, cacheKey); } finally { MOOD = 'calm'; }
}
function drawUnit(u, heroId, rank, cacheKey) {
  const p = PALETTE[u.el] || PALETTE.fire;
  let defs = RG('bg', p.b, p.dark) + LG('metal', '#e4e8f5', '#4a4668', 1, 1);
  let body;
  if (heroId) {
    const h = HERO_ART[heroId]();
    defs += h.defs;
    body = backdrop(p, 'normal') + h.body + particles(p, u.el, 3);
  } else {
    defs += LG('skin', p.a, p.dark);
    const draw = CREATURES[ICON_CREATURE[u.icon]] || CREATURES.oni;
    body = backdrop(p, rank) + draw(p) + particles(p, u.el, u.icon.codePointAt(0) % 97);
    if (rank === 'boss') body += P('M72 22 L76 2 L89 14 L100 0 L111 14 L124 2 L128 22Z', '#ffd24a', '#6b3a00', 2) + C(100, 15, 4, '#ff3355');
  }
  if (u.el === 'chaos') body += `<circle cx="100" cy="100" r="97" fill="none" stroke="url(#rainbow)" stroke-width="6"/>`;
  defs += '<linearGradient id="rainbow"><stop offset="0" stop-color="#ff5a7a"/><stop offset=".25" stop-color="#ffd24a"/><stop offset=".5" stop-color="#5fe8a0"/><stop offset=".75" stop-color="#5ab8ff"/><stop offset="1" stop-color="#c57bff"/></linearGradient>';
  body += moodMarks();
  const url = svgURL(body, defs);
  artCache.set(cacheKey, url);
  return url;
}
const heroArt = id => unitArt(HEROES[id]);
