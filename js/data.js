'use strict';
/* ===== DỮ LIỆU GAME: hệ, tướng, kỹ năng, trang bị, quái, cân bằng ===== */

const ELEMENTS = {
  fire:    { name: 'Hỏa', icon: '🔥', color: '#ff6a2b' },
  ice:     { name: 'Băng', icon: '❄️', color: '#5fd8ff' },
  thunder: { name: 'Lôi', icon: '⚡', color: '#c58bff' },
};

const SKILL_COST = [35, 65, 100];
/** Năng lượng tối đa và thời gian hồi chiêu (giây) cho chiêu 1/2/3; tuyệt kỹ Thống Lĩnh/Boss hồi SIG_CD giây. */
const EN_MAX = 200;
const SKILL_CD = [4, 8, 14];
const SIG_CD = 10;

const SKILLS = {
  fire: [
    { name: 'Hỏa Cầu Thuật', desc: 'Ném 3–4 cầu lửa nổ 3x3 trên bàn cờ, 1 quả đánh thẳng đối thủ. Tăng xuyên giáp 10s.' },
    { name: 'Vạn Kiếm Viêm Trận', desc: 'Thu toàn bộ kiếm trên bàn để tấn công. 3 đòn kế tiếp tăng sát thương, tăng xuyên giáp 12s.' },
    { name: 'Thiên Thạch Diệt Thế', desc: 'Mưa thiên thạch cực mạnh, nổ 15–20 vùng 2x2. Tăng mạnh xuyên giáp 30s, tăng sát thương và chí mạng 10s.' },
  ],
  ice: [
    { name: 'Hàn Băng Đạn', desc: 'Ném 2 cầu băng nổ 3x3, 1 quả đánh đối thủ và hút một ít năng lượng.' },
    { name: 'Băng Tâm Quyết', desc: 'Hồi 20% HP, hút toàn bộ trái tim trên bàn cờ, tăng nhẹ giáp 12s.' },
    { name: 'Cửu Thiên Bão Tuyết', desc: 'Bão tuyết nổ 5–7 vùng 3x3. Tăng mạnh giáp, hồi 10% HP trong 10s, tăng chí mạng.' },
  ],
  thunder: [
    { name: 'Lôi Xà Du', desc: '2–3 tia điện chạy ngẫu nhiên ăn 5–8 ô mỗi tia, gây sát thương, tăng nhẹ giáp và xuyên giáp 10s.' },
    { name: 'Lôi Thuẫn Hộ Thể', desc: 'Khiên giảm 50% sát thương của 3 đòn kế tiếp, hút toàn bộ năng lượng trên bàn cờ.' },
    { name: 'Vạn Lôi Thiên Kiếp', desc: '8–10 tia sét trên bàn, chỗ giao nhau nổ 3x3, thêm 4 tia sét giáng thẳng đối thủ. Tăng xuyên giáp, giáp, chí mạng 10s.' },
  ],
};

const HEROES = {
  fire:    { id: 'fire', name: 'Diệp Viêm', title: 'Hỏa Linh Kiếm Khách', icon: '🧙‍♂️', el: 'fire', mod: { hp: 1.0, atk: 1.1, armor: 1.0, crit: 0 } },
  ice:     { id: 'ice', name: 'Tuyết Dao', title: 'Băng Cung Tiên Tử', icon: '🧝‍♀️', el: 'ice', mod: { hp: 1.15, atk: 0.95, armor: 1.15, crit: 0 } },
  thunder: { id: 'thunder', name: 'Lôi Phong', title: 'Lôi Đình Pháp Sư', icon: '🥷', el: 'thunder', mod: { hp: 1.0, atk: 1.0, armor: 1.0, crit: 6 } },
};

