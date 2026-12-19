'use strict';
/* ===== BẢN ĐỒ KHU VỰC: làng ở trung tâm, địa danh xung quanh, nhận việc ở làng rồi tới nơi, xong về báo cáo ===== */

const PLACES = [
  ['Rìa Rừng Trúc', 'Dốc Dược Thảo', 'Giếng Cổ', 'Lối Trúc Xanh', 'Hang Tơ Tím', 'Kho Thóc Cũ', 'Miếu Hoang', 'Suối Măng', 'Đồi Trăng Máu', 'Sào Huyệt Lang Vương'],
  ['Cửa Rừng Sương', 'Đá Gọi Hồn', 'Hang Dơi', 'Rừng Biết Đi', 'Lều Vu Bà', 'Đầm Đom Đóm', 'Cầu Gỗ Mục', 'Mộ Tiều Phu', 'Gốc Đa Nghìn Năm', 'Tâm Rừng Thụ Yêu'],
  ['Đường Dung Nham', 'Suối Sôi', 'Mỏ Quặng Sập', 'Đỉnh Mưa Tro', 'Lò Rèn Cổ', 'Khe Lửa', 'Tháp Hỏa Tế', 'Đền Thạch Hỏa', 'Cầu Đá Đỏ', 'Miệng Núi Viêm Ma'],
  ['Trạm Gió Tuyết', 'Đồng Tuần Lộc', 'Vườn Người Tuyết', 'Hồ Băng Nứt', 'Cốc Gấu Chúa', 'Động Pha Lê', 'Tháp Canh Trắng', 'Đền Long Thần', 'Vách Băng Vĩnh Cửu', 'Tổ Băng Long'],
  ['Cổng Đạo Quán', 'Trận Thu Lôi', 'Trấn Yêu Tháp', 'Thảo Nguyên Cháy', 'Trận Nhãn Đá', 'Vực Sấm', 'Đài Cầu Mưa', 'Mộ Kiếm', 'Đỉnh Cửu Lôi', 'Lôi Trì Kỳ Lân'],
  ['Ốc Đảo Cạn', 'Hẻm Lốc Cát', 'Mộ Lộ Thiên', 'Bia Đá Nguyền', 'Tượng Nhân Sư', 'Chợ Chìm', 'Kim Tự Tháp Nhỏ', 'Đền Mặt Trời', 'Biển Xương', 'Lăng Pharaoh'],
  ['Bến Thuyền Ma', 'Rạn San Hô Hát', 'Hang Trai Ngọc', 'Xác Tàu Đắm', 'Vực Thiên Nhãn', 'Rừng Tảo', 'Hải Đăng Gãy', 'Đền Thủy Thần', 'Xoáy Nước Đen', 'Long Cung Đổ Nát'],
  ['Cổng Thành Vỡ', 'Thư Viện Cấm', 'Nghĩa Trang Hiệp Sĩ', 'Chợ Phù Thủy', 'Đấu Trường Đá', 'Hầm Giả Kim', 'Tháp Chuông', 'Nhà Nguyện Đổ', 'Vườn Gai', 'Tháp Malakar'],
  ['Nam Thiên Môn', 'Vườn Đào Tiên', 'Cầu Ngân Hà', 'Đan Phòng', 'Gác Thiên Sư', 'Ao Dao Trì', 'Đài Trảm Tiên', 'Tàng Kinh Các', 'Biển Mây', 'Lăng Tiêu Điện'],
  ['Đồng Tro Tàn', 'Sông Huyết', 'Ngục Xích Sắt', 'Rừng Xương', 'Cổng Tam Đầu', 'Lò Luyện Hồn', 'Tháp Mắt Quỷ', 'Tế Đàn Đen', 'Cầu Vực Thẳm', 'Ngai Hắc Uyên'],
];
/* Quái hệ mới sống ở các địa danh. */
const EXTRA_MOBS = [
  [['Thanh Xà Độc', '🦎', 'poison'], ['Trúc Phong Yêu', '🦅', 'wind']],
  [['Nấm Độc Tinh', '🗿', 'poison'], ['U Hồn Rừng Sâu', '👻', 'dark']],
  [['Phong Hỏa Ưng', '🦅', 'wind'], ['Ám Hỏa Quỷ', '👹', 'dark']],
  [['Hàn Phong Linh', '👻', 'wind'], ['Tuyết Quang Thú', '🦄', 'light']],
  [['Cuồng Phong Điểu', '🦅', 'wind'], ['Lôi Quang Vệ', '🤖', 'light']],
  [['Bọ Cạp Chúa', '🕷️', 'poison'], ['Xác Ướp Nguyền', '💀', 'dark']],
  [['Sứa Kịch Độc', '👁️', 'poison'], ['Hải Ảnh', '👻', 'dark']],
  [['Hiệp Sĩ Sa Ngã', '💀', 'dark'], ['Tượng Thánh', '🤖', 'light']],
  [['Thiên Binh', '🤖', 'light'], ['Tiên Hạc Cuồng', '🦅', 'wind']],
  [['Ma Độc Nhãn', '👁️', 'poison'], ['Đọa Thiên Sứ', '👿', 'dark']],
];

