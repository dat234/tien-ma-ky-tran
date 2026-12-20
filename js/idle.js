'use strict';
/* ===== CÀY ẢI: đội tự săn quái liên tục ở một ải, kể cả khi tắt game (tính theo giờ thật, tối đa 12 giờ chưa nhận) ===== */

const IDLE = {
  maxSec: 12 * 3600,   // tích tối đa 12 giờ, quá thì ngừng cộng tới khi nhận thưởng
  perHour: 90,         // số trận/giờ khi đội đủ mạnh
  eff: 0.85,           // tỉ lệ rơi đồ/đá bằng 85% đánh tay
  goldEff: 0.4,        // vàng bằng 40% đánh tay
  expEff: 0.25,        // EXP bằng 25%: treo máy để gom đồ và tài nguyên, lên cấp chủ yếu vẫn nhờ đánh tay
  keep: 30,            // giữ 30 món tốt nhất, còn lại tự phân giải thành đá
  tickMs: 30000,
};

const idleEmpty = () => ({ sec: 0, kills: 0, carry: 0, gold: 0, exp: 0, stones: [0, 0, 0, 0], souls: 0, tokens: 0, potions: { hp: 0, en: 0, atk: 0 }, chests: {}, items: [], salvaged: 0 });
function idleData() {
  if (!S.idle) S.idle = { on: false, area: 0, last: Date.now(), acc: idleEmpty() };
  return S.idle;
}
/** Ải được treo: đã mở và quái không cao hơn mình quá 2 cấp. */
const idleAreas = () => AREA_ORDER.filter(i => (S.admin || isAreaOpen(i)) && AREAS[i].quests[0].lv <= S.level + 2);
const idleLv = i => { const q = AREAS[i].quests; return Math.max(q[0].lv, Math.min(q[q.length - 1].lv, S.level)); };
/** Tốc độ săn so với mức chuẩn: đội mạnh hơn quái thì nhanh hơn (0.3 – 1.6). */
function idleSpeed(i) {
  const lv = idleLv(i), ref = refStats(lv, Math.max(0, refPlus(lv) - 1), 1 + Math.min(0.3, lv / 600));
  const refPow = ref.hp * 0.12 + ref.atk * 2 + ref.armor + ref.pen + (ref.crit * 8 + ref.critDmg) * growth(S.level);
  const mine = S.team.reduce((a, id) => a + power(id), 0) / Math.max(1, S.team.length);
  const lowBonus = 1 + Math.max(0, S.level - AREAS[i].quests[AREAS[i].quests.length - 1].lv) * 0.02;   // ải thấp đánh nhanh hơn
  return Math.max(0.3, Math.min(1.6, Math.pow(mine / refPow, 1.5) * lowBonus));
}
const idleRate = i => Math.round(IDLE.perHour * idleSpeed(i));

