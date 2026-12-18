'use strict';
/* ===== PHONG CẢNH 10 MAP, NHÂN VẬT TOÀN THÂN VÀ BIỂU TƯỢNG GIAO DIỆN (SVG tự vẽ) ===== */

/* ----- Phong cảnh 1200x700 ----- */
const SCENES = {
  bamboo:  { sky: ['#7fc9e8', '#ffe9c0'], far: '#7aa9a0', mid: '#4f8a6a', ground: ['#5c9a4e', '#23482c'], orb: '#fff6cf', roof: '#2f5d52', wall: '#e9ddc0', style: 'east' },
  forest:  { sky: ['#1b3340', '#6f9a8c'], far: '#35584f', mid: '#1f3d38', ground: ['#2f4a36', '#0f1f18'], orb: '#d9fff0', roof: '#4a3424', wall: '#8a6e4c', style: 'hut' },
  volcano: { sky: ['#2a0a14', '#ff8a3d'], far: '#5c1f1c', mid: '#3a1212', ground: ['#4a231c', '#170806'], orb: '#ffcf7a', roof: '#241014', wall: '#8a5a48', style: 'hut' },
  snow:    { sky: ['#3d5f94', '#e6f4ff'], far: '#a9c4e0', mid: '#7e9cc4', ground: ['#f2f9ff', '#8fb0d4'], orb: '#ffffff', roof: '#e8f4ff', wall: '#7a5a48', style: 'hut' },
  storm:   { sky: ['#14092e', '#6a56a8'], far: '#33245c', mid: '#221743', ground: ['#3f3566', '#150f28'], orb: '#e2cfff', roof: '#2b1a52', wall: '#b7a8d4', style: 'east' },
  desert:  { sky: ['#ff9d5c', '#ffe6a8'], far: '#d99a55', mid: '#c27f3c', ground: ['#e8b866', '#8a5524'], orb: '#fff3c4', roof: '#a8452c', wall: '#f0d9a8', style: 'dome' },
  ocean:   { sky: ['#06243d', '#3aa8b8'], far: '#14607a', mid: '#0c4560', ground: ['#c9b27c', '#3c4a48'], orb: '#d4fbff', roof: '#1f6f6a', wall: '#d8cfae', style: 'hut' },
  castle:  { sky: ['#0d0f33', '#6c63b0'], far: '#2c2a60', mid: '#1d1b45', ground: ['#4a4670', '#17152c'], orb: '#f0ecff', roof: '#7a2f55', wall: '#b3aed0', style: 'west' },
  heaven:  { sky: ['#6fb4ff', '#fff0d0'], far: '#c9d8ff', mid: '#e8e4ff', ground: ['#ffffff', '#b9c4f0'], orb: '#fff7c8', roof: '#d9a62e', wall: '#fff4dc', style: 'east' },
  demon:   { sky: ['#0d0208', '#8a1230'], far: '#3a0818', mid: '#24040f', ground: ['#2c0c16', '#0a0206'], orb: '#ff4a5e', roof: '#12040a', wall: '#4a1c2c', style: 'west' },
};

