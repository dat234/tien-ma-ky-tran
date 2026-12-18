'use strict';
/* ===== TÍNH NĂNG THÊM: điểm danh, nhiệm vụ ngày, thành tựu, đột phá tướng (Hồn Tinh), đan dược trong trận =====
   Tham khảo vòng chơi của các game ghép ngọc nhập vai (nhiệm vụ ngày, thăng sao tướng, bình thuốc trong trận). */

/* ----- Biểu tượng mới ----- */
Object.assign(GLYPHS, {
  daily: ['#2a7a4a', P('M46 58 h108 v92 q0 10 -10 10 H56 q-10 0 -10 -10Z', '#fbeec4', '#5a3a12', 5) + P('M46 58 h108 v24 H46Z', '#e0503a') + P('M72 44 v26 M128 44 v26', 'none', '#5a3a12', 10)
    + P('M70 112 l18 18 l40 -42', 'none', '#2a9a4a', 13)],
  trophy: ['#b07a10', P('M62 46 h76 v34 q0 40 -38 46 q-38 -6 -38 -46Z', '#ffd24a', '#7a4a08', 5) + P('M62 58 q-28 0 -24 22 q4 18 26 20 M138 58 q28 0 24 22 q-4 18 -26 20', 'none', '#ffd24a', 8)
    + P('M92 126 h16 v20 h18 v14 H74 v-14 h18Z', '#e0a030', '#7a4a08', 4) + P('M100 60 l6 13 l14 2 l-10 10 l2 14 l-12 -7 l-12 7 l2 -14 l-10 -10 l14 -2Z', '#fff6c8')],
  potion: ['#7a2a8a', P('M86 40 h28 v28 q34 14 34 48 q0 42 -48 46 q-48 -4 -48 -46 q0 -34 34 -48Z', '#e8d8ff', '#3a1a4a', 5) + P('M60 112 q40 -16 80 0 q0 36 -40 40 q-40 -4 -40 -40Z', '#ff4a8a')
    + C(84, 124, 6, '#ffffffaa') + P('M82 34 h36', 'none', '#8a5a20', 10)],
  soul: ['#2a4a9a', P('M100 34 l40 46 l-40 86 l-40 -86Z', '#7ad8ff', '#16326a', 5) + P('M100 34 l14 46 l-14 86 l-14 -86Z', '#d8f6ff') + P('M60 80 h80', 'none', '#16326a', 4)],
});

/* ----- Dữ liệu thêm trong bản lưu ----- */
function ensureExtras() {
  if (!S) return;
  S.ascend = S.ascend || {}; S.souls = S.souls || 0; S.stats = S.stats || {}; S.ach = S.ach || {};
  S.potions = Object.assign({ hp: 0, en: 0, atk: 0 }, S.potions || {});
}
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };

/* ----- Đan dược: dùng giữa trận (phím 4 5 6) ----- */
const POTIONS = {
  hp:  { name: 'Hồi Xuân Đan', icon: '🧪', desc: 'Hồi 35% máu cho tướng đang đánh', kills: 4, cd: 12 },
  en:  { name: 'Tụ Linh Đan', icon: '🔮', desc: '+50 năng lượng ngay', kills: 4, cd: 12 },
  atk: { name: 'Cuồng Chiến Đan', icon: '🔥', desc: '+35% công trong 12 giây', kills: 6, cd: 15 },
};
const potionPrice = k => Math.round(Math.max(60, killGold(S.level) * POTIONS[k].kills));