/** Cộng dồn thời gian đã trôi qua (lúc đang chơi lẫn lúc tắt game). */
function idleTick(now = Date.now()) {
  if (!S) return 0;
  const d = idleData();
  if (!d.on) { d.last = now; return 0; }
  const room = IDLE.maxSec - d.acc.sec, sec = Math.max(0, Math.min(room, (now - d.last) / 1000));
  d.last = now;
  if (sec <= 0) return 0;
  const acc = d.acc, lv = idleLv(d.area), area = d.area;
  acc.sec += sec;
  acc.carry += sec / 3600 * idleRate(area);
  const n = Math.floor(acc.carry);
  acc.carry -= n;
  for (let k = 0; k < n; k++) idleKill(acc, lv);
  // giữ món tốt nhất, phân giải phần dư
  if (acc.items.length > IDLE.keep) {
    acc.items.sort((a, b) => rarity(b) - rarity(a) || b.q - a.q || ITEMS[b.id].tier - ITEMS[a.id].tier || b.plus - a.plus || b.lv - a.lv);
    for (const it of acc.items.splice(IDLE.keep)) { salvageOf(it).forEach((v, i) => { acc.stones[i] += v; }); acc.salvaged++; }
  }
  return n;
}
/** Một trận treo máy: quái thường 68%, Tinh Anh 24%, Thống Lĩnh 7%, Boss 1%; đồ rơi theo đúng loại quái (Thống Lĩnh/Boss ra đồ xịn hơn). */
function idleKill(acc, lv) {
  const x = Math.random(), r = x < 0.01 ? 'boss' : x < 0.08 ? 'leader' : x < 0.32 ? 'elite' : 'normal', k = RANK_REWARD[r], e = IDLE.eff, big = r !== 'normal';
  acc.kills++;
  acc.gold += killGold(lv) * k * LOOT.gold * IDLE.goldEff;
  acc.exp += killExp(lv) * k * IDLE.expEff;
  if (Math.random() < LOOT.item[r][0] * e) acc.items.push(rollItem(lv, r));
  if (Math.random() < LOOT.item[r][1] * e) acc.items.push(rollItem(lv, r));
  if (Math.random() < LOOT.stone[r] * curve('stone', lv) * e) { const [lo, hi] = LOOT.stoneN[r]; acc.stones[rollStone(lv, r)] += randInt(lo, hi); }
  if (Math.random() < (big ? 0.35 : 0.04) * e) acc.souls += big ? randInt(1, r === 'normal' || r === 'elite' ? 2 : 3) : 1;
  if (Math.random() < (big ? 0.2 : 0.04) * e) acc.tokens += 1;
  if (Math.random() < (big ? 0.25 : 0.08) * e) acc.potions[pick(['hp', 'hp', 'en', 'atk'])]++;
  if (Math.random() < (r === 'boss' ? 0.4 : r === 'leader' ? 0.15 : big ? 0.06 : 0.006) * e) acc.chests.bronze = (acc.chests.bronze || 0) + 1;
}

/** Nhận hết thưởng đã tích. */
function idleClaim(after) {
  idleTick();
  const d = idleData(), a = d.acc;
  if (!a.kills) return toast('Chưa săn được trận nào. Đợi thêm một lát nhé!');
  const res = { gold: a.gold * teamBonus('goldPct'), exp: a.exp * expScale(idleLv(d.area)) * teamBonus('expPct'), stones: a.stones, items: a.items, souls: a.souls, tokens: a.tokens,
    potions: a.potions, chests: a.chests, notes: [] };
  res.notes.push(`⛺ Cày ải ${AREAS[d.area].name}: ${fmt(a.kills)} trận trong ${idleTime(a.sec)}`);
  if (a.salvaged) res.notes.push(`⚗ Đã tự phân giải ${a.salvaged} món dư thành đá (giữ ${IDLE.keep} món tốt nhất)`);
  if (a.souls) res.notes.push(`💠 +${a.souls} Hồn Tinh`);
  d.acc = idleEmpty();
  payOut(res);
  typeof track === 'function' && track('win');
  rewardScreen(res, [['Tiếp tục ▸', after]]);
}
const idleTime = sec => { const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60); return h ? `${h} giờ ${m} phút` : m ? `${m} phút` : `${Math.floor(sec)} giây`; };

