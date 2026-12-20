'use strict';
/* ===== GIAO DIỆN: màn hình chính, làng, bản đồ, tướng, kho đồ, cửa hàng ===== */

const app = () => document.getElementById('app');
const UI = { hero: null, filter: 'all', shopTier: 0, selItem: null };

const statValue = (k, v) => (k === 'enRegen' ? v.toFixed(2) : Math.abs(v) < 20 && PERCENT_STATS.has(k) ? v.toFixed(1) : fmt(v)) + (PERCENT_STATS.has(k) ? '%' : '');
const statLine = (k, v) => `${STAT_NAMES[k]} <b>+${statValue(k, v)}</b>`;
/** it: món đồ ({id, plus, q, lv}) hoặc id. Viền theo phẩm trang bị (đồ bộ theo màu bộ), chấm sao theo phẩm chất, góc dưới trái ghi cấp. */
function itemIcon(it) {
  const obj = typeof it === 'string' ? { id: it } : it, { id, plus = 0, q = 0 } = obj;
  const d = ITEMS[id], t = TIERS[d.tier], sc = d.set !== null ? SETS[d.set].pal[2] : t.color;
  const glow = plus >= 10 ? 'up4' : plus >= 7 ? 'up3' : plus >= 4 ? 'up2' : plus ? 'up1' : '';
  return `<div class="icon t${d.tier} ${d.set !== null ? 'set' : ''} ${d.tier >= 6 ? 'supreme' : ''} ${glow}" style="--tc:${t.color};--qc:${QUALITY[q].color};--sc:${sc}">
    <img src="${itemArt(id)}" alt="${d.name}">${q ? `<u>${q > 4 ? q + '★' : '★'.repeat(q)}</u>` : ''}${plus >= 7 || d.tier >= 6 ? '<s></s>' : ''}${plus ? `<i>+${plus}</i>` : ''}${obj.lv ? `<b class="lv">${obj.lv}</b>` : ''}</div>`;
}
/** Huy hiệu ai đang mặc: số 1-2-3 theo thứ tự trong đội; tướng ngoài đội ghi chữ đầu tên. */
function ownerTag(uid) {
  const o = ownerOf(uid);
  if (!o) return '';
  const k = S.team.indexOf(o);
  return `<em class="own ${k >= 0 ? 'n' + (k + 1) : 'out'}" title="Đang mặc: ${HEROES[o].name}">${k >= 0 ? k + 1 : HEROES[o].name[0]}</em>`;
}
/** Nhóm trang bị để xếp cho gọn: theo bộ → thuộc tính đặc biệt, hoặc theo phẩm. */
// mode: 'set' = đồ bộ rồi thuộc tính · 'fam' = theo bộ (đồ bộ + họ đồ thường, đủ 4 ô trong một mục) · 'perk' = thuộc tính · 'tier' = phẩm
const itemGroup = (it, mode) => { const d = ITEMS[it.id]; return mode === 'tier' ? 't' + d.tier : mode === 'perk' ? (d.perk ? 'p' + d.perk : 'z') : d.set !== null ? 's' + d.set : mode === 'fam' && d.fam ? 'f' + d.fam : d.perk ? 'p' + d.perk : 'z'; };
const FAM_ITEM = {}; for (const d of Object.values(ITEMS)) if (d.fam && !FAM_ITEM[d.fam]) FAM_ITEM[d.fam] = d;
const SLOT_ORDER = Object.keys(SLOTS);
/** Mô tả ngắn tác dụng bộ (bấm vào để xem đầy đủ). */
function setShort(s) {
  const two = Object.entries(s.two).map(([k, v]) => `${STAT_NAMES[k].replace(/ %$/, '')} +${v}${PERCENT_STATS.has(k) ? '%' : ''}`).join(', ');
  const four = [s.stat ? `x2 ${STAT_NAMES[s.stat]}` : '', ...Object.keys(s.perks).map(k => PERKS[k][0])].filter(Boolean).join(', ');
  return `<details class="gdesc"><summary><b>2 món:</b> ${two} · <b>4 món:</b> ${four}</summary>${setBonusText(s).join('<br>')}</details>`;
}
const groupName = g => g[0] === 's' ? `<span style="color:${SETS[+g.slice(1)].pal[2]}">✦ Bộ ${SETS[+g.slice(1)].name}</span>`
  : g[0] === 'p' ? `❖ ${PERKS[g.slice(1)][0]} <small>${PERKS[g.slice(1)][1]('x')}</small>`
  : g[0] === 't' ? `<span style="color:${TIERS[+g.slice(1)].color}">◆ ${TIERS[+g.slice(1)].name}</span>`
  : g[0] === 'f' ? (d => `<span style="color:${TIERS[d.tier].color}">◈ Bộ ${d.line}</span> <small>${TIERS[d.tier].name}</small>`)(FAM_ITEM[g.slice(1)]) : '· Không có thuộc tính đặc biệt';
