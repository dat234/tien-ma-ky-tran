'use strict';
/* ===== TRANG BỊ: 7 phẩm, 6 loại vũ khí, hàng trăm món, nội tại và các bộ =====
   Mã món: `${slot}_${phẩm}_${số}`; đồ bộ: `set_${bộ}_${slot}`. */

const TIERS = [
  { name: 'Phàm Phẩm', color: '#c9ced8', lv: 0,   mult: 1 },
  { name: 'Linh Phẩm', color: '#55e68c', lv: 30,  mult: 1.12 },
  { name: 'Bảo Phẩm',  color: '#45b6ff', lv: 60,  mult: 1.25 },
  { name: 'Tiên Phẩm', color: '#c77dff', lv: 90,  mult: 1.4 },
  { name: 'Thần Phẩm', color: '#ffa53d', lv: 120, mult: 1.55 },
  { name: 'Thánh Phẩm', color: '#ff6b5a', lv: 150, mult: 1.7 },
  { name: 'Chí Tôn',   color: '#ff4fd0', lv: 165, mult: 2.1 },
  { name: 'Đế Phẩm',   color: '#ffd23a', lv: 180, mult: 1.85 },
  { name: 'Thiên Đạo', color: '#5affea', lv: 210, mult: 2.0 },
  { name: 'Hồng Mông', color: '#ff8a3a', lv: 240, mult: 2.15 },
  { name: 'Vĩnh Hằng', color: '#fffbe0', lv: 270, mult: 2.35 },
  { name: 'Hỗn Nguyên', color: '#ff7af5', lv: 300, mult: 2.6 },
  { name: 'Sáng Thế',   color: '#ffffff', lv: 250, mult: 3.3 },   // chỉ 5 bộ Sáng Thế (siêu hiếm, mặc từ Lv250)
];
/* Phẩm đồ thường: mỗi 30 cấp một mốc (0, 30, … 300). Phẩm 6 (Chí Tôn) chỉ có ở các bộ. */
const normalTier = lv => { const k = Math.min(10, Math.floor(Math.max(0, lv) / 30)); return k <= 5 ? k : k + 1; };
const NORMAL_TIERS = [0, 1, 2, 3, 4, 5, 7, 8, 9, 10, 11];
/** Cấp tối thiểu của một món (bộ có thể ghi cấp riêng). */
const tierLv = d => (d.lv != null ? d.lv : TIERS[d.tier].lv);

/* Loại vũ khí: hệ số chỉ số và chỉ số riêng của loại. */
const WEAPONS = {
  sword: { name: 'Kiếm', atk: 1, pen: 1, crit: 1 },
  bow:   { name: 'Cung', atk: 0.92, pen: 0.8, crit: 1.7, extra: t => ({ critDmg: 12 + t * 6 }) },
  saber: { name: 'Đao', atk: 1.2, pen: 0.8, crit: 0.8 },
  spear: { name: 'Thương', atk: 0.95, pen: 1.9, crit: 0.8 },
  fist:  { name: 'Quyền Sáo', atk: 0.9, pen: 1, crit: 1.2, extra: (t, m) => ({ hp: 90 * m }) },
  staff: { name: 'Trượng', atk: 0.95, pen: 1, crit: 0.9, extra: t => ({ skill: 8 + t * 3 }) },
  // loại mới (mã món riêng để không đụng mã cũ)
  fan:    { name: 'Phiến', atk: 0.9, pen: 0.9, crit: 1.35, extra: t => ({ enRegen: 0.4 + t * 0.12 }) },
  scythe: { name: 'Liêm Đao', atk: 1.12, pen: 1.3, crit: 0.85, extra: t => ({ lifesteal: 1 + t * 0.4 }) },
  tome:   { name: 'Ma Thư', atk: 0.85, pen: 1.1, crit: 1, extra: t => ({ skill: 10 + t * 4 }) },
};
const NEW_KINDS = ['fan', 'scythe', 'tome'];

/** Chỉ số gốc một món đồ: theo loại, phẩm và cấp của món đồ. */
function itemBase(slot, tier, lv) {
  const m = growth(lv) * TIERS[tier].mult;
  switch (slot) {
    case 'sword': return { atk: 12 * m, pen: 3 * m, crit: 3 + tier * 1.2 };
    case 'armor': return { hp: 300 * m, regen: 1.8 * m, armor: 8 * m };
    case 'pants': return { crit: 3 + tier * 1.5, hp: 180 * m };
    case 'ring':  return { crit: 2 + tier * 1.2, critDmg: 10 + tier * 8, enRegen: 0.5 + tier * 0.22 };
  }
}

