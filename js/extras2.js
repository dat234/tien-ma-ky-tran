'use strict';
/* ===== TIỆN ÍCH CÀY: săn liên tục, bán/phân giải đồ hàng loạt, Bí Cảnh theo ngày trong tuần ===== */

/* ----- Săn quái: một trận hoặc săn liên tục (tự đánh, tự nhận thưởng, dừng khi thua) ----- */
function huntMenu() {
  modal(`<h3>🗡 Săn quái · ${AREAS[S.map].name}</h3>
    <p>Săn liên tục: tướng tự đánh, tự nhận thưởng rồi vào trận tiếp. Dừng khi thua, rút lui hoặc bấm ⏹.</p>
    <div class="row"><button data-m="one">Săn 1 trận</button><button class="gold" data-m="loop">🔁 Săn liên tục</button><button data-m="no">Đóng</button></div>`, {
    one: () => startBattle(wildBattle(S.map, 'Săn quái', true), villageScreen),
    loop: autoHunt,
  });
}
function autoHunt() {
  const run = { n: 0, gold: 0, exp: 0, stones: [0, 0, 0, 0], items: [], souls: 0, ups: 0, stop: false, t0: Date.now() };
  const wasAuto = S.auto;
  S.auto = true;
  const bar = document.createElement('div');
  bar.className = 'huntbar';
  document.body.appendChild(bar);
  const paint = () => {
    bar.innerHTML = `<b>🔁 Săn liên tục</b><span>Trận ${run.n}</span><span>🪙 ${fmt(run.gold)}</span><span>📜 ${fmt(run.exp)}</span><span>🎁 ${run.items.length}</span>${run.souls ? `<span>💠 ${run.souls}</span>` : ''}
      <button ${run.stop ? 'disabled' : ''}>${run.stop ? 'Dừng sau trận này' : '⏹ Dừng'}</button>`;
  };
  bar.onclick = e => { if (e.target.closest('button')) { run.stop = true; paint(); } };
  const finish = why => {
    bar.remove(); S.auto = wasAuto; save();
    const mins = Math.max(1, Math.round((Date.now() - run.t0) / 60000));
    const best = run.items.slice().sort((a, b) => rarity(b) - rarity(a) || b.q - a.q || b.plus - a.plus).slice(0, 8);
    rewardScreen({ gold: run.gold, exp: run.exp, stones: run.stones, items: best, levelUps: run.ups, equipped: 0,
      notes: [`${why} · ${run.n} trận thắng trong ~${mins} phút`, `Tổng ${run.items.length} món đồ${run.items.length > best.length ? ` (hiện ${best.length} món tốt nhất)` : ''}${run.souls ? ` · 💠 ${run.souls} Hồn Tinh` : ''}`] },
    [['Săn tiếp 🔁', autoHunt], ['Về bản đồ ▸', villageScreen]]);
  };
  const next = () => {
    if (run.stop) return finish('Đã dừng');
    const info = wildBattle(S.map, `Săn liên tục · trận ${run.n + 1}`, true);
    info.onResult = (win, fled, b) => {
      if (fled) return finish('Đã rút lui');
      if (!win) return finish('Thua trận — tự dừng');
      const soulsBefore = S.souls || 0;
      const r = grantRewards(info, b.loot);
      run.n++; run.gold += r.gold; run.exp += r.exp; run.ups += r.levelUps || 0;
      r.stones.forEach((n, i) => { run.stones[i] += n; });
      run.items.push(...r.items); run.souls += (S.souls || 0) - soulsBefore;
      if (r.levelUps) toast(`✨ Lên Lv ${S.level}!`);
      paint();
      setTimeout(next, 700);
    };
    startBattle(info);
  };
  paint();
  next();
}

