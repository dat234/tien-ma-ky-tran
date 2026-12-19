'use strict';
/* ===== CHẾ ĐỘ CHƠI: Lôi đài (solo / đội, đặt cược), Vực Sâu, Chiêu mộ ===== */

const MODE_DOCK = () => `<div class="tabs"><button data-act="modes">◂ Chế độ chơi</button></div>`;

function modesScreen() {
  const ar = arenaData(), ab = S.abyss || {};
  const card = (act, icon, name, desc, extra) => `<div class="panel mode" data-act="${act}">${ico(icon, 'xl')}<h3>${name}</h3><p>${desc}</p><small>${extra}</small><button class="gold">Vào ▸</button></div>`;
  screen(`${topbar('⚔ Chế độ chơi')}
    <div class="modes">
      ${card('solo', 'fight', 'Lôi Đài Đơn Đấu', 'Một chọi một với cao thủ khác. Đặt cược vàng, thắng ăn tiền.', `${arenaTitle()} · ${ar.points} điểm · ${ar.wins} thắng / ${ar.losses} thua`)}
      ${card('team', 'hunt', 'Lôi Đài Đội Đấu', 'Đội của bạn đấu đội đối thủ, đổi tướng tùy ý. Thưởng Linh Phù gấp đôi.', `Đội hiện tại: ${S.team.map(id => HEROES[id].name).join(', ')}`)}
      ${card('abyss', 'boss', 'Vực Sâu', 'Xuống càng sâu càng nguy hiểm. Máu không hồi giữa các tầng, mỗi tầng chọn một phúc lành.', `Sâu nhất: tầng ${ab.best || 0}${ab.run ? ` · đang ở tầng ${ab.run.floor}` : ''}`)}
      ${card('realm', 'stone', 'Bí Cảnh', 'Mỗi ngày mở cửa khác nhau: Kim Khố (vàng), Linh Thạch Động (đá), Hồn Điện (Hồn Tinh, đan dược). 3 lượt/ngày.', `Hôm nay còn ${realmData().left}/3 lượt`)}
      ${card('recruit', 'hero', 'Quán Tướng', 'Mua tướng mới và xem tướng nào nhận được từ nhiệm vụ.', `${S.heroes.length}/${Object.keys(HEROES).length} nhân vật`)}
    </div>`, { ...NAV, solo: () => arenaScreen(false), team: () => arenaScreen(true), abyss: abyssScreen, recruit: recruitScreen, realm: realmScreen });
}

