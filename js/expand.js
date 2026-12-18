'use strict';
/* ===== MỞ RỘNG: hiệu ứng chiêu của 3 hệ mới, quái hệ mới ở các vùng ===== */

/* ----- Hiệu ứng ----- */
(() => {
  if (typeof VFX === 'undefined') return;
  const L = VFX.lib, { rand, later } = L, PAL = VFX.PAL;
  PAL.water = ['#ffffff', '#bfe8ff', '#3aa8ff', '#0a3a8a'];
  PAL.astral = ['#ffffff', '#fff6c8', '#9aa8ff', '#2a1a7a'];
  PAL.soul = ['#ffffff', '#c8fff4', '#3ad8b8', '#0a3a3a'];
  if (typeof IMPACT !== 'undefined') Object.assign(IMPACT.BLAST, { water: IMPACT.BLAST.ice, astral: IMPACT.BLAST.light, soul: IMPACT.BLAST.dark });
  const snake = c => [[c.C[0], c.C[1]], [c.B.x + c.B.w * 0.1, c.B.y], [c.B.x + c.B.w * 0.9, c.B.y + c.B.h], [c.T[0], c.T[1]]];
  const sky = (c, n, r, gap) => { for (let i = 0; i < n; i++) L.comet([c.B.x + rand(0.1, 0.9) * c.B.w, c.B.y - 90], [c.B.x + rand(0.1, 0.9) * c.B.w, c.B.y + rand(0.2, 0.9) * c.B.h], r, c.P, 0.6, i * gap, { rock: false }); };
  Object.assign(VFX.SHOWS, {
    water: [
      c => { L.dragon(snake(c), c.P, 24 * c.k, 1.0, { snake: true, len: 0.5 }); L.tide(c.B, c.P, 0.9); },
      c => { L.lotus(c.B.cx, c.B.y + c.B.h * 0.8, c.B.w * 0.3, c.P, 1.5); L.circle(c.B.cx, c.B.cy, c.B.w * 0.42, c.P, 1.5, { runes: '上善若水上善若水' }); L.aura(c.C[0], c.C[1], 60, c.P, 1.4); },
      c => { L.dim(c.P, 2.2, 0.7); L.tide(c.B, c.P, 1.8); L.dragon(snake(c), c.P, 42 * c.k, 1.8, { snake: true, len: 0.7 }); later(1.0, () => { L.pillar(c.T[0], c.T[1], 40, c.P, 0.8); FX.quake(18); }); },
    ],
    tide: [
      c => { for (let i = 0; i < 3; i++) L.arrow(c.C, c.T, c.P, i * 0.1, 1.4); L.slash(c.T[0], c.T[1], 80, 1.57, c.P, 0.3); },
      c => { L.dome(c.B.cx, c.B.cy, c.B.w * 0.46, c.P, 1.6, { glyph: '海' }); L.tide(c.B, c.P, 1.2); },
      c => { L.dim(c.P, 2.4, 0.8); L.vortex(c.B.cx, c.B.cy, c.B.w * 0.6, c.P, 2.2, { n: 60 }); L.phantom(c.B.cx, c.B.cy, c.B.w * 0.4, 2.0, c.P, L.eye, { delay: 0.2 }); later(1, () => { L.tide(c.B, c.P, 1); FX.quake(22); }); },
    ],
    astral: [
      c => sky(c, 4, 10, 0.08),
      c => { L.circle(c.B.cx, c.B.cy, c.B.w * 0.44, c.P, 1.6, { runes: '紫微斗數北斗七星', spin: 2 }); L.aura(c.C[0], c.C[1], 60, c.P, 1.4); },
      c => { L.dim(c.P, 2.4, 0.85); L.moon(c.B.cx, c.B.y + c.B.h * 0.25, c.B.w * 0.22, c.P, 2.2); L.meteors(c.B, 10, c.P, 18 * c.k); later(1.2, () => FX.quake(22)); },
    ],
    arcane: [
      c => { for (let i = 0; i < 3; i++) L.arrow(c.C, c.T, c.P, i * 0.12, 1); L.circle(c.C[0], c.C[1], 60, c.P, 0.9, { runes: 'ᚠᚢᚦᚨᚱᚲᚷᚹ' }); },
      c => { L.circle(c.B.cx, c.B.cy, c.B.w * 0.46, c.P, 1.8, { runes: '時空停止時空停止', spin: -1 }); L.dome(c.C[0], c.C[1], 70, c.P, 1.4, { glyph: '◈' }); },
      c => { L.dim(c.P, 2.3, 0.85); L.circle(c.B.cx, c.B.cy, c.B.w * 0.55, c.P, 2.2, { runes: 'ᛟᛞᛗᛚᛜᛝᛠᛡᚠᚢᚦᚨ', points: 12 }); L.blackhole(c.T[0], c.T[1], 90 * c.k, c.P, 1.6); later(0.9, () => { L.pillar(c.T[0], c.T[1], 44, c.P, 0.9); FX.quake(20); }); },
    ],
    soul: [
      c => { L.arrow(c.C, c.T, c.P, 0, 1.2); L.vortex(c.T[0], c.T[1], 60, c.P, 0.9); },
      c => { L.lotus(c.B.cx, c.B.y + c.B.h * 0.85, c.B.w * 0.28, c.P, 1.5); L.petals(c.B, c.P, 24, 1.6, { swirl: true }); },
      c => { L.dim(c.P, 2.4, 0.85); for (let i = 0; i < 5; i++) L.phantom(c.B.x + c.B.w * (0.12 + i * 0.19), c.B.cy + Math.sin(i * 2) * 50, 46 * c.k, 1.6, c.P, L.demon, { delay: i * 0.12 }); later(1.1, () => { L.vortex(c.T[0], c.T[1], 90, c.P, 0.8); FX.quake(18); }); },
    ],
    reaper: [
      c => { L.slash(c.T[0], c.T[1], 95, -0.6, c.P, 0, 0.45); L.slash(c.B.cx, c.B.cy, c.B.w * 0.5, -0.78, c.P, 0.1, 0.45); },
      c => { L.aura(c.C[0], c.C[1], 70, c.P, 1.5); L.circle(c.C[0], c.C[1], 80, c.P, 1.5, { runes: '冥界契約冥界契約' }); },
      c => { L.dim(c.P, 2.2, 0.9); L.slash(c.B.cx, c.B.cy, c.B.w * 0.8, -0.75, c.P, 0.3, 0.6); L.slash(c.T[0], c.T[1], 150, 0.8, c.P, 0.6, 0.6); later(0.7, () => { FX.flash('#6ff0d8', 0.5); FX.quake(26); }); },
    ],
  });
})();