/* ----- Vị trí trên tấm bản đồ 1400x950 ----- */
const MAP_W = 1400, MAP_H = 950, HUB = [700, 500];
const SPOTS = [[440, 650], [650, 775], [285, 485], [380, 270], [630, 245], [900, 310], [1105, 480], [1025, 690], [845, 795], [1165, 235]];
const spotPos = (areaId, i) => {
  if (i < 0) return HUB;
  const [x, y] = SPOTS[i];
  return [areaId % 2 ? MAP_W - x : x, areaId % 4 >= 2 ? 1020 - y : y];
};
PLACES.push(...NEW_MAPS.map(m => m.places));
EXTRA_MOBS.push(...NEW_MAPS.map(m => m.extra));
/* Loại địa danh theo loại nhiệm vụ (hang động → hang, bí cảnh → tàn tích, lôi đài/đại hội → đền, tông môn → tháp). */
const KIND_PLACE = { cave: 'cave', realm: 'ruins', duel: 'temple', tour: 'temple', sect: 'tower', escort: 'forest' };
const PLACE_TYPES = ['village', 'cave', 'lake', 'forest', 'mountain', 'ruins', 'tower', 'temple', 'grave'];
const placeType = (areaId, i) => (i === 9 ? 'lair' : KIND_PLACE[AREAS[areaId].quests[i].kind] || PLACE_TYPES[(i + areaId * 4) % 9]);

/* ----- Vẽ bản đồ giấy cổ ----- */
const MAP_STYLE = {
  bamboo: ['#a9b56a', '#7fb0b4', '#5d7a38'], forest: ['#8fa064', '#6f9a9c', '#3f5e34'], volcano: ['#b98a62', '#8a5648', '#6e3a24'], snow: ['#e4e6e2', '#86aac4', '#5a7a86'], storm: ['#a99cb4', '#7684a8', '#4e4a74'],
  desert: ['#dcc07c', '#74aeb0', '#9a7434'], ocean: ['#bcbf80', '#4f97b0', '#47745a'], castle: ['#b3a984', '#6f8ea4', '#5a5460'], heaven: ['#eadfb8', '#9cc2d8', '#8a8a5a'], demon: ['#8c6a6a', '#5a3846', '#40202c'],
};
const INK = '#3f2a16';
const seeded = seed => { let s = seed * 7919 + 17; return () => (s = (s * 48271) % 2147483647) / 2147483647; };
const ink = (d, fill = 'none', w = 3, stroke = INK) => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const roof = (x, y, w, h, color) => ink(`M${x - w / 2} ${y} v${-h} h${w} v${h}Z`, '#efe0b4') + ink(`M${x - w / 2 - 6} ${y - h} L${x} ${y - h - w * .6} L${x + w / 2 + 6} ${y - h}Z`, color);
const PLACE_ART = {
  village: (x, y) => roof(x - 24, y + 14, 30, 22, '#a8442c') + roof(x + 20, y + 22, 34, 24, '#8a5a2c') + roof(x + 2, y - 6, 26, 20, '#a8442c'),
  cave: (x, y) => ink(`M${x - 52} ${y + 24} Q${x - 30} ${y - 48} ${x} ${y - 40} Q${x + 36} ${y - 46} ${x + 54} ${y + 24}Z`, '#a8906a') + ink(`M${x - 20} ${y + 24} Q${x - 20} ${y - 14} ${x} ${y - 14} Q${x + 20} ${y - 14} ${x + 20} ${y + 24}Z`, '#2a1a10'),
  lake: (x, y) => `<ellipse cx="${x}" cy="${y + 6}" rx="56" ry="28" fill="#6fa8b8" stroke="${INK}" stroke-width="3"/>` + ink(`M${x - 30} ${y + 4} q10 -8 20 0 t20 0 M${x - 12} ${y + 16} q8 -6 16 0 t16 0`, 'none', 2, '#e8f4f4') + roof(x + 44, y - 10, 20, 14, '#8a5a2c'),
  forest: (x, y) => [[-34, 6], [34, 8], [-8, -14], [14, 20], [-22, 26]].map(([dx, dy]) => ink(`M${x + dx} ${y + dy - 40} l16 26 h-8 l14 20 h-44 l14 -20 h-8Z`, '#5f7a3a', 2.5)).join(''),
  mountain: (x, y) => ink(`M${x - 62} ${y + 26} L${x - 20} ${y - 40} L${x + 4} ${y - 6} L${x + 24} ${y - 30} L${x + 62} ${y + 26}Z`, '#9a8468') + ink(`M${x - 33} ${y - 20} L${x - 20} ${y - 40} L${x - 10} ${y - 24} l-6 6 -5 -6Z`, '#f4efe2', 2),
  ruins: (x, y) => [-36, -8, 22].map((dx, i) => ink(`M${x + dx} ${y + 24} v${-40 - i * 8} l7 -6 7 6 v${40 + i * 8}Z`, '#d8cba4')).join('') + ink(`M${x - 46} ${y + 26} h96 M${x + 40} ${y + 24} l14 -16 8 16`, 'none', 4),
  tower: (x, y) => ink(`M${x - 18} ${y + 28} L${x - 14} ${y - 40} h28 l4 68Z`, '#d2c092') + ink(`M${x - 24} ${y - 40} L${x} ${y - 70} L${x + 24} ${y - 40}Z`, '#6a3a5c') + ink(`M${x - 5} ${y - 18} h10 v14 h-10Z`, '#2a1a10', 2),
  temple: (x, y) => ink(`M${x - 40} ${y + 24} v-34 h80 v34Z`, '#e8d4a4') + ink(`M${x - 56} ${y - 8} Q${x} ${y - 28} ${x} ${y - 46} Q${x} ${y - 28} ${x + 56} ${y - 8} Q${x} ${y - 18} ${x - 56} ${y - 8}Z`, '#a83a2c') + ink(`M${x - 24} ${y + 24} v-24 M${x + 24} ${y + 24} v-24 M${x - 8} ${y + 24} v-18 h16 v18`, 'none', 3),
  grave: (x, y) => [[-30, 8], [4, -6], [30, 18]].map(([dx, dy]) => ink(`M${x + dx - 11} ${y + dy + 16} v-24 q11 -16 22 0 v24Z`, '#b8b0a0', 2.5) + ink(`M${x + dx} ${y + dy - 6} v14 M${x + dx - 5} ${y + dy - 1} h10`, 'none', 2.5)).join(''),
  lair: (x, y) => ink(`M${x - 66} ${y + 28} L${x - 40} ${y - 52} L${x - 26} ${y - 14} L${x} ${y - 76} L${x + 26} ${y - 14} L${x + 42} ${y - 52} L${x + 66} ${y + 28}Z`, '#5a2a34') + ink(`M${x - 22} ${y + 28} q0 -34 22 -34 t22 34Z`, '#14040a') + `<circle cx="${x - 8}" cy="${y + 8}" r="4" fill="#ff3a4a"/><circle cx="${x + 8}" cy="${y + 8}" r="4" fill="#ff3a4a"/>`,
};