/* ----- Trang bị ----- */
const SLOTS = {
  sword: { name: 'Vũ khí', icon: '🗡️' },
  armor: { name: 'Giáp', icon: '🛡️' },
  pants: { name: 'Quần', icon: '👖' },
  ring:  { name: 'Nhẫn', icon: '💍' },
};
/* ----- Sức mạnh theo cấp: mọi chỉ số lớn dần theo cùng một đường, cuối game máu hàng trăm triệu đến tỷ ----- */
const MAX_LEVEL = 300;
/* 3 giới: Phàm 1–100, Tiên 101–200, Thần 201–300. Thần giới tăng vọt (chỉ số, vàng lên tới hàng a, b, c). */
const realmOfLv = lv => (lv > 200 ? 2 : lv > 100 ? 1 : 0);
const growth = L => (1 + L / 10) * Math.pow(1.045, L) * (L > 200 ? Math.pow(1.07, L - 200) : 1);
/** Chỉ số gốc theo cấp, dùng chung cho tướng và quái. */
const baseUnit = L => { const g = growth(L); return { hp: 1200 * g, atk: 45 * g, armor: 22 * g, pen: 4 * g, regen: 1.5 * g, enRegen: 0.6 }; };
/* Phẩm chất của từng món: càng cao càng mạnh và càng nhiều chỉ số phụ. */
const QUALITY = [
  { name: 'Thường', color: '#c9ced8', mult: 1, extra: 0 },
  { name: 'Tinh Xảo', color: '#55e68c', mult: 1.12, extra: 1 },
  { name: 'Hiếm', color: '#45b6ff', mult: 1.25, extra: 2 },
  { name: 'Sử Thi', color: '#c77dff', mult: 1.4, extra: 3 },
  { name: 'Truyền Thuyết', color: '#ffa53d', mult: 1.6, extra: 4 },
  { name: 'Thần Thoại', color: '#ff5b7a', mult: 1.72, extra: 4 },
  { name: 'Bất Hủ', color: '#ffe45c', mult: 1.85, extra: 5 },
  { name: 'Vô Thượng', color: '#7ff3ff', mult: 2.0, extra: 5 },
];
const MAX_STARS = QUALITY.length - 1;   // 7 sao
const SHOP_MAX_STARS = 2;
/* Chỉ số phụ: [giá trị gốc, loại đồ có thể xuất hiện] */
const AFFIXES = {
  hpPct: [5, ['armor', 'pants']], atkPct: [4, ['sword', 'ring']], armorPct: [6, ['armor', 'pants']], penPct: [8, ['sword', 'ring']],
  crit: [3, ['sword', 'pants', 'ring']], critDmg: [10, ['sword', 'ring']], regenPct: [25, ['armor', 'pants']], enRegen: [0.35, ['armor', 'pants', 'ring']],
  lifesteal: [2, ['sword', 'ring']], dodge: [2.5, ['pants', 'ring']], reduce: [2.5, ['armor', 'pants']], skill: [6, ['sword', 'armor', 'ring']],
  goldPct: [8, ['pants', 'ring']], expPct: [6, ['armor', 'pants', 'ring']],
};

/* ----- Đá nâng cấp: 4 cấp, càng cao càng hiếm và đắt ----- */
const STONES = [
  { name: 'Đá Thô', color: '#c9ced8', price: 150, kills: 0.8 },
  { name: 'Đá Linh', color: '#55e68c', price: 2500, kills: 7 },
  { name: 'Đá Sử Thi', color: '#c77dff', price: 30000, kills: 55 },
  { name: 'Đá Thần', color: '#ffa53d', price: null },
];

const STAT_NAMES = { hp: 'Máu', atk: 'Tấn công', armor: 'Giáp', pen: 'Xuyên giáp', crit: 'Chí mạng', critDmg: 'ST chí mạng', regen: 'Hồi máu/giây', enRegen: 'Năng lượng/giây',
  hpPct: 'Máu %', atkPct: 'Tấn công %', armorPct: 'Giáp %', penPct: 'Xuyên giáp %', regenPct: 'Hồi máu %', lifesteal: 'Hút máu', dodge: 'Né đòn', reduce: 'Giảm sát thương', skill: 'ST kỹ năng', goldPct: 'Vàng nhặt', expPct: 'EXP nhận' };
const PERCENT_STATS = new Set(['crit', 'critDmg', 'hpPct', 'atkPct', 'armorPct', 'penPct', 'regenPct', 'lifesteal', 'dodge', 'reduce', 'skill', 'goldPct', 'expPct']);

