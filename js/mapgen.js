'use strict';
/* ===== SINH ĐỊA HÌNH BA GIỚI =====
   Mỗi giới là một bản đồ liền mạch, toạ độ chuẩn hoá u,v trong [0,1].
   Phàm Giới: hình Trái Đất thật (phép chiếu Mercator), chu vi 40.075 km.
   Tiên Giới rộng gấp 8 lần (320.600 km), Thần Giới gấp 8 lần Tiên Giới (2.564.800 km).
   Địa hình Tiên/Thần sinh bằng nhiễu fractal nên phóng to tới đâu cũng có chi tiết mới. */

/* ---------- nhiễu ---------- */
const hashI = (a, b, s) => {
  let h = Math.imul(a | 0, 0x27d4eb2d) ^ Math.imul(b | 0, 0x165667b1) ^ Math.imul(s | 0, 0x9e3779b1);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
function vnoise(x, y, s) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const a = hashI(ix, iy, s), b = hashI(ix + 1, iy, s), c = hashI(ix, iy + 1, s), d = hashI(ix + 1, iy + 1, s);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}
/** fbm không chuẩn hoá: thêm quãng tám chỉ thêm chi tiết nhỏ, hình lớn giữ nguyên ở mọi mức phóng. */
function fbm(x, y, oct, s) {
  let sum = 0, amp = 0.5, f = 1;
  for (let i = 0; i < oct; i++) { sum += amp * (vnoise(x * f, y * f, s + i * 17) * 2 - 1); amp *= 0.5; f *= 2.03; }
  return sum;
}
const clamp01 = x => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const hexRGB = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