/* ----- Lôi đài ----- */
const arenaData = () => S.arena || (S.arena = { points: 0, wins: 0, losses: 0 });
const arenaTitle = () => ['Tân Binh', 'Đồng', 'Bạc', 'Vàng', 'Bạch Kim', 'Kim Cương', 'Chiến Thần'][Math.min(6, Math.floor(arenaData().points / 100))];
const RIVAL_NAMES = ['Độc Cô Bại', 'Hắc Phượng', 'Lục Tiểu Phụng', 'Merlin Đệ Tứ', 'Tiêu Dao Tử', 'Bạch Y Khách', 'Ragnar', 'Mộ Dung Tuyết', 'Cuồng Đao', 'Isolde', 'Tửu Kiếm Tiên', 'Viên Nguyệt'];
const DIFFS = {
  easy:   { name: 'Vừa sức', plus: () => 0, q: 1, power: 0.9, pay: 1.5, token: 3 },
  even:   { name: 'Ngang tài', plus: lv => refPlus(lv), q: 1.15, power: 1, pay: 2, token: 6 },
  master: { name: 'Cao thủ', plus: lv => Math.min(BALANCE.maxPlus, refPlus(lv) + 2), q: 1.35, power: 1.1, pay: 3, token: 14 },
};
function rivalUnit(heroId, diff) {
  const h = HEROES[heroId], d = DIFFS[diff], lv = S.level, ref = refStats(lv, d.plus(lv), d.q), ease = Math.min(1, 0.75 + lv * 0.02);
  return {
    id: heroId, kit: h.kit, el: h.el, icon: h.icon, name: `${pick(RIVAL_NAMES)} (${h.name})`, rank: 'rival', level: lv,
    stats: {
      hp: ref.hp * h.mod.hp * d.power * ease, atk: ref.atk * h.mod.atk * d.power * ease, armor: ref.armor * h.mod.armor, pen: ref.pen,
      crit: Math.min(60, ref.crit + h.mod.crit), critDmg: ref.critDmg, regen: ref.regen * 0.5, enRegen: ref.enRegen, lifesteal: 0, dodge: 0, skill: 0, reduce: 0,
    },
  };
}
const stakes = () => [0, 10, 40, 150].map(k => Math.round(killGold(S.level) * k));
function arenaScreen(isTeam) {
  const A = UI.arena && UI.arena.team === isTeam ? UI.arena : (UI.arena = { team: isTeam, diff: 'even', stake: 1, hero: S.team[0], foes: null });
  if (!S.heroes.includes(A.hero)) A.hero = S.team[0];
  const size = isTeam ? Math.max(1, S.team.length) : 1;
  if (!A.foes || A.foes.length !== size) {
    const pool = Object.keys(HEROES);
    A.foes = Array.from({ length: size }, () => pool.splice(rnd(pool.length), 1)[0]);
  }
  const rivals = A.foes.map(id => rivalUnit(id, A.diff)), d = DIFFS[A.diff], bet = stakes()[A.stake];
  const face = (id, label, sub) => `<div class="mini el-${HEROES[id].el}"><div class="portrait big"><img src="${heroArt(id)}" alt=""></div><b>${label}</b><small>${sub} ${ELEMENTS[HEROES[id].el].icon}</small></div>`;
  screen(`${topbar(isTeam ? '⚔ Lôi Đài Đội Đấu' : '⚔ Lôi Đài Đơn Đấu')}${MODE_DOCK()}
    <div class="arena panel">
      <div class="versus"><div class="foes">${(isTeam ? S.team : [A.hero]).map(id => face(id, HEROES[id].name, `Lv ${S.level}`)).join('')}</div><h1>VS</h1>
        <div class="foes">${rivals.map(r => face(r.id, r.name.split(' (')[0], HEROES[r.id].name)).join('')}</div></div>
      ${isTeam ? '<div class="tabs"><button data-act="formation">🚩 Đổi đội hình</button></div>' : `<h4>Chọn người ra đài</h4><div class="tabs">${S.heroes.map(id => `<button class="${A.hero === id ? 'on' : ''}" data-act="hero" data-id="${id}">${HEROES[id].name}</button>`).join('')}</div>`}
      <h4>Đối thủ</h4><div class="tabs">${Object.entries(DIFFS).map(([k, v]) => `<button class="${A.diff === k ? 'on' : ''}" data-act="diff" data-k="${k}">${v.name} (ăn x${v.pay})</button>`).join('')}<button data-act="reroll">🎲 Đổi đối thủ</button></div>
      <h4>Đặt cược</h4><div class="tabs">${stakes().map((v, i) => `<button class="${A.stake === i ? 'on' : ''}" data-act="stake" data-i="${i}">${v ? `🪙 ${fmt(v)}` : 'Không cược'}</button>`).join('')}</div>
      <p>Thắng: ${bet ? `nhận 🪙 ${fmt(bet * d.pay)} · ` : ''}🔖 ${d.token * (isTeam ? 2 : 1)} Linh Phù. Thua hoặc rút lui: ${bet ? `mất 🪙 ${fmt(bet)}` : 'không mất vàng'}.</p>
      <button class="gold big" data-act="go">Lên đài ⚔</button>
    </div>`, {
    ...NAV, modes: modesScreen, formation: () => formationScreen(() => arenaScreen(isTeam)),
    hero: x => { A.hero = x.id; arenaScreen(isTeam); },
    diff: x => { A.diff = x.k; arenaScreen(isTeam); },
    stake: x => { A.stake = +x.i; arenaScreen(isTeam); },
    reroll: () => { A.foes = null; arenaScreen(isTeam); },
    go: () => {
      if (S.gold < bet) return toast('Không đủ vàng để cược');
      S.gold -= bet; save();
      const info = { title: isTeam ? 'Lôi đài đội đấu' : 'Lôi đài đơn đấu', areaId: S.map, lv: S.level, quest: null, team: isTeam ? S.team.slice() : [A.hero], enemies: rivals };
      info.onResult = (win, fled, battle) => {
        const ar = arenaData(), back = () => arenaScreen(isTeam);
        A.foes = null;
        if (!win) {
          ar.losses++; ar.points = Math.max(0, ar.points - 12); save();
          return fled ? back() : resultScreen(false, info, battle.log, back);
        }
        resultScreen(true, info, battle.log, () => {
          const res = emptyReward();
          ar.wins++; ar.points += d.token * 3;
          res.gold = bet * d.pay + killGold(S.level) * 3; res.exp = killExp(S.level) * 2;
          addTokens(res, d.token * (isTeam ? 2 : 1));
          payOut(res); back(); rewardScreen(res, [['Tiếp tục ▸']]);
        });
      };
      return startBattle(info);
    },
  });
}

