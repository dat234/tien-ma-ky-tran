'use strict';
/* ===== KHO ĐỒ CÁ NHÂN và RƯƠNG BÁU =====
   Kho gom mọi thứ người chơi có: tiền tệ, đá nâng cấp, Hồn Tinh, đan dược, rương báu, trang bị.
   Rương rơi từ quái mạnh và thưởng báo cáo; mở ra một gói ngẫu nhiên theo cấp người chơi. */

GLYPHS.chest = ['#7a4a1a', P('M30 86 Q30 46 100 46 Q170 46 170 86Z', '#c8862f', '#2a1606', 6) + P('M30 86 H170 V160 H30Z', '#a8641a', '#2a1606', 6)
  + P('M30 100 H170 M100 46 V160', 'none', '#ffd24a', 10) + C(100, 104, 14, '#ffe08a', 'stroke="#2a1606" stroke-width="5"')];

const CHESTS = {
  bronze: { name: 'Rương Đồng',      icon: '🟫', color: '#d8a070', desc: 'Vàng, đá thô/linh, đôi khi có trang bị và đan dược.' },
  silver: { name: 'Rương Bạc',       icon: '⬜', color: '#d8e4f0', desc: 'Nhiều vàng và đá, thường có trang bị tốt, Hồn Tinh, Linh Phù.' },
  gold:   { name: 'Rương Vàng',      icon: '🟨', color: '#ffd24a', desc: 'Trang bị chắc chắn, đá quý, Hồn Tinh và Linh Phù dồi dào.' },
  divine: { name: 'Bảo Rương Thần',  icon: '🟪', color: '#ff8ae6', desc: 'Kho báu thần: 2 trang bị cấp boss, có thể ra đồ bộ, Đá Thần.' },
};
const CHEST_ORDER = ['bronze', 'silver', 'gold', 'divine'];

function ensureVault() {
  S.chests = S.chests || { bronze: 0, silver: 0, gold: 0, divine: 0 };
  S.lock = S.lock || {};
}

/** Nội dung một rương, tính theo cấp người chơi. */
function chestLoot(kind, lv = S.level) {
  const res = emptyReward(), K = killGold(lv);
  const T = { bronze: [2, 'normal', [2, 4], 0.3, 0, [0, 1], 1], silver: [5, 'elite', [3, 6], 0.75, [1, 3], [2, 4], 2],
    gold: [10, 'leader', [5, 8], 1, [3, 6], [5, 10], 3], divine: [25, 'boss', [8, 12], 1, [8, 15], [15, 25], 4] }[kind];
  const [g, rank, [s0, s1], pItem, soul, [t0, t1], pots] = T;
  res.gold = K * g * (0.8 + Math.random() * 0.4);
  res.exp = killExp(lv) * g * 0.15 * expScale(lv);   // rương thiên về đồ và đá, ít EXP
  res.stones[rollStone(lv, rank)] += randInt(s0, s1);
  if (kind !== 'bronze') res.stones[rollStone(lv, rank)] += randInt(1, 3);
  if (kind === 'divine' && Math.random() < 0.35) res.stones[3] += 1;
  if (Math.random() < pItem) res.items.push(rollItem(lv, rank));
  if (kind === 'gold' && Math.random() < 0.4) res.items.push(rollItem(lv, rank));
  if (kind === 'divine') res.items.push(lv >= 120 && Math.random() < 0.25 ? withPlus(randomSetPiece(lv), 'boss') : rollItem(lv, 'boss'));
  if (soul) res.souls = randInt(soul[0], soul[1]);
  const tk = randInt(t0, t1); if (tk) res.tokens = tk;
  res.potions = { hp: 0, en: 0, atk: 0 };
  for (let i = 0; i < pots; i++) if (Math.random() < 0.7) res.potions[pick(['hp', 'hp', 'en', 'atk'])]++;
  if (res.souls) res.notes.push(`💠 +${res.souls} Hồn Tinh`);
  const pn = Object.entries(res.potions).filter(([, n]) => n);
  if (pn.length) res.notes.push(pn.map(([k, n]) => `${POTIONS[k].icon} +${n} ${POTIONS[k].name}`).join(' · '));
  return res;
}
function openChests(kind, n) {
  ensureVault();
  n = Math.min(n, S.chests[kind]);
  if (!n) return toast('Không còn rương này');
  const total = emptyReward(); total.souls = 0; total.tokens = 0; total.potions = { hp: 0, en: 0, atk: 0 };
  for (let i = 0; i < n; i++) {
    const r = chestLoot(kind);
    total.gold += r.gold; total.exp += r.exp; r.stones.forEach((v, j) => { total.stones[j] += v; }); total.items.push(...r.items);
    total.souls += r.souls || 0; total.tokens += r.tokens || 0; for (const k in r.potions) total.potions[k] += r.potions[k];
  }
  S.chests[kind] -= n;
  // trong kho có thể quá nhiều món: chỉ giữ 12 món tốt nhất để màn thưởng gọn, phần còn lại bán luôn
  if (total.items.length > 12) {
    total.items.sort((a, b) => rarity(b) - rarity(a) || b.q - a.q || b.plus - a.plus);
    const sold = total.items.splice(12);
    const g = sold.reduce((s, it) => s + sellPrice(it), 0);
    total.gold += g; total.notes.push(`🪙 Tự bán ${sold.length} món thường được ${fmt(g)} vàng`);
  }
  if (total.souls) total.notes.push(`💠 +${total.souls} Hồn Tinh`);
  const pn = Object.entries(total.potions).filter(([, v]) => v);
  if (pn.length) total.notes.push(pn.map(([k, v]) => `${POTIONS[k].icon} +${v} ${POTIONS[k].name}`).join(' · '));
  total.notes.unshift(`${CHESTS[kind].icon} Đã mở ${n} ${CHESTS[kind].name}`);
  SFX.rare(kind === 'divine' ? 3 : kind === 'gold' ? 2 : 1);
  rewardScreen(payOut(total), [['Về kho ▸', vaultScreen]]);
}