/* ---------- các giới ---------- */
const REALM_SPEC = [
  { key: 'pham', name: 'Phàm Giới', km: 40075, zMin: 1.4, zMax: 13.5, off: 0, merc: true, sea: [[34, 92, 160], [104, 182, 224]], shore: [236, 220, 168], night: true },
  { key: 'tien', name: 'Tiên Giới', km: 320600, zMin: 1.4, zMax: 16.5, off: 3, seed: 11, sea: [[150, 186, 232], [232, 242, 255]], shore: [255, 255, 255] },
  { key: 'than', name: 'Thần Giới', km: 2564800, zMin: 1.4, zMax: 19.5, off: 6, seed: 23, sea: [[14, 8, 36], [76, 44, 128]], shore: [246, 226, 150] },
];
/* Phép chiếu Phàm Giới */
const mercU = lon => (lon + 180) / 360;
const mercV = lat => { const s = Math.sin(Math.max(-85, Math.min(85, lat)) * Math.PI / 180); return 0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI); };
const lonOf = u => u * 360 - 180;
const latOf = v => Math.atan(Math.sinh(Math.PI * (1 - 2 * v))) * 180 / Math.PI;
const LL = ([lon, lat]) => [mercU(lon), mercV(lat)];
/* toạ độ % của bản đồ cũ (2400x1500) → toạ độ chuẩn hoá */
const RP = (x, y) => [x / 100, 0.5 + (y / 100 - 0.5) * 0.625];
/** Khoảng cách (km) giữa hai điểm của một giới. */
function geoKm(R, a, b) {
  if (R === 0) {
    const la1 = latOf(a[1]) * Math.PI / 180, la2 = latOf(b[1]) * Math.PI / 180, dl = (lonOf(b[0]) - lonOf(a[0])) * Math.PI / 180;
    const h = Math.sin((la2 - la1) / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin(dl / 2) ** 2;
    return 12742 * Math.asin(Math.min(1, Math.sqrt(h)));
  }
  return Math.hypot(a[0] - b[0], a[1] - b[1]) * REALM_SPEC[R].km;
}
/** Số km trên một đơn vị chuẩn hoá tại vị trí v (Mercator co giãn theo vĩ độ). */
const kmPerUnit = (R, v) => REALM_SPEC[R].km * (R === 0 ? Math.cos(latOf(v) * Math.PI / 180) : 1);

/* ===== DỮ LIỆU TIÊN GIỚI & THẦN GIỚI (toạ độ % kiểu bản đồ cũ) ===== */
const PROC_GEO = [null, {
  continents: [
    ['Trung Thiên Vực', [[44, 38, 12], [52, 30, 10], [36, 30, 9], [40, 50, 9], [54, 46, 8], [30, 42, 7], [48, 20, 8]]],
    ['Bắc Thiên Vực', [[24, 22, 9], [32, 14, 8], [16, 30, 7], [40, 12, 6], [60, 8, 5]]],
    ['Đông Thiên Vực', [[74, 18, 8], [80, 28, 6], [66, 22, 5], [86, 40, 5], [94, 42, 3]]],
    ['Nam Thiên Vực', [[56, 58, 8], [48, 66, 8], [36, 62, 6], [62, 66, 5], [28, 78, 8], [34, 74, 6], [20, 84, 5]]],
    ['Tây Thiên Vực', [[15, 56, 8], [12, 64, 6], [20, 48, 5], [8, 50, 4]]],
    ['Ma Vực Biên Cương', [[58, 82, 7], [66, 84, 6], [86, 86, 7], [78, 88, 5], [92, 92, 4]]],
    ['Bồng Lai Tam Đảo', [[86, 58, 3], [90, 66, 2.5], [80, 72, 2.4], [83, 64, 1.6]]],
  ],
  oceans: [[72, 46, 6], [83, 64, 5], [6, 40, 6]],
  biomes: [[24, 22, 9, 'snow'], [32, 14, 6, 'snow'], [15, 56, 8, 'volcano'], [28, 80, 8, 'sand'], [57, 55, 8, 'forest'], [74, 18, 7, 'storm'], [40, 43, 7, 'castle'], [52, 26, 8, 'heaven'], [56, 79, 7, 'demon'], [86, 87, 7, 'demon'], [44, 58, 5, 'bamboo'], [36, 32, 6, 'jade'], [48, 66, 6, 'jade']],
  ranges: [[[[20, 18], [26, 26], [32, 20], [38, 14]], 1, 4], [[[12, 50], [16, 60], [20, 52]], 0.8, 3], [[[70, 14], [76, 22], [80, 30]], 0.8, 3], [[[30, 38], [34, 46], [32, 54]], 0.6, 2.5], [[[50, 40], [56, 44], [60, 50]], 0.5, 2.5], [[[44, 70], [50, 74]], 0.5, 2]],
  rivers: [['Thiên Hà', 4, [[46, 30], [44, 40], [48, 52], [56, 60], [64, 62], [72, 52]]], ['Nhược Thủy', 2.5, [[24, 30], [28, 40], [34, 50], [38, 60]]], ['Lưu Sa Hà', 2.5, [[18, 70], [24, 78], [30, 86]]], ['Vong Xuyên', 2, [[62, 76], [70, 82], [80, 86]]], ['Ngân Tuyền', 1.5, [[50, 20], [56, 26], [62, 22]]]],
  countries: [['Thiên Đình', 44, 38, '#ffd86a'], ['Dao Trì Tiên Quốc', 52, 18, '#ff9fd0'], ['Côn Lôn Phái', 24, 26, '#cfe6ff'], ['Thục Sơn Kiếm Phái', 34, 14, '#a8d8ff'], ['Bồng Lai Tiên Môn', 86, 60, '#7fe0d0'], ['Tinh Tú Hải', 76, 24, '#b0a8ff'], ['Vạn Yêu Quốc', 58, 58, '#a8e07a'], ['Thanh Khâu Quốc', 47, 68, '#ffb07a'], ['Đan Đỉnh Tông', 14, 60, '#ff8a6a'], ['Kim Sa Phật Quốc', 28, 78, '#f0d070'], ['Tru Tiên Chiến Địa', 60, 82, '#c08080'], ['Ma Vực', 86, 86, '#9a6aa0'], ['Vân Mộng Liên Minh', 38, 52, '#9fe0a8'], ['Lưu Ly Tiên Quốc', 18, 46, '#ffc0a0']],
  seas: [['ĐÔNG VÂN HẢI', 92, 36, 0], ['TÂY VÂN HẢI', 4, 40, 0], ['NAM VÂN HẢI', 40, 96, 0], ['BẮC VÂN HẢI', 50, 2, 0], ['THIÊN HÀ VÂN TRẠCH', 70, 46, 1], ['BỒNG LAI HẢI', 84, 66, 1], ['VÔ CỰC VÂN DƯƠNG', 50, -10, 0], ['VÔ CỰC VÂN DƯƠNG', 50, 110, 0]],
  cities: [['Lăng Tiêu Thành', 42, 38], ['Vân Hải Trấn', 50, 24], ['Côn Lôn Hư', 22, 26], ['Thục Sơn Thành', 32, 18], ['Bồng Lai Cảng', 86, 57], ['Tinh Tú Thành', 77, 28], ['Vạn Yêu Thành', 59, 60], ['Thanh Khâu Trấn', 47, 69], ['Đan Đỉnh Thành', 14, 61], ['Kim Sa Thành', 29, 77], ['Tru Tiên Doanh', 59, 80], ['Hắc Ma Thành', 87, 84], ['Thiên Hà Độ', 66, 41], ['Dao Trì Thành', 53, 16], ['Lưu Ly Trấn', 18, 47], ['Vân Mộng Thành', 55, 52], ['Bắc Minh Trấn', 60, 8], ['Phù Tang Thành', 93, 42], ['Ngọc Kinh', 46, 31], ['Thiên Trì Trấn', 72, 14], ['Nam Thiên Quan', 40, 46], ['Huyền Đô Thành', 36, 34]],
  ranges_names: [['CÔN LÔN TIÊN SƠN', 26, 20], ['HỎA DIỆM TIÊN SƠN', 15, 56], ['THIÊN LÔI SƠN MẠCH', 76, 22]],
  pois: [
    ['Vườn Bàn Đào', 'realm', 58, 28, 'Đào chín ngàn năm mới chín, có lực sĩ thiên binh canh giữ.'], ['Tàng Kinh Các Thục Sơn', 'ruin', 34, 18, 'Kho kiếm phổ vạn năm, có kiếm linh tự bảo vệ.'],
    ['Tiên Thành Ngọc Kinh', 'city', 46, 32, 'Thành của tiên nhân, mua bán bằng linh thạch thượng phẩm.'], ['Động Thanh Khâu', 'cave', 48, 66, 'Động của hồ tộc chín đuôi, ảo thuật giăng khắp lối.'],
    ['Lò Bát Quái Bỏ Hoang', 'volcano', 15, 58, 'Lò luyện đan cũ của Thái Thượng Lão Quân, lửa tam muội vẫn chưa tắt.'], ['Băng Cung Quảng Hàn', 'ice', 24, 20, 'Cung trăng lạnh lẽo, chỉ có cây quế và thỏ ngọc.'],
    ['Tiên Cảng Bồng Lai', 'city', 86, 60, 'Bến thuyền của các tiên đảo, buôn bán ngọc trai và tin tức.'], ['Di Tích Phong Thần', 'ruin', 40, 46, 'Bảng Phong Thần từng treo ở đây, đất còn in dấu chư thần.'],
    ['Bí Cảnh Thiên Hà', 'realm', 70, 46, 'Dòng sông sao chảy ngược, ai lạc vào sẽ thấy kiếp trước.'], ['Hang Kim Sa', 'cave', 28, 82, 'Hang dưới lòng sông cát vàng, cát chảy như nước.'],
    ['Thục Sơn Kiếm Phong', 'peak', 32, 15, 'Vạn kiếm cắm trên vách đá, kiếm khí ngút trời.'], ['Linh Mạch Côn Lôn', 'vein', 22, 28, 'Linh khí trào lên như suối, ngồi thiền một khắc bằng tu mười năm.'],
    ['Linh Mạch Bồng Lai', 'vein', 88, 62, 'Mạch linh khí dưới đáy biển mây, sáng xanh như ngọc.'], ['Linh Mạch Thiên Hà', 'vein', 64, 47, 'Nơi sao rơi xuống thành mạch, linh khí lấp lánh.'],
    ['Linh Mạch Vân Mộng', 'vein', 57, 56, 'Mạch linh khí ẩn dưới đầm sương, yêu tộc tranh nhau.'], ['Dao Trì Tiên Hồ', 'lake', 52, 20, 'Hồ ngọc của Tây Vương Mẫu, nước tắm một lần trẻ lại trăm tuổi.'],
    ['Hồ Nguyệt Quang', 'lake', 40, 54, 'Đêm rằm mặt hồ hiện ra cánh cửa bạc.'], ['Đỉnh Bất Chu', 'peak', 20, 40, 'Cột chống trời đã gãy, đỉnh núi xuyên qua tầng mây.'],
    ['Nữ Oa Thạch Đài', 'ruin', 30, 46, 'Nơi Nữ Oa luyện đá vá trời, đá ngũ sắc còn vương vãi.'], ['Vạn Yêu Sào', 'cave', 62, 62, 'Hang ổ của vạn yêu, tiếng gầm vang suốt ngày đêm.'],
    ['Lôi Âm Tự', 'temple', 26, 72, 'Chùa vàng giữa sa mạc, chuông ngân là sấm rền.'], ['Hỏa Diệm Tiên Sơn', 'volcano', 12, 62, 'Núi lửa tám trăm dặm, quạt Ba Tiêu mới dập nổi.'],
    ['Thiên Môn Bắc', 'gate', 50, 9, 'Cổng Bắc Thiên Môn, thông tới các tầng trời phía bắc.'], ['Tru Tiên Kiếm Mộ', 'ruin', 62, 85, 'Nghìn thanh kiếm gãy cắm trên đồi xương.'],
    ['Huyết Hải Ma Uyên', 'realm', 90, 90, 'Biển máu đỏ dưới vực, ma khí bốc thành mây.'], ['Rừng Tử Trúc', 'realm', 44, 59, 'Rừng trúc tím, gió thổi thành tiếng kinh.'],
    ['Phù Tang Thần Thụ', 'peak', 94, 40, 'Cây Phù Tang nơi mười mặt trời từng nghỉ chân.'], ['Hang Thủy Liêm Tiên', 'cave', 74, 70, 'Sau thác nước là động tiên của một vị đại thánh cũ.'],
    ['Đảo Doanh Châu', 'city', 90, 67, 'Tiên đảo thứ hai, cây ngọc trổ hoa pha lê.'], ['Đảo Phương Trượng', 'city', 80, 73, 'Tiên đảo thứ ba, nơi các tiên ông đánh cờ.'],
    ['Tinh Tú Phái', 'temple', 77, 24, 'Môn phái xem sao đoán mệnh, đệ tử đều mang kính đồng.'], ['Bắc Minh Hải Nhãn', 'lake', 60, 5, 'Biển Bắc Minh có cá Côn hóa chim Bằng.'],
    ['Hoang Mạc Lưu Sa', 'desert', 24, 86, 'Biển cát vàng, cát lún nuốt cả tiên nhân.'], ['Ngũ Chỉ Sơn', 'peak', 36, 63, 'Năm ngọn núi như năm ngón tay, từng đè một con khỉ đá.'],
    ['Thiên Lao Cổ', 'ruin', 41, 41, 'Ngục cũ của Thiên Đình, xích sắt vẫn còn rên rỉ.'], ['Quảng Trường Luận Đạo', 'temple', 30, 34, 'Nơi các tông môn luận đạo mỗi trăm năm.'],
  ],
}, {
  continents: [
    ['Trung Thần Châu', [[50, 48, 12], [58, 40, 9], [44, 56, 9], [62, 32, 8], [40, 44, 7]]],
    ['Thái Cổ Đại Lục', [[20, 62, 10], [26, 52, 8], [14, 72, 7], [28, 70, 6], [10, 56, 5]]],
    ['Bắc Cực Thần Vực', [[50, 12, 9], [40, 8, 7], [60, 8, 6], [30, 24, 8], [24, 30, 6], [14, 16, 7], [18, 10, 5]]],
    ['Lôi Kiếp Thần Đảo', [[82, 20, 7], [88, 26, 5], [76, 14, 4]]],
    ['Hỗn Độn Đảo', [[84, 54, 5], [80, 60, 4], [88, 62, 3]]],
    ['Nam Thần Châu', [[70, 78, 8], [62, 70, 6], [50, 86, 7], [42, 90, 5], [78, 84, 5]]],
  ],
  oceans: [[86, 70, 5], [36, 74, 6]],
  biomes: [[51, 12, 9, 'snow'], [40, 8, 6, 'snow'], [81, 22, 7, 'storm'], [71, 76, 8, 'volcano'], [50, 88, 7, 'heaven'], [49, 55, 8, 'castle'], [30, 32, 8, 'forest'], [21, 62, 9, 'sand'], [15, 17, 7, 'demon'], [62, 34, 7, 'heaven'], [40, 44, 6, 'aether'], [60, 50, 5, 'aether']],
  ranges: [[[[34, 28], [28, 38], [22, 50]], 1, 3], [[[44, 46], [50, 42], [56, 46]], 0.9, 2.5], [[[64, 70], [70, 80]], 0.8, 3], [[[44, 10], [52, 6], [60, 10]], 0.9, 3], [[[14, 60], [18, 70]], 0.6, 2.5]],
  rivers: [['Thần Hà', 4, [[30, 30], [36, 40], [44, 50], [52, 58], [58, 70]]], ['Hoàng Tuyền', 2.5, [[12, 10], [16, 18], [20, 24]]], ['Thời Gian Hà', 2.5, [[26, 56], [32, 62], [38, 66]]], ['Kim Ô Hà', 2, [[64, 72], [70, 72], [76, 78]]]],
  countries: [['Thần Quốc Olympus', 52, 48, '#ffe08a'], ['Thiên Thần Quốc', 62, 30, '#fff4c0'], ['Thái Cổ Bộ Lạc', 18, 66, '#e0a870'], ['Kiến Mộc Liên Minh', 30, 26, '#90e08a'], ['Minh Giới', 14, 12, '#a888c0'], ['Băng Thần Quốc', 50, 8, '#cfeaff'], ['Lôi Thần Quốc', 84, 18, '#c8a8ff'], ['Hải Thần Quốc', 84, 58, '#80d0ff'], ['Hỏa Thần Quốc', 72, 80, '#ff9060'], ['Thần Vực Biên Quan', 46, 90, '#f0f0d0'], ['Asgard Thần Quốc', 60, 42, '#a8c8ff'], ['Thời Gian Thần Quốc', 36, 60, '#d8c0ff']],
  seas: [['HỖN ĐỘN HẢI', 90, 70, 0], ['TINH HÀ VÔ TẬN', 36, 76, 0], ['HƯ KHÔNG', 6, 88, 0], ['THÁI SƠ TINH VÂN', 92, 6, 0], ['VẠN CỔ TINH KHÔNG', 50, -10, 0], ['VẠN CỔ TINH KHÔNG', 50, 110, 0]],
  cities: [['Thiên Thần Thành', 62, 29], ['Thái Cổ Bộ', 18, 64], ['Kiến Mộc Thành', 31, 28], ['Minh Đô', 14, 13], ['Băng Thần Đô', 50, 11], ['Lôi Thần Thành', 84, 21], ['Hải Thần Đô', 84, 56], ['Hỏa Thần Đô', 72, 81], ['Biên Quan Thành', 46, 88], ['Vạn Linh Thành', 49, 54], ['Khởi Nguyên Doanh', 62, 35], ['Valhalla', 60, 40], ['Thành Thời Gian', 38, 60], ['Tinh Hà Cảng', 40, 70], ['Hỗn Độn Cảng', 88, 63], ['Titan Thành', 24, 48], ['Hoàng Tuyền Trấn', 10, 20], ['Olympia', 53, 47], ['Thần Mộ Trấn', 25, 54]],
  ranges_names: [['THẦN SƠN BÀN CỔ', 28, 38], ['VẠN TRƯỢNG BĂNG PHONG', 52, 7], ['THÁI DƯƠNG SƠN', 67, 75]],
  pois: [
    ['Thần Mộ Bàn Cổ', 'ruin', 26, 52, 'Nơi Bàn Cổ ngã xuống, xương hóa núi, máu hóa sông.'], ['Thần Thành Asgard', 'city', 58, 44, 'Thành của chư thần phương Bắc, cầu vồng làm cổng.'],
    ['Bí Cảnh Thời Gian', 'realm', 40, 60, 'Trong bí cảnh, một ngày bằng một năm bên ngoài.'], ['Hang Thao Thiết', 'cave', 14, 70, 'Hang của hung thú tham ăn nhất, nuốt cả ánh sáng.'],
    ['Thái Dương Thần Hỏa', 'volcano', 72, 74, 'Ngọn lửa đầu tiên của trời đất, chưa từng tắt.'], ['Vĩnh Đông Thần Băng', 'ice', 50, 10, 'Băng vĩnh cửu, bên trong đóng băng cả thời gian.'],
    ['Tinh Môn Hư Không', 'realm', 92, 8, 'Cánh cửa dẫn ra ngoài trời đất.'], ['Thần Thành Thiên Cung', 'city', 62, 30, 'Thiên cung của thiên thần, cột bằng ánh sáng.'],
    ['Di Tích Titan', 'ruin', 24, 46, 'Xương khổng lồ của tộc Titan nằm thành dãy núi.'], ['Hang Hỗn Độn Thai', 'cave', 84, 56, 'Thai nghén của hỗn độn, đập như trái tim.'],
    ['Olympus Thần Sơn', 'peak', 52, 45, 'Ngọn thần sơn cao nhất, chư thần họp trên đỉnh.'], ['Cầu Bifrost', 'gate', 57, 41, 'Cây cầu cầu vồng nối các thần quốc.'],
    ['Rễ Thế Giới Thụ', 'cave', 28, 31, 'Rễ cây Kiến Mộc đâm xuyên chín tầng đất.'], ['Minh Giới Hoàng Tuyền', 'lake', 13, 9, 'Dòng suối vàng nơi linh hồn đi qua.'],
    ['Cầu Nại Hà', 'gate', 16, 15, 'Cây cầu của Mạnh Bà, uống canh rồi quên hết.'], ['Luân Hồi Bàn', 'realm', 10, 17, 'Bánh xe sáu cõi quay mãi không ngừng.'],
    ['Bất Chu Thần Trụ', 'peak', 44, 51, 'Cột trời thật sự của Thần Giới.'], ['Linh Mạch Hỗn Độn', 'vein', 86, 66, 'Linh khí hỗn độn đặc như mật.'],
    ['Linh Mạch Thái Cổ', 'vein', 20, 58, 'Mạch máu của đại địa thái cổ.'], ['Linh Mạch Kiến Mộc', 'vein', 32, 25, 'Nhựa thần mộc rỉ ra thành suối linh khí.'],
    ['Linh Mạch Tinh Hà', 'vein', 42, 72, 'Sao trời rơi xuống, tan thành linh khí.'], ['Thần Lò Hephaestus', 'volcano', 75, 82, 'Lò rèn của thần thợ rèn, búa vẫn còn ấm.'],
    ['Lôi Thần Chùy Trủng', 'ruin', 86, 16, 'Nơi chôn những cây búa sét của các đời lôi thần.'], ['Atlantis Chìm', 'ruin', 88, 60, 'Thành phố chìm dưới biển hỗn độn.'],
    ['Đấu Trường Chư Thần', 'temple', 47, 58, 'Nơi thần tử tỉ thí giành thần vị.'], ['Vườn Hesperides', 'realm', 64, 64, 'Cây táo vàng có rồng trăm đầu canh giữ.'],
    ['Hang Cự Long Fafnir', 'cave', 66, 26, 'Cự long nằm trên núi vàng, hơi thở là độc.'], ['Kim Tự Tháp Thần Ra', 'ruin', 24, 64, 'Kim tự tháp của thần mặt trời giữa hoang nguyên.'],
    ['Thần Điện Anubis', 'temple', 19, 70, 'Thần đầu chó cân tim người chết.'], ['Biển Cát Thời Gian', 'desert', 26, 70, 'Mỗi hạt cát là một khoảnh khắc đã qua.'],
    ['Cổng Khởi Nguyên', 'gate', 62, 36, 'Cánh cổng về thuở khai thiên lập địa.'], ['Mộ Chư Thần', 'ruin', 17, 20, 'Nghĩa địa của các vị thần đã vẫn lạc.'],
    ['Hư Không Chi Nhãn', 'realm', 6, 86, 'Con mắt nhìn ra hư không, nhìn lâu sẽ bị hút vào.'], ['Đài Quan Tinh Thái Sơ', 'temple', 90, 10, 'Đài ngắm những vì sao chưa ra đời.'],
  ],
}];

/* ===== HÌNH HỌC PHÀM GIỚI ===== */
/** Làm mịn và tạo đường bờ biển răng cưa tự nhiên (chia đôi đoạn, đẩy lệch điểm giữa). */
function roughen(pts, depth, amt) {
  let out = pts;
  for (let d = 0; d < depth; d++) {
    const next = [];
    for (let i = 0; i < out.length; i++) {
      const a = out[i], b = out[(i + 1) % out.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      next.push(a);
      if (len < 1e-7) continue;
      const r = hashI(Math.round(a[0] * 1e6), Math.round(b[1] * 1e6), d * 31 + 7) * 2 - 1;
      next.push([(a[0] + b[0]) / 2 - (b[1] - a[1]) * r * amt, (a[1] + b[1]) / 2 + (b[0] - a[0]) * r * amt]);
    }
    out = next;
  }
  return out;
}
const polyBox = p => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, y] of p) { if (x < a) a = x; if (y < b) b = y; if (x > c) c = x; if (y > d) d = y; } return [a, b, c, d]; };
function mkPoly(pts) { const xs = new Float64Array(pts.length), ys = new Float64Array(pts.length); pts.forEach(([x, y], i) => { xs[i] = x; ys[i] = y; }); return { pts, xs, ys, box: polyBox(pts) }; }
function inPoly(P, x, y) {
  const b = P.box;
  if (x < b[0] || x > b[2] || y < b[1] || y > b[3]) return false;
  const xs = P.xs, ys = P.ys, n = xs.length;
  let c = false;
  for (let i = 0, j = n - 1; i < n; j = i++) if ((ys[i] > y) !== (ys[j] > y) && x < (xs[j] - xs[i]) * (y - ys[i]) / (ys[j] - ys[i]) + xs[i]) c = !c;
  return c;
}
const PHAM = (() => {
  const land = GEO_LAND.map(p => { const uv = p.map(LL); return { lo: mkPoly(uv), hi: mkPoly(roughen(uv, 3, 0.16)) }; });
  const water = GEO_WATER.map(p => { const uv = p.map(LL); return { lo: mkPoly(uv), hi: mkPoly(roughen(uv, 3, 0.14)) }; });
  const lakes = GEO_LAKES.map(([name, lon, lat, rl, rt]) => { const [u, v] = LL([lon, lat]); return { name, u, v, ru: rl / 360, rv: Math.abs(mercV(lat + rt) - v) }; });
  // Đại Việt: bờ biển từ Móng Cái tới Hà Tiên + đường biên giới đất liền
  const coast = GEO_LAND[0], end = coast.findIndex(([x, y]) => x === 104.45 && y === 10.4);
  const borderR = roughen(DV_BORDER.map(LL), 2, 0.1), borderOpen = borderR.slice(0, (DV_BORDER.length - 1) * 4 + 1);
  const dvHi = mkPoly([...land[0].hi.pts.slice(0, end * 8 + 1), ...borderOpen.slice(1, -1).reverse()]);
  const pq = land.find(L => inPoly(L.lo, mercU(103.96), mercV(10.23)) && L.lo.box[2] - L.lo.box[0] < 0.01);
  const provinces = [];
  DV_REGIONS.forEach(([region, list], ri) => list.forEach(([name, lat, lon]) => provinces.push({ name, region, ri, u: mercU(lon), v: mercV(lat) })));
  const countries = [];
  GEO_COUNTRIES.forEach(([name, color, seeds], ci) => seeds.forEach(([lon, lat]) => countries.push({ name, ci, color, u: mercU(lon), v: mercV(lat) })));
  return { land, water, lakes, dv: dvHi, pq, provinces, countries, border: borderOpen };
})();
/** Ô Voronoi (lồi) cho mỗi điểm hạt; mỗi cạnh ghi lại hạt láng giềng tạo ra nó. */
function voronoi(seeds, rect) {
  return seeds.map((s, i) => {
    let poly = [[rect[0], rect[1], -1], [rect[2], rect[1], -1], [rect[2], rect[3], -1], [rect[0], rect[3], -1]];
    for (let j = 0; j < seeds.length && poly.length; j++) {
      if (j === i) continue;
      const t = seeds[j], nx = t.u - s.u, ny = t.v - s.v, mx = (s.u + t.u) / 2, my = (s.v + t.v) / 2;
      const side = p => (p[0] - mx) * nx + (p[1] - my) * ny;   // <= 0 là phía của s
      const out = [];
      for (let k = 0; k < poly.length; k++) {
        const A = poly[k], B = poly[(k + 1) % poly.length], sa = side(A), sb = side(B);
        const cut = () => { const f = sa / (sa - sb); return [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f]; };
        if (sa <= 0 && sb <= 0) out.push(A);
        else if (sa <= 0) { out.push(A); out.push([...cut(), j]); }
        else if (sb <= 0) out.push([...cut(), A[2]]);
      }
      poly = out;
    }
    return poly;
  });
}
PHAM.provCells = voronoi(PHAM.provinces, [PHAM.dv.box[0] - 0.01, PHAM.dv.box[1] - 0.01, PHAM.dv.box[2] + 0.01, PHAM.dv.box[3] + 0.01]);
PHAM.countryCells = voronoi(PHAM.countries, [0, 0, 1, 1]);
function isLandPham(u, v) {
  let on = false;
  for (const L of PHAM.land) if (inPoly(L.hi, u, v)) { on = true; break; }
  if (!on) return false;
  for (const W of PHAM.water) if (inPoly(W.hi, u, v)) return false;
  for (const k of PHAM.lakes) { const dx = (u - k.u) / k.ru, dy = (v - k.v) / k.rv; if (dx * dx + dy * dy < 1) return false; }
  return true;
}
const nearestOf = (list, u, v) => { let b = null, bd = 1e9; for (const p of list) { const d = (p.u - u) ** 2 + (p.v - v) ** 2; if (d < bd) { bd = d; b = p; } } return b; };
const inDaiViet = (u, v) => inPoly(PHAM.dv, u, v) || (PHAM.pq && inPoly(PHAM.pq.hi, u, v));

