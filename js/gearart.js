'use strict';
/* ===== TRANH TRANG BỊ: 6 loại vũ khí, giáp, quần, nhẫn; màu theo dòng đồ, chi tiết theo phẩm ===== */

/* Vũ khí vẽ dựng đứng trong khung 200x200, chuôi ở dưới. v: kiểu 0..2, t: độ cầu kỳ 0..4. */
const WEAPON_ART = {
  sword(v, t) {
    const blade = ['M100 8 L114 30 L110 128 L90 128 L86 30Z', 'M100 10 L124 36 L116 128 L84 128 L76 36Z', 'M108 6 Q134 40 118 70 L128 84 L114 92 L112 128 L88 128 Q84 60 108 6Z', 'M100 6 L108 20 L106 60 Q150 40 156 78 Q130 66 108 90 L108 128 L92 128 L92 20Z', 'M100 4 L116 22 L106 34 L118 52 L106 64 L118 82 L106 94 L110 128 L90 128 L94 94 L82 82 L94 64 L82 52 L94 34 L84 22Z'][v];
    let s = P(blade, 'url(#m)', '#1a1024', 3) + P('M100 26 V122', 'none', t >= 2 ? 'url(#g)' : '#00000055', t >= 2 ? 5 : 3);
    if (t >= 3) s += [46, 68, 90].map(y => P(`M100 ${y - 6} L106 ${y} L100 ${y + 6} L94 ${y}Z`, '#fff', 'none')).join('');
    s += t >= 3 ? mirror(P('M92 128 Q60 112 32 90 Q42 118 34 122 Q50 128 46 140 Q66 138 92 146Z', 'url(#g)', '#1a1024', 2.5))
      : P(t ? 'M60 122 Q100 146 140 122 L136 140 Q100 156 64 140Z' : 'M66 126 H134 V142 H66Z', 'url(#g)', '#1a1024', 3);
    s += P('M91 144 H109 L107 178 H93Z', '#4a2a1c') + P('M92 152 l16 8 M92 164 l16 8', 'none', '#c8a15a', 2.5) + C(100, 184, 11, 'url(#g)', 'stroke="#1a1024" stroke-width="2.5"');
    if (t >= 1) s += C(100, 137, 7, 'url(#gem)', 'stroke="#fff" stroke-width="1.5"');
    return s;
  },
  bow(v, t) {
    const limb = ['M82 16 Q168 100 82 184', 'M78 14 Q130 30 128 64 Q170 100 128 136 Q130 170 78 186', 'M86 18 Q60 40 110 56 Q176 100 110 144 Q60 160 86 182'][v];
    let s = P(limb, 'none', '#1a1024', 19) + P(limb, 'none', 'url(#m)', 13) + P(limb, 'none', 'url(#g)', 4);
    s += P('M84 18 L84 182', 'none', '#fff', 2.5) + P('M56 100 H168', 'none', '#1a1024', 8) + P('M56 100 H168', 'none', 'url(#g)', 4);
    s += P('M182 100 L158 88 L164 100 L158 112Z', 'url(#m)', '#1a1024', 2.5) + P('M56 100 L40 86 H58 L68 100 L58 114 H40Z', 'url(#g)', '#1a1024', 2);
    if (t >= 3) s += P('M82 16 Q56 12 46 30 Q70 28 82 40Z M82 184 Q56 188 46 170 Q70 172 82 160Z', 'url(#g)', '#1a1024', 2);
    if (t >= 1) s += C(128, 100, 9, 'url(#gem)', 'stroke="#fff" stroke-width="1.5"');
    return s;
  },
  saber(v, t) {
    const blade = ['M92 130 L90 26 Q132 30 138 78 Q142 108 116 130Z', 'M90 130 L84 14 Q150 26 146 92 L128 84 L134 106 L116 130Z', 'M90 130 L94 20 L112 10 Q104 34 130 46 Q112 56 140 78 Q118 82 134 108 Q116 112 116 130Z'][v];
    let s = P(blade, 'url(#m)', '#1a1024', 3.5) + P('M99 38 L101 122', 'none', 'url(#g)', t >= 2 ? 6 : 3);
    s += P(t >= 3 ? 'M64 124 Q100 148 140 122 Q136 150 104 148 Q80 152 64 124Z' : 'M72 128 H132 V142 H72Z', 'url(#g)', '#1a1024', 3);
    s += P('M92 144 H112 L110 180 H94Z', '#3a1c18') + P('M93 154 l18 8 M94 166 l16 8', 'none', '#c8a15a', 2.5) + P('M92 180 H112 L102 196Z', 'url(#g)', '#1a1024', 2.5);
    if (t >= 1) s += C(102, 135, 8, 'url(#gem)', 'stroke="#fff" stroke-width="1.5"');
    if (t >= 3) s += [52, 76, 100].map(y => C(120, y, 4, 'url(#gem)')).join('');
    return s;
  },
  spear(v, t) {
    const tip = ['M100 2 L120 38 L100 66 L80 38Z', 'M100 2 L112 34 L140 30 L116 52 L112 66 H88 L84 52 L60 30 L88 34Z', 'M100 0 Q130 24 112 44 Q136 50 134 74 Q116 58 106 66 L94 66 L90 40Z'][v];
    let s = P('M100 62 V196', 'none', '#1a1024', 13) + P('M100 62 V196', 'none', 'url(#g)', 7);
    s += P(tip, 'url(#m)', '#1a1024', 3) + P('M100 14 V54', 'none', 'url(#g)', 3);
    s += P('M86 66 H114 L110 80 H90Z', 'url(#g)', '#1a1024', 2.5) + P('M90 80 Q62 98 74 130 Q80 104 98 96 M110 80 Q138 98 126 130 Q120 104 102 96', 'none', 'url(#gem)', 7);
    if (t >= 3) s += mirror(P('M94 62 Q56 62 48 30 Q66 48 94 46Z', 'url(#m)', '#1a1024', 2));
    if (t >= 1) s += C(100, 73, 7, 'url(#gem)', 'stroke="#fff" stroke-width="1.5"');
    return s + [130, 150, 170].map(y => P(`M93 ${y} h14`, 'none', '#3a1c18', 4)).join('');
  },
  fist(v, t) {
    let s = P('M56 120 L50 66 Q52 46 72 48 L76 40 Q92 28 100 42 Q112 28 126 42 Q142 34 148 52 L152 118 Q150 138 134 146 L132 184 H74 L72 146 Q58 140 56 120Z', 'url(#m)', '#1a1024', 4);
    s += P('M76 44 V88 M100 42 V88 M126 44 V88', 'none', '#00000066', 4) + P('M54 92 H150', 'none', 'url(#g)', 10);
    s += P('M54 100 Q34 104 40 130 Q52 142 68 132 L70 108Z', 'url(#m)', '#1a1024', 3) + P('M70 150 H136 L140 186 H66Z', 'url(#g)', '#1a1024', 3);
    const knuckle = [x => C(x, 56, 7, 'url(#gem)'), x => P(`M${x - 8} 52 L${x} 24 L${x + 8} 52Z`, 'url(#g)', '#1a1024', 2.5), x => P(`M${x} 44 L${x + 9} 58 L${x} 72 L${x - 9} 58Z`, 'url(#gem)', '#fff', 1.5)][v];
    s += [70, 100, 130].map(knuckle).join('');
    if (t >= 3) s += mirror(P('M68 160 Q30 150 18 118 Q40 138 66 138Z', 'url(#g)', '#1a1024', 2));
    if (t >= 1) s += C(102, 118, 14, 'url(#gem)', 'stroke="#fff" stroke-width="2.5"');
    return s;
  },
  staff(v, t) {
    let s = P('M100 60 V192', 'none', '#1a1024', 14) + P('M100 60 V192', 'none', 'url(#g)', 8);
    const head = [P('M70 40 Q68 78 100 78 Q132 78 130 40 Q120 62 100 62 Q80 62 70 40Z', 'url(#g)', '#1a1024', 3), E(100, 40, 34, 34, 'none', 'stroke="url(#g)" stroke-width="9"'),
      P('M100 78 L64 52 L72 18 L86 44 L100 8 L114 44 L128 18 L136 52Z', 'url(#m)', '#1a1024', 3)][v];
    s += head + C(100, 40, 19, 'url(#gem)', 'stroke="#fff" stroke-width="2.5"') + C(93, 33, 5, '#fff');
    s += P('M88 84 H112 M90 168 H110', 'none', 'url(#m)', 8) + P('M100 192 l-10 -8 h20Z', 'url(#m)', '#1a1024', 2);
    if (t >= 3) s += mirror(P('M70 50 Q36 52 24 20 Q46 36 72 28Z', 'url(#m)', '#1a1024', 2));
    if (t >= 2) s += mirror(C(66, 80, 6, 'url(#gem)'));
    return s;
  },
};