/* ----- Vực Sâu ----- */
const BLESSINGS = [
  { name: 'Cuồng Chiến', desc: '+18% tấn công', add: { atk: 0.18 } },
  { name: 'Thiết Cốt', desc: '+22% máu tối đa', add: { hp: 0.22 } },
  { name: 'Kim Chung', desc: '+30% giáp', add: { armor: 0.3 } },
  { name: 'Ưng Nhãn', desc: '+12% chí mạng', add: { crit: 12 } },
  { name: 'Huyết Khế', desc: '+5% hút máu', add: { lifesteal: 5 } },
  { name: 'Tụ Linh', desc: 'Vào trận có sẵn thêm 30 năng lượng', add: { energy: 30 } },
  { name: 'Cam Lộ', desc: 'Hồi 50% máu cho cả đội, hồi sinh người đã gục', heal: 0.5 },
];
const abyssData = () => S.abyss || (S.abyss = { best: 0, run: null });
const abyssLevel = floor => Math.max(1, Math.min(MAX_LEVEL + 30, S.level - 14 + floor * 2));
function abyssFoes(floor) {
  const areaId = REALMS[realmOfLv(abyssLevel(floor))].areas[rnd(10)], a = AREAS[areaId], pool = [...a.mobs, ...EXTRA_MOBS[areaId]];
  if (floor % 5 === 0) return { areaId, foes: [[...a.boss, 'boss']] };
  if (floor % 3 === 0) return { areaId, foes: [[...a.mini, 'leader']] };
  const n = floor < 4 ? 1 : floor < 12 ? 2 : 3;
  return { areaId, foes: Array.from({ length: n }, (_, i) => [...pick(pool), i === 0 && floor > 2 ? 'elite' : 'normal']) };
}
function abyssClaim(run, keep) {
  const res = emptyReward();
  res.gold = run.gold * keep; res.exp = run.exp * keep;
  res.stones = run.stones.map(n => Math.floor(n * keep));
  if (keep === 1) res.items = run.items;
  const tokens = Math.floor(run.tokens * keep);
  if (tokens) addTokens(res, tokens);
  abyssData().run = null;
  payOut(res);
  abyssScreen();
  rewardScreen(res, [['Nhận ▸']]);
}
function abyssScreen() {
  const data = abyssData(), run = data.run;
  const bag = run ? `<p>Túi chiến lợi phẩm: 🪙 ${fmt(run.gold)} · 🔖 ${run.tokens} · ${stoneList(run.stones) || '◆ 0'} · ${run.items.length} món đồ</p>
    <div class="row">${run.items.map(it => itemIcon(it)).join('')}</div>
    <div class="foes">${run.team.map((id, i) => `<div class="mini el-${HEROES[id].el}"><div class="portrait big"><img src="${heroArt(id)}" alt=""></div><b>${HEROES[id].name}</b><small>${run.hp[i] ? `Máu ${Math.round(run.hp[i] * 100)}%` : 'Đã gục'}</small></div>`).join('')}</div>
    ${run.blessNames.length ? `<p><small>Phúc lành: ${run.blessNames.join(' · ')}</small></p>` : ''}` : '';
  screen(`${topbar('🕳 Vực Sâu')}${MODE_DOCK()}
    <div class="arena panel">
      <h2>${run ? `Tầng ${run.floor}` : 'Miệng vực'}</h2>
      <p>Sâu nhất đã tới: tầng ${data.best}. Mỗi 3 tầng có Thống Lĩnh, mỗi 5 tầng có Boss. Quái tầng ${run ? run.floor : 1}: Lv ${abyssLevel(run ? run.floor : 1)}.</p>
      ${bag}
      <p><small>Rời vực: mang về toàn bộ. Gục ngã: chỉ giữ một nửa vàng, đá, Linh Phù và mất hết đồ trong túi.</small></p>
      <div class="row">${run ? '<button data-act="leave">🪜 Rời vực, nhận thưởng</button><button class="gold" data-act="fight">Xuống sâu ⚔</button>' : '<button data-act="formation">🚩 Đổi đội hình</button><button class="gold big" data-act="start">Bắt đầu thám hiểm</button>'}</div>
    </div>`, {
    ...NAV, modes: modesScreen,
    start: () => { data.run = { floor: 1, team: S.team.slice(), hp: S.team.map(() => 1), bless: {}, blessNames: [], gold: 0, exp: 0, tokens: 0, stones: [0, 0, 0, 0], items: [] }; save(); abyssScreen(); },
    formation: () => formationScreen(abyssScreen),
    leave: () => abyssClaim(run, 1),
    fight: abyssFight,
  });
}
function abyssFight() {
  const data = abyssData(), run = data.run, floor = run.floor, lv = abyssLevel(floor), { areaId, foes } = abyssFoes(floor);
  // người đã gục không vào trận
  const live = run.team.map((id, i) => i).filter(i => run.hp[i] > 0);
  const info = { title: `Vực Sâu · Tầng ${floor}`, areaId, lv, quest: null, team: live.map(i => run.team[i]), hpRatio: live.map(i => run.hp[i]), blessing: run.bless, enemies: foes.map(f => makeEnemy(f, lv)) };
  info.onResult = (win, fled, battle) => {
    if (!win) {
      if (fled) return abyssScreen();   // rút khỏi trận: vẫn đứng ở tầng này
      return resultScreen(false, info, battle.log, () => abyssClaim(run, 0.5));
    }
    live.forEach((slot, k) => { const u = battle.P.units[k]; run.hp[slot] = Math.max(0, u.hp / u.max); });
    const k = info.enemies.reduce((n, e) => n + RANK_REWARD[e.rank], 0);
    run.gold += Math.round(killGold(lv) * k + battle.loot.gold);
    run.exp += Math.round((killExp(lv) * k * 0.7 + battle.loot.exp) * expScale(lv));
    run.tokens += floor % 5 === 0 ? 15 : floor % 3 === 0 ? 6 : 2;
    const top = info.enemies[info.enemies.length - 1].rank;
    run.stones[rollStone(lv, top)] += floor % 5 === 0 ? 3 : 1;
    if (floor % 5 === 0 || Math.random() < 0.2) run.items.push(rollItem(Math.min(MAX_LEVEL, lv), floor % 5 === 0 ? 'boss' : 'elite'));
    data.best = Math.max(data.best, floor);
    run.floor++;
    save();
    resultScreen(true, info, battle.log, () => { abyssScreen(); blessingModal(run); });
  };
  startBattle(info);
}
function blessingModal(run) {
  const pool = BLESSINGS.slice(), three = Array.from({ length: 3 }, () => pool.splice(rnd(pool.length), 1)[0]);
  const handlers = {};
  three.forEach((b, n) => {
    handlers[`b${n}`] = () => {
      if (b.heal) run.hp = run.hp.map(v => Math.min(1, v + b.heal));
      else {
        for (const [k, v] of Object.entries(b.add)) run.bless[k] = (run.bless[k] || 0) + v;
        run.blessNames.push(b.name);
      }
      save(); abyssScreen();
    };
  });
  const m = modal(`<h3>✨ Chọn một phúc lành</h3><div class="blessings">${three.map((b, n) => `<button data-m="b${n}"><b>${b.name}</b><small>${b.desc}</small></button>`).join('')}</div>`, handlers);
  m.classList.add('board');
}

