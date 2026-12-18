'use strict';
/* ===== HỆ MỚI VÀ NHÂN VẬT MỚI =====
   Mỗi nhân vật có một bộ chiêu (kit). Quái thuộc hệ nào thì dùng bộ chiêu trùng tên hệ đó.
   Chiêu của kit mới được mô tả bằng danh sách thao tác, battle.js đọc và thực hiện (xem runKit). */

Object.assign(ELEMENTS, {
  poison: { name: 'Độc', color: '#8ee64a' },
  wind:   { name: 'Phong', color: '#5ff0c4' },
  dark:   { name: 'Ám', color: '#b04ae0' },
  light:  { name: 'Quang', color: '#ffe27a' },
  earth:  { name: 'Thổ', color: '#e0a84a' },
  wood:   { name: 'Mộc', color: '#5fd86a' },
  metal:  { name: 'Kim', color: '#f2e2a8' },
  chaos:  { name: 'Hỗn Độn', color: '#e38bff' },
});
/* Thế mạnh từng hệ (thể hiện qua bộ chiêu):
   Thổ: chống chịu và trói lâu · Mộc: hồi máu liên tục, dây leo trói · Kim: phá giáp, chí mạng, nhiều nhát
   Hỗn Độn (khởi nguyên): toàn diện, mạnh hơn các hệ khác một bậc. */

for (const id of ['fire', 'ice', 'thunder']) Object.assign(HEROES[id], { kit: id, starter: true });
const HERO = (id, kit, el, name, title, icon, [hp, atk, armor, crit]) => { HEROES[id] = { id, kit, el, name, title, icon, mod: { hp, atk, armor, crit } }; };
HERO('phoenix', 'phoenix', 'fire',    'Xích Liên',  'Phượng Hỏa Tiên Cơ',    '🦚', [0.95, 1.1, 0.95, 3]);
HERO('ember',   'ember',   'fire',    'Liệt Dương', 'Xích Diễm Quyền Sư',    '👊', [1.2, 1.0, 1.15, 0]);
HERO('glacier', 'glacier', 'ice',     'Hàn Thiết',  'Huyền Băng Hộ Vệ',      '🛡️', [1.3, 0.85, 1.35, 0]);
HERO('luna',    'luna',    'ice',     'Nguyệt Hàn', 'Hàn Nguyệt Cung Thủ',   '🏹', [0.92, 1.1, 0.92, 8]);
HERO('flash',   'flash',   'thunder', 'Tử Điện',    'Lôi Ảnh Thích Khách',   '🗡️', [0.9, 1.12, 0.9, 12]);
HERO('tempest', 'tempest', 'thunder', 'Lôi Chấn',   'Lôi Chùy Chiến Tướng',  '🔨', [1.18, 1.02, 1.12, 0]);
HERO('venom',   'poison',  'poison',  'Vân Tịch',   'Cổ Độc Thánh Nữ',       '🕸️', [1.05, 1.0, 1.0, 0]);
HERO('blossom', 'blossom', 'poison',  'Bách Hoa',   'Độc Y Tiên Tử',         '🌸', [1.12, 0.95, 1.05, 0]);
HERO('gale',    'wind',    'wind',    'Lăng Phong', 'Truy Phong Kiếm Hiệp',  '🌪️', [0.95, 1.08, 0.95, 8]);
HERO('swallow', 'swallow', 'wind',    'Phi Yến',    'Phong Linh Vũ Cơ',      '🪭', [0.9, 1.1, 0.9, 12]);
HERO('shade',   'dark',    'dark',    'Mặc Uyên',   'Ám Dạ Ma Tu',           '🌑', [1.1, 1.15, 0.9, 4]);
HERO('crimson', 'crimson', 'dark',    'Huyết Cơ',   'Huyết Nguyệt Ma Nữ',    '🩸', [1.0, 1.15, 0.92, 6]);
HERO('seraph',  'light',   'light',   'Seraphina',  'Thánh Quang Tư Tế',     '👼', [1.15, 0.98, 1.1, 2]);
HERO('paladin', 'paladin', 'light',   'Arthur',     'Thánh Kỵ Sĩ',           '⚔️', [1.28, 0.98, 1.3, 0]);
HERO('mountain', 'earth',  'earth',   'Nhạc Sơn',   'Thái Sơn Thần Quyền',   '⛰️', [1.35, 0.9, 1.35, 0]);
HERO('sand',    'sand',    'earth',   'Hoàng Sa',   'Lưu Sa Yêu Cơ',         '🏜️', [1.05, 1.02, 1.05, 4]);
HERO('verdant', 'wood',    'wood',    'Mộc Thanh Y', 'Thanh Mộc Dược Tiên',  '🌿', [1.15, 0.94, 1.05, 0]);
HERO('thorn',   'thorn',   'wood',    'Mộc Vân Thiên', 'Thanh Long Thương Thần', '🌵', [1.1, 1.05, 1.08, 4]);
HERO('goldbell', 'metal',  'metal',   'Kim Linh',   'Kim Chung Thánh Nữ',    '🔔', [1.0, 1.06, 1.05, 8]);
HERO('blade',   'blade',   'metal',   'Kiếm Vô Trần', 'Thiên Hạ Đệ Nhất Kiếm', '⚜️', [0.92, 1.15, 0.92, 14]);
HERO('void',    'void',    'chaos',   'Thái Hư',    'Hư Không Ma Tôn',       '🕳️', [1.2, 1.15, 1.1, 8]);
HERO('nuwa',    'genesis', 'chaos',   'Nguyên Linh', 'Ngũ Sắc Bổ Thiên Nương Nương', '🌌', [1.15, 1.1, 1.1, 6]);
HERO('origin',  'chaos',   'chaos',   'Vô Cực',     'Khai Thiên Hỗn Độn Đạo Tổ', '☯️', [1.25, 1.22, 1.2, 10]);

