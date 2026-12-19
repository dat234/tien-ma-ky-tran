'use strict';
/* ===== TÀI KHOẢN ADMIN: mở hết mọi thứ để trải nghiệm bản đồ, boss, trang bị. Lưu riêng, không đụng tài khoản thường. ===== */

const ADMIN_SLOTS = Object.keys(SLOTS);

function newAdmin() {
  S = null;
  newGame('fire');
  Object.assign(S, { admin: true, name: 'Admin', heroes: Object.keys(HEROES), team: Object.keys(HEROES).slice(0, 3), teamMax: 3, autoEquip: false, god: false, oneHit: false });
  S.inv = []; S.equip = {};
  adminLevel(MAX_LEVEL);
  S.team = ['origin', 'thanatos', 'nuwa'].filter(id => HEROES[id]);
  adminGenesisTeam();
  adminRefill();
  adminAscendAll();
  S.adminV = ADMIN_VERSION;
  save();
}
function adminLevel(lv) {
  S.level = Math.max(1, Math.min(MAX_LEVEL, Math.round(lv) || 1));
  S.exp = 0;
}
/* Phiên bản bảng admin: tài khoản admin cũ được bổ sung đồ mới khi mở bảng. */
const ADMIN_VERSION = 2;
function adminRefill() {
  S.gold = 999e9; S.stones = [9999, 9999, 9999, 9999];
  if (typeof ensureExtras === 'function') ensureExtras();
  if (typeof ensureVault === 'function') ensureVault();
  S.tokens = Math.max(S.tokens || 0, 99999); S.souls = Math.max(S.souls || 0, 99999);
  S.potions = { hp: 999, en: 999, atk: 999 };
  for (const k of Object.keys(S.chests || {})) S.chests[k] = Math.max(S.chests[k], 20);
}
const ETERNAL_SETS = () => SETS.map((s, i) => i).filter(i => SETS[i].eternal);
const GENESIS_SETS = () => SETS.map((s, i) => i).filter(i => SETS[i].genesis);
function adminGenesisTeam() { const list = GENESIS_SETS(); S.team.forEach((hero, i) => adminWearSet(hero, list[i % list.length])); }
/** Mỗi người trong đội mặc một bộ Vĩnh Hằng khác nhau, +10 Truyền Thuyết. */
function adminEternalTeam() { const list = ETERNAL_SETS(); S.team.forEach((hero, i) => adminWearSet(hero, list[i % list.length])); }
function adminAscendAll() { if (typeof ensureExtras === 'function') ensureExtras(); S.ascend = S.ascend || {}; for (const id of Object.keys(HEROES)) S.ascend[id] = ASC_MAX; }

/** Thêm một món rồi mặc ngay; món cũ đang mặc ở ô đó bị bỏ nếu không còn ai dùng, cho kho đỡ đầy. */
function adminGive(id, hero, quality = MAX_STARS, plus = BALANCE.maxPlus) {
  const def = ITEMS[id];
  const it = makeItem(id, Math.max(1, tierLv(def), S.level), quality);
  it.plus = plus;
  addItem(it);
  if (hero) {
    const old = (S.equip[hero] || {})[def.slot];
    equipItem(hero, it.uid);
    if (old && !ownerOf(old)) S.inv = S.inv.filter(x => x.uid !== old);
  }
  return it;
}
const adminWearSet = (hero, set) => ADMIN_SLOTS.forEach(slot => adminGive(`set_${set}_${slot}`, hero));
/** Đồ đúng cấp hiện tại cho cả đội: dùng để thử độ khó như người chơi thật. */
function adminGearByLevel(quality, plus) {
  const tier = normalTier(S.level);
  for (const hero of S.team) for (const slot of ADMIN_SLOTS) adminGive(`${slot}_${tier}_0`, hero, quality, plus);
}

