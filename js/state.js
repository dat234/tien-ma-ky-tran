'use strict';
/* ===== TRẠNG THÁI NGƯỜI CHƠI: lưu game, chỉ số, phần thưởng, rơi đồ ===== */

/* Nhiều tài khoản, mỗi tài khoản một bản lưu riêng; chỉ mất khi người chơi tự bấm xóa.
   'v1' là bản lưu có từ trước, 'admin' là tài khoản Admin. */
const SAVE_PREFIX = 'tienmaky_save_';
let ACCOUNT = 'v1';
const saveKey = () => SAVE_PREFIX + ACCOUNT;
function listAccounts() {
  const out = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k.startsWith(SAVE_PREFIX)) continue;
      try { const d = JSON.parse(localStorage.getItem(k)); if (d && d.heroes) out.push({ id: k.slice(SAVE_PREFIX.length), data: d }); } catch (e) { /* bản lưu hỏng */ }
    }
  } catch (e) { /* trình duyệt chặn lưu */ }
  return out.sort((a, b) => (a.id === 'admin') - (b.id === 'admin') || (b.data.played || 0) - (a.data.played || 0));
}
const newAccountId = () => 'a' + Date.now().toString(36);
function deleteAccount(id) { try { localStorage.removeItem(SAVE_PREFIX + id); } catch (e) { /* bỏ qua */ } }
let S = null;

const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
const randInt = (a, b) => a + rnd(b - a + 1);
/** Số lớn viết gọn: 25,4 tr · 1,27 tỷ. */
const fmt = n => {
  const v = Math.round(n), dec = (x, d) => x.toFixed(d).replace('.', ',');
  // tr = triệu, tỷ, a = nghìn tỷ, b = triệu tỷ, c = tỷ tỷ
  return v >= 1e18 ? `${dec(v / 1e18, 2)} c` : v >= 1e15 ? `${dec(v / 1e15, 2)} b` : v >= 1e12 ? `${dec(v / 1e12, 2)} a`
    : v >= 1e9 ? `${dec(v / 1e9, 2)} tỷ` : v >= 1e7 ? `${dec(v / 1e6, 1)} tr` : v.toLocaleString('vi-VN');
};

