'use strict';
/* ===== BẢN ĐỒ NHÌN TỪ TRÊN: đảo thế giới, địa danh dạng mô hình, địa hình từng map ===== */

const svgData = (w, h, body) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>`);
const cached = (k, make) => { if (!artCache.has(k)) artCache.set(k, make()); return artCache.get(k); };
/** Số giả ngẫu nhiên cố định để bản đồ không đổi giữa các lần vẽ. */
const scatter = (i, seed, range) => { const v = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453; return (v - Math.floor(v)) * range; };

/* ----- vật trang trí (gốc tọa độ ở chân vật) ----- */
const at = (x, y, s, body) => `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${s})">${body}</g>`;
const DECO = {
  tree: '<ellipse cy="2" rx="16" ry="5" fill="#0003"/><rect x="-3" y="-14" width="6" height="16" fill="#6b4226"/><circle cy="-26" r="17" fill="#3f9a45"/><circle cx="-6" cy="-31" r="9" fill="#62bb57"/>',
  pine: '<ellipse cy="2" rx="14" ry="5" fill="#0003"/><path d="M0 -52 L16 -26 H8 L20 -6 H-20 L-8 -26 H-16Z" fill="#1f6b4a" stroke="#0f3a2a" stroke-width="2"/><path d="M0 -52 L-8 -38 H4Z" fill="#4a9a6a"/>',
  snowpine: '<path d="M0 -52 L16 -26 H8 L20 -6 H-20 L-8 -26 H-16Z" fill="#3a7a82"/><path d="M0 -52 L12 -33 L4 -36 L-2 -30 L-12 -33Z M8 -26 L20 -6 L6 -12Z" fill="#fff"/>',
  bamboo: '<path d="M-10 0 V-46 M0 2 V-58 M10 0 V-40" stroke="#4d9a3c" stroke-width="5"/><path d="M0 -58 l16 -6 M-10 -46 l-16 -4 M10 -40 l16 2 M0 -40 l-14 -8" stroke="#79c653" stroke-width="5" stroke-linecap="round"/>',
  rock: '<ellipse cy="2" rx="18" ry="5" fill="#0003"/><path d="M-18 0 L-12 -18 L4 -24 L18 -8 L16 0Z" fill="#9aa0a8" stroke="#5a6068" stroke-width="2"/><path d="M-12 -18 L4 -24 L0 -8Z" fill="#c3c8cf"/>',
  mountain: '<path d="M-46 0 L-6 -62 L12 -38 L22 -50 L48 0Z" fill="#9a7a68" stroke="#5c4438" stroke-width="3"/><path d="M-6 -62 L7 -44 L-2 -46 L-8 -38 L-18 -44Z" fill="#fff"/>',
  lava: '<ellipse rx="30" ry="13" fill="#5a1a10"/><ellipse rx="22" ry="9" fill="#ff6a1f"/><ellipse cx="-4" cy="-2" rx="9" ry="4" fill="#ffd24a"/>',
  crystal: '<path d="M-14 0 L-18 -22 L-8 -30 L-4 0Z M-4 0 L0 -44 L12 -30 L8 0Z M8 0 L18 -20 L24 -10 L18 0Z" fill="#bff0ff" stroke="#3a8ac0" stroke-width="2"/>',
  bolt: '<path d="M4 -48 L-12 -22 H0 L-8 0 L16 -30 H3Z" fill="#fff27a" stroke="#7a5a00" stroke-width="2"/>',
  cactus: '<path d="M0 0 V-40 M0 -20 H-13 V-32 M0 -14 H13 V-28" stroke="#3f8a4a" stroke-width="8" fill="none" stroke-linecap="round"/>',
  palm: '<path d="M0 0 q8 -22 2 -44" stroke="#8a5a2c" stroke-width="6" fill="none"/><path d="M2 -44 q-22 -14 -32 6 q20 -8 32 -6 q-6 -24 -26 -20 q18 4 26 20 q8 -22 28 -16 q-18 2 -28 16 q22 -8 30 12 q-14 -14 -30 -12Z" fill="#3fa84a" stroke="#1f6a2a" stroke-width="1.5"/>',
  coral: '<path d="M0 0 V-24 M0 -10 L-12 -22 M0 -14 L12 -28" stroke="#ff7a8a" stroke-width="7" fill="none" stroke-linecap="round"/>',
  ruin: '<rect x="-20" y="-32" width="10" height="32" fill="#cfc8b8"/><rect x="8" y="-22" width="10" height="22" fill="#b8b0a0"/><rect x="-25" y="-38" width="20" height="7" fill="#e4ddcc"/>',
  cloud: '<g fill="#fff" opacity=".9"><circle cx="-18" cy="-8" r="13"/><circle cy="-16" r="18"/><circle cx="20" cy="-8" r="14"/><rect x="-24" y="-9" width="48" height="12" rx="6"/></g>',
  spike: '<path d="M-14 0 L-4 -46 L4 0Z M2 0 L14 -30 L20 0Z" fill="#2a0c18" stroke="#ff3a5a" stroke-width="2"/>',
  wave: '<path d="M-22 0 q11 -9 22 0 t22 0" stroke="#fff" stroke-width="3.5" fill="none" opacity=".65" stroke-linecap="round"/>',
};