/* Hệ số đã đo bằng mô phỏng đánh Thống Lĩnh (bù cho chênh lệch giữa các bộ chiêu), để người sau mạnh hơn người trước.
   Con đường thu thập 14 tướng, xếp từ yếu đến mạnh: mua ở quán tướng và nhận từ nhiệm vụ xen kẽ nhau.
   [id, hệ số sức mạnh (nhân vào máu và công), cách có: giá ở quán, hoặc mã nhiệm vụ] */
const HERO_PATH = [
  ['glacier',  0.92, { lv: 8,   gold: heroGold(8) }],
  ['venom',    1.16, 'm0_6'],
  ['mountain', 1.00, { lv: 16,  gold: heroGold(16) }],
  ['luna',     1.10, { lv: 24,  gold: heroGold(24) }],
  ['tempest',  1.20, 'm1_6'],
  ['verdant',  1.08, { lv: 36,  gold: heroGold(36), tokens: 10 }],
  ['blossom',  1.16, { lv: 44,  gold: heroGold(44), tokens: 20 }],
  ['gale',     1.00, 'm2_6'],
  ['goldbell', 1.00, { lv: 56,  gold: heroGold(56), tokens: 30 }],
  ['ember',    1.03, { lv: 64,  gold: heroGold(64), tokens: 40 }],
  ['swallow',  0.99, 'm3_6'],
  ['flash',    0.95, { lv: 84,  gold: heroGold(84), tokens: 70 }],
  ['crimson',  1.28, 'm4_6'],
  ['seraph',   1.23, { lv: 104, gold: heroGold(104), tokens: 110 }],
  ['thorn',    1.12, 'm5_6'],
  ['blade',    1.00, { lv: 124, gold: heroGold(124), tokens: 150 }],
  ['shade',    1.29, 'm6_6'],
  ['paladin',  1.28, { lv: 144, gold: heroGold(144), tokens: 200 }],
  ['sand',     1.10, 'm7_6'],
  ['void',     1.2, { lv: 164, gold: heroGold(164), tokens: 280 }],
  ['phoenix',  0.95, 'm8_6'],
  ['nuwa',     1.12, { lv: 182, gold: heroGold(182), tokens: 400 }],
  ['origin',   1.12, 'm9_9'],
];
HERO_PATH.forEach(([id, grade, how], order) => {
  const h = HEROES[id];
  h.mod.hp *= grade; h.mod.atk *= grade;
  h.order = order; h.stars = 1 + Math.floor(order * 5 / HERO_PATH.length);
  if (typeof how === 'string') h.questId = how; else h.recruit = how;
});

const SK = (name, desc, ops) => ({ name, desc, ops });
/* Thao tác lên đối thủ / bản thân: hit, multi, leech, dot, stun, drain, heal, buff, weaken, shield, empower, energy, cleanse, sacrifice.
   Thao tác lên bàn cờ: blast, rows, cols, diag, border, paths, harvest (ăn hết một loại ô), redden (biến ô thường thành ô đỏ). */