/** Gắn thanh đan dược vào trận đấu của người chơi. */
function potionBar(battle) {
  ensureExtras();
  const side = battle.root.querySelector('.side.left');
  if (!side || battle.info.noPotion) return;
  const bar = document.createElement('div');
  bar.className = 'potions'; bar.id = 'potions';
  side.appendChild(bar);
  battle.potCd = {};
  battle.renderPotions = () => {
    const now = performance.now();
    bar.innerHTML = Object.entries(POTIONS).map(([k, p], i) => {
      const cd = Math.max(0, ((battle.potCd[k] || 0) - now) / 1000), n = S.potions[k];
      return `<button data-pot="${k}" ${!n || cd > 0 ? 'disabled' : ''} title="${p.name}: ${p.desc} (phím ${i + 4})"><span>${p.icon}</span><b>${n}</b>${cd > 0 ? `<i>${Math.ceil(cd)}</i>` : `<small>${i + 4}</small>`}</button>`;
    }).join('');
  };
  bar.onclick = e => { const b = e.target.closest('[data-pot]'); if (b) usePotion(battle, b.dataset.pot); };
  battle.renderPotions();
  battle.potTimer = setInterval(() => { if (battle.over) clearInterval(battle.potTimer); else battle.renderPotions(); }, 500);
}
function usePotion(battle, k) {
  if (!battle || battle.over || battle.paused || !POTIONS[k]) return;
  ensureExtras();
  const now = performance.now(), u = battle.active(battle.P);
  if (!S.potions[k] || (battle.potCd[k] || 0) > now || !u || u.hp <= 0) return;
  S.potions[k]--; battle.potCd[k] = now + POTIONS[k].cd * 1000;
  const [x, y] = battle.pos(battle.P, u);
  if (k === 'hp') battle.heal(battle.P, u, u.max * 0.35);
  if (k === 'en') battle.gainEnergy(battle.P, u, 50);
  if (k === 'atk') { battle.addBuff(battle.P, 'potatk', 'atk', 0.35, 12); FX.text(x + 30, y - 20, '+35% công', '#ff8a5a', 18); }
  FX.ring(x, y, k === 'hp' ? '#6dff9b' : k === 'en' ? '#6fd6ff' : '#ff8a5a', 70, 0.5);
  SFX.notes([520, 780, 1040], 50, 0.15);
  track('potion'); save(); battle.renderPotions(); battle.updateUI && battle.updateUI();
}

/* ----- Đột phá tướng: tiêu Hồn Tinh + vàng, mỗi bậc +4% máu/công/giáp ----- */
const ASC_MAX = 10, ASC_STEP = 0.04;
const ascLevel = id => (S && S.ascend && S.ascend[id]) || 0;
const ascCost = id => { const a = ascLevel(id); return { gold: Math.round(heroGold(Math.max(10, S.level)) * 0.12 * (a + 1)), souls: Math.round(3 * Math.pow(a + 1, 1.5)) }; };
function ascendHero(id) {
  ensureExtras();
  const a = ascLevel(id);
  if (a >= ASC_MAX) return toast('Đã đột phá tối đa');
  const c = ascCost(id);
  if (S.souls < c.souls || S.gold < c.gold) return toast(`Cần 💠 ${c.souls} Hồn Tinh và 🪙 ${fmt(c.gold)}`);
  S.souls -= c.souls; S.gold -= c.gold; S.ascend[id] = a + 1;
  track('ascend'); save(); SFX.rare(2);
  toast(`✦ ${HEROES[id].name} đột phá bậc ${a + 1}! (+${Math.round((a + 1) * ASC_STEP * 100)}% máu/công/giáp)`);
  return true;
}
/** Khối đột phá dùng ở màn tướng và màn đội hình. */
function ascendHTML(id) {
  ensureExtras();
  const a = ascLevel(id), c = ascCost(id);
  return `<div class="ascend"><span class="astars">${'✦'.repeat(a)}<i>${'✧'.repeat(ASC_MAX - a)}</i></span>
    <small>Đột phá ${a}/${ASC_MAX} · +${Math.round(a * ASC_STEP * 100)}% máu/công/giáp · có 💠 ${fmt(S.souls)}</small>
    ${a < ASC_MAX ? `<button class="${S.souls >= c.souls && S.gold >= c.gold ? 'gold' : ''}" data-act="ascend" data-id="${id}">✦ Đột phá: 💠${c.souls} + 🪙${fmt(c.gold)}</button>` : '<b>Đã tối đa</b>'}</div>`;
}