/* ----- địa danh trên bản đồ thế giới ----- */
const base = (top, side, rim = '#fff') => `<path d="M16 118 Q20 90 110 84 Q200 90 204 118 L196 140 Q160 168 110 168 Q60 168 24 140Z" fill="${side}" stroke="${rim}" stroke-width="9"/><ellipse cx="110" cy="118" rx="92" ry="31" fill="${top}"/>`;
const hut = (x, y, s, roof) => at(x, y, s, `<rect x="-20" y="-28" width="40" height="28" fill="#f2e2bc" stroke="#5a3a20" stroke-width="2"/><path d="M-32 -26 Q-18 -30 -14 -48 H14 Q18 -30 32 -26Z" fill="${roof}" stroke="#2a1a10" stroke-width="2.5"/><rect x="-6" y="-17" width="12" height="17" fill="#6a3a1c"/>`);
const tower = (x, y, w, h, wall, roof) => `<rect x="${x - w / 2}" y="${y - h}" width="${w}" height="${h}" fill="${wall}" stroke="#241838" stroke-width="3"/><path d="M${x - w / 2 - 6} ${y - h} L${x} ${y - h - w * 1.1} L${x + w / 2 + 6} ${y - h}Z" fill="${roof}" stroke="#241838" stroke-width="3"/><rect x="${x - 4}" y="${y - h + 10}" width="8" height="13" rx="4" fill="#ffe07a"/>`;

