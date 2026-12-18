'use strict';
/* ===== TRANH CỦA HỆ MỚI VÀ NHÂN VẬT MỚI ===== */

Object.assign(PALETTE, {
  poison: { a: '#b8f26a', b: '#2f6a1c', dark: '#0c2208', glow: '#9dff4a', eye: '#eaff7a' },
  wind:   { a: '#a8ffe4', b: '#137a68', dark: '#052a24', glow: '#5ff0c4', eye: '#e0fff4' },
  dark:   { a: '#c86ae8', b: '#35104e', dark: '#0b0212', glow: '#b04ae0', eye: '#ff4a78' },
  light:  { a: '#fff4c0', b: '#c8901c', dark: '#4a2c04', glow: '#ffe27a', eye: '#ffffff' },
  earth:  { a: '#f0c070', b: '#7a4a1a', dark: '#2a1606', glow: '#ffc861', eye: '#fff0a0' },
  wood:   { a: '#a8f07a', b: '#1f6a34', dark: '#06200e', glow: '#6aff8a', eye: '#f4ff9a' },
  metal:  { a: '#f4f0e0', b: '#8a7a4a', dark: '#24201a', glow: '#ffe9a0', eye: '#ffffff' },
  chaos:  { a: '#f0c8ff', b: '#3a1a7a', dark: '#07020f', glow: '#e38bff', eye: '#ffffff' },
});