/* ===== VỊ TRÍ CÁC VÙNG TRONG GAME ===== */
const AREA_KM = [0, 230, 950];   // bán kính một vùng ở Tiên / Thần Giới (km)
const AREA_LOC = {};
(() => {
  const old = { 8: [52, 25], 12: [83, 64], 13: [25, 23], 14: [57, 55], 15: [15, 56], 16: [74, 17], 17: [28, 80], 18: [39, 43], 19: [56, 79], 9: [86, 87],
    20: [50, 88], 21: [21, 62], 22: [82, 52], 23: [49, 55], 24: [30, 32], 25: [51, 12], 26: [81, 22], 27: [71, 76], 28: [15, 17], 29: [62, 34] };
  AREAS.forEach(a => {
    const R = realmOf(a.id), theme = MAP_DATA[a.id].theme;
    if (R === 0) {
      const g = AREA_GEO[a.id], [u, v] = LL([g[0], g[1]]);
      AREA_LOC[a.id] = { R, u, v, r: g[2] / 360, sea: !!g[4], hub: g[5] ? LL([g[5], g[6]]) : null, label: g[3], theme };
    } else {
      const [u, v] = RP(...old[a.id]);
      AREA_LOC[a.id] = { R, u, v, r: AREA_KM[R] / REALM_SPEC[R].km, sea: theme === 'ocean', hub: null, label: null, theme };
    }
  });
})();