Object.assign(SKILLS, {
  phoenix: [
    SK('Phượng Vũ Cửu Thiên', 'Hai đường lửa chéo quét bàn cờ, đánh đối thủ và thiêu đốt 5s.', [['hit', 1.6], ['dot', 0.14, 5], ['diag']]),
    SK('Niết Bàn Trùng Sinh', 'Hồi 18% HP, tăng 25% sát thương 10s, biến 5 ô thành tim đỏ.', [['heal', 0.18], ['buff', 'atk', 0.25, 10], ['redden', 5, 1]]),
    SK('Chu Tước Giáng Thế', 'Giáng đòn cực mạnh, thiêu đốt 8s, để lại 12 ô kiếm đỏ.', [['redden', 12, 0], ['hit', 3.6], ['dot', 0.22, 8], ['blast', 5, 3]]),
  ],
  ember: [
    SK('Liệt Diễm Quyền', 'Hai cú đấm lửa, nổ 3 vùng 2x2.', [['multi', 2, 1.25], ['blast', 3, 2]]),
    SK('Kim Thân Nộ Hỏa', 'Khiên 2 đòn, tăng 20% sát thương và 35% giáp 10s.', [['shield', 2], ['buff', 'atk', 0.2, 10], ['buff', 'armor', 0.35, 10], ['harvest', 2]]),
    SK('Phần Thiên Chưởng', 'Một chưởng thiêu trời, quét 2 hàng 2 cột và đốt 6s.', [['hit', 5.0], ['dot', 0.16, 6], ['rows', 2], ['cols', 2]]),
  ],
  glacier: [
    SK('Băng Chùy Phá Trận', 'Đập vỡ 2 cột, đánh đối thủ và đóng băng 1,5s.', [['hit', 1.9], ['stun', 1.5], ['cols', 2]]),
    SK('Huyền Băng Trọng Giáp', 'Khiên 3 đòn, tăng 50% giáp 12s, hồi 8% HP.', [['shield', 3], ['buff', 'armor', 0.5, 12], ['heal', 0.08], ['border']]),
    SK('Tuyệt Đối Linh Độ', 'Đóng băng 4s, đòn nặng, rút 40 năng lượng và quét viền bàn cờ.', [['stun', 4], ['hit', 4.4], ['drain', 40], ['border'], ['rows', 2]]),
  ],
  luna: [
    SK('Hàn Nguyệt Tiễn', 'Mũi tên trăng làm đối thủ yếu đi 15% trong 6s.', [['hit', 2.2], ['weaken', 0.15, 6], ['cols', 1]]),
    SK('Nguyệt Hoa Quyết', 'Hồi 15% HP, thêm năng lượng, biến 6 ô thành tim đỏ.', [['heal', 0.15], ['energy', 18], ['redden', 6, 1]]),
    SK('Vạn Tiễn Băng Phong', '7 mũi tên băng liên tiếp, đóng băng 2s.', [['multi', 7, 0.78], ['stun', 2], ['blast', 5, 2]]),
  ],
  flash: [
    SK('Thiểm Điện Trảm', '3 nhát chém chớp nhoáng và một đường sét chéo.', [['multi', 3, 0.85], ['diag']]),
    SK('Lôi Bộ Vô Ảnh', 'Tăng mạnh chí mạng và né đòn 10s, 2 tia sét chạy trên bàn.', [['buff', 'crit', 0.35, 10], ['buff', 'dodge', 0.25, 10], ['paths', 2, 7]]),
    SK('Cửu Trọng Lôi Ảnh', '9 nhát sát chiêu liên hoàn, sét rạch ngang dọc bàn cờ.', [['buff', 'crit', 0.25, 8], ['multi', 9, 0.65], ['paths', 5, 8]]),
  ],
  tempest: [
    SK('Chấn Địa Chùy', 'Nện chùy sét: đánh, làm choáng 1,2s, nổ một vùng 3x3.', [['hit', 2.0], ['stun', 1.2], ['blast', 1, 3]]),
    SK('Tụ Lôi Nhập Thể', 'Hút toàn bộ bát quái, tăng 30% sát thương 10s.', [['buff', 'atk', 0.3, 10], ['harvest', 2]]),
    SK('Thiên Lôi Phá', 'Đòn búa trời giáng, rút 50 năng lượng, 6 tia sét.', [['hit', 4.6], ['drain', 50], ['paths', 6, 8]]),
  ],
  poison: [
    SK('Độc Châm', 'Phóng độc: đánh và gây độc xuyên giáp 8s, nổ 2 vùng 2x2.', [['hit', 1.0], ['dot', 0.3, 8], ['blast', 2, 2]]),
    SK('Cổ Trùng Phệ Tâm', 'Hút máu đối thủ và làm chúng yếu đi 20% trong 10s.', [['leech', 2.4], ['weaken', 0.2, 10], ['harvest', 1]]),
    SK('Vạn Độc Triều Tông', 'Kịch độc 10s, suy yếu 30%, rút 30 năng lượng, bàn cờ ăn mòn.', [['dot', 0.7, 10], ['weaken', 0.3, 10], ['drain', 30], ['hit', 1.8], ['blast', 7, 2]]),
  ],
  blossom: [
    SK('Độc Hoa Phấn', 'Gây độc 8s và làm yếu 15%, biến 3 ô thành tim đỏ.', [['dot', 0.28, 8], ['weaken', 0.15, 8], ['redden', 3, 1]]),
    SK('Giải Ách Đan', 'Thanh tẩy hiệu ứng xấu, hồi 22% HP.', [['cleanse'], ['heal', 0.22], ['redden', 4, 1]]),
    SK('Hoa Táng Thiên', 'Mưa hoa độc 10s, hút máu và gom hết tim trên bàn.', [['dot', 0.6, 10], ['leech', 3.0], ['harvest', 1], ['blast', 4, 3]]),
  ],
  wind: [
    SK('Phong Nhận', 'Lưỡi gió cắt 2 hàng và chém đối thủ.', [['hit', 1.8], ['rows', 2]]),
    SK('Lăng Ba Vi Bộ', 'Né đòn 35% và tăng 20% sát thương trong 10s, thêm năng lượng.', [['buff', 'dodge', 0.35, 10], ['buff', 'atk', 0.2, 10], ['energy', 15], ['cols', 1]]),
    SK('Cuồng Phong Tuyệt Sát', 'Lốc xoáy quét 3 hàng 3 cột, chém 5 nhát.', [['multi', 5, 0.9], ['rows', 3], ['cols', 3]]),
  ],
  swallow: [
    SK('Yến Vĩ Phiến', 'Ba nhát quạt gió, cắt một hàng.', [['multi', 3, 0.75], ['rows', 1]]),
    SK('Phong Vũ Điệu', 'Tăng 30% chí mạng, 20% né đòn 10s và thêm năng lượng.', [['buff', 'crit', 0.3, 10], ['buff', 'dodge', 0.2, 10], ['energy', 20], ['diag']]),
    SK('Thiên Phong Loạn Vũ', '8 nhát gió, rút 30 năng lượng, cuốn bay nhiều ô.', [['multi', 8, 0.66], ['drain', 30], ['diag'], ['rows', 2]]),
  ],
  dark: [
    SK('Ám Ảnh Trảo', 'Vuốt bóng tối hút máu và rút 15 năng lượng.', [['leech', 2.3], ['drain', 15], ['blast', 2, 2]]),
    SK('Huyết Tế Ma Công', 'Hiến 12% máu: tăng 45% sát thương 12s, 3 đòn kế cường hóa.', [['sacrifice', 0.12], ['buff', 'atk', 0.45, 12], ['empower', 3], ['redden', 6, 0]]),
    SK('Hắc Động Thôn Phệ', 'Nuốt sạch kiếm và tim trên bàn, đòn hủy diệt hút máu.', [['hit', 3.2], ['leech', 2.2], ['harvest', 0], ['harvest', 1]]),
  ],
  crimson: [
    SK('Huyết Nhận', 'Lưỡi máu hút sinh lực, biến 4 ô thành kiếm đỏ.', [['leech', 2.1], ['redden', 4, 0]]),
    SK('Mê Hồn Nhãn', 'Mê hoặc 2s, làm yếu 25% và rút 20 năng lượng.', [['stun', 2], ['weaken', 0.25, 10], ['drain', 20], ['cols', 1]]),
    SK('Huyết Hải Ngập Trời', 'Hiến 10% máu, 5 đợt sóng máu rồi hút lại thật nhiều.', [['sacrifice', 0.1], ['multi', 5, 1.0], ['leech', 2.6], ['blast', 5, 2]]),
  ],
  light: [
    SK('Thánh Quang Tiễn', 'Mũi tên ánh sáng, biến 5 ô thành tim đỏ.', [['hit', 2.1], ['redden', 5, 1], ['cols', 1]]),
    SK('Phúc Lành', 'Hồi 25% HP, khiên 2 đòn và thanh tẩy mọi hiệu ứng xấu.', [['cleanse'], ['heal', 0.25], ['shield', 2], ['harvest', 2]]),
    SK('Thiên Sứ Giáng Lâm', 'Hồi 18% HP, tăng công, giáp, chí mạng 10s và 6 cột sáng phán xét.', [['cleanse'], ['heal', 0.18], ['buff', 'atk', 0.3, 10], ['buff', 'armor', 0.4, 10], ['buff', 'crit', 0.2, 10], ['multi', 6, 0.8], ['blast', 4, 3]]),
  ],
  earth: [
    SK('Sơn Băng Quyền', 'Quyền núi lở: đánh, choáng 1,5s, đá vụn nổ 2 vùng 3x3.', [['hit', 1.8], ['stun', 1.5], ['blast', 2, 3]]),
    SK('Hậu Thổ Hộ Thân', 'Khiên 3 đòn, tăng 60% giáp 12s, hồi 10% HP.', [['shield', 3], ['buff', 'armor', 0.6, 12], ['heal', 0.1], ['border']]),
    SK('Thái Sơn Áp Đỉnh', 'Cả ngọn núi đè xuống: đòn cực nặng, choáng 3,5s, nghiền 3 hàng và một vùng 5x5.', [['hit', 4.6], ['stun', 3.5], ['rows', 3], ['blast', 1, 5]]),
  ],
  sand: [
    SK('Lưu Sa Phược', 'Cát lún trói 2s, đối thủ yếu 15% trong 8s, cát cuốn 2 vùng 2x2.', [['hit', 1.5], ['stun', 2], ['weaken', 0.15, 8], ['blast', 2, 2]]),
    SK('Sa Thuẫn Phong Bạo', 'Khiên 2 đòn, né 20% trong 10s, thêm 15 năng lượng.', [['shield', 2], ['buff', 'dodge', 0.2, 10], ['energy', 15], ['cols', 1]]),
    SK('Hoàng Sa Diệt Thế', 'Bão cát bào mòn 10s, trói 2,5s, rút 40 năng lượng, cát cuốn 6 vùng 3x3.', [['dot', 0.45, 10], ['stun', 2.5], ['drain', 40], ['hit', 2.6], ['blast', 6, 3]]),
  ],
  wood: [
    SK('Đằng Mạn Triền Thân', 'Dây leo trói 1,5s, gai độc 6s, biến 3 ô thành tim đỏ.', [['hit', 1.4], ['stun', 1.5], ['dot', 0.2, 6], ['redden', 3, 1]]),
    SK('Sinh Mệnh Chi Thụ', 'Thanh tẩy, hồi 15% HP ngay và 1,5% mỗi giây trong 10s.', [['cleanse'], ['heal', 0.15], ['buff', 'regen', 0.015, 10], ['redden', 5, 1]]),
    SK('Vạn Mộc Triều Xuân', 'Thanh Long hồi xuân: hút máu mạnh, trói 2s, hồi 2% mỗi giây 8s, rừng cây phá 4 vùng 3x3.', [['leech', 3.2], ['stun', 2], ['buff', 'regen', 0.02, 8], ['blast', 4, 3]]),
  ],
  thorn: [
    SK('Kinh Cức Thương', 'Ba mũi thương gai, độc gai 6s, xuyên 1 cột.', [['multi', 3, 0.75], ['dot', 0.18, 6], ['cols', 1]]),
    SK('Thanh Mộc Giáp', 'Khiên 2 đòn, tăng 30% giáp và 20% sát thương 10s, hồi 1% mỗi giây.', [['shield', 2], ['buff', 'armor', 0.3, 10], ['buff', 'atk', 0.2, 10], ['buff', 'regen', 0.01, 10], ['harvest', 1]]),
    SK('Vạn Cức Xuyên Thiên', 'Rừng gai trồi lên: 6 mũi thương, trói 2s, hút máu, xuyên 3 cột.', [['multi', 6, 0.8], ['stun', 2], ['leech', 1.6], ['cols', 3]]),
  ],
  metal: [
    SK('Kim Tiền Tiêu', '4 đồng tiền vàng sắc bén, tăng 30% xuyên giáp 8s, gom hết vàng trên bàn.', [['multi', 4, 0.55], ['buff', 'pen', 0.3, 8], ['harvest', 3]]),
    SK('Kim Chung Tráo', 'Chuông vàng hộ thể: khiên 4 đòn, tăng 40% giáp 10s.', [['shield', 4], ['buff', 'armor', 0.4, 10], ['border']]),
    SK('Bạch Hổ Kim Phong', 'Bạch Hổ gầm: phá giáp mạnh 10s, 8 lưỡi kim khí, đối thủ yếu 20%.', [['buff', 'pen', 0.5, 10], ['multi', 8, 0.62], ['weaken', 0.2, 8], ['cols', 2], ['rows', 1]]),
  ],
  blade: [
    SK('Kim Quang Kiếm Khí', 'Một đạo kiếm khí vàng, tăng 40% xuyên giáp 8s, chém 1 hàng.', [['buff', 'pen', 0.4, 8], ['hit', 2.1], ['rows', 1]]),
    SK('Kiếm Ý Thông Huyền', 'Tăng 35% chí mạng và 25% sát thương 10s, 3 đòn kế cường hóa.', [['buff', 'crit', 0.35, 10], ['buff', 'atk', 0.25, 10], ['empower', 3], ['diag']]),
    SK('Nhất Kiếm Khai Thiên', 'Một kiếm xẻ trời: phá giáp tối đa, đòn chí mạng cực nặng, xẻ đôi bàn cờ.', [['buff', 'pen', 0.6, 6], ['buff', 'crit', 0.5, 3], ['hit', 6.2], ['cols', 3]]),
  ],
  chaos: [
    SK('Âm Dương Luân Chuyển', 'Âm dương đảo chuyển: đánh, hút máu, rút 20 năng lượng, quét hai đường chéo.', [['hit', 1.6], ['leech', 1.4], ['drain', 20], ['diag']]),
    SK('Hỗn Nguyên Nhất Khí', 'Thanh tẩy, hồi 20% HP, khiên 3 đòn, tăng 30% công và 30% giáp 10s.', [['cleanse'], ['heal', 0.2], ['shield', 3], ['buff', 'atk', 0.3, 10], ['buff', 'armor', 0.3, 10], ['harvest', 2]]),
    SK('Khai Thiên Tích Địa', 'Rìu Bàn Cổ chẻ đôi trời đất: phá giáp, choáng 3s, đòn hủy diệt, thiêu 8s, nghiền 3 hàng 3 cột.', [['buff', 'pen', 0.5, 8], ['stun', 3], ['hit', 6.0], ['dot', 0.3, 8], ['rows', 3], ['cols', 3]]),
  ],
  genesis: [
    SK('Tinh Hà Lưu Quang', 'Mưa sao: 5 đòn ánh sao, phá 5 vùng 2x2.', [['multi', 5, 0.5], ['blast', 5, 2]]),
    SK('Ngũ Sắc Bổ Thiên', 'Đá ngũ sắc vá trời: thanh tẩy, hồi 25% HP, khiên 2 đòn, thêm 20 năng lượng.', [['cleanse'], ['heal', 0.25], ['shield', 2], ['energy', 20], ['redden', 5, 1]]),
    SK('Vạn Tượng Quy Nguyên', 'Long phượng hợp thể: 7 đòn, hồi 15% HP, trói 2s, tăng công và chí mạng 10s.', [['multi', 7, 0.75], ['heal', 0.15], ['stun', 2], ['buff', 'atk', 0.25, 10], ['buff', 'crit', 0.2, 10], ['blast', 5, 3]]),
  ],
  void: [
    SK('Hư Không Trảm', 'Chém rách không gian: đánh hút máu, rút 15 năng lượng, đối thủ yếu 15% trong 6s.', [['leech', 2.0], ['drain', 15], ['weaken', 0.15, 6], ['cols', 1]]),
    SK('Hư Ảnh Phân Thân', 'Phân thân: khiên 2 đòn, hồi 12% HP, né 35% và tăng 30% chí mạng 10s, 2 đòn kế cường hóa.', [['shield', 2], ['heal', 0.12], ['buff', 'dodge', 0.35, 10], ['buff', 'crit', 0.3, 10], ['empower', 2], ['paths', 2, 8]]),
    SK('Hỗn Độn Thôn Thiên', 'Thần thú Hỗn Độn nuốt trời: 6 đòn hút máu, choáng 2,5s, rút 50 năng lượng, nuốt kiếm và bát quái.', [['multi', 6, 0.85], ['leech', 2.0], ['stun', 2.5], ['drain', 50], ['harvest', 0], ['harvest', 2]]),
  ],
  paladin: [
    SK('Thánh Kiếm Trảm', 'Chém thánh, dựng khiên 1 đòn, quét một hàng.', [['hit', 2.2], ['shield', 1], ['rows', 1]]),
    SK('Hộ Giáo Thuẫn', 'Khiên 3 đòn, tăng 50% giáp 12s, thanh tẩy.', [['cleanse'], ['shield', 3], ['buff', 'armor', 0.5, 12], ['border']]),
    SK('Excalibur', 'Thanh gươm huyền thoại: tăng công rồi bổ một nhát long trời.', [['buff', 'atk', 0.3, 8], ['hit', 5.6], ['diag'], ['cols', 2]]),
  ],
});

