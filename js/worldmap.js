'use strict';
/* ===== BẢN ĐỒ BA GIỚI =====
   Mỗi giới là một tấm bản đồ rộng 2400 x 1500: lục địa, đại dương, núi non, sa mạc, rừng rậm, núi lửa, băng tuyết,
   quốc gia, thành thị. 10 vùng chính của giới là địa danh lớn (bấm vào để tới làng và bản đồ chi tiết của vùng);
   ngoài ra có các điểm khám phá (hang động, di tích, bí cảnh...) để thám hiểm thêm. */

const WM_W = 2400, WM_H = 1500;
const WORLD_POS = {
  // Phàm Giới
  0: [74, 60], 1: [81, 68], 2: [66, 66], 3: [71, 21], 4: [63, 41], 5: [50, 47], 6: [90, 47], 7: [23, 33], 10: [73, 83], 11: [57, 28],
  // Tiên Giới
  8: [52, 25], 12: [83, 64], 13: [25, 23], 14: [57, 55], 15: [15, 56], 16: [74, 17], 17: [28, 80], 18: [39, 43], 19: [56, 79], 9: [86, 87],
  // Thần Giới
  20: [50, 88], 21: [21, 62], 22: [82, 52], 23: [49, 55], 24: [30, 32], 25: [51, 12], 26: [81, 22], 27: [71, 76], 28: [15, 17], 29: [62, 34],
};

