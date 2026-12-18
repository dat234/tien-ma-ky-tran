'use strict';
/* ===== BA HỆ MỚI: THỦY, TINH TÚ, U HỒN — và 6 nhân vật đi kèm =====
   Thủy: hồi máu, thanh tẩy, khống chế bằng sóng · Tinh Tú: chí mạng, năng lượng, mưa sao
   U Hồn: hút máu, rút năng lượng, nguyền yếu. Quái thuộc hệ nào dùng bộ chiêu trùng tên hệ. */

Object.assign(ELEMENTS, {
  water:  { name: 'Thủy', color: '#3aa8ff' },
  astral: { name: 'Tinh Tú', color: '#9aa8ff' },
  soul:   { name: 'U Hồn', color: '#6ff0d8' },
});

HERO('naiad',    'water',  'water',  'Lạc Thần',  'Thủy Tiên Lạc Thần',      '🌊', [1.12, 0.98, 1.06, 2]);
HERO('poseidon', 'tide',   'water',  'Poseidon',  'Hải Thần Tam Xoa Kích',   '🔱', [1.3, 1.04, 1.25, 2]);
HERO('ziwei',    'astral', 'astral', 'Tử Vi',     'Tử Vi Tinh Quân',         '🌠', [1.0, 1.14, 1.0, 12]);
HERO('merlin',   'arcane', 'astral', 'Merlin',    'Đại Pháp Sư Avalon',      '🔮', [0.96, 1.12, 0.96, 6]);
HERO('mengpo',   'soul',   'soul',   'Mạnh Bà',   'Vong Xuyên Dẫn Hồn Sứ',   '🏮', [1.08, 1.06, 1.02, 4]);
HERO('thanatos', 'reaper', 'soul',   'Thanatos',  'Tử Thần Minh Giới',       '💀', [1.1, 1.24, 1.0, 10]);

Object.assign(SKILLS, {
  water: [
    SK('Thủy Long Đạn', 'Rồng nước lao tới: đánh, rút 10 năng lượng, cuốn trôi 1 hàng.', [['hit', 1.8], ['drain', 10], ['rows', 1]]),
    SK('Thượng Thiện Nhược Thủy', 'Thanh tẩy, hồi 16% HP và hồi 1% mỗi giây 10s, biến 5 ô thành tim đỏ.', [['cleanse'], ['heal', 0.16], ['buff', 'regen', 0.01, 10], ['redden', 5, 1]]),
    SK('Thiên Hà Đảo Quyển', 'Dòng sông trời đổ ngược: đòn lớn, nhấn chìm 2s, đối thủ yếu 20% trong 8s, cuốn 3 hàng.', [['hit', 4.4], ['stun', 2], ['weaken', 0.2, 8], ['rows', 3]]),
  ],
  tide: [
    SK('Tam Xoa Kích', 'Ba nhát đinh ba, xuyên thủng một cột.', [['multi', 3, 0.8], ['cols', 1]]),
    SK('Hải Triều Hộ Thể', 'Khiên 3 đòn, tăng 40% giáp 12s, hồi 10% HP, sóng quét viền bàn.', [['shield', 3], ['buff', 'armor', 0.4, 12], ['heal', 0.1], ['border']]),
    SK('Kraken Thức Tỉnh', 'Thủy quái biển sâu: 6 đòn xúc tu, siết 2,5s, rút 30 năng lượng, nghiền 2 hàng 2 cột.', [['multi', 6, 0.85], ['stun', 2.5], ['drain', 30], ['rows', 2], ['cols', 2]]),
  ],
  astral: [
    SK('Tinh Quang Tiễn', '4 mũi tên sao, rơi xuống 3 vùng 2x2.', [['multi', 4, 0.55], ['blast', 3, 2]]),
    SK('Chu Thiên Tinh Đấu', 'Bày tinh trận: +30% chí mạng 10s, thêm 25 năng lượng, 2 đòn kế cường hóa.', [['buff', 'crit', 0.3, 10], ['energy', 25], ['empower', 2], ['diag']]),
    SK('Tinh Hà Trụy Lạc', 'Kéo cả dải ngân hà rơi xuống: phá giáp 40%, đòn hủy diệt, 6 vùng 3x3.', [['buff', 'pen', 0.4, 6], ['hit', 5.2], ['blast', 6, 3]]),
  ],
  arcane: [
    SK('Bí Thuật Phi Đạn', '3 phi đạn ma pháp, đối thủ yếu 12% trong 6s, một tia ma lực chạy trên bàn.', [['multi', 3, 0.75], ['weaken', 0.12, 6], ['paths', 1, 7]]),
    SK('Thời Không Ngưng Đọng', 'Dừng thời gian: đối thủ đứng im 2,5s, khiên 2 đòn, thêm 15 năng lượng.', [['stun', 2.5], ['shield', 2], ['energy', 15]]),
    SK('Ma Pháp Cấm Chú', 'Cấm chú cổ: đòn lớn, rút 45 năng lượng, thiêu ma hỏa 6s, nổ 2 vùng 4x4.', [['hit', 4.8], ['drain', 45], ['dot', 0.2, 6], ['diag'], ['blast', 2, 4]]),
  ],
  soul: [
    SK('Câu Hồn Tác', 'Xích câu hồn: đánh hút máu, rút 15 năng lượng, kéo 1 cột.', [['leech', 1.8], ['drain', 15], ['cols', 1]]),
    SK('Vong Xuyên Thang', 'Bát canh quên lãng: hồi 20% HP, thanh tẩy, đối thủ yếu 20% trong 8s, 6 ô thành tim.', [['heal', 0.2], ['cleanse'], ['weaken', 0.2, 8], ['redden', 6, 1]]),
    SK('Bách Quỷ Dạ Hành', 'Trăm quỷ đi đêm: 8 đòn hút máu, nguyền 8s, 4 bóng ma chạy khắp bàn.', [['multi', 8, 0.6], ['leech', 1.5], ['dot', 0.18, 8], ['paths', 4, 8]]),
  ],
  reaper: [
    SK('Tử Liêm Trảm', 'Lưỡi hái chém chéo: đánh và mục rữa 5s.', [['hit', 2.2], ['dot', 0.12, 5], ['diag']]),
    SK('Minh Giới Khế Ước', 'Khế ước với cõi chết: +35% sát thương và +25% chí mạng 10s, 2 đòn kế cường hóa.', [['buff', 'atk', 0.35, 10], ['buff', 'crit', 0.25, 10], ['empower', 2], ['harvest', 0]]),
    SK('Thẩm Phán Tử Vong', 'Phán quyết cuối cùng: đòn chí tử, hút máu, choáng 1,5s, xẻ 3 cột.', [['hit', 6.0], ['leech', 2.0], ['stun', 1.5], ['cols', 3]]),
  ],
});