function parchmentMap(areaId) {
  const k = `parchment${areaId}`;
  if (artCache.has(k)) return artCache.get(k);
  const a = AREAS[areaId], [land, sea, green] = MAP_STYLE[a.theme], rand = seeded(areaId + 1);
  const spots = [HUB, ...SPOTS.map((_, i) => spotPos(areaId, i))];
  const free = (x, y, d) => spots.every(([px, py]) => Math.hypot((x - px) * .85, y - py) > d);
  // đường bờ biển: hình siêu elip có răng cưa
  const coastOf = (cx, cy, rx, ry, n, jag) => Array.from({ length: n }, (_, i) => {
    const t = i / n * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), m = 1 - jag + rand() * jag * 2;
    return `${Math.round(cx + Math.sign(c) * Math.pow(Math.abs(c), .6) * rx * m)} ${Math.round(cy + Math.sign(s) * Math.pow(Math.abs(s), .6) * ry * m)}`;
  }).join(' L');
  const coast = `M${coastOf(700, 505, 575, 372, 90, .055)}Z`;
  const inland = (x, y) => Math.pow(Math.abs(x - 700) / 530, 3) + Math.pow(Math.abs(y - 505) / 340, 3) < 1;
  let b = `<rect width="${MAP_W}" height="${MAP_H}" fill="#c9ab6e"/><rect x="48" y="48" width="${MAP_W - 96}" height="${MAP_H - 96}" fill="${sea}"/>`;
  for (let i = 0; i < 150; i++) { const x = 70 + rand() * 1240, y = 70 + rand() * 800; b += ink(`M${x} ${y} q9 -8 18 0 t18 0`, 'none', 2, '#ffffff66'); }
  b += `<path d="${coast}" fill="none" stroke="#ffffff55" stroke-width="30"/><path d="${coast}" fill="none" stroke="#ffffff66" stroke-width="14"/><path d="${coast}" fill="${land}" stroke="${INK}" stroke-width="4"/>`;
  for (let i = 0; i < 6; i++) { const x = rand() < .5 ? 80 + rand() * 70 : 1250 + rand() * 70, y = 150 + rand() * 660; b += `<path d="M${coastOf(x, y, 26 + rand() * 30, 18 + rand() * 22, 14, .2)}Z" fill="${land}" stroke="${INK}" stroke-width="3"/>`; }
  for (let i = 0; i < 40; i++) b += `<ellipse cx="${200 + rand() * 1000}" cy="${200 + rand() * 600}" rx="${40 + rand() * 90}" ry="${20 + rand() * 50}" fill="${i % 2 ? green : '#fff3c8'}" opacity=".2"/>`;
  // sông và hồ
  const rx = 470 + rand() * 120;
  b += ink(`M${rx} 160 Q${rx - 90} 290 ${rx + 30} 370 T${rx - 60} 560 T${rx + 20} 730 T${rx - 30} 860`, 'none', 15, '#6f9fae') + ink(`M${rx + 30} 370 Q${rx + 220} 410 ${rx + 360} 350 T${rx + 640} 380`, 'none', 9, '#6f9fae');
  for (let i = 0, n = 0; i < 60 && n < 4; i++) {
    const x = 220 + rand() * 960, y = 220 + rand() * 560;
    if (!inland(x, y) || !free(x, y, 140)) continue;
    n++; b += `<path d="M${coastOf(x, y, 34 + rand() * 40, 18 + rand() * 24, 18, .22)}Z" fill="#6fa6b4" stroke="${INK}" stroke-width="2.5"/>`;
  }
  // núi và rừng, vẽ từ trên xuống để lớp dưới đè lớp trên
  const deco = [];
  for (let i = 0; i < 900 && deco.length < 230; i++) {
    const x = 160 + rand() * 1080, y = 170 + rand() * 650;
    if (!inland(x, y) || !free(x, y, 92)) continue;
    const ridge = Math.sin(x / 110 + areaId) + Math.cos(y / 95 - areaId) > .85;
    if (ridge) {
      const h = 24 + rand() * 22, top = a.theme === 'snow' ? '#fff' : a.theme === 'volcano' || a.theme === 'demon' ? '#c8401c' : '#e8dcc0';
      deco.push([y, ink(`M${x - h} ${y} L${x} ${y - h * 1.25} L${x + h} ${y}Z`, a.theme === 'demon' ? '#6a4a54' : '#a18b6a', 2.5) + ink(`M${x - h * .3} ${y - h * .88} L${x} ${y - h * 1.25} L${x + h * .3} ${y - h * .88} l-${h * .2} -3 -${h * .2} 6Z`, top, 1.5) + ink(`M${x} ${y - h * 1.25} L${x + h * .25} ${y}`, 'none', 2)]);
    } else if (a.theme === 'desert') deco.push([y, rand() < .75 ? ink(`M${x - 22} ${y} q22 -18 44 0`, 'none', 2.5, '#9a7434') : ink(`M${x} ${y} q4 -16 0 -30 m0 0 q-16 -6 -22 6 m22 -6 q16 -8 24 4 m-24 -4 q-2 -14 -14 -16`, 'none', 3, '#5a6a24')]);
    else if (rand() < .72) deco.push([y, ['snow', 'storm', 'bamboo'].includes(a.theme) ? ink(`M${x} ${y - 26} l11 20 h-22Z`, green, 2) + ink(`M${x} ${y - 6} v7`, 'none', 2) : `<circle cx="${x}" cy="${y - 12}" r="${8 + rand() * 4}" fill="${green}" stroke="${INK}" stroke-width="2"/>` + ink(`M${x} ${y - 4} v7`, 'none', 2)]);
  }
  b += deco.sort((p, q) => p[0] - q[0]).map(p => p[1]).join('');
  // đường mòn từ làng tới các địa danh
  for (let i = 0; i < 10; i++) {
    const [x, y] = spotPos(areaId, i);
    b += `<path d="M${HUB[0]} ${HUB[1]} Q${(HUB[0] + x) / 2 + (i % 2 ? 55 : -55)} ${(HUB[1] + y) / 2 + (i % 3 - 1) * 45} ${x} ${y + 20}" fill="none" stroke="#6a4420" stroke-width="5" stroke-dasharray="3 13" stroke-linecap="round" opacity=".85"/>`;
  }
  for (let i = 0; i < 10; i++) { const [x, y] = spotPos(areaId, i); b += PLACE_ART[placeType(areaId, i)](x, y); }
  // thành trung tâm
  const [hx, hy] = HUB;
  b += `<ellipse cx="${hx}" cy="${hy + 30}" rx="96" ry="34" fill="#d8c48a" stroke="${INK}" stroke-width="3"/>` + roof(hx - 56, hy + 36, 30, 40, '#a8442c') + roof(hx + 56, hy + 36, 30, 40, '#a8442c') + roof(hx, hy + 28, 46, 52, a.color)
    + ink(`M${hx - 12} ${hy + 28} v-20 q12 -14 24 0 v20Z`, '#4a2a14', 2.5) + ink(`M${hx} ${hy - 52} v-30 l30 9 -30 9`, '#b8202c', 2.5);
  // rắn biển, thuyền, la bàn
  const serpent = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s} 1)">` + ink('M0 0 q18 -40 36 0 t36 0 t36 0', 'none', 13, '#4f7a3a') + ink('M0 0 q-6 -30 -28 -28 l-10 12 18 2', '#4f7a3a', 3) + '<circle cx="-24" cy="-22" r="3" fill="#ffd23a"/></g>';
  const ship = (x, y) => ink(`M${x - 28} ${y} h56 l-12 18 h-32Z`, '#8a5a2c') + ink(`M${x} ${y} v-42`, 'none', 3) + ink(`M${x} ${y - 40} q26 14 0 30Z`, '#f4ead0', 2.5);
  b += serpent(105, 120, 1) + serpent(1280, 860, -1) + ship(1255, 125) + ship(95, 640);
  b += `<g transform="translate(138 828)"><circle r="56" fill="#e6d29c" stroke="${INK}" stroke-width="4"/><circle r="40" fill="none" stroke="${INK}" stroke-width="1.5"/>` + ink('M0 -52 L10 -10 L52 0 L10 10 L0 52 L-10 10 L-52 0 L-10 -10Z', '#a8442c', 2.5) + ink('M0 -52 L10 -10 L0 0Z M52 0 L10 10 L0 0Z M0 52 L-10 10 L0 0Z M-52 0 L-10 -10 L0 0Z', '#f4ead0', 1.5) + '</g>';
  // khung viền
  b += `<rect x="24" y="24" width="${MAP_W - 48}" height="${MAP_H - 48}" fill="none" stroke="#8a2c1c" stroke-width="40"/><rect x="6" y="6" width="${MAP_W - 12}" height="${MAP_H - 12}" fill="none" stroke="${INK}" stroke-width="8"/><rect x="45" y="45" width="${MAP_W - 90}" height="${MAP_H - 90}" fill="none" stroke="#e8c15a" stroke-width="7"/>`;
  for (let x = 70; x < MAP_W - 60; x += 46) b += ink(`M${x} 12 l12 12 -12 12 -12 -12Z M${x} ${MAP_H - 36} l12 12 -12 12 -12 -12Z`, '#e8c15a', 2);
  for (let y = 70; y < MAP_H - 60; y += 46) b += ink(`M24 ${y - 12} l12 12 -12 12 -12 -12Z M${MAP_W - 24} ${y - 12} l12 12 -12 12 -12 -12Z`, '#e8c15a', 2);
  for (const [x, y] of [[26, 26], [MAP_W - 26, 26], [26, MAP_H - 26], [MAP_W - 26, MAP_H - 26]]) b += `<circle cx="${x}" cy="${y}" r="24" fill="#2f5a34" stroke="#e8c15a" stroke-width="5"/><circle cx="${x}" cy="${y}" r="8" fill="#ffd23a"/>`;
  // bảng tên
  b += ink('M455 28 h490 l26 36 -26 36 h-490 l-26 -36Z', '#efdcaa', 5) + `<text x="700" y="80" font-family="Noto Serif, serif" font-weight="900" font-size="44" text-anchor="middle" fill="#8a2c1c">${a.name}</text>`;
  const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MAP_W} ${MAP_H}" width="${MAP_W}" height="${MAP_H}">${b}</svg>`);
  artCache.set(k, url);
  return url;
}