/** Danh sách ô có tiêu đề nhóm xen giữa (mode 'none' thì không chia nhóm). Giữ nguyên thứ tự trong mỗi nhóm. */
function groupedCells(list, cell, mode = 'set') {
  if (mode === 'none') return list.map(cell);
  const groups = new Map();
  for (const it of list) { const g = itemGroup(it, mode); if (!groups.has(g)) groups.set(g, []); groups.get(g).push(it); }
  const rank = g => g[0] === 's' ? 3000 + SETS[+g.slice(1)].tier * 10 : g[0] === 'f' ? 2000 + FAM_ITEM[g.slice(1)].tier * 10 + Math.min(9, groups.get(g).length) / 10 : g[0] === 't' ? +g.slice(1) : g[0] === 'p' ? 1000 + groups.get(g).length : 0;
  // theo bộ: trong mỗi bộ xếp vũ khí → giáp → quần → nhẫn, ghi bộ đang có đủ những ô nào
  const bySlot = (a, b) => SLOT_ORDER.indexOf(ITEMS[a.id].slot) - SLOT_ORDER.indexOf(ITEMS[b.id].slot);
  const slotsHave = arr => { const h = new Set(arr.map(i => ITEMS[i.id].slot)); return ` <small class="gslots">${SLOT_ORDER.map(k => `<b class="${h.has(k) ? 'on' : ''}">${SLOTS[k].name}</b>`).join('')}</small>`; };
  return [...groups.keys()].sort((a, b) => rank(b) - rank(a)).flatMap(g => {
    const arr = groups.get(g), whole = mode === 'fam' && (g[0] === 's' || g[0] === 'f');
    if (whole) arr.sort((a, b) => bySlot(a, b) || 0);
    const desc = g[0] === 's' ? setShort(SETS[+g.slice(1)])
      : g[0] === 'f' ? `<div class="gdesc">Đồ thường, không có hiệu ứng bộ${(ps => ps.length ? ` · thuộc tính riêng: ${ps.map(k => PERKS[k][0]).join(', ')}` : '')(perksIn(arr))}</div>` : '';
    return [`<h5 class="ghead">${groupName(g)} <small>(${arr.length})</small>${whole ? slotsHave(arr) : ''}${desc}</h5>`, ...arr.map(cell)];
  });
}
/** Các thuộc tính đặc biệt có trong danh sách đồ (để lọc). */
const perksIn = list => [...new Set(list.map(i => ITEMS[i.id].perk).filter(Boolean))];
/** Nâng cấp một món: trừ đá + vàng, hiệu ứng tại biểu tượng. Trả về true nếu nâng được. */
function upgradeItem(it, iconEl) {
  const c = upgradeCost(it);
  if (it.plus >= BALANCE.maxPlus) { toast('Đã tối đa'); return false; }
  if (S.stones[c.stone] < c.count || S.gold < c.gold) { toast(`Không đủ ${STONES[c.stone].name} hoặc vàng`); return false; }
  S.stones[c.stone] -= c.count; S.gold -= c.gold; it.plus++; typeof track === 'function' && track('upgrade'); save(); SFX.upgrade(it.plus);
  setTimeout(() => {
    const el = iconEl && iconEl(); if (!el) return;
    const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    FX.burst(x, y, TIERS[ITEMS[it.id].tier].color, 30 + it.plus * 12, 240 + it.plus * 20, 4);
    for (let i = 0; i <= Math.floor(it.plus / 3); i++) setTimeout(() => FX.ring(x, y, it.plus >= 7 ? RAINBOW[(i * 2) % 7] : '#fff2a0', 80 + i * 45), i * 120);
    if (it.plus >= 4) { FX.flash(it.plus >= 10 ? '#ffd23a' : '#9fd8ff', 0.4 + it.plus * 0.06); FX.quake(it.plus); }
    if (it.plus >= 7) FX.banner(`${ITEMS[it.id].name} đạt +${it.plus}!`, it.plus >= 10 ? '#ffd23a' : '#e08bff');
  }, 0);
  return true;
}
/** Nút nâng cấp gọn: ghi rõ đá và vàng cần. */
function upButton(it, act = 'up') {
  if (it.plus >= BALANCE.maxPlus) return `<button disabled>Đã tối đa +${BALANCE.maxPlus}</button>`;
  const c = upgradeCost(it), ok = S.stones[c.stone] >= c.count && S.gold >= c.gold;
  return `<button class="${ok ? 'gold' : ''}" data-act="${act}">⚒ Nâng +${it.plus + 1} · <span style="color:${ok ? '' : STONES[c.stone].color}">◆${c.count} ${STONES[c.stone].name}</span> (có ${fmt(S.stones[c.stone])}) · 🪙${fmt(c.gold)}</button>`;
}
const itemTitle = it => `<span style="color:${QUALITY[it.q].color}">${ITEMS[it.id].name}</span>`;
const stoneList = stones => stones.map((n, i) => (n ? `<span title="${STONES[i].name}" style="color:${STONES[i].color}">◆ ${fmt(n)}</span>` : '')).join('');
function toast(msg) {
  const el = document.createElement('div');
  el.className = 'toast'; el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2200);
}
function modal(html, handlers = {}) {
  const m = document.createElement('div');
  m.className = 'modal';
  m.innerHTML = `<div class="panel">${html}</div>`;
  document.body.appendChild(m);
  m.onclick = e => {
    const b = e.target.closest('[data-m]');
    if (!b) return;
    m.remove();
    if (handlers[b.dataset.m]) handlers[b.dataset.m]();
  };
  return m;
}

function screen(html, actions) {
  app().innerHTML = html;
  app().onclick = e => {
    const el = e.target.closest('[data-act]');
    if (!el || el.disabled) return;
    const fn = actions[el.dataset.act] || (el.dataset.act === 'vault' && typeof vaultScreen === 'function' ? () => vaultScreen() : null);
    if (fn) fn(el.dataset, el);
  };
  window.scrollTo(0, 0);
}

function topbar(title, back = true) {
  const need = expNeed(S.level);
  return `<header class="top">
    ${back ? `<button data-act="home">${ico('world', 'sm')} Bản đồ</button>` : ''}
    ${back ? '' : `<button class="account" data-act="rename" title="Đổi tên tài khoản">👤 ${playerName()} ✎</button>
      <span class="utils"><button data-act="cloud" title="Lưu đám mây / chuyển dữ liệu sang máy khác">☁</button><button data-act="switch" title="Đổi tài khoản">⇄</button><button data-act="story" title="Sử ký — đọc lại cốt truyện">📖</button><button data-act="help" title="Cách chơi">?</button><button data-act="sound" title="Âm thanh">${S.sound ? '🔊' : '🔇'}</button><button data-act="fxlite" title="Hiệu ứng gọn: ít hiệu ứng, nhẹ máy">${fxLiteWanted() ? '🍃' : '✨'}</button></span>`}
    <h2>${title}</h2>
    <div class="res" data-act="vault" title="Bấm để mở Kho đồ cá nhân">
      <span class="lvl">Lv ${S.level}<span class="xp"><i style="width:${S.level >= MAX_LEVEL ? 100 : Math.min(100, S.exp / need * 100)}%"></i></span><small>${S.level >= MAX_LEVEL ? 'Tối đa' : `${fmt(S.exp)}/${fmt(need)} EXP`}</small></span>
      <span title="Linh Phù">🔖 ${fmt(S.tokens || 0)}</span><span title="Vàng">${ico('gold', 'sm')} ${fmt(S.gold)}</span><span class="stones" title="Đá nâng cấp">${stoneList(S.stones) || '◆ 0'}</span>
    </div>
  </header>`;
}
const NAV = { home: () => villageScreen() };