/* Dòng đồ theo phẩm: [tên, màu sáng, màu đậm, màu nhấn]. Phẩm càng cao càng nhiều dòng. */
const LINES = [
  [['Mộc', '#e8c99a', '#6b4a2a', '#b9a58a'], ['Thiết', '#e9ecf2', '#59606e', '#aab4c8']],
  [['Thanh Phong', '#d6ffe4', '#1f8f52', '#8fe86b'], ['Xích Đồng', '#ffd9b8', '#9a4a1c', '#ffb066'], ['Bạch Lộc', '#ffffff', '#6f86a8', '#bfe6ff']],
  [['Hàn Thiết', '#d8f0ff', '#1666b8', '#58d0ff'], ['Xích Diễm', '#ffd0b0', '#b3240f', '#ff7a2b'], ['Long Cốt', '#fff6dd', '#7a6a45', '#ffe08a'],
    ['U Minh', '#d9c8ff', '#2b1a52', '#8f6bff'], ['Ngân Nguyệt', '#f4f8ff', '#5566a0', '#a9c4ff']],
  [['Tử Điện', '#f1ddff', '#6b28b0', '#e08bff'], ['Phượng Hỏa', '#ffe3a8', '#c2370c', '#ffd24a'], ['Nguyệt Hoa', '#eafcff', '#2a7a96', '#8ff4ff'],
    ['Bích Lạc', '#dcffe9', '#0f7a6b', '#4fffc8'], ['Huyền Băng', '#e6f4ff', '#23408f', '#7fb4ff'], ['Kim Cang', '#fff3c4', '#8a6a10', '#ffe23a']],
  [['Hiên Viên', '#fff1c4', '#c2670c', '#ffd24a'], ['Valkyrie', '#ffffff', '#4a6fc0', '#ffe9a0'], ['Ma Long', '#ffc4d0', '#5a0d24', '#ff3d6a'],
    ['Cửu U', '#cdbcff', '#180c38', '#9a4fff'], ['Thái Âm', '#e8fbff', '#14305e', '#6fe8ff'], ['Phần Thiên', '#ffe0a0', '#8a1500', '#ff5a1f']],
  [['Hỗn Độn', '#f0d8ff', '#25103f', '#ff5ad0'], ['Thần Hoàng', '#fff8d8', '#a85a00', '#ffcf3a'], ['Lôi Đế', '#e8e0ff', '#2a1a8a', '#8f9bff'],
    ['Thánh Quang', '#ffffff', '#b08a30', '#fff29a'], ['Tinh Hà', '#d8f8ff', '#0a1a50', '#5affea'], ['Huyết Hải', '#ffd0d0', '#6a0010', '#ff2a3a']],
  [],   // Chí Tôn: chỉ có đồ bộ
  [['Đế Vương', '#fff6c8', '#8a5a00', '#ffd23a'], ['Long Uyên', '#d8f4ff', '#0a3a6a', '#5ad0ff'], ['Bạch Hổ', '#ffffff', '#5a5a6a', '#e8e8ff'],
    ['Chu Tước', '#ffe0c0', '#a81a0a', '#ff7a2a'], ['Huyền Vũ', '#d8ffe8', '#0a4a3a', '#3affb0'], ['Kỳ Lân', '#fff0d0', '#a8601a', '#ffb84a']],
  [['Thiên Đạo', '#ffffff', '#3a5a8a', '#9ad8ff'], ['Luân Hồi', '#e8d8ff', '#2a1a5a', '#b88aff'], ['Nhật Nguyệt', '#fff8d8', '#6a3a8a', '#ffd86a'],
    ['Thiên Cơ', '#e0fff8', '#0a5a5a', '#5affe0'], ['Tịch Diệt', '#f0e0e0', '#3a0a14', '#ff5a6a'], ['Càn Khôn', '#fff4e0', '#5a3a1a', '#ffcf7a']],
  [['Hồng Mông', '#fff0e0', '#5a1a3a', '#ff8a5a'], ['Thái Sơ', '#ffffff', '#3a2a6a', '#d8b0ff'], ['Bàn Cổ', '#ffe8c0', '#5a2a0a', '#ffa84a'],
    ['Tạo Hóa', '#e8fff0', '#1a5a3a', '#7affb8'], ['Hư Vô', '#e0e0ff', '#0a0a2a', '#8a8aff'], ['Thần Ma', '#ffd8e8', '#4a0a2a', '#ff4a9a']],
  [['Vĩnh Hằng', '#ffffff', '#6a4a1a', '#fff2a0'], ['Bất Diệt', '#fff0f8', '#4a1a5a', '#ff9ae8'], ['Vô Cực', '#f0f8ff', '#1a2a5a', '#a0e0ff'],
    ['Thiên Địa', '#fffbe8', '#3a4a1a', '#d8ff7a'], ['Chư Thiên', '#ffffff', '#5a1a1a', '#ff9a7a'], ['Vạn Cổ', '#f8f0ff', '#2a1a4a', '#e8c8ff']],
  [['Hỗn Nguyên', '#fff0ff', '#3a0a4a', '#ff7af5'], ['Thái Cực', '#ffffff', '#1a1a1a', '#e8e8ff'], ['Khai Thiên', '#fff4d8', '#6a2a00', '#ffb03a'],
    ['Vô Lượng', '#e8fff8', '#0a3a4a', '#7affe8'], ['Thần Đế', '#fff8c8', '#5a3a00', '#ffe23a'], ['Diệt Thế', '#ffe0e8', '#4a0012', '#ff3a6a']],
];
const SLOT_NOUNS = { armor: ['Khải', 'Bào'], pants: ['Khố', 'Chiến Ngoa'], ring: ['Giới', 'Ngọc Bội'] };
const SLOT_NOUNS2 = { armor: ['Chiến Giáp', 'Pháp Y'], pants: ['Hộ Thối', 'Vân Ngoa'], ring: ['Hộ Phù', 'Pháp Giới'] };