/* ----- Điểm danh 7 ngày ----- */
const LOGIN_DAYS = [
  { text: '🪙 Vàng (x20 trận)', give: r => { r.gold += killGold(S.level) * 20; } },
  { text: '🧪 2 Hồi Xuân Đan + 🔮 2 Tụ Linh Đan', give: r => { r.potions.hp += 2; r.potions.en += 2; } },
  { text: '◆ Đá nâng cấp', give: r => { r.stones[rollStone(S.level, 'leader')] += 3 + Math.floor(S.level / 50); } },
  { text: '💠 4 Hồn Tinh', give: r => { r.souls += 4; } },
  { text: '🪙 Vàng (x40 trận)', give: r => { r.gold += killGold(S.level) * 40; } },
  { text: '🔥 3 Cuồng Chiến Đan + 🧪 2', give: r => { r.potions.atk += 3; r.potions.hp += 2; } },
  { text: '🎁 Rương lớn: 💠 10 + trang bị quý', give: r => { r.souls += 10; r.items.push(rollItem(Math.max(1, S.level), 'questBoss')); } },
];

/* ----- Nhiệm vụ ngày ----- */
const DAILY_POOL = [
  { id: 'win', text: 'Thắng {n} trận', goal: 8 },
  { id: 'kill_elite', text: 'Hạ {n} quái tinh anh trở lên', goal: 3, also: ['kill_leader', 'kill_boss'] },
  { id: 'cast', text: 'Dùng chiêu {n} lần', goal: 15 },
  { id: 'rainbow', text: 'Tạo {n} ô đa sắc', goal: 4 },
  { id: 'upgrade', text: 'Nâng cấp trang bị {n} lần', goal: 3 },
  { id: 'kill_leader', text: 'Hạ {n} thống lĩnh hoặc boss', goal: 1, also: ['kill_boss'] },
  { id: 'potion', text: 'Dùng {n} viên đan dược', goal: 3 },
  { id: 'combo', text: 'Đạt liên hoàn x4 {n} lần', goal: 3 },
];
function dailyState() {
  ensureExtras();
  const d = today();
  if (!S.daily || S.daily.day !== d) {
    const prev = S.daily, yest = new Date(Date.now() - 864e5), y = `${yest.getFullYear()}-${yest.getMonth() + 1}-${yest.getDate()}`;
    // chọn 4 nhiệm vụ theo ngày (cùng ngày luôn ra giống nhau)
    let seed = [...d].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0;
    const pool = DAILY_POOL.slice(), tasks = [];
    while (tasks.length < 4) { seed = (seed * 1103515245 + 12345) >>> 0; tasks.push(pool.splice(seed % pool.length, 1)[0].id); }
    S.daily = { day: d, streak: prev && prev.day === y ? (prev.streak % 7) : 0, login: false, tasks: tasks.map(id => ({ id, n: 0, claimed: false })), chest: false };
  }
  return S.daily;
}
const taskDef = id => DAILY_POOL.find(t => t.id === id);
const taskReward = () => ({ gold: killGold(S.level) * 12 });

/* ----- Thành tựu ----- */
const ACH = [
  ['win', 'Bách chiến', [10, 100, 500, 2000, 8000]],
  ['kill_boss', 'Đồ long', [1, 10, 50, 200]],
  ['kill_leader', 'Phá trận', [5, 30, 150, 600]],
  ['rainbow', 'Thất sắc', [10, 100, 500, 2000]],
  ['cast', 'Pháp sư', [50, 500, 3000, 10000]],
  ['upgrade', 'Thợ rèn', [10, 50, 200, 800]],
  ['potion', 'Đan sư', [10, 100, 500]],
  ['ascend', 'Đột phá', [1, 10, 40, 100]],
  ['level', 'Tu vi', [20, 60, 100, 150, 200]],
  ['heroes', 'Chiêu hiền', [3, 8, 15, 26]],
];
const achValue = id => id === 'level' ? S.level : id === 'heroes' ? S.heroes.length : (S.stats[id] || 0);
const achReward = (i) => ({ souls: 2 + i * 3, gold: killGold(S.level) * (10 + i * 15) });
/** Các mốc đã đạt mà chưa nhận. */
function achReady() {
  ensureExtras();
  const out = [];
  for (const [id, name, steps] of ACH) steps.forEach((goal, i) => { if (achValue(id) >= goal && !S.ach[`${id}${i}`]) out.push({ id, name, i, goal }); });
  return out;
}