function renameModal() {
  const m = modal(`<h3>Đổi tên tài khoản</h3><input class="nameinput" maxlength="16" value="${playerName()}" aria-label="Tên tài khoản">
    <div class="row"><button data-m="no">Hủy</button><button class="gold" data-m="ok">Lưu tên</button></div>`, {
    ok: () => {
      const name = cleanName(input.value);
      if (!name) return toast('Tên không được để trống');
      S.name = name; save(); villageScreen(); toast(`Đã đổi tên thành ${name}`);
    },
  });
  const input = m.querySelector('input');
  input.onkeydown = e => { if (e.key === 'Enter') m.querySelector('[data-m="ok"]').click(); };
  input.focus(); input.select();
}

/* ----- Màn hình mở đầu ----- */
function titleScreen() {
  S = null;
  const list = listAccounts();
  const row = ({ id, data }) => {
    const lead = HEROES[(data.team || data.heroes)[0]] || HEROES.fire;
    return `<div class="account-row ${id === 'admin' ? 'adm' : ''}">
      <div class="portrait"><img src="${heroArt(lead.id)}" alt=""></div>
      <div><b>${id === 'admin' ? '🛠 ' : ''}${cleanName(data.name) || DEFAULT_NAME}</b><small>Lv ${data.level} · ${data.heroes.length} nhân vật · ${lead.name}</small></div>
      <button class="gold" data-act="play" data-id="${id}">Chơi ▸</button>
      <button data-act="del" data-id="${id}" title="Xóa tài khoản này">🗑</button></div>`;
  };
  screen(`<div class="title">
      <img class="circle" src="${spriteURL('2')}" alt="">
      <h1>Tiên Ma Kỳ Trận</h1>
      <p>Ghép ngọc đối kháng · Tu tiên giao hội ma pháp</p>
      <small class="ver">Bản ${typeof GAME_VER !== 'undefined' ? GAME_VER : '?'}</small>
      <div class="accounts">${list.map(row).join('') || '<p>Chưa có tài khoản nào.</p>'}</div>
      <div class="col">
        <button class="big ${list.length ? '' : 'gold'}" data-act="new">＋ Tạo tài khoản mới</button>
        ${list.some(a => a.id === 'admin') ? '' : '<button class="big" data-act="admin">🛠 Tạo tài khoản Admin (mở hết)</button>'}
        <button data-act="cloud">${typeof CLOUD !== 'undefined' && CLOUD.user ? '☁ ' + (cleanName(CLOUD.user.displayName) || 'Đã đăng nhập') : '☁ Đăng nhập Google / Chuyển dữ liệu'}</button>
        <button data-act="help">Cách chơi</button>
      </div>
    </div>`, {
    cloud: () => cloudModal(titleScreen),
    play: d => {
      ACCOUNT = d.id; S = null;
      if (!load()) return titleScreen();
      save();
      return S.admin ? adminScreen() : villageScreen();
    },
    del: d => {
      const a = list.find(x => x.id === d.id);
      modal(`<h3>Xóa tài khoản "${cleanName(a.data.name) || DEFAULT_NAME}"?</h3><p>Lv ${a.data.level}. Toàn bộ tiến trình của tài khoản này sẽ mất và không lấy lại được.</p>
        <div class="row"><button data-m="no">Giữ lại</button><button class="gold" data-m="yes">Xóa</button></div>`, { yes: () => { deleteAccount(d.id); if (typeof CLOUD !== 'undefined') CLOUD.remove(d.id); titleScreen(); } });
    },
    new: newAccountModal,
    admin: () => { ACCOUNT = 'admin'; newAdmin(); adminScreen(); },
    help: helpModal,
  });
}

function newAccountModal() {
  const m = modal(`<h3>Tài khoản mới</h3><input class="nameinput" maxlength="16" placeholder="Tên nhân vật" aria-label="Tên tài khoản">
    <div class="row"><button data-m="no">Hủy</button><button class="gold" data-m="ok">Tiếp ▸</button></div>`, { ok: () => pickHeroScreen(cleanName(input.value) || DEFAULT_NAME) });
  const input = m.querySelector('input');
  input.onkeydown = e => { if (e.key === 'Enter') m.querySelector('[data-m="ok"]').click(); };
  input.focus();
}