/* ----- Nội tại (từ Bảo Phẩm Lv40): [tên, mô tả, giá trị ở phẩm Bảo] ----- */
const PERKS = {
  lifesteal:   ['Hút Huyết', v => `Hồi ${v}% sát thương gây ra`, 4],
  wound:       ['Trọng Thương', v => `Giảm ${v}% hồi máu của đối thủ trong 4s`, 30],
  burn:        ['Thiêu Đốt', v => `Đòn đánh đốt ${v}% máu tối đa đối thủ mỗi giây trong 3s`, 1.2],
  execute:     ['Đoạt Mệnh', v => `+${v}% sát thương lên đối thủ dưới 30% máu`, 15],
  pierce:      ['Phá Giáp', v => `Bỏ qua thêm ${v}% giáp`, 8],
  combo:       ['Liên Kích', v => `${v}% cơ hội đánh thêm một đòn nửa sát thương`, 10],
  shock:       ['Chấn Hồn', v => `${v}% cơ hội đánh tan 10 năng lượng đối thủ`, 12],
  block:       ['Đỡ Đòn', v => `${v}% cơ hội đỡ nửa sát thương`, 12],
  thorns:      ['Phản Thương', v => `Dội lại ${v}% sát thương phải chịu`, 6],
  guard:       ['Hộ Thể', v => `Dưới 35% máu dựng khiên ${v} đòn (1 lần mỗi trận)`, 2],
  vitality:    ['Sinh Cơ', v => `Hồi ${v}% máu tối đa mỗi giây`, 0.3],
  dodge:       ['Thân Pháp', v => `Né ${v}% đòn`, 4],
  tenacity:    ['Kiên Cường', v => `Giảm ${v}% thời gian khống chế và sát thương độc`, 25],
  energize:    ['Tụ Linh', v => `+${v}% năng lượng ăn được`, 12],
  undying:     ['Bất Khuất', v => `Đòn chí tử để lại và hồi ${v}% máu (1 lần mỗi trận)`, 12],
  startEnergy: ['Tiên Cơ', v => `Vào trận có sẵn ${v} năng lượng`, 18],
  skill:       ['Thiên Phú', v => `+${v}% sát thương kỹ năng`, 8],
  critheal:    ['Huyết Nguyệt', v => `Chí mạng hồi ${v}% máu tối đa`, 1.2],
  greed:       ['Tài Lộc', v => `+${v}% vàng nhận được`, 12],
  // nội tại riêng của các bộ Chí Tôn
  swordrain:   ['Vạn Kiếm Quy Tông', v => `Mỗi lần tung chiêu, ${v} phi kiếm đánh thêm`, 6],
  sunpierce:   ['Xuyên Nhật', () => 'Đòn chí mạng bỏ qua toàn bộ giáp', 1],
  sunder:      ['Phá Trận', v => `Mỗi đòn trúng bào ${v}% giáp đối thủ, cộng dồn tới 60%`, 3],
  bloodwar:    ['Huyết Chiến', v => `Dưới 50% máu: +${v}% sát thương và hút máu 8%`, 40],
  // nội tại riêng của các bộ Vĩnh Hằng
  eternity:    ['Vĩnh Hằng Bất Diệt', v => `Đòn chí tử để lại và hồi ${v}% máu (2 lần mỗi trận)`, 30],
  starfall:    ['Tinh Vẫn', v => `Mỗi lần tung chiêu, ${v} sao băng giáng xuống đối thủ`, 4],
  timewarp:    ['Nghịch Chuyển Thời Không', v => `Tung chiêu hoàn lại ${v}% năng lượng`, 25],
  soulreap:    ['Thu Hồn', v => `Mỗi đòn trúng hồi ${v} năng lượng; hạ địch hồi 20% máu`, 2],
  tidal:       ['Hải Triều', v => `Mỗi 5 giây được khiên 1 đòn và hồi ${v}% máu`, 3],
  dragonsoul:  ['Long Hồn', v => `+${v}% sát thương và +${v}% giảm sát thương khi máu trên 70%`, 20],
};
const SLOT_PERKS = {
  sword: ['lifesteal', 'wound', 'burn', 'execute', 'pierce', 'combo', 'shock'],
  armor: ['block', 'thorns', 'guard', 'vitality'],
  pants: ['dodge', 'tenacity', 'energize', 'undying'],
  ring:  ['startEnergy', 'skill', 'critheal', 'greed'],
};
/** Giá trị nội tại: phẩm và phẩm chất càng cao càng mạnh. */
/* Trần của đặc quyền để không món nào khoá chết đối thủ. */
const PERK_CAP = { wound: 65, block: 30, combo: 30, shock: 35, pierce: 22, burn: 3, execute: 45 };
function perkValue(id, tier, quality) {
  if (id === 'guard') return 2 + (tier >= 4 ? 1 : 0);
  const v = Math.min(PERK_CAP[id] || Infinity, PERKS[id][2] * (1 + 0.3 * Math.max(0, tier - 2)) * (1 + 0.12 * quality));
  return +v.toFixed(v < 5 ? 1 : 0);
}
const perkText = (id, v) => `${PERKS[id][0]}: ${PERKS[id][1](v)}`;