Object.assign(HERO_BODY, {
  phoenix: { robe: ['#ff9a3d', '#a8102c'], trim: '#ffe08a', hair: ['#ff7a3a', '#8f1420'], skin: '#fde0cc', eye: '#e8301f', aura: '#ff9a2b', female: true, hat: 'plume', arm: 'staff' },
  ember:   { robe: ['#c8641a', '#3a1204'], trim: '#ffcb4a', hair: ['#e8501f', '#6a1a08'], skin: '#d89a6e', eye: '#a82a08', aura: '#ff6a2b', hat: 'band', arm: 'sword' },
  glacier: { robe: ['#9fc4e8', '#1c3a66'], trim: '#dff4ff', hair: ['#cfd8e8', '#44546e'], skin: '#e6c4a8', eye: '#2a7fd0', aura: '#8fd8ff', hat: 'helm', arm: 'sword' },
  luna:    { robe: ['#c8d4ff', '#2a2a7a'], trim: '#ffffff', hair: ['#5a6ac8', '#16164a'], skin: '#fde8dc', eye: '#4a5ae0', aura: '#a8c0ff', female: true, hat: 'gem', arm: 'bow' },
  flash:   { robe: ['#8a4ae0', '#1c0838'], trim: '#fff27a', hair: ['#c58bff', '#3a1a6e'], skin: '#fbdccb', eye: '#ffd21f', aura: '#d9a8ff', female: true, hat: 'mask', arm: 'sword' },
  tempest: { robe: ['#5a6ad8', '#101442'], trim: '#fff27a', hair: ['#fff27a', '#a88a10'], skin: '#d8a880', eye: '#2a3ae0', aura: '#fff27a', hat: 'helm', arm: 'staff' },
  venom:   { robe: ['#5a9a34', '#12300c'], trim: '#e0ff7a', hair: ['#3a6a2a', '#0e220a'], skin: '#e8d8c4', eye: '#7ac81f', aura: '#9dff4a', female: true, hat: 'leaf', arm: 'staff' },
  blossom: { robe: ['#ffc8e0', '#7a9a3a'], trim: '#ffffff', hair: ['#e86aa0', '#6a1a44'], skin: '#fde6d8', eye: '#c82a7a', aura: '#ffa8d0', female: true, hat: 'leaf', arm: 'bow' },
  gale:    { robe: ['#d8fff2', '#1f8f78'], trim: '#ffffff', hair: ['#4a6a64', '#14302c'], skin: '#f6d0b0', eye: '#17a888', aura: '#5ff0c4', hat: 'band', arm: 'sword' },
  swallow: { robe: ['#a8fff0', '#2a6a9a'], trim: '#ffe08a', hair: ['#2a4a5a', '#0a1a24'], skin: '#fde2d0', eye: '#128aa8', aura: '#8ff8e0', female: true, hat: 'plume', arm: 'bow' },
  shade:   { robe: ['#4a1c5e', '#0a0210'], trim: '#e0405a', hair: ['#e8e4f0', '#6a5a7a'], skin: '#d8c4c8', eye: '#ff2a55', aura: '#b04ae0', hat: 'horns', arm: 'staff' },
  crimson: { robe: ['#c81a44', '#24020c'], trim: '#ffd0d8', hair: ['#f4f0f8', '#a89ab8'], skin: '#f4d8d4', eye: '#e0103a', aura: '#ff3a6a', female: true, hat: 'horns', arm: 'sword' },
  seraph:  { robe: ['#ffffff', '#d8b04a'], trim: '#ffcf3a', hair: ['#fff0b0', '#d89a30'], skin: '#fde6d4', eye: '#3a8ae0', aura: '#ffe27a', female: true, hat: 'halo', arm: 'bow' },
  paladin: { robe: ['#eef2ff', '#5a6a9a'], trim: '#ffcf3a', hair: ['#e8b848', '#7a4a10'], skin: '#f2cca8', eye: '#2a6ac8', aura: '#ffe9a0', hat: 'halo', arm: 'sword' },
  mountain: { robe: ['#c8904a', '#4a2a0c'], trim: '#ffe08a', hair: ['#3a2a1a', '#120a04'], skin: '#c88a5a', eye: '#a8641a', aura: '#ffc861', hat: 'band', arm: 'axe' },
  sand:    { robe: ['#ffe0a0', '#a8601a'], trim: '#ffffff', hair: ['#5a2a10', '#1c0a04'], skin: '#e8b890', eye: '#e8901a', aura: '#ffd27a', female: true, hat: 'veil', arm: 'staff' },
  verdant: { robe: ['#c8ffb0', '#1f7a3a'], trim: '#fff0a8', hair: ['#6ac85a', '#14401c'], skin: '#fde6d8', eye: '#2fa84a', aura: '#8aff7a', female: true, hat: 'antler', arm: 'staff' },
  thorn:   { robe: ['#5ac86a', '#0c3a1a'], trim: '#d8ff8a', hair: ['#1a3a1a', '#050f05'], skin: '#f2cca8', eye: '#1fa84a', aura: '#5fd86a', hat: 'antler', arm: 'spear' },
  goldbell: { robe: ['#fff4d0', '#c8901c'], trim: '#ffcf3a', hair: ['#fff4e0', '#c8b080'], skin: '#fde6d8', eye: '#d8a020', aura: '#ffe9a0', female: true, hat: 'crown', arm: 'bell' },
  blade:   { robe: ['#ffffff', '#6a7a9a'], trim: '#e8d080', hair: ['#e8e8f0', '#8a8aa8'], skin: '#f6d8c0', eye: '#8aa8d0', aura: '#f2e2a8', hat: 'topknot', arm: 'sword' },
  void:    { robe: ['#3a2a6a', '#05010f'], trim: '#c88aff', hair: ['#1a1a2a', '#000000'], skin: '#d8ccd8', eye: '#c84aff', aura: '#8a4aff', hat: 'horns', arm: 'sword' },
  nuwa:    { robe: ['#ffd8f4', '#5a3ab8'], trim: '#fff6a8', hair: ['#3a2a7a', '#0a0624'], skin: '#fde6dc', eye: '#7a5aff', aura: '#ffb8f8', female: true, hat: 'stars', arm: 'orb' },
  origin:  { robe: ['#ffffff', '#1a1030'], trim: '#ffd778', hair: ['#f4f0ff', '#8a7ab8'], skin: '#f6dcc8', eye: '#ffd24a', aura: '#e38bff', hat: 'taiji', arm: 'axe' },
});
Object.assign(HERO_BODY.fire, { hat: 'crown', arm: 'sword' });
Object.assign(HERO_BODY.ice, { female: true, hat: 'gem', arm: 'bow' });
Object.assign(HERO_BODY.thunder, { hat: 'hood', arm: 'staff' });