/** Ghi nhận sự kiện cho nhiệm vụ ngày và thành tựu. */
function track(ev, n = 1) {
  if (!S || S.admin && ev !== 'test' && false) return;
  ensureExtras();
  S.stats[ev] = (S.stats[ev] || 0) + n;
  const d = dailyState();
  for (const t of d.tasks) { const def = taskDef(t.id); if (t.id === ev || (def.also || []).includes(ev)) t.n = Math.min(def.goal, t.n + n); }
}

/* ----- Nhận thưởng gói gọn ----- */
function giveBundle(fill, title) {
  const r = { gold: 0, exp: 0, stones: [0, 0, 0, 0], items: [], notes: [], souls: 0, potions: { hp: 0, en: 0, atk: 0 } };
  fill(r);
  const parts = [];
  if (r.gold) parts.push(`🪙 ${fmt(r.gold)}`);
  if (r.souls) parts.push(`💠 ${r.souls} Hồn Tinh`);
  for (const [k, n] of Object.entries(r.potions)) if (n) parts.push(`${POTIONS[k].icon} ${n} ${POTIONS[k].name}`);
  r.stones.forEach((n, i) => { if (n) parts.push(`◆ ${n} ${STONES[i].name}`); });
  r.items.forEach(it => parts.push(`🎁 ${ITEMS[it.id].name}`));
  payOut(r);
  toast(`${title}: ${parts.join(' · ')}`);
}