/* ----- Các bộ: 5 bộ Chí Tôn Lv165 (đứng đầu danh sách) và 6 bộ Lv120–164 ----- */
const SET = (name, tier, weapon, pal, two, perks, pieces, stat = null) => ({ name, tier, weapon, pal, two, perks, pieces, stat, supreme: tier === 6 });
/* Bộ Vĩnh Hằng: mặc được từ Lv270 (Thần Giới). */
const ETERNAL = (name, weapon, pal, two, perks, pieces, stat) => ({ ...SET(name, 10, weapon, pal, two, perks, pieces, stat), supreme: true, eternal: true, lv: 270 });
/* Bộ Sáng Thế: phẩm cao nhất game (trên cả Hỗn Nguyên), mặc từ Lv250, cực kỳ hiếm. */
const GENESIS = (name, weapon, pal, two, perks, pieces, stat) => ({ ...SET(name, 12, weapon, pal, two, perks, pieces, stat), supreme: true, genesis: true, lv: 250 });
const SETS = [
  SET('Tru Tiên Kiếm Trận', 6, 'sword', ['#fff2f2', '#a8102c', '#ff4f6d'], { atkPct: 15 }, { swordrain: 6 }, ['Tru Tiên Kiếm', 'Lục Tiên Bào', 'Hãm Tiên Khố', 'Tuyệt Tiên Giới'], 'atk'),
  SET('Hậu Nghệ Xuyên Nhật', 6, 'bow', ['#fff6c8', '#b36200', '#ffd23a'], { critDmg: 35 }, { sunpierce: 1 }, ['Xạ Nhật Thần Cung', 'Kim Ô Vũ Y', 'Kim Ô Khố', 'Thái Dương Giới'], 'crit'),
  SET('Bá Vương Phá Trận', 6, 'spear', ['#e5c8ff', '#3a0f6b', '#c04fff'], { penPct: 25 }, { sunder: 4 }, ['Bá Vương Thương', 'Bá Vương Khải', 'Bá Vương Khố', 'Bá Vương Giới'], 'pen'),
  SET('Tu La Huyết Chiến', 6, 'saber', ['#ffd0a0', '#7a0a20', '#ff7a2b'], { hpPct: 15 }, { bloodwar: 40 }, ['Tu La Ma Đao', 'Tu La Chiến Giáp', 'Tu La Chiến Khố', 'Tu La Huyết Giới'], 'hp'),
  SET('Chiến Thần Bất Hoại', 6, 'fist', ['#dff6ff', '#0f5b6b', '#4fffd0'], { armorPct: 20 }, { thorns: 20, block: 25 }, ['Chiến Thần Quyền Sáo', 'Bất Hoại Kim Thân', 'Bất Hoại Hộ Thối', 'Bất Hoại Giới'], 'armor'),
  SET('Xích Diễm Chiến Hồn', 4, 'saber', ['#ffd0b0', '#9a1c0c', '#ff6a1f'], { atkPct: 10 }, { burn: 2.5 }, ['Xích Diễm Hồn Đao', 'Xích Diễm Hồn Khải', 'Xích Diễm Hồn Khố', 'Xích Diễm Hồn Giới']),
  SET('Hàn Nguyệt Tiên Tử', 4, 'bow', ['#eafcff', '#1d5f9e', '#7fe0ff'], { armorPct: 14 }, { wound: 50, block: 15 }, ['Hàn Nguyệt Cung', 'Hàn Nguyệt Y', 'Hàn Nguyệt Khố', 'Hàn Nguyệt Giới']),
  SET('Phong Lôi Du Hiệp', 4, 'spear', ['#e8e0ff', '#46309a', '#b9a0ff'], { enRegen: 1 }, { energize: 30 }, ['Phong Lôi Thương', 'Phong Lôi Bào', 'Phong Lôi Ngoa', 'Phong Lôi Bội']),
  SET('Cửu U Minh Chủ', 5, 'staff', ['#d9c8ff', '#14082e', '#a45bff'], { skill: 15 }, { lifesteal: 10, wound: 40 }, ['Cửu U Trượng', 'Minh Chủ Bào', 'Minh Chủ Khố', 'Minh Chủ Giới']),
  SET('Thái Dương Thần Quân', 5, 'sword', ['#fff8d8', '#b04a00', '#ffcf3a'], { critDmg: 30 }, { combo: 25 }, ['Thái Dương Kiếm', 'Thần Quân Khải', 'Thần Quân Khố', 'Thần Quân Giới']),
  SET('Bất Động Minh Vương', 5, 'fist', ['#d8fff0', '#0f6b52', '#35e0a0'], { hpPct: 16 }, { guard: 4, thorns: 15 }, ['Minh Vương Quyền', 'Minh Vương Giáp', 'Minh Vương Hộ Thối', 'Minh Vương Niệm Châu']),
  /* ----- Vĩnh Hằng (Lv180+): mạnh nhất game ----- */
  ETERNAL('Vĩnh Hằng Thiên Đế', 'sword', ['#ffffff', '#8a6a10', '#fff2a0'], { atkPct: 22, hpPct: 10 }, { eternity: 30, swordrain: 8 }, ['Thiên Đế Kiếm', 'Thiên Đế Long Bào', 'Thiên Đế Ngự Khố', 'Thiên Đế Ấn Giới'], 'atk'),
  ETERNAL('Tinh Thần Vĩnh Dạ', 'tome', ['#f0f0ff', '#1a1a5a', '#9aa8ff'], { skill: 30, critDmg: 40 }, { starfall: 4, timewarp: 25 }, ['Tinh Thần Ma Thư', 'Vĩnh Dạ Tinh Bào', 'Vĩnh Dạ Tinh Khố', 'Vĩnh Dạ Tinh Giới'], 'crit'),
  ETERNAL('Minh Vương Thu Hồn', 'scythe', ['#e0fff8', '#0a3a3a', '#6ff0d8'], { lifesteal: 6, atkPct: 15 }, { soulreap: 2, wound: 60 }, ['Thu Hồn Liêm Đao', 'Minh Phủ Hắc Bào', 'Minh Phủ Hộ Thối', 'Luân Hồi Giới'], 'atk'),
  ETERNAL('Hải Hoàng Bất Tử', 'spear', ['#e0f4ff', '#0a2a6a', '#3aa8ff'], { hpPct: 25, armorPct: 20 }, { tidal: 3, block: 25 }, ['Hải Hoàng Tam Xoa Kích', 'Hải Hoàng Long Lân Giáp', 'Hải Hoàng Ngư Lân Khố', 'Hải Hoàng Trân Châu'], 'hp'),
  ETERNAL('Tổ Long Khai Thiên', 'saber', ['#fff0d0', '#6a1a00', '#ffb84a'], { atkPct: 18, penPct: 25 }, { dragonsoul: 20, sunder: 4 }, ['Tổ Long Khai Thiên Đao', 'Tổ Long Lân Giáp', 'Tổ Long Chiến Khố', 'Tổ Long Châu'], 'pen'),
  ETERNAL('Thái Cực Vô Cực', 'fan', ['#ffffff', '#1a1030', '#e38bff'], { enRegen: 2, critDmg: 30 }, { timewarp: 20, energize: 40 }, ['Thái Cực Âm Dương Phiến', 'Vô Cực Đạo Bào', 'Vô Cực Vân Ngoa', 'Hỗn Nguyên Châu'], 'crit'),
  ETERNAL('Thánh Linh Thiên Sứ', 'bow', ['#fffbe8', '#8a6a3a', '#fff29a'], { critDmg: 45, hpPct: 12 }, { sunpierce: 1, eternity: 20 }, ['Thánh Linh Cung', 'Thiên Sứ Lục Dực Giáp', 'Thiên Sứ Thánh Khố', 'Thánh Linh Giới'], 'crit'),
  ETERNAL('Bàn Cổ Bất Hoại', 'fist', ['#fff4e0', '#4a2a0a', '#ffa84a'], { armorPct: 30, hpPct: 18 }, { thorns: 25, guard: 4, dragonsoul: 12 }, ['Bàn Cổ Quyền Sáo', 'Bàn Cổ Kim Thân', 'Bàn Cổ Hộ Thối', 'Bàn Cổ Thần Ấn'], 'armor'),
  /* ----- Sáng Thế (Lv250+): 5 bộ siêu hiếm, mạnh hơn mọi thứ ----- */
  GENESIS('Sáng Thế Thần Hoàng', 'sword', ['#ffffff', '#b08a10', '#fff6b0'], { atkPct: 32, hpPct: 16 }, { eternity: 45, swordrain: 12, dragonsoul: 25 }, ['Sáng Thế Thần Hoàng Kiếm', 'Thần Hoàng Cửu Long Bào', 'Thần Hoàng Ngự Thiên Khố', 'Thần Hoàng Sáng Thế Ấn'], 'atk'),
  GENESIS('Vạn Giới Tinh Chủ', 'tome', ['#f4f0ff', '#20105a', '#c8b8ff'], { skill: 45, critDmg: 60 }, { starfall: 7, timewarp: 35, energize: 45 }, ['Vạn Giới Tinh Đồ', 'Tinh Chủ Ngân Hà Bào', 'Tinh Chủ Tinh Vân Khố', 'Tinh Chủ Vạn Giới Giới'], 'crit'),
  GENESIS('Luân Hồi Đế Tôn', 'scythe', ['#fff0f4', '#4a0a2a', '#ff8ac0'], { lifesteal: 10, atkPct: 25 }, { soulreap: 3, wound: 65, bloodwar: 55 }, ['Luân Hồi Diệt Thế Liêm', 'Đế Tôn Lục Đạo Bào', 'Đế Tôn Hoàng Tuyền Khố', 'Đế Tôn Luân Hồi Bàn'], 'atk'),
  GENESIS('Thái Sơ Bất Diệt', 'fist', ['#fffaf0', '#5a3a0a', '#ffd080'], { armorPct: 42, hpPct: 30 }, { thorns: 35, guard: 5, tidal: 5, block: 30 }, ['Thái Sơ Khai Thiên Quyền', 'Bất Diệt Hỗn Độn Thân', 'Bất Diệt Vạn Kiếp Khố', 'Thái Sơ Bất Diệt Ấn'], 'armor'),
  GENESIS('Đại Đạo Vô Song', 'bow', ['#f0fff8', '#0a4a3a', '#8affd8'], { critDmg: 60, penPct: 38 }, { sunpierce: 1, sunder: 6, combo: 30 }, ['Đại Đạo Phá Thiên Cung', 'Vô Song Thiên Y', 'Vô Song Lăng Vân Khố', 'Đại Đạo Vô Song Giới'], 'pen'),
];
const setBonusText = s => [
  `2 món: ${Object.entries(s.two).map(([k, v]) => `${STAT_NAMES[k].replace(/ %$/, '')} +${v}${PERCENT_STATS.has(k) ? '%' : ''}`).join(', ')}`,
  `4 món: ${s.stat ? `x2 ${STAT_NAMES[s.stat]}${s.stat === 'crit' ? ' (dư trên 100% thành ST chí mạng)' : ''} · ` : ''}${Object.entries(s.perks).map(([k, v]) => perkText(k, v)).join(' · ')}`,
];