function house(x, y, s, T) {
  const roof = {
    east: `<path d="M-95 -70 Q-60 -78 -48 -118 L48 -118 Q60 -78 95 -70 Q55 -62 50 -66 L-50 -66 Q-55 -62 -95 -70Z" fill="${T.roof}"/><path d="M-62 -134 Q-40 -140 -30 -164 L30 -164 Q40 -140 62 -134Z" fill="${T.roof}"/><rect x="-26" y="-136" width="52" height="20" fill="${T.wall}"/><path d="M-48 -118H48 M-30 -164H30" stroke="#ffd778" stroke-width="4"/>`,
    hut: `<path d="M-74 -64 L0 -128 L74 -64Z" fill="${T.roof}" stroke="#0005" stroke-width="3"/><path d="M-60 -70 L0 -122 L60 -70" fill="none" stroke="#fff3" stroke-width="5"/>`,
    dome: `<path d="M-52 -66 Q-52 -122 0 -140 Q52 -122 52 -66Z" fill="${T.roof}"/><path d="M0 -140V-164" stroke="#ffd778" stroke-width="5"/><circle cy="-168" r="7" fill="#ffd778"/>`,
    west: `<path d="M-58 -66 L-34 -128 L34 -128 L58 -66Z" fill="${T.roof}"/><rect x="34" y="-150" width="30" height="150" fill="${T.wall}"/><path d="M28 -150 L49 -212 L70 -150Z" fill="${T.roof}"/><path d="M49 -212V-232l22 7-22 8" fill="#ffd778" stroke="#ffd778" stroke-width="2"/><rect x="43" y="-128" width="12" height="22" rx="6" fill="#ffd778"/>`,
  }[T.style];
  return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cy="2" rx="80" ry="12" fill="#0004"/><rect x="-48" y="-68" width="96" height="68" fill="${T.wall}"/>${roof}
    <rect x="-13" y="-42" width="26" height="42" rx="${T.style === 'west' || T.style === 'dome' ? 13 : 2}" fill="#3a2418"/><rect x="-38" y="-48" width="17" height="17" fill="#ffd778"/><rect x="21" y="-48" width="17" height="17" fill="#ffd778"/></g>`;
}
const lantern = (x, y) => `<path d="M${x} ${y - 26}v10" stroke="#333" stroke-width="2"/><circle cx="${x}" cy="${y}" r="30" fill="#ffb347" opacity=".25"/><ellipse cx="${x}" cy="${y}" rx="11" ry="15" fill="#e8432a" stroke="#ffd778" stroke-width="2.5"/>`;
const ridge = (base, h, step, seed, fill, sharp) => {
  let d = `M0 700 L0 ${base}`;
  for (let x = 0, i = 0; x < 1200; x += step, i++) {
    const peak = base - h * (0.5 + ((seed * 31 + i * 47) % 50) / 100);
    d += sharp ? ` L${x + step / 2} ${peak} L${x + step} ${base}` : ` Q${x + step / 2} ${peak} ${x + step} ${base}`;
  }
  return `<path d="${d} L1200 700Z" fill="${fill}"/>`;
};
const times = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');

const PROPS = {
  bamboo: () => times(22, i => { const x = i < 11 ? 14 + i * 17 : 1000 + (i - 11) * 18, h = 260 + (i * 73) % 170; return `<path d="M${x} 640 q6 -${h / 2} ${(i % 3) * 6 - 6} -${h}" stroke="#2f7a3c" stroke-width="9" fill="none"/>` + times(4, k => `<ellipse cx="${x + (k % 2 ? 18 : -16)}" cy="${640 - h + k * 38}" rx="24" ry="6" fill="#4fae54" transform="rotate(${k % 2 ? 28 : -28} ${x} ${640 - h + k * 38})"/>`); }),
  forest: () => times(14, i => { const x = i < 7 ? i * 52 : 860 + (i - 7) * 55, y = 560 + (i * 41) % 90; return `<rect x="${x - 9}" y="${y - 60}" width="18" height="70" fill="#1a120c"/>` + times(3, k => `<path d="M${x} ${y - 260 + k * 55} L${x - 52 - k * 14} ${y - 150 + k * 55} L${x + 52 + k * 14} ${y - 150 + k * 55}Z" fill="${i % 2 ? '#14352b' : '#1d4536'}"/>`); })
    + times(4, i => `<ellipse cx="${150 + i * 320}" cy="${470 + (i % 2) * 90}" rx="260" ry="34" fill="#cfe8dd" opacity=".2"/>`) + times(26, i => `<circle cx="${(i * 167) % 1200}" cy="${300 + (i * 83) % 330}" r="3.5" fill="#d6ff7a" opacity=".85"/>`),
  volcano: () => `<path d="M180 500 L430 150 L520 150 L790 500Z" fill="#2c0d10"/><path d="M430 150 Q475 175 520 150 L548 190 L520 260 L498 200 L470 330 L452 210 L420 250 L404 187Z" fill="#ff7a1f"/><ellipse cx="475" cy="146" rx="48" ry="12" fill="#ffd24a"/>`
    + times(7, i => `<circle cx="${460 + (i % 3) * 26}" cy="${110 - i * 19}" r="${28 + i * 7}" fill="#241018" opacity=".55"/>`) + `<path d="M0 620 Q200 590 330 640 T700 650 T1200 610 L1200 640 Q900 680 700 678 T0 660Z" fill="#ff6a1f"/>` + times(40, i => `<circle cx="${(i * 193) % 1200}" cy="${(i * 97) % 600}" r="${2 + i % 3}" fill="#ffb347"/>`),
  snow: () => times(5, i => `<path d="M${60 + i * 270} 400 l60 -${170 + (i % 3) * 40} l60 ${170 + (i % 3) * 40}Z" fill="#8fb4dc"/><path d="M${95 + i * 270} ${300 - (i % 3) * 40} l25 -70 l25 70 l-16 -12 l-10 16 l-10 -16Z" fill="#fff"/>`)
    + times(8, i => { const x = i < 4 ? 30 + i * 62 : 950 + (i - 4) * 65; return times(3, k => `<path d="M${x} ${430 + k * 45} l-46 80 h92Z" fill="#24506a"/><path d="M${x} ${430 + k * 45} l-18 32 h36Z" fill="#eef8ff"/>`); }) + times(90, i => `<circle cx="${(i * 211) % 1200}" cy="${(i * 131) % 700}" r="${1.5 + i % 3}" fill="#fff" opacity=".9"/>`),
  storm: () => times(9, i => `<ellipse cx="${i * 150}" cy="${60 + (i % 3) * 34}" rx="150" ry="52" fill="${i % 2 ? '#1c1038' : '#2a1b52'}"/>`)
    + times(4, i => { const x = 130 + i * 310; return `<path d="M${x} 100 l-34 105 h30 l-46 130 l92 -165 h-34 l36 -70Z" fill="#fff27a" opacity=".9"/>`; })
    + times(6, i => { const x = i < 3 ? 60 + i * 80 : 980 + (i - 3) * 80; return `<path d="M${x - 14} 600 L${x - 7} 400 L${x + 7} 400 L${x + 14} 600Z" fill="#14092a"/><circle cx="${x}" cy="390" r="15" fill="#c58bff"/>`; }),
  desert: () => `<path d="M640 470 L820 230 L1000 470Z" fill="#c9893f"/><path d="M820 230 L1000 470 L880 470Z" fill="#9a622c"/><path d="M880 470 L990 330 L1110 470Z" fill="#b97b36"/>`
    + times(4, i => { const x = [70, 190, 1040, 1140][i]; return `<path d="M${x} 620 q20 -110 4 -200" stroke="#6b4220" stroke-width="16" fill="none"/>` + times(6, k => `<ellipse cx="${x + 4 + Math.cos(k * 1.05) * 40}" cy="${420 + Math.sin(k * 1.05) * 20}" rx="48" ry="10" fill="#3f8a3a" transform="rotate(${k * 60} ${x + 4 + Math.cos(k * 1.05) * 40} ${420 + Math.sin(k * 1.05) * 20})"/>`); })
    + `<ellipse cx="300" cy="640" rx="190" ry="30" fill="#3fb8c8" stroke="#2f7a4a" stroke-width="8"/>`,
  ocean: () => `<rect y="380" width="1200" height="170" fill="#0f6f8c"/>` + times(30, i => `<path d="M${(i * 137) % 1200} ${395 + (i * 29) % 140} q20 -10 40 0 t40 0" stroke="#bff4ff" stroke-width="3" fill="none" opacity=".6"/>`)
    + `<g transform="translate(900 420)"><path d="M-70 0 h150 l-28 34 h-94Z" fill="#4a2a18"/><path d="M0 0 v-130 l66 100Z" fill="#f2e6c8"/><path d="M-4 -4 v-100 l-52 84Z" fill="#e0c89a"/></g>`
    + times(12, i => { const x = i < 6 ? 20 + i * 45 : 940 + (i - 6) * 48; return `<path d="M${x} 690 q-8 -50 4 -80 m-4 40 q-24 -14 -26 -40 m28 22 q22 -12 24 -44" stroke="${i % 2 ? '#ff6f91' : '#ff9d5c'}" stroke-width="9" fill="none" stroke-linecap="round"/>`; }),
  castle: () => `<g fill="#262352">` + times(9, i => { const x = 300 + i * 70, h = 150 + (i === 4 ? 190 : (i * 53) % 110); return `<rect x="${x}" y="${470 - h}" width="52" height="${h}"/><path d="M${x - 8} ${470 - h} l34 -76 l34 76Z" fill="#512a63"/><rect x="${x + 18}" y="${495 - h}" width="15" height="28" rx="7" fill="#ffd778"/>`; })
    + `</g><circle cx="606" cy="40" r="22" fill="#9fb4ff" opacity=".8"/><ellipse cx="606" cy="110" rx="130" ry="24" fill="none" stroke="#9fd8ff" stroke-width="4" opacity=".7"/>` + times(36, i => `<circle cx="${(i * 197) % 1200}" cy="${(i * 89) % 420}" r="${1.5 + i % 2}" fill="#cfe0ff"/>`),
  heaven: () => times(5, i => { const x = [130, 420, 720, 1000, 1130][i], y = [260, 170, 230, 140, 330][i]; return `<path d="M${x - 90} ${y} h180 l-50 62 l-30 -14 l-24 34 l-30 -40Z" fill="#7f8fb8"/><ellipse cx="${x}" cy="${y}" rx="92" ry="15" fill="#8fd89a"/><rect x="${x - 25}" y="${y - 46}" width="50" height="42" fill="#fff4dc"/><path d="M${x - 50} ${y - 42} q25 -5 30 -35 h40 q5 30 30 35Z" fill="#d9a62e"/>`; })
    + times(16, i => `<ellipse cx="${(i * 163) % 1250}" cy="${440 + (i * 47) % 120}" rx="${110 + i % 3 * 30}" ry="38" fill="#fff" opacity=".8"/>`) + `<path d="M0 360 Q600 -60 1200 360" stroke="#ffd778" stroke-width="10" fill="none" opacity=".45"/>`,
  demon: () => `<g fill="#14030a">` + times(11, i => { const x = 240 + i * 66, h = 170 + (i === 5 ? 220 : (i * 71) % 150); return `<path d="M${x} 480 L${x + 6} ${480 - h * .7} L${x + 28} ${480 - h} L${x + 50} ${480 - h * .7} L${x + 56} 480Z"/><circle cx="${x + 28}" cy="${480 - h * .55}" r="8" fill="#ff2a4d"/>`; })
    + `</g>` + times(5, i => `<path d="M${60 + i * 260} 700 l30 -90 l-20 -34 l40 -48" stroke="#ff2a4d" stroke-width="5" fill="none"/>`) + times(40, i => `<circle cx="${(i * 181) % 1200}" cy="${(i * 103) % 640}" r="${2 + i % 3}" fill="#ff5a72" opacity=".8"/>`),
};

/** Ảnh phong cảnh của map. withVillage=false dùng cho nền bản đồ nhiệm vụ và trận đấu. */
function sceneArt(areaId, withVillage = true) {
  const k = `scene${areaId}${withVillage}`;
  if (artCache.has(k)) return artCache.get(k);
  const theme = AREAS[areaId].theme, T = SCENES[theme];
  const sharp = ['snow', 'volcano', 'demon', 'storm'].includes(theme);
  let body = `<rect width="1200" height="700" fill="url(#sky)"/><circle cx="960" cy="130" r="120" fill="${T.orb}" opacity=".25"/><circle cx="960" cy="130" r="58" fill="${T.orb}"/>`
    + ridge(430, 240, 300, areaId + 1, T.far, sharp) + ridge(500, 150, 220, areaId + 5, T.mid, sharp)
    + `<path d="M0 520 Q300 480 620 515 T1200 505 L1200 700 L0 700Z" fill="url(#ground)"/>` + PROPS[theme]();
  if (withVillage) {
    body += house(255, 545, 1.1, T) + house(430, 515, 0.8, T) + house(790, 518, 0.85, T) + house(975, 555, 1.15, T)
      + `<path d="M545 520 Q600 515 655 520 L820 700 L380 700Z" fill="#00000026"/>` + lantern(370, 500) + lantern(835, 505)
      + `<path d="M330 600 V480 M870 600 V485" stroke="#4a2a18" stroke-width="8"/>` + lantern(352, 505) + lantern(848, 508);
  }
  const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 700" width="1200" height="700" preserveAspectRatio="xMidYMid slice"><defs>${LG('sky', ...T.sky)}${LG('ground', ...T.ground)}</defs>${body}</svg>`);
  artCache.set(k, url);
  return url;
}