function helpModal() {
  modal(`<h3>Cách chơi</h3>
  <div class="help">
    <div class="legend">
      <span><img src="${spriteURL('0')}">Kiếm: tấn công</span><span><img src="${spriteURL('1')}">Tim: hồi máu</span>
      <span><img src="${spriteURL('2')}">Bát quái: năng lượng</span><span><img src="${spriteURL('3')}">Vàng</span>
      <span><img src="${spriteURL('4')}">Cổ thư: kinh nghiệm</span><span><img src="${spriteURL('0r')}"><img src="${spriteURL('1r')}">Đỏ: mạnh hơn, nổ 3x3</span>
    </div>
    <ul>
      <li>Vuốt (hoặc bấm 2 ô kề nhau) để ghép từ 3 ô trở lên.</li>
      <li><b>4 ô thẳng</b>: ô xóa hàng ngang/dọc — bấm vào hoặc ăn nó.</li>
      <li><b>5 ô trở lên</b> (hình L, T, hoặc hai dãy sát nhau): ô nổ 3x3.</li>
      <li><b>5 ô thẳng</b>: ô đa sắc — vuốt với ô bên cạnh để ăn hết loại đó; ghép được với ô đặc biệt.</li>
      <li>Chí mạng: x2 hồi máu, năng lượng, vàng, kinh nghiệm; sát thương nhân theo chỉ số ST chí mạng (gốc 200%).</li>
      <li>Đối thủ tự đánh trên bàn cờ riêng theo thời gian thực. Đủ ☯ 35 / 65 / 100 thì tung chiêu.</li>
      <li>Vàng và kinh nghiệm nhặt trên bàn chỉ được nhận khi thắng.</li>
      <li>Nhiều tướng hoặc nhiều quái thì <b>ra trận lần lượt</b>: người đứng đầu đánh và chịu đòn, gục mới tới người kế tiếp. Chọn người và thứ tự ở mục <b>Đội hình</b>.</li>
      <li>Trang bị: bật <b>Tự mặc đồ mới</b> hoặc bấm <b>Mặc đồ tốt nhất</b>.</li>
      <li>Vũ khí có 6 loại; từ Lv40 đồ hiếm có <b>nội tại</b>, từ Lv80 có <b>đồ bộ</b>, Lv120 có 5 bộ <b>Chí Tôn</b>. Nâng tối đa +10; xem tất cả ở <b>Sổ đồ</b>.</li>
      <li>Xong nhiệm vụ thì <b>về làng báo cáo trưởng làng</b> để nhận thưởng và mở nhiệm vụ kế.</li>
      <li>Thống Lĩnh và Boss có <b>tuyệt kỹ riêng</b>. Đồ rơi từ quái mạnh có sao và chỉ số phụ, hơn hẳn đồ cửa hàng.</li>
      <li><b>Đổi tướng giữa trận</b>: bấm thẻ tướng bên trái (hoặc Q W E), mỗi lần đổi chờ 3 giây. Có 7 hệ, 17 nhân vật; thêm người bằng cách mua ở <b>Cửa hàng → Tướng</b> hoặc làm nhiệm vụ có thưởng tướng.</li>
      <li><b>Bản đồ khu</b>: nhận việc ở làng, tới dấu ✖ đỏ để đánh, về làng báo cáo. Nơi đã dẹp yên vẫn khám phá lại được.</li>
      <li><b>Chế độ</b>: lôi đài solo hoặc theo đội (đặt cược), vực sâu; ngoài ra mỗi vùng có các việc lạ.</li>
      <li><b>Cốt truyện</b>: mỗi chương có mở đầu và kết thúc, bấm <b>Bỏ qua</b> nếu muốn; đọc lại ở nút 📖.</li>
      <li>Phím tắt trong trận: <b>1 2 3</b> tung chiêu, <b>A</b> bật/tắt Auto, <b>Cách</b> tạm dừng.</li>
    </ul>
  </div><div class="row"><button class="gold" data-m="ok">Đã hiểu</button></div>`);
}

function pickHeroScreen(name) {
  screen(`<div class="center"><h2>Chọn hệ tu luyện</h2><p>Hai đồng hành còn lại sẽ gia nhập trong hành trình; 14 tướng khác lần lượt xuất hiện: mua ở Cửa hàng hoặc làm nhiệm vụ.</p>
    <button data-act="back">◂ Quay lại</button>
    <div class="cards">${Object.values(HEROES).filter(h => h.starter).map(h => `
      <div class="hcard el-${h.el}" data-act="pick" data-id="${h.id}">
        <div class="portrait xl"><img src="${heroArt(h.id)}" alt=""></div>
        <h3>${h.name}</h3><small>${h.title} · Hệ ${ELEMENTS[h.el].name} ${ELEMENTS[h.el].icon}</small>
        <ol>${SKILLS[h.el].map((s, i) => `<li>${ico(h.el + (i + 1), 'skill-ico')}<b>${s.name}</b><br>${skillDesc(s)}</li>`).join('')}</ol>
        <button class="gold">Chọn ${h.name}</button>
      </div>`).join('')}</div></div>`, {
    back: titleScreen,
    pick: d => {
      ACCOUNT = newAccountId(); S = null;
      newGame(d.id); S.name = name; save();
      // Khai màn → mở đầu chương 1 → vào làng
      storyFlags().i0 = true; save();
      playPrologue(() => playIntro(0, () => { villageScreen(); helpModal(); }));
    },
  });
}

/* ----- Làng (màn hình chính): nhân vật đứng giữa làng của map hiện tại ----- */
const nextQuest = () => AREA_ORDER.map(id => AREAS[id]).flatMap(a => a.quests.map((q, i) => ({ a, q, i }))).find(x => !S.cleared[x.q.id]);

function villageScreen() { mapScreen({ keep: true }); }

function startBattle(info, after, onFlee = villageScreen) {
  document.querySelectorAll('.modal').forEach(m => m.remove());
  app().onclick = null;
  window.scrollTo(0, 0);
  if (info.onResult) {
    const b = new Battle(info, app(), (win, fled) => { FX.clear(); info.onResult(win, fled, b); });
    return;
  }
  const battle = new Battle(info, app(), (win, fled) => {
    FX.clear();
    if (fled) return onFlee();
    if (!win) return resultScreen(false, info, battle.log, villageScreen);
    resultScreen(true, info, battle.log, () => {
      const r = grantRewards(info, battle.loot);
      // nhiệm vụ nhiều trận (đại hội, khảo hạch, hộ tống): đi tiếp trận sau, chỉ trận cuối mới tính xong nhiệm vụ
      if (info.q && info.round < info.rounds - 1) {
        const next = questBattle(AREAS[info.areaId], info.q, info.round + 1);
        return rewardScreen(r, [['Bỏ cuộc', after], ['Trận tiếp theo ⚔', () => startBattle(next, after, onFlee)]]);
      }
      after();
      rewardScreen(r, r.report ? [['Ở lại'], ['📜 Báo cáo ngay ▸', () => { villageScreen(); questLog(info.areaId); }]] : [['Tiếp tục ▸']]);
    });
  });
}