/* ===== QUẦN XÃ (BIOME) ===== */
const BIOMES = {
  ice: { c: '#eef3f7', sym: [['snowrock', 1]], d: 0.05 }, tundra: { c: '#c5cfb8', sym: [['bush', 1]], d: 0.08 },
  taiga: { c: '#86a97c', sym: [['pine', 1]], d: 0.55 }, temperate: { c: '#a5d07e', sym: [['tree', 0.7], ['bush', 0.3]], d: 0.35, farm: 1 },
  steppe: { c: '#d5d89e', sym: [['grass', 1]], d: 0.12 }, desert: { c: '#eed79e', sym: [['dune', 0.85], ['cactus', 0.15]], d: 0.12 },
  savanna: { c: '#cfd280', sym: [['acacia', 0.5], ['grass', 0.5]], d: 0.12 }, tropical: { c: '#7cc460', sym: [['tree', 0.5], ['palm', 0.5]], d: 0.45, farm: 1 },
  jungle: { c: '#52a04a', sym: [['jtree', 1]], d: 0.75 }, delta: { c: '#b8dc88', sym: [['rice', 0.8], ['palm', 0.2]], d: 0.55, farm: 1 },
  karst: { c: '#8fc47c', sym: [['karst', 0.8], ['tree', 0.2]], d: 0.62 },
  bamboo: { c: '#92d26c', sym: [['bamboo', 0.75], ['tree', 0.25]], d: 0.62 }, forest: { c: '#3f8a4a', sym: [['jtree', 0.6], ['pine', 0.4]], d: 0.85 },
  volcano: { c: '#7c5c4a', sym: [['lava', 0.35], ['rock', 0.4], ['deadtree', 0.25]], d: 0.32 }, snow: { c: '#eef6fb', sym: [['snowpine', 0.7], ['snowrock', 0.3]], d: 0.35 },
  storm: { c: '#a9c27e', sym: [['rock', 0.5], ['grass', 0.5]], d: 0.2 }, sand: { c: '#f0d99a', sym: [['dune', 1]], d: 0.22 },
  castle: { c: '#abc67e', sym: [['tree', 0.6], ['pine', 0.4]], d: 0.35 }, heaven: { c: '#f3eefb', sym: [['cloud', 0.3], ['crystal', 0.15], ['flower', 0.3], ['grass', 0.25]], d: 0.1 },
  demon: { c: '#60403c', sym: [['bones', 0.35], ['deadtree', 0.4], ['lava', 0.25]], d: 0.3 },
  meadow: { c: '#c2eaa6', sym: [['peach', 0.45], ['flower', 0.35], ['tree', 0.2]], d: 0.3 }, jade: { c: '#98deb6', sym: [['tree', 0.5], ['bamboo', 0.3], ['peach', 0.2]], d: 0.6 },
  divine: { c: '#e8d9a2', sym: [['crystal', 0.25], ['grass', 0.45], ['tree', 0.3]], d: 0.2 }, aether: { c: '#d2e2ff', sym: [['crystal', 0.6], ['cloud', 0.2], ['grass', 0.2]], d: 0.18 },
};
const BIOME_KEYS = Object.keys(BIOMES);
BIOME_KEYS.forEach((k, i) => { BIOMES[k].i = i; BIOMES[k].rgb = hexRGB(BIOMES[k].c); });
const THEME_BIOME = { bamboo: 'bamboo', forest: 'forest', volcano: 'volcano', snow: 'snow', storm: 'storm', desert: 'sand', castle: 'castle', heaven: 'heaven', demon: 'demon' };