/* ----- Trạng thái nhiệm vụ ----- */
const accepted = () => S.accepted || (S.accepted = {});
/** Những nhiệm vụ trưởng làng đang giao: tối đa 3 việc, xong cả 9 mới tới boss. */
function offers(a) {
  if (!isAreaOpen(a.id)) return [];
  const rest = a.quests.map((q, i) => i).filter(i => !S.cleared[a.quests[i].id]);
  if (S.admin) return rest;
  const small = rest.filter(i => i < 9);
  return small.length ? small.slice(0, 3) : rest;
}
function questState(a, i) {
  const q = a.quests[i];
  return S.cleared[q.id] ? 'done' : S.pending[q.id] ? 'pending' : accepted()[q.id] ? 'active' : offers(a).includes(i) ? 'offer' : 'locked';
}
const activeQuests = a => a.quests.map((q, i) => i).filter(i => questState(a, i) === 'active');
function acceptQuest(a, i) {
  const q = a.quests[i];
  if (!S.admin && S.level < questMinLevel(q)) return toast(`Cần đạt Lv ${questMinLevel(q)}. Hãy đi khám phá luyện cấp.`);
  accepted()[q.id] = true; save();
  toast(`Đã nhận "${q.name}" — tới ${PLACES[a.id][i]} (dấu X đỏ)`);
}