/* Lục địa: [tên, [[x%, y%, bán kính%], ...]]. Quốc gia: [tên, x%, y%]. */
const WORLD_GEO = [
  { // ---------- PHÀM GIỚI ----------
    sea: ['#1f5aa0', '#3fa6d8'], shore: '#f2dc9e', coast: '#bff4ff', land: '#8fcf6a', label: '#1d2a10', seaLabel: '#d8f4ff',
    continents: [
      ['Đông Thắng Thần Châu', [[70, 55, 11], [62, 42, 10], [72, 30, 10], [58, 30, 8], [52, 48, 9], [66, 66, 9], [76, 64, 8], [73, 80, 8], [80, 44, 7], [64, 20, 8], [78, 22, 7], [44, 40, 7]]],
      ['Tây Ngưu Hạ Châu', [[22, 32, 9], [14, 26, 7], [30, 26, 7], [26, 46, 7], [20, 58, 8], [28, 66, 8], [22, 76, 6], [12, 44, 6]]],
      ['Bắc Câu Lô Châu', [[40, 7, 7], [30, 6, 6], [50, 5, 6], [20, 8, 5]]],
      ['Nam Thiệm Bộ Châu', [[42, 84, 7], [50, 88, 6], [35, 90, 5]]],
      ['Lưu Cầu Quần Đảo', [[90, 47, 4], [93, 60, 3], [88, 34, 3], [95, 72, 2.5]]],
      ['Tân Đại Lục', [[8, 86, 5], [4, 72, 3]]],
    ],
    biomes: [[50, 47, 10, 'desert'], [26, 64, 9, 'desert'], [20, 58, 6, 'desert'], [73, 82, 8, 'jungle'], [42, 84, 6, 'jungle'], [71, 20, 10, 'snow'], [40, 6, 9, 'snow'], [30, 6, 7, 'snow'], [50, 5, 7, 'snow'],
      [66, 66, 6, 'volcano'], [50, 89, 4, 'volcano'], [22, 32, 7, 'castle'], [14, 26, 5, 'forest'], [81, 68, 6, 'forest'], [57, 28, 6, 'storm'], [63, 41, 6, 'storm'], [74, 60, 6, 'bamboo'], [8, 86, 5, 'jungle']],
    ranges: [[[60, 18], [64, 26], [58, 33], [54, 38]], [[46, 36], [52, 40], [58, 44]], [[16, 40], [20, 46], [18, 52]], [[68, 70], [72, 74], [78, 72]], [[30, 22], [34, 30]]],
    volcanoes: [[66, 64], [50, 90], [83, 52], [44, 82]],
    rivers: [[[62, 34], [66, 46], [72, 54], [80, 58]], [[58, 44], [56, 56], [62, 62], [70, 72]], [[24, 38], [22, 48], [28, 56]], [[72, 24], [76, 34], [82, 40]]],
    countries: [['Đại Hạ', 70, 52], ['Tần Quốc', 60, 36], ['Sở Quốc', 66, 70], ['Ngô Việt', 79, 62], ['Yên Quốc', 70, 26], ['Thục Quốc', 54, 56], ['Tây Lương', 47, 43],
      ['Kim Trướng Hãn Quốc', 60, 20], ['Nam Chiếu', 72, 84], ['Lưu Cầu', 91, 52], ['Arcania', 22, 29], ['Đế Quốc Valoria', 28, 44], ['Nordheim', 14, 22],
      ['Vương Triều Sahra', 22, 62], ['Kemet', 28, 72], ['Băng Nguyên Hãn Quốc', 38, 6], ['Hỏa Sơn Quốc', 46, 86], ['Bộ Lạc Tân Lục', 8, 84]],
    seas: [['ĐÔNG HẢI', 92, 82], ['TÂY HẢI', 5, 58], ['NAM HẢI', 60, 95], ['BẮC HẢI', 70, 4], ['VÔ TẬN DƯƠNG', 38, 62], ['HẮC THỦY DƯƠNG', 88, 12]],
    pois: [
      ['Động Thủy Liêm', 'cave', 77, 74, 'Thác nước che một động đá sâu. Người ta đồn có khỉ đá thành tinh từng ở đây.'],
      ['Tàn tích Lâu Lan', 'ruin', 44, 46, 'Một vương quốc biến mất sau một đêm bão cát. Cát thỉnh thoảng lại để lộ mái vàng.'],
      ['Thành Trường An', 'city', 68, 47, 'Kinh đô trăm vạn dân, chợ đêm bán cả pháp bảo lẫn tin đồn.'],
      ['Bí cảnh Đào Nguyên', 'realm', 84, 58, 'Một thung lũng hoa đào không ai tìm lại được lần thứ hai.'],
      ['Mỏ Hắc Thiết', 'cave', 60, 50, 'Mỏ sắt đen sâu nghìn trượng, thợ mỏ nghe tiếng gõ từ phía dưới đáy.'],
      ['Kim Tự Tháp Kemet', 'ruin', 30, 70, 'Lăng mộ của vị pharaoh đầu tiên, cạm bẫy còn nguyên.'],
      ['Thành Lorvale', 'city', 18, 36, 'Thành phố của hiệp sĩ và thương nhân phương Tây.'],
      ['Băng Hồ Vạn Năm', 'ice', 46, 7, 'Mặt hồ đóng băng phản chiếu bầu trời của một thời đại khác.'],
      ['Miệng Núi Lửa Chu Tước', 'volcano', 50, 90, 'Dung nham đỏ rực, tương truyền Chu Tước từng làm tổ.'],
      ['Mê Cung Đảo Rồng', 'realm', 8, 84, 'Hòn đảo xa nhất, bản đồ nào vẽ tới đó cũng bị cháy mất một góc.'],
      ['Thạch Lâm Quỷ Cốc', 'cave', 54, 36, 'Rừng đá cao vút, gió thổi qua như tiếng người thì thầm.'],
      ['Thành Tô Châu', 'city', 78, 56, 'Thành sông nước, nổi tiếng gấm vóc và ám khí.'],
    ],
  },
  { // ---------- TIÊN GIỚI ----------
    sea: ['#cfe8ff', '#fff2d8'], shore: '#ffffff', coast: '#ffffff', land: '#a8e090', label: '#2a3a50', seaLabel: '#6a86b0', sky: true,
    continents: [
      ['Trung Thiên Vực', [[48, 32, 9], [40, 42, 8], [55, 22, 7], [58, 40, 6]]],
      ['Bắc Thiên Vực', [[24, 22, 8], [16, 30, 6], [32, 16, 6]]],
      ['Đông Thiên Vực', [[74, 18, 7], [83, 64, 7], [88, 52, 5], [80, 30, 5]]],
      ['Nam Thiên Vực', [[56, 56, 8], [56, 78, 8], [64, 66, 6], [46, 66, 5]]],
      ['Tây Thiên Vực', [[15, 56, 8], [28, 80, 8], [22, 68, 6], [36, 86, 5]]],
      ['Ma Vực Biên Cương', [[86, 87, 7], [94, 80, 4]]],
    ],
    biomes: [[24, 22, 9, 'snow'], [15, 56, 8, 'volcano'], [28, 80, 8, 'desert'], [57, 55, 8, 'forest'], [83, 64, 7, 'ocean'], [74, 18, 7, 'storm'], [40, 43, 7, 'castle'], [52, 26, 8, 'heaven'], [56, 79, 7, 'demon'], [86, 87, 7, 'demon']],
    ranges: [[[20, 18], [26, 26], [32, 20]], [[12, 50], [16, 60], [20, 52]], [[70, 14], [76, 22]]],
    volcanoes: [[14, 54], [18, 62], [88, 90]],
    rivers: [[[46, 30], [44, 40], [48, 52], [56, 60]]],
    countries: [['Thiên Đình', 44, 38], ['Dao Trì Tiên Quốc', 52, 18], ['Côn Lôn Phái', 24, 30], ['Thục Sơn Kiếm Phái', 32, 14], ['Bồng Lai Tiên Môn', 86, 58], ['Tinh Tú Hải', 78, 26],
      ['Vạn Yêu Quốc', 60, 60], ['Thanh Khâu Quốc', 48, 66], ['Đan Đỉnh Tông', 14, 62], ['Kim Sa Phật Quốc', 30, 74], ['Tru Tiên Chiến Địa', 60, 82], ['Ma Vực', 88, 84]],
    seas: [['ĐÔNG VÂN HẢI', 92, 36], ['TÂY VÂN HẢI', 4, 40], ['NAM VÂN HẢI', 40, 96], ['BẮC VÂN HẢI', 50, 4], ['THIÊN HÀ', 68, 46]],
    pois: [
      ['Vườn Bàn Đào', 'realm', 58, 28, 'Đào chín ngàn năm mới chín, có lực sĩ thiên binh canh giữ.'],
      ['Tàng Kinh Các Thục Sơn', 'ruin', 34, 18, 'Kho kiếm phổ vạn năm, có kiếm linh tự bảo vệ.'],
      ['Tiên Thành Ngọc Kinh', 'city', 46, 32, 'Thành của tiên nhân, mua bán bằng linh thạch thượng phẩm.'],
      ['Động Thanh Khâu', 'cave', 46, 68, 'Hang hồ ly chín đuôi, ai vào cũng bị mê hoặc vài khắc.'],
      ['Lò Bát Quái Bỏ Hoang', 'volcano', 20, 60, 'Một lò luyện đan cổ còn cháy âm ỉ.'],
      ['Băng Cung Quảng Hàn', 'ice', 18, 26, 'Cung trăng lạnh lẽo, thỏ ngọc giã thuốc suốt đêm.'],
      ['Tiên Cảng Bồng Lai', 'city', 88, 54, 'Bến thuyền tiên đi khắp các vân hải.'],
      ['Di Tích Phong Thần', 'ruin', 62, 70, 'Bảng Phong Thần vỡ nát, linh hồn các vị thần cũ còn lởn vởn.'],
      ['Bí Cảnh Thiên Hà', 'realm', 70, 44, 'Một khúc Thiên Hà chảy ngược, đáy sông đầy sao rơi.'],
      ['Hang Kim Sa', 'cave', 34, 86, 'Hang cát vàng, cát chảy như nước và biết nuốt người.'],
    ],
  },
  { // ---------- THẦN GIỚI ----------
    sea: ['#120a2a', '#2c0f44'], shore: '#ffe9a8', coast: '#a88aff', land: '#d8c888', label: '#fff4c8', seaLabel: '#c8b0ff', cosmos: true,
    continents: [
      ['Trung Thần Châu', [[49, 52, 9], [60, 36, 8], [50, 32, 6], [40, 44, 6], [58, 62, 6]]],
      ['Thái Cổ Đại Lục', [[21, 62, 9], [30, 32, 8], [16, 18, 7], [24, 46, 7], [12, 34, 5]]],
      ['Bắc Cực Thần Vực', [[51, 12, 8], [40, 10, 5], [62, 10, 5]]],
      ['Lôi Kiếp Thần Đảo', [[81, 22, 7], [88, 30, 4]]],
      ['Hỗn Độn Đảo', [[82, 52, 6], [90, 60, 3]]],
      ['Nam Thần Châu', [[71, 76, 8], [50, 88, 7], [60, 82, 5], [40, 84, 4]]],
    ],
    biomes: [[51, 12, 9, 'snow'], [81, 22, 7, 'storm'], [82, 52, 6, 'ocean'], [71, 76, 8, 'volcano'], [50, 88, 7, 'heaven'], [49, 55, 8, 'castle'], [30, 32, 8, 'forest'], [21, 62, 9, 'desert'], [15, 17, 7, 'demon'], [62, 34, 7, 'heaven']],
    ranges: [[[34, 28], [28, 38], [22, 50]], [[44, 46], [50, 42], [56, 46]], [[64, 70], [70, 80]]],
    volcanoes: [[72, 72], [76, 80], [14, 22]],
    rivers: [[[30, 30], [36, 40], [44, 50], [52, 58], [58, 70]]],
    countries: [['Thần Quốc Olympus', 52, 48], ['Thiên Thần Quốc', 62, 30], ['Thái Cổ Bộ Lạc', 18, 66], ['Kiến Mộc Liên Minh', 30, 26], ['Minh Giới', 14, 12],
      ['Băng Thần Quốc', 50, 8], ['Lôi Thần Quốc', 84, 18], ['Hải Thần Quốc', 84, 58], ['Hỏa Thần Quốc', 72, 80], ['Thần Vực Biên Quan', 46, 90]],
    seas: [['HỖN ĐỘN HẢI', 90, 70], ['TINH HÀ VÔ TẬN', 36, 74], ['HƯ KHÔNG', 6, 88], ['THÁI SƠ TINH VÂN', 92, 6]],
    pois: [
      ['Thần Mộ Bàn Cổ', 'ruin', 26, 52, 'Nơi Bàn Cổ ngã xuống, xương hóa núi, máu hóa sông.'],
      ['Thần Thành Asgard', 'city', 58, 44, 'Thành của chư thần phương Bắc, cầu vồng làm cổng.'],
      ['Bí Cảnh Thời Gian', 'realm', 40, 60, 'Trong bí cảnh, một ngày bằng một năm bên ngoài.'],
      ['Hang Thao Thiết', 'cave', 14, 40, 'Hang của hung thú tham ăn, xương thần thú chất thành đồi.'],
      ['Thái Dương Thần Hỏa', 'volcano', 76, 82, 'Ngọn lửa nung chảy cả thần khí.'],
      ['Vĩnh Đông Thần Băng', 'ice', 42, 10, 'Băng không tan dù thần hỏa thiêu đốt.'],
      ['Tinh Môn Hư Không', 'realm', 90, 40, 'Cánh cổng dẫn tới thế giới khác, chưa ai đi qua rồi trở về.'],
      ['Thần Thành Thiên Cung', 'city', 54, 84, 'Thành gác cổng Thần Giới, nơi người phi thăng nghỉ chân.'],
      ['Di Tích Titan', 'ruin', 66, 62, 'Tàn tích của tộc khổng lồ đã bị chư thần đánh bại.'],
      ['Hang Hỗn Độn Thai', 'cave', 86, 56, 'Một cái kén hỗn độn đang đập như trái tim.'],
    ],
  },
];