/* Dữ liệu Tiên/Thần đổi sang toạ độ chuẩn hoá */
const PROC = [null, 1, 2].map(R => {
  if (!R) return null;
  const G = PROC_GEO[R], blobs = [], bio = [], ranges = [];
  G.continents.forEach(([, list]) => list.forEach(([x, y, r]) => { const [u, v] = RP(x, y); blobs.push([u, v, r / 100, 1]); }));
  G.oceans.forEach(([x, y, r]) => { const [u, v] = RP(x, y); blobs.push([u, v, r / 100, -0.9]); });
  REALMS[R].areas.forEach(id => { const L = AREA_LOC[id]; blobs.push([L.u, L.v, L.r * (L.sea ? 1.3 : 4), L.sea ? 1.1 : 1.25]); });
  G.biomes.forEach(([x, y, r, b]) => { const [u, v] = RP(x, y); bio.push([u, v, r / 100, BIOMES[b].i]); });
  REALMS[R].areas.forEach(id => { const L = AREA_LOC[id], b = THEME_BIOME[L.theme]; if (b) bio.push([L.u, L.v, L.r * 3.2, BIOMES[b].i, 1]); });
  G.ranges.forEach(([pts, h, w]) => ranges.push([pts.map(p => RP(...p)), h, w / 100]));
  return { blobs, bio, ranges, rivers: G.rivers.map(([n, w, pts]) => [n, w, pts.map(p => RP(...p))]), seed: REALM_SPEC[R].seed, base: R === 1 ? 'meadow' : 'divine', alt: R === 1 ? 'jade' : 'aether',
    countries: G.countries.map(([name, x, y, color]) => { const [u, v] = RP(x, y); return { name, u, v, color, rgb: hexRGB(color) }; }) };
});
function procHeight(P, blobs, u, v, oct) {
  let b = 0;
  for (let i = 0; i < blobs.length; i++) { const B = blobs[i], dx = (u - B[0]) / B[2], dy = (v - B[1]) / B[2], d2 = dx * dx + dy * dy; if (d2 < 9) b += B[3] * Math.exp(-d2 * 1.6); }
  if (b > 1.4) b = 1.4;
  return b - 0.42 + 0.38 * fbm(u * 9, v * 9, oct, P.seed);
}
const segDist = (px, py, ax, ay, bx, by) => {
  const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy, t = L ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L)) : 0;
  return Math.hypot(px - ax - dx * t, py - ay - dy * t);
};
const boxHit = (b, u0, v0, u1, v1, m = 0) => !(b[2] < u0 - m || b[0] > u1 + m || b[3] < v0 - m || b[1] > v1 + m);