/* ----- Nút tự động mặc đồ ----- */
const equipButtons = () => `<button class="gold" data-act="auto">⚡ Mặc đồ tốt nhất</button><button class="${S.autoEquip !== false ? 'on' : ''}" data-act="autotoggle">Tự mặc đồ mới: ${S.autoEquip !== false ? 'Bật' : 'Tắt'}</button>`;
const equipActions = redraw => ({
  auto: () => { const n = autoEquip(); save(); redraw(); toast(n ? `Đã thay ${n} món cho cả đội` : 'Đội đang mặc đồ tốt nhất rồi'); },
  autotoggle: () => { S.autoEquip = S.autoEquip === false; if (S.autoEquip) autoEquip(); save(); redraw(); },
});

/* ----- Kho trang bị ----- */
/** Khung chi tiết của món đang chọn trong kho (vẽ riêng: bấm chọn món không phải vẽ lại cả lưới). */
function bagDetail() {
  const it = UI.selItem && getItem(UI.selItem), lock = S.lock || (S.lock = {});
  if (!it) return '<p>Chưa có trang bị nào ở mục này.</p>';
  {
    const d = ITEMS[it.id], own = ownerOf(it.uid), maxed = it.plus >= BALANCE.maxPlus, cost = !maxed && upgradeCost(it);
    const worn = getItem((S.equip[UI.hero] || {})[d.slot]);
    return `${itemDetail(it, worn)}
      ${own ? `<p>Đang trang bị: ${HEROES[own].name}</p>` : ''}
      <div class="col">
        <button class="gold" data-act="equip">${own === UI.hero ? 'Tháo ra' : `Trang bị cho ${HEROES[UI.hero].name}`}</button>
        ${upButton(it)}
        <button data-act="lock">${lock[it.uid] ? '🔓 Mở khóa' : '🔒 Khóa (không bán/dọn nhầm)'}</button>
        ${own || lock[it.uid] ? '' : `<button data-act="sell">Bán (🪙${fmt(sellPrice(it))})</button><button data-act="salv">⚗ Phân giải · ${stoneText(salvageOf(it))}</button>`}
      </div>`;
  }
}