const GEAR = {
  armor(v, t) {
    let s = '';
    if (t >= 3) s += mirror(P('M56 74 Q24 50 6 14 Q4 66 20 82 Q4 90 14 110 Q30 104 54 112Z', 'url(#g)', '#1a1024', 2.5));
    s += P('M62 38 L84 30 Q100 52 116 30 L138 38 L150 78 L134 86 L138 158 Q100 186 62 158 L66 86 L50 78Z', 'url(#m)', '#1a1024', 3.5);
    s += mirror(P(['M62 40 Q30 42 28 82 L56 90 L70 62Z', 'M64 36 Q26 30 22 72 L38 70 L34 92 L66 84Z', 'M66 40 L22 30 L40 56 L20 70 L62 90Z', 'M66 40 Q40 12 20 24 Q46 34 34 56 Q18 60 20 86 L62 88Z', 'M66 38 L44 16 L40 42 L16 46 L34 66 L22 90 L64 86Z'][v], 'url(#g)', '#1a1024', 3));
    s += P('M84 32 Q100 58 116 32', 'none', 'url(#g)', 6) + P('M68 128 Q100 148 132 128', 'none', 'url(#g)', 7) + P('M72 146 Q100 164 128 146', 'none', 'url(#g)', 4);
    if (v === 0) s += P('M100 56 V120', 'none', '#00000055', 3);
    if (t >= 1) s += P('M100 68 L118 90 L100 118 L82 90Z', 'url(#gem)', '#fff', 2);
    if (t >= 2) s += mirror(P('M74 74 Q70 100 82 120', 'none', 'url(#g)', 3.5));
    return s;
  },
  pants(v, t) {
    let s = P('M58 34 H142 L156 180 L116 184 L100 94 L84 184 L44 180Z', 'url(#m)', '#1a1024', 3.5);
    s += P('M56 30 H144 L146 52 H54Z', 'url(#g)', '#1a1024', 3);
    s += mirror(P(['M54 112 L86 114 L84 138 L52 136Z', 'M52 104 L90 106 L72 150Z', 'M50 108 L70 94 L90 110 L82 140 L56 140Z', 'M50 96 Q70 130 90 98 L86 140 Q70 156 54 140Z', 'M52 100 L90 100 L90 112 L60 118 L90 128 L90 140 L52 144Z'][v], 'url(#g)', '#1a1024', 2.5) + P('M45 166 L86 170', 'none', 'url(#g)', 7));
    if (t >= 3) s += mirror(P('M58 52 Q34 80 30 120 Q50 100 66 96 L70 54Z', 'url(#g)', '#1a1024', 2.5));
    if (t >= 1) s += C(100, 42, 9, 'url(#gem)', 'stroke="#fff" stroke-width="1.5"') + mirror(C(69, 123, 5, 'url(#gem)'));
    if (t >= 2) s += P('M100 52 L112 74 L100 96 L88 74Z', 'url(#g)', '#1a1024', 2);
    return s;
  },
  ring(v, t) {
    let s = E(100, 128, 56, 48, 'none', 'stroke="#1a1024" stroke-width="26"') + E(100, 128, 56, 48, 'none', 'stroke="url(#g)" stroke-width="19"')
      + E(100, 128, 56, 48, 'none', 'stroke="#ffffff66" stroke-width="3"');
    if (t >= 3) s += mirror(P('M80 76 Q50 70 30 40 Q36 80 58 98 Q70 90 84 92Z', 'url(#m)', '#1a1024', 2.5));
    s += P('M72 80 Q100 106 128 80 L120 66 L80 66Z', 'url(#g)', '#1a1024', 3);
    const size = 1 + t * 0.07;
    s += `<g transform="translate(100 60) scale(${size}) translate(-100 -60)">${P(['M100 24 L128 54 L100 88 L72 54Z', 'M100 28 Q132 28 132 58 Q132 88 100 88 Q68 88 68 58 Q68 28 100 28Z', 'M100 18 L112 44 L138 50 L118 68 L122 94 L100 80 L78 94 L82 68 L62 50 L88 44Z', 'M100 20 Q140 50 118 88 Q100 70 82 88 Q60 50 100 20Z', 'M76 30 H124 L140 58 L124 88 H76 L60 58Z'][v], 'url(#gem)', '#fff', 2.5)}${P('M86 50 L100 38 L108 46', 'none', '#fff', 4)}</g>`;
    if (t >= 2) s += mirror(C(52, 118, 6, 'url(#gem)'));
    return s;
  },

};