const LANDMARKS = {
  bamboo: () => base('#7fcf5a', '#8a6a44') + at(40, 112, 1, DECO.bamboo) + at(182, 114, 1, DECO.bamboo) + hut(86, 112, 1.15, '#2f7a6a') + hut(142, 122, 0.95, '#c8503a') + at(112, 140, .6, DECO.tree) + at(60, 132, .55, DECO.tree),
  forest: () => base('#3f8a52', '#4a3424') + [[52, 112, 1.5], [96, 96, 1.9], [150, 106, 1.7], [178, 128, 1.2], [38, 136, 1.1]].map(([x, y, s]) => at(x, y, s, DECO.pine)).join('')
    + '<path d="M84 150 V118 M136 150 V118 M76 120 H144" stroke="#8a5a2c" stroke-width="9"/><rect x="94" y="126" width="32" height="20" fill="#c9954a" stroke="#5a3a20" stroke-width="2.5"/>',
  volcano: () => base('#6a3a30', '#3a1c18') + '<path d="M34 124 L88 34 H132 L188 124 Q112 148 34 124Z" fill="#8a3a2a" stroke="#3a120c" stroke-width="4"/><ellipse cx="110" cy="36" rx="23" ry="8" fill="#ffd24a" stroke="#a8300c" stroke-width="4"/><path d="M96 40 L104 80 L92 112 M118 42 L130 70 L124 96 L142 128" stroke="#ff7a1f" stroke-width="8" fill="none" stroke-linecap="round"/><g fill="#555" opacity=".75"><circle cx="112" cy="14" r="13"/><circle cx="132" cy="4" r="10"/></g>' + at(46, 140, .9, DECO.lava),
  snow: () => base('#f4fbff', '#8fb4d4') + at(50, 118, 1.5, DECO.snowpine) + at(176, 122, 1.3, DECO.snowpine) + '<path d="M66 126 Q68 62 112 60 Q156 62 158 126Z" fill="#eaf8ff" stroke="#4a8ac0" stroke-width="3.5"/><path d="M72 100 H152 M80 80 H144 M96 100 V80 M128 100 V80 M110 80 V62 M88 126 V100 M136 126 V100" stroke="#9fcbe8" stroke-width="2.5"/><path d="M96 128 Q98 104 112 104 Q126 104 128 128Z" fill="#2a4a70"/>' + at(112, 56, 1.1, DECO.crystal),
  storm: () => base('#8a7ab8', '#40305c') + tower(110, 128, 46, 52, '#d8ccf0', '#5a2fa8') + '<path d="M70 82 Q90 78 96 62 H124 Q130 78 150 82Z" fill="#5a2fa8" stroke="#241838" stroke-width="3"/>' + at(52, 126, 1, DECO.ruin) + at(172, 128, 1, DECO.ruin) + at(56, 66, 1.2, DECO.bolt) + at(166, 60, 1.4, DECO.bolt),
  desert: () => base('#f2cc78', '#b8803c') + '<path d="M46 124 L96 46 L146 124Z" fill="#e8b04a" stroke="#7a4a18" stroke-width="3.5"/><path d="M96 46 L146 124 H112Z" fill="#b87c2c"/><path d="M118 132 L152 82 L186 132Z" fill="#dc9e40" stroke="#7a4a18" stroke-width="3"/>' + at(48, 138, 1.1, DECO.palm) + '<ellipse cx="100" cy="142" rx="28" ry="9" fill="#48c0d8"/>',
  ocean: () => base('#4fd0e0', '#1c7a9a') + '<ellipse cx="112" cy="122" rx="62" ry="19" fill="#f0dca0"/>' + tower(112, 120, 40, 38, '#d8f4f0', '#1f8a8a') + tower(80, 124, 22, 28, '#d8f4f0', '#1f8a8a') + tower(144, 124, 22, 28, '#d8f4f0', '#1f8a8a') + at(52, 130, 1, DECO.palm) + at(172, 134, 1, DECO.coral) + at(70, 150, .8, DECO.wave) + at(150, 150, .8, DECO.wave),
  castle: () => base('#8fcf6a', '#6a5a80') + '<ellipse cx="110" cy="124" rx="70" ry="22" fill="#6fc8f0"/><ellipse cx="110" cy="119" rx="55" ry="17" fill="#c8c0dc"/>' + '<rect x="70" y="72" width="80" height="48" fill="#9a8ac8" stroke="#241838" stroke-width="3.5"/>' + tower(70, 122, 26, 66, '#8574b8', '#5a2f8a') + tower(150, 122, 26, 66, '#8574b8', '#5a2f8a') + tower(110, 82, 30, 30, '#a898d8', '#5a2f8a') + '<path d="M96 120 V98 Q110 82 124 98 V120Z" fill="#4a2c1c" stroke="#241838" stroke-width="3"/><path d="M110 19 V4 l18 6 -18 7" fill="#ff5a6a" stroke="#ff5a6a" stroke-width="2"/>',
  heaven: () => '<path d="M30 104 H190 L152 146 L132 136 L112 168 L88 138 L66 144Z" fill="#9aa8cc" stroke="#fff" stroke-width="9"/><ellipse cx="110" cy="104" rx="82" ry="22" fill="#9ae0a0" stroke="#fff" stroke-width="6"/>' + tower(110, 104, 48, 34, '#fff4dc', '#e0a82a') + hut(58, 108, .75, '#e0a82a') + hut(164, 108, .75, '#e0a82a') + at(50, 160, 1.2, DECO.cloud) + at(170, 158, 1.3, DECO.cloud),
  demon: () => base('#3a1424', '#14040c', '#ff9aac') + '<path d="M56 126 L62 60 L74 82 L86 40 L98 74 L110 14 L122 74 L134 40 L146 82 L158 60 L164 126Z" fill="#240a18" stroke="#ff3a5a" stroke-width="3.5"/><path d="M96 126 V98 Q110 80 124 98 V126Z" fill="#ff2a4a"/><circle cx="86" cy="80" r="6" fill="#ffd24a"/><circle cx="134" cy="80" r="6" fill="#ffd24a"/><circle cx="110" cy="52" r="8" fill="#ff2a4a"/>' + at(36, 134, 1, DECO.spike) + at(186, 136, 1, DECO.spike) + at(70, 148, .7, DECO.lava),
};
const landmarkArt = areaId => cached(`land${areaId}`, () => svgData(220, 180, LANDMARKS[AREAS[areaId].theme]()));