/* Phần cộng thêm vào chiêu: phá bàn cờ và hiệu ứng. Áp dụng cho nhân vật (và đối thủ lôi đài);
   quái dùng chung bộ chiêu không được phần này. Mỗi chiêu: [mô tả thêm, ...thao tác].
   Ô phá thêm tính sức mạnh thấp hơn ô của chiêu gốc (xem runKit). */
const BOARD_BOOST = {
  fire:    [['Nổ thêm một vùng 3x3 và thiêu đốt 5s.', ['dot', 0.12, 5], ['blast', 1, 3]],
            ['Biển lửa quét 2 hàng, thiêu đốt 6s.', ['dot', 0.16, 6], ['rows', 2]],
            ['Thiên thạch mẹ nổ vùng 5x5, choáng 1,5s, thiêu đốt 8s.', ['stun', 1.5], ['dot', 0.2, 8], ['blast', 1, 5]]],
  ice:     [['Nổ thêm một vùng 3x3 và đóng băng 1,2s.', ['stun', 1.2], ['blast', 1, 3]],
            ['Thanh tẩy hiệu ứng xấu, băng phá 2 vùng 3x3.', ['cleanse'], ['blast', 2, 3]],
            ['Đóng băng 3s, lở tuyết phá một vùng 5x5.', ['stun', 3], ['blast', 1, 5]]],
  thunder: [['Thêm 2 tia sét, rút 10 năng lượng.', ['drain', 10], ['paths', 2, 8]],
            ['Phóng 3 tia sét và tăng 20% giáp 10s.', ['buff', 'armor', 0.2, 10], ['paths', 3, 8]],
            ['Choáng 2s, rút 30 năng lượng, xé thêm hai đường chéo.', ['stun', 2], ['drain', 30], ['diag']]],
  phoenix: [['Nổ thêm 2 vùng lửa 3x3.', ['blast', 2, 3]], ['Lửa phượng quét 2 hàng.', ['rows', 2]], ['Thiêu rụi hai đường chéo và một vùng 5x5.', ['diag'], ['blast', 1, 5]]],
  ember:   [['Hút máu theo đòn, nổ thêm 2 vùng 3x3.', ['leech', 1.2], ['blast', 2, 3]], ['Hồi 15% HP, chấn nát một vùng 5x5.', ['heal', 0.15], ['blast', 1, 5]], ['Choáng 2,5s, hút máu mạnh, nổ thêm 2 vùng 5x5.', ['stun', 2.5], ['leech', 2.0], ['blast', 2, 5]]],
  glacier: [['Phá thêm 1 hàng và một vùng 3x3.', ['rows', 1], ['blast', 1, 3]], ['Băng trồi phá 2 vùng 3x3.', ['blast', 2, 3]], ['Phá thêm 2 cột và một vùng 5x5.', ['cols', 2], ['blast', 1, 5]]],
  luna:    [['Tên xuyên thêm 2 cột.', ['cols', 2]], ['Ánh trăng quét hai đường chéo.', ['diag']], ['Mưa tên phá 4 cột 2 hàng.', ['cols', 4], ['rows', 2]]],
  flash:   [['Hút máu theo nhát chém, thêm 2 tia sét.', ['leech', 1.2], ['paths', 2, 8]], ['Khiên 2 đòn, hồi 12% HP, thêm 3 tia sét.', ['shield', 2], ['heal', 0.12], ['paths', 3, 8]], ['Choáng 1,5s, hút máu mạnh, thêm 5 tia sét và hai đường chéo.', ['stun', 1.5], ['leech', 2.5], ['paths', 5, 9], ['diag']]],
  tempest: [['Hút máu, mặt đất sụp một vùng 5x5.', ['leech', 1.2], ['blast', 1, 5]], ['Khiên 2 đòn, hồi 15% HP, phóng 3 tia sét.', ['shield', 2], ['heal', 0.15], ['paths', 3, 8]], ['Choáng 2,5s, hồi 12% HP, nện nát 3 vùng 3x3 và 2 cột.', ['stun', 2.5], ['heal', 0.12], ['blast', 3, 3], ['cols', 2]]],
  poison:  [['Độc ăn mòn thêm 6 vùng 2x2.', ['blast', 6, 2]], ['Hồi 10% HP, cổ trùng đục thêm 5 vùng 2x2.', ['heal', 0.1], ['blast', 5, 2]], ['Tê liệt 2s, mưa độc phá thêm 12 vùng 2x2.', ['stun', 2], ['blast', 12, 2]]],
  blossom: [['Hoa độc nổ 3 vùng 3x3.', ['blast', 3, 3]], ['Cánh hoa quét sạch viền bàn.', ['border']], ['Quét thêm hai đường chéo và 3 vùng 3x3.', ['diag'], ['blast', 3, 3]]],
  wind:    [['Cắt thêm 1 cột.', ['cols', 1]], ['Hồi 14% HP, gió cuốn 2 hàng 1 cột.', ['heal', 0.14], ['rows', 2], ['cols', 1]], ['Hút máu, lốc quét thêm hai đường chéo và 1 hàng.', ['leech', 2.2], ['diag'], ['rows', 1]]],
  swallow: [['Hút máu theo nhát quạt, thêm hai đường chéo.', ['leech', 1.2], ['diag']], ['Khiên 2 đòn, hồi 15% HP, điệu múa cắt 2 hàng.', ['shield', 2], ['heal', 0.15], ['rows', 2]], ['Choáng 2s, hút máu mạnh, cuốn thêm 3 cột và 2 vùng 3x3.', ['stun', 2], ['leech', 2.8], ['cols', 3], ['blast', 2, 3]]],
  dark:    [['Hố đen nuốt một vùng 5x5.', ['blast', 1, 5]], ['Khiên 2 đòn, bóng tối nuốt viền bàn.', ['shield', 2], ['border']], ['Choáng 2s, nuốt thêm một vùng 5x5 và 2 vùng 3x3.', ['stun', 2], ['blast', 1, 5], ['blast', 2, 3]]],
  crimson: [['Huyết nhận rạch hai đường chéo.', ['diag']], ['Hồi 12% HP, phá thêm 2 cột.', ['heal', 0.12], ['cols', 2]], ['Sóng máu cuốn 3 hàng và 2 vùng 3x3.', ['rows', 3], ['blast', 2, 3]]],
  light:   [['Tia sáng xuyên thêm 2 cột.', ['cols', 2]], ['Thánh quang quét 2 hàng.', ['rows', 2]], ['Thêm 3 cột sáng và hai đường chéo.', ['cols', 3], ['diag']]],
  paladin: [['Chém thêm 1 hàng và một vùng 3x3.', ['rows', 1], ['blast', 1, 3]], ['Hồi 15% HP, khiên giáng xuống vùng 5x5.', ['heal', 0.15], ['blast', 1, 5]], ['Choáng 2s, xẻ đôi bàn cờ: 3 hàng và một vùng 5x5.', ['stun', 2], ['rows', 3], ['blast', 1, 5]]],
  earth:   [['Đất nứt thêm 1 hàng.', ['rows', 1]], ['Tường đá phá 2 vùng 3x3.', ['blast', 2, 3]], ['Suy yếu 25% trong 8s, đá lở thêm 2 cột.', ['weaken', 0.25, 8], ['cols', 2]]],
  sand:    [['Cát cuốn thêm 2 vùng 3x3.', ['blast', 2, 3]], ['Hồi 10% HP, bão cát quét 2 hàng.', ['heal', 0.1], ['rows', 2]], ['Rút thêm 20 năng lượng, vùi lấp hai đường chéo.', ['drain', 20], ['diag']]],
  wood:    [['Rễ cây đâm thêm 2 cột.', ['cols', 2]], ['Khiên 1 đòn, cây non phá 2 vùng 3x3.', ['shield', 1], ['blast', 2, 3]], ['Thêm một vùng 5x5 và hai đường chéo dây leo.', ['blast', 1, 5], ['diag']]],
  thorn:   [['Gai mọc thêm 2 vùng 3x3.', ['blast', 2, 3]], ['Hồi 10% HP, gai quét 1 hàng.', ['heal', 0.1], ['rows', 1]], ['Choáng thêm 1s, gai phá 2 hàng và một vùng 5x5.', ['stun', 1], ['rows', 2], ['blast', 1, 5]]],
  metal:   [['Kim châm xuyên thêm 2 cột.', ['cols', 2]], ['Hồi 12% HP, chuông chấn vỡ một vùng 5x5.', ['heal', 0.12], ['blast', 1, 5]], ['Choáng 1,5s, kim khí xé hai đường chéo.', ['stun', 1.5], ['diag']]],
  blade:   [['Hút máu theo kiếm, chém thêm 1 cột.', ['leech', 1.0], ['cols', 1]], ['Khiên 1 đòn, kiếm trận quét 2 hàng.', ['shield', 1], ['rows', 2]], ['Choáng 1,5s, kiếm quang xé thêm 2 hàng.', ['stun', 1.5], ['rows', 2]]],
  chaos:   [['Hỗn độn nuốt thêm một vùng 5x5.', ['blast', 1, 5]], ['Hồi 1,5% mỗi giây 10s, thái cực quét viền bàn.', ['buff', 'regen', 0.015, 10], ['border']], ['Hút máu mạnh, thêm hai đường chéo và một vùng 5x5.', ['leech', 2.5], ['diag'], ['blast', 1, 5]]],
  genesis: [['Sao rơi thêm 3 vùng 3x3.', ['blast', 3, 3]], ['Ngũ sắc quét 2 hàng 2 cột.', ['rows', 2], ['cols', 2]], ['Hút máu mạnh, thêm một vùng 5x5 và hai đường chéo.', ['leech', 2.2], ['blast', 1, 5], ['diag']]],
  void:    [['Hố hư không nuốt một vùng 5x5.', ['blast', 1, 5]], ['Khiên 2 đòn, hư ảnh quét 2 hàng.', ['shield', 2], ['rows', 2]], ['Hư không nuốt thêm 2 vùng 5x5.', ['blast', 2, 5]]],
};
for (const [kit, list] of Object.entries(BOARD_BOOST)) list.forEach(([text, ...ops], i) => Object.assign(SKILLS[kit][i], { boost: ops, boostText: text }));
/** Mô tả chiêu như nhân vật đang dùng thấy (kèm phần cộng thêm). */
const skillDesc = sk => (sk.boostText ? `${sk.desc} <b>${sk.boostText}</b>` : sk.desc);