/* ----- Bán / phân giải đồ hàng loạt ----- */
const BULK_RULES = [
  ['q0', 'Đồ Thường (không sao)', it => it.q === 0],
  ['q1', 'Tới 1 sao', it => it.q <= 1],
  ['q2', 'Tới 2 sao', it => it.q <= 2],
  ['q3', 'Tới 3 sao', it => it.q <= 3],
  ['q4', 'Tới 4 sao', it => it.q <= 4],
  ['low', 'Thấp hơn cấp bạn ≥ 20', it => it.lv <= S.level - 20],
];
/** Dọn theo phẩm cấp: 't3' = mọi đồ phẩm Linh Phẩm (tier 3)… */
const bulkRule = key => key[0] === 't' ? [key, TIERS[+key.slice(1)].name, it => ITEMS[it.id].tier === +key.slice(1)] : BULK_RULES.find(r => r[0] === key) || BULK_RULES[0];
/** Đồ được phép dọn: không đang mặc, không khóa, không đồ bộ, chưa nâng từ +5. Dọn theo sao/cấp không đụng đồ Chí Tôn trở lên; dọn theo phẩm cấp thì chọn phẩm nào dọn phẩm đó. */
const bulkSafe = (it, byTier = false) => !ownerOf(it.uid) && !(S.lock && S.lock[it.uid]) && ITEMS[it.id].set === null && (byTier || ITEMS[it.id].tier < 6) && it.plus < 5;
/** Đá nhận được khi phân giải: phẩm càng cao, càng nhiều sao, cộng càng cao thì đá càng tốt. */
const salvageOf = it => {
  const d = ITEMS[it.id], t = d.tier, q = it.q, set = d.set !== null ? 1 : 0;
  return [1 + q + Math.floor(it.plus / 2), t >= 3 ? 1 + Math.floor(q / 2) + set : 0, t >= 5 && q >= 2 ? 1 + Math.floor((q - 2) / 2) + set : 0, t >= 7 && q >= 5 ? 1 + (q >= 7 ? 1 : 0) + set : 0];
};
const stoneText = st => st.map((n, i) => (n ? `<span style="color:${STONES[i].color}">◆${n}</span>` : '')).join(' ');
function bulkModal(after) {
  const rule = bulkRule(UI.bulk || 'q0'), byTier = rule[0][0] === 't';
  const list = S.inv.filter(it => bulkSafe(it, byTier) && rule[2](it));
  const tiersHave = [...new Set(S.inv.filter(it => bulkSafe(it, true)).map(it => ITEMS[it.id].tier))].sort((a, b) => a - b);
  const gold = list.reduce((a, it) => a + sellPrice(it), 0);
  const st = list.reduce((a, it) => salvageOf(it).map((n, i) => a[i] + n), [0, 0, 0, 0]);
  const m = modal(`<div class="bulk"><h3>🧹 Dọn kho nhanh</h3>
    <p class="dim">Không bao giờ đụng tới: đồ đang mặc, đồ đã khóa 🔒, đồ bộ, đồ đã nâng từ +5.</p>
    <b class="dim">Theo sao / cấp</b>
    <div class="tabs">${BULK_RULES.map(([k, name]) => `<button class="${k === rule[0] ? 'on' : ''}" data-c="${k}">${name}</button>`).join('')}</div>
    <b class="dim">Theo phẩm cấp (mọi số sao)</b>
    <div class="tabs">${tiersHave.length ? tiersHave.map(t => `<button class="${'t' + t === rule[0] ? 'on' : ''}" style="color:${TIERS[t].color}" data-c="t${t}">${TIERS[t].name}</button>`).join('') : '<small class="dim">Không có món nào dọn được</small>'}</div>
    <p><b>${list.length}</b> món phù hợp.</p>
    <div class="row"><button class="gold" data-c="sell" ${list.length ? '' : 'disabled'}>Bán hết · 🪙 ${fmt(gold)}</button>
      <button data-c="salv" ${list.length ? '' : 'disabled'}>Phân giải thành đá · ${stoneText(st)}</button>
      <button data-m="close">Đóng</button></div>
    <p class="dim">Muốn tự chọn từng món? <button data-c="pick">☑ Chọn nhiều trong kho</button></p></div>`, { close: after });
  m.addEventListener('click', e => {
    const b = e.target.closest('[data-c]'); if (!b) return;
    const k = b.dataset.c;
    if (k === 'sell' || k === 'salv') {
      const gone = new Set(list.map(it => it.uid));
      S.inv = S.inv.filter(it => !gone.has(it.uid));
      if (k === 'sell') { S.gold += gold; toast(`Đã bán ${list.length} món · +🪙 ${fmt(gold)}`); }
      else { st.forEach((n, i) => { S.stones[i] += n; }); toast(`Đã phân giải ${list.length} món thành đá`); }
      SFX.notes([520, 660, 880], 60, 0.15); save(); m.remove(); after();
    } else if (k === 'pick') { m.remove(); UI.multi = true; UI.msel = new Set(); bagScreen(); }
    else { UI.bulk = k; m.remove(); bulkModal(after); }
  });
}