/* ----- Việc lạ: nhiệm vụ có luật chơi riêng, làm xong có việc mới ----- */
const BOUNTY = {
  survive: { name: 'Giữ trận', icon: '🛡', desc: 'Trụ vững 60 giây trước bọn quái mạnh.' },
  timed:   { name: 'Tốc chiến', icon: '⏳', desc: 'Hạ hết địch trong 75 giây.' },
  collect: { name: 'Đoạt bảo', icon: '🎯', desc: 'Ăn đủ ô vàng hoặc cổ thư trước khi bị đánh gục.' },
  noskill: { name: 'Phong ấn', icon: '🚫', desc: 'Linh khí bị khóa: chỉ ghép ngọc, không dùng được kỹ năng.' },
  wanted:  { name: 'Truy nã', icon: '☠', desc: 'Một Thống Lĩnh đang lẩn trốn ở đây.' },
};
function bountiesOf(areaId) {
  const all = S.bounty || (S.bounty = {});
  const list = all[areaId] || (all[areaId] = []);
  while (list.length < 3) {
    const used = list.map(b => b.i), types = list.map(b => b.type);
    list.push({ type: pick(Object.keys(BOUNTY).filter(t => !types.includes(t))), i: pick([0, 1, 2, 3, 4, 5, 6, 7, 8].filter(i => !used.includes(i))), tile: pick([TILE.GOLD, TILE.BOOK]) });
  }
  return list;
}
const mobPool = areaId => [...AREAS[areaId].mobs, ...EXTRA_MOBS[areaId]];
const areaLevel = areaId => { const q = AREAS[areaId].quests; return Math.max(q[0].lv, Math.min(q[9].lv, S.level)); };
function bountyBattle(areaId, b) {
  const lv = areaLevel(areaId), pool = mobPool(areaId);
  const foes = {
    survive: () => [[...pick(pool), 'elite'], [...pick(pool), 'elite']],
    timed: () => [[...pick(pool), 'normal'], [...pick(pool), 'normal']],
    collect: () => [[...pick(pool), 'elite']],
    noskill: () => [[...pick(pool), 'elite']],
    wanted: () => [[...AREAS[areaId].mini, 'leader']],
  }[b.type]();
  const rule = { survive: { type: 'survive', time: 60 }, timed: { type: 'timed', time: 75 }, collect: { type: 'collect', tile: b.tile, need: 30 }, noskill: { type: 'noskill' } }[b.type] || null;
  return { title: `${BOUNTY[b.type].name} · ${PLACES[areaId][b.i]}`, areaId, lv, quest: null, rule, enemies: foes.map(f => makeEnemy(f, lv)) };
}
const emptyReward = () => ({ gold: 0, exp: 0, stones: [0, 0, 0, 0], items: [], notes: [] });
function addTokens(res, n) { S.tokens = (S.tokens || 0) + n; res.notes.push(`🔖 Linh Phù +${n} (dùng để mua tướng mạnh ở quán)`); }
function startBounty(areaId, b) {
  const info = bountyBattle(areaId, b);
  info.onResult = (win, fled, battle) => {
    if (fled) return questScreen(areaId);
    if (!win) return resultScreen(false, info, battle.log, () => questScreen(areaId));
    resultScreen(true, info, battle.log, () => {
      const lv = info.lv, res = emptyReward();
      res.gold = killGold(lv) * 8 + battle.loot.gold; res.exp = (killExp(lv) * 5 + battle.loot.exp) * expScale(lv);
      res.stones[rollStone(lv, b.type === 'wanted' ? 'leader' : 'elite')] += randInt(2, 3);
      if (Math.random() < 0.4) res.items.push(rollItem(lv, b.type === 'wanted' ? 'leader' : 'quest'));
      addTokens(res, b.type === 'wanted' ? 10 : 6);
      const list = bountiesOf(areaId); list.splice(list.indexOf(b), 1); bountiesOf(areaId);
      payOut(res);
      questScreen(areaId);
      rewardScreen(res, [['Tiếp tục ▸']]);
    });
  };
  startBattle(info);
}