/* ----- Nhân vật toàn thân 200x340 ----- */
const HERO_BODY = {
  fire:    { robe: ['#e8432a', '#4a0a10'], trim: '#ffd778', hair: ['#4a1c1c', '#140608'], skin: '#f9d3b4', eye: '#e2541f', aura: '#ff7a2b' },
  ice:     { robe: ['#e4f8ff', '#3a7fc0'], trim: '#ffffff', hair: ['#f2fbff', '#7fb4e6'], skin: '#fde6d8', eye: '#2e9fe0', aura: '#7fe0ff' },
  thunder: { robe: ['#6a39c9', '#160833'], trim: '#ffd778', hair: ['#efe3ff', '#8a63d8'], skin: '#e9c3a6', eye: '#8b4dff', aura: '#c58bff' },
};
/** Tướng toàn thân. items: các món đang mặc — vũ khí, giáp, quần, nhẫn hiện ngay trên người. */
function heroFull(id, items = []) {
  if (CUSTOM_ART[`full_${id}`]) return CUSTOM_ART[`full_${id}`];
  const k = `full${id}|${items.map(it => it.id + '+' + it.plus).sort().join(',')}`;
  if (artCache.has(k)) return artCache.get(k);
  const h = HERO_BODY[id];
  const worn = Object.fromEntries(items.map(it => [ITEMS[it.id].slot, it]));
  const female = !!h.female;
  const weapon = {
    sword: P('M160 40 L172 66 L164 232 L152 232 L148 66Z', 'url(#blade)', '#ffd778', 2) + P('M136 232 Q158 248 180 232 L176 246 Q158 258 140 246Z', '#ffcb4a') + P('M153 250 h10 v28 h-10Z', '#5a2d14')
      + P('M176 60 q22 22 4 44 q16 4 8 30 q22 -20 6 -48 q8 -10 -18 -26Z', '#ff8a2b', 'none', 0, 'opacity=".85"'),
    bow: `<path d="M158 70 Q204 170 158 278" fill="none" stroke="url(#blade)" stroke-width="9" stroke-linecap="round"/><path d="M158 70 L158 278" stroke="#e8fbff" stroke-width="2"/>` + P('M178 150 l14 24 -14 24 -14 -24Z', '#e8fbff', '#58a8e0'),
    staff: P('M164 62 L156 316', 'none', '#6d4a26', 8) + C(165, 48, 30, h.aura, 'opacity=".35"') + C(165, 48, 17, 'url(#blade)') + P('M144 52 Q142 20 166 18 M188 46 Q190 74 168 80', 'none', '#ffd778', 5),
  }[h.arm] || P('M160 40 L172 66 L164 232 L152 232 L148 66Z', 'url(#blade)', '#ffd778', 2);
  const body = E(100, 322, 72, 13, '#000', 'opacity=".35"') + E(100, 322, 84, 17, 'none', `stroke="${h.aura}" stroke-width="3" opacity=".8"`) + E(100, 322, 64, 12, 'none', `stroke="${h.aura}" stroke-width="1.5" opacity=".7"`)
    + P(female ? 'M62 62 Q56 20 100 22 Q144 20 138 62 Q150 150 172 214 Q140 200 128 168 L72 168 Q60 204 28 216 Q50 150 62 62Z' : 'M64 64 Q56 20 100 24 Q146 20 138 70 Q150 130 142 160 L120 110 L78 110 L58 156 Q50 110 64 64Z', 'url(#hair)')
    + mirror(P('M84 258 L80 316 L100 316 L98 258Z', '#2a1c34') + P('M76 308 h24 v12 H68Z', '#170d20', h.trim, 1.5))
    + P(female ? 'M78 118 L122 118 L134 176 Q156 250 172 306 Q100 328 28 306 Q44 250 66 176Z' : 'M70 118 L130 118 L138 190 L152 292 L106 286 L100 224 L94 286 L48 292 L62 190Z', 'url(#robe)', '#1a1024', 3)
    + P('M80 118 L100 162 L120 118 L110 116 L100 138 L90 116Z', '#fff4e0')
    + P('M66 178 Q100 190 134 178 L134 194 Q100 206 66 194Z', h.trim, '#1a1024', 2) + C(100, 192, 8, h.aura, 'stroke="#fff" stroke-width="2"') + P('M94 200 L86 262 M106 200 L114 258', 'none', h.trim, 4)
    + mirror(P('M74 120 Q38 128 30 190 L20 226 Q42 232 56 220 L68 168Z', 'url(#robe)', '#1a1024', 3) + P('M22 220 Q40 228 55 214', 'none', h.trim, 5) + C(38, 232, 9, h.skin, 'stroke="#6b3a35" stroke-width="1.5"'))
    + (female ? '' : mirror(P('M72 114 Q46 112 40 140 L72 142Z', h.trim, '#1a1024', 2.5)))
    + (worn.sword ? '' : weapon + C(162, h.arm === 'bow' ? 172 : 232, 10, h.skin, 'stroke="#6b3a35" stroke-width="1.5"'))
    + `<g transform="translate(0 -8)">` + P('M89 108 L89 128 Q100 134 111 128 L111 108Z', h.skin, 'none') + animeFace(h.skin, h.eye)
    + P('M68 84 Q60 38 100 38 Q140 38 132 84 Q124 56 106 54 Q106 70 86 76 Q94 64 92 58 Q76 66 68 84Z', 'url(#hair)')
    + headpiece(h) + '</g>';
  let defs = LG('robe', ...h.robe) + LG('hair', ...h.hair) + LG('blade', '#ffffff', h.aura);
  let under = '', over = '';
  const place = (slot, prefix, transform) => {
    const frag = gearFragment(ITEMS[worn[slot].id], prefix);
    defs += frag.defs;
    return `<g transform="${transform}">${frag.body}</g>`;
  };
  if (worn.pants) over += place('pants', 'p_', 'translate(55 214) scale(.45)');
  if (worn.armor) over += place('armor', 'a_', 'translate(48 106) scale(.52)');
  if (worn.ring) {
    const c = ITEMS[worn.ring.id].pal[2];
    over += C(38, 232, 17, c, 'opacity=".35"') + C(38, 232, 8, 'none', `stroke="${c}" stroke-width="4"`) + sparkle(38, 221, 9);
  }
  if (worn.sword) {
    const d = ITEMS[worn.sword.id];
    const at = { bow: 'translate(112 118) scale(.6)', fist: 'translate(138 204) scale(.34)', saber: 'translate(104 80) scale(.9)' }[d.wtype] || 'translate(70 50) scale(.95 1.25)';
    over += place('sword', 'w_', at) + (d.wtype === 'fist' ? place('sword', 'w2_', 'translate(62 204) scale(-.34 .34)') : '')
      + C(d.wtype === 'bow' ? 162 : 162, d.wtype === 'bow' ? 178 : 220, d.wtype === 'fist' ? 0 : 10, h.skin, 'stroke="#6b3a35" stroke-width="1.5"');
  }
  // hào quang theo món nâng cao nhất và đồ Chí Tôn
  const top = Math.max(0, ...items.map(it => it.plus)), supreme = items.filter(it => ITEMS[it.id].tier >= 6).length;
  if (top >= 4 || supreme) {
    const color = supreme ? '#ff7ae0' : top >= 10 ? '#ffd23a' : top >= 7 ? '#c77dff' : '#58d0ff';
    defs += RG('halo', color, color, 0);
    under += E(100, 180, 108, 170, 'url(#halo)', `opacity="${Math.min(0.75, 0.2 + top * 0.05 + supreme * 0.1)}"`);
    for (let i = 0; i < Math.min(16, top + supreme * 3); i++) under += sparkle(14 + (i * 67) % 172, 30 + (i * 113) % 270, 4 + (i % 3) * 3, supreme ? RAINBOW[i % 7] : color);
  }
  const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 340" width="200" height="340"><defs>${defs}</defs>${under}${body}${over}</svg>`);
  artCache.set(k, url);
  return url;
}