/* Thao tác của 3 tướng khởi đầu (chiêu viết riêng trong battle.js) — chỉ để hiện thông số */
[[SKILLS.fire, [
  [['hit', 2.0], ['buff', 'pen', 0.3, 10], ['blast', '3–4', 3]],
  [['buff', 'pen', 0.4, 12], ['empower', 3], ['harvest', 0]],
  [['hit', 3.8], ['buff', 'pen', 0.45, 30], ['buff', 'atk', 0.3, 10], ['buff', 'crit', 0.2, 10], ['blast', '15–20', 2]]]],
 [SKILLS.ice, [
  [['hit', 2.4], ['drain', 15], ['blast', 2, 3]],
  [['heal', 0.2], ['buff', 'armor', 0.25, 12], ['harvest', 1]],
  [['hit', 5], ['buff', 'armor', 0.8, 10], ['buff', 'regen', 0.01, 10], ['buff', 'crit', 0.2, 10], ['blast', '5–7', 3]]]],
 [SKILLS.thunder, [
  [['hit', 1.9], ['buff', 'pen', 0.15, 10], ['buff', 'armor', 0.15, 10], ['paths', '2–3', '5–8']],
  [['shield', 3], ['harvest', 2]],
  [['multi', 4, 1.0], ['buff', 'pen', 0.5, 10], ['buff', 'armor', 0.5, 10], ['buff', 'crit', 0.2, 10], ['paths', '8–10', '6–10']]]],
].forEach(([list, ops]) => list.forEach((sk, i) => { if (!sk.ops) sk.info = ops[i]; }));

