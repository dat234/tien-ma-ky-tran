'use strict';
/* ===== MÀN HÌNH: lắp trang bị cho tướng, sổ trang bị, kết thúc trận và nhận thưởng ===== */

/** Hiệu ứng khi nhận đồ 5–6–7 sao: càng nhiều sao càng rực rỡ (7 sao: mưa sao, chớp sáng toàn màn, biểu ngữ). */
function starDropFX(icon, it, level) {
  if (!icon) return;
  const box = icon.getBoundingClientRect(), x = box.left + box.width / 2, y = box.top + box.height / 2;
  const q = it.q, color = QUALITY[q].color, n = q - 4;   // 1..3
  SFX.rare(Math.min(3, Math.max(level, n)));
  FX.flash(color, 0.35 + n * 0.2);
  for (let k = 0; k < 3 + n * 3; k++) setTimeout(() => {
    const c = q === 7 ? RAINBOW[k % 7] : k % 2 ? color : '#fff6c8';
    FX.ring(x, y, c, 70 + k * 22, 0.6);
    FX.burst(x, y, c, FX.lite ? 10 : 18 + n * 6, 300 + n * 60, 4 + n);
  }, k * 110);
  // sao bay quanh món đồ
  for (let k = 0; k < q * 2; k++) setTimeout(() => {
    const a = Math.random() * Math.PI * 2, d = 50 + Math.random() * 70;
    FX.text(x + Math.cos(a) * d, y + Math.sin(a) * d, '★', k % 3 ? color : '#fff', 18 + n * 5);
  }, 150 + k * 70);
  if (q >= 6) { FX.quake(4 + n * 3); setTimeout(() => FX.flash('#ffffff', 0.25), 380); }
  if (q === 7) {
    // mưa sao khắp màn hình
    for (let k = 0; k < (FX.lite ? 12 : 28); k++) setTimeout(() => FX.text(Math.random() * innerWidth, 40 + Math.random() * innerHeight * 0.7, '★', RAINBOW[k % 7], 16 + Math.random() * 16), 300 + k * 45);
  }
  if (q >= 6 || level >= 3) FX.banner(`${'★'.repeat(q)} ${QUALITY[q].name}: ${ITEMS[it.id].name}!`, color);
}

/** Nhận đồ Sáng Thế: trời đất rung chuyển, mưa sao bảy màu, vầng sáng trắng. */
function genesisDropFX(icon, it) {
  if (!icon) return;
  const box = icon.getBoundingClientRect(), x = box.left + box.width / 2, y = box.top + box.height / 2;
  SFX.rare(3); setTimeout(() => SFX.rare(3), 500);
  FX.flash('#ffffff', 0.9); FX.quake(14);
  for (let k = 0; k < 14; k++) setTimeout(() => { FX.ring(x, y, RAINBOW[k % 7], 80 + k * 30, 0.8); FX.burst(x, y, k % 2 ? '#ffffff' : RAINBOW[k % 7], FX.lite ? 12 : 30, 420, 6); }, k * 100);
  for (let k = 0; k < (FX.lite ? 16 : 40); k++) setTimeout(() => FX.text(Math.random() * innerWidth, 30 + Math.random() * innerHeight * 0.8, k % 3 ? '★' : '✺', RAINBOW[k % 7], 18 + Math.random() * 20), 250 + k * 40);
  setTimeout(() => { FX.flash('#fff6c8', 0.5); FX.quake(8); }, 900);
  FX.banner(`✺ SÁNG THẾ ✺ ${ITEMS[it.id].name}!`, '#ffffff');
}

/** Chỉ số, nội tại, hiệu ứng bộ của một món; so sánh với món đang mặc nếu có. */
function itemDetail(it, worn = null) {
  const d = ITEMS[it.id], t = TIERS[d.tier];
  const cur = itemStats(it), old = worn && worn.uid !== it.uid ? itemStats(worn) : null;
  const keys = [...new Set([...Object.keys(cur), ...Object.keys(old || {})])];
  const set = d.set !== null && SETS[d.set];
  return `${itemIcon(it)}
    <h3>${itemTitle(it)} ${it.plus ? '+' + it.plus : ''}</h3>
    <small><span style="color:${QUALITY[it.q].color}">${QUALITY[it.q].name}</span> · <span style="color:${t.color}">${t.name}</span> · ${slotName(d)} Lv ${it.lv} · Yêu cầu Lv ${itemReq(it)}</small>
    <ul>${keys.map(k => {
    const v = cur[k] || 0, diff = old ? v - (old[k] || 0) : 0;
    return `<li class="${(it.aff || {})[k] ? 'affix' : ''}">${v ? statLine(k, v) : `${STAT_NAMES[k]} <b>0</b>`} ${old && Math.abs(diff) >= 0.05 ? `<i class="${diff > 0 ? 'up' : 'down'}">${diff > 0 ? '▲' : '▼'}${statValue(k, Math.abs(diff))}</i>` : ''}</li>`;
  }).join('')}</ul>
    ${d.perk ? `<p class="perk">❖ ${perkText(d.perk, perkValue(d.perk, d.tier, it.q))}</p>` : ''}
    ${set ? `<div class="setbonus"><b>✦ Bộ ${set.name}</b><br>${set.pieces.join(' · ')}<br>${setBonusText(set).join('<br>')}</div>` : ''}`;
}