/** Bộ lấy mẫu địa hình cho một vùng chữ nhật: trả về hàm f(u,v) điền vào out: h (độ cao/đất), b (biome), e (núi), f (độ rậm). */
function makeSampler(R, u0, v0, u1, v1, worldPx) {
  const out = { h: 0, b: 0, e: 0, f: 0, c: -1 };
  const span = Math.max(u1 - u0, v1 - v0);
  const fineOct = Math.max(3, Math.min(14, Math.ceil(Math.log2(worldPx / 9 / 6)) + 1));
  if (R === 0) {
    const ranges = GEO_RANGES.filter(([pts, , w]) => boxHit(polyBox(pts.map(LL)), u0, v0, u1, v1, w / 300)).map(([pts, h, w]) => [pts.map(LL), h, w]);
    const deserts = GEO_DESERTS.filter(([lo, la, rl, rt]) => boxHit([mercU(lo - rl * 1.3), mercV(la + rt * 1.3), mercU(lo + rl * 1.3), mercV(la - rt * 1.3)], u0, v0, u1, v1));
    const karst = GEO_KARST.filter(([lo, la, r]) => boxHit([mercU(lo - r), mercV(la + r), mercU(lo + r), mercV(la - r)], u0, v0, u1, v1));
    const themes = Object.values(AREA_LOC).filter(L => L.R === 0 && THEME_BIOME[L.theme] && boxHit([L.u - L.r * 2, L.v - L.r * 2, L.u + L.r * 2, L.v + L.r * 2], u0, v0, u1, v1));
    const farms = [[106.1, 20.75, 0.55, 0.45], [105.75, 10.0, 1.05, 0.8], [116, 35, 3, 3], [119, 32, 1.5, 1.5], [88.5, 24, 2.5, 1.5], [31, 30.5, 0.8, 0.6], [80, 27, 5, 2], [100.5, 15, 1, 1.5], [104.5, 22.0, 0.3, 0.2], [105.8, 19.8, 0.25, 0.2], [108.9, 14.2, 0.12, 0.2], [107.2, 16.5, 0.25, 0.15]]
      .filter(([lo, la, rl, rt]) => boxHit([mercU(lo - rl), mercV(la + rt), mercU(lo + rl), mercV(la - rt)], u0, v0, u1, v1));
    out.at = (u, v) => {
      const lon = lonOf(u), lat = latOf(v), a = Math.abs(lat), cosl = Math.cos(lat * Math.PI / 180);
      let b;
      if (a > 72) b = 'ice';
      else if (a > 64) b = 'tundra';
      else if (a > 53 && !(lon > -10 && lon < 30 && a < 58)) b = 'taiga';
      else if (a > 35) b = (lon > 45 && lon < 125 && lat > 35 && lat < 52) || (lon > -120 && lon < -100 && lat > 32 && lat < 50) ? 'steppe' : 'temperate';
      else if (a > 23) b = lon > 100 && lon < 125 ? 'temperate' : lon > 68 && lon < 92 ? 'savanna' : lon > -98 && lon < -75 ? 'temperate' : lat < 0 && lon > 110 ? 'steppe' : lat < 0 && lon > 15 && lon < 40 ? 'savanna' : lat < 0 && lon < -40 ? 'temperate' : 'steppe';
      else {
        const wet = (lon > 92 && lon < 160) || (lon > -82 && lon < -44 && lat < 9 && lat > -16) || (lon > 8 && lon < 32 && lat > -8 && lat < 6) || (lon > -92 && lon < -76 && lat > 7) || (lon > -16 && lon < 9 && lat > 4 && lat < 10);
        b = wet ? (a < 10 ? 'jungle' : 'tropical') : lon > 68 && lon < 92 ? (lat > 15 ? 'savanna' : 'tropical') : (lat < 0 && lon > 110) ? 'savanna' : (lon > -20 && lon < 52) ? 'savanna' : 'tropical';
      }
      const n = fbm(lon * 0.6, lat * 0.6, 3, 5) * 0.35;
      for (const [lo, la, rl, rt] of deserts) { const d = Math.hypot((lon - lo) / rl, (lat - la) / rt) + n; if (d < 1) { b = 'desert'; break; } }
      for (const [lo, la, rl, rt] of farms) if (Math.hypot((lon - lo) / rl, (lat - la) / rt) + n * 0.6 < 1) { b = 'delta'; break; }
      for (const [lo, la, r] of karst) if (Math.hypot((lon - lo) * cosl, lat - la) / r + n < 1) { b = 'karst'; break; }
      for (const L of themes) if (Math.hypot(u - L.u, v - L.v) / (L.r * 1.7) + n * 0.5 < 1) { b = THEME_BIOME[L.theme]; break; }
      let e = 0;
      for (const [pts, h, w] of ranges) {
        let d = 1e9;
        for (let i = 1; i < pts.length; i++) d = Math.min(d, segDist(u, v, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]));
        const dd = d * 360 * cosl / w;
        if (dd < 1.4) e = Math.max(e, h * (1 - dd / 1.4) * (0.65 + 0.7 * vnoise(lon * 2.2, lat * 2.2, 3)));
      }
      out.b = BIOMES[b].i; out.e = Math.min(1, e); out.f = vnoise(lon * 3, lat * 3, 9) * 0.7 + vnoise(lon * 25, lat * 25, 10) * 0.3; out.h = 0;
      return out;
    };
    return out;
  }
  const P = PROC[R], m = 0.02;
  const blobs = P.blobs.filter(([bu, bv, br]) => boxHit([bu - br * 3, bv - br * 3, bu + br * 3, bv + br * 3], u0, v0, u1, v1));
  const bio = P.bio.filter(([bu, bv, br]) => boxHit([bu - br * 1.5, bv - br * 1.5, bu + br * 1.5, bv + br * 1.5], u0, v0, u1, v1));
  const ranges = P.ranges.filter(([pts, , w]) => boxHit(polyBox(pts), u0, v0, u1, v1, w * 1.5));
  const baseI = BIOMES[P.base].i, altI = BIOMES[P.alt].i;
  out.at = (u, v) => {
    const h = procHeight(P, blobs, u, v, fineOct);
    const n = fbm(u * 30, v * 30, 3, P.seed + 5) * 0.3;
    let b = fbm(u * 14, v * 14, 3, P.seed + 9) > 0.12 ? altI : baseI, best = 1;
    for (const [bu, bv, br, bi, pri] of bio) { const d = Math.hypot(u - bu, v - bv) / br + n * (pri ? 0.4 : 1) - (pri ? 0.5 : 0); if (d < best) { best = d; b = bi; } }
    let e = Math.max(0, (h - 0.7) * 1.6);
    for (const [pts, hh, w] of ranges) {
      let d = 1e9;
      for (let i = 1; i < pts.length; i++) d = Math.min(d, segDist(u, v, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]));
      if (d < w * 1.4) e = Math.max(e, hh * (1 - d / (w * 1.4)) * (0.6 + 0.8 * vnoise(u * 60, v * 60, 4)));
    }
    out.h = h; out.b = b; out.e = Math.min(1, e); out.f = vnoise(u * 80, v * 80, 9) * 0.7 + vnoise(u * 700, v * 700, 10) * 0.3;
    return out;
  };
  out.span = span; out.m = m;
  return out;
}
/** Đất liền hay biển (dùng để đặt địa danh, kiểm tra đường đi). */
function isLand(R, u, v) {
  if (R === 0) return isLandPham(u, v);
  if (u < 0 || u > 1 || v < 0 || v > 1) return false;
  return procHeight(PROC[R], PROC[R].blobs, u, v, 10) > 0.01;
}
/** Tìm điểm đất gần nhất (xoắn ốc). */
function nearLand(R, u, v, step) {
  if (isLand(R, u, v)) return [u, v];
  for (let k = 1; k < 40; k++) for (let a = 0; a < 12; a++) {
    const x = u + Math.cos(a * Math.PI / 6) * step * k, y = v + Math.sin(a * Math.PI / 6) * step * k;
    if (isLand(R, x, y)) return [x, y];
  }
  return [u, v];
}