/* ----- Thông số cụ thể của chiêu, tính theo cấp và chỉ số hiện tại của tướng -----
   Sát thương đòn chiêu = Công × % chiêu × hệ số cấp × thưởng chiêu × (1 + ST chiêu) × hệ số chung, rồi mới trừ giáp đối thủ. */
const STAT_VN = { atk: 'Công', armor: 'Giáp', crit: 'Chí mạng', dodge: 'Né', pen: 'Xuyên giáp', regen: 'Hồi máu/giây' };
const TILE_VN = ['kiếm', 'tim', 'bát quái', 'vàng', 'sách'];
const pct = v => `${Math.round(v * 100)}%`;
/** n: 1/2/3 · st: chỉ số tướng (heroStats) · level: cấp tướng. Trả về mảng dòng chữ. */
function skillStats(sk, n, st, level) {
  const ops = sk && (sk.ops || sk.info) && [...(sk.ops || sk.info), ...(sk.boost || [])];   // gồm cả phần phá thêm trên bàn cờ
  if (!ops) return [];
  const lvK = skillPower(level), boost = BALANCE.skillBoost[n - 1], skillPct = 1 + (st.skill || 0) / 100;
  const K = lvK * boost * skillPct, per = mult => fmt(st.atk * mult * K * BALANCE.damage);
  const out = [`Hệ số chiêu ×${K.toFixed(2)} = cấp Lv${level} ×${lvK.toFixed(2)} · chiêu ${n} ×${boost} · ST chiêu ×${skillPct.toFixed(2)}`];
  for (const [kind, a, b, c] of ops) {
    if (kind === 'hit') out.push(`Đánh ${pct(a)} Công → ~${per(a)} sát thương (trước giáp)`);
    else if (kind === 'multi') out.push(`${a} đòn × ${pct(b)} Công → mỗi đòn ~${per(b)}, tổng ~${per(a * b)}`);
    else if (kind === 'leech') out.push(`Đánh hút máu ${pct(a)} Công → ~${per(a)}, hồi lại tối đa ${fmt(st.hp * 0.12)} máu`);
    else if (kind === 'dot') out.push(`Độc/thiêu ${pct(a)} Công mỗi giây trong ${b}s → ~${fmt(st.atk * a * lvK * BALANCE.damage)}/giây, tổng ~${fmt(st.atk * a * lvK * BALANCE.damage * b)} (xuyên giáp)`);
    else if (kind === 'stun') out.push(`Khống chế ${a}s (đối thủ không đi được)`);
    else if (kind === 'drain') out.push(`Rút ${a} năng lượng của đối thủ`);
    else if (kind === 'heal') out.push(`Hồi ${pct(a)} máu tối đa → ${fmt(st.hp * a)} máu`);
    else if (kind === 'buff') out.push(a === 'regen' ? `Hồi ${(b * 100).toFixed(1)}% máu mỗi giây trong ${c}s → ${fmt(st.hp * b)}/giây` : `+${pct(b)} ${STAT_VN[a] || a} trong ${c}s`);
    else if (kind === 'weaken') out.push(`Đối thủ giảm ${pct(a)} sát thương trong ${b}s`);
    else if (kind === 'shield') out.push(`Khiên ${a} đòn, mỗi đòn giảm ${pct(BALANCE.shieldCut)} sát thương`);
    else if (kind === 'empower') out.push(`${a} đòn kế tiếp mạnh ×1,5`);
    else if (kind === 'energy') out.push(`+${a} năng lượng`);
    else if (kind === 'cleanse') out.push('Xóa độc, hiệu ứng xấu và khống chế');
    else if (kind === 'sacrifice') out.push(`Tự mất ${pct(a)} máu tối đa (${fmt(st.hp * a)})`);
    else if (kind === 'blast') out.push(`Nổ ${a} vùng ${b}x${b} trên bàn cờ`);
    else if (kind === 'rows') out.push(`Quét ${a} hàng`);
    else if (kind === 'cols') out.push(`Quét ${a} cột`);
    else if (kind === 'diag') out.push('Quét 2 đường chéo');
    else if (kind === 'border') out.push('Quét viền bàn cờ');
    else if (kind === 'paths') out.push(`${a} tia sét, mỗi tia đi ${b} ô`);
    else if (kind === 'harvest') out.push(`Ăn hết mọi ô ${TILE_VN[a]}`);
    else if (kind === 'redden') out.push(`Biến ${a} ô thường thành ô ${TILE_VN[b]} đỏ (mạnh x2,8)`);
  }
  if (ops.some(o => ['blast', 'rows', 'cols', 'diag', 'border', 'paths', 'harvest'].includes(o[0])))
    out.push(`Ô bị chiêu phá tính 50% sức (ô kiếm: ~${fmt(st.atk * 0.3 * 0.5 * BALANCE.damage)}/ô, ô đỏ x2,8)`);
  return out;
}
/** Khối HTML thông số cho danh sách chiêu */
const skillStatsHTML = (sk, n, st, level) => `<span class="sk-stats">${skillStats(sk, n, st, level).map(t => `<i>${t}</i>`).join('')}</span>`;