/** Màn kho đồ cá nhân. */
function vaultScreen() {
  ensureVault(); typeof ensureExtras === 'function' && ensureExtras();
  const pot = S.potions || {}, worn = new Set(Object.values(S.equip).flatMap(e => Object.values(e)));
  const card = (icon, name, n, desc, extra = '') => `<div class="vitem"><span class="vic">${icon}</span><div><b>${name}</b> <em>x${fmt(n)}</em><small>${desc}</small>${extra}</div></div>`;
  const tiers = {}; for (const it of S.inv) { const t = ITEMS[it.id].tier; tiers[t] = (tiers[t] || 0) + 1; }
  screen(`${topbar('📦 Kho đồ cá nhân')}
    <div class="vault">
      <section class="panel"><h3>💰 Tiền tệ</h3>
        ${card(ico('gold', 'sm'), 'Vàng', S.gold, 'Mua đồ, nâng cấp, chiêu mộ tướng, đột phá.')}
        ${card('🔖', 'Linh Phù', S.tokens || 0, 'Cần để chiêu mộ tướng mạnh ở Quán Tướng. Rơi từ Tinh Anh, Thống Lĩnh, Boss, báo cáo nhiệm vụ, rương, việc lạ, lôi đài.')}
        ${card('💠', 'Hồn Tinh', S.souls || 0, 'Dùng để Đột Phá tướng (+4% máu/công/giáp mỗi bậc). Rơi nhiều từ Thống Lĩnh và Boss.')}
      </section>
      <section class="panel"><h3>◆ Đá nâng cấp trang bị <small>(đồ Lv120+ cần đá cao hơn một bậc)</small></h3>
        ${STONES.map((s, i) => card(`<span style="color:${s.color}">◆</span>`, s.name, S.stones[i], ['Nâng đồ lên +1 → +3.', 'Nâng đồ lên +4 → +6.', 'Nâng đồ lên +7 → +8.', 'Nâng đồ lên +9 trở lên. Chỉ rơi từ Thống Lĩnh, Boss và Bảo Rương Thần.'][i])).join('')}
      </section>
      <section class="panel"><h3>🧪 Đan dược <small>(dùng trong trận: phím 4/5/6)</small></h3>
        ${Object.entries(POTIONS).map(([k, p]) => card(p.icon, p.name, pot[k] || 0, p.desc)).join('')}
      </section>
      <section class="panel"><h3>🎁 Rương báu</h3>
        ${CHEST_ORDER.map(k => card(CHESTS[k].icon, `<span style="color:${CHESTS[k].color}">${CHESTS[k].name}</span>`, S.chests[k], CHESTS[k].desc,
          S.chests[k] ? `<div class="row"><button data-act="open" data-k="${k}" data-n="1">Mở 1</button>${S.chests[k] > 1 ? `<button class="gold" data-act="open" data-k="${k}" data-n="${S.chests[k]}">Mở hết (${S.chests[k]})</button>` : ''}</div>` : '')).join('')}
      </section>
      <section class="panel wide"><h3>🛡 Trang bị <small>${S.inv.length} món · đang mặc ${worn.size} · đã khóa ${Object.keys(S.lock).length}</small></h3>
        <div class="vtiers">${Object.keys(tiers).sort((a, b) => a - b).map(t => `<span style="color:${TIERS[t].color}">${TIERS[t].name}: ${tiers[t]}</span>`).join('')}</div>
        <div class="row"><button class="gold" data-act="bag">🎒 Mở túi trang bị</button><button data-act="bulk">🧹 Dọn kho nhanh</button></div>
      </section>
    </div>`, {
    ...NAV,
    open: d => openChests(d.k, +d.n),
    bag: bagScreen,
    bulk: () => bulkModal(vaultScreen),
  });
}