/* ----- Biểu tượng giao diện: huy hiệu tròn viền vàng ----- */
const GLYPHS = {
  quest: ['#c8862a', P('M60 46 h72 q16 4 12 22 h-14 v78 q0 14 -16 14 H56 q-14 -2 -12 -20 h16Z', '#fbeec4') + P('M76 76 h38 M76 98 h38 M76 120 h24', 'none', '#8a5a20', 8)],
  hunt: ['#a83a2a', mirror(P('M54 46 L70 46 L142 128 L130 140 L54 66Z', '#eef2ff') + P('M118 150 L152 116 M138 138 L158 158', 'none', '#ffd24a', 11))],
  world: ['#1f6fb0', C(100, 100, 56, '#4fc3f7', 'stroke="#120a1e" stroke-width="4"') + P('M70 62 q30 4 26 24 t-30 20 q-16 -20 4 -44Z M112 96 q30 -6 40 10 q-6 34 -30 44 q-18 -20 -10 -54Z', '#6fd36a') + E(100, 100, 74, 22, 'none', 'stroke="#ffd24a" stroke-width="6" transform="rotate(-20 100 100)"')],
  hero: ['#6b3fb8', P('M100 40 a24 24 0 1 1 -.1 0Z', '#ffe3c4') + P('M100 92 Q136 96 140 134 L164 148 Q130 172 100 158 Q70 172 36 148 L60 134 Q64 96 100 92Z', '#ffd24a') + C(100, 124, 11, '#fff')],
  bag: ['#8a5a2a', P('M76 62 Q76 34 100 34 Q124 34 124 62', 'none', '#ffd24a', 10) + P('M62 62 H138 Q164 100 150 156 H50 Q36 100 62 62Z', '#c9873c') + P('M54 88 H146 L140 112 H60Z', '#8a4f20') + C(100, 104, 12, '#ffd24a')],
  shop: ['#2f8a5a', P('M48 90 H152 V158 H48Z', '#fbeec4') + P('M36 90 L54 46 H146 L164 90 Q148 108 132 90 Q116 108 100 90 Q84 108 68 90 Q52 108 36 90Z', '#e8432a') + P('M84 158 V120 H116 V158', '#7a4a24')],
  help: ['#3a5fb0', P('M100 62 Q70 44 40 56 V148 Q70 136 100 154 Q130 136 160 148 V56 Q130 44 100 62Z', '#fbeec4') + P('M100 62 V154 M56 82 q16 -5 28 3 M56 104 q16 -5 28 3 M116 85 q12 -8 28 -3 M116 107 q12 -8 28 -3', 'none', '#8a5a20', 5)],
  sound: ['#566', P('M46 80 H72 L108 48 V152 L72 120 H46Z', '#eef2ff') + P('M122 76 q20 24 0 48 M138 60 q36 40 0 80', 'none', '#ffd24a', 10)],
  mute: ['#566', P('M46 80 H72 L108 48 V152 L72 120 H46Z', '#eef2ff') + P('M124 78 L164 122 M164 78 L124 122', 'none', '#ff6b6b', 11)],
  home: ['#2f8a5a', P('M34 100 L100 42 L166 100 H148 V158 H52 V100Z', '#fbeec4') + P('M28 102 L100 38 L172 102', 'none', '#e8432a', 14) + P('M86 158 V118 H114 V158', '#7a4a24')],
  gold: ['#b8860b', C(100, 100, 58, '#ffcf3a', 'stroke="#7a4c00" stroke-width="7"') + C(100, 100, 40, 'none', 'stroke="#7a4c00" stroke-width="4"') + P('M84 84 H116 V116 H84Z', '#5a3a00')],
  stone: ['#1f7f9a', P('M100 36 L150 78 L130 150 L100 168 L70 150 L50 78Z', '#7ff0ff') + P('M50 78 H150 M100 36 L78 78 L100 168 L122 78Z', 'none', '#0f6f8a', 5)],
  exp: ['#7a4a24', P('M50 46 H144 V156 H50Z', '#9a5a2c') + P('M50 46 H68 V156 H50Z', '#5c2c12') + C(106, 100, 28, 'none', 'stroke="#ffd27a" stroke-width="6"') + P('M106 74 L120 118 L82 90 H130 L92 118Z', 'none', '#ffd27a', 4)],
  auto: ['#2a6fc8', P('M148 82 A52 52 0 0 0 56 76 M52 118 A52 52 0 0 0 144 124', 'none', '#eef2ff', 15) + P('M40 52 L46 96 L88 84Z M160 148 L154 104 L112 116Z', '#eef2ff') + P('M104 70 L84 106 H100 L94 134 L120 94 H102Z', '#ffd24a')],
  pause: ['#566', P('M66 52 H90 V148 H66Z M110 52 H134 V148 H110Z', '#eef2ff')],
  play: ['#2f8a5a', P('M72 48 L152 100 L72 152Z', '#eef2ff')],
  flee: ['#8a2a3a', P('M62 40 V168', 'none', '#c9873c', 12) + P('M62 46 Q96 32 112 52 T164 52 V112 Q136 128 112 108 T62 108Z', '#eef2ff')],
  lock: ['#555566', P('M70 92 V72 Q70 44 100 44 Q130 44 130 72 V92', 'none', '#cfd3da', 14) + P('M52 90 H148 V158 H52Z', '#ffd24a') + C(100, 118, 10, '#5a3a00') + P('M100 120 V140', 'none', '#5a3a00', 8)],
  done: ['#2f8a5a', P('M50 104 L86 138 L152 66', 'none', '#fff', 22)],
  boss: ['#a8102c', P('M52 70 L34 32 L74 54 Q100 40 126 54 L166 32 L148 70 Q166 128 128 140 V162 H72 V140 Q34 128 52 70Z', '#f2ead6') + mirror(E(78, 100, 17, 15, '#14040a') + C(78, 100, 7, '#ff3355')) + P('M100 114 L90 130 H110Z', '#14040a')],
  fight: ['#c8641a', mirror(P('M52 40 L70 42 L142 130 L128 142 L54 60Z', '#eef2ff') + P('M114 150 L150 114 M136 136 L158 158', 'none', '#ffd24a', 12))],
  fire: ['#a82a12', P('M102 32 Q138 66 128 94 Q146 90 148 72 Q176 140 120 166 Q60 180 50 130 Q46 96 76 74 Q74 100 90 104 Q74 66 102 32Z', '#ff9a2b') + P('M100 98 Q128 124 112 150 Q90 166 80 142 Q76 124 100 98Z', '#ffe066', 'none')],
  ice: ['#1d5f9e', P('M100 34 V166 M43 67 L157 133 M43 133 L157 67', 'none', '#e8fbff', 11) + P('M80 46 L100 62 L120 46 M80 154 L100 138 L120 154 M45 90 L68 82 L63 56 M155 110 L132 118 L137 144 M45 110 L68 118 L63 144 M155 90 L132 82 L137 56', 'none', '#e8fbff', 7)],
  thunder: ['#4a2090', P('M116 28 L54 112 H94 L78 172 L148 82 H108Z', '#fff27a')],
  fire1: ['#a82a12', times(3, i => { const x = [66, 132, 100][i], y = [70, 84, 132][i]; return P(`M${x + 34} ${y - 38} L${x - 8} ${y - 18} L${x + 14} ${y + 8}Z`, '#ff7a2b', 'none') + C(x, y, 23, '#ffb02b', 'stroke="#7a1c00" stroke-width="4"') + C(x - 6, y - 6, 8, '#fff3a0'); })],
  fire2: ['#8f1d12', times(3, i => `<g transform="rotate(${(i - 1) * 32} 100 160)">${P('M100 24 L114 48 L108 122 H92 L86 48Z', '#ffd9a0', '#7a1c00', 4)}${P('M74 120 H126', 'none', '#ffcb4a', 10)}${P('M100 126 V150', 'none', '#7a3a14', 9)}</g>`)],
  fire3: ['#5c0d12', P('M170 22 L70 74 L120 130Z', '#ff6a1f', 'none') + P('M160 36 L86 90 L108 116Z', '#ffd24a', 'none') + C(82, 118, 42, '#5a2418', 'stroke="#ffb02b" stroke-width="7"') + P('M64 100 l20 12 -8 22 22 8', 'none', '#ffb02b', 5) + P('M36 170 H164', 'none', '#ff7a2b', 9)],
  ice1: ['#1d5f9e', mirror(C(70, 112, 32, '#bff0ff', 'stroke="#1d4f80" stroke-width="5"') + P('M70 94 V130 M52 112 H88', 'none', '#1d6fb0', 5) + P('M58 74 L38 40 M80 76 L74 44', 'none', '#e8fbff', 6))],
  ice2: ['#1b7f8f', P('M100 160 C30 120 40 54 76 56 C90 56 98 66 100 76 C102 66 110 56 124 56 C160 54 170 120 100 160Z', '#bff4ff') + P('M100 84 V132 M76 108 H124', 'none', '#1b8f7f', 14)],
  ice3: ['#12376b', times(3, i => P(`M${40 + i * 12} ${64 + i * 36} Q100 ${38 + i * 36} ${160 - i * 12} ${64 + i * 36} Q130 ${52 + i * 36} 100 ${86 + i * 36}`, 'none', '#bff0ff', 10)) + times(7, i => C(36 + (i * 53) % 132, 36 + (i * 71) % 132, 7, '#fff'))],
  thunder1: ['#4a2090', P('M30 60 L70 84 L58 100 L104 118 L92 134 L170 160', 'none', '#fff27a', 11) + P('M50 150 L82 128 L100 140 L126 92 L146 100 L168 44', 'none', '#d9b8ff', 8)],
  thunder2: ['#2f1a78', P('M100 30 L160 54 Q158 134 100 172 Q42 134 40 54Z', '#8a5be0', '#ffd24a', 8) + P('M112 54 L74 108 H100 L88 146 L130 90 H104Z', '#fff27a')],
  thunder3: ['#1a0930', times(4, i => C(46 + i * 36, 52 - (i % 2) * 10, 30, '#8a70c8')) + P('M66 72 L46 130 H66 L52 174 M104 72 L92 124 H112 L96 178 M140 72 L128 128 H150 L132 170', 'none', '#fff27a', 9)],
};
function iconURL(name) {
  const k = `icon:${name}`;
  if (artCache.has(k)) return artCache.get(k);
  const [bg, glyph] = GLYPHS[name];
  const url = svgURL(C(100, 100, 96, 'url(#ib)', 'stroke="#ffd778" stroke-width="7"') + C(100, 100, 85, 'none', 'stroke="#ffffff44" stroke-width="3"') + glyph, RG('ib', bg, '#12081f'));
  artCache.set(k, url);
  return url;
}
const ico = (name, cls = '') => `<img class="ico ${cls}" src="${iconURL(name)}" alt="">`;