/* Gợi ý cho máy khi chọn chiêu: est = hệ số sát thương ước lượng, save = chiêu giữ mạng, buff = chiêu cường hóa, panic = đại chiêu cứu mạng. */
const KIT_AI = {
  fire:    { est: [3.0, 4.0, 7.5], buff: 2 },
  ice:     { est: [2.4, 0, 4.8], save: 2, panic: 3 },
  thunder: { est: [2.6, 0, 6.5], save: 2 },
  phoenix: { est: [2.4, 0, 7.0], save: 2 },
  ember:   { est: [2.5, 0, 6.2], save: 2 },
  glacier: { est: [2.4, 0, 5.0], save: 2, panic: 3 },
  luna:    { est: [2.5, 0, 6.2], save: 2 },
  flash:   { est: [2.8, 0, 6.8], buff: 2, save: 2 },
  tempest: { est: [2.5, 0, 6.0], buff: 2, save: 2 },
  poison:  { est: [1.6, 2.6, 5.0], save: 2 },
  blossom: { est: [1.2, 0, 5.2], save: 2, panic: 3 },
  wind:    { est: [2.4, 0, 6.0], buff: 2 },
  swallow: { est: [2.4, 0, 5.8], buff: 2, save: 2 },
  dark:    { est: [2.4, 0, 7.0], save: 1, buff: 2 },
  crimson: { est: [2.2, 0, 7.4], save: 1 },
  light:   { est: [2.6, 0, 5.8], save: 2, panic: 3 },
  paladin: { est: [2.5, 0, 6.6], save: 2 },
  earth:   { est: [1.8, 0, 4.6], save: 2, panic: 2 },
  sand:    { est: [1.5, 0, 5.2], save: 2 },
  wood:    { est: [1.4, 0, 4.6], save: 2, panic: 3 },
  thorn:   { est: [2.3, 0, 5.8], buff: 2, save: 2 },
  metal:   { est: [2.4, 0, 6.2], save: 2 },
  blade:   { est: [2.4, 0, 7.4], buff: 2 },
  chaos:   { est: [2.4, 0, 8.6], save: 2, panic: 2 },
  genesis: { est: [2.5, 0, 6.8], save: 2, panic: 2 },
  void:    { est: [2.2, 0, 7.6], buff: 2, save: 2 },
};
const kitOf = u => u.kit || u.el;