const POI_TYPES = {
  cave:    { name: 'Hang động', icon: '🕳', color: '#7a5a3a' },
  ruin:    { name: 'Di tích',   icon: '🏛', color: '#b8a070' },
  city:    { name: 'Thành thị', icon: '🏯', color: '#e0503a' },
  realm:   { name: 'Bí cảnh',   icon: '🌀', color: '#8a5aff' },
  volcano: { name: 'Núi lửa',   icon: '🌋', color: '#ff6a1f' },
  ice:     { name: 'Băng địa',  icon: '❄', color: '#7fd8ff' },
};
const BIOME_COLOR = { ...GROUND, jungle: '#2f8a3a' };
const BIOME_SCATTER = { ...SCATTER, jungle: ['palm', 'tree', 'tree'] };

/* ----- vẽ ----- */
const wmX = p => p * WM_W / 100, wmY = p => p * WM_H / 100;
/** Một khối đất loang lổ quanh tâm (cx, cy) bán kính r (px). */
function wmBlob(cx, cy, r, seed) {
  const n = 22, pts = [];
  for (let i = 0; i < n; i++) {
    const t = i / n * Math.PI * 2, k = 0.72 + scatter(i, seed, 0.42) + 0.1 * Math.sin(t * 3 + seed);
    pts.push([cx + Math.cos(t) * r * k * 1.25, cy + Math.sin(t) * r * k]);
  }
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let d = `M${mid(pts[n - 1], pts[0]).map(v => v.toFixed(0)).join(' ')}`;
  for (let i = 0; i < n; i++) { const m = mid(pts[i], pts[(i + 1) % n]); d += ` Q${pts[i][0].toFixed(0)} ${pts[i][1].toFixed(0)} ${m[0].toFixed(0)} ${m[1].toFixed(0)}`; }
  return d + 'Z';
}
const wmLine = pts => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${wmX(x).toFixed(0)} ${wmY(y).toFixed(0)}`).join(' ');
const wmCurve = pts => {
  const P = pts.map(([x, y]) => [wmX(x), wmY(y)]);
  let d = `M${P[0][0].toFixed(0)} ${P[0][1].toFixed(0)}`;
  for (let i = 1; i < P.length; i++) { const m = [(P[i - 1][0] + P[i][0]) / 2, (P[i - 1][1] + P[i][1]) / 2]; d += ` Q${P[i - 1][0].toFixed(0)} ${P[i - 1][1].toFixed(0)} ${m[0].toFixed(0)} ${m[1].toFixed(0)}`; }
  const L = P[P.length - 1];
  return d + ` L${L[0].toFixed(0)} ${L[1].toFixed(0)}`;
};
const CITY_A = ['Lạc', 'Trường', 'Kim', 'Thái', 'Hàng', 'Tô', 'Bình', 'Vân', 'Thanh', 'Ngọc', 'Long', 'Phượng', 'Thiên', 'Hải', 'Minh', 'Lâm', 'Giang', 'Bạch', 'Hắc', 'Tử'];
const CITY_B = ['Dương', 'An', 'Lăng', 'Nguyên', 'Châu', 'Sơn', 'Hà', 'Xuyên', 'Phong', 'Đô', 'Ninh', 'Khê', 'Môn', 'Nhạc', 'Uyên', 'Tuyền'];
const CITY_W = [['Avel', 'Bran', 'Cael', 'Dorn', 'Eld', 'Fen', 'Gal', 'Hel', 'Ivar', 'Kel', 'Lor', 'Mor', 'Ost', 'Rav', 'Sil', 'Thal'], ['ford', 'heim', 'burg', 'mere', 'gate', 'wick', 'hold', 'vale', 'port', 'crest']];
const CITY_SUFFIX = [['Thành', 'Trấn', 'Phủ', 'Quan', 'Cảng'], ['Tiên Thành', 'Cung', 'Phong', 'Các', 'Điện'], ['Thần Thành', 'Thần Điện', 'Thánh Địa', 'Thần Cung', 'Đài']];
function cityName(realm, x, i, seed) {
  const r = k => Math.floor(scatter(i, seed + k, 1000));
  if (realm === 0 && x < 34) return CITY_W[0][r(1) % 16] + CITY_W[1][r(2) % 10];
  return `${CITY_A[r(1) % CITY_A.length]} ${CITY_B[r(2) % CITY_B.length]}${realm || r(3) % 3 === 0 ? ' ' + CITY_SUFFIX[realm][r(4) % 5] : ''}`;
}

function realmTerrain(realm) {
  return cached(`realmMap${realm}`, () => {
    const G = WORLD_GEO[realm], R = REALMS[realm];
    const blobs = G.continents.flatMap(([, list], ci) => list.map(([x, y, r], k) => wmBlob(wmX(x), wmY(y), wmX(r), ci * 17 + k * 5 + realm * 101)));
    const landPath = blobs.join(' ');
    let body = `<defs><linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${G.sea[0]}"/><stop offset="1" stop-color="${G.sea[1]}"/></linearGradient>
      <clipPath id="land"><path d="${landPath}"/></clipPath>
      <radialGradient id="glow"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
      <rect width="${WM_W}" height="${WM_H}" fill="url(#sea)"/>`;
    // nền: sóng biển / biển mây / vũ trụ
    if (G.cosmos) {
      for (let i = 0; i < 9; i++) body += `<ellipse cx="${scatter(i, 41, WM_W)}" cy="${scatter(i, 43, WM_H)}" rx="${200 + scatter(i, 47, 300)}" ry="${110 + scatter(i, 53, 160)}" fill="${['#ff5ad8', '#5a8aff', '#8a5aff'][i % 3]}" opacity=".13"/>`;
      for (let i = 0; i < 420; i++) body += `<circle cx="${scatter(i, 61, WM_W).toFixed(0)}" cy="${scatter(i, 67, WM_H).toFixed(0)}" r="${(0.8 + scatter(i, 71, 2.4)).toFixed(1)}" fill="#fff" opacity="${(0.3 + scatter(i, 73, 0.7)).toFixed(2)}"/>`;
      body += `<path d="M0 ${wmY(70)} Q${wmX(30)} ${wmY(58)} ${wmX(55)} ${wmY(72)} T${WM_W} ${wmY(62)}" stroke="#c8b0ff" stroke-width="90" fill="none" opacity=".12"/>`;
    } else if (G.sky) {
      for (let i = 0; i < 70; i++) body += at(scatter(i, 31, WM_W), scatter(i, 37, WM_H), 2.5 + scatter(i, 39, 3), DECO.cloud).replace('opacity=".9"', 'opacity=".55"');
      body += `<path d="M${wmX(58)} 0 Q${wmX(74)} ${wmY(30)} ${wmX(66)} ${wmY(52)} T${wmX(80)} ${WM_H}" stroke="#9ab8ff" stroke-width="70" fill="none" opacity=".35"/>`;
      for (let i = 0; i < 80; i++) body += `<circle cx="${(wmX(58) + scatter(i, 3, wmX(22))).toFixed(0)}" cy="${scatter(i, 5, WM_H).toFixed(0)}" r="${(1 + scatter(i, 9, 3)).toFixed(1)}" fill="#fff"/>`;
    } else {
      for (let i = 0; i < 260; i++) body += at(scatter(i, 3, WM_W), scatter(i, 11, WM_H), 0.9, DECO.wave);
    }
    // bờ biển, đất liền (tiên giới: đảo bay có vách đá phía dưới)
    if (G.sky) body += `<g transform="translate(0 46)"><path d="${landPath}" fill="#7a6a8a" stroke="#5a4a6a" stroke-width="10"/></g>`;
    body += `<path d="${landPath}" fill="none" stroke="${G.coast}" stroke-width="${G.cosmos ? 40 : 60}" opacity="${G.cosmos ? 0.35 : 0.5}"/>
      <path d="${landPath}" fill="${G.shore}" stroke="${G.shore}" stroke-width="22"/><g clip-path="url(#land)"><rect width="${WM_W}" height="${WM_H}" fill="${G.land}"/>`;
    // vùng khí hậu: mỗi vùng chính một màu đất, thêm sa mạc, rừng rậm, băng tuyết...
    G.biomes.forEach(([x, y, r, b], i) => { body += `<path d="${wmBlob(wmX(x), wmY(y), wmX(r), 300 + i * 7)}" fill="${BIOME_COLOR[b]}" opacity=".92"/>`; });
    if (!G.sky && !G.cosmos) body += `<rect width="${WM_W}" height="${wmY(5)}" fill="#f4fbff"/><rect y="${wmY(96)}" width="${WM_W}" height="${wmY(4)}" fill="#f4fbff"/>`;
    // sông
    G.rivers.forEach(pts => { body += `<path d="${wmCurve(pts)}" stroke="${G.cosmos ? '#c8b0ff' : '#58b8e8'}" stroke-width="16" fill="none" stroke-linecap="round"/>`; });
    // biên giới quốc gia: đường cắt giữa hai thủ đô gần nhau
    const C = G.countries;
    for (let i = 0; i < C.length; i++) for (let j = i + 1; j < C.length; j++) {
      const [x1, y1] = [wmX(C[i][1]), wmY(C[i][2])], [x2, y2] = [wmX(C[j][1]), wmY(C[j][2])], d = Math.hypot(x2 - x1, y2 - y1);
      if (d > 430) continue;
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, nx = -(y2 - y1) / d, ny = (x2 - x1) / d, L = d * 0.42;
      body += `<path d="M${(mx - nx * L).toFixed(0)} ${(my - ny * L).toFixed(0)} Q${(mx + scatter(i, j, 60) - 30).toFixed(0)} ${(my + scatter(j, i, 60) - 30).toFixed(0)} ${(mx + nx * L).toFixed(0)} ${(my + ny * L).toFixed(0)}" stroke="${G.cosmos ? '#fff6' : '#5a2a1a88'}" stroke-width="4" stroke-dasharray="14 10" fill="none"/>`;
    }
    body += '</g>';
    // núi, núi lửa, cây cối (tránh đè lên địa danh chính)
    const items = [], free = (x, y) => R.areas.every(id => Math.abs(x - wmX(WORLD_POS[id][0])) > 130 || Math.abs(y - wmY(WORLD_POS[id][1])) > 110);
    G.ranges.forEach((pts, ri) => {
      for (let k = 0; k < pts.length - 1; k++) for (let s = 0; s < 4; s++) {
        const t = s / 4, x = wmX(pts[k][0] + (pts[k + 1][0] - pts[k][0]) * t) + scatter(s, ri + k, 40) - 20, y = wmY(pts[k][1] + (pts[k + 1][1] - pts[k][1]) * t) + scatter(k, s + ri, 30);
        if (free(x, y)) items.push([y, at(x, y, 1.1 + scatter(s, k + 9, 0.6), DECO.mountain)]);
      }
    });
    G.volcanoes.forEach(([x, y], i) => { const X = wmX(x), Y = wmY(y); if (free(X, Y)) items.push([Y, at(X, Y, 1.4, '<path d="M-40 0 L-10 -48 H10 L40 0Z" fill="#7a3a2a" stroke="#3a120c" stroke-width="3"/><ellipse cy="-48" rx="11" ry="4" fill="#ffd24a"/><path d="M-6 -46 Q-14 -20 -4 0 M6 -46 Q12 -22 4 0" stroke="#ff6a1f" stroke-width="5" fill="none"/>')]); });
    G.biomes.forEach(([x, y, r, b], bi) => {
      const sc = BIOME_SCATTER[b] || SCATTER.forest;
      for (let i = 0; i < 26; i++) {
        const X = wmX(x) + (scatter(i, bi + 5, 2) - 1) * wmX(r) * 1.1, Y = wmY(y) + (scatter(i, bi + 19, 2) - 1) * wmX(r) * 0.75;
        if (free(X, Y)) items.push([Y, at(X, Y, 0.85 + scatter(i, 13, 0.5), DECO[sc[i % 3]])]);
      }
    });
    body += `<g clip-path="url(#land)">${items.sort((p, q) => p[0] - q[0]).map(p => p[1]).join('')}</g>`;
    // thành thị nhỏ quanh mỗi quốc gia
    C.forEach(([, cx, cy], ci) => {
      for (let i = 0; i < 3; i++) {
        const x = wmX(cx) + scatter(i, ci + 77, 260) - 130, y = wmY(cy) + scatter(i, ci + 91, 170) - 40;
        if (!free(x, y)) continue;
        body += `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)})"><rect x="-7" y="-7" width="14" height="14" fill="${G.cosmos ? '#ffe9a8' : '#fff'}" stroke="#2a1a10" stroke-width="3" transform="rotate(45)"/>
          <text y="28" text-anchor="middle" font-size="20" font-weight="700" fill="${G.label}" stroke="${G.cosmos ? '#1a0a2a' : '#fff'}" stroke-width="5" paint-order="stroke" font-family="serif">${cityName(realm, cx, i, ci)}</text></g>`;
      }
    });
    // tên quốc gia, lục địa, đại dương
    C.forEach(([name, x, y]) => { body += `<text x="${wmX(x).toFixed(0)}" y="${wmY(y).toFixed(0)}" text-anchor="middle" font-size="34" font-weight="900" letter-spacing="6" fill="${G.label}" opacity=".55" font-family="serif">${name.toUpperCase()}</text>`; });
    G.continents.forEach(([name, list]) => {
      const [x, y, r] = list[0];
      body += `<text x="${wmX(x).toFixed(0)}" y="${(wmY(y) - wmX(r) * 0.62).toFixed(0)}" text-anchor="middle" font-size="44" font-style="italic" font-weight="900" fill="${G.label}" opacity=".35" letter-spacing="4" font-family="serif">${name}</text>`;
    });
    G.seas.forEach(([name, x, y]) => { body += `<text x="${wmX(x).toFixed(0)}" y="${wmY(y).toFixed(0)}" text-anchor="middle" font-size="40" font-style="italic" letter-spacing="14" fill="${G.seaLabel}" opacity=".8" font-family="serif">${name}</text>`; });
    // la bàn
    body += `<g transform="translate(${WM_W - 120} ${WM_H - 130})" opacity=".85"><circle r="70" fill="#0002" stroke="${G.label}" stroke-width="3"/><path d="M0 -64 L14 0 L0 64 L-14 0Z" fill="${G.label}"/><path d="M-64 0 L0 14 L64 0 L0 -14Z" fill="${G.label}" opacity=".6"/><text y="-74" text-anchor="middle" font-size="26" font-weight="900" fill="${G.label}" font-family="serif">B</text></g>`;
    return svgData(WM_W, WM_H, body);
  });
}

/* ----- điểm khám phá ----- */
const poiData = () => (S.poi = S.poi || {});
const POI_COOLDOWN = 3 * 3600 * 1000;
const realmOpen = realm => S.admin || isAreaOpen(REALMS[realm].areas[0]);
/** Cấp quái ở điểm khám phá: theo cấp người chơi, nằm trong khoảng cấp của giới. */
const poiLevel = realm => Math.max(realm * 100 + 1, Math.min(realm * 100 + 100, S.level));
function poiMarker(realm, p, i) {
  const [name, type, x, y] = p, T = POI_TYPES[type], key = `${realm}_${i}`, wait = (poiData()[key] || 0) + POI_COOLDOWN - Date.now();
  return `<div class="poi ${wait > 0 ? 'used' : ''} ${realmOpen(realm) ? '' : 'locked'}" style="left:${x}%;top:${y}%;--pc:${T.color}" data-act="poi" data-p="${i}">
    <i>${T.icon}</i><span>${name}</span></div>`;
}
function poiModal(realm, i) {
  const [name, type, x, y, desc] = WORLD_GEO[realm].pois[i], T = POI_TYPES[type], key = `${realm}_${i}`;
  const wait = (poiData()[key] || 0) + POI_COOLDOWN - Date.now(), open = realmOpen(realm);
  const near = REALMS[realm].areas.reduce((b, id) => (Math.hypot(WORLD_POS[id][0] - x, WORLD_POS[id][1] - y) < Math.hypot(WORLD_POS[b][0] - x, WORLD_POS[b][1] - y) ? id : b));
  const note = !open ? `Chưa tới được ${REALMS[realm].name}.` : wait > 0 ? `Vừa thám hiểm xong. Quay lại sau ${Math.ceil(wait / 60000)} phút.` : `Quái quanh đây Lv ${poiLevel(realm)}.`;
  modal(`<h3>${T.icon} ${name}</h3><p class="poitype">${T.name} · gần ${AREAS[near].name}</p><p>${desc}</p><p><small>${note}</small></p>
    <div class="row"><button data-m="no">Đóng</button>${open && wait <= 0 ? '<button class="gold" data-m="go">Thám hiểm ▸</button>' : ''}</div>`, {
    go: () => poiExplore(realm, i, near),
  });
}
function poiExplore(realm, i, areaId) {
  const [name, type] = WORLD_GEO[realm].pois[i], lv = poiLevel(realm), key = `${realm}_${i}`;
  poiData()[key] = Date.now(); save();
  const back = () => worldScreen(realm);
  // thành thị: gặp thương nhân / tin đồn, không phải đánh
  if (type === 'city' || Math.random() < 0.25) {
    const res = emptyReward();
    res.gold = killGold(lv) * randInt(8, 16);
    res.stones[rollStone(lv, 'elite')] += randInt(1, 3);
    if (Math.random() < 0.35) res.items.push(rollItem(lv, 'quest'));
    res.notes.push(type === 'city' ? `🏯 Dạo ${name}: một thương nhân bán rẻ đồ quý, nghe được nhiều chuyện lạ.` : `✨ Kỳ ngộ ở ${name}: tìm thấy kho báu bị bỏ quên.`);
    payOut(res); save(); back();
    return rewardScreen(res, [['Tiếp tục ▸']]);
  }
  const a = AREAS[areaId], pool = [...a.mobs, ...(EXTRA_MOBS[areaId] || [])], n = randInt(1, Math.min(maxFoesOf(areaId), S.team.length + 1));
  const foes = Array.from({ length: n }, (_, k) => [...pick(pool), k === 0 ? 'elite' : 'normal']);
  if (type === 'realm' || type === 'ruin') foes[0] = [...a.mini, 'leader'];
  const info = { title: `Thám hiểm ${name}`, areaId, lv, quest: null, enemies: foes.map(f => makeEnemy(f, lv)) };
  info.onResult = (win, fled, battle) => {
    if (fled) return back();
    if (!win) return resultScreen(false, info, battle.log, back);
    resultScreen(true, info, battle.log, () => {
      const r = grantRewards(info, battle.loot), extra = emptyReward();
      extra.stones[rollStone(lv, 'leader')] += randInt(2, 4);
      if (Math.random() < 0.5) extra.items.push(rollItem(lv, type === 'realm' ? 'questBoss' : 'quest'));
      if (Math.random() < 0.3) extra.chests = { [lv >= 100 ? 'gold' : lv >= 60 ? 'silver' : 'bronze']: 1 };
      extra.notes.push(`${POI_TYPES[type].icon} Sâu trong ${name} còn sót lại bảo vật.`);
      payOut(extra);
      ['gold', 'exp'].forEach(k => { r[k] += extra[k]; });
      r.stones = r.stones.map((v, k) => v + extra.stones[k]); r.items.push(...extra.items); r.notes.push(...extra.notes);
      save(); back();
      rewardScreen(r, [['Tiếp tục ▸']]);
    });
  };
  startBattle(info);
}

/* ----- màn hình thế giới ----- */
const realmPath = realm => pathSVG(REALMS[realm].areas.map(id => WORLD_POS[id]));
function realmLandmark(a) {
  const open = isAreaOpen(a.id), pct = Math.round(a.quests.filter(q => S.cleared[q.id]).length / a.quests.length * 100), [x, y] = WORLD_POS[a.id];
  return `<div class="land ${open ? '' : 'locked'} ${a.id === S.map ? 'here' : ''}" style="left:${x}%;top:${y}%" data-act="go" data-a="${a.id}">
    ${open ? `<div class="flag"><i></i><b>${pct}%</b></div>` : ''}
    <img class="model" src="${landmarkArt(a.id)}" alt="">${open ? '' : ico('lock', 'lockico')}
    ${a.id === S.map ? `<img class="me" src="${heroArt(S.team[0])}" alt="">` : ''}
    <span class="name">${a.name}</span><span class="tag">Lv ${a.quests[0].lv}–${a.quests[9].lv}</span></div>`;
}
const realmNodes = realm => REALMS[realm].areas.map(id => realmLandmark(AREAS[id])).join('') + WORLD_GEO[realm].pois.map((p, i) => poiMarker(realm, p, i)).join('');
const realmAtlas = (realm, inner) => `<div class="mapview wide"><div class="atlas realm r${realm}" style="background-image:url('${realmTerrain(realm)}')">${inner}</div></div>`;
function focusWide(pos, smooth) {
  const view = document.querySelector('.mapview.wide');
  if (!view) return;
  const el = view.firstElementChild;
  view.scrollTo({ left: el.offsetWidth * pos[0] / 100 - view.clientWidth / 2, top: el.offsetHeight * pos[1] / 100 - view.clientHeight / 2, behavior: smooth ? 'smooth' : 'auto' });
}
/** Kéo để di chuyển bản đồ theo cả hai chiều. */
function dragToPanWide(view) {
  let start = null, moved = false;
  view.onpointerdown = e => { if (e.pointerType !== 'mouse') return; start = { x: e.clientX, y: e.clientY, left: view.scrollLeft, top: view.scrollTop }; moved = false; };
  view.onpointermove = e => {
    if (!start || !e.buttons) return;
    if (Math.abs(e.clientY - start.y) + Math.abs(e.clientX - start.x) > 6) moved = true;
    if (moved) { view.scrollTop = start.top - (e.clientY - start.y); view.scrollLeft = start.left - (e.clientX - start.x); }
  };
  view.onpointerup = () => { start = null; };
  view.addEventListener('click', e => { if (moved) { e.stopPropagation(); moved = false; } }, true);
}

/** Đi bộ trên bản đồ một giới (có thể gặp quái giữa đường). */
function walkRealm(realm, a, onArrive, resumeFrom = null) {
  const from = resumeFrom || WORLD_POS[S.map], to = WORLD_POS[a.id];
  const ambush = !resumeFrom && Math.random() < BALANCE.encounterRate, stop = ambush ? 0.55 : 1;
  const end = [from[0] + (to[0] - from[0]) * stop, from[1] + (to[1] - from[1]) * stop];
  const cancel = () => { clearTimeout(UI.t1); clearTimeout(UI.t2); villageScreen(); };
  screen(`${topbar(`🚶 Đang đến ${a.village}...`)}${realmAtlas(realm, `${realmPath(realm)}${realmNodes(realm)}<div id="walker" style="left:${from[0]}%;top:${from[1]}%"><img src="${heroArt(S.team[0])}" alt=""></div>`)}`, { home: cancel });
  focusWide(from);
  setTimeout(() => focusWide(end, true), 80);
  const walker = document.getElementById('walker');
  UI.t1 = setTimeout(() => { walker.style.left = `${end[0]}%`; walker.style.top = `${end[1]}%`; }, 60);
  UI.t2 = setTimeout(() => {
    if (!walker.isConnected) return;
    if (!ambush) return onArrive();
    const info = wildBattle(a.id), goOn = () => walkRealm(realm, a, onArrive, end);
    const m = modal(`<h3>⚠ ${info.title}</h3><div class="foes">${info.enemies.map(e => `<div class="mini el-${e.el}"><div class="portrait big"><img src="${unitArt(e)}" alt=""></div><b>${e.name}</b><small>Lv ${e.level} ${RANK[e.rank].label}</small></div>`).join('')}</div>
      <div class="row"><button data-m="run">🏃 Rút lui, đi tiếp</button><button class="gold" data-m="fight">Chiến đấu ⚔</button></div>`,
    { run: goOn, fight: () => startBattle(info, goOn, goOn) });
    m.classList.add('alert');
  }, 1700);
}

function worldScreen(realm) {
  if (typeof realm !== 'number') realm = realmOf(S.map);   // gọi từ nút bấm: mở giới đang đứng
  const R = REALMS[realm];
  const total = AREAS.reduce((n, a) => n + a.quests.filter(q => S.cleared[q.id]).length, 0);
  const dock = [['shop', 'shop', 'Cửa hàng'], ['heroes', 'hero', 'Tướng'], ['quests', 'quest', 'Nhiệm vụ'], ['bag', 'bag', 'Trang bị'], ['vault', 'chest', 'Kho đồ'], ['home', 'home', 'Về làng']];
  const tabs = REALMS.map((r, i) => `<button class="${i === realm ? 'on' : ''} ${realmOpen(i) ? '' : 'dim'}" data-act="realm" data-r="${i}" style="--rc:${r.color}">${realmOpen(i) ? '' : '🔒 '}${r.name}</button>`).join('');
  screen(`<div class="worldscreen">${topbar(`Thế giới <small>· ${total}/${AREAS.length * 10} nhiệm vụ</small>`)}
    <div class="realmtabs">${tabs}</div><p class="realmsub">${R.sub}</p>
    ${realmAtlas(realm, realmPath(realm) + realmNodes(realm))}
    <nav class="dock">${dock.map(([act, icon, label]) => `<button data-act="${act}">${ico(icon, 'lg')}<span>${label}</span></button>`).join('')}</nav></div>`, {
    ...NAV, shop: shopScreen, heroes: heroScreen, bag: bagScreen, vault: () => vaultScreen(), quests: () => questScreen(S.map),
    realm: d => worldScreen(+d.r),
    poi: d => poiModal(realm, +d.p),
    go: d => {
      const a = AREAS[+d.a];
      if (!isAreaOpen(a.id)) return toast(`Hãy hạ boss ${AREAS[prevArea(a.id)].name} trước!`);
      if (a.id === S.map) return villageScreen();
      const arrive = () => { S.map = a.id; save(); villageScreen(); toast(`Đã đến ${a.village}`); };
      const cross = realmOf(S.map) !== realm;
      modal(`<h3>${a.name}</h3><img class="preview" src="${sceneArt(a.id)}" alt=""><p>${a.desc}</p>${cross ? `<p><small>🌀 Đi qua truyền tống trận tới ${R.name}.</small></p>` : ''}
        <div class="row"><button data-m="no">Ở lại</button><button class="gold" data-m="go">${cross ? 'Truyền tống ▸' : 'Lên đường ▸'}</button></div>`, {
        go: () => (cross ? portalTo(a, arrive) : walkRealm(realm, a, arrive)),
      });
    },
  });
  const view = document.querySelector('.mapview.wide');
  dragToPanWide(view);
  focusWide(realmOf(S.map) === realm ? WORLD_POS[S.map] : WORLD_POS[R.areas[0]]);
}
/** Truyền tống giữa các giới: một vòng sáng rồi tới nơi. */
function portalTo(a, arrive) {
  const el = document.createElement('div');
  el.className = 'portalfx';
  el.innerHTML = `<div class="ring"></div><b>Truyền tống tới ${REALMS[realmOf(a.id)].name}</b>`;
  document.body.appendChild(el);
  setTimeout(() => { el.remove(); arrive(); }, 1300);
}