/** Trang sức trên đầu (toạ độ theo khuôn mặt 200x200). */
function headpiece(h) {
  switch (h.hat) {
    case 'crown': return P('M86 42 Q82 14 100 12 Q118 14 114 42Z', 'url(#hair)') + P('M84 40 L90 28 L100 36 L110 28 L116 40 Q100 34 84 40Z', '#ffcb4a', '#7a3d00', 1.8);
    case 'gem': return mirror(P('M70 70 Q58 124 70 168 Q60 140 60 96Z', 'url(#hair)', h.eye, 1.5) + C(60, 52, 5, h.aura)) + P('M100 32 L108 46 L100 58 L92 46Z', '#e8fbff', h.eye, 1.8);
    case 'hood': return P('M52 88 Q46 22 100 20 Q154 22 148 88 Q138 44 100 40 Q62 44 52 88Z', 'url(#robe)', h.trim, 3);
    case 'plume': return mirror(P('M84 44 Q52 30 46 4 Q70 20 92 34Z', h.aura, h.eye, 1.8) + P('M90 40 Q74 18 80 0 Q90 20 100 34Z', h.trim, h.eye, 1.8)) + C(100, 42, 6, h.trim, `stroke="${h.eye}" stroke-width="2"`);
    case 'helm': return P('M62 76 Q58 28 100 26 Q142 28 138 76 L122 60 L100 66 L78 60Z', 'url(#robe)', h.trim, 3) + P('M100 26 L100 4 L112 30Z', h.trim, '#1c2440', 2);
    case 'mask': return P('M74 98 Q100 90 126 98 L122 118 Q100 130 78 118Z', '#241038', h.trim, 2) + P('M66 62 Q100 46 134 62', 'none', h.trim, 5) + P('M132 60 L168 44 L146 70Z', 'url(#robe)', h.trim, 1.8);
    case 'leaf': return mirror(P('M66 62 Q38 54 36 30 Q62 32 76 52Z', h.aura, '#1c4a0c', 2) + C(64, 70, 5, h.trim)) + P('M72 52 Q100 40 128 52', 'none', h.trim, 4) + C(100, 45, 6, h.eye, `stroke="${h.trim}" stroke-width="2"`);
    case 'band': return P('M68 66 Q100 54 132 66', 'none', h.aura, 7) + P('M130 66 Q164 60 178 84 Q156 74 134 78Z', h.aura, h.eye, 1.5) + P('M88 40 Q92 16 118 18 Q108 28 112 44Z', 'url(#hair)');
    case 'horns': return mirror(P('M72 56 Q40 46 42 10 Q52 38 82 42Z', '#2a0a18', h.eye, 2.5)) + P('M100 54 L105 64 L100 74 L95 64Z', h.eye, '#3a0010', 1.5);
    case 'veil': return P('M58 96 Q100 116 142 96 L138 128 Q100 140 62 128Z', h.robe[0], h.trim, 2, 'opacity=".9"') + P('M66 62 Q100 44 134 62', 'none', '#ffcf3a', 5) + C(100, 52, 6, h.eye, 'stroke="#ffcf3a" stroke-width="2"') + mirror(C(70, 70, 4, '#ffcf3a'));
    case 'antler': return mirror(P('M76 54 Q60 30 64 6 M66 30 Q52 26 46 14 M70 42 Q56 44 48 36', 'none', '#8a5a2a', 5) + P('M64 6 Q56 0 58 -4 Q70 0 64 6Z M46 14 Q38 12 40 6 Q48 8 46 14Z', h.aura, '#1c4a0c', 1.5)) + P('M70 60 Q100 46 130 60', 'none', h.aura, 5) + C(100, 52, 5, '#ffe24a');
    case 'topknot': return P('M88 40 Q86 14 100 10 Q114 14 112 40Z', 'url(#hair)') + P('M84 30 H116', 'none', h.trim, 5) + P('M100 10 L100 -6', 'none', h.trim, 3) + P('M74 64 Q100 54 126 64', 'none', '#ffffff', 4);
    case 'stars': return mirror(P('M70 70 Q56 124 68 168 Q58 140 58 96Z', 'url(#hair)')) + [[100, 20, 10], [74, 32, 6], [126, 32, 6], [58, 50, 4], [142, 50, 4]].map(([x, y, r]) => P(`M${x} ${y - r * 1.6} L${x + r * .5} ${y - r * .5} L${x + r * 1.6} ${y} L${x + r * .5} ${y + r * .5} L${x} ${y + r * 1.6} L${x - r * .5} ${y + r * .5} L${x - r * 1.6} ${y} L${x - r * .5} ${y - r * .5}Z`, '#fff6c8', '#c87aff', 1.5)).join('');
    case 'taiji': return P('M86 40 Q84 16 100 14 Q116 16 114 40Z', 'url(#hair)') + C(100, 24, 13, '#fff', 'stroke="#1a1030" stroke-width="2"') + P('M100 11 A13 13 0 0 1 100 37 A6.5 6.5 0 0 1 100 24 A6.5 6.5 0 0 0 100 11Z', '#1a1030', 'none') + C(100, 17.5, 2.4, '#fff') + C(100, 30.5, 2.4, '#1a1030') + E(100, 24, 22, 20, 'none', 'stroke="#ffd778" stroke-width="2" opacity=".8"');
    case 'halo': return E(100, 18, 34, 9, 'none', 'stroke="#ffe27a" stroke-width="6"') + (h.female ? mirror(P('M68 70 Q54 130 68 166 Q56 136 58 96Z', 'url(#hair)', '#a8781c', 1.5)) : '') + P('M80 46 Q100 38 120 46', 'none', h.trim, 4);
    default: return '';
  }
}