/* ----- Bí Cảnh: mỗi ngày mở cửa khác nhau, 3 lượt/ngày ----- */
const DAILY_REALMS = [
  { id: 'gold', name: 'Kim Khố Bí Cảnh', icon: 'gold', days: [1, 4, 0], desc: 'Kho báu cổ: thưởng rất nhiều vàng.', give: (r, k) => { r.gold += killGold(S.level) * 60 * k; } },
  { id: 'stone', name: 'Linh Thạch Động', icon: 'stone', days: [2, 5, 0], desc: 'Mạch đá linh: thưởng đá nâng cấp.', give: (r, k) => { for (let i = 0; i < 4 + 3 * k; i++) r.stones[rollStone(S.level, k >= 2 ? 'boss' : 'leader')]++; } },
  { id: 'soul', name: 'Hồn Điện', icon: 'soul', days: [3, 6, 0], desc: 'Điện thờ anh linh: Hồn Tinh và đan dược.', give: (r, k) => { r.souls += 3 + 4 * k; r.potions.hp += k; r.potions.en += k; r.potions.atk += Math.floor(k / 2) + 1; } },
];
const REALM_DIFF = [
  { name: 'Sơ', lv: -5, foes: [['elite']], k: 1 },
  { name: 'Trung', lv: 0, foes: [['elite'], ['elite']], k: 2 },
  { name: 'Cao', lv: 4, foes: [['leader'], ['elite']], k: 3.5 },
];
const WEEKDAY = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
function realmData() {
  ensureExtras();
  if (!S.realm || S.realm.day !== today()) S.realm = { day: today(), left: 3 };
  return S.realm;
}
/** Vùng hợp cấp người chơi để lấy quái Bí Cảnh. */
const areaForLevel = () => { const i = AREA_ORDER.find(id => AREAS[id].quests[9].lv >= S.level); return i === undefined ? AREA_ORDER[AREA_ORDER.length - 1] : i; };
function realmScreen() {
  const d = realmData(), wd = new Date().getDay();
  screen(`${topbar('🌀 Bí Cảnh')}
    <p class="note-c">Mỗi ngày mở một số Bí Cảnh (Chủ nhật mở tất cả). Còn <b>${d.left}/3</b> lượt hôm nay. Thua không mất lượt.</p>
    <div class="realms">${DAILY_REALMS.map(rl => {
      const open = rl.days.includes(wd);
      return `<div class="panel realm ${open ? '' : 'closed'}">${ico(rl.icon, 'xl')}<h3>${rl.name}</h3><p>${rl.desc}</p>
        <small>Mở: ${rl.days.map(x => WEEKDAY[x]).join(', ')}</small>
        <div class="row">${REALM_DIFF.map((df, i) => `<button class="${i === 1 ? 'gold' : ''}" ${open && d.left > 0 ? '' : 'disabled'} data-act="go" data-r="${rl.id}" data-i="${i}">${df.name} · Lv${Math.max(1, S.level + df.lv)}</button>`).join('')}</div></div>`;
    }).join('')}</div>`, {
    ...NAV,
    go: x => {
      const rl = DAILY_REALMS.find(r => r.id === x.r), df = REALM_DIFF[+x.i], area = AREAS[areaForLevel()], lv = Math.max(1, S.level + df.lv);
      const info = { title: `${rl.name} · ${df.name}`, areaId: area.id, lv, quest: null, noLoot: true,
        enemies: df.foes.map(([rank]) => makeEnemy([...pick(area.mobs), rank], lv)) };
      info.onResult = (win, fled) => {
        if (!win || fled) { toast(fled ? 'Đã rời Bí Cảnh' : 'Thất bại — chưa mất lượt'); return realmScreen(); }
        realmData().left--;
        const r = { gold: 0, exp: killExp(lv) * 3, stones: [0, 0, 0, 0], items: [], notes: [], souls: 0, potions: { hp: 0, en: 0, atk: 0 } };
        rl.give(r, df.k);
        if (df.k >= 2 && Math.random() < 0.5) r.items.push(rollItem(lv, df.k >= 3 ? 'boss' : 'leader'));
        if (r.souls) r.notes.push(`💠 +${r.souls} Hồn Tinh`);
        const pots = Object.entries(r.potions).filter(([, n]) => n).map(([k, n]) => `${POTIONS[k].icon} +${n} ${POTIONS[k].name}`).join(' · ');
        if (pots) r.notes.push(pots);
        track('realm'); track('win');
        rewardScreen(payOut(r), [['Bí Cảnh ▸', realmScreen]]);
      };
      startBattle(info);
    },
  });
}