function bagScreen() {
  if (!S.heroes.includes(UI.hero)) UI.hero = S.heroes[0];
  // vẽ lại kho (sau khi mặc/bán/nâng): giữ nguyên chỗ đang cuộn
  const oldGrid = app().querySelector('.bag .grid'), keep = oldGrid && { g: oldGrid.scrollTop, y: window.scrollY };
  const lock = S.lock || (S.lock = {}), sortBy = UI.bagSort || 'lv', tf = UI.bagTier || 'all', grp = UI.bagGroup || 'set', pf = UI.bagPerk || 'all';
  const msel = UI.msel || (UI.msel = new Set());
  const gain = {};
  if (sortBy === 'power') {
    const base = power(UI.hero), worn = S.equip[UI.hero] || {};
    for (const i of S.inv) { const sl = ITEMS[i.id].slot, items = Object.entries(worn).filter(([k]) => k !== sl).map(([, u]) => getItem(u)).filter(Boolean); gain[i.uid] = power(UI.hero, [...items, i]) - base; }
  }
  const SORTS = { lv: (a, b) => b.lv - a.lv || b.q - a.q || b.plus - a.plus, tier: (a, b) => ITEMS[b.id].tier - ITEMS[a.id].tier || b.q - a.q || b.lv - a.lv,
    power: (a, b) => gain[b.uid] - gain[a.uid], new: (a, b) => b.uid - a.uid };
  const all = S.inv.filter(i => UI.filter === 'all' || ITEMS[i.id].slot === UI.filter);
  const perks = perksIn(all);
  const list = all.filter(i => (tf === 'all' || (tf === 'set' ? ITEMS[i.id].set !== null : tf === 'free' ? !ownerOf(i.uid) : tf === 'lock' ? lock[i.uid] : ITEMS[i.id].tier === +tf))
    && (pf === 'all' || ITEMS[i.id].perk === pf)).sort(SORTS[sortBy]);
  const tiersHave = [...new Set(all.map(i => ITEMS[i.id].tier))].sort((a, b) => a - b);
  if (!list.some(i => i.uid === UI.selItem)) UI.selItem = list[0] ? list[0].uid : null;
  const cur = () => UI.selItem && getItem(UI.selItem);
  const cell = i => `<div class="cell ${!UI.multi && i.uid === UI.selItem ? 'sel' : ''} ${UI.multi && msel.has(i.uid) ? 'pick' : ''}" data-act="item" data-u="${i.uid}">${itemIcon(i)}${ownerTag(i.uid)}${lock[i.uid] ? '<i class="lk">🔒</i>' : ''}${sortBy === 'power' && gain[i.uid] > 0.5 && !ownerOf(i.uid) ? '<i class="up">▲</i>' : ''}${UI.multi ? '<i class="ck">✔</i>' : ''}</div>`;
  const entries = groupedCells(list, cell, grp === 'set' && UI.filter === 'all' ? 'fam' : grp);
  // kho đông: vẽ trước phần nhìn thấy, phần còn lại thêm dần từng đợt (màn hiện ra ngay, không khựng)
  const first = keep ? entries.length : 90, token = UI.bagToken = (UI.bagToken || 0) + 1;
  const opt = (pairs, val) => pairs.map(([v, n]) => `<option value="${v}" ${String(val) === String(v) ? 'selected' : ''}>${n}</option>`).join('');
  screen(`${topbar('🎒 Trang bị')}
    ${heroStrip(UI.hero, 'hero')}
    <div class="tabs">${equipButtons()}<button data-act="bulk">🧹 Dọn kho nhanh</button><button class="${UI.multi ? 'on' : ''}" data-act="multi">☑ Chọn nhiều</button><span></span>${[['all', 'Tất cả'], ...Object.entries(SLOTS).map(([k, v]) => [k, v.name])].map(([k, n]) => `<button class="${UI.filter === k ? 'on' : ''}" data-act="filter" data-f="${k}">${n}</button>`).join('')}</div>
    <div class="bagbar">
      <span class="bagcount">🎒 ${list.length}/${S.inv.length} món</span>
      <select data-c="bgroup">${opt([['set', UI.filter === 'all' ? 'Nhóm: Theo bộ (đủ 4 món)' : 'Nhóm: Bộ & thuộc tính'], ['perk', 'Nhóm: Thuộc tính'], ['tier', 'Nhóm: Phẩm'], ['none', 'Không nhóm']], grp)}</select>
      <select data-c="bperk">${opt([['all', 'Mọi thuộc tính'], ...perks.map(k => [k, '❖ ' + PERKS[k][0]])], pf)}</select>
      <select data-c="btier">${opt([['all', 'Mọi phẩm'], ['free', 'Chưa mặc'], ['set', '✦ Đồ bộ'], ['lock', '🔒 Đã khóa'], ...tiersHave.map(t => [t, TIERS[t].name])], tf)}</select>
      <select data-c="bsort">${opt([['lv', 'Xếp: Cấp'], ['tier', 'Xếp: Phẩm'], ['power', `Xếp: Lực chiến cho ${HEROES[UI.hero].name}`], ['new', 'Xếp: Mới nhặt']], sortBy)}</select>
    </div>
    ${UI.multi ? '<div class="mbar" id="mbar"></div>' : ''}
    <div class="bag">
      <div class="panel grid">${entries.slice(0, first).join('')}</div>
      <div class="panel detail">${UI.multi ? '<p>Bấm các món để chọn/bỏ chọn, rồi dùng thanh phía trên để bán, phân giải hoặc khóa hàng loạt.</p>' : bagDetail()}</div>
    </div>`, {
    ...NAV,
    hero: d => { UI.hero = d.id; bagScreen(); },
    bulk: () => bulkModal(bagScreen),
    multi: () => { UI.multi = !UI.multi; msel.clear(); bagScreen(); },
    filter: d => { UI.filter = d.f; UI.bagPerk = 'all'; bagScreen(); },
    ...equipActions(bagScreen),
    item: (d, el) => {
      if (UI.multi) { const u = +d.u; msel.has(u) ? msel.delete(u) : msel.add(u); el.classList.toggle('pick', msel.has(u)); return updMbar(); }
      UI.selItem = +d.u;
      app().querySelectorAll('.bag .cell.sel').forEach(c => c.classList.remove('sel'));
      el.classList.add('sel');
      app().querySelector('.bag .detail').innerHTML = bagDetail();
    },
    mall: () => { list.forEach(i => msel.add(i.uid)); app().querySelectorAll('.bag .cell').forEach(c => c.classList.add('pick')); updMbar(); },
    mnone: () => { msel.clear(); app().querySelectorAll('.bag .cell.pick').forEach(c => c.classList.remove('pick')); updMbar(); },
    mlock: () => { const its = [...msel].map(getItem).filter(Boolean), allLocked = its.every(i => lock[i.uid]); its.forEach(i => { if (allLocked) delete lock[i.uid]; else lock[i.uid] = 1; }); save(); toast(allLocked ? `Đã mở khóa ${its.length} món` : `Đã khóa ${its.length} món`); bagScreen(); },
    msell: () => massAct('sell'), msalv: () => massAct('salv'),
    lock: () => { const it = cur(); if (lock[it.uid]) delete lock[it.uid]; else lock[it.uid] = 1; save(); bagScreen(); },
    equip: () => {
      const it = cur();
      if (ownerOf(it.uid) === UI.hero) delete S.equip[UI.hero][ITEMS[it.id].slot];
      else if (!equipItem(UI.hero, it.uid)) return toast(`Cần đạt Lv ${itemReq(it)}`);
      if (S.autoEquip !== false) { S.autoEquip = false; toast('Đã tắt "Tự mặc đồ mới" để giữ lựa chọn của bạn'); }
      save(); bagScreen();
    },
    up: () => { const it = cur(); if (upgradeItem(it, () => document.querySelector('.bag .detail .icon'))) { if (S.autoEquip !== false) autoEquip(); bagScreen(); } },
    salv: () => {
      const it = cur();
      const go = () => { salvageOf(it).forEach((n, i) => { S.stones[i] += n; }); S.inv = S.inv.filter(x => x !== it); toast(`Phân giải ${ITEMS[it.id].name}: ${stoneText(salvageOf(it))}`); SFX.notes([660, 520], 60, 0.12); save(); bagScreen(); };
      if (it.q >= 3 || ITEMS[it.id].set !== null || it.plus >= 3 || ITEMS[it.id].tier >= 6) modal(`<h3>Phân giải ${ITEMS[it.id].name}?</h3><p>Nhận ${stoneText(salvageOf(it))}. Món này không lấy lại được.</p><div class="row"><button data-m="no">Giữ lại</button><button class="gold" data-m="yes">Phân giải</button></div>`, { yes: go });
      else go();
    },
    sell: () => {
      const it = cur();
      const go = () => { S.gold += sellPrice(it); S.inv = S.inv.filter(x => x !== it); save(); bagScreen(); };
      if (it.q >= 2 || ITEMS[it.id].set !== null || it.plus) modal(`<h3>Bán ${ITEMS[it.id].name}?</h3><p>Món này không lấy lại được.</p><div class="row"><button data-m="no">Giữ lại</button><button class="gold" data-m="yes">Bán</button></div>`, { yes: go });
      else go();
    },
  });
  /** Thanh chọn nhiều: đếm số món, tổng vàng/đá nhận được. Đồ đang mặc và đồ khóa không bán/phân giải. */
  function updMbar() {
    const el = document.getElementById('mbar'); if (!el) return;
    const its = [...msel].map(getItem).filter(Boolean), ok = its.filter(i => !ownerOf(i.uid) && !lock[i.uid]);
    const gold = ok.reduce((a, i) => a + sellPrice(i), 0), st = ok.reduce((a, i) => salvageOf(i).map((n, k) => a[k] + n), [0, 0, 0, 0]);
    el.innerHTML = `<b>Đã chọn ${its.length}</b>${its.length > ok.length ? `<small>(${its.length - ok.length} món đang mặc/khóa sẽ bỏ qua)</small>` : ''}
      <button data-act="mall">Chọn hết ${list.length}</button><button data-act="mnone" ${its.length ? '' : 'disabled'}>Bỏ chọn</button>
      <button data-act="mlock" ${its.length ? '' : 'disabled'}>🔒 Khóa/Mở</button>
      <button class="gold" data-act="msell" ${ok.length ? '' : 'disabled'}>Bán · 🪙${fmt(gold)}</button>
      <button data-act="msalv" ${ok.length ? '' : 'disabled'}>⚗ Phân giải · ${stoneText(st) || '—'}</button>`;
  }
  function massAct(kind) {
    const ok = [...msel].map(getItem).filter(i => i && !ownerOf(i.uid) && !lock[i.uid]);
    if (!ok.length) return;
    const gold = ok.reduce((a, i) => a + sellPrice(i), 0), st = ok.reduce((a, i) => salvageOf(i).map((n, k) => a[k] + n), [0, 0, 0, 0]);
    const rare = ok.filter(i => ITEMS[i.id].set !== null || ITEMS[i.id].tier >= 6 || i.q >= 5 || i.plus >= 5).length;
    modal(`<h3>${kind === 'sell' ? 'Bán' : 'Phân giải'} ${ok.length} món?</h3><p>Nhận ${kind === 'sell' ? `🪙 ${fmt(gold)}` : stoneText(st)}.${rare ? ` <b style="color:#ff8a8a">Có ${rare} món quý (đồ bộ, Chí Tôn trở lên, 5★+ hoặc +5).</b>` : ''} Không lấy lại được.</p>
      <div class="row"><button data-m="no">Thôi</button><button class="gold" data-m="yes">${kind === 'sell' ? 'Bán hết' : 'Phân giải hết'}</button></div>`, {
      yes: () => {
        const gone = new Set(ok.map(i => i.uid));
        S.inv = S.inv.filter(i => !gone.has(i.uid));
        if (kind === 'sell') S.gold += gold; else st.forEach((n, k) => { S.stones[k] += n; });
        msel.clear(); SFX.notes([520, 660, 880], 60, 0.15); save(); toast(`Đã ${kind === 'sell' ? 'bán' : 'phân giải'} ${ok.length} món`); bagScreen();
      },
    });
  }
  updMbar();
  if (keep) { app().querySelector('.bag .grid').scrollTop = keep.g; window.scrollTo(0, keep.y); }
  for (let at = first, k = 1; at < entries.length; at += 90, k++) {
    const part = entries.slice(at, at + 90);
    setTimeout(() => { const g = UI.bagToken === token && app().querySelector('.bag .grid'); if (g) g.insertAdjacentHTML('beforeend', part.join('')); }, k * 30);
  }
  app().querySelector('[data-c="btier"]').onchange = e => { UI.bagTier = e.target.value; UI.selItem = null; bagScreen(); };
  app().querySelector('[data-c="bsort"]').onchange = e => { UI.bagSort = e.target.value; bagScreen(); };
  app().querySelector('[data-c="bgroup"]').onchange = e => { UI.bagGroup = e.target.value; bagScreen(); };
  app().querySelector('[data-c="bperk"]').onchange = e => { UI.bagPerk = e.target.value; UI.selItem = null; bagScreen(); };
}