const ITEMS = {};
(function buildItems() {
  /** Số "ngẫu nhiên" cố định theo mã món để mỗi món lệch chỉ số khác nhau. */
  const noise = (a, b) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };
  const kinds = Object.keys(WEAPONS);
  for (const slot of Object.keys(SLOTS)) {
    LINES.forEach((lines, tier) => {
      const perLine = slot === 'sword' ? kinds.length : 2;
      lines.forEach(([line, ...pal], li) => {
        for (let n = 0; n < perLine; n++) {
          const v = li * perLine + n, id = `${slot}_${tier}_${v}`;
          const wtype = slot === 'sword' ? kinds[n] : null;
          const name = `${line} ${slot === 'sword' ? WEAPONS[wtype].name : SLOT_NOUNS[slot][n]}`;
          const seed = noise(v + 1, tier * 10 + slot.length);
          const bias = {};
          Object.keys(itemBase(slot, 0, 1)).forEach((k, i) => { bias[k] = (li ? 1.05 : 0.95) + noise(v + i * 7, tier + slot.length) * (li ? 0.3 : 0.1); });
          // từ Lv40, đồ không bán ngoài shop đều có nội tại
          const list = SLOT_PERKS[slot];
          const perk = tier >= 2 && li > 0 ? list[(li * 3 + n + tier + Math.floor(seed * 2)) % list.length] : null;
          ITEMS[id] = { id, slot, tier, name, bias, pal, wtype, shape: slot === 'sword' ? li % 3 : (li * 2 + n) % 5, perk, dropOnly: li > 0, set: null, line, fam: `${tier}_${li}` };
        }
        // thêm chủng loại: 3 loại vũ khí mới, 2 kiểu giáp/quần/nhẫn mới (luôn chỉ rơi, có nội tại từ Bảo Phẩm)
        const extra = slot === 'sword' ? NEW_KINDS : SLOT_NOUNS2[slot];
        extra.forEach((noun, n) => {
          const id = `${slot}_${tier}_x${li}_${n}`, wtype = slot === 'sword' ? noun : null;
          const bias = {};
          Object.keys(itemBase(slot, 0, 1)).forEach((k, i) => { bias[k] = 1.02 + noise(li * 5 + n + i * 3, tier + 40) * 0.3; });
          const list = SLOT_PERKS[slot];
          const perk = tier >= 2 ? list[(li * 2 + n * 3 + tier + 1) % list.length] : null;
          ITEMS[id] = { id, slot, tier, name: `${line} ${slot === 'sword' ? WEAPONS[noun].name : noun}`, bias, pal, wtype,
            shape: slot === 'sword' ? (li + n) % 3 : (li * 3 + n + 1) % 5, perk, dropOnly: true, set: null, line, fam: `${tier}_${li}` };
        });
      });
    });
  }
  SETS.forEach((set, i) => {
    Object.keys(SLOTS).forEach((slot, n) => {
      const id = `set_${i}_${slot}`;
      const bias = {};
      for (const k of Object.keys(itemBase(slot, 0, 1))) bias[k] = k === set.stat ? 1.35 : 1.15;
      const list = SLOT_PERKS[slot];
      ITEMS[id] = { id, slot, tier: set.tier, name: set.pieces[n], bias, pal: set.pal, wtype: slot === 'sword' ? set.weapon : null,
        shape: (i + n) % (slot === 'sword' ? 3 : 5), perk: list[(i + n) % list.length], dropOnly: true, set: i,
        supreme: !!set.supreme, eternal: !!set.eternal, genesis: !!set.genesis, lv: set.lv };
    });
  });
})();
const slotName = d => (d.wtype ? WEAPONS[d.wtype].name : SLOTS[d.slot].name);