/* ----- Quái hệ mới xuất hiện khi đi săn/khám phá ----- */
[
  [['Thủy Quỷ Ao Sen', '👻', 'water']],
  [['Hồ Yêu Lam Thủy', '🐸', 'water'], ['Đom Đóm Hồn', '👻', 'soul']],
  [['Hỏa Linh Hồn', '👻', 'soul']],
  [['Băng Hải Xà', '🐍', 'water'], ['Tuyết Tinh Linh', '🧚', 'astral']],
  [['Lôi Tinh Chòm Sao', '🌠', 'astral'], ['Thủy Lôi Ngư', '🐟', 'water']],
  [['Âm Binh Sa Mạc', '💀', 'soul'], ['Sa Mạc Tinh Quái', '🌠', 'astral']],
  [['Hải Yêu Siren', '🧜‍♀️', 'water'], ['Thủy Quái Kraken', '🐙', 'water']],
  [['Pháp Sư Tinh Tượng', '🧙', 'astral'], ['Bóng Ma Lâu Đài', '👻', 'soul']],
  [['Thiên Tinh Sứ', '🌠', 'astral'], ['Thủy Tiên Thị Nữ', '🧚', 'water']],
  [['Tử Thần Sứ Giả', '💀', 'soul'], ['Hư Không Tinh Ma', '👁️', 'astral']],
].forEach((list, i) => EXTRA_MOBS[i].push(...list));