/* ----- Cửa hàng: bán đồ tới 2 sao và đá cấp thấp ----- */
/** Chỉ số gốc của món hàng (nhớ đệm: tính lại mỗi lần vẽ cửa hàng rất tốn). */
const _shopStats = new Map();
function shopStats(id, lv, q) {
  const k = `${id}|${lv}|${q}`;
  if (!_shopStats.has(k)) _shopStats.set(k, Object.entries(itemStats({ id, lv, q, plus: 0, aff: {} })).map(([s, v]) => statLine(s, v)).join('<br>'));
  return _shopStats.get(k);
}
const MERGE_COST = [0, 6, 10, 20];
const SHOP_STAR_PRICE = [1, 2.5, 6];   // giá theo số sao (cửa hàng bán tối đa 2 sao)
function shopScreen() {
  const sq = Math.min(SHOP_MAX_STARS, UI.shopQ || 0);
  const lv = shopLevel(UI.shopTier), price = Math.round(shopPrice(UI.shopTier, lv) * SHOP_STAR_PRICE[sq]);
  const goods = Object.values(ITEMS).filter(d => !d.dropOnly && d.tier === UI.shopTier);
  const stoneCard = (st, i) => `<div class="panel good"><div class="icon t2" style="--tc:${st.color}"><b class="gem" style="color:${st.color}">◆</b></div><b style="color:${st.color}">${st.name}</b><small>Đang có ${fmt(S.stones[i])}</small>
    ${st.price ? `<button class="gold" data-act="stone" data-i="${i}" data-n="1">Mua 1 · 🪙${fmt(stonePrice(i))}</button><button data-act="stone" data-i="${i}" data-n="10">Mua 10 · 🪙${fmt(stonePrice(i) * 10)}</button>` : '<small>Không bán — chỉ rơi từ quái mạnh</small>'}
    ${i ? `<div class="merge"><button data-act="merge" data-i="${i}" data-n="1">Ghép 1 (${MERGE_COST[i]} ${STONES[i - 1].name})</button>
      <button data-act="merge" data-i="${i}" data-n="10" ${S.stones[i - 1] >= MERGE_COST[i] * 10 ? '' : 'disabled'}>Ghép 10</button>
      <button class="gold" data-act="merge" data-i="${i}" data-n="max" ${S.stones[i - 1] >= MERGE_COST[i] ? '' : 'disabled'}>Ghép tối đa (${fmt(Math.floor(S.stones[i - 1] / MERGE_COST[i]))})</button></div>` : ''}
    ${i === STONES.length - 1 ? `<button data-act="mergeall">⇪ Ghép dồn hết lên ${st.name}</button>` : ''}</div>`;
  screen(`${topbar('🏪 Thương hội Đông Tây')}
    <div class="tabs"><button class="on">🎒 Hàng trang bị</button><button data-act="heroshop">🧑 Tướng</button></div>
    <div class="tabs">${NORMAL_TIERS.map(i => [TIERS[i], i]).map(([t, i]) => `<button class="${UI.shopTier === i ? 'on' : ''}" style="color:${t.color}" data-act="tier" data-t="${i}">${t.name} (Lv${t.lv})</button>`).join('')}</div>
    <div class="tabs">${[0, 1, 2].map(q => `<button class="${sq === q ? 'on' : ''}" style="color:${QUALITY[q].color}" data-act="sq" data-q="${q}">${q ? '★'.repeat(q) + ' ' : ''}${QUALITY[q].name} · giá ×${SHOP_STAR_PRICE[q]}</button>`).join('')}</div>
    <div class="shop">
      ${STONES.map(stoneCard).join('')}
      ${typeof POTIONS !== 'undefined' ? (ensureExtras(), Object.entries(POTIONS).map(([k, p]) => `<div class="panel good"><div class="icon t3" style="--tc:#c77dff"><b class="gem">${p.icon}</b></div><b>${p.name}</b><small>${p.desc}<br>Dùng trong trận (phím ${['hp', 'en', 'atk'].indexOf(k) + 4}) · Đang có ${S.potions[k]}</small>
        <button class="gold" data-act="potion" data-k="${k}" data-n="1">Mua 1 · 🪙${fmt(potionPrice(k))}</button><button data-act="potion" data-k="${k}" data-n="5">Mua 5 · 🪙${fmt(potionPrice(k) * 5)}</button></div>`).join('')) : ''}
      ${goods.map(d => `<div class="panel good">${itemIcon(d.id)}<b style="color:${TIERS[d.tier].color}">${d.name}</b>
        <small>Lv ${lv} · ${QUALITY[sq].name}${sq ? ` · ${sq} chỉ số phụ ngẫu nhiên` : ''}<br>${shopStats(d.id, lv, sq)}</small>
        <button class="gold" data-act="buy" data-id="${d.id}">🪙 ${fmt(price)}</button></div>`).join('')}
    </div>
    <p class="note-c">Cửa hàng bán đồ tới ${SHOP_MAX_STARS} sao. Đồ 3–7 sao, đồ rơi sẵn +1…+7, đồ hiếm và đồ bộ chỉ có khi đánh quái, hạ boss hoặc báo cáo nhiệm vụ.</p>`, {
    ...NAV,
    sq: d => { UI.shopQ = +d.q; shopScreen(); },
    tier: d => { UI.shopTier = +d.t; shopScreen(); },
    heroshop: recruitScreen,
    potion: d => { const n = +d.n, c = potionPrice(d.k) * n; if (S.gold < c) return toast('Không đủ vàng'); S.gold -= c; S.potions[d.k] += n; save(); shopScreen(); toast(`Đã mua ${n} ${POTIONS[d.k].name}`); },
    stone: d => {
      const st = STONES[+d.i], n = +d.n;
      if (S.gold < stonePrice(+d.i) * n) return toast('Không đủ vàng');
      S.gold -= stonePrice(+d.i) * n; S.stones[+d.i] += n; save(); shopScreen(); toast(`Đã mua ${n} ${st.name}`);
    },
    merge: d => {
      const i = +d.i, can = Math.floor(S.stones[i - 1] / MERGE_COST[i]), n = d.n === 'max' ? can : Math.min(can, +d.n);
      if (n < 1) return toast(`Cần ${MERGE_COST[i]} ${STONES[i - 1].name}`);
      S.stones[i - 1] -= MERGE_COST[i] * n; S.stones[i] += n; save(); shopScreen(); toast(`Ghép được ${fmt(n)} ${STONES[i].name}`);
    },
    // ghép dồn từ đá thấp nhất lên cao nhất (phần lẻ không đủ ghép thì giữ lại)
    mergeall: () => {
      const got = STONES.map(() => 0);
      for (let i = 1; i < STONES.length; i++) { const n = Math.floor(S.stones[i - 1] / MERGE_COST[i]); S.stones[i - 1] -= n * MERGE_COST[i]; S.stones[i] += n; got[i] = n; }
      if (!got.some(Boolean)) return toast('Không đủ đá để ghép');
      save(); shopScreen(); toast(`Đã ghép: ${got.map((n, i) => (n ? `${fmt(n)} ${STONES[i].name}` : '')).filter(Boolean).join(', ')}`);
    },
    buy: d => {
      if (S.gold < price) return toast('Không đủ vàng');
      S.gold -= price; addItem(makeItem(d.id, lv, sq)); if (S.autoEquip !== false) autoEquip(); save(); shopScreen(); toast(`Đã mua ${ITEMS[d.id].name}`);
    },
  });
}

addEventListener('DOMContentLoaded', () => { buildSprites(); FX.init(); titleScreen(); });