/* ===== TÊN ĐỊA DANH SINH TỰ ĐỘNG ===== */
const SYL_HV = ['An', 'Bình', 'Lạc', 'Thanh', 'Vân', 'Phúc', 'Long', 'Phượng', 'Kim', 'Ngọc', 'Thái', 'Minh', 'Hòa', 'Tân', 'Trường', 'Hưng', 'Gia', 'Linh', 'Bảo', 'Đông', 'Tây', 'Nam', 'Bắc', 'Hải', 'Sơn', 'Thủy', 'Lâm', 'Hoa', 'Đức', 'Nghĩa', 'Quang', 'Vĩnh', 'Phong', 'Xuân', 'Thu', 'Đào', 'Liễu', 'Mai', 'Trúc', 'Tùng', 'Lan', 'Hồng', 'Bạch', 'Huyền', 'Thiên', 'Cẩm', 'Châu', 'Khê', 'Tuyền', 'Nguyên'];
const NAME_STYLE = {
  vn: { pre: [['Làng', 'Thôn', 'Xóm', 'Bản', 'Ấp'], ['Xã', 'Trấn', 'Làng', 'Phường'], ['Phủ', 'Huyện', 'Thị trấn']], hv: true },
  hv: { suf: [['Thôn', 'Trang', 'Trại'], ['Trấn', 'Huyện', 'Tập'], ['Thành', 'Phủ', 'Châu', 'Quan']], hv: true },
  w: { a: ['Avel', 'Bran', 'Cael', 'Dorn', 'Eld', 'Fen', 'Gal', 'Hel', 'Ivar', 'Kel', 'Lor', 'Mor', 'Ost', 'Rav', 'Sil', 'Thal', 'Wen', 'Ash', 'Bel', 'Cor'], b: ['ford', 'heim', 'burg', 'wick', 'dale', 'mere', 'gard', 'ton', 'holm', 'bury', 'stead', 'more'] },
  in: { a: ['Ra', 'Ma', 'Sa', 'Ka', 'Di', 'Pu', 'Ha', 'Ja', 'Na', 'Ba', 'Ve', 'Shi', 'Ta', 'Go'], b: ['pur', 'abad', 'nagar', 'garh', 'kot', 'wara', 'dan', 'shan'] },
  my: { a: ['Ka', 'Ma', 'Su', 'Ta', 'Ba', 'Pa', 'Ra', 'Ja', 'Lu', 'Si', 'Ko', 'Ne', 'Ti', 'Bu'], b: ['ngan', 'rang', 'luwa', 'pura', 'tan', 'yu', 'gor', 'bok', 'mai'] },
  tien: { suf: [['Tiên Thôn', 'Tiên Cốc', 'Động'], ['Tiên Trấn', 'Các', 'Viên', 'Đài'], ['Tiên Thành', 'Tiên Cung', 'Phong', 'Tông']], hv: true },
  than: { suf: [['Thần Thôn', 'Thánh Địa'], ['Thần Trấn', 'Thần Điện', 'Thánh Vực'], ['Thần Thành', 'Thần Cung', 'Thần Đô']], hv: true },
};
function nameStyle(R, u, v) {
  if (R === 1) return 'tien';
  if (R === 2) return 'than';
  if (inDaiViet(u, v)) return 'vn';
  const lon = lonOf(u), lat = latOf(v);
  if (lon > 73 && lon < 146 && lat > 17) return 'hv';
  if (lon > 92 && lon < 160 && lat <= 17) return 'my';
  if (lon > 35 && lon < 92 && lat > 0) return 'in';
  return 'w';
}
function placeName(R, u, v, tier, h1, h2) {
  const st = NAME_STYLE[nameStyle(R, u, v)], r = (k, s) => s[Math.floor(hashI(h1, h2, k) * s.length)];
  if (st.hv) {
    const n = `${r(1, SYL_HV)} ${r(2, SYL_HV)}`;
    return st.pre ? `${r(3, st.pre[tier])} ${n}` : `${n} ${r(3, st.suf[tier])}`;
  }
  const n = r(1, st.a) + r(2, st.b);
  return tier === 2 ? n.charAt(0).toUpperCase() + n.slice(1) : n.charAt(0).toUpperCase() + n.slice(1);
}
/* Khu dân cư sinh theo ô lưới cố định: bậc 2 = thành, 1 = trấn, 0 = làng */
const SETTLE_LV = [11, 9, 6];
const SETTLE_P = [0.5, 0.42, 0.34];
const settleCache = new Map();
function settlementAt(R, tier, cx, cy) {
  const key = `${R}|${tier}|${cx}|${cy}`;
  if (settleCache.has(key)) return settleCache.get(key);
  let s = null;
  const lv = SETTLE_LV[tier] + REALM_SPEC[R].off, n = 2 ** lv;
  if (cx >= 0 && cy >= 0 && cx < n && cy < n && hashI(cx, cy, 900 + tier * 7 + R) < SETTLE_P[tier]) {
    const u = (cx + 0.2 + hashI(cx, cy, 31 + tier) * 0.6) / n, v = (cy + 0.2 + hashI(cx, cy, 57 + tier) * 0.6) / n;
    if (isLand(R, u, v)) {
      const S0 = makeSampler(R, u, v, u, v, 256 * n).at(u, v);
      if (S0.e < 0.45 && BIOME_KEYS[S0.b] !== 'ice') s = { u, v, tier, name: placeName(R, u, v, tier, cx * 7 + tier, cy), id: key, cx, cy, style: nameStyle(R, u, v) };
    }
  }
  if (settleCache.size > 6000) settleCache.clear();
  settleCache.set(key, s);
  return s;
}