function idleScreen() {
  idleTick(); save();
  const d = idleData(), a = d.acc, areas = idleAreas();
  if (!areas.includes(d.area)) d.area = areas[areas.length - 1] || 0;
  const full = a.sec >= IDLE.maxSec, rate = idleRate(d.area), sp = idleSpeed(d.area);
  const st = a.stones.map((n, i) => (n ? `<span style="color:${STONES[i].color}">◆${fmt(n)}</span>` : '')).join(' ');
  screen(`${topbar('⛺ Cày Ải')}
    <div class="idle">
      <div class="panel idlenow">
        <h3>${d.on ? `🔥 Đang cày: ${AREAS[d.area].name}` : '⏸ Chưa cày ải'}</h3>
        <p>Quái Lv <b>${idleLv(d.area)}</b> · tốc độ <b>${fmt(rate)} trận/giờ</b> <small class="dim">(${sp >= 1.2 ? 'đội rất mạnh' : sp >= 0.9 ? 'vừa sức' : sp >= 0.6 ? 'hơi yếu — nâng đồ để nhanh hơn' : 'quá yếu — chọn ải thấp hơn'})</small></p>
        <div class="idlebar"><i style="width:${Math.min(100, a.sec / IDLE.maxSec * 100)}%"></i><span>${idleTime(a.sec)} / 12 giờ${full ? ' · ĐẦY, hãy nhận thưởng!' : ''}</span></div>
        <div class="idleloot">
          <span>⚔ ${fmt(a.kills)} trận</span><span>${ico('gold', 'sm')} ${fmt(a.gold * teamBonus('goldPct'))}</span><span>${ico('exp', 'sm')} ${fmt(a.exp * expScale(idleLv(d.area)) * teamBonus('expPct'))}</span>
          <span>🎁 ${a.items.length} món${a.salvaged ? ` (+${a.salvaged} đã phân giải)` : ''}</span>${st ? `<span>${st}</span>` : ''}${a.souls ? `<span>💠 ${a.souls}</span>` : ''}${a.tokens ? `<span>🔖 ${a.tokens}</span>` : ''}
        </div>
        ${a.items.length ? `<div class="idleitems">${a.items.slice().sort((x, y) => y.q - x.q || rarity(y) - rarity(x)).slice(0, 10).map(it => itemIcon(it)).join('')}</div>` : ''}
        <div class="row">
          <button class="gold" data-act="claim" ${a.kills ? '' : 'disabled'}>🎁 Nhận thưởng</button>
          <button data-act="toggle">${d.on ? '⏸ Dừng cày' : '▶ Bắt đầu cày'}</button>
        </div>
        <p class="dim">Đội tự săn quái liên tục, cả khi bạn tắt game. Vàng bằng 40%, EXP bằng 25%, đồ và đá rơi bằng 85% đánh tay (có cả Thống Lĩnh và Boss nên ra đồ xịn). Tích tối đa 12 giờ thì dừng, nhớ quay lại nhận. Đổi ải sẽ tự nhận thưởng đang có.</p>
      </div>
      <h3>Chọn ải</h3>
      <div class="idleareas">${areas.map(i => `<button class="panel ${i === d.area ? 'on' : ''}" data-act="area" data-i="${i}" style="--ac:${AREAS[i].color}">
        <b>${AREAS[i].icon} ${AREAS[i].name}</b><small>Quái Lv ${idleLv(i)} · ${fmt(idleRate(i))} trận/giờ</small></button>`).join('')}</div>
    </div>`, {
    ...NAV,
    claim: () => idleClaim(idleScreen),
    toggle: () => { idleTick(); d.on = !d.on; d.last = Date.now(); save(); idleScreen(); toast(d.on ? `⛺ Bắt đầu cày ${AREAS[d.area].name}` : 'Đã dừng cày ải'); },
    area: dd => {
      const i = +dd.i; if (i === d.area && d.on) return;
      const go = () => { d.area = i; d.on = true; d.last = Date.now(); save(); idleScreen(); toast(`⛺ Đang cày ${AREAS[i].name}`); };
      idleTick();
      if (d.acc.kills) idleClaim(go); else go();
    },
  });
}

/* Chạy ngầm khi đang mở game; mở game lại sau khi vắng thì báo thưởng đang chờ. */
setInterval(() => { if (S && S.idle && S.idle.on && idleTick()) save(); }, IDLE.tickMs);
const idleGreeted = new Set();   // mỗi tài khoản chỉ báo một lần mỗi lần mở game
const _villageScreen = villageScreen;
villageScreen = function () {
  _villageScreen.apply(this, arguments);
  if (!S || idleGreeted.has(ACCOUNT)) return;
  idleGreeted.add(ACCOUNT);
  const d = idleData(), away = (Date.now() - d.last) / 1000;
  idleTick(); save();
  if (d.on && away > 300 && d.acc.kills) {
    modal(`<h3>⛺ Đội đã cày ải trong lúc bạn vắng mặt</h3><p>${AREAS[d.area].name}: <b>${fmt(d.acc.kills)}</b> trận trong ${idleTime(d.acc.sec)}${d.acc.sec >= IDLE.maxSec ? ' (đã đầy 12 giờ)' : ''}.</p>
      <p>${ico('gold', 'sm')} ${fmt(d.acc.gold)} · ${ico('exp', 'sm')} ${fmt(d.acc.exp)} · 🎁 ${d.acc.items.length} món</p>
      <div class="row"><button data-m="no">Để sau</button><button class="gold" data-m="yes">🎁 Nhận ngay</button></div>`, { yes: () => idleClaim(villageScreen) });
  }
};