/* ----- Màn Hằng ngày & Thành tựu ----- */
function dailyScreen(tab) {
  ensureExtras();
  UI.dtab = tab || UI.dtab || 'daily';
  const d = dailyState(), ready = achReady();
  const tabs = `<div class="tabs"><button class="${UI.dtab === 'daily' ? 'on' : ''}" data-act="tab" data-t="daily">📅 Hằng ngày ${dailyDot() ? '🔴' : ''}</button>
    <button class="${UI.dtab === 'ach' ? 'on' : ''}" data-act="tab" data-t="ach">🏆 Thành tựu ${ready.length ? `(${ready.length})` : ''}</button></div>`;
  let body;
  if (UI.dtab === 'daily') {
    const allDone = d.tasks.every(t => t.claimed);
    body = `<div class="panel dcal"><h3>Điểm danh 7 ngày</h3><p class="dim">Đăng nhập liên tục mỗi ngày để nhận quà lớn hơn. Bỏ một ngày sẽ quay về ngày 1.</p>
      <div class="days">${LOGIN_DAYS.map((x, i) => {
        const state = i < d.streak ? 'got' : i === d.streak && !d.login ? 'now' : '';
        return `<div class="day ${state}"><b>Ngày ${i + 1}</b><small>${x.text}</small>${state === 'got' ? '<i>✔</i>' : ''}</div>`;
      }).join('')}</div>
      ${d.login ? '<p>Hôm nay đã điểm danh. Hẹn mai nhé!</p>' : '<button class="gold big" data-act="login">🎁 Điểm danh nhận quà</button>'}</div>
      <div class="panel dtasks"><h3>Nhiệm vụ hôm nay</h3>
      ${d.tasks.map((t, i) => { const def = taskDef(t.id), done = t.n >= def.goal;
        return `<div class="dtask ${t.claimed ? 'claimed' : done ? 'done' : ''}"><div><b>${def.text.replace('{n}', def.goal)}</b><div class="pbar"><i style="width:${(t.n / def.goal) * 100}%"></i></div><small>${t.n}/${def.goal} · thưởng 🪙 ${fmt(taskReward().gold)} + 💠 1</small></div>
          ${t.claimed ? '<span>✔ Đã nhận</span>' : `<button class="${done ? 'gold' : ''}" ${done ? '' : 'disabled'} data-act="claim" data-i="${i}">Nhận</button>`}</div>`; }).join('')}
      <div class="dtask chest ${allDone ? 'done' : ''}"><div><b>🎁 Rương hoàn thành cả 4 nhiệm vụ</b><small>💠 5 Hồn Tinh + 2 viên mỗi loại đan</small></div>
        ${d.chest ? '<span>✔ Đã nhận</span>' : `<button class="${allDone ? 'gold' : ''}" ${allDone ? '' : 'disabled'} data-act="chest">Mở rương</button>`}</div></div>`;
  } else {
    body = `<div class="achs">${ACH.map(([id, name, steps]) => {
      const v = achValue(id), next = steps.findIndex((g, i) => !S.ach[`${id}${i}`]);
      const i = next < 0 ? steps.length - 1 : next, goal = steps[i], can = next >= 0 && v >= goal;
      const label = { win: 'Thắng trận', kill_boss: 'Hạ boss', kill_leader: 'Hạ thống lĩnh', rainbow: 'Tạo ô đa sắc', cast: 'Dùng chiêu', upgrade: 'Nâng cấp đồ', potion: 'Dùng đan', ascend: 'Đột phá tướng', level: 'Đạt cấp', heroes: 'Sở hữu tướng' }[id];
      return `<div class="panel ach ${next < 0 ? 'max' : can ? 'ready' : ''}">${ico('trophy', 'lg')}<div><b>${name} ${'★'.repeat(next < 0 ? steps.length : i)}</b>
        <small>${label}: ${fmt(Math.min(v, goal))}/${fmt(goal)}</small><div class="pbar"><i style="width:${Math.min(100, (v / goal) * 100)}%"></i></div></div>
        ${next < 0 ? '<span>Hoàn tất</span>' : `<button class="${can ? 'gold' : ''}" ${can ? '' : 'disabled'} data-act="ach" data-k="${id}${i}" data-i="${i}">💠${achReward(i).souls}</button>`}</div>`;
    }).join('')}</div>`;
  }
  screen(`${topbar('📅 Hằng ngày & Thành tựu')}${tabs}<div class="dailywrap">${body}</div>
    <p class="note-c">💠 Hồn Tinh dùng để <b>Đột phá tướng</b> (màn Tướng hoặc Đội hình). Rơi từ quái tinh anh, thống lĩnh, boss.</p>`, {
    ...NAV,
    tab: x => dailyScreen(x.t),
    login: () => {
      const day = d.streak; d.login = true; d.streak = day + 1;
      giveBundle(r => LOGIN_DAYS[day].give(r), `Điểm danh ngày ${day + 1}`);
      if (d.streak >= 7) d.streak = 7;
      save(); dailyScreen();
    },
    claim: x => { const t = d.tasks[+x.i]; if (t.claimed || t.n < taskDef(t.id).goal) return; t.claimed = true; giveBundle(r => { r.gold += taskReward().gold; r.souls += 1; }, 'Nhiệm vụ ngày'); dailyScreen(); },
    chest: () => { if (d.chest) return; d.chest = true; giveBundle(r => { r.souls += 5; r.potions.hp += 2; r.potions.en += 2; r.potions.atk += 2; }, 'Rương ngày'); dailyScreen(); },
    ach: x => { if (S.ach[x.k]) return; S.ach[x.k] = true; const rw = achReward(+x.i); giveBundle(r => { r.souls += rw.souls; r.gold += rw.gold; }, '🏆 Thành tựu'); dailyScreen(); },
  });
}
/** Có quà chưa nhận trong mục Hằng ngày không (để hiện chấm đỏ). */
function dailyDot() {
  if (!S) return false;
  const d = dailyState();
  return !d.login || d.tasks.some(t => !t.claimed && t.n >= taskDef(t.id).goal) || (!d.chest && d.tasks.every(t => t.claimed));
}