const DEFAULT_NAME = 'Đạo Hữu';
/** Tên do người chơi nhập: bỏ ký tự có thể phá giao diện, tối đa 16 ký tự. */
const cleanName = v => String(v || '').replace(/[<>&"'`]/g, '').replace(/\s+/g, ' ').trim().slice(0, 16);
const playerName = () => cleanName(S.name) || DEFAULT_NAME;

function newGame(heroId) {
  S = { v: 2, name: S && S.name || DEFAULT_NAME, level: 1, exp: 0, gold: 100, stones: [3, 0, 0, 0], heroes: [heroId], team: [heroId], teamMax: 1,
        inv: [], equip: {}, cleared: {}, pending: {}, uid: 1, sound: true, map: 0, auto: false, autoSkill: 0, autoEquip: true };
  const sw = addItem('sword_0_0'), ar = addItem('armor_0_0');
  equipItem(heroId, sw.uid);
  equipItem(heroId, ar.uid);
  save();
}
function save() { try { S.played = Date.now(); localStorage.setItem(saveKey(), JSON.stringify(S)); } catch (e) { /* trình duyệt chặn lưu */ } if (typeof CLOUD !== 'undefined') CLOUD.schedule(); }
function load() {
  try { const raw = localStorage.getItem(saveKey()); if (raw) {
    S = JSON.parse(raw); migrate();
    // nhiệm vụ có thưởng tướng đã làm từ trước thì nhận bù
    for (const h of Object.values(HEROES)) if (h.questId && S.cleared[h.questId]) joinHero(h.id);
    return true;
  } } catch (e) { /* bỏ qua */ }
  return false;
}
/** Chuyển bản lưu cũ sang cách lưu đồ và đá mới. */
function migrate() {
  if (S.v >= 2) return;
  S.inv = S.inv.filter(it => ITEMS[it.id]);
  for (const it of S.inv) {
    const t0 = tierLv(ITEMS[it.id]);
    it.lv = Math.max(1, t0, Math.min(S.level, t0 + 19));
    it.q = 0; it.aff = {};
    it.plus = Math.min(BALANCE.maxPlus, it.plus || 0);
  }
  for (const gear of Object.values(S.equip || {})) {
    for (const [slot, uid] of Object.entries(gear)) if (!S.inv.some(it => it.uid === uid)) delete gear[slot];
  }
  S.seen = S.seen || {};
  for (const it of S.inv) S.seen[it.id] = true;
  S.stones = [S.stones || 0, 0, 0, 0];
  S.pending = {};
  S.v = 2;
  save();
}

/* ----- Trang bị ----- */
function rollAffixes(slot, quality, bonus = 0) {
  const pool = Object.keys(AFFIXES).filter(k => AFFIXES[k][1].includes(slot)), out = {};
  for (let n = Math.min(pool.length, QUALITY[quality].extra + bonus); n > 0; n--) {
    const k = pool.splice(rnd(pool.length), 1)[0];
    const v = AFFIXES[k][0] * (0.75 + Math.random() * 0.5) * (1 + quality * 0.15);
    out[k] = +v.toFixed(k === 'enRegen' ? 2 : 1);
  }
  return out;
}
/** Tạo một món đồ (chưa bỏ vào kho). */
function makeItem(id, lv, quality = 0) {
  const def = ITEMS[id];
  return { id, lv: Math.max(1, Math.round(lv), tierLv(def)), q: quality, plus: 0, aff: rollAffixes(def.slot, quality) };
}
/** Bỏ đồ vào kho: nhận id (đồ thường) hoặc món đã tạo sẵn. */
function addItem(item) {
  const it = typeof item === 'string' ? makeItem(item, Math.max(1, tierLv(ITEMS[item])), 0) : item;
  it.uid = S.uid++; S.inv.push(it);
  (S.seen = S.seen || {})[it.id] = true;
  return it;
}
const getItem = uid => S.inv.find(i => i.uid === uid);
function ownerOf(uid) {
  for (const h of Object.keys(S.equip)) if (Object.values(S.equip[h]).includes(uid)) return h;
  return null;
}
/** Cấp nhân vật cần để mặc. */
const itemReq = it => Math.max(tierLv(ITEMS[it.id]), it.lv - 3);
function equipItem(heroId, uid) {
  const it = getItem(uid), def = ITEMS[it.id];
  if (!S.admin && S.level < itemReq(it)) return false;
  const old = ownerOf(uid);
  if (old) delete S.equip[old][def.slot];
  (S.equip[heroId] = S.equip[heroId] || {})[def.slot] = uid;
  return true;
}
function itemStats(it) {
  const def = ITEMS[it.id], out = {}, mult = QUALITY[it.q].mult, type = def.wtype && WEAPONS[def.wtype];
  const base = itemBase(def.slot, def.tier, it.lv);
  if (type) {
    for (const k of ['atk', 'pen', 'crit']) base[k] *= type[k];
    if (type.extra) Object.assign(base, type.extra(def.tier, growth(it.lv) * TIERS[def.tier].mult));
  }
  for (const [k, v] of Object.entries(base)) {
    const slow = k === 'crit' || k === 'critDmg' || k === 'enRegen' || k === 'skill';
    out[k] = v * (def.bias[k] || 1) * (slow ? 1 + (mult - 1) * 0.5 : mult) * (1 + it.plus * BALANCE.upgradeStep * (slow ? 0.5 : 1));
  }
  for (const [k, v] of Object.entries(it.aff || {})) out[k] = (out[k] || 0) + v;
  return out;
}
/** Đá cần để nâng: càng lên cao càng cần đá hiếm; đồ từ Lv120 cần thêm một bậc. */
const upgradeCost = it => {
  const stone = Math.min(3, [0, 0, 0, 1, 1, 1, 2, 2, 3, 3][it.plus] + (it.lv >= 120 ? 1 : 0));
  return { stone, count: 1 + (it.plus % 3) + Math.floor(it.plus / 4), gold: Math.round(Math.max(40 + it.lv * 8, killGold(it.lv) * 0.55) * (it.plus + 1) * (1 + stone * 1.5) * curve('upCost', it.lv)) };
};
const shopPrice = (tier, lv) => Math.round(Math.max((150 + lv * 40 + lv * lv * 3) * (1 + tier * 0.15), killGold(lv) * lerpAt(PRICE_KILLS.item, lv) * TIER_PRICE[tier]) / 10) * 10;
/** Giá đá ở cửa hàng: theo cấp người chơi. */
const stonePrice = i => STONES[i].price && Math.round(Math.max(STONES[i].price, killGold(S.level) * STONES[i].kills));
/** Cấp của đồ đang bán: theo cấp nhân vật, trong khoảng của phẩm đó. */
const shopLevel = tier => Math.max(1, TIERS[tier].lv, Math.min(Math.floor(S.level / 5) * 5, tier < 11 ? TIERS[tier].lv + 29 : MAX_LEVEL));
const sellPrice = it => Math.round(shopPrice(ITEMS[it.id].tier, it.lv) * 0.2 * QUALITY[it.q].mult ** 3);

const wornBy = heroId => Object.values(S.equip[heroId] || {}).map(getItem);
/** Tháo một món (slot) hoặc tháo hết đồ của tướng. Trả về số món đã tháo. */
function unequip(heroId, slot = null) {
  const eq = S.equip[heroId] || {}, keys = slot ? [slot].filter(k => eq[k]) : Object.keys(eq);
  keys.forEach(k => delete eq[k]);
  return keys.length;
}
/** Số món mỗi bộ đang mặc: { chỉ số bộ: số món }. */
function setCounts(items) {
  const out = {};
  for (const it of items) { const k = ITEMS[it.id].set; if (k !== null) out[k] = (out[k] || 0) + 1; }
  return out;
}
/** Bộ đang đủ 4 món (hoặc null). */
function equippedSet(heroId, items = wornBy(heroId)) {
  const full = Object.entries(setCounts(items)).find(([, n]) => n >= 4);
  return full ? +full[0] : null;
}

function heroStats(heroId, items = wornBy(heroId)) {
  const h = HEROES[heroId], base = baseUnit(S.level);
  const st = {
    hp: base.hp * h.mod.hp, atk: base.atk * h.mod.atk, armor: base.armor * h.mod.armor,
    pen: base.pen, crit: 8 + h.mod.crit, critDmg: 200, regen: base.regen, enRegen: base.enRegen,
    hpPct: 0, atkPct: 0, armorPct: 0, penPct: 0, regenPct: 0, lifesteal: 0, dodge: 0, reduce: 0, skill: 0, goldPct: 0, expPct: 0,
  };
  for (const it of items) {
    for (const [k, v] of Object.entries(itemStats(it))) st[k] += v;
  }
  for (const k of ['hp', 'atk', 'armor', 'pen', 'regen']) st[k] *= 1 + st[k + 'Pct'] / 100;
  // nội tại của từng món và của bộ
  const perks = {};
  const give = (id, v) => { perks[id] = id === 'guard' || id === 'sunpierce' ? Math.max(perks[id] || 0, v) : (perks[id] || 0) + v; };
  for (const it of items) { const d = ITEMS[it.id]; if (d.perk) give(d.perk, perkValue(d.perk, d.tier, it.q)); }
  for (const [k, n] of Object.entries(setCounts(items))) {
    const set = SETS[k];
    if (n >= 2) for (const [stat, v] of Object.entries(set.two)) {
      if (stat.endsWith('Pct')) st[stat.slice(0, -3)] *= 1 + v / 100; else st[stat] += v;
    }
    if (n >= 4) {
      if (set.stat) st[set.stat] *= 2;
      for (const [id, v] of Object.entries(set.perks)) give(id, v);
    }
  }
  // đột phá tướng: mỗi bậc +4% máu/công/giáp (tính cả đồ)
  const asc = 1 + ((S.ascend && S.ascend[heroId]) || 0) * 0.04;
  st.hp *= asc; st.atk *= asc; st.armor *= asc;
  st.lifesteal += perks.lifesteal || 0; st.dodge += perks.dodge || 0; st.skill += perks.skill || 0; st.goldPct += perks.greed || 0;
  st.perks = perks;
  if (st.crit > 100) { st.critDmg += st.crit - 100; st.crit = 100; }
  st.dodge = Math.min(35, st.dodge); st.reduce = Math.min(40, st.reduce); st.lifesteal = Math.min(20, st.lifesteal);
  return st;
}
const power = (heroId, items) => { const s = heroStats(heroId, items); return s.hp * 0.12 + s.atk * 2 + s.armor + s.pen + (s.crit * 8 + s.critDmg) * growth(S.level); };

/* ----- Tự động mặc đồ ----- */
/** Điểm một bộ chỉ số: sát thương gây ra được và lượng đòn chịu được, so với quái cùng cấp. */
function gearScore(st) {
  const K = armorK(S.level), foeArmor = refStats(S.level).armor;
  const dps = st.atk * (1 + st.crit / 100 * (st.critDmg / 100 - 1)) * K / (K + Math.max(0, foeArmor * BALANCE.armorEff - st.pen));
  const tank = st.hp * (1 + st.armor * BALANCE.armorEff / K) / (1 - st.reduce / 100) / (1 - st.dodge / 100);
  const perks = Object.entries(st.perks || {}).reduce((n, [id, v]) => n + Math.min(0.12, v / PERKS[id][2] * 0.04), 0);
  return Math.log(dps) + Math.log(tank) + Math.log(1 + st.regen * 30 / st.hp) + st.enRegen * 0.06 + st.lifesteal * 0.012 + st.skill * 0.002 + perks;
}
/** Chọn đồ tốt nhất cho cả đội, tướng đứng đầu được chọn trước. Trả về số món đã thay. */
function autoEquip() {
  const before = JSON.stringify(S.equip), taken = new Set();
  let changed = 0;
  for (const heroId of S.team) {
    const old = { ...(S.equip[heroId] || {}) };
    const options = Object.keys(SLOTS).map(slot => {
      const all = S.inv.filter(it => ITEMS[it.id].slot === slot && !taken.has(it.uid) && S.level >= itemReq(it));
      const solo = it => gearScore(heroStats(heroId, [it]));
      all.sort((a, b) => solo(b) - solo(a));
      // vài món mạnh nhất, kèm mảnh tốt nhất của mỗi bộ để còn ghép đủ bộ
      const keep = all.slice(0, 4);
      SETS.forEach((_, i) => { const p = all.find(it => ITEMS[it.id].set === i); if (p && !keep.includes(p) && keep.length < 7) keep.push(p); });
      const worn = all.find(it => it.uid === old[slot]);
      if (worn && !keep.includes(worn)) keep.push(worn);
      return keep.length ? keep : [null];
    });
    const wornNow = options.map(list => list.find(it => it && it.uid === old[heroSlot(it)]) || null).filter(Boolean);
    let best = wornNow, bestScore = wornNow.length ? gearScore(heroStats(heroId, wornNow)) : -Infinity;
    const search = (i, chosen) => {
      if (i === options.length) {
        const score = gearScore(heroStats(heroId, chosen));
        if (score > bestScore + 1e-9) { best = chosen.slice(); bestScore = score; }
        return;
      }
      for (const it of options[i]) { if (it) chosen.push(it); search(i + 1, chosen); if (it) chosen.pop(); }
    };
    search(0, []);
    S.equip[heroId] = {};
    for (const it of best) {
      taken.add(it.uid);
      const other = ownerOf(it.uid);
      if (other) delete S.equip[other][heroSlot(it)];
      S.equip[heroId][heroSlot(it)] = it.uid;
      if (old[heroSlot(it)] !== it.uid) changed++;
    }
  }
  return JSON.stringify(S.equip) === before ? 0 : changed;
}
const heroSlot = it => ITEMS[it.id].slot;

/* ----- Quái ----- */
// Tướng mặc đồ chưa nâng nhỉnh hơn quái thường. Nâng đồ lên mới ngang Tinh Anh.
// Thống Lĩnh và Boss trội hơn Tinh Anh, và càng lên cao càng trâu, đánh càng đau.
const RANK = {
  normal: { upgraded: false, hp: 0.9, atk: 0.95, armor: 0.9,  label: '' },
  elite:  { upgraded: true,  hp: 1,   atk: 1.15, armor: 1,    label: 'Tinh Anh' },
  leader: { upgraded: true,  hp: 1.4, atk: 1.7,  armor: 1.08, label: 'Thống Lĩnh' },
  boss:   { upgraded: true,  hp: 1.9, atk: 2.1,  armor: 1.15, label: 'BOSS' },
  rival:  { upgraded: true,  hp: 1,   atk: 1,    armor: 1,    label: 'Đối thủ' },
};
/** Mức nâng đồ cần có để ngang Tinh Anh ở cấp lv. */
const refPlus = lv => Math.min(7, 1 + Math.floor(lv / 24));
/** Áp lực tăng thêm của quái hạng cao khi lên cấp: phải hơn cấp và nâng đồ nhiều mới qua. */
const pressure = lv => 1 + Math.max(0, lv - 20) / 600;

/** Chỉ số một tướng "chuẩn" ở cấp lv mặc đủ 4 món cùng cấp, nâng +plus, phẩm chất hệ số quality. */
function refStats(lv, plus = 0, quality = 1) {
  const st = { ...baseUnit(lv), crit: 8, critDmg: 200 };
  // quái từ Lv140 mạnh lên theo phẩm đồ mới, nhưng chỉ nửa phần: đồ phẩm mới vẫn cho người chơi lợi thế
  const tier = Math.min(5, Math.floor(lv / 30)), nt = normalTier(lv);
  const lift = nt > 5 ? (1.7 + (TIERS[nt].mult - 1.7) * 0.5) / 1.7 : 1;
  const up = 1 + plus * BALANCE.upgradeStep, slow = 1 + plus * BALANCE.upgradeStep / 2;
  for (const slot of Object.keys(SLOTS)) {
    for (const [k, v] of Object.entries(itemBase(slot, tier, lv))) {
      st[k] += k === 'crit' || k === 'critDmg' || k === 'enRegen' ? v * slow : v * up * quality * lift;
    }
  }
  return st;
}

/* Hệ số riêng cho Thống Lĩnh và Boss theo cấp [cấp, hệ số] (nội suy giữa các mốc).
   Chỉnh bằng mô phỏng: đồ trung bình đúng cấp thường thua, phải hơn cấp và nâng đồ mới thắng chắc. */
const BIG_TUNE = {
  leader: [[9, 1.65], [49, 1.25], [149, 1.3], [189, 1.15]],
  boss:   [[19, 1.08], [159, 1.08], [199, 1]],
};
/* Nhịp trận theo hạng: bớt máu, tăng nhẹ công để trận dứt điểm trong ~30s (thường), ~45s (tinh anh), ~1:30 (thống lĩnh).
   Boss giữ nguyên: 2–3 phút lúc đầu, dài dần nhưng không quá ~7–8 phút. */
const PACE = {
  normal: [[1, 1], [30, 0.95], [100, 0.75], [200, 0.72]],
  elite:  [[1, 0.88], [30, 1], [60, 0.85], [100, 0.45], [140, 0.4], [180, 0.32], [200, 0.36]],
  leader: [[1, 1], [140, 1], [180, 0.8], [200, 0.68]],
};
const pace = (rank, lv) => (PACE[rank] ? lerpAt(PACE[rank], lv) : 1);
/* Tiên/Thần giới: đồ phẩm cao (Thiên Đạo → Hỗn Nguyên) mạnh vọt, nên quái được thêm máu để trận không dứt quá nhanh. */
const HIGH_HP = {
  normal: [[150, 1], [200, 1.4], [300, 1.6]],
  elite:  [[150, 1], [200, 1.3], [240, 2], [300, 2]],
  leader: [[150, 1], [200, 2.2], [240, 2.3], [300, 2.5]],
  boss:   [[150, 1], [200, 2], [240, 2.4], [270, 2.8], [300, 2.2]],
};
const highHp = (rank, lv) => (lv > 150 && HIGH_HP[rank] ? lerpAt(HIGH_HP[rank], lv) : 1);
const bigTune = (rank, lv) => (BIG_TUNE[rank] ? lerpAt(BIG_TUNE[rank], lv) : 1);
const QREF = lv => 1.1 + Math.min(0.6, lv / 300);   // đầu game như cũ, càng cao càng giả định đồ nhiều sao
/** Tăng sức mạnh quái chung (20/12): máu +25%, công +20%; Lv<10 giữ nguyên cho người mới, tăng dần tới đủ ở Lv30. */
const FOE_BUFF = { hp: 1.25, atk: 1.2 };
const foeBuff = (lv, k) => 1 + (FOE_BUFF[k] - 1) * Math.max(0, Math.min(1, (lv - 10) / 20));
function makeEnemy(spec, lv, boost = 1) {
  const e = makeEnemyBase(spec, lv, boost);
  if (e.rank !== 'rival') { e.stats.hp *= foeBuff(lv, 'hp'); e.stats.atk *= foeBuff(lv, 'atk'); }
  return e;
}
function makeEnemyBase([name, icon, el, rank], lv, boost = 1) {
  const r = RANK[rank];
  // quái mạnh tính theo đồ người chơi hay có: từ khi đồ nhiều sao rơi dễ hơn, mốc này cao hơn trước
  const ref = r.upgraded ? refStats(lv, refPlus(lv), QREF(lv)) : refStats(lv, 0, 1 + Math.min(0.12, lv / 1200));
  const p = r.upgraded ? pressure(lv) : 1;
  const ease = Math.min(1, 0.75 + lv * 0.02);   // vài trận đầu nhẹ tay cho người mới
  // đầu game chưa có đủ đồ và đồng đội nên Thống Lĩnh / Boss nhẹ hơn, mạnh dần tới Lv70
  const big = rank === 'boss' || rank === 'leader';
  const softHp = big ? Math.min(1, 0.6 + lv / 150) : 1, softAtk = big ? Math.min(1, 0.52 + lv / 150) : 1;
  const tune = bigTune(rank, lv);
  // đường cong chung: Thống Lĩnh / Boss chỉ được nhẹ đi ở cấp thấp (cấp cao đã chỉnh riêng ở BIG_TUNE); đối thủ đấu trường giữ nguyên
  const bend = name => {
    const v = curve(name, lv);
    if (rank === 'rival') return 1;
    if (big) return Math.min(1, 0.65 + 0.35 * v);
    return rank === 'elite' && v > 1 ? 1 + (v - 1) * 0.6 : v;   // Tinh Anh vốn đã dai nên tăng nhẹ hơn
  };
  return {
    name, icon, el, rank, level: lv,
    stats: {
      hp: ref.hp * r.hp * p * ease * softHp * tune * boost * bend('foeHp') * pace(rank, lv) * highHp(rank, lv) * (big ? 1.8 : rank === 'elite' ? 1 + 0.3 * Math.min(1, lv / 80) : 1), atk: ref.atk / Math.sqrt(pace(rank, lv)) * (big ? 1.15 : 1) * r.atk * (rank === 'elite' ? Math.sqrt(p) : p) * ease * softAtk * tune * boost * bend('foeAtk'),
      armor: ref.armor * r.armor, pen: ref.pen, crit: Math.min(60, ref.crit), critDmg: ref.critDmg, regen: 0,
      enRegen: { normal: 1, elite: 1.5, leader: 2.4, boss: 3 }[rank], lifesteal: 0, dodge: 0, skill: 0,
      reduce: 0,
    },
  };
}

/** Quái canh nhiệm vụ mạnh hơn quái đi săn: đủ cấp thôi chưa thắng được, phải cày thêm cấp và đồ. */
const questBoost = lv => (lv < 5 ? 1 : 1 + Math.min(BALANCE.questBoost, 0.16 + lv / 250));

/** Cao thủ dùng bộ chiêu của một tướng (lôi đài, đại hội). power: hệ số sức mạnh. */
function questRival([name, , , , heroId], lv, power = 1) {
  const h = HEROES[heroId], ref = refStats(lv, refPlus(lv), 1.15), ease = Math.min(1, 0.75 + lv * 0.02);
  return {
    id: heroId, kit: h.kit, el: h.el, icon: h.icon, name, rank: 'rival', level: lv,
    stats: {
      hp: ref.hp * h.mod.hp * power * ease, atk: ref.atk * h.mod.atk * power * ease, armor: ref.armor * h.mod.armor, pen: ref.pen,
      crit: Math.min(60, ref.crit + h.mod.crit), critDmg: ref.critDmg, regen: ref.regen * 0.5, enRegen: ref.enRegen, lifesteal: 0, dodge: 0, skill: 0, reduce: 0,
    },
  };
}
const questFoe = (f, lv, power = 1) => (f[3] === 'rival' ? questRival(f, lv, power) : makeEnemy(f, lv, questBoost(lv) * power));
function questBattle(area, quest, round = 0) {
  const list = quest.rounds ? quest.rounds[round] : quest.foes, n = quest.rounds ? quest.rounds.length : 1;
  // nhiều vòng: vòng đầu nhẹ hơn, vòng cuối đủ sức
  const power = n > 1 ? 0.84 + 0.16 * round / (n - 1) : 1;
  return {
    title: n > 1 ? `${quest.name} · ${round === n - 1 ? 'Trận cuối' : `Trận ${round + 1}/${n}`}` : quest.name,
    areaId: area.id, lv: quest.lv, quest: round === n - 1 ? quest : null, q: n > 1 ? quest : null, round, rounds: n,
    enemies: list.map(f => questFoe(f, quest.lv, power)),
  };
}
/** hunt = săn quái chủ động: hay gặp Tinh Anh hơn, có Thống Lĩnh (12%) và Boss vùng (4%, khi đã hạ boss vùng đó). */
function wildBattle(areaId, title, hunt = false) {
  const area = AREAS[areaId];
  const lo = area.quests[0].lv, hi = area.quests[area.quests.length - 1].lv;
  const lv = Math.max(lo, Math.min(hi, S.level + randInt(-2, 1)));
  const make = (foes, t) => ({ title: t || title || 'Quái vật chặn đường!', areaId, lv, quest: null, enemies: foes.map(f => makeEnemy(f, lv)) });
  if (hunt) {
    const r = Math.random(), bossDone = !!S.cleared[area.quests[area.quests.length - 1].id];
    if (bossDone && area.boss && r < 0.04) return make([[...area.boss, 'boss']], `☠ ${area.boss[0]} xuất hiện!`);
    if (area.mini && r < 0.16) return make([[...area.mini, 'leader']], `⚑ Thống lĩnh ${area.mini[0]}!`);
  }
  const maxN = maxFoesOf(areaId);
  const n = randInt(1, Math.min(maxN, S.team.length + 1));
  const foes = [];
  const eliteOdds = i => hunt ? (i === 0 ? 0.3 : 0.12) : (i === 0 ? 0.15 : 0);
  for (let i = 0; i < n; i++) foes.push([...pick(area.mobs), Math.random() < eliteOdds(i) ? 'elite' : 'normal']);
  return make(foes);
}

/* ----- Phần thưởng ----- */
function gainExp(amount) {
  let ups = 0;
  S.exp += Math.round(amount);
  while (S.level < MAX_LEVEL && S.exp >= expNeed(S.level)) { S.exp -= expNeed(S.level); S.level++; ups++; }
  if (S.level >= MAX_LEVEL) S.exp = 0;
  return ups;
}

/** Tỉ lệ phẩm chất theo nguồn rơi: quái càng mạnh, đồ càng xịn. */
const QUALITY_ODDS = {
  /* 0..7 sao — đồ nhiều sao rơi thường hơn trước, 6–7 sao vẫn hiếm (chủ yếu từ boss) */
  normal: [40, 32, 18, 7, 2.5, 0.5, 0, 0], elite: [8, 30, 32, 18, 8, 3, 0.8, 0.2], leader: [0, 12, 28, 28, 18, 9, 4, 1],
  boss: [0, 0, 12, 26, 28, 18, 11, 5], quest: [0, 15, 32, 28, 15, 7, 2.5, 0.5], questBoss: [0, 0, 5, 18, 30, 24, 15, 8],
};
function rollQuality(source) {
  let r = Math.random() * 100;
  return Math.max(0, QUALITY_ODDS[source].findIndex(w => (r -= w) < 0));
}
/** Mảnh bộ: từ Lv80 là bộ Thần/Thánh, từ Lv120 có thể ra Chí Tôn. */
function randomSetPiece(lv, supreme = false) {
  const pool = SETS.map((set, i) => i).filter(i => (supreme === 'genesis' ? SETS[i].genesis : supreme === 'eternal' ? SETS[i].eternal : supreme ? SETS[i].supreme && !SETS[i].eternal && !SETS[i].genesis : !SETS[i].supreme && TIERS[SETS[i].tier].lv <= lv));
  return makeItem(`set_${pick(pool)}_${pick(Object.keys(SLOTS))}`, lv, rollQuality('boss'));
}
const SET_ODDS = { normal: 0.008, elite: 0.03, leader: 0.07, boss: 0.18, quest: 0.05, questBoss: 0.35 };
/** Đồ rơi có thể sẵn +1..+9 (tối đa +9, +8/+9 rất hiếm): nguồn càng mạnh càng dễ ra cộng cao. */
const DROP_MAX_PLUS = 9;
const PLUS_ODDS = {
  normal: [73.93, 14, 7, 3, 1.2, 0.5, 0.2, 0.1, 0.05, 0.02], elite: [54.65, 21, 11, 6, 3.5, 2, 1, 0.5, 0.25, 0.1], leader: [37.45, 24, 16, 10, 6, 3.5, 1.8, 0.7, 0.4, 0.15],
  boss: [18.3, 22, 20, 15, 10, 7, 4, 2, 1.2, 0.5], quest: [44.58, 25, 14, 8, 4, 2.2, 1.2, 0.6, 0.3, 0.12], questBoss: [7.2, 18, 22, 19, 13, 9, 6, 3, 2, 0.8],
};
function withPlus(item, source) {
  let r = Math.random() * 100;
  item.plus = Math.min(DROP_MAX_PLUS, Math.max(0, PLUS_ODDS[source].findIndex(w => (r -= w) < 0)));
  return item;
}
const rollItem = (lv, source) => withPlus(rollBaseItem(lv, source), source);
function rollBaseItem(lv, source) {
  const strong = source === 'boss' || source === 'questBoss';
  // Sáng Thế: siêu hiếm (boss Lv250+ khoảng 1/180 mỗi món rơi), mạnh nhất game
  if (lv >= 250 && Math.random() < SET_ODDS[source] * 0.03) return randomSetPiece(lv, 'genesis');
  if (lv >= 270 && Math.random() < SET_ODDS[source] * 0.1) return randomSetPiece(lv, 'eternal');
  if (lv >= 165 && Math.random() < SET_ODDS[source] * 0.18) return randomSetPiece(lv, true);
  if (lv >= 120 && Math.random() < SET_ODDS[source]) return randomSetPiece(lv);
  const tier = normalTier(lv), slot = pick(Object.keys(SLOTS));
  const rare = Math.random() < (strong ? 0.85 : source === 'normal' ? 0.25 : 0.6);
  const pool = Object.values(ITEMS).filter(d => d.set === null && d.tier === tier && d.slot === slot && d.dropOnly === rare);
  return makeItem(pick(pool).id, lv, rollQuality(source));
}
/** Cấp đá rơi ra: đá cao rất hiếm, Đá Thần chỉ rơi từ Thống Lĩnh và Boss. */
function rollStone(lv, rank) {
  const r = Math.random();
  let t = lv < 40 ? 0 : lv < 90 ? (r < 0.18 ? 1 : 0) : lv < 150 ? (r < 0.04 ? 2 : r < 0.35 ? 1 : 0) : (r < 0.15 ? 2 : r < 0.6 ? 1 : 0);
  if (Math.random() < { normal: 0, elite: 0.08, leader: 0.25, boss: 0.45 }[rank]) t++;
  if (rank === 'boss' && lv >= 120 && Math.random() < 0.12) t = 3;
  return Math.min(rank === 'boss' || rank === 'leader' ? 3 : 2, t);
}

/** Bảng rơi đồ theo bậc quái: [tỉ lệ món 1, tỉ lệ món 2]; đá: tỉ lệ và số viên. */
const LOOT = {
  gold: 1.6,
  item: { normal: [0.12, 0], elite: [0.4, 0.05], leader: [0.8, 0.25], boss: [1, 0.6] },
  stone: { normal: 0.4, elite: 0.8, leader: 1, boss: 1 },
  stoneN: { normal: [1, 2], elite: [1, 3], leader: [2, 4], boss: [3, 6] },
};
/** Đánh quái cao cấp hơn mình: +6% thưởng mỗi cấp, tối đa +60%; thấp hơn quá 8 cấp thì giảm dần. */
const lootBonus = lv => { const d = lv - S.level; return d >= 0 ? Math.min(1.6, 1 + d * 0.06) : d >= -8 ? 1 : Math.max(0.5, 1 + (d + 8) * 0.06); };
/** Quái thấp hơn mình quá 5 cấp cho ít EXP dần (−15% mỗi cấp, còn tối thiểu 2%). */
const expScale = lv => Math.max(0.02, 1 - Math.max(0, S.level - lv - 5) * 0.15);
/** Trần vàng/EXP nhặt được trên bàn cờ trong một trận. */
function lootCap(battle) {
  const k = battle.enemies.reduce((sum, e) => sum + RANK_REWARD[e.rank], 0);
  return { gold: killGold(battle.lv) * k * 0.9, exp: killExp(battle.lv) * k * 0.35 };
}
const teamBonus = k => 1 + heroStats(S.team[0])[k] / 100;

/** Gom thưởng rồi cộng vào tài khoản. */
function payOut(res) {
  res.gold = Math.round(res.gold); res.exp = Math.round(res.exp);
  S.gold += res.gold;
  res.stones.forEach((n, i) => { S.stones[i] += n; });
  if (res.souls) S.souls = (S.souls || 0) + res.souls;
  if (res.potions) { S.potions = S.potions || { hp: 0, en: 0, atk: 0 }; for (const [k, n] of Object.entries(res.potions)) S.potions[k] = (S.potions[k] || 0) + n; }
  if (res.tokens) { S.tokens = (S.tokens || 0) + res.tokens; res.notes.push(`🔖 +${res.tokens} Linh Phù (chiêu mộ tướng)`); }
  if (res.chests) {
    S.chests = S.chests || { bronze: 0, silver: 0, gold: 0, divine: 0 };
    const got = Object.entries(res.chests).filter(([, n]) => n);
    got.forEach(([k, n]) => { S.chests[k] = (S.chests[k] || 0) + n; });
    if (got.length) res.notes.push(`${got.map(([k, n]) => `${CHESTS[k].icon} +${n} ${CHESTS[k].name}`).join(' · ')} — mở trong 📦 Kho đồ`);
  }
  res.items.forEach(addItem);
  res.levelUps = gainExp(res.exp);
  res.equipped = S.autoEquip !== false ? autoEquip() : 0;
  save();
  return res;
}

/** Thưởng hạ quái khi thắng. board = vàng/exp nhặt được trên bàn cờ. */
function grantRewards(battle, board) {
  const res = { gold: 0, exp: 0, stones: [0, 0, 0, 0], items: [], notes: [] };
  const lv = battle.lv, up = lootBonus(lv), more = Math.floor(lv / 50);   // quái cao cấp hơn mình thì thưởng nhiều hơn
  for (const e of battle.enemies) {
    const k = RANK_REWARD[e.rank], r = e.rank === 'rival' ? 'elite' : e.rank;
    res.gold += killGold(lv) * k * LOOT.gold * up;
    res.exp += killExp(lv) * k;
    // vật phẩm: thống lĩnh/boss có thể rơi 2 món
    const [p1, p2] = LOOT.item[r];
    if (Math.random() < p1 * up) res.items.push(rollItem(lv, r));
    if (Math.random() < p2 * up) res.items.push(rollItem(lv, r));
    // đá: tỉ lệ và số lượng tăng theo bậc quái và theo cấp
    if (Math.random() < Math.min(1, LOOT.stone[r] * curve('stone', lv) * up)) {
      const [lo, hi] = LOOT.stoneN[r];
      res.stones[rollStone(lv, r)] += randInt(lo, hi) + (r === 'normal' ? Math.floor(lv / 70) : more);
      if (r === 'boss' || (r === 'leader' && Math.random() < 0.5)) res.stones[rollStone(lv, r)] += 1 + more;   // thêm một viên loại khác
    }
    // Hồn Tinh (đột phá tướng) và đan dược
    const soul = { normal: [0.04, 1, 1], elite: [0.35, 1, 2], leader: [0.8, 2, 4], boss: [1, 4, 8] }[r];
    if (Math.random() < soul[0]) res.souls = (res.souls || 0) + randInt(soul[1], soul[2]);
    if (Math.random() < { normal: 0.08, elite: 0.25, leader: 0.5, boss: 0.8 }[r]) { res.potions = res.potions || { hp: 0, en: 0, atk: 0 }; res.potions[pick(['hp', 'hp', 'en', 'atk'])]++; }
    // Linh Phù (chiêu mộ tướng) và rương báu
    const tk = { normal: [0.04, 1, 1], elite: [0.2, 1, 2], leader: [0.6, 2, 4], boss: [1, 4, 8] }[r];
    if (Math.random() < tk[0]) res.tokens = (res.tokens || 0) + randInt(tk[1], tk[2]) + (r === 'normal' ? 0 : Math.floor(lv / 50));
    const chest = r === 'boss' ? (lv >= 100 && Math.random() < 0.1 ? 'divine' : Math.random() < 0.6 ? 'gold' : 'silver')
      : r === 'leader' ? (Math.random() < 0.3 ? 'silver' : Math.random() < 0.4 ? 'bronze' : null)
      : r === 'elite' ? (Math.random() < 0.06 ? 'bronze' : null) : Math.random() < 0.006 ? 'bronze' : null;
    if (chest) { res.chests = res.chests || {}; res.chests[chest] = (res.chests[chest] || 0) + 1; }
    typeof track === 'function' && track('kill_' + r);
  }
  typeof track === 'function' && track('win');
  if (res.souls) res.notes.push(`💠 +${res.souls} Hồn Tinh (dùng để đột phá tướng)`);
  if (res.potions) res.notes.push(Object.entries(res.potions).filter(([, n]) => n).map(([k, n]) => `${POTIONS[k].icon} +${n} ${POTIONS[k].name}`).join(' · '));
  res.gold = (res.gold + board.gold) * teamBonus('goldPct');
  res.exp = (res.exp + board.exp) * expScale(lv) * teamBonus('expPct');
  if (battle.env) { res.gold *= 1 + (battle.env.gold || 0); res.exp *= 1 + (battle.env.exp || 0); }
  const q = battle.quest;
  if (q && !S.cleared[q.id] && !S.pending[q.id]) {
    S.pending[q.id] = true;
    res.report = true;
    res.notes.push('📜 Đã xong việc! Mở Sổ nhiệm vụ để báo cáo nhận thưởng.');
  }
  return payOut(res);
}

/** Thêm một tướng vào danh sách; đội còn chỗ thì cho vào luôn. */
function joinHero(id) {
  if (S.heroes.includes(id)) return false;
  S.heroes.push(id);
  if (S.team.length < S.teamMax) S.team.push(id);
  if (S.autoEquip !== false) autoEquip();
  return true;
}
/** Tướng thưởng của một nhiệm vụ mà người chơi chưa có. */
const questHero = q => Object.values(HEROES).find(h => h.questId === q.id && !S.heroes.includes(h.id));

/** Báo cáo một nhiệm vụ đã xong với trưởng làng. */
function reportQuest(q) {
  if (!S.pending[q.id]) return null;
  delete S.pending[q.id];
  if (S.accepted) delete S.accepted[q.id];
  S.cleared[q.id] = true;
  const lv = q.lv, isBoss = q.foes.some(f => f[3] === 'boss');
  const res = { gold: killGold(lv) * (isBoss ? 25 : 6), exp: expNeed(lv) * (isBoss ? 0.8 : 0.3) * expScale(lv), stones: [0, 0, 0, 0], items: [], notes: [] };
  res.stones[rollStone(lv, isBoss ? 'boss' : 'elite')] += (isBoss ? 5 : 2) + Math.floor(lv / 60);
  if (isBoss || Math.random() < 0.45) res.items.push(rollItem(lv, isBoss ? 'questBoss' : 'quest'));
  if (q.id === 'm9_9') res.items.push(withPlus(randomSetPiece(lv, true), 'questBoss'));
  // thưởng thêm khi báo cáo: Linh Phù, Hồn Tinh, đan dược, rương
  res.tokens = isBoss ? 15 + Math.floor(lv / 15) : 3 + Math.floor(lv / 40);
  res.souls = isBoss ? randInt(6, 10) : Math.random() < 0.4 ? randInt(1, 3) : 0;
  if (res.souls) res.notes.push(`💠 +${res.souls} Hồn Tinh (đột phá tướng)`);
  res.potions = { hp: 1 + (isBoss ? 1 : 0), en: isBoss ? 1 : 0, atk: isBoss ? 1 : 0 };
  res.chests = isBoss ? { [lv >= 100 ? 'divine' : 'gold']: 1 } : Math.random() < 0.3 ? { [lv >= 60 ? 'silver' : 'bronze']: 1 } : null;
  // thưởng theo loại nhiệm vụ
  const K = q.kind;
  if (K === 'tour') { res.gold *= 2; res.tokens += 10; res.items.push(rollItem(lv, 'questBoss')); res.notes.push('🏆 Đoạt ngôi đầu đại hội! Thưởng vàng gấp đôi.'); }
  if (K === 'duel') { res.gold *= 1.4; res.tokens += 4; res.notes.push('🥊 Thắng lôi đài: danh tiếng vang xa.'); }
  if (K === 'sect') { res.tokens += 12; res.souls += 2; res.notes.push('⛩ Qua khảo hạch tông môn: được truyền tâm pháp (+Linh Phù, +Hồn Tinh).'); }
  if (K === 'cave') { res.stones[rollStone(lv, 'boss')] += 3; res.chests = { ...(res.chests || {}), [lv >= 60 ? 'silver' : 'bronze']: 1 }; res.notes.push('🕳 Trong hang còn sót kho báu cổ.'); }
  if (K === 'escort') { res.gold *= 1.6; res.notes.push('🛡 Đoàn tới nơi an toàn: tiền công hậu hĩnh.'); }
  if (K === 'realm') { res.items.push(withPlus(rollItem(lv, 'questBoss'), 'questBoss')); res.potions.atk += 1; res.notes.push('🌀 Bí cảnh khép lại, để lại bảo vật bên trong.'); }
  if (q.id === 'm29_9') res.items.push(withPlus(randomSetPiece(lv, 'eternal'), 'questBoss'), withPlus(randomSetPiece(lv, 'genesis'), 'questBoss'));
  const gift = questHero(q);
  if (gift && joinHero(gift.id)) res.notes.push(`${gift.icon} ${gift.name} — ${gift.title} (hệ ${ELEMENTS[gift.el].name}) cảm phục và xin đi theo!`);
  const un = BOSS_UNLOCKS[q.id];
  if (un) {
    if (un.teamMax) S.teamMax = Math.max(S.teamMax, un.teamMax);
    if (un.companion) {
      const nw = Object.keys(HEROES).find(h => HEROES[h].starter && !S.heroes.includes(h));
      if (nw) {
        S.heroes.push(nw); S.team.push(nw);
        res.notes.push(`${HEROES[nw].icon} ${HEROES[nw].name} — ${HEROES[nw].title} (hệ ${ELEMENTS[HEROES[nw].el].name}) đã vào đội!`);
      }
    }
    res.notes.push(un.text);
  }
  return payOut(res);
}
const reportable = areaId => AREAS[areaId].quests.filter(q => S.pending[q.id]);

const isAreaOpen = i => !!S.admin || orderPos(i) === 0 || !!S.cleared[AREAS[prevArea(i)].quests[9].id] || !!S.cleared[AREAS[i].quests[0].id];   // tài khoản cũ: vùng đã từng làm vẫn mở
const questMinLevel = q => Math.max(1, q.lv - BALANCE.questLevelGap);
const isQuestUnlocked = (area, qi) => !!S.admin || isAreaOpen(area.id) && (qi === 0 || !!S.cleared[area.quests[qi - 1].id]);
const isQuestOpen = (area, qi) => !!S.admin || isQuestUnlocked(area, qi) && (!!S.cleared[area.quests[qi].id] || S.level >= questMinLevel(area.quests[qi]));
/** Vùng cày phù hợp nhất với cấp hiện tại. */
const farmArea = () => AREA_ORDER.reduce((best, id) => (isAreaOpen(id) && AREAS[id].quests[0].lv <= S.level + 2 ? id : best), 0);