/** Chân dung chung cho các nhân vật mới, dựng từ bảng màu trong HERO_BODY. */
function heroPortrait(h) {
  return {
    defs: LG('robe', ...h.robe) + LG('hair', ...h.hair) + LG('blade', '#ffffff', h.aura),
    body: (h.arm === 'bow' ? '<path d="M150 18 Q196 100 150 184" fill="none" stroke="url(#blade)" stroke-width="8"/>'
      : h.arm === 'staff' ? P('M158 36 L146 196', 'none', '#6d4a26', 8) + C(160, 30, 22, h.aura, 'opacity=".4"') + C(160, 30, 12, 'url(#blade)')
        : h.arm === 'axe' ? P('M154 30 L142 196', 'none', '#5a3a1a', 8) + P('M152 26 Q186 20 196 54 Q178 46 158 58Z M150 30 Q124 20 116 48 Q132 42 148 54Z', 'url(#blade)', h.trim, 2.5)
        : h.arm === 'spear' ? P('M164 14 L130 196', 'none', '#5a3a1a', 6) + P('M164 0 L174 26 L158 30Z', 'url(#blade)', h.trim, 2) + P('M160 30 q-14 8 -10 20 q8 -8 14 -10', h.aura, 'none')
        : h.arm === 'bell' ? C(162, 150, 26, h.aura, 'opacity=".35"') + P('M146 136 Q146 118 162 118 Q178 118 178 136 L184 162 H140Z', 'url(#blade)', '#8a5a10', 2.5) + C(162, 166, 5, '#8a5a10')
        : h.arm === 'orb' ? C(160, 150, 30, h.aura, 'opacity=".35"') + C(160, 150, 18, 'url(#blade)') + mirror(C(46, 150, 0, 'none')) + [0, 1, 2, 3, 4].map(i => C(160 + Math.cos(i * 1.256) * 30, 150 + Math.sin(i * 1.256) * 30, 5, ['#ff5a7a', '#ffd24a', '#5fe8a0', '#5ab8ff', '#c57bff'][i])).join('')
        : P('M150 14 L162 22 L62 168 L50 160 Z', 'url(#blade)', h.trim, 2))
      + P(h.female ? 'M58 72 Q48 24 100 26 Q152 24 142 72 Q168 130 164 186 L130 126 L70 126 L36 186 Q32 130 58 72Z' : 'M60 72 Q52 26 100 28 Q148 26 140 76 Q150 116 140 140 L120 108 L78 108 L60 138 Q50 110 60 72Z', 'url(#hair)')
      + P('M28 200 Q34 138 78 122 L122 122 Q166 138 172 200Z', 'url(#robe)')
      + P('M78 122 L100 168 L122 122 L112 120 L100 142 L88 120Z', '#fff4e0')
      + mirror(P('M30 196 Q36 150 66 132 L80 140 Q56 158 52 200Z', 'url(#robe)', h.trim, 2.5))
      + P('M88 110 L88 128 Q100 136 112 128 L112 110Z', h.skin, 'none')
      + animeFace(h.skin, h.eye)
      + P('M68 84 Q60 40 100 40 Q140 40 132 84 Q124 58 106 56 Q106 70 86 76 Q94 66 92 60 Q76 68 68 84Z', 'url(#hair)')
      + headpiece(h),
  };
}
for (const id of Object.keys(HERO_BODY)) if (!HERO_ART[id]) HERO_ART[id] = () => heroPortrait(HERO_BODY[id]);