/* ----- đảo thế giới 1000 x 1600 ----- */
const GROUND = { bamboo: '#8fd45a', forest: '#4f9a54', volcano: '#8a5546', snow: '#eaf6ff', storm: '#8f82b4', desert: '#eecb7a', ocean: '#5fc9c8', castle: '#86c46a', heaven: '#cfe4ff', demon: '#4a2436' };
const SCATTER = { bamboo: ['bamboo', 'tree', 'tree'], forest: ['pine', 'pine', 'tree'], volcano: ['rock', 'lava', 'mountain'], snow: ['snowpine', 'snowpine', 'crystal'], storm: ['rock', 'ruin', 'bolt'], desert: ['cactus', 'palm', 'rock'], ocean: ['palm', 'coral', 'wave'], castle: ['tree', 'ruin', 'pine'], heaven: ['cloud', 'cloud', 'crystal'], demon: ['spike', 'spike', 'lava'] };

function worldTerrain() {
  return cached('worldTerrain', () => {
    const land = 'M180 1580 Q40 1560 60 1440 Q20 1320 90 1230 Q40 1130 100 1040 Q30 940 90 850 Q50 740 110 660 Q40 560 100 470 Q60 360 150 300 Q110 180 260 150 Q380 40 560 80 Q700 20 850 90 Q980 150 920 280 Q990 400 900 500 Q970 600 920 700 Q990 820 910 920 Q970 1040 900 1120 Q990 1240 920 1340 Q960 1480 830 1530 Q690 1610 540 1560 Q360 1620 180 1580Z';
    let body = `<defs><linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a6fb8"/><stop offset="1" stop-color="#48c4e8"/></linearGradient><clipPath id="isle"><path d="${land}"/></clipPath></defs><rect width="1000" height="1600" fill="url(#sea)"/>`;
    for (let i = 0; i < 150; i++) body += at(scatter(i, 3, 1000), scatter(i, 11, 1600), .7, DECO.wave);
    body += `<path d="${land}" fill="none" stroke="#bff4ff" stroke-width="52" opacity=".55"/><path d="${land}" fill="#f4dc9a" stroke="#f4dc9a" stroke-width="24"/><g clip-path="url(#isle)"><rect width="1000" height="1600" fill="${GROUND.bamboo}"/>`;
    // mỗi map là một vùng đất có màu riêng, loang vào nhau
    for (const a of AREAS) {
      const x = a.pos[0] * 10, y = a.pos[1] * 16;
      body += `<path d="M${x - 330} ${y} Q${x - 260} ${y - 150} ${x - 40} ${y - 115} Q${x + 170} ${y - 175} ${x + 320} ${y - 20} Q${x + 280} ${y + 135} ${x + 60} ${y + 110} Q${x - 190} ${y + 160} ${x - 330} ${y}Z" fill="${GROUND[a.theme]}" stroke="${GROUND[a.theme]}" stroke-width="34" stroke-opacity=".45"/>`;
    }
    body += '</g><path d="M520 1600 Q470 1420 560 1300 T470 1040 T540 780 T450 520 T520 300" stroke="#6fd0ee" stroke-width="26" fill="none" stroke-linecap="round" opacity=".85"/>';
    // cây cối, núi đá theo từng vùng, tránh đè lên địa danh
    const items = [];
    for (const a of AREAS) {
      const cx = a.pos[0] * 10, cy = a.pos[1] * 16;
      for (let i = 0; i < 46; i++) {
        const x = cx - 300 + scatter(i, a.id + 1, 600), y = cy - 130 + scatter(i, a.id + 23, 260);
        if (x < 110 || x > 890 || y < 130 || y > 1540 || (Math.abs(x - cx) < 140 && Math.abs(y - cy) < 105)) continue;
        items.push([y, at(x, y, 0.75 + scatter(i, 5, 0.45), DECO[SCATTER[a.theme][i % 3]])]);
      }
    }
    body += items.sort((p, q) => p[0] - q[0]).map(p => p[1]).join('');
    body += at(120, 120, 2.2, DECO.cloud) + at(900, 1580, 2, DECO.cloud) + at(60, 700, 1.4, DECO.cloud) + at(955, 380, 1.5, DECO.cloud);
    return svgData(1000, 1600, body);
  });
}