const RAINBOW = ['#ff4f6d', '#ffb03a', '#fff25a', '#4fff9a', '#4fd0ff', '#a45bff', '#ff4fd0'];
/** Mảnh SVG của một món (chưa xoay), id gradient có tiền tố để ghép nhiều món vào một tranh. */
function gearFragment(d, prefix = '') {
  const [light, deep, accent] = d.pal, t = Math.min(4, d.tier), supreme = d.tier >= 6;
  let defs = LG(prefix + 'm', light, deep, 1, 1) + RG(prefix + 'gem', '#ffffff', accent) + RG(prefix + 'aura', accent, accent, 0);
  defs += supreme
    ? `<linearGradient id="${prefix}g" x1="0" y1="0" x2="1" y2="1">${RAINBOW.map((c, i) => `<stop offset="${i / (RAINBOW.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>`
    : LG(prefix + 'g', d.tier >= 1 ? '#fff6c8' : '#d8c4a0', d.tier >= 1 ? accent : '#7a5c3a', 1, 1);
  const body = (d.slot === 'sword' ? WEAPON_ART[d.wtype] : GEAR[d.slot])(d.shape, t)
    .replace(/url\(#(m|g|gem)\)/g, `url(#${prefix}$1)`);
  return { defs, body };
}
const sparkle = (x, y, r, color = '#fff') => P(`M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r}Z`, color, 'none');

function itemArt(id) {
  if (CUSTOM_ART[id]) return CUSTOM_ART[id];
  if (artCache.has(id)) return artCache.get(id);
  const d = ITEMS[id];
  const { defs, body } = gearFragment(d);
  let back = d.tier >= 2 ? C(100, 100, 96, 'url(#aura)', `opacity="${Math.min(0.8, 0.2 + d.tier * 0.1)}"`) : '';
  if (d.set !== null) for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    back += P(`M100 100 L${100 + Math.cos(a - .09) * 110} ${100 + Math.sin(a - .09) * 110} L${100 + Math.cos(a + .09) * 110} ${100 + Math.sin(a + .09) * 110}Z`, d.tier >= 6 ? RAINBOW[i % 7] : d.pal[2], 'none', 0, 'opacity=".33"');
  }
  let front = '';
  if (d.tier >= 4) for (const [x, y, r] of [[30, 42, 10], [168, 56, 8], [160, 166, 11], [36, 156, 7]]) front += sparkle(x, y, r);
  const turn = d.slot === 'sword' && !['fist', 'tome', 'fan'].includes(d.wtype) ? `rotate(${d.wtype === 'bow' ? -25 : 40} 100 100)` : '';
  const url = svgURL(back + `<g transform="${turn}">${body}</g>` + front, defs);
  artCache.set(id, url);
  return url;
}
