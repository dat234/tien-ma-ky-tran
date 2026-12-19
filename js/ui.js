'use strict';
/* ===== GIAO DIỆN: màn hình chính, làng, bản đồ, tướng, kho đồ, cửa hàng ===== */

const app = () => document.getElementById('app');
const UI = { hero: null, filter: 'all', shopTier: 0, selItem: null };

const statValue = (k, v) => (k === 'enRegen' ? v.toFixed(2) : Math.abs(v) < 20 && PERCENT_STATS.has(k) ? v.toFixed(1) : fmt(v)) + (PERCENT_STATS.has(k) ? '%' : '');
const statLine = (k, v) => `${STAT_NAMES[k]} <b>+${statValue(k, v)}</b>`;
/** it: món đồ ({id, plus, q}) hoặc id. Viền theo phẩm trang bị, chấm sao theo phẩm chất. */
function itemIcon(it) {
  const { id, plus = 0, q = 0 } = typeof it === 'string' ? { id: it } : it;
  const d = ITEMS[id], t = TIERS[d.tier];
  const glow = plus >= 10 ? 'up4' : plus >= 7 ? 'up3' : plus >= 4 ? 'up2' : plus ? 'up1' : '';
  return `<div class="icon t${d.tier} ${d.set !== null ? 'set' : ''} ${d.tier >= 6 ? 'supreme' : ''} ${glow}" style="--tc:${t.color};--qc:${QUALITY[q].color}">
    <img src="${itemArt(id)}" alt="${d.name}">${q ? `<u>${q > 4 ? q + '★' : '★'.repeat(q)}</u>` : ''}${plus >= 7 || d.tier >= 6 ? '<s></s>' : ''}${plus ? `<i>+${plus}</i>` : ''}</div>`;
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
    ${back ? `<button data-act="home">${ico('home', 'sm')} Về làng</button>` : ''}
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
const nextQuest = () => AREAS.flatMap(a => a.quests.map((q, i) => ({ a, q, i }))).find(x => !S.cleared[x.q.id]);

function villageScreen() {
  if (S.map == null || !isAreaOpen(S.map)) S.map = 0;
  UI.hero = S.team[0];
  S.at = { area: S.map, i: -1 };
  const area = AREAS[S.map], next = nextQuest();
  const done = area.quests.filter(q => S.cleared[q.id]).length;
  let card = '<h3>Cốt truyện đã hoàn thành 🎉</h3><p>Khám phá lại các địa danh để săn boss và gom bộ Chí Tôn.</p><button class="gold" data-act="quests">🗺 Mở bản đồ khu</button>';
  const waiting = reportable(area.id), doing = activeQuests(area), offered = offers(area).filter(i => questState(area, i) === 'offer');
  if (waiting.length) {
    card = `<small>ĐÃ HOÀN THÀNH</small><h3>${waiting[0].name}</h3><p>Báo cáo ${CHIEFS[area.id]} để nhận thưởng.</p><button class="gold" data-act="chief">📜 Báo cáo nhiệm vụ</button>`;
  } else if (doing.length) {
    card = `<small>ĐANG LÀM · ${area.name}</small>${doing.slice(0, 3).map(i => `<p><b>✖ ${area.quests[i].name}</b><br>${PLACES[area.id][i]} · Lv ${area.quests[i].lv}</p>`).join('')}
      <button class="gold" data-act="quests">🗺 Mở bản đồ khu</button>`;
  } else if (offered.length) {
    const need = questMinLevel(area.quests[offered[0]]);
    card = `<small>${area.name} ${done}/10</small><h3>${CHIEFS[area.id]} có việc cần nhờ</h3>
      ${!S.admin && S.level < need ? `<p class="need">Cần đạt Lv ${need}. Hãy khám phá luyện cấp.</p><button class="gold" data-act="quests">🗺 Mở bản đồ khu</button>` : '<button class="gold" data-act="chief">❗ Nhận nhiệm vụ</button>'}`;
  } else if (next) {
    card = `<small>NHIỆM VỤ CHÍNH</small><h3>${next.q.name}</h3><p>Ở ${next.a.name}.</p><button class="gold" data-act="world">${ico('world', 'sm')} Đến ${next.a.name}</button>`;
  }
  const order = S.team.length === 3 ? [S.team[1], S.team[0], S.team[2]] : S.team.length === 2 ? [S.team[0], S.team[1]] : S.team;
  const dock = [['quests', 'quest', 'Bản đồ khu'], ['hunt', 'hunt', 'Săn quái'], ['idle', 'fire', 'Cày ải'], ['world', 'world', 'Thế giới'], ['modes', 'fight', 'Chế độ'], ['heroes', 'hero', 'Tướng'], ['team', 'auto', 'Đội hình'], ['bag', 'bag', 'Trang bị'], ['vault', 'chest', 'Kho đồ'], ['daily', 'daily', 'Hằng ngày'], ['codex', 'help', 'Sổ đồ'], ['shop', 'shop', 'Cửa hàng'], ...(S.admin ? [['admin', 'lock', 'Admin']] : [])];
  screen(`<div class="hubscreen" style="background-image:url('${sceneArt(area.id)}')">
      ${topbar(`${area.village} <small>· ${area.name} ${done}/10</small>`, false)}
      <div class="hubstage">
        <div class="quest-now panel">${card}</div>
        <div class="standing"><figure class="chief" data-act="chief">${waiting.length ? '<mark>❓</mark>' : offered.length ? '<mark>❗</mark>' : ''}
          <img src="${chiefArt(area.id)}" alt="${CHIEFS[area.id]}"><figcaption><b>${CHIEFS[area.id]}</b><small>${waiting.length ? 'Chờ báo cáo' : 'Bấm để nói chuyện'}</small></figcaption></figure>${order.map(id => { const h = HEROES[id], st = heroStats(id); return `<figure class="${id === S.team[0] ? 'lead' : ''}" data-act="heroes">
          <img src="${heroFull(id, wornBy(id))}" alt="${h.name}"><figcaption><b>${h.name}</b><small>Lv ${S.level} · ❤ ${fmt(st.hp)} · ⚔ ${fmt(st.atk)}</small></figcaption></figure>`; }).join('')}</div>
        <nav class="dock">${dock.map(([act, icon, label]) => `<button data-act="${act}">${ico(icon, 'lg')}<span>${label}</span>${act === 'daily' && dailyDot() ? '<mark class="dot"></mark>' : ''}${act === 'idle' && S.idle && S.idle.on ? `<mark class="dot ${S.idle.acc.sec >= 12 * 3600 ? '' : 'live'}"></mark>` : ''}</button>`).join('')}</nav>
      </div>
    </div>`, {
    vault: () => vaultScreen(), story: storyBook, quests: () => questScreen(S.map), world: worldScreen, heroes: heroScreen, bag: bagScreen, shop: shopScreen, help: helpModal, rename: renameModal, chief: chiefModal, codex: codexScreen, switch: titleScreen, admin: adminScreen, modes: modesScreen, team: () => formationScreen(),
    hunt: () => huntMenu(),
    idle: () => idleScreen(),
    sound: () => { S.sound = !S.sound; save(); villageScreen(); },
    fxlite: () => { S.fxLite = !fxLiteWanted(); FX.lite = S.fxLite; save(); villageScreen(); toast(S.fxLite ? '🍃 Hiệu ứng gọn: bật (nhẹ máy, bàn cờ thoáng hơn)' : '✨ Hiệu ứng đầy đủ'); },
    cloud: () => cloudModal(villageScreen),
    daily: () => dailyScreen(),
  });
  // Lần đầu đặt chân tới một vùng: chiếu đoạn mở đầu chương (đè lên mọi cửa sổ đang mở)
  storyOnce(`i${area.id}`, done => playIntro(area.id, done));
}

/* ----- Di chuyển: trên đường có thể gặp quái, rút lui vẫn đi tiếp được ----- */
function walk(opt, resumeFrom = null) {
  const from = resumeFrom || opt.from, to = opt.to;
  const ambush = !resumeFrom && Math.random() < BALANCE.encounterRate;
  const stop = ambush ? 0.55 : 1;
  const end = [from[0] + (to[0] - from[0]) * stop, from[1] + (to[1] - from[1]) * stop];
  const cancel = () => { clearTimeout(UI.t1); clearTimeout(UI.t2); villageScreen(); };
  screen(`${topbar(`🚶 ${opt.title}`)}${atlas(`${opt.path}${opt.nodes}<div id="walker" style="left:${from[0]}%;top:${from[1]}%"><img src="${heroArt(S.team[0])}" alt=""></div>`, opt.bg)}`, { home: cancel });
  focusAtlas(from[1]);
  setTimeout(() => focusAtlas(end[1], true), 80);
  const walker = document.getElementById('walker');
  UI.t1 = setTimeout(() => { walker.style.left = `${end[0]}%`; walker.style.top = `${end[1]}%`; }, 60);
  UI.t2 = setTimeout(() => {
    if (!walker.isConnected) return;
    if (!ambush) return opt.onArrive();
    const info = wildBattle(opt.areaId);
    const goOn = () => walk(opt, end);
    const m = modal(`<h3>⚠ ${info.title}</h3><div class="foes">${info.enemies.map(e => `<div class="mini el-${e.el}"><div class="portrait big"><img src="${unitArt(e)}" alt=""></div><b>${e.name}</b><small>Lv ${e.level} ${RANK[e.rank].label}</small></div>`).join('')}</div>
      <div class="row"><button data-m="run">🏃 Rút lui, đi tiếp</button><button class="gold" data-m="fight">Chiến đấu ⚔</button></div>`,
    { run: goOn, fight: () => startBattle(info, goOn, goOn) });
    m.classList.add('alert');
  }, 1700);
}

const pathSVG = points => `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="${points.map(p => p.join(',')).join(' ')}"/></svg>`;

/* ----- Bản đồ thế giới: đảo cuộn dọc, mỗi map một địa danh ----- */
function landmark(a) {
  const open = isAreaOpen(a.id), pct = Math.round(a.quests.filter(q => S.cleared[q.id]).length / a.quests.length * 100);
  return `<div class="land ${open ? '' : 'locked'} ${a.id === S.map ? 'here' : ''}" style="left:${a.pos[0]}%;top:${a.pos[1]}%" data-act="go" data-a="${a.id}">
    ${open ? `<div class="flag"><i></i><b>${pct}%</b></div>` : ''}
    <img class="model" src="${landmarkArt(a.id)}" alt="">${open ? '' : ico('lock', 'lockico')}
    ${a.id === S.map ? `<img class="me" src="${heroArt(S.team[0])}" alt="">` : ''}
    <span class="name">${a.name}</span><span class="tag">Lv ${a.quests[0].lv}–${a.quests[9].lv}</span></div>`;
}
const worldPath = () => pathSVG(AREAS.map(a => a.pos));
const atlas = (inner, bg = worldTerrain()) => `<div class="mapview"><div class="atlas" style="background-image:url('${bg}')">${inner}</div></div>`;
function focusAtlas(yPct, smooth) {
  const view = document.querySelector('.mapview');
  if (view) view.scrollTo({ top: view.firstElementChild.offsetHeight * yPct / 100 - view.clientHeight / 2, behavior: smooth ? 'smooth' : 'auto' });
}
/** Kéo chuột để di chuyển bản đồ (cảm ứng và con lăn đã cuộn sẵn). */
function dragToPan(view) {
  let start = null, moved = false;
  view.onpointerdown = e => { if (e.pointerType !== 'mouse') return; start = { y: e.clientY, top: view.scrollTop }; moved = false; };
  view.onpointermove = e => {
    if (!start || !e.buttons) return;
    if (Math.abs(e.clientY - start.y) > 6) moved = true;
    if (moved) view.scrollTop = start.top - (e.clientY - start.y);
  };
  view.onpointerup = () => { start = null; };
  view.addEventListener('click', e => { if (moved) { e.stopPropagation(); moved = false; } }, true);
}

function worldScreen() {
  const total = AREAS.reduce((n, a) => n + a.quests.filter(q => S.cleared[q.id]).length, 0);
  const dock = [['shop', 'shop', 'Cửa hàng'], ['heroes', 'hero', 'Tướng'], ['quests', 'quest', 'Nhiệm vụ'], ['bag', 'bag', 'Trang bị'], ['vault', 'chest', 'Kho đồ'], ['home', 'home', 'Về làng']];
  screen(`<div class="worldscreen">${topbar(`Thế giới <small>· ${total}/100 nhiệm vụ</small>`)}
    ${atlas(worldPath() + AREAS.map(landmark).join(''))}
    <nav class="dock">${dock.map(([act, icon, label]) => `<button data-act="${act}">${ico(icon, 'lg')}<span>${label}</span></button>`).join('')}</nav></div>`, {
    ...NAV, shop: shopScreen, heroes: heroScreen, bag: bagScreen, vault: () => vaultScreen(), quests: () => questScreen(S.map),
    go: d => {
      const a = AREAS[+d.a];
      if (!isAreaOpen(a.id)) return toast('Hãy hạ boss map trước đó!');
      if (a.id === S.map) return villageScreen();
      const arrive = () => { S.map = a.id; save(); villageScreen(); toast(`Đã đến ${a.village}`); };
      modal(`<h3>${a.name}</h3><img class="preview" src="${sceneArt(a.id)}" alt=""><p>${a.desc}</p><div class="row"><button data-m="no">Ở lại</button><button class="gold" data-m="go">Lên đường ▸</button></div>`, {
        go: () => walk({ title: `Đang đến ${a.village}...`, areaId: a.id, from: AREAS[S.map].pos, to: a.pos, path: worldPath(), nodes: AREAS.map(landmark).join(''), bg: worldTerrain(), onArrive: arrive }),
      });
    },
  });
  dragToPan(document.querySelector('.mapview'));
  focusAtlas(AREAS[S.map].pos[1]);
}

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
      after();
      rewardScreen(r, r.report ? [['Ở lại'], ['Về làng báo cáo ▸', () => { S.map = info.areaId; villageScreen(); chiefModal(); }]] : [['Tiếp tục ▸']]);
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
        <button data-act="up" ${maxed ? 'disabled' : ''}>${maxed ? `Đã tối đa +${BALANCE.maxPlus}` : `⚒ Nâng +${it.plus + 1}: <span style="color:${STONES[cost.stone].color}">◆ ${cost.count} ${STONES[cost.stone].name}</span> (có ${S.stones[cost.stone]}) · 🪙${fmt(cost.gold)}`}</button>
        <button data-act="lock">${lock[it.uid] ? '🔓 Mở khóa' : '🔒 Khóa (không bán/dọn nhầm)'}</button>
        ${own || lock[it.uid] ? '' : `<button data-act="sell">Bán (🪙${fmt(sellPrice(it))})</button><button data-act="salv">⚗ Phân giải · ${stoneText(salvageOf(it))}</button>`}
      </div>`;
  }
}

function bagScreen() {
  if (!S.heroes.includes(UI.hero)) UI.hero = S.heroes[0];
  // vẽ lại kho (sau khi mặc/bán/nâng): giữ nguyên chỗ đang cuộn
  const oldGrid = app().querySelector('.bag .grid'), keep = oldGrid && { g: oldGrid.scrollTop, y: window.scrollY };
  const lock = S.lock || (S.lock = {}), sortBy = UI.bagSort || 'lv', tf = UI.bagTier || 'all';
  const gain = {};
  if (sortBy === 'power') {
    const base = power(UI.hero), worn = S.equip[UI.hero] || {};
    for (const i of S.inv) { const sl = ITEMS[i.id].slot, items = Object.entries(worn).filter(([k]) => k !== sl).map(([, u]) => getItem(u)).filter(Boolean); gain[i.uid] = power(UI.hero, [...items, i]) - base; }
  }
  const SORTS = { lv: (a, b) => b.lv - a.lv || b.q - a.q || b.plus - a.plus, tier: (a, b) => ITEMS[b.id].tier - ITEMS[a.id].tier || b.q - a.q || b.lv - a.lv,
    power: (a, b) => gain[b.uid] - gain[a.uid], new: (a, b) => b.uid - a.uid };
  const all = S.inv.filter(i => UI.filter === 'all' || ITEMS[i.id].slot === UI.filter);
  const list = all.filter(i => tf === 'all' || (tf === 'set' ? ITEMS[i.id].set !== null : tf === 'free' ? !ownerOf(i.uid) : tf === 'lock' ? lock[i.uid] : ITEMS[i.id].tier === +tf))
    .sort(SORTS[sortBy]);
  const tiersHave = [...new Set(all.map(i => ITEMS[i.id].tier))].sort((a, b) => a - b);
  if (!list.some(i => i.uid === UI.selItem)) UI.selItem = list[0] ? list[0].uid : null;
  const cur = () => UI.selItem && getItem(UI.selItem);
  const cell = i => `<div class="cell ${i.uid === UI.selItem ? 'sel' : ''}" data-act="item" data-u="${i.uid}">${itemIcon(i)}${ownerOf(i.uid) ? `<em>${HEROES[ownerOf(i.uid)].icon}</em>` : ''}${lock[i.uid] ? '<i class="lk">🔒</i>' : ''}${sortBy === 'power' && gain[i.uid] > 0.5 && !ownerOf(i.uid) ? '<i class="up">▲</i>' : ''}</div>`;
  // kho đông: vẽ trước phần nhìn thấy, phần còn lại thêm dần từng đợt (màn hiện ra ngay, không khựng)
  const first = keep ? list.length : 80, token = UI.bagToken = (UI.bagToken || 0) + 1;
  screen(`${topbar('🎒 Trang bị')}
    ${heroStrip(UI.hero, 'hero')}
    <div class="tabs">${equipButtons()}<button data-act="bulk">🧹 Dọn kho nhanh</button><span></span>${[['all', 'Tất cả'], ...Object.entries(SLOTS).map(([k, v]) => [k, v.name])].map(([k, n]) => `<button class="${UI.filter === k ? 'on' : ''}" data-act="filter" data-f="${k}">${n}</button>`).join('')}</div>
    <div class="bagbar">
      <span class="bagcount">🎒 ${list.length}/${S.inv.length} món</span>
      <select data-c="btier">${[['all', 'Mọi phẩm'], ['free', 'Chưa mặc'], ['set', '✦ Đồ bộ'], ['lock', '🔒 Đã khóa'], ...tiersHave.map(t => [t, TIERS[t].name])].map(([v, n]) => `<option value="${v}" ${String(tf) === String(v) ? 'selected' : ''}>${n}</option>`).join('')}</select>
      <select data-c="bsort">${[['lv', 'Xếp: Cấp'], ['tier', 'Xếp: Phẩm'], ['power', `Xếp: Lực chiến cho ${HEROES[UI.hero].name}`], ['new', 'Xếp: Mới nhặt']].map(([v, n]) => `<option value="${v}" ${sortBy === v ? 'selected' : ''}>${n}</option>`).join('')}</select>
    </div>
    <div class="bag">
      <div class="panel grid">${list.slice(0, first).map(cell).join('')}</div>
      <div class="panel detail">${bagDetail()}</div>
    </div>`, {
    ...NAV,
    hero: d => { UI.hero = d.id; bagScreen(); },
    bulk: () => bulkModal(bagScreen),
    filter: d => { UI.filter = d.f; bagScreen(); },
    ...equipActions(bagScreen),
    item: (d, el) => {
      UI.selItem = +d.u;
      app().querySelectorAll('.bag .cell.sel').forEach(c => c.classList.remove('sel'));
      el.classList.add('sel');
      app().querySelector('.bag .detail').innerHTML = bagDetail();
    },
    lock: () => { const it = cur(); if (lock[it.uid]) delete lock[it.uid]; else lock[it.uid] = 1; save(); bagScreen(); },
    equip: () => {
      const it = cur();
      if (ownerOf(it.uid) === UI.hero) delete S.equip[UI.hero][ITEMS[it.id].slot];
      else if (!equipItem(UI.hero, it.uid)) return toast(`Cần đạt Lv ${itemReq(it)}`);
      if (S.autoEquip !== false) { S.autoEquip = false; toast('Đã tắt "Tự mặc đồ mới" để giữ lựa chọn của bạn'); }
      save(); bagScreen();
    },
    up: () => {
      const it = cur();
      const c = upgradeCost(it);
      if (S.stones[c.stone] < c.count || S.gold < c.gold) return toast(`Không đủ ${STONES[c.stone].name} hoặc vàng`);
      S.stones[c.stone] -= c.count; S.gold -= c.gold; it.plus++; typeof track === 'function' && track('upgrade'); if (S.autoEquip !== false) autoEquip(); save(); SFX.upgrade(it.plus); bagScreen();
      const r = document.querySelector('.detail .icon').getBoundingClientRect();
      const x = r.left + r.width / 2, y = r.top + r.height / 2;
      FX.burst(x, y, TIERS[ITEMS[it.id].tier].color, 30 + it.plus * 12, 240 + it.plus * 20, 4);
      for (let i = 0; i <= Math.floor(it.plus / 3); i++) setTimeout(() => FX.ring(x, y, it.plus >= 7 ? RAINBOW[(i * 2) % 7] : '#fff2a0', 80 + i * 45), i * 120);
      if (it.plus >= 4) { FX.flash(it.plus >= 10 ? '#ffd23a' : '#9fd8ff', 0.4 + it.plus * 0.06); FX.quake(it.plus); }
      if (it.plus >= 7) FX.banner(`${ITEMS[it.id].name} đạt +${it.plus}!`, it.plus >= 10 ? '#ffd23a' : '#e08bff');
    },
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
  if (keep) { app().querySelector('.bag .grid').scrollTop = keep.g; window.scrollTo(0, keep.y); }
  for (let at = first, k = 1; at < list.length; at += 80, k++) {
    const part = list.slice(at, at + 80);
    setTimeout(() => { const g = UI.bagToken === token && app().querySelector('.bag .grid'); if (g) g.insertAdjacentHTML('beforeend', part.map(cell).join('')); }, k * 30);
  }
  app().querySelector('[data-c="btier"]').onchange = e => { UI.bagTier = e.target.value; UI.selItem = null; bagScreen(); };
  app().querySelector('[data-c="bsort"]').onchange = e => { UI.bagSort = e.target.value; bagScreen(); };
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
    ${i ? `<button data-act="merge" data-i="${i}">Ghép ${MERGE_COST[i]} ${STONES[i - 1].name}</button>` : ''}</div>`;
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
      const i = +d.i;
      if (S.stones[i - 1] < MERGE_COST[i]) return toast(`Cần ${MERGE_COST[i]} ${STONES[i - 1].name}`);
      S.stones[i - 1] -= MERGE_COST[i]; S.stones[i]++; save(); shopScreen(); toast(`Ghép được 1 ${STONES[i].name}`);
    },
    buy: d => {
      if (S.gold < price) return toast('Không đủ vàng');
      S.gold -= price; addItem(makeItem(d.id, lv, sq)); if (S.autoEquip !== false) autoEquip(); save(); shopScreen(); toast(`Đã mua ${ITEMS[d.id].name}`);
    },
  });
}

addEventListener('DOMContentLoaded', () => { buildSprites(); FX.init(); titleScreen(); });