/* ----- Quán tướng: tướng xuất hiện lần lượt, yếu trước mạnh sau ----- */
const questOf = id => { const [m, i] = id.slice(1).split('_').map(Number); return { area: AREAS[m], q: AREAS[m].quests[i] }; };
const heroRevealed = h => !!S.admin || S.heroes.includes(h.id) || (h.recruit ? S.level >= h.recruit.lv : isAreaOpen(questOf(h.questId).area.id));
const price = r => `🪙 ${fmt(r.gold)}${r.tokens ? ` + 🔖 ${r.tokens}` : ''}`;

function recruitScreen() {
  const list = HERO_PATH.map(([id]) => HEROES[id]);
  const next = list.find(h => !heroRevealed(h));   // cho xem trước người kế tiếp
  const card = h => {
    const own = S.heroes.includes(h.id), shown = heroRevealed(h) || h === next, r = h.recruit;
    const stars = `<span class="stars">${'★'.repeat(h.stars)}${'☆'.repeat(5 - h.stars)}</span>`;
    if (!shown) return `<div class="hcard unknown"><em>${h.order + 1}</em><div class="portrait xl"><img src="${heroArt(h.id)}" alt=""></div><h3>???</h3>${stars}<small>Chưa lộ diện</small></div>`;
    let action, how;
    if (r) {
      how = '🏪 Mua ở quán';
      action = own ? '<button disabled>✔ Đã có</button>' : S.level < r.lv && !S.admin ? `<button disabled>Lv ${r.lv} · ${price(r)}</button>` : `<button class="gold" data-act="hire" data-id="${h.id}">${price(r)}</button>`;
    } else {
      const { area, q } = questOf(h.questId);
      how = '📜 Thưởng nhiệm vụ';
      action = own ? '<button disabled>✔ Đã có</button>' : `<button disabled>“${q.name}” · ${area.name} (Lv ${q.lv})</button>`;
    }
    return `<div class="hcard el-${h.el} ${own ? 'own' : ''}"><em>${h.order + 1}</em>
        <div class="portrait xl"><img src="${heroArt(h.id)}" alt=""></div><h3>${h.name}</h3>${stars}<small>${ELEMENTS[h.el].icon} ${h.title}<br>${how}</small>
        <ol>${SKILLS[h.kit].map((s, i) => `<li>${ico(h.kit + (i + 1), 'skill-ico')}<b>${s.name}</b><br>${skillDesc(s)}${skillStatsHTML(s, i + 1, heroStats(h.id), S.level)}</li>`).join('')}</ol>${action}</div>`;
  };
  screen(`${topbar(`🏪 Quán tướng <small>· ${S.heroes.length}/${Object.keys(HEROES).length}</small>`)}
    <div class="tabs"><button data-act="items">🎒 Hàng trang bị</button><button class="on">🧑 Tướng</button><button data-act="formation">🚩 Đội hình</button></div>
    <p class="center-text">Xếp từ yếu đến mạnh. Linh Phù 🔖 kiếm từ Việc lạ, Lôi Đài và Vực Sâu. Hai đồng hành đầu game gia nhập theo cốt truyện.</p>
    <div class="recruit"><div class="cards">${list.map(card).join('')}</div></div>`, {
    ...NAV, items: shopScreen, formation: () => formationScreen(recruitScreen),
    hire: d => {
      const h = HEROES[d.id], r = h.recruit;
      if (S.gold < r.gold) return toast('Không đủ vàng');
      if ((S.tokens || 0) < (r.tokens || 0)) return toast('Không đủ Linh Phù');
      S.gold -= r.gold; S.tokens = (S.tokens || 0) - (r.tokens || 0);
      joinHero(h.id);
      save();
      const y = window.scrollY;
      recruitScreen(); window.scrollTo(0, y);
      SFX.rare(3); FX.banner(`${h.name} đã gia nhập!`, ELEMENTS[h.el].color); FX.flash(ELEMENTS[h.el].color, 0.8);
    },
  });
}
