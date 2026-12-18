'use strict';
/* ===== TRANH CỦA BA HỆ MỚI (Thủy, Tinh Tú, U Hồn) VÀ 6 NHÂN VẬT ĐI KÈM ===== */
Object.assign(PALETTE, {
  water:  { a: '#a8e4ff', b: '#1a5ea8', dark: '#04162e', glow: '#3aa8ff', eye: '#e0f8ff' },
  astral: { a: '#d8dcff', b: '#2a2a7a', dark: '#05051a', glow: '#9aa8ff', eye: '#fff6a8' },
  soul:   { a: '#b8fff0', b: '#1a4a52', dark: '#020f12', glow: '#6ff0d8', eye: '#c8fff4' },
});
Object.assign(HERO_BODY, {
  naiad:    { robe: ['#d8f4ff', '#1a6ab8'], trim: '#ffffff', hair: ['#4ab8ff', '#0a2a5a'], skin: '#fde6dc', eye: '#2a8aff', aura: '#7ad0ff', female: true, hat: 'gem', arm: 'orb' },
  poseidon: { robe: ['#3a9ad8', '#0a2a4a'], trim: '#ffd24a', hair: ['#e8f4ff', '#8aa8c8'], skin: '#e8c0a0', eye: '#4af0ff', aura: '#3aa8ff', hat: 'crown', arm: 'spear' },
  ziwei:    { robe: ['#5a5ad8', '#0a0a3a'], trim: '#ffe08a', hair: ['#2a2a4a', '#05050f'], skin: '#f6dcc8', eye: '#fff6a8', aura: '#9aa8ff', hat: 'stars', arm: 'orb' },
  merlin:   { robe: ['#4a3ab8', '#12083a'], trim: '#c8b0ff', hair: ['#f4f4ff', '#a8a8c8'], skin: '#f0d0b8', eye: '#a8c8ff', aura: '#b08aff', hat: 'hood', arm: 'staff' },
  mengpo:   { robe: ['#c8fff0', '#1a5a5a'], trim: '#ff8a5a', hair: ['#e8e8e8', '#7a8a8a'], skin: '#f4dcd0', eye: '#4af0d0', aura: '#6ff0d8', female: true, hat: 'veil', arm: 'staff' },
  thanatos: { robe: ['#2a3a3a', '#020808'], trim: '#6ff0d8', hair: ['#1a1a1a', '#000000'], skin: '#c8d0d0', eye: '#6ff0d8', aura: '#3ad8b8', hat: 'hood', arm: 'axe' },
});
Object.assign(GLYPHS, {
  water: ['#1a5ea8', P('M100 26 Q150 96 146 124 Q140 166 100 166 Q60 166 54 124 Q50 96 100 26Z', '#7ad0ff', '#04162e', 5) + P('M64 124 Q82 108 100 124 Q118 140 136 124', 'none', '#ffffff', 7) + C(82, 96, 9, '#ffffff', 'opacity=".8"')],
  astral: ['#2a2a7a', P('M100 22 L116 78 L176 80 L128 114 L146 172 L100 138 L54 172 L72 114 L24 80 L84 78Z', '#fff6a8', '#05051a', 5) + C(100, 104, 14, '#9aa8ff') + C(160, 34, 7, '#fff') + C(36, 150, 5, '#fff')],
  soul: ['#1a4a52', P('M100 26 Q148 30 150 84 Q152 130 136 168 L122 150 L108 172 L94 150 L80 172 L66 150 L58 168 Q48 128 50 84 Q52 30 100 26Z', '#c8fff4', '#020f12', 5) + mirror(C(82, 86, 12, '#020f12')) + P('M88 120 Q100 130 112 120', 'none', '#020f12', 6)],
});
for (const key of ['water', 'astral', 'soul']) ELEMENTS[key].icon = ico(key, 'sm');

/* ----- Tranh 3 loại vũ khí mới: Phiến (quạt), Liêm Đao (lưỡi hái), Ma Thư ----- */
Object.assign(WEAPON_ART, {
  fan(v, t) {
    const n = 7 + v * 2, ribs = [];
    for (let i = 0; i < n; i++) { const q = -2.4 + i * (1.7 / (n - 1)) * 1.0; ribs.push([100 + Math.cos(q) * 92, 150 + Math.sin(q) * 92]); }
    let s = P(`M100 150 ${ribs.map(([x, y]) => `L${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')} Z`, 'url(#m)', '#1a1024', 3);
    s += ribs.map(([x, y]) => P(`M100 150 L${x.toFixed(1)} ${y.toFixed(1)}`, 'none', '#1a1024', 2)).join('');
    s += P(`M${ribs[0][0].toFixed(1)} ${ribs[0][1].toFixed(1)} ${ribs.map(([x, y]) => `L${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')}`, 'none', 'url(#g)', t >= 2 ? 7 : 4);
    if (t >= 2) s += C(100, 92, 16, 'url(#gem)', 'stroke="#fff" stroke-width="2"');
    if (t >= 3) s += P('M70 104 Q100 70 130 104', 'none', '#fff', 3);
    s += C(100, 150, 10, 'url(#g)', 'stroke="#1a1024" stroke-width="2.5"') + P('M100 160 Q96 180 104 196', 'none', 'url(#g)', 3);
    return s;
  },
  scythe(v, t) {
    const blade = ['M96 30 Q30 20 10 70 Q50 44 96 52Z', 'M96 28 Q20 6 6 84 Q30 56 60 52 Q76 50 96 54Z', 'M96 26 Q44 10 18 40 Q8 58 14 80 Q36 50 96 54Z'][v];
    let s = P('M100 20 L108 196', 'none', '#3a2414', 10) + P('M100 20 L108 196', 'none', 'url(#g)', 3);
    s += P(blade, 'url(#m)', '#1a1024', 3) + P('M92 40 Q50 36 26 62', 'none', '#ffffff', 2.5);
    if (t >= 2) s += C(100, 40, 9, 'url(#gem)', 'stroke="#fff" stroke-width="1.5"');
    if (t >= 3) s += P('M100 20 Q120 6 128 22 Q114 18 104 30Z', 'url(#g)', '#1a1024', 2);
    s += C(108, 192, 7, 'url(#g)', 'stroke="#1a1024" stroke-width="2"');
    return s;
  },
  tome(v, t) {
    let s = P('M40 50 L100 60 L160 50 L160 160 L100 170 L40 160Z', '#1a1024') + P('M46 46 L100 56 L100 164 L46 154Z', 'url(#m)', '#1a1024', 3)
      + P('M154 46 L100 56 L100 164 L154 154Z', 'url(#m)', '#1a1024', 3) + P('M100 56 V164', 'none', 'url(#g)', 4);
    s += [74, 126].map(x => C(x, 106, 18 + v * 2, 'none', 'stroke="url(#g)" stroke-width="3"')).join('');
    s += ['ᚠ', 'ᛟ'].map((r, i) => `<text x="${74 + i * 52}" y="114" font-size="22" text-anchor="middle" fill="#fff" font-weight="900">${r}</text>`).join('');
    if (t >= 2) s += C(100, 40, 12, 'url(#gem)', 'stroke="#fff" stroke-width="2"');
    if (t >= 3) s += [[40, 50], [160, 50], [40, 160], [160, 160]].map(([x, y]) => C(x, y, 6, 'url(#g)', 'stroke="#1a1024" stroke-width="1.5"')).join('');
    return s;
  },
});