/* ----- Khám phá địa danh: quái đổi mỗi lần, đôi khi có Thống Lĩnh, Boss hoặc kỳ ngộ ----- */
function placeBattle(areaId, i) {
  const a = AREAS[areaId], lv = a.quests[i].lv, done = !!S.cleared[a.quests[i].id], r = Math.random();
  const pool = mobPool(areaId), maxN = maxFoesOf(areaId);
  let foes, title = `Khám phá ${PLACES[areaId][i]}`;
  if (done && r < (i === 9 ? 0.4 : 0.06)) { foes = [[...a.boss, 'boss']]; title = `${a.boss[0]} tái xuất!`; }
  else if (done && r < (i === 9 ? 0.6 : 0.18)) { foes = [[...a.mini, 'leader']]; title = `${a.mini[0]} xuất hiện!`; }
  else {
    const n = randInt(1, Math.min(maxN, S.team.length + 1));
    foes = Array.from({ length: n }, (_, k) => [...pick(pool), k === 0 && Math.random() < 0.2 ? 'elite' : 'normal']);
  }
  return { title, areaId, lv, quest: null, enemies: foes.map(f => makeEnemy(f, lv)) };
}

function placeEvent(areaId, i) {
  const lv = AREAS[areaId].quests[i].lv, back = () => questScreen(areaId), place = PLACES[areaId][i];
  const gift = (res, extra) => { if (extra) extra(res); payOut(res); back(); rewardScreen(res, [['Nhận ▸']]); };
  const kind = pick(['chest', 'chest', 'merchant', 'altar', 'spring', 'ambush']);
  if (kind === 'chest') {
    return modal(`<h3>🎁 Rương cổ ở ${place}</h3><p>Một chiếc rương phủ bụi nằm giữa đám cỏ. Phong ấn đã mòn.</p><div class="row"><button class="gold" data-m="go">Mở rương</button></div>`, {
      go: () => gift(emptyReward(), res => { res.gold = killGold(lv) * 5; res.stones[rollStone(lv, 'elite')] += randInt(1, 2); if (Math.random() < 0.35) res.items.push(rollItem(lv, 'quest')); }),
    });
  }
  if (kind === 'merchant') {
    const it = rollItem(lv, 'leader'), price = Math.round(killGold(lv) * (20 + it.q * 12 + it.plus * 4));
    return modal(`<h3>🧳 Thương nhân lang thang</h3><p>"Hàng hiếm đây, chỉ bán một lần thôi."</p><div class="row">${itemIcon(it)}<b>${itemTitle(it)} ${it.plus ? '+' + it.plus : ''}<br><small>${QUALITY[it.q].name} · Lv ${it.lv}</small></b></div>
      <div class="row"><button data-m="no">Không mua</button><button class="gold" data-m="buy">Mua · 🪙${fmt(price)}</button></div>`, {
      buy: () => { if (S.gold < price) return toast('Không đủ vàng'); S.gold -= price; gift(emptyReward(), res => res.items.push(it)); },
    });
  }
  if (kind === 'altar') {
    const cost = Math.round(killGold(lv) * 6);
    return modal(`<h3>🕯 Tế đàn bí ẩn</h3><p>"Dâng vàng, nhận phúc... hoặc không nhận gì." Cơ may khoảng một nửa.</p><div class="row"><button data-m="no">Bỏ đi</button><button class="gold" data-m="pay">Dâng 🪙${fmt(cost)}</button></div>`, {
      pay: () => {
        if (S.gold < cost) return toast('Không đủ vàng');
        S.gold -= cost;
        if (Math.random() > 0.48) { save(); return toast('Tế đàn im lặng. Mất vàng rồi!'); }
        return gift(emptyReward(), res => { res.stones[Math.min(3, rollStone(lv, 'leader'))] += randInt(2, 4); if (Math.random() < 0.5) res.items.push(rollItem(lv, 'leader')); });
      },
    });
  }
  if (kind === 'spring') {
    return modal(`<h3>⛲ Linh tuyền</h3><p>Dòng suối tỏa linh khí. Ngồi thiền một lát, tu vi tăng hẳn.</p><div class="row"><button class="gold" data-m="go">Thiền định</button></div>`, {
      go: () => gift(emptyReward(), res => { res.exp = killExp(lv) * 4 * expScale(lv); }),
    });
  }
  const pool = mobPool(areaId);
  return modal(`<h3>⚠ Ổ phục kích</h3><p>Hai Tinh Anh xông ra từ chỗ tối!</p><div class="row"><button data-m="no">🏃 Lùi lại</button><button class="gold" data-m="go">Chiến đấu ⚔</button></div>`, {
    go: () => startBattle({ title: `Phục kích ở ${place}`, areaId, lv, quest: null, enemies: [[...pick(pool), 'elite'], [...pick(pool), 'elite']].map(f => makeEnemy(f, lv)) }, back, back),
  });
}