Object.assign(BOARD_BOOST, {
  water:  [['Sóng dữ cuốn thêm 1 hàng.', ['rows', 1]], ['Hồi thêm 5% HP, nước rửa 2 vùng 3x3.', ['heal', 0.05], ['blast', 2, 3]], ['Hồng thủy phá thêm một vùng 5x5.', ['blast', 1, 5]]],
  tide:   [['Sóng đinh ba phá thêm 1 cột.', ['cols', 1]], ['Khiên thêm 1 đòn.', ['shield', 1]], ['Xúc tu phá thêm 2 vùng 3x3.', ['blast', 2, 3]]],
  astral: [['Thêm 2 vùng sao rơi 2x2.', ['blast', 2, 2]], ['Thêm 10 năng lượng.', ['energy', 10]], ['Sao băng mẹ phá một vùng 5x5.', ['blast', 1, 5]]],
  arcane: [['Thêm một tia ma lực.', ['paths', 1, 7]], ['Pháp trận quét viền bàn.', ['border']], ['Cấm chú phá thêm 2 hàng.', ['rows', 2]]],
  soul:   [['Rút thêm 5 năng lượng, quỷ hỏa phá 1 vùng 3x3.', ['drain', 5], ['blast', 1, 3]], ['Hồi thêm 4% HP, quét đường chéo.', ['heal', 0.04], ['diag']], ['Thêm 2 bóng ma.', ['paths', 2, 8]]],
  reaper: [['Lưỡi hái gặt thêm một vùng 3x3.', ['blast', 1, 3]], ['Gặt thêm toàn bộ bát quái.', ['harvest', 2]], ['Lưỡi hái quét thêm 2 hàng.', ['rows', 2]]],
});
for (const kit of ['water', 'tide', 'astral', 'arcane', 'soul', 'reaper'])
  BOARD_BOOST[kit].forEach(([text, ...ops], i) => Object.assign(SKILLS[kit][i], { boost: ops, boostText: text }));

Object.assign(KIT_AI, {
  water:  { est: [1.8, 0, 4.4], save: 2 },
  tide:   { est: [2.4, 0, 5.8], save: 2 },
  astral: { est: [2.2, 0, 5.4], buff: 2 },
  arcane: { est: [2.25, 0, 5.2], save: 2 },
  soul:   { est: [1.8, 0, 5.0], save: 2 },
  reaper: { est: [2.2, 0, 6.6], buff: 2 },
});

/* Chen tướng mới vào con đường thu thập theo cấp mở; sao của tướng cũ giữ nguyên. */
[
  ['naiad',    1.08, { lv: 50,  gold: heroGold(50),  tokens: 25 }],
  ['merlin',   1.15, { lv: 92,  gold: heroGold(92),  tokens: 90 }],
  ['mengpo',   1.2,  { lv: 112, gold: heroGold(112), tokens: 130 }],
  ['poseidon', 1.22, { lv: 136, gold: heroGold(136), tokens: 180 }],
  ['ziwei',    1.18, { lv: 172, gold: heroGold(172), tokens: 320 }],
  ['thanatos', 1.2,  { lv: 192, gold: heroGold(192), tokens: 450 }],
].forEach(([id, grade, how]) => {
  const h = HEROES[id];
  h.mod.hp *= grade; h.mod.atk *= grade; h.recruit = how;
  h.stars = how.lv >= 150 ? 5 : how.lv >= 100 ? 4 : 3;
  const at = HERO_PATH.findIndex(([, , w]) => typeof w === 'object' && w.lv > how.lv);
  HERO_PATH.splice(at < 0 ? HERO_PATH.length : at, 0, [id, grade, how]);
});
HERO_PATH.forEach(([id], order) => { HEROES[id].order = order; });