/* ----- Đội hình: chọn ai ra trận và theo thứ tự nào ----- */
/** Dãy chân dung gọn để chọn tướng; người trong đội đứng trước và có số thứ tự. */
function heroStrip(selected, act) {
  const ids = [...S.team, ...S.heroes.filter(id => !S.team.includes(id))];
  return `<div class="strip">${ids.map(id => `<button class="face el-${HEROES[id].el} ${id === selected ? 'on' : ''}" data-act="${act}" data-id="${id}" title="${HEROES[id].name} · ${HEROES[id].title}">
    <img src="${heroArt(id)}" alt=""><b>${HEROES[id].name}</b>${S.team.includes(id) ? `<i>${S.team.indexOf(id) + 1}</i>` : ''}</button>`).join('')}</div>`;
}

/** Đặt tướng vào ô đội hình; tướng đã ở ô khác thì hai người đổi chỗ. */
function placeInTeam(id, slot) {
  const at = S.team.indexOf(id);
  slot = Math.min(slot, S.team.length);
  if (at >= 0) {
    if (slot >= S.team.length) slot = S.team.length - 1;
    [S.team[at], S.team[slot]] = [S.team[slot], S.team[at]];
  } else S.team[slot] = id;
}

/** Kéo thả tướng ở màn đội hình. Điện thoại: giữ ~0,2s rồi kéo (vuốt nhanh vẫn là cuộn); chuột: nhấn rồi kéo. */
function teamDrag(root, drop) {
  let st = null;
  const pickEl = t => t.closest('.froster .face[data-id], .fslot[data-id]');
  const target = (x, y) => { const el = document.elementFromPoint(x, y); return el && (el.closest('.fslot[data-i]') || el.closest('.fpick')); };
  const mark = t => { root.querySelectorAll('.droptgt').forEach(e => e !== t && e.classList.remove('droptgt')); if (t) t.classList.add('droptgt'); };
  const place = (x, y) => { st.x = x; st.y = y; st.ghost.style.transform = `translate(${x - 40}px,${y - 50}px)`; mark(target(x, y)); };
  const begin = () => {
    st.on = true; st.el.classList.add('dragsrc');
    const g = st.ghost = document.createElement('div');
    g.className = 'dragghost'; g.innerHTML = `<img src="${heroArt(st.id)}" alt=""><b>${HEROES[st.id].name}</b>`;
    document.body.appendChild(g); place(st.x, st.y); SFX.notes([440], 40, 0.08);
    // kéo sát mép trên/dưới thì tự cuộn trang (ô đội hình ở trên, danh sách tướng ở dưới)
    const s1 = st, edge = Math.min(90, innerHeight * 0.14);
    const tick = () => { if (st !== s1) return;
      const v = st.y < edge ? -(edge - st.y) / 6 : st.y > innerHeight - edge ? (st.y - innerHeight + edge) / 6 : 0;
      if (v) { window.scrollBy(0, v); mark(target(st.x, st.y)); }
      requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  };
  const stop = () => { if (!st) return; clearTimeout(st.timer); st.el.classList.remove('dragsrc'); st.ghost && st.ghost.remove(); mark(null); st = null; off(); };
  const finish = (x, y) => { if (!st) return; const s0 = st, t = s0.on && target(x, y); stop(); if (s0.on) { UI.dragEnd = Date.now(); if (t) drop(s0, t); } };
  const tmove = e => { if (!st) return; const p = e.touches[0];
    if (!st.on) { if (Math.hypot(p.clientX - st.x0, p.clientY - st.y0) > 10) stop(); return; }
    e.preventDefault(); place(p.clientX, p.clientY); };
  const tend = e => { const p = e.changedTouches[0]; finish(p.clientX, p.clientY); };
  const mmove = e => { if (!st) return; if (!st.on && Math.hypot(e.clientX - st.x0, e.clientY - st.y0) > 6) begin(); if (st.on) place(e.clientX, e.clientY); };
  const mup = e => finish(e.clientX, e.clientY);
  const off = () => { document.removeEventListener('touchmove', tmove); document.removeEventListener('touchend', tend); document.removeEventListener('touchcancel', stop); document.removeEventListener('mousemove', mmove); document.removeEventListener('mouseup', mup); };
  const start = (e, x, y, touch) => {
    const el = !e.target.closest('button.x, [data-act="remove"], [data-act="strip"], .fgear') && pickEl(e.target); if (!el) return;
    stop();
    st = { el, id: el.dataset.id, from: S.team.indexOf(el.dataset.id), x0: x, y0: y, x, y, on: false };
    if (touch) { st.timer = setTimeout(() => st && begin(), 220); document.addEventListener('touchmove', tmove, { passive: false }); document.addEventListener('touchend', tend); document.addEventListener('touchcancel', stop); }
    else { document.addEventListener('mousemove', mmove); document.addEventListener('mouseup', mup); }
  };
  root.addEventListener('touchstart', e => start(e, e.touches[0].clientX, e.touches[0].clientY, true), { passive: true });
  root.addEventListener('mousedown', e => { if (e.button === 0) start(e, e.clientX, e.clientY, false); });
  root.addEventListener('dragstart', e => e.preventDefault());
  // vừa thả xong thì bỏ qua cú bấm đi kèm
  root.addEventListener('click', e => { if (Date.now() - (UI.dragEnd || 0) < 400) { e.stopPropagation(); e.preventDefault(); } }, true);
}

function formationScreen(back = null, keep = false) {
  const F = UI.formation || (UI.formation = { slot: 0, el: 'all', gear: 'sword', pick: null });
  if (!SLOTS[F.gear]) F.gear = 'sword';
  // mới mở: chọn sẵn ô còn trống, để bấm tướng là thêm vào chứ không thay người đầu
  if (!keep) { F.slot = S.team.length < S.teamMax ? S.team.length : 0; F.pick = null; }
  F.slot = Math.min(F.slot, S.teamMax - 1, S.team.length);
  const redraw = () => formationScreen(back, true);
  const changed = () => { if (S.autoEquip !== false) autoEquip(); save(); redraw(); };
  const manual = () => { if (S.autoEquip !== false) { S.autoEquip = false; toast('Đã tắt "Tự mặc đồ mới" để giữ lựa chọn của bạn'); } };
  const unlockAt = ['', 'Hạ boss chương 3 để mở', 'Hạ boss chương 6 để mở'];
  // tướng đang chỉnh đồ: người ở ô đang chọn (ô trống thì lấy người đầu đội)
  const hid = S.team[F.slot] || S.team[0], eq = (hid && S.equip[hid]) || {};
  /** ô đồ nhỏ trên thẻ tướng: bấm để mở kho món đó, ✕ để tháo */
  const mini = (id, i, k) => {
    const it = (S.equip[id] || {})[k] && getItem(S.equip[id][k]);
    return `<span class="fgear ${F.slot === i && F.gear === k ? 'sel' : ''}" data-act="gslot" data-i="${i}" data-k="${k}" title="${SLOTS[k].name}${it ? ': ' + ITEMS[it.id].name : ' (trống)'}">
      ${it ? itemIcon(it) : `<div class="icon empty"><img src="${itemArt(k + '_0_0')}" alt=""></div>`}${it ? `<button class="x" data-act="off" data-id="${id}" data-k="${k}" title="Tháo ${ITEMS[it.id].name}">✕</button>` : ''}</span>`;
  };
  const slot = i => {
    const id = S.team[i], cls = `fslot ${F.slot === i ? 'sel' : ''}`;
    if (i >= S.teamMax) return `<div class="fslot locked"><span>🔒</span><small>${unlockAt[i]}</small></div>`;
    if (!id) return `<div class="${cls}" data-act="slot" data-i="${i}"><span>＋</span><small>Chọn tướng bên dưới</small></div>`;
    const h = HEROES[id];
    return `<div class="${cls} el-${h.el}" data-act="slot" data-i="${i}" data-id="${id}">
      <em>${i ? `Dự trận ${i + 1}` : 'Ra trận đầu'} · phím ${'QWE'[i]}</em>
      <div class="portrait xl"><img src="${heroArt(id)}" alt=""></div><b>${h.name}</b><small>${ELEMENTS[h.el].icon} ${h.title}<br>Lực chiến ${fmt(power(id))}</small>
      ${ascLevel(id) ? `<small class="astars">${'✦'.repeat(ascLevel(id))}</small>` : ''}
      <div class="fgears">${Object.keys(SLOTS).map(k => mini(id, i, k)).join('')}</div>
      <span class="row">${wornBy(id).length ? `<button data-act="strip" data-id="${id}" title="Tháo hết đồ của ${h.name}">✕ Tháo hết</button>` : ''}${S.team.length > 1 ? `<button data-act="remove" data-i="${i}">Cho nghỉ</button>` : ''}</span></div>`;
  };
  // kho đồ cho ô đang chọn, kèm lực chiến tăng/giảm nếu mặc vào
  let gear = '<p>Chọn một tướng trong đội để chỉnh trang bị.</p>';
  if (hid) {
    const cur = eq[F.gear] && getItem(eq[F.gear]), base = power(hid), worn = wornBy(hid).filter(x => ITEMS[x.id].slot !== F.gear);
    const list = S.inv.filter(x => ITEMS[x.id].slot === F.gear).map(x => ({ x, ok: S.admin || S.level >= itemReq(x), d: power(hid, [...worn, x]) - base }))
      .sort((a, b) => b.ok - a.ok || b.d - a.d);
    const pick = F.pick && getItem(F.pick) && ITEMS[getItem(F.pick).id].slot === F.gear ? getItem(F.pick) : cur;
    const pct = d => (base > 0 ? (d / base) * 100 : 0);
    gear = `<div class="gtabs">${Object.entries(SLOTS).map(([k, v]) => `<button class="${F.gear === k ? 'on' : ''}" data-act="gear" data-k="${k}">${v.icon} ${v.name}${eq[k] ? ' ✔' : ''}</button>`).join('')}</div>
      <p class="ghint">Bấm món đồ để <b>mặc ngay</b> cho <b>${HEROES[hid].name}</b>, bấm lại món đang mặc để tháo. Số xanh/đỏ là lực chiến thay đổi.</p>
      <div class="ggrid">${list.map(({ x, ok, d }) => { const own = ownerOf(x.uid), on = own === hid, p = pct(d);
        return `<div class="cell ${on ? 'on' : ''} ${pick && pick.uid === x.uid ? 'sel' : ''} ${ok ? '' : 'low'}" data-act="wear" data-u="${x.uid}" title="${ITEMS[x.id].name} Lv${x.lv}${own ? ' · đang ở ' + HEROES[own].name : ''}">
          ${itemIcon(x)}${on ? '<em>✔</em>' : ownerTag(x.uid)}${on ? '' : `<mark class="${d > 0 ? 'up' : d < 0 ? 'down' : ''}">${ok ? (Math.abs(p) < 0.05 ? '=' : (d > 0 ? '▲' : '▼') + Math.abs(p).toFixed(Math.abs(p) < 10 ? 1 : 0) + '%') : 'Lv' + itemReq(x)}</mark>`}</div>`; }).join('') || `<p>Chưa có ${SLOTS[F.gear].name.toLowerCase()} nào.</p>`}</div>
      ${pick ? `<div class="detail gdetail">${itemDetail(pick, cur)}<div class="row">
        ${ownerOf(pick.uid) === hid ? '<button data-act="offpick">✕ Tháo ra</button>' : `<button class="gold" data-act="wear" data-u="${pick.uid}">Mặc vào</button>`}
        <button data-act="forge" data-u="${pick.uid}">⚒ Nâng cấp / Bán</button></div></div>` : ''}`;
  }
  const shown = S.heroes.filter(id => F.el === 'all' || HEROES[id].el === F.el);
  const info = HEROES[S.team[F.slot]];
  screen(`${topbar('🚩 Đội hình & Trang bị')}
    <div class="formation">
      <p>Bấm một ô đội hình rồi bấm tướng bên dưới để đặt vào, hoặc <b>giữ và kéo</b> tướng thả vào ô (kéo giữa các ô để đổi chỗ, kéo từ ô xuống danh sách để cho rời đội). Đồ của tướng đang chọn thay ngay trong khung Trang bị.</p>
      <div class="tabs">${back ? '<button class="gold" data-act="back">◂ Quay lại</button>' : ''}${equipButtons()}<button data-act="stripall" title="Tháo toàn bộ đồ của cả đội">✕ Tháo đồ cả đội</button></div>
      <div class="fslots">${[0, 1, 2].map(slot).join('')}</div>
      <div class="fwork">
        <div class="panel fpick">
          <div class="tabs"><button class="${F.el === 'all' ? 'on' : ''}" data-act="el" data-el="all">Tất cả (${S.heroes.length})</button>
            ${Object.entries(ELEMENTS).map(([k, e]) => `<button class="${F.el === k ? 'on' : ''}" data-act="el" data-el="${k}" title="${e.name}">${e.icon}</button>`).join('')}
            <button data-act="recruit">🏪 Tìm thêm</button></div>
          <div class="froster">${shown.map(id => { const h = HEROES[id], at = S.team.indexOf(id); return `<button class="face el-${h.el} ${at >= 0 ? 'in' : ''}" data-act="put" data-id="${id}">
            <img src="${heroArt(id)}" alt=""><b>${h.name}</b><small>${ELEMENTS[h.el].icon} ${fmt(power(id))}</small>${h.stars ? `<small class="stars">${'★'.repeat(h.stars)}</small>` : ''}${at >= 0 ? `<i>${at + 1}</i>` : ''}</button>`; }).join('') || '<p>Chưa có tướng hệ này. Hãy chiêu mộ thêm.</p>'}</div>
        </div>
        <div class="panel fequip">${hid ? ascendHTML(hid) : ''}${gear}</div>
      </div>
      ${info ? `<details class="panel fskills"><summary><b>Chiêu thức của ${info.name}</b> (bấm để xem thông số)</summary>${SKILLS[info.kit].map((s, i) => `<p>${ico(info.kit + (i + 1), 'skill-ico')}<b>${s.name}</b> (☯${SKILL_COST[i]}) — ${skillDesc(s)}${skillStatsHTML(s, i + 1, heroStats(info.id), S.level)}</p>`).join('')}</details>` : ''}
    </div>`, {
    ...NAV,
    ...equipActions(redraw),
    back: () => back(),
    recruit: recruitScreen,
    el: d => { F.el = d.el; redraw(); },
    slot: d => { F.slot = +d.i; F.pick = null; redraw(); },
    gslot: d => { F.slot = +d.i; F.gear = d.k; F.pick = null; redraw(); },
    gear: d => { F.gear = d.k; F.pick = null; redraw(); },
    off: d => { unequip(d.id, d.k); manual(); save(); SFX.notes([660, 440], 60, 0.15); redraw(); },
    offpick: () => { unequip(hid, F.gear); manual(); save(); redraw(); },
    strip: d => { const n = unequip(d.id); manual(); save(); redraw(); toast(`Đã tháo ${n} món của ${HEROES[d.id].name}`); },
    stripall: () => { const n = S.team.reduce((a, id) => a + unequip(id), 0); manual(); save(); redraw(); toast(n ? `Đã tháo ${n} món của cả đội` : 'Cả đội chưa mặc gì'); },
    wear: d => {
      const it = getItem(+d.u); if (!it || !hid) return;
      F.pick = it.uid;
      if (ownerOf(it.uid) === hid) { unequip(hid, F.gear); manual(); save(); return redraw(); }
      if (!equipItem(hid, it.uid)) { redraw(); return toast(`Cần đạt Lv ${itemReq(it)}`); }
      if (ITEMS[it.id].tier >= 6) SFX.rare(3); else SFX.notes([660, 990], 70, 0.18);
      manual(); save(); redraw();
    },
    ascend: d => { if (ascendHero(d.id)) redraw(); },
    forge: d => { UI.filter = F.gear; UI.selItem = +d.u; UI.hero = hid; bagScreen(); },
    remove: d => { S.team.splice(+d.i, 1); F.slot = S.team.length; changed(); },
    put: d => {
      placeInTeam(d.id, F.slot);
      // còn ô trống thì nhảy sang đó để chọn tiếp
      if (S.team.length < S.teamMax) F.slot = S.team.length;
      SFX.notes([520, 780], 60, 0.15);
      changed();
    },
  });
  teamDrag(app().querySelector('.formation'), (st, t) => {
    const name = HEROES[st.id].name;
    if (t.classList.contains('fpick')) {
      if (st.from < 0) return;
      if (S.team.length <= 1) return toast('Đội cần ít nhất 1 tướng');
      S.team.splice(st.from, 1); F.slot = Math.min(F.slot, S.team.length - 1); toast(`${name} đã rời đội`); SFX.notes([660, 440], 60, 0.15); return changed();
    }
    const i = +t.dataset.i;
    if (i >= S.teamMax) return;
    placeInTeam(st.id, i);
    F.slot = Math.min(i, S.team.length - 1);
    SFX.notes([520, 780], 60, 0.15);
    changed();
  });
}

/* ----- Lắp trang bị: tướng đứng giữa, đồ mặc hiện ngay trên người ----- */
function heroScreen() {
  if (!S.heroes.includes(UI.hero)) UI.hero = S.heroes[0];
  if (!SLOTS[UI.slot]) UI.slot = 'sword';
  screen(`${topbar('🧘 Tướng & Trang bị')}
    ${heroStrip(UI.hero, 'sel')}
    <div class="tabs" id="htabs">${heroTabs()}</div>
    <div class="equip">
      <div class="panel doll el-${HEROES[UI.hero].el}" id="hdoll"></div>
      <div class="panel" id="hinv"></div>
      <div class="panel" id="hstats"></div>
    </div>`, heroActions());
  heroRefresh('doll', 'inv', 'stats');
}
const heroTabs = () => `<button class="gold" data-act="formation">🚩 Đổi đội hình</button>${equipButtons()}${wornBy(UI.hero).length ? '<button data-act="strip">✕ Tháo hết đồ</button>' : ''}<button data-act="codex">📖 Sổ trang bị</button>`;
/** Danh sách đồ của ô đang chọn, theo bộ lọc thuộc tính. */
function heroList() {
  const all = S.inv.filter(i => ITEMS[i.id].slot === UI.slot);
  const pf = UI.hperk && UI.hperk !== 'all' && all.some(i => ITEMS[i.id].perk === UI.hperk) ? UI.hperk : 'all';
  const list = all.filter(i => pf === 'all' || ITEMS[i.id].perk === pf)
    .sort((a, b) => (S.level >= itemReq(b)) - (S.level >= itemReq(a)) || b.lv - a.lv || b.q - a.q || b.plus - a.plus);
  return { all, list, pf };
}
const heroPick = list => { const eq = S.equip[UI.hero] || {}; return getItem(UI.pick) && ITEMS[getItem(UI.pick).id].slot === UI.slot ? getItem(UI.pick) : (eq[UI.slot] && getItem(eq[UI.slot])) || list[0]; };
/** Vẽ lại riêng từng khối của màn tướng (không vẽ lại cả màn, không mất chỗ đang cuộn). */
function heroRefresh(...parts) {
  const h = HEROES[UI.hero], eq = S.equip[UI.hero] || {}, worn = wornBy(UI.hero);
  if (parts.includes('doll')) {
    const el = document.getElementById('hdoll'); if (!el) return;
    const slotBtn = slot => {
      const it = eq[slot] && getItem(eq[slot]);
      return `<div class="eslot ${slot} ${UI.slot === slot ? 'sel' : ''}" data-act="slot" data-slot="${slot}">
        ${it ? itemIcon(it) : `<div class="icon empty"><img src="${itemArt(slot + '_0_0')}" alt=""></div>`}${it ? `<button class="x" data-act="off" data-k="${slot}" title="Tháo nhanh">✕</button>` : ''}<small>${it ? itemTitle(it) : SLOTS[slot].name + ' (trống)'}</small></div>`;
    };
    el.innerHTML = `${Object.keys(SLOTS).map(slotBtn).join('')}
      <img class="body" src="${heroFull(UI.hero, worn)}" alt="${h.name}">
      <p class="cp">${h.name} · Lực chiến <b>${fmt(power(UI.hero))}</b></p>
      ${ascendHTML(UI.hero)}`;
  }
  if (parts.includes('inv')) {
    const el = document.getElementById('hinv'); if (!el) return;
    const og = el.querySelector('.grid'), top = og ? og.scrollTop : 0;
    document.querySelectorAll('#hdet').forEach(e => e.remove());
    const { all, list, pf } = heroList(), pickIt = heroPick(list), perks = perksIn(all);
    const cell = i => `<div class="cell ${pickIt && i.uid === pickIt.uid ? 'sel' : ''} ${S.level < itemReq(i) ? 'low' : ''}" data-act="item" data-u="${i.uid}">${itemIcon(i)}${ownerTag(i.uid)}</div>`;
    el.innerHTML = `<b>Kho ${SLOTS[UI.slot].name.toLowerCase()}</b> <small>(${list.length}/${all.length} món)</small>
      ${perks.length ? `<div class="pchips"><button class="${pf === 'all' ? 'on' : ''}" data-act="hperk" data-p="all">Tất cả</button>${perks.map(k => `<button class="${pf === k ? 'on' : ''}" data-act="hperk" data-p="${k}" title="${PERKS[k][1]('x')}">❖ ${PERKS[k][0]} <small>${all.filter(i => ITEMS[i.id].perk === k).length}</small></button>`).join('')}</div>` : ''}
      <div class="grid">${groupedCells(list, cell, pf === 'all' ? 'set' : 'none').join('') || '<p>Chưa có món nào.</p>'}</div>
      <div class="detail" id="hdet"></div>`;
    el.querySelector('.grid').scrollTop = top;
    heroDetail(pickIt, false);
  }
  if (parts.includes('stats')) {
    const el = document.getElementById('hstats'); if (!el) return;
    const st = heroStats(UI.hero), sets = Object.entries(setCounts(worn)).filter(([, n]) => n >= 2);
    el.innerHTML = `<div class="stats">${['hp', 'atk', 'armor', 'pen', 'crit', 'critDmg', 'regen', 'enRegen', 'lifesteal', 'dodge', 'reduce', 'skill', 'goldPct', 'expPct'].map(k => `<div><span>${STAT_NAMES[k]}</span><b>${statValue(k, st[k])}</b></div>`).join('')}</div>
      ${Object.entries(st.perks).map(([id, v]) => `<p class="perk">❖ ${perkText(id, +v.toFixed(1))}</p>`).join('')}
      ${sets.map(([k, n]) => `<div class="setbonus"><b>✦ ${SETS[k].name} ${n}/4</b><br>${setBonusText(SETS[k]).map((line, i) => `<span class="${n >= (i ? 4 : 2) ? '' : 'off'}">${line}</span>`).join('<br>')}</div>`).join('')}
      <ol class="sk">${SKILLS[h.kit].map((s, i) => `<li>${ico(h.kit + (i + 1), 'skill-ico')}<b>${s.name}</b> (☯${SKILL_COST[i]}) — ${skillDesc(s)}${skillStatsHTML(s, i + 1, st, S.level)}</li>`).join('')}</ol>`;
  }
  if (parts.includes('tabs')) { const el = document.getElementById('htabs'); if (el) el.innerHTML = heroTabs(); }
}
/** Khung chi tiết món đang chọn: mặc/tháo, nâng cấp, khóa, phân giải ngay tại đây. Trên điện thoại hiện thành tấm nổi ở đáy màn. */
function heroDetail(it, open = true) {
  const el = document.getElementById('hdet'); if (!el) return;
  if (!it) { el.innerHTML = ''; el.classList.remove('open'); return; }
  UI.pick = it.uid;
  const eq = S.equip[UI.hero] || {}, current = eq[UI.slot] && getItem(eq[UI.slot]), own = ownerOf(it.uid), lock = S.lock || (S.lock = {});
  el.innerHTML = `<button class="dx" data-act="dclose">✕</button>${itemDetail(it, current)}
    ${own && own !== UI.hero ? `<p><small>Đang ở ${HEROES[own].name}${S.team.includes(own) ? ` (tướng ${S.team.indexOf(own) + 1})` : ''}</small></p>` : ''}
    <div class="row"><button class="gold" data-act="equip">${eq[UI.slot] === it.uid ? 'Tháo ra' : 'Mặc vào'}</button>${upButton(it)}</div>
    <div class="row"><button data-act="hlock">${lock[it.uid] ? '🔓 Mở khóa' : '🔒 Khóa'}</button>${own || lock[it.uid] ? '' : `<button data-act="hsalv">⚗ Phân giải · ${stoneText(salvageOf(it))}</button><button data-act="hsell">Bán · 🪙${fmt(sellPrice(it))}</button>`}</div>`;
  el.classList.toggle('open', open);
  // đưa khung chi tiết ra ngoài panel (panel có hiệu ứng nên khung không nổi cố định được)
  if (el.parentNode !== app()) app().appendChild(el);
}
function heroActions() {
  const manual = () => { if (S.autoEquip !== false) { S.autoEquip = false; toast('Đã tắt "Tự mặc đồ mới" để giữ lựa chọn của bạn'); } };
  const pickIt = () => getItem(UI.pick);
  const remove = (it, gain) => { S.inv = S.inv.filter(x => x !== it); gain(); save(); UI.pick = null; heroRefresh('inv'); };
  return {
    ...NAV,
    ...equipActions(() => heroRefresh('doll', 'inv', 'stats', 'tabs')),
    codex: codexScreen,
    formation: () => formationScreen(heroScreen),
    sel: d => { UI.hero = d.id; UI.pick = null; heroScreen(); },
    // bấm ô trên hình tướng: món đang mặc hiện chi tiết ngay; ô trống thì cuộn xuống kho để chọn đồ
    slot: d => {
      UI.slot = d.slot; UI.pick = null;
      document.querySelectorAll('#hdoll .eslot').forEach(e => e.classList.toggle('sel', e.dataset.slot === d.slot));
      heroRefresh('inv');
      const it = getItem((S.equip[UI.hero] || {})[d.slot]);
      if (it) heroDetail(it, true);
      else document.getElementById('hinv').scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
    hperk: d => { UI.hperk = d.p; heroRefresh('inv'); },
    item: (d, el) => {
      document.querySelectorAll('#hinv .cell.sel').forEach(c => c.classList.remove('sel'));
      el.classList.add('sel');
      heroDetail(getItem(+d.u));
    },
    dclose: () => document.getElementById('hdet').classList.remove('open'),
    off: d => { unequip(UI.hero, d.k); manual(); save(); heroRefresh('doll', 'inv', 'stats', 'tabs'); },
    strip: () => { const n = unequip(UI.hero); if (S.autoEquip !== false) S.autoEquip = false; save(); heroRefresh('doll', 'inv', 'stats', 'tabs'); toast(`Đã tháo ${n} món`); },
    equip: () => {
      const it = pickIt(), eq = S.equip[UI.hero] || {};
      if (!it) return;
      if (eq[UI.slot] === it.uid) delete S.equip[UI.hero][UI.slot];
      else {
        if (!equipItem(UI.hero, it.uid)) return toast(`Cần đạt Lv ${itemReq(it)}`);
        if (ITEMS[it.id].tier >= 6) SFX.rare(3); else SFX.notes([660, 990], 70, 0.18);
      }
      manual(); save();
      heroRefresh('doll', 'stats', 'tabs');
      // chỉ cập nhật huy hiệu số trong lưới và khung chi tiết
      document.querySelectorAll('#hinv .cell').forEach(c => { const u = +c.dataset.u; c.querySelector('em.own')?.remove(); c.insertAdjacentHTML('beforeend', ownerTag(u)); });
      heroDetail(it, document.getElementById('hdet').classList.contains('open'));
      const r = document.querySelector('.doll .body').getBoundingClientRect();
      FX.ring(r.left + r.width / 2, r.top + r.height / 2, TIERS[ITEMS[it.id].tier].color, 150, 0.7);
      FX.burst(r.left + r.width / 2, r.top + r.height / 2, TIERS[ITEMS[it.id].tier].color, 40, 260, 4);
    },
    up: () => {
      const it = pickIt(); if (!it) return;
      const open = document.getElementById('hdet').classList.contains('open');
      if (!upgradeItem(it, () => document.querySelector('#hdet .icon'))) return;
      const cellEl = document.querySelector(`#hinv .cell[data-u="${it.uid}"]`);
      if (cellEl) cellEl.innerHTML = itemIcon(it) + ownerTag(it.uid);
      heroDetail(it, open);
      if (ownerOf(it.uid) === UI.hero) heroRefresh('doll', 'stats');
    },
    hlock: () => { const it = pickIt(), lock = S.lock || (S.lock = {}); if (lock[it.uid]) delete lock[it.uid]; else lock[it.uid] = 1; save(); heroDetail(it, document.getElementById('hdet').classList.contains('open')); },
    hsalv: () => { const it = pickIt(), st = salvageOf(it); const go = () => remove(it, () => { st.forEach((n, i) => { S.stones[i] += n; }); toast(`Phân giải ${ITEMS[it.id].name}: ${stoneText(st)}`); });
      if (it.q >= 3 || ITEMS[it.id].set !== null || it.plus >= 3 || ITEMS[it.id].tier >= 6) modal(`<h3>Phân giải ${ITEMS[it.id].name}?</h3><p>Nhận ${stoneText(st)}. Không lấy lại được.</p><div class="row"><button data-m="no">Giữ lại</button><button class="gold" data-m="yes">Phân giải</button></div>`, { yes: go }); else go(); },
    hsell: () => { const it = pickIt(), g = sellPrice(it); const go = () => remove(it, () => { S.gold += g; toast(`Đã bán ${ITEMS[it.id].name} · +🪙${fmt(g)}`); });
      if (it.q >= 2 || ITEMS[it.id].set !== null || it.plus) modal(`<h3>Bán ${ITEMS[it.id].name}?</h3><p>Không lấy lại được.</p><div class="row"><button data-m="no">Giữ lại</button><button class="gold" data-m="yes">Bán</button></div>`, { yes: go }); else go(); },
    ascend: d => { if (ascendHero(d.id)) heroRefresh('doll', 'stats'); },
  };
}

/* ----- Sổ trang bị: xem toàn bộ đồ trong game ----- */
function codexScreen() {
  const C_ = UI.codex || (UI.codex = { tier: 2, kind: 'all', pick: null });
  const kinds = [['all', 'Tất cả'], ...Object.entries(WEAPONS).map(([k, w]) => [k, w.name]), ['armor', 'Giáp'], ['pants', 'Quần'], ['ring', 'Nhẫn'], ['set', 'Đồ bộ']];
  const all = Object.values(ITEMS);
  const list = all.filter(d => (C_.kind === 'set' ? d.set !== null : d.tier === C_.tier && (C_.kind === 'all' || d.wtype === C_.kind || d.slot === C_.kind)));
  const d = list.find(x => x.id === C_.pick) || list[0];
  const lv = d && Math.max(1, tierLv(d));
  const seen = S.seen || {};
  screen(`${topbar(`📖 Sổ trang bị <small>· đã gặp ${Object.keys(seen).filter(id => ITEMS[id]).length}/${all.length}</small>`)}
    <div class="tabs">${TIERS.map((t, i) => `<button class="${C_.kind !== 'set' && C_.tier === i ? 'on' : ''}" style="color:${t.color}" data-act="tier" data-t="${i}">${t.name} Lv${t.lv}</button>`).join('')}</div>
    <div class="tabs">${kinds.map(([k, n]) => `<button class="${C_.kind === k ? 'on' : ''}" data-act="kind" data-k="${k}">${n}</button>`).join('')}</div>
    <div class="bag">
      <div class="panel grid">${list.map(x => `<div class="cell ${d && x.id === d.id ? 'sel' : ''} ${seen[x.id] ? '' : 'unseen'}" data-act="item" data-id="${x.id}">${itemIcon(x.id)}<small>${x.name}</small></div>`).join('') || '<p>Phẩm này không có loại đó.</p>'}</div>
      <div class="panel detail">${d ? `${S.admin ? `<div class="tabs">${S.team.map(h => `<button class="gold" data-act="take" data-h="${h}">Lấy món này cho ${HEROES[h].name}</button>`).join('')}</div>` : ''}${itemDetail({ id: d.id, lv, q: 0, plus: 0, aff: {}, uid: -1 })}
        <p><small>${d.dropOnly ? `Chỉ rơi từ quái Lv ${lv}+ hoặc thưởng nhiệm vụ${d.genesis ? ' (từ Lv250, SIÊU HIẾM — phẩm cao nhất game, boss Thần Giới dễ rơi hơn)' : d.eternal ? ' (từ Lv270, cực hiếm, boss dễ rơi hơn)' : d.supreme ? ' (rất hiếm, boss dễ rơi hơn)' : ''}.` : 'Bán ở cửa hàng.'}<br>Chỉ số trên là bản Thường +0 ở Lv ${lv}; đồ rơi có thể kèm sao, chỉ số phụ và sẵn tối đa +5.</small></p>` : ''}</div>
    </div>`, {
    ...NAV,
    tier: x => { C_.tier = +x.t; if (C_.kind === 'set') C_.kind = 'all'; codexScreen(); },
    kind: x => { C_.kind = x.k; codexScreen(); },
    item: x => { C_.pick = x.id; codexScreen(); },
    take: x => { adminGive(d.id, x.h); save(); codexScreen(); SFX.rare(2); toast(`${HEROES[x.h].name} đã mặc ${d.name} +${BALANCE.maxPlus}`); },
  });
}

/* ----- Kết thúc trận rồi tới nhận thưởng ----- */
/** Độ hiếm để làm hiệu ứng: 0 thường · 1 Sử Thi · 2 Truyền Thuyết hoặc đồ bộ · 3 Chí Tôn. */
const rarity = it => { const d = ITEMS[it.id]; return d.genesis ? 5 : d.eternal ? 4 : d.supreme ? 3 : d.set !== null || it.q >= 6 || d.tier >= 9 ? 2 : it.q >= 5 || it.plus >= 5 || d.tier >= 7 ? 1 : 0; };

function resultScreen(win, info, log, next) {
  const el = document.createElement('div');
  el.className = `result ${win ? 'win' : 'lose'}`;
  el.innerHTML = `<div class="rays"></div><h1>${win ? 'CHIẾN THẮNG' : 'THẤT BẠI'}</h1><h3>${info.title}</h3>
    <div class="summary">
      <span>Thời gian<b>${Math.floor(log.time / 60)}:${String(Math.floor(log.time % 60)).padStart(2, '0')}</b></span>
      <span>Sát thương gây ra<b>${fmt(log.dealt)}</b></span><span>Sát thương phải chịu<b>${fmt(log.taken)}</b></span>
      <span>Liên hoàn cao nhất<b>x${log.combo}</b></span><span>Chiêu đã tung<b>${log.casts}</b></span>
    </div>
    ${win ? '' : '<p>Không nhận được gì. Hãy săn quái luyện thêm cấp, kiếm đồ tốt và nâng cấp rồi quay lại.</p>'}
    <button class="gold big">${win ? 'Nhận thưởng ▸' : 'Về làng'}</button>`;
  document.body.appendChild(el);
  el.querySelector('button').onclick = () => { el.remove(); next(); };
}

function rewardScreen(r, buttons) {
  const el = document.createElement('div');
  el.className = 'result reward';
  el.innerHTML = `<h1>PHẦN THƯỞNG</h1>
    <div class="rewards"><span>${ico('gold')} +${fmt(r.gold)}</span><span>${ico('exp')} +${fmt(r.exp)} EXP</span>${r.stones.map((n, i) => (n ? `<span style="color:${STONES[i].color}">◆ ${STONES[i].name} +${n}</span>` : '')).join('')}</div>
    ${r.levelUps ? `<p class="lvup">✨ Thăng ${r.levelUps} cấp! Hiện tại Lv ${S.level}</p>` : ''}
    <div class="loot-row">${r.items.map((it, i) => `<div class="drop r${rarity(it)} ${it.q >= 5 ? 'st' + it.q : ''}" style="animation-delay:${0.25 + i * 0.35}s;--qc:${QUALITY[it.q].color}">
      <mark>${rarity(it) >= 3 ? ['', '', '', '✦ CHÍ TÔN ✦', '✦ VĨNH HẰNG ✦', '✺ SÁNG THẾ ✺'][rarity(it)] + (it.q >= 5 ? ` ${it.q}★` : '') : it.q >= 5 ? `${'★'.repeat(it.q - 4)} ${QUALITY[it.q].name.toUpperCase()} ${it.q}★` : rarity(it) ? ['', 'SỬ THI!', 'CỰC HIẾM!'][rarity(it)] : '&nbsp;'}</mark><div class="dicon">${it.q >= 5 ? '<b class="rays"></b>' : ''}${itemIcon(it)}</div><small>${itemTitle(it)}${it.plus ? ' +' + it.plus : ''}<br>${QUALITY[it.q].name} · Lv ${it.lv}</small></div>`).join('')}</div>
    ${r.equipped ? `<p class="note-s">🛡 Đã tự động mặc ${r.equipped} món tốt hơn</p>` : ''}
    ${r.notes.map(n => `<p class="note-s">${n}</p>`).join('')}
    <div class="row">${buttons.map(([label], i) => `<button class="${i === buttons.length - 1 ? 'gold' : ''}" data-b="${i}">${label}</button>`).join('')}</div>`;
  document.body.appendChild(el);
  el.onclick = e => {
    const b = e.target.closest('[data-b]'); if (!b) return;
    el.remove(); FX.clear();
    const fn = buttons[+b.dataset.b][1]; if (fn) fn();
  };
  SFX.win();
  r.items.forEach((it, i) => {
    const level = rarity(it);
    if (level >= 5) return setTimeout(() => el.isConnected && genesisDropFX(el.querySelectorAll('.drop .icon')[i], it), 600 + i * 350);
    if (it.q >= 5) return setTimeout(() => el.isConnected && starDropFX(el.querySelectorAll('.drop .icon')[i], it, level), 600 + i * 350);
    if (!level) return;
    setTimeout(() => {
      if (!el.isConnected) return;
      const box = el.querySelectorAll('.drop .icon')[i].getBoundingClientRect(), x = box.left + box.width / 2, y = box.top + box.height / 2;
      SFX.rare(Math.min(3, level));
      FX.flash(level >= 4 ? '#fffbe0' : level >= 3 ? '#ff7ae0' : level === 2 ? '#ffb03a' : '#c77dff', 0.5 + level * 0.3);
      for (let k = 0; k < level * 3; k++) {
        const color = level >= 3 ? RAINBOW[k % 7] : level === 2 ? '#ffd23a' : '#d9a0ff';
        setTimeout(() => { FX.ring(x, y, color, 90 + k * 20, 0.7); FX.burst(x, y, color, 26, 340, 5); }, k * 130);
      }
      if (level >= 3) FX.banner(`Nhận được ${ITEMS[it.id].name}!`, '#ff9ae8');
    }, 600 + i * 350);
  });
}