// biểu tượng hệ dùng chung toàn giao diện
for (const key of Object.keys(ELEMENTS)) if (GLYPHS[key]) ELEMENTS[key].icon = ico(key, 'sm');   // 4 hệ mới gán ở heroart.js

/* ----- Trưởng làng của từng map: áo đổi màu theo vùng ----- */
function chiefArt(i) {
  const k = `chief${i}`;
  if (artCache.has(k)) return artCache.get(k);
  const c = AREAS[i].color;
  const body = E(100, 322, 66, 12, '#000', 'opacity=".35"')
    + P('M72 120 Q100 104 128 120 L150 306 Q100 326 50 306Z', 'url(#coat)', '#1a1024', 3)
    + P('M88 118 L100 306 L112 118Z', '#fff4d8', '#1a1024', 1.5) + P('M64 196 Q100 212 136 196 L138 212 Q100 228 62 212Z', '#8a6a30', '#1a1024', 2)
    + P('M74 124 Q42 140 34 214 L58 220 L74 168Z', 'url(#coat)', '#1a1024', 3) + P('M126 124 Q158 140 164 200 L142 206 L126 168Z', 'url(#coat)', '#1a1024', 3)
    + P('M163 80 Q150 62 168 50 Q188 52 180 72 M170 70 L158 316', 'none', '#7a5228', 8) + C(168, 66, 9, c, 'stroke="#fff" stroke-width="2"')
    + C(158, 204, 10, '#e8bc92') + C(46, 222, 10, '#e8bc92')
    + C(100, 88, 32, '#e8bc92', 'stroke="#6b3a35" stroke-width="2"')
    + P('M68 82 Q66 46 100 46 Q134 46 132 82 Q118 64 100 66 Q82 64 68 82Z', '#e9e9ee', '#8a8a99', 2) + C(100, 42, 13, '#e9e9ee', 'stroke="#8a8a99" stroke-width="2"')
    + P('M80 82 q8 -6 14 0 M106 82 q6 -6 14 0', 'none', '#5a3a2a', 3) + P('M78 74 q10 -7 18 -1 M104 73 q8 -6 18 1', 'none', '#e9e9ee', 5)
    + P('M76 102 Q100 94 124 102 Q126 150 100 190 Q74 150 76 102Z', '#f2f2f6', '#8a8a99', 2) + P('M86 106 Q100 100 114 106', 'none', '#8a8a99', 3);
  const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 340" width="200" height="340"><defs>${LG('coat', c, '#2a1c34')}</defs>${body}</svg>`);
  artCache.set(k, url);
  return url;
}