function adminScreen() {
  if (!S.admin) return villageScreen();
  S.heroes = Object.keys(HEROES);   // luôn có đủ mọi nhân vật, kể cả người mới thêm
  if ((S.adminV || 0) < ADMIN_VERSION) { adminRefill(); adminAscendAll(); S.adminV = ADMIN_VERSION; save(); }
  S.tokens = Math.max(S.tokens || 0, 99999);
  UI.adminHero = S.heroes.includes(UI.adminHero) ? UI.adminHero : S.team[0];
  const done = (text, color = '#ffd23a') => { save(); adminScreen(); toast(text); FX.flash(color, 0.4); };
  const fightRow = a => {
    const leader = a.quests.findIndex(q => q.foes.some(f => f.includes('leader')));
    return `<div class="adm-row"><b>${REALMS[a.realm].name.split(' ')[0]} ${a.order % 10 + 1}. ${a.name}</b><span>
      <button data-act="fight" data-a="${a.id}" data-q="0">Quái đầu · Lv ${a.quests[0].lv}</button>
      ${leader >= 0 ? `<button data-act="fight" data-a="${a.id}" data-q="${leader}">Thống Lĩnh · Lv ${a.quests[leader].lv}</button>` : ''}
      <button class="gold" data-act="fight" data-a="${a.id}" data-q="9">Boss · Lv ${a.quests[9].lv}</button>
      <button data-act="goto" data-a="${a.id}">Đến làng</button></span></div>`;
  };
  screen(`${topbar('🛠 Bảng Admin')}
    <div class="admin">
      <section class="panel"><h3>Cấp độ (đang Lv ${S.level})</h3>
        <div class="tabs">${[1, 30, 60, 90, 100, 120, 150, 180, 200, 210, 240, 270, 300].map(l => `<button class="${S.level === l ? 'on' : ''}" data-act="lv" data-l="${l}">${l}</button>`).join('')}
          <input class="nameinput" id="admLv" type="number" min="1" max="${MAX_LEVEL}" value="${S.level}" aria-label="Cấp tùy ý"><button data-act="lvset">Đặt cấp</button></div></section>
      <section class="panel"><h3>Trong trận</h3>
        <div class="tabs"><button class="${S.god ? 'on' : ''}" data-act="god">🛡 Bất tử: ${S.god ? 'Bật' : 'Tắt'}</button>
          <button class="${S.oneHit ? 'on' : ''}" data-act="onehit">⚔ Một đòn hạ địch: ${S.oneHit ? 'Bật' : 'Tắt'}</button>
          <button data-act="refill">🪙 Nạp đầy vàng, đá, Linh Phù, Hồn Tinh, đan dược, rương</button></div></section>
      <section class="panel"><h3>Tướng (${S.heroes.length} người, ${Object.keys(ELEMENTS).length} hệ)</h3>
        <div class="tabs"><button class="gold" data-act="ascall">✦ Đột phá tối đa tất cả tướng</button><button data-act="ascoff">Bỏ đột phá (thử sức gốc)</button>
          <button data-act="heroes">Xem tướng</button><button data-act="recruit">Quán tướng</button></div></section>
      <section class="panel"><h3>Kho đồ</h3>
        <div class="tabs"><button class="gold" data-act="vault">📦 Mở Kho đồ cá nhân</button><button data-act="chests">🎁 +10 mỗi loại rương</button><button data-act="bag">🎒 Túi trang bị</button></div></section>
      <section class="panel"><h3>Trang bị cho cả đội theo cấp hiện tại</h3>
        <div class="tabs"><button data-act="gear" data-q="0" data-p="0">Đồ cửa hàng +0</button><button data-act="gear" data-q="2" data-p="5">Đồ Hiếm +5</button>
          <button data-act="gear" data-q="4" data-p="10">Đồ Truyền Thuyết +10</button><button data-act="gear" data-q="7" data-p="10">Đồ Vô Thượng 7★ +10</button>
          <button class="gold" data-act="eternal">✧ Cả đội mặc bộ Vĩnh Hằng +10 (cần Lv270)</button><button class="gold" data-act="genesis">✺ Cả đội mặc bộ Sáng Thế +10 (cần Lv250)</button></div></section>
      <section class="panel"><h3>Mặc đồ bộ +10</h3>
        <div class="tabs">${S.heroes.map(id => `<button class="${UI.adminHero === id ? 'on' : ''}" data-act="hero" data-id="${id}">${HEROES[id].name}</button>`).join('')}</div>
        <div class="tabs">${SETS.map((s, i) => `<button style="color:${TIERS[ITEMS[`set_${i}_sword`].tier].color}" data-act="set" data-s="${i}">${s.genesis ? '✺ ' : s.eternal ? '✧ ' : s.supreme ? '✦ ' : ''}${s.name}${s.genesis ? ' (Lv250)' : s.eternal ? ' (Lv270)' : ''}</button>`).join('')}</div>
        <p><small>✺ Sáng Thế (Lv250, mạnh nhất, siêu hiếm) · ✧ Vĩnh Hằng (Lv270) · ✦ Chí Tôn (Lv165)</small></p>
        <p><small>Muốn lấy từng món lẻ: mở <button data-act="codex">📖 Sổ đồ</button>, chọn món rồi bấm "Lấy món này".</small></p></section>
      <section class="panel"><h3>Đánh ngay (mọi bản đồ đã mở khoá)</h3>${AREA_ORDER.map(id => fightRow(AREAS[id])).join('')}</section>
      <section class="panel"><div class="tabs"><button data-act="reset">♻ Làm lại tài khoản Admin</button></div></section>
    </div>`, {
    ...NAV,
    codex: codexScreen,
    lv: d => { adminLevel(+d.l); done(`Đã đặt Lv ${S.level}`); },
    lvset: () => { adminLevel(+document.getElementById('admLv').value); done(`Đã đặt Lv ${S.level}`); },
    god: () => { S.god = !S.god; done(S.god ? 'Bất tử: bật' : 'Bất tử: tắt'); },
    onehit: () => { S.oneHit = !S.oneHit; done(S.oneHit ? 'Một đòn hạ địch: bật' : 'Một đòn hạ địch: tắt'); },
    refill: () => { adminRefill(); done('Đã nạp đầy'); },
    ascall: () => { adminAscendAll(); done('Mọi tướng đã đột phá tối đa'); },
    ascoff: () => { S.ascend = {}; done('Đã bỏ đột phá'); },
    heroes: heroScreen, recruit: recruitScreen, bag: bagScreen, vault: () => vaultScreen(),
    chests: () => { ensureVault(); for (const k of Object.keys(S.chests)) S.chests[k] += 10; done('Đã thêm 10 rương mỗi loại'); },
    genesis: () => { if (S.level < 250) adminLevel(250); adminGenesisTeam(); SFX.rare(3); done('Cả đội đã mặc bộ Sáng Thế +10'); },
    eternal: () => { if (S.level < 270) adminLevel(270); adminEternalTeam(); SFX.rare(3); done('Cả đội đã mặc bộ Vĩnh Hằng +10'); },
    gear: d => { adminGearByLevel(+d.q, +d.p); done('Cả đội đã thay đồ'); },
    hero: d => { UI.adminHero = d.id; adminScreen(); },
    set: d => { adminWearSet(UI.adminHero, +d.s); SFX.rare(3); done(`${HEROES[UI.adminHero].name} đã mặc bộ ${SETS[+d.s].name}`); },
    goto: d => { const a = +d.a; S.map = a; S.pos = { R: realmOf(a), id: `h${a}` }; save(); mapScreen({ R: realmOf(a), area: a }); },
    fight: d => { const a = AREAS[+d.a]; S.map = a.id; save(); startBattle(questBattle(a, a.quests[+d.q]), adminScreen, adminScreen); },
    reset: () => modal('<h3>Làm lại tài khoản Admin?</h3><p>Các tài khoản khác không bị ảnh hưởng.</p><div class="row"><button data-m="no">Hủy</button><button class="gold" data-m="yes">Làm lại</button></div>', { yes: () => { newAdmin(); adminScreen(); } }),
  });
}