/* ----- Biểu tượng hệ và chiêu mới ----- */
Object.assign(GLYPHS, {
  poison: ['#2f6a1c', P('M100 32 Q150 100 146 124 Q140 166 100 166 Q60 166 54 124 Q50 100 100 32Z', '#9dff4a') + mirror(C(84, 118, 11, '#12300c')) + P('M86 144 H114', 'none', '#12300c', 8)],
  wind: ['#137a68', P('M36 74 H122 q26 0 22 -22 q-10 -18 -28 -4 M36 104 H150 q26 4 18 26 q-14 18 -30 2 M52 134 H104 q22 4 14 22', 'none', '#e0fff4', 12)],
  dark: ['#35104e', P('M120 36 Q60 40 52 100 Q56 164 124 166 Q86 140 86 100 Q86 60 120 36Z', '#c86ae8') + C(128, 84, 10, '#ff4a78') + C(146, 122, 6, '#c86ae8')],
  earth: ['#7a4a1a', P('M20 160 L74 70 L98 104 L124 52 L180 160Z', '#f0c070', '#2a1606', 5) + P('M124 52 L110 78 L124 72 L136 84Z', '#fff4d8', 'none') + P('M40 160 H160', 'none', '#2a1606', 6)],
  wood: ['#1f6a34', P('M100 176 V96', 'none', '#6a4a1a', 12) + P('M100 30 Q160 50 150 104 Q128 128 100 108 Q72 128 50 104 Q40 50 100 30Z', '#8aee6a', '#0c3a14', 5) + P('M100 104 Q120 86 128 64 M100 98 Q80 80 72 62', 'none', '#0c3a14', 4)],
  metal: ['#8a7a4a', P('M100 22 L116 112 L100 176 L84 112Z', '#fffbe8', '#3a3020', 5) + P('M60 112 H140', 'none', '#ffcf3a', 12) + C(100, 112, 10, '#ffcf3a', 'stroke="#3a3020" stroke-width="4"')],
  chaos: ['#3a1a7a', C(100, 100, 68, '#fff', 'stroke="#ffd778" stroke-width="6"') + P('M100 32 A68 68 0 0 1 100 168 A34 34 0 0 1 100 100 A34 34 0 0 0 100 32Z', '#1a1030', 'none') + C(100, 66, 11, '#fff') + C(100, 134, 11, '#1a1030')],
  light: ['#c8901c', times(8, i => `<path d="M100 100 L${100 + Math.cos(i * Math.PI / 4) * 70} ${100 + Math.sin(i * Math.PI / 4) * 70}" stroke="#fff8d0" stroke-width="11" stroke-linecap="round"/>`) + C(100, 100, 30, '#fff', 'stroke="#c8901c" stroke-width="6"')],
});
// chiêu 1/2/3 của kit mới: hình chính theo tác dụng của chiêu (kiếm, khiên, tim, choáng, độc...) trên nền biểu tượng hệ
const MOTIF = {
  hit: (c) => P('M138 30 L150 42 L80 112 L68 100Z', '#ffffff', c, 4) + P('M60 92 L88 120 M64 118 L52 130', 'none', '#ffd24a', 9),
  multi: (c) => [-26, 0, 26].map(d => `<g transform="translate(${d} ${Math.abs(d) * .4})">` + P('M126 34 L136 44 L84 98 L74 88Z', '#ffffff', c, 3.5) + P('M70 84 L88 102', 'none', '#ffd24a', 7) + '</g>').join(''),
  leech: (c) => P('M100 150 Q40 108 52 74 Q64 48 100 72 Q136 48 148 74 Q160 108 100 150Z', '#ff4a6a', '#fff', 5) + P('M132 30 L144 42 L102 84', 'none', '#fff', 7),
  heal: () => P('M100 156 Q36 110 50 72 Q64 42 100 70 Q136 42 150 72 Q164 110 100 156Z', '#ff5a7a', '#fff', 6) + P('M100 86 V130 M78 108 H122', 'none', '#fff', 10),
  shield: (c) => P('M100 34 L150 52 Q150 120 100 160 Q50 120 50 52Z', c, '#fff', 7) + P('M100 54 L132 66 Q130 112 100 138Z', '#ffffff55'),
  stun: () => P('M100 40 l12 26 28 4 -20 20 5 28 -25 -13 -25 13 5 -28 -20 -20 28 -4Z', '#ffe94a', '#7a4a00', 5) + P('M60 130 q40 -26 80 0 q-40 26 -80 0', 'none', '#fff', 5),
  dot: (c) => [[80, 60, 1], [124, 82, .8], [92, 118, .9]].map(([x, y, k]) => P(`M${x} ${y - 30 * k} Q${x + 22 * k} ${y + 4 * k} ${x} ${y + 16 * k} Q${x - 22 * k} ${y + 4 * k} ${x} ${y - 30 * k}Z`, '#7aff5a', '#1a4a0a', 4)).join(''),
  buff: (c) => P('M100 30 L150 90 H120 V158 H80 V90 H50Z', '#ffd24a', '#fff', 6),
  energy: () => C(100, 96, 44, '#5ab8ff', 'stroke="#fff" stroke-width="6"') + P('M108 58 L82 102 H104 L92 140 L122 92 H100Z', '#fff'),
  cleanse: () => C(100, 96, 50, 'none', 'stroke="#fff" stroke-width="8" stroke-dasharray="18 10"') + P('M76 98 L94 116 L128 76', 'none', '#7aff9a', 12),
  drain: (c) => C(100, 96, 50, '#1a0a2a', `stroke="${c}" stroke-width="6"`) + P('M100 96 m-34 0 a34 34 0 1 1 34 34 a22 22 0 1 1 -12 -22', 'none', '#fff', 6),
  weaken: () => P('M100 160 L150 90 H120 V34 H80 V90 H50Z', '#a87aff', '#fff', 6),
  empower: () => P('M60 60 L100 30 L140 60 L128 140 H72Z', '#ffcf3a', '#fff', 6) + C(100, 92, 16, '#ff4a2a'),
  blast: () => P('M100 30 L114 72 L158 60 L126 96 L160 128 L114 120 L100 162 L86 120 L40 128 L74 96 L42 60 L86 72Z', '#ff8a2a', '#ffe94a', 6) + C(100, 96, 18, '#fff'),
};
const MOTIF_ORDER = ['stun', 'heal', 'shield', 'leech', 'dot', 'drain', 'weaken', 'empower', 'energy', 'cleanse', 'buff', 'multi', 'hit', 'blast'];
for (const h of Object.values(HEROES)) {
  if (GLYPHS[h.kit + 1]) continue;
  const [bg, glyph] = GLYPHS[h.el];
  const color = h.kit === h.el ? bg : HERO_BODY[h.id].robe[1];
  const used = new Set();
  SKILLS[h.kit].forEach((sk, i) => {
    const n = i + 1, kinds = new Set(sk.ops.map(o => o[0]));
    if (['rows', 'cols', 'diag', 'border', 'paths', 'harvest', 'redden'].some(k => kinds.has(k))) kinds.add('blast');
    // chọn hình chưa dùng ở chiêu trước cho dễ phân biệt; chiêu đánh lấy kiếm trước
    const order = kinds.has('hit') && n !== 2 ? ['multi', 'hit', ...MOTIF_ORDER] : MOTIF_ORDER;
    const m = order.find(k => kinds.has(k) && !used.has(k)) || order.find(k => kinds.has(k)) || 'hit';
    used.add(m);
    const tint = HERO_BODY[h.id].aura;
    GLYPHS[h.kit + n] = [color, n === 3
      // đại chiêu: biểu tượng hệ lớn, vòng sáng màu tướng, huy hiệu tác dụng ở góc
      ? C(100, 100, 80, tint, 'opacity=".3"') + `<g transform="translate(16 10) scale(.84)">${glyph}</g>` + C(100, 100, 82, 'none', `stroke="${tint}" stroke-width="6" stroke-dasharray="16 10"`)
        + C(146, 54, 30, '#12081f', `stroke="${tint}" stroke-width="4"`) + `<g transform="translate(116 24) scale(.3)">${MOTIF[m](tint)}</g>`
      : `<g opacity=".38" transform="translate(30 30) scale(.7)">${glyph}</g><g transform="translate(10 8) scale(.9)">${MOTIF[m](tint)}</g>`
      + times(n, j => C(100 + (j - (n - 1) / 2) * 26, 176, 9, '#ffd24a', 'stroke="#3a2400" stroke-width="3"'))];
  });
}
for (const key of ['poison', 'wind', 'dark', 'light', 'earth', 'wood', 'metal', 'chaos']) ELEMENTS[key].icon = ico(key, 'sm');