/* ----- Cân bằng: chỉnh độ khó và độ "cày" tại đây ----- */
const BALANCE = {
  damage: 0.27,             // hệ số sát thương chung cho cả hai bên: nhỏ hơn thì trận dài hơn
  heartMax: 0.0008,         // mỗi ô tim hồi: máu tối đa x số này ...
  heartAtk: 0.013,          // ... cộng công x số này (hai bên như nhau)
  encounterRate: 0.15,      // tỉ lệ gặp quái dọc đường
  energyPerTile: 3.2,       // năng lượng mỗi ô bát quái
  penBuffCap: 0.6,          // tổng % xuyên giáp cộng thêm từ chiêu tối đa
  armorEff: 0.55,           // giáp chỉ còn ~một nửa hiệu lực: trận thắng hay thua đều dứt điểm nhanh hơn
  skillBoost: [1.12, 1.18, 1.35],   // sát thương cộng thêm của chiêu 1/2/đại chiêu (quái chỉ được 1/3 phần cộng)
  minArmor: 0.3,            // xuyên giáp mạnh đến đâu cũng còn lại ít nhất ngần này giáp
  maxPlus: 10,              // nâng trang bị tối đa
  upgradeStep: 0.15,        // mỗi cấp nâng trang bị tăng bấy nhiêu chỉ số
  shieldCut: 0.5,           // Lôi Thuẫn giảm bấy nhiêu sát thương mỗi đòn
  questBoost: 0.3,          // quái nhiệm vụ mạnh hơn quái đi săn tối đa bấy nhiêu
  frenzyAfter: 60,          // sau ngần này giây, sát thương hai bên tăng dần và hồi máu giảm dần để trận không kéo vô tận
  frenzyRamp: 40,           // cứ ngần này giây bạo tẩu, sát thương tăng thêm x1 (60s: x1 → 100s: x2 → 140s: x3)
  questLevelGap: 2,         // được nhận nhiệm vụ khi thấp hơn cấp quái tối đa bấy nhiêu
  autoInterval: 1.5,        // giây giữa hai nước đi của Auto
  moveInterval: { normal: 1.6, elite: 1.4, leader: 1.25, boss: 1.1, rival: 1.45 },   // giây giữa hai nước đi của quái
};
/** Hằng số giáp theo cấp người đánh: giảm sát thương = giáp / (giáp + K). */
/** Hệ số sát thương chiêu theo cấp: Lv1 x1,5 → Lv100 x2 → Lv200 x2,5 (nhân thêm trên Công và ST chiêu). */
const skillPower = lv => 1.5 + (lv || 1) * 0.005;
const armorK = attackerLv => 110 * growth(attackerLv);
const RANK_REWARD = { normal: 1, elite: 2.2, leader: 3.5, boss: 6, rival: 3 };
/* Đường cong tiến trình [cấp, hệ số], nội suy giữa các mốc: đầu game nhanh và dễ, càng cao càng lâu và khó. */
const CURVE = {
  foeHp:  [[1, 0.5],  [20, 0.56], [50, 0.75], [90, 1.2],   [130, 1.55], [200, 1.9], [300, 2.3]],    // máu quái: quyết định thời gian một trận
  foeAtk: [[1, 0.8],  [20, 0.84], [60, 0.96], [100, 1.03], [150, 1.08], [200, 1.12], [300, 1.16]],  // sức đánh của quái
  fights: [[1, 1.4],  [20, 2.3],  [60, 5],    [100, 10],   [150, 18],   [200, 28], [250, 42], [300, 60]],    // số lần hạ quái thường để lên một cấp
  gold:   [[1, 2],    [20, 1.8],  [60, 1.4],  [100, 1.15], [150, 1.05], [200, 1]],     // vàng nhận được
  upCost: [[1, 0.45], [20, 0.55], [60, 0.75], [100, 0.95], [150, 1.15], [200, 1.3], [300, 1.5]],    // giá vàng nâng đồ
  stone:  [[1, 2.4],  [20, 2],    [60, 1.4],  [100, 1],    [200, 0.85], [300, 0.8]],               // tỉ lệ rơi đá
};
function lerpAt(pts, lv) {
  if (lv <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    const [a, x] = pts[i - 1], [b, y] = pts[i];
    if (lv <= b) return x + (y - x) * (lv - a) / (b - a);
  }
  return pts[pts.length - 1][1];
}
const curve = (name, lv) => lerpAt(CURVE[name], lv);
/* EXP tăng theo hàm mũ (x1,018 mỗi cấp): quái cấp thấp gần như không cho EXP với người chơi cấp cao. Lv10 ~100, Lv100 ~3,7 nghìn, Lv170 ~21 nghìn, Lv300 ~380 nghìn mỗi con. */
const killExp = lv => Math.round((20 + lv * 6) * Math.pow(1.018, lv));
/* ----- Kinh tế vàng: vàng tăng theo hàm mũ (x1,05 mỗi cấp) — Lv1 ~20, Lv100 ~45 nghìn, Lv200 ~10 triệu mỗi con quái thường.
   Mọi giá trong game (đồ, tướng, đá, nâng cấp) tính theo "số con quái thường" nên luôn cân với thu nhập ở cấp đó. */
const killGold = lv => Math.round((8 + lv * 3) * Math.pow(1.05, lv) * curve('gold', lv) * (lv > 200 ? Math.pow(1.09, lv - 200) : 1));   // Thần giới: Lv300 ~10 a mỗi con
/** Giá bằng bao nhiêu con quái thường: đầu game vài chục con, cuối game vài trăm con. */
const PRICE_KILLS = {
  item:  [[1, 9],  [40, 13], [100, 28], [150, 45],  [200, 70], [300, 100]],    // đồ ở cửa hàng (nhân thêm theo phẩm)
  hero:  [[1, 16], [60, 40], [120, 110], [160, 220], [200, 320], [300, 500]],  // tướng ở quán
};
/** Hệ số giá theo phẩm: Phàm → Chí Tôn. Thánh Phẩm Lv200 ~ chục tỷ. */
const TIER_PRICE = [1, 1.5, 2.3, 3.5, 5.5, 9, 15, 22, 34, 52, 80, 120];
const heroGold = lv => Math.round(killGold(lv) * lerpAt(PRICE_KILLS.hero, lv) / 100) * 100;
const expNeed = lv => Math.round(killExp(lv) * curve('fights', lv));