/* ----- Đi trên bản đồ ----- */
const heroAt = areaId => (S.at && S.at.area === areaId ? S.at.i : -1);
const pctPos = ([x, y]) => `left:${x / MAP_W * 100}%;top:${y / MAP_H * 100}%`;
/** Đi tới địa danh i (−1 là làng). Dọc đường có thể gặp quái, rút lui vẫn đi tiếp được. */
function travel(areaId, i, then) {
  const from = heroAt(areaId), token = document.getElementById('token');
  const arrive = () => { S.at = { area: areaId, i }; save(); then(); };
  if (from === i || !token) return arrive();
  const [x, y] = spotPos(areaId, i);
  const veil = document.createElement('div');
  veil.className = 'veil';
  document.body.appendChild(veil);
  token.style.left = `${x / MAP_W * 100}%`; token.style.top = `${y / MAP_H * 100}%`;
  setTimeout(() => {
    veil.remove();
    if (!token.isConnected) return;
    if (i >= 0 && Math.random() < BALANCE.encounterRate) {
      const info = wildBattle(areaId);
      const goOn = () => { S.at = { area: areaId, i }; save(); questScreen(areaId); then(); };
      const m = modal(`<h3>⚠ ${info.title}</h3><div class="foes">${info.enemies.map(e => `<div class="mini el-${e.el}"><div class="portrait big"><img src="${unitArt(e)}" alt=""></div><b>${e.name}</b><small>Lv ${e.level} ${RANK[e.rank].label}</small></div>`).join('')}</div>
        <div class="row"><button data-m="run">🏃 Rút lui, đi tiếp</button><button class="gold" data-m="fight">Chiến đấu ⚔</button></div>`, { run: goOn, fight: () => startBattle(info, goOn, goOn) });
      m.classList.add('alert');
      return;
    }
    arrive();
  }, 950);
}

const kindTag = q => (q.kind && q.kind !== 'hunt' ? `<i class="qkind k-${q.kind}">${QUEST_KINDS[q.kind].icon} ${QUEST_KINDS[q.kind].name}</i> ` : '');
const giftTag = q => { const h = questHero(q); return h ? `<p class="gift"><img src="${heroArt(h.id)}" alt=""> Thưởng: tướng <b>${h.name}</b> ${'★'.repeat(h.stars)}</p>` : ''; };
const foeCards = (foes, lv) => `<div class="foes">${foes.map(([name, icon, el, rank, id]) => `<div class="mini el-${el}"><div class="portrait big"><img src="${unitArt({ id, name, icon, el, rank })}" alt=""></div><b>${name}</b><small>Lv ${lv} ${RANK[rank].label} ${ELEMENTS[el].icon}</small></div>`).join('')}</div>`;

function placeModal(areaId, i) {
  const a = AREAS[areaId], q = a.quests[i], state = questState(a, i), back = () => questScreen(areaId);
  const bounty = bountiesOf(areaId).find(b => b.i === i);
  const [who, line] = q.story[0];
  const handlers = {
    explore: () => (Math.random() < 0.18 ? placeEvent(areaId, i) : startBattle(placeBattle(areaId, i), back)),
    quest: () => {
      const fight = () => startBattle(questBattle(a, q), back);
      i === 9 ? storyOnce(`b${areaId}`, done => playBoss(areaId, done), fight) : fight();
    },
    bounty: () => startBounty(areaId, bounty),
    home: () => travel(areaId, -1, () => { villageScreen(); chiefModal(); }),
  };
  let body = '';
  if (state === 'active') body = `<small>NHIỆM VỤ · ${kindTag(q)}${q.name}</small><blockquote><b>${who}:</b> ${storyText(line)}</blockquote>${giftTag(q)}${q.rounds ? `<p class="rounds">${QUEST_KINDS[q.kind].icon} Gồm ${q.rounds.length} trận liên tiếp — trận đầu:</p>` : ''}${foeCards(q.foes, q.lv)}`;
  else if (state === 'pending') body = `<p>Việc ở đây đã xong. Hãy về làng báo cáo ${CHIEFS[areaId]}.</p>`;
  else if (state === 'offer') body = `<p>Nghe nói nơi đây đang có chuyện. Về làng gặp ${CHIEFS[areaId]} để nhận việc.</p>`;
  else if (state === 'done') body = `<p>✔ Đã dẹp yên. Quái vẫn tụ về, thỉnh thoảng Thống Lĩnh hoặc Boss tái xuất.</p>`;
  else body = '<p>Vùng đất còn lạ. Có thể khám phá, nhưng coi chừng quái mạnh.</p>';
  modal(`<h3>${PLACES[areaId][i]} <small>Lv ${q.lv}</small></h3>${body}
    ${bounty ? `<p class="bounty">${BOUNTY[bounty.type].icon} <b>Việc lạ — ${BOUNTY[bounty.type].name}:</b> ${BOUNTY[bounty.type].desc}</p>` : ''}
    <div class="row"><button data-m="no">Rời đi</button><button data-m="explore">🧭 Khám phá</button>
    ${bounty ? '<button data-m="bounty">Làm việc lạ</button>' : ''}
    ${state === 'active' ? '<button class="gold" data-m="quest">Làm nhiệm vụ ⚔</button>' : state === 'pending' || state === 'offer' ? '<button class="gold" data-m="home">Về làng ▸</button>' : ''}</div>`, handlers);
}