/* ----- địa hình nhìn từ trên của bản đồ nhiệm vụ 1200 x 700 ----- */
function regionTerrain(areaId) {
  return cached(`region${areaId}`, () => {
    const a = AREAS[areaId], g = GROUND[a.theme];
    let body = `<rect width="1200" height="700" fill="${g}"/>`;
    for (let i = 0; i < 16; i++) body += `<ellipse cx="${scatter(i, areaId + 2, 1200)}" cy="${scatter(i, areaId + 31, 700)}" rx="${60 + scatter(i, 7, 130)}" ry="${35 + scatter(i, 9, 65)}" fill="${i % 2 ? '#fff' : '#000'}" opacity=".07"/>`;
    const water = a.theme === 'volcano' || a.theme === 'demon' ? '#ff6a1f' : a.theme === 'desert' ? '#d8a455' : '#58c4ea';
    const wx = 300 + areaId * 61 % 500;
    body += `<path d="M${wx} -20 Q${wx + 220} 190 ${wx + 40} 360 T${wx + 170} 720" stroke="#0003" stroke-width="62" fill="none"/><path d="M${wx} -20 Q${wx + 220} 190 ${wx + 40} 360 T${wx + 170} 720" stroke="${water}" stroke-width="46" fill="none"/>`;
    const items = [];
    for (let i = 0; i < 130; i++) {
      const x = scatter(i, areaId + 4, 1200), y = 30 + scatter(i, areaId + 57, 690);
      items.push([y, at(x, y, 0.8 + scatter(i, 13, 0.7), DECO[SCATTER[a.theme][i % 3]])]);
    }
    body += items.sort((p, q) => p[0] - q[0]).map(p => p[1]).join('');
    return svgData(1200, 700, body);
  });
}

/* ----- địa điểm nhiệm vụ: mỗi nhiệm vụ một mô hình nhỏ trên bệ ----- */
const SPOT_SIDE = { bamboo: '#8a6a44', forest: '#4a3424', volcano: '#3a1c18', snow: '#8fb4d4', storm: '#40305c', desert: '#b8803c', ocean: '#1c7a9a', castle: '#6a5a80', heaven: '#9aa8cc', demon: '#14040c' };
const SPOT_FEATURES = [
  (a, deco) => hut(100, 126, 1.5, a.color) + at(166, 128, 1, deco(0)),
  a => `<path d="M58 130 L108 56 L158 130Z" fill="${a.color}" stroke="#2a1a10" stroke-width="4"/><path d="M90 130 L108 92 L126 130Z" fill="#3a2418"/>` + at(180, 134, .8, DECO.lava),
  () => '<ellipse cx="110" cy="122" rx="38" ry="14" fill="#2a8ac8" stroke="#b8b0a0" stroke-width="10"/><path d="M74 118 V70 M146 118 V70" stroke="#6b4226" stroke-width="8"/><path d="M60 76 L110 46 L160 76Z" fill="#c8503a" stroke="#2a1a10" stroke-width="3"/>',
  (a, deco) => at(72, 124, 1.8, deco(0)) + at(128, 112, 2.2, deco(1)) + at(160, 134, 1.4, deco(0)),
  a => tower(70, 128, 30, 60, '#a8a0b8', a.color) + tower(150, 128, 30, 60, '#a8a0b8', a.color) + '<path d="M70 128 V90 H150 V128 H128 V108 Q110 92 92 108 V128Z" fill="#8a829c" stroke="#241838" stroke-width="3"/>',
  (a, deco) => hut(78, 120, 1, '#c8503a') + hut(142, 130, 1.1, a.color) + at(110, 100, 1.1, deco(2)),
  () => at(110, 124, 2.6, DECO.ruin) + at(166, 134, 1.2, DECO.crystal),
  () => '<ellipse cx="110" cy="124" rx="70" ry="20" fill="#48b8e0"/><path d="M48 124 Q110 58 172 124" fill="none" stroke="#a8683a" stroke-width="16"/><path d="M68 106 V126 M92 90 V122 M128 90 V122 M152 106 V126" stroke="#6b4226" stroke-width="6"/>',
  a => `<path d="M62 132 V70 M158 132 V70" stroke="#c8503a" stroke-width="13"/><path d="M40 66 Q110 46 180 66 M52 88 H168" stroke="#c8503a" stroke-width="12" fill="none"/><circle cx="110" cy="112" r="20" fill="${a.color}" opacity=".9"/><circle cx="110" cy="112" r="9" fill="#fff"/>`,
];
/** Mô hình địa điểm của nhiệm vụ qi; nhiệm vụ cuối là địa danh của map. */
function spotArt(areaId, qi) {
  if (qi === 9) return landmarkArt(areaId);
  return cached(`spot${areaId}_${qi}`, () => {
    const a = AREAS[areaId], deco = i => DECO[SCATTER[a.theme][i]];
    return svgData(220, 180, base(GROUND[a.theme], SPOT_SIDE[a.theme]) + SPOT_FEATURES[qi](a, deco));
  });
}