function questScreen(areaId) {
  const a = AREAS[areaId], done = a.quests.filter(q => S.cleared[q.id]).length;
  const bounties = bountiesOf(areaId);
  const marks = a.quests.map((q, i) => {
    const state = questState(a, i), bounty = bounties.find(b => b.i === i);
    const mark = state === 'active' ? '<i class="x">✖</i>' : state === 'pending' ? '<i class="q">❓</i>' : state === 'done' ? '<i class="v">✔</i>' : '';
    return `<button class="rspot ${state}" style="${pctPos(spotPos(areaId, i))}" data-act="spot" data-i="${i}">
      ${mark}${bounty ? `<i class="b" title="Việc lạ">${BOUNTY[bounty.type].icon}</i>` : ''}<b>${PLACES[areaId][i]}</b><small class="${S.level < q.lv - 2 ? 'low' : ''}">Lv ${q.lv}</small></button>`;
  }).join('');
  const waiting = reportable(areaId).length, offerN = offers(a).filter(i => questState(a, i) === 'offer').length;
  const dock = [['village', 'home', 'Về làng'], ['hunt', 'hunt', 'Săn quái'], ['team', 'auto', 'Đội hình'], ['heroes', 'hero', 'Tướng'], ['bag', 'bag', 'Trang bị'], ['vault', 'chest', 'Kho đồ'], ['world', 'world', 'Thế giới']];
  screen(`<div class="worldscreen region">${topbar(`${a.name} <small>· ${done}/10 nhiệm vụ</small>`)}
    <div class="rwrap"><div class="rmap" style="background-image:url('${parchmentMap(areaId)}')">
      ${marks}
      <button class="rspot hub" style="${pctPos([HUB[0], HUB[1] + 8])}" data-act="village">${waiting ? '<i class="q">❓</i>' : offerN ? '<i class="q">❗</i>' : ''}<b>🏯 ${a.village}</b></button>
      <img id="token" src="${heroArt(S.team[0])}" alt="" style="${pctPos(spotPos(areaId, heroAt(areaId)))}">
    </div></div>
    <p class="rlegend"><i class="x">✖</i> nhiệm vụ đang làm · ❓ chờ báo cáo · ✔ đã xong · ${Object.values(BOUNTY).map(b => b.icon).join(' ')} việc lạ</p>
    <nav class="dock">${dock.map(([act, icon, label]) => `<button data-act="${act}">${ico(icon, 'lg')}<span>${label}</span></button>`).join('')}</nav></div>`, {
    ...NAV, world: worldScreen, heroes: heroScreen, bag: bagScreen, team: () => formationScreen(() => questScreen(areaId)),
    hunt: () => startBattle(wildBattle(areaId, 'Săn quái'), () => questScreen(areaId)),
    vault: () => vaultScreen(),
    village: () => travel(areaId, -1, () => { S.map = areaId; save(); villageScreen(); }),
    spot: d => travel(areaId, +d.i, () => placeModal(areaId, +d.i)),
  });
}

/* ----- Trưởng làng: giao việc, nhận báo cáo ----- */
function chiefModal() {
  const area = AREAS[S.map], name = CHIEFS[area.id], handlers = {};
  let body = '';
  reportable(area.id).forEach((q, n) => {
    body += `<div class="job"><div><b>❓ ${q.name}</b><small>Đã xong, chờ báo cáo</small></div><button class="gold" data-m="rep${n}">Báo cáo</button></div>`;
    handlers[`rep${n}`] = () => {
      const r = reportQuest(q); delete accepted()[q.id]; save(); villageScreen();
      // Báo xong boss là khép chương: nhận thưởng rồi xem đoạn kết
      const next = q === area.quests[9] ? () => playOutro(area.id, chiefModal) : chiefModal;
      rewardScreen(r, [['Nhận thưởng', next]]);
    };
  });
  for (const i of activeQuests(area)) body += `<div class="job"><div><b>✖ ${area.quests[i].name}</b><small>Đang làm tại ${PLACES[area.id][i]} · Lv ${area.quests[i].lv}</small>${giftTag(area.quests[i])}</div></div>`;
  for (const i of offers(area).filter(k => questState(area, k) === 'offer')) {
    const q = area.quests[i], low = !S.admin && S.level < questMinLevel(q), [who, line] = q.story[0];
    body += `<div class="job"><div><b>${i === 9 ? '☠ ' : ''}${kindTag(q)}${q.name}</b><small>${PLACES[area.id][i]} · quái Lv ${q.lv}${q.kind !== 'hunt' ? ` · ${QUEST_KINDS[q.kind].tag}` : ''}</small><em>${who}: ${storyText(line)}</em>${giftTag(q)}</div>
      <button class="${low ? '' : 'gold'}" data-m="take${i}">${low ? `Cần Lv ${questMinLevel(q)}` : 'Nhận'}</button></div>`;
    handlers[`take${i}`] = () => { acceptQuest(area, i); villageScreen(); chiefModal(); };
  }
  if (!body) body = '<p>Vùng này đã yên bình, tất cả là nhờ thiếu hiệp.</p>';
  body += '<h4>Việc lạ</h4>' + bountiesOf(area.id).map(b => `<div class="job"><div><b>${BOUNTY[b.type].icon} ${BOUNTY[b.type].name}</b><small>${PLACES[area.id][b.i]} — ${BOUNTY[b.type].desc}</small></div></div>`).join('');
  save();
  handlers.map = () => questScreen(area.id);
  handlers.world = worldScreen;
  const elsewhere = !reportable(area.id).length && !activeQuests(area).length && !offers(area).length;
  const m = modal(`<h3>${name}</h3><div class="jobs">${body}</div><div class="row"><button data-m="no">Đóng</button>
    ${elsewhere ? '<button data-m="world">Sang vùng khác</button>' : ''}<button class="gold" data-m="map">🗺 Mở bản đồ khu ▸</button></div>`, handlers);
  m.classList.add('board');
}