/* ----- địa hình dọc của một khu: 1000 x 1600 ----- */
function regionAtlas(areaId, points) {
  return cached(`atlas${areaId}`, () => {
    const a = AREAS[areaId], g = GROUND[a.theme], theme = a.theme;
    const hot = theme === 'volcano' || theme === 'demon';
    const sea = hot ? '#b83a14' : theme === 'desert' ? '#c9953f' : theme === 'heaven' ? '#7fb8f4' : '#3aa8dc';
    const land = 'M170 1585 Q30 1540 75 1400 Q25 1270 85 1150 Q40 1010 95 900 Q30 760 85 640 Q45 500 100 380 Q50 230 170 140 Q300 25 520 60 Q760 15 870 130 Q975 240 915 380 Q975 520 910 650 Q970 790 915 910 Q975 1060 905 1170 Q975 1310 915 1420 Q930 1575 760 1560 Q620 1615 470 1570 Q310 1615 170 1585Z';
    let body = `<defs><clipPath id="isle"><path d="${land}"/></clipPath></defs><rect width="1000" height="1600" fill="${sea}"/>`;
    for (let i = 0; i < 130; i++) body += at(scatter(i, areaId + 3, 1000), scatter(i, areaId + 11, 1600), .7, DECO[theme === 'heaven' ? 'cloud' : 'wave']);
    body += `<path d="${land}" fill="none" stroke="#fff" stroke-width="50" opacity=".35"/><path d="${land}" fill="${g}" stroke="${theme === 'snow' ? '#cfe8ff' : '#f4dc9a'}" stroke-width="22"/><g clip-path="url(#isle)">`;
    for (let i = 0; i < 26; i++) body += `<ellipse cx="${scatter(i, areaId + 2, 1000)}" cy="${scatter(i, areaId + 31, 1600)}" rx="${70 + scatter(i, 7, 150)}" ry="${40 + scatter(i, 9, 80)}" fill="${i % 2 ? '#fff' : '#000'}" opacity=".08"/>`;
    const wx = 330 + areaId * 47 % 300;
    const river = `M${wx} 20 Q${wx + 260} 260 ${wx + 20} 520 T${wx + 120} 1030 T${wx} 1600`;
    body += `<path d="${river}" stroke="#0002" stroke-width="54" fill="none"/><path d="${river}" stroke="${hot ? '#ff7a1f' : theme === 'desert' ? '#e0b060' : '#6fd0ee'}" stroke-width="40" fill="none"/></g>`;
    const items = [];
    for (let i = 0; i < 300; i++) {
      const x = 100 + scatter(i, areaId + 4, 800), y = 130 + scatter(i, areaId + 57, 1420);
      if (points.some(([px, py]) => Math.abs(x - px * 10) < 135 && y - py * 16 > -90 && y - py * 16 < 105)) continue;
      items.push([y, at(x, y, 0.75 + scatter(i, 13, 0.6), DECO[SCATTER[theme][i % 3]])]);
    }
    body += items.sort((p, q) => p[0] - q[0]).map(p => p[1]).join('');
    return svgData(1000, 1600, body);
  });
}
