'use strict';
const SKILL_PACE = 0.25;   // nhịp chiêu (1 = như cũ)
/* Hiệu ứng tấn công mà chiêu hỗ trợ đem lại (trọng số để so chiêu nào hỗ trợ tốt hơn) */
const OFFENSE = { atk: 1, crit: 1.2, pen: 0.7, critDmg: 0.5 };
/* Ba tướng khởi đầu có chiêu viết riêng: ghi tay phần hỗ trợ của chiêu 1–2 */
const CUSTOM_SUPPORT = { fire: [[['buff', 'pen', 0.3, 10]], [['buff', 'pen', 0.4, 12], ['empower', 3]]], thunder: [[['buff', 'pen', 0.15, 10]], []], ice: [[], []] };
const _support = new Map();
/** Chiêu lv của bộ chiêu kit có hỗ trợ tấn công không: { score, dur } hoặc null. */
function supportOf(kit, lv) {
  const key = kit + lv;
  if (_support.has(key)) return _support.get(key);
  const sk = SKILLS[kit] && SKILLS[kit][lv - 1];
  const ops = (CUSTOM_SUPPORT[kit] && CUSTOM_SUPPORT[kit][lv - 1]) || (sk && sk.ops) || [];
  let score = 0, dur = 0;
  for (const [kind, a, b, c] of [...ops, ...((sk && sk.boost) || [])]) {
    if (kind === 'buff' && OFFENSE[a] && b > 0) { score += OFFENSE[a] * b; dur = Math.max(dur, c || 0); }
    if (kind === 'empower') { score += 0.12 * a; dur = Math.max(dur, 8); }
  }
  const res = score >= 0.12 ? { score, dur } : null;
  _support.set(key, res);
  return res;
}
/* ===== CHIẾN ĐẤU: hai bên, mỗi bên một bàn cờ, đánh theo thời gian thực ===== */

class Battle {
  static cur = null;

  constructor(info, root, onEnd) {
    this.info = info;
    this.onEnd = onEnd;
    this.over = false;
    this.paused = false;
    this.auto = !!S.auto;
    this.loot = { gold: 0, exp: 0 };
    this.log = { dealt: 0, taken: 0, combo: 1, casts: 0, time: 0 };
    this.cap = lootCap(info);
    this.aiTimer = -0.5;      // người chơi được đi trước một chút
    this.autoTimer = 1;
    this.idle = 0;
    this.stun = 0;
    this.time = 0;
    this.aiDelay = BALANCE.moveInterval[info.enemies[0].rank];
    this.swapCd = 0; this.combo = null;
    this.rule = info.rule || null;
    this.collected = 0;

    const unit = u => {
      const special = u.rank === 'boss' || u.rank === 'leader';
      const traits = special ? TRAITS[info.areaId][u.rank === 'boss' ? 1 : 0] : [];
      const stats = { ...u.stats };
      for (const id of traits) {
        for (const [k, v] of Object.entries(PASSIVES[id].stats || {})) stats[k] = (stats[k] || 0) + v;
        for (const [k, v] of Object.entries(PASSIVES[id].mult || {})) stats[k] *= v;
      }
      const perks = stats.perks || {};
      return { ...u, stats, perks, traits, hp: stats.hp, max: stats.hp, energy: Math.min(EN_MAX, perks.startEnergy || 0), sunder: 0, woundT: 0, wound: 0, sig: special ? SIGNATURES[info.areaId][u.rank] : null };
    };
    this.P = { dots: [], player: true, cur: 0, units: (info.team || S.team).map(id => unit({ ...HEROES[id], level: S.level, stats: heroStats(id) })), buffs: [], shield: 0, empower: 0 };
    // phúc lành và máu còn lại mang từ tầng trước (Vực Sâu)
    this.P.units.forEach((u, i) => {
      const b = info.blessing;
      if (b) {
        u.max *= 1 + (b.hp || 0); u.stats.atk *= 1 + (b.atk || 0); u.stats.armor *= 1 + (b.armor || 0);
        u.stats.crit = Math.min(100, u.stats.crit + (b.crit || 0)); u.stats.lifesteal = (u.stats.lifesteal || 0) + (b.lifesteal || 0);
        u.energy = Math.min(EN_MAX, u.energy + (b.energy || 0));
      }
      u.hp = u.max * (info.hpRatio && info.hpRatio[i] != null ? info.hpRatio[i] : 1);
    });
    this.E = { dots: [], player: false, units: info.enemies.map(unit), buffs: [], shield: 0, empower: 0 };
    this.P.foe = this.E; this.E.foe = this.P;
    if (typeof applyEnv === 'function') applyEnv(this, info);   // thời tiết, ngày đêm, địa lợi

    this.buildDom(root);
    for (const side of [this.P, this.E]) side.board = new Board(side.canvas, (t, ctx) => this.onTally(side, t, ctx));
    this.P.board.isPlayer = true;
    if (typeof potionBar === 'function') potionBar(this);
    this.bindInput();
    Battle.cur = this;
    FX.clear();
    this.timer = setInterval(() => this.tick(0.1), 100);
    this.updateUI();
    FX.banner(info.title, '#ffd778');
    this.bossIntro();
  }

  /** Tranh lớn giới thiệu boss khi vào trận. */
  bossIntro() {
    const boss = this.E.units.find(u => u.rank === 'boss');
    if (!boss) return;
    const el = document.createElement('div');
    el.className = `boss-intro el-${boss.el}`;
    el.innerHTML = `<img src="${unitArt(boss)}" alt=""><b>${boss.name}</b>`;
    this.root.querySelector('.battle').appendChild(el);
    setTimeout(() => el.remove(), 2200);
  }

  destroy() {
    clearInterval(this.potTimer);
    this.log.time = this.time;
    this.over = true;
    clearInterval(this.timer);
    removeEventListener('keydown', this.keyHandler);
    this.P.board.dead = this.E.board.dead = true;
    if (Battle.cur === this) Battle.cur = null;
  }

  /* ----- Giao diện ----- */
  buildDom(root) {
    const card = (u, side, i) => `
      <div class="unit el-${u.el} ${u.rank || ''}" data-side="${side}" data-i="${i}">
        <div class="portrait"><img src="${unitArt(u)}" alt=""></div>
        <div class="info">
          <div class="uname">${u.name} <small>Lv${u.level} ${ELEMENTS[u.el].icon}${u.rank && RANK[u.rank].label ? ' · ' + RANK[u.rank].label : ''}</small></div>
          <div class="bar hp"><i></i><span></span></div>
          <div class="bar en"><i></i><b style="left:35%"></b><b style="left:65%"></b><span></span></div>
        </div>
      </div>`;
    const area = AREAS[this.info.areaId];
    root.innerHTML = `
      <div class="battle" style="--area:${area.color};--scene:url('${sceneArt(area.id, false)}')">
        <header class="bhead">
          <button data-b="flee">${ico('flee', 'sm')} <span>Rút lui</span></button>
          <div class="btitle">${area.name} — ${this.info.title}</div>
          <div class="goal" id="goal"></div>
          <div class="loot">${ico('gold', 'sm')} <span id="lootG">0</span> ${ico('exp', 'sm')} <span id="lootE">0</span></div>
          <button data-b="auto" title="Phím A">${ico('auto', 'sm')} <span></span></button>
          <button data-b="skillmode" title="Chiêu mà Auto sẽ dùng"><span></span></button>
          <button data-b="pause" title="Phím cách">${ico('pause', 'sm')} <span>Tạm dừng</span></button>
        </header>
        <div class="bmain">
          <aside class="side left">
            <div class="units">${this.P.units.map((u, i) => card(u, 'P', i)).join('')}</div>
            <div class="statbox" id="statP"></div>
            <div class="buffs" id="buffP"></div>
            <div class="skills" id="skills"></div>
          </aside>
          <div class="boardwrap main"><canvas id="boardP"></canvas><div class="pausemask">TẠM DỪNG</div><div class="stunmask">BỊ KHỐNG CHẾ</div></div>
          <aside class="side right">
            <div class="units">${this.E.units.map((u, i) => card(u, 'E', i)).join('')}</div>
            <div class="statbox" id="statE"></div>
            <div class="buffs" id="buffE"></div>
            <div class="boardwrap foe"><canvas id="boardE"></canvas></div>
            <div class="aibar"><i id="aiBar"></i></div>
            <div class="note">Bàn cờ của đối thủ · bấm thẻ tướng (hoặc Q W E) để đổi người ra trận</div>
          </aside>
        </div>
      </div>`;
    this.root = root;
    this.P.canvas = root.querySelector('#boardP');
    this.E.canvas = root.querySelector('#boardE');
    this.cards = {
      P: [...root.querySelectorAll('.unit[data-side="P"]')],
      E: [...root.querySelectorAll('.unit[data-side="E"]')],
    };
    const head = root.querySelector('.bhead');
    head.onclick = e => {
      const b = e.target.closest('button'); if (!b || this.over) return;
      if (b.dataset.b === 'pause') this.togglePause();
      if (b.dataset.b === 'auto') this.toggleAuto();
      if (b.dataset.b === 'skillmode') { S.autoSkill = ((S.autoSkill || 0) + 1) % 4; save(); this.syncButtons(); }
      if (b.dataset.b === 'flee') {
        if (b.dataset.sure) { this.destroy(); this.onEnd(false, true); return; }
        const label = b.querySelector('span');
        b.dataset.sure = 1; label.textContent = 'Bấm lần nữa để rút';
        setTimeout(() => { delete b.dataset.sure; label.textContent = 'Rút lui'; }, 2500);
      }
    };
    this.keyHandler = e => {
      if (this.over || e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
      const swapKey = ['q', 'w', 'e'].indexOf(e.key.toLowerCase());
      if (swapKey >= 0) this.swapTo(swapKey);
      else if (['1', '2', '3'].includes(e.key) && !this.paused && this.stun <= 0) this.cast(this.P, this.active(this.P), +e.key);
      else if (['4', '5', '6'].includes(e.key) && typeof usePotion === 'function') usePotion(this, ['hp', 'en', 'atk'][+e.key - 4]);
      else if (e.key === 'a' || e.key === 'A') this.toggleAuto();
      else if (e.code === 'Space') { e.preventDefault(); this.togglePause(); }
    };
    addEventListener('keydown', this.keyHandler);
    root.querySelector('.side.left .units').onclick = e => {
      const c = e.target.closest('.unit'); if (c) this.swapTo(+c.dataset.i);
    };
    this.syncButtons();
    root.querySelector('#skills').onclick = e => {
      const b = e.target.closest('button'); if (b && !this.paused && this.stun <= 0) this.cast(this.P, this.active(this.P), +b.dataset.lv);
    };
  }

  togglePause() {
    this.paused = !this.paused;
    this.root.querySelector('.battle').classList.toggle('paused', this.paused);
    this.syncButtons();
  }
  toggleAuto() { this.auto = !this.auto; S.auto = this.auto; save(); this.syncButtons(); }
  syncButtons() {
    const set = (name, text, on) => {
      const b = this.root.querySelector(`[data-b="${name}"]`);
      b.querySelector('span').textContent = text;
      b.classList.toggle('on', !!on);
    };
    set('auto', `Auto: ${this.auto ? 'Bật' : 'Tắt'}`, this.auto);
    set('skillmode', `Chiêu auto: ${['Tự chọn', '1', '2', '3'][S.autoSkill || 0]}`);
    set('pause', this.paused ? 'Tiếp tục' : 'Tạm dừng', this.paused);
  }

  bindInput() {
    const cv = this.P.canvas, board = this.P.board;
    let down = null;
    const cellAt = e => {
      const rc = cv.getBoundingClientRect();
      const r = Math.floor((e.clientY - rc.top) / rc.height * N), c = Math.floor((e.clientX - rc.left) / rc.width * N);
      return inside(r, c) ? [r, c] : null;
    };
    const ready = () => !this.over && !this.paused && !board.busy && this.stun <= 0;
    const doSwap = (a, b) => { board.selected = null; board.hint = null; this.idle = 0; if (ready()) board.run(() => board.swap(a, b)); };
    cv.onpointerdown = e => {
      const cell = cellAt(e); if (!cell || !ready()) return;
      this.idle = 0; board.hint = null;
      try { cv.setPointerCapture(e.pointerId); } catch (err) { /* sự kiện giả lập */ }
      const sel = board.selected;
      if (sel && Math.abs(sel[0] - cell[0]) + Math.abs(sel[1] - cell[1]) === 1) { doSwap(sel, cell); down = null; return; }
      down = { cell, x: e.clientX, y: e.clientY, wasSelected: !!sel };
      board.selected = cell;
    };
    cv.onpointermove = e => {
      if (!down) return;
      const dx = e.clientX - down.x, dy = e.clientY - down.y, th = cv.getBoundingClientRect().width / N * 0.4;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < th) return;
      const [r, c] = down.cell;
      const to = Math.abs(dx) > Math.abs(dy) ? [r, c + Math.sign(dx)] : [r + Math.sign(dy), c];
      down = null;
      if (inside(...to)) doSwap([r, c], to);
    };
    cv.onpointerup = () => {
      if (!down) return;
      const [r, c] = down.cell, t = board.cells[r][c];
      if (!down.wasSelected && t && ['h', 'v', 'x'].includes(t.s) && ready()) {
        board.selected = null;
        board.run(() => board.activate(r, c));
      }
      down = null;
    };
  }

  /* ----- Trợ giúp ----- */
  /** Mỗi bên chỉ một người ra trận: người đang được chọn, gục thì người còn sống kế tiếp. */
  active(side) {
    const c = side.units[side.cur || 0];
    return c && c.hp > 0 ? c : side.units.find(u => u.hp > 0) || side.units[0];
  }
  /** Đổi tướng ra trận, chờ 3 giây giữa hai lần đổi. */
  swapTo(i) {
    const u = this.P.units[i];
    if (this.over || this.paused || this.stun > 0 || !u || u.hp <= 0 || u === this.active(this.P)) return false;
    if (this.swapCd > 0) { const [x, y] = this.pos(this.P, u); FX.text(x + 40, y, `Chờ ${Math.ceil(this.swapCd)}s`, '#b7a8d8', 16); return false; }
    this.P.cur = i; this.swapCd = 3;
    const [x, y] = this.pos(this.P, u);
    FX.ring(x, y, ELEMENTS[u.el].color, 90, 0.5); FX.burst(x, y, ELEMENTS[u.el].color, 24, 220, 4); SFX.notes([520, 780], 60, 0.15);
    FX.banner(`${u.name} ra trận!`, ELEMENTS[u.el].color);
    this.updateUI();
    return true;
  }
  targetOf(side) { return this.active(side.foe); }
  alive(side) { return side.units.some(u => u.hp > 0); }
  /** Linh khí bạo tẩu: trận càng kéo dài, đòn đánh của cả hai bên càng mạnh. */
  frenzy() { return 1 + Math.max(0, this.time - BALANCE.frenzyAfter) / BALANCE.frenzyRamp; }
  penBuff(side) { return Math.min(BALANCE.penBuffCap, this.buff(side, 'pen')); }
  buff(side, k) { return side.buffs.reduce((s, b) => s + (b.k === k ? b.v : 0), 0); }
  addBuff(side, id, k, v, t) {
    const old = side.buffs.find(b => b.id === id);
    if (old) Object.assign(old, { v, t }); else side.buffs.push({ id, k, v, t });
  }
  pos(side, unit) {
    const el = this.cards[side.player ? 'P' : 'E'][side.units.indexOf(unit)];
    const rc = el.querySelector('.portrait').getBoundingClientRect();
    return [rc.left + rc.width / 2, rc.top + rc.height / 2];
  }

  /* ----- Sát thương / hồi phục ----- */
  hit(side, attacker, raw, { crit = false, from = null, color = '#fff', skill = false, extra = false, tile = false } = {}) {
    if (this.over) return;
    const foe = side.foe, target = this.targetOf(side);
    if (target.hp <= 0) return;
    const [tx, ty] = this.pos(foe, target);
    if (from) FX.orb(from[0], from[1], tx, ty, color, 9, 0.35, 60);
    if (Math.random() * 100 < (target.stats.dodge || 0) + this.buff(foe, 'dodge') * 100) { FX.text(tx, ty, 'Né!', '#bfe8ff', 18); return 0; }
    let dmg = raw * (1 + this.buff(side, 'atk')) * this.frenzy();
    if (attacker.traits && attacker.traits.includes('enrage') && attacker.hp < attacker.max * 0.4) dmg *= 1.35;
    const own = attacker.perks, their = target.perks;
    const bloodwar = own.bloodwar && attacker.hp < attacker.max * 0.5;
    if (bloodwar) dmg *= 1 + own.bloodwar / 100;
    if (own.dragonsoul && attacker.hp > attacker.max * 0.7) dmg *= 1 + own.dragonsoul / 100;
    if (own.execute && target.hp < target.max * 0.3) dmg *= 1 + own.execute / 100;
    if (skill) dmg *= 1 + (attacker.stats.skill || 0) / 100;
    if (skill && side.ult > 0) dmg *= side.player ? side.ultMul : 1 + (side.ultMul - 1) / 3;
    // đòn chiêu trực tiếp (không tính ô bị quét) mạnh dần theo cấp tướng; quái chỉ được 1/3 phần tăng
    if (skill && !tile) { const k = skillPower(attacker.level); dmg *= side.player ? k : 1 + (k - 1) / 3; }
    if (side.empower > 0) { dmg *= 1.5; side.empower--; }
    if (crit) dmg *= attacker.stats.critDmg / 100;
    const K = armorK(attacker.level);
    const ab = this.buff(foe, 'armor');
    const armor = (target.stats.armor * (1 + ab) + K * ab * 0.3) * BALANCE.armorEff;
    let eff = Math.max(armor * BALANCE.minArmor, armor * (1 - this.penBuff(side)) - attacker.stats.pen);
    eff *= (1 - Math.min(40, own.pierce || 0) / 100) * (1 - target.sunder / 100);
    if (crit && own.sunpierce) eff = 0;
    dmg *= BALANCE.damage * K / (K + eff);
    if (foe.shield > 0) {   // Lôi Thuẫn: giảm sát thương, không chặn hẳn
      foe.shield--;
      dmg *= 1 - BALANCE.shieldCut;
      FX.ring(tx, ty, '#c9a0ff', 60); FX.text(tx, ty - 28, `Khiên -${BALANCE.shieldCut * 100}%`, '#d9b8ff', 17);
    }
    dmg *= 1 - (target.stats.reduce || 0) / 100;
    if (their.dragonsoul && target.hp > target.max * 0.7) dmg *= 1 - their.dragonsoul / 100;
    if (their.block && Math.random() * 100 < their.block) { dmg *= 0.5; FX.text(tx, ty - 46, 'Đỡ!', '#ffe9a0', 17); }
    dmg = Math.max(1, Math.round(dmg));
    if (S.admin && side.player && S.oneHit) dmg = Math.max(dmg, Math.ceil(target.hp));
    if (S.admin && !side.player && S.god) dmg = 0;
    target.hp = Math.max(0, target.hp - dmg);
    this.log[side.player ? 'dealt' : 'taken'] += dmg;
    const steal = (attacker.stats.lifesteal || 0) + (bloodwar ? 8 : 0);
    if (steal) this.heal(side, attacker, dmg * steal / 100, true);
    if (own.critheal && crit) this.heal(side, attacker, attacker.max * own.critheal / 100, true);
    if (own.wound) { target.wound = Math.min(70, own.wound); target.woundT = 4; }
    if (own.sunder) target.sunder = Math.min(60, target.sunder + own.sunder);
    if (own.shock && Math.random() * 100 < own.shock) target.energy = Math.max(0, target.energy - 10);
    if (own.burn) {
      // đốt theo % máu đối thủ nhưng không vượt quá nửa sức tấn công, để boss không bị thiêu quá nhanh
      const dps = Math.min(target.max * own.burn / 100, attacker.stats.atk * 0.5) / BALANCE.damage;
      foe.dots = foe.dots.filter(d => d.id !== 'burn');
      foe.dots.push({ id: 'burn', dps, t: 3.2 });
    }
    if (their.thorns && attacker.hp > 1) attacker.hp = Math.max(1, attacker.hp - Math.min(Math.round(dmg * their.thorns / 100), Math.round(attacker.max * 0.03)));
    if (their.guard && !target.guarded && target.hp > 0 && target.hp < target.max * 0.35) {
      target.guarded = true; foe.shield = Math.max(foe.shield, their.guard); FX.ring(tx, ty, '#ffd778', 90);
    }
    if (target.hp <= 0 && their.eternity && (target.eternal || 0) < 2) {
      target.eternal = (target.eternal || 0) + 1; target.hp = Math.round(target.max * their.eternity / 100);
      FX.text(tx, ty - 40, 'Vĩnh Hằng Bất Diệt!', '#fffbe0', 26); FX.ring(tx, ty, '#fff2a0', 120);
    }
    if (own.soulreap) {
      attacker.energy = Math.min(EN_MAX, attacker.energy + own.soulreap);
      if (target.hp <= 0) this.heal(side, attacker, attacker.max * 0.2, true);
    }
    if (target.hp <= 0 && their.undying && !target.revived) {
      target.revived = true; target.hp = Math.round(target.max * their.undying / 100); FX.text(tx, ty - 40, 'Bất Khuất!', '#ffd23a', 24);
    }
    if (!extra && own.combo && Math.random() * 100 < own.combo && target.hp > 0) setTimeout(() => this.hit(side, attacker, raw * 0.5, { crit, skill, extra: true }), 140);
    if (target.traits && target.traits.includes('thorns') && attacker.hp > 1) attacker.hp = Math.max(1, attacker.hp - Math.round(dmg * 0.07));
    FX.text(tx, ty, `-${fmt(dmg)}${crit ? ' ‼' : ''}`, crit ? '#ffd23a' : '#ff6b6b', crit ? 30 : 21);
    const card = this.cards[foe.player ? 'P' : 'E'][foe.units.indexOf(target)];
    // rung thẻ bằng Web Animations: không ép trình duyệt tính lại bố cục mỗi đòn
    if (card.animate) card.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], { duration: 300 });
    target.hurtT = 0.5;
    if (target.hp <= 0) {
      FX.burst(tx, ty, '#ff5030', 40, 280, 5);
      if (this.alive(foe)) FX.banner(`${this.active(foe).name} ra trận!`, foe.player ? '#ffd778' : '#ff5d6c');
    }
    this.updateUI();
    this.checkEnd();
    return dmg;
  }

  /** Lượng máu dùng để tính hồi phục: quái hạng cao nhiều máu hơn nhưng không hồi nhiều theo. */
  healBase(side, u) { return side.player ? u.max : u.max / RANK[u.rank].hp; }
  heal(side, unit, amount, quiet) {
    if (unit.hp <= 0) return;
    const before = unit.hp;
    // linh khí bạo tẩu: hồi máu yếu dần theo thời gian để hai bên không hồi mãi
    unit.hp = Math.min(unit.max, unit.hp + amount * (unit.woundT > 0 ? 1 - unit.wound / 100 : 1) / this.frenzy());
    if (!quiet && unit.hp - before >= 1) { const [x, y] = this.pos(side, unit); FX.text(x + 30, y, `+${fmt(unit.hp - before)}`, '#6dff9b', 18); }
  }
  gainEnergy(side, actor, amount) {
    for (const u of side.units) if (u.hp > 0) u.energy = Math.min(EN_MAX, u.energy + amount * (u === actor ? 1 : 0.4) * (1 + (u.perks.energize || 0) / 100));
  }

  /** Quy đổi các ô vừa ăn thành hiệu ứng. */
  onTally(side, t, ctx) {
    if (this.over) return;
    if (side.player && ctx.combo === 4) typeof track === 'function' && track('combo');
    const actor = ctx.actor && ctx.actor.hp > 0 ? ctx.actor : this.active(side);
    const st = actor.stats;
    const chance = st.crit / 100 + this.buff(side, 'crit') + (ctx.critBonus || 0);
    const crit = Math.random() < chance;
    const x2 = crit ? 2 : 1;
    const combo = 1 + 0.1 * Math.min(6, (ctx.combo || 1) - 1);
    // ô bị chiêu quét chỉ tính một phần, để chiêu không kết thúc trận quá nhanh
    const power = ctx.source === 'skill' ? ctx.power || 0.55 : 1;
    const units = i => (t.count[i] + t.red[i] * 2.8) * power;
    const [fx, fy] = t.from;
    const label = (str, color, dy = 0) => side.player && FX.text(fx, fy + dy, str + (crit ? ' x2!' : ''), color, crit ? 24 : 17);

    if (units(TILE.SWORD)) this.hit(side, actor, st.atk * 0.3 * units(TILE.SWORD) * combo, { crit, from: t.from, skill: !!ctx.cast, tile: true, color: t.red[0] ? '#ff5030' : '#cfe0ff' });
    if (units(TILE.HEART)) {
      const amt = units(TILE.HEART) * (this.healBase(side, actor) * BALANCE.heartMax + st.atk * BALANCE.heartAtk) * combo * x2;
      this.heal(side, actor, amt);
      label('❤', '#ff8fb3', 22);
    }
    const en = t.count[TILE.ENERGY] * (ctx.enRate || (ctx.source === 'skill' ? BALANCE.energyPerTile / 3 : BALANCE.energyPerTile)) * x2;
    if (en) { this.gainEnergy(side, actor, en); label(`☯ +${Math.round(en)}`, '#6fd6ff', -2); }
    if (side.player) {
      const L = this.info.lv;
      const gold = Math.min(this.cap.gold - this.loot.gold, t.count[TILE.GOLD] * Math.max(0.6 + L * 0.18, killGold(L) * 0.045) * x2);
      const exp = Math.min(this.cap.exp - this.loot.exp, t.count[TILE.BOOK] * Math.max(0.6 + L * 0.18, killExp(L) * 0.012) * x2);
      if (gold) { this.loot.gold += gold; label(`🪙 +${Math.round(gold)}`, '#ffd24a', -24); }
      if (exp) { this.loot.exp += exp; label(`📜 +${Math.round(exp)}`, '#e8c39a', 44); }
    }
    if (side.player) this.log.combo = Math.max(this.log.combo, ctx.combo || 1);
    if (side.player && this.rule && this.rule.type === 'collect') { this.collected += t.count[this.rule.tile] + t.red[this.rule.tile]; this.checkEnd(); }
    if ((ctx.combo || 1) >= 3 && side.player) FX.text(fx, fy - 46, `Liên hoàn x${ctx.combo}`, '#fff3a8', 22);
    this.updateUI();
  }

  /** Đổi chân dung theo cảm xúc: tung chiêu thì giận, trúng đòn thì đau, yếu máu thì mệt, thắng thì vui. */
  faces() {
    if (!this.cards) return;
    for (const [k, side] of [['P', this.P], ['E', this.E]]) side.units.forEach((u, i) => {
      const mood = this.winner ? (this.winner === side && u.hp > 0 ? 'happy' : 'tired')
        : u.hp <= 0 ? 'tired' : u.castT > 0 ? 'fierce' : u.hurtT > 0 ? 'hurt' : u.hp < u.max * 0.3 ? 'tired' : 'calm';
      if (u.mood === mood) return;
      u.mood = mood;
      const img = this.cards[k][i] && this.cards[k][i].querySelector('.portrait img');
      if (img) img.src = unitArt(u, mood);
    });
  }

  /* ----- Kỹ năng ----- */
  cast(side, caster, lv) {
    const cost = SKILL_COST[lv - 1];
    if (side.player && this.rule && this.rule.type === 'noskill') return false;
    if (this.over || caster !== this.active(side) || caster.hp <= 0 || !this.canUse(caster, lv)) return false;
    caster.energy -= cost;
    (caster.cd || (caster.cd = [0, 0, 0]))[lv - 1] = SKILL_CD[lv - 1];
    if (side.player) typeof track === 'function' && track('cast');
    caster.castT = 1.2;
    side.ult = 3; side.ultMul = BALANCE.skillBoost[lv - 1];   // đòn của chiêu trong ~3 giây được cộng thêm sát thương
    const kit = kitOf(caster), sk = SKILLS[kit][lv - 1];
    // đại chiêu của người chơi đã có thẻ tên riêng trong VFX
    if (typeof VFX === 'undefined' || !side.player || lv < 3) FX.banner(`${caster.name}: ${sk.name}`, side.player ? ELEMENTS[caster.el].color : '#ff5d6c');
    FX.flash(ELEMENTS[caster.el].color);
    SFX.skill();
    if (typeof VFX !== 'undefined') VFX.play(this, side, caster, lv);
    if (side.player) this.log.casts++;
    if (!side.player) this.aiTimer = 0;
    if (caster.perks.swordrain) this.swordRain(side, caster, caster.perks.swordrain);
    if (caster.perks.starfall) this.swordRain(side, caster, caster.perks.starfall, ['#ffffff', '#fff6c8', '#9aa8ff']);
    if (caster.perks.timewarp) caster.energy = Math.min(EN_MAX, caster.energy + SKILL_COST[lv - 1] * Math.min(40, caster.perks.timewarp) / 100);
    const cast = { lv };   // đánh dấu mọi ô/liên hoàn thuộc lần tung chiêu này
    side.board.run(async () => {
      if (this.over) return;
      await this.wait(200);
      // quái dùng chung bộ chiêu không được phần phá bàn thêm; đối thủ lôi đài là nhân vật nên có
      const boost = side.player || caster.rank === 'rival' ? sk.boost : null;
      if (sk.ops) await this.runKit(side, caster, side.board, cast, sk.ops, boost || []);
      else {
        // 3 tướng gốc: chiêu viết riêng, rồi mới tới phần cộng thêm
        await this[`${kit}${lv}`](side, caster, side.board, cast);
        if (boost) await this.runKit(side, caster, side.board, cast, [], boost);
      }
      await side.board.resolve([], { combo: 2, actor: caster, cast });
    });
    this.updateUI();
    return true;
  }

  /** Nhịp chờ trong lúc chiêu chạy: rút ngắn để chiêu gọn, trận không bị kéo dài. */
  wait(ms) { return sleep(ms * SKILL_PACE); }

  async swordRain(side, caster, count, colors = RAINBOW) {
    for (let i = 0; i < count && !this.over; i++) {
      const [tx, ty] = this.pos(side.foe, this.targetOf(side));
      const x = tx + (Math.random() - .5) * 260, col = colors[i % colors.length];
      FX.beam(x, ty - 260, tx, ty, col, 10); FX.burst(tx, ty, col, 10, 220, 3);
      SFX.tone(900 + i * 90, 0.12, 'sawtooth', 0.04, -500);
      this.hit(side, caster, caster.stats.atk * 0.45, { skill: true });
      await this.wait(110);
    }
  }

  /** Thực hiện chiêu khai báo bằng danh sách thao tác (heroes.js). */
  async runKit(side, caster, board, cast, ops, boost = []) {
    const cells = new Set(), color = ELEMENTS[caster.el].color, IM = typeof IMPACT !== 'undefined' ? IMPACT : null, el = caster.el;
    const line = (list, from, to) => {
      list.forEach(([r, c]) => cells.add(key(r, c)));
      const a = board.screenPos(...from), b = board.screenPos(...to);
      if (IM) IM.line(el, a, b, a[2] * (side.player ? 1 : 0.8)); else FX.beam(a[0], a[1], b[0], b[1], color, side.player ? 12 : 6);
    };
    const all = Array.from({ length: N }, (_, i) => i);
    const lanes = n => { const pool = all.slice(); return Array.from({ length: n }, () => pool.splice(rnd(pool.length), 1)[0]); };
    // ô đỏ tạo sau cùng, để chiêu không tự phá mất phần thưởng của mình
    const redden = ops.filter(o => o[0] === 'redden'), own = ops.filter(o => o[0] !== 'redden');
    let base = 0;
    const steps = [...own, ['mark'], ...boost, ['sweep'], ...redden];
    for (const [kind, a, b, c] of steps) {
      if (this.over) return;
      if (kind === 'mark') { base = cells.size; continue; }
      if (kind === 'sweep') {
        // ô của chiêu gốc tính 0.5, ô phá thêm tính 0.3
        if (cells.size && IM) IM.shatter(el, [...cells].map(k => board.screenPos(Math.floor(k / N), k % N)), board.screenPos(0, 0)[2]);
        if (cells.size) { await this.wait(90); await board.clear(cells, this.skillCtx(caster, cast, (base * 0.5 + (cells.size - base) * 0.3) / cells.size)); }
        continue;
      }
      if (kind === 'blast') (await this.bombard(side, caster, board, a, b, color, a > 3)).forEach(k => cells.add(k));
      else if (kind === 'rows') for (const r of lanes(a)) line(all.map(i => [r, i]), [r, 0], [r, N - 1]);
      else if (kind === 'cols') for (const x of lanes(a)) line(all.map(i => [i, x]), [0, x], [N - 1, x]);
      else if (kind === 'diag') { line(all.map(i => [i, i]), [0, 0], [N - 1, N - 1]); line(all.map(i => [i, N - 1 - i]), [0, N - 1], [N - 1, 0]); }
      else if (kind === 'border') { line(all.map(i => [0, i]), [0, 0], [0, N - 1]); line(all.map(i => [N - 1, i]), [N - 1, 0], [N - 1, N - 1]); line(all.map(i => [i, 0]), [0, 0], [N - 1, 0]); line(all.map(i => [i, N - 1]), [0, N - 1], [N - 1, N - 1]); }
      else if (kind === 'paths') for (let i = 0; i < a; i++) {
        const path = this.lightningPath(b);
        if (IM) IM.trail(el, path.map(([r, x]) => board.screenPos(r, x).slice(0, 2)), board.screenPos(0, 0)[2]);
        else FX.bolt(path.map(([r, x]) => board.screenPos(r, x).slice(0, 2)), color);
        path.forEach(([r, x]) => cells.add(key(r, x)));
        SFX.boom(); await this.wait(70);
      } else if (kind === 'harvest') {
        const to = this.pos(side, caster);
        const got = this.allOf(board, a);
        got.forEach(k => cells.add(k));
        if (IM) IM.harvest(el, got.map(k => board.screenPos(Math.floor(k / N), k % N)), to, board.screenPos(0, 0)[2]);
        else for (const k of got) { const p = board.screenPos(Math.floor(k / N), k % N); FX.orb(p[0], p[1], to[0], to[1], color, 6, 0.4, 40); }
        await this.wait(IM ? 260 : 160);
      } else if (kind === 'redden') {
        const pool = [];
        for (let r = 0; r < N; r++) for (let x = 0; x < N; x++) { const t = board.cells[r][x]; if (t && !t.s && !t.red) pool.push([t, r, x]); }
        for (let i = 0; i < a && pool.length; i++) {
          const [t, r, x] = pool.splice(rnd(pool.length), 1)[0];
          Object.assign(t, { t: b, red: true, born: 1 });
          const p = board.screenPos(r, x); if (IM) IM.redden([p], p[2]); else FX.burst(p[0], p[1], '#ff4a4a', 8, 150);
        }
        await this.wait(180);
      } else if (kind === 'empower') side.empower = Math.max(side.empower, a);
      else if (kind === 'energy') this.gainEnergy(side, caster, a);
      else if (kind === 'cleanse') {
        side.dots = []; side.buffs = side.buffs.filter(x => x.v > 0); if (side.player) this.stun = 0;
        caster.woundT = 0; caster.sunder = 0;
        const [x, y] = this.pos(side, caster); FX.ring(x, y, '#fff6c0', 90, 0.7); FX.text(x, y - 24, 'Thanh tẩy', '#fff6c0', 18);
      } else if (kind === 'sacrifice') {
        const cost = Math.min(caster.hp - 1, caster.max * a);
        caster.hp -= cost;
        const [x, y] = this.pos(side, caster); FX.burst(x, y, '#c0102a', 26, 220, 4); FX.text(x, y, `-${fmt(cost)}`, '#ff4a6a', 20);
      } else await this.effect(side, caster, kind, kind === 'heal' && !side.player ? a * 0.35 : a, b, c);
      this.updateUI();
    }
  }

  area(r, c, size) {
    const out = [], o = -Math.floor((size - 1) / 2);
    for (let i = 0; i < size; i++) for (let j = 0; j < size; j++) if (inside(r + o + i, c + o + j)) out.push(key(r + o + i, c + o + j));
    return out;
  }
  allOf(board, type) {
    const out = [];
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (board.cells[r][c] && board.cells[r][c].t === type) out.push(key(r, c));
    return out;
  }
  /** Bắn n quả cầu vào bàn cờ, mỗi quả nổ một vùng size x size. */
  async bombard(side, caster, board, n, size, color, rain) {
    const cells = [], from = this.pos(side, caster);
    const spots = [];
    const edge = Math.floor((size - 1) / 2);   // tâm nổ đủ xa mép để vùng size x size nằm trọn trên bàn
    for (let i = 0; i < n; i++) spots.push([edge + rnd(N - size + 1), edge + rnd(N - size + 1)]);
    const IM = typeof IMPACT !== 'undefined' ? IMPACT : null, el = caster.el;
    for (const [r, c] of spots) {
      const [x, y] = board.screenPos(r, c);
      if (IM) IM.shot(el, rain ? [x + 160, y - 420] : from, [x, y], 0.42, side.player ? 13 : 8, 0, rain ? 0.05 : 0.25);
      else if (rain) FX.orb(x + 160, -40, x, y, color, side.player ? 13 : 7, 0.45, 0);
      else FX.orb(from[0], from[1], x, y, color, side.player ? 15 : 8, 0.45);
      cells.push(...this.area(r, c, size));
      await this.wait(rain ? 45 : 110);
    }
    await this.wait(380);
    for (const [i, [r, c]] of spots.entries()) {
      const [x, y, w] = board.screenPos(r, c);
      if (IM) IM.blast(el, x, y, w * size * 0.5 * (side.player ? 1 : 0.8) * (spots.length > 4 ? 0.75 : 1), Math.min(0.3, i * 0.03));
      else { FX.ring(x, y, color, w * size * 0.9); FX.burst(x, y, color, 16, 240, 4); }
    }
    FX.quake(side.player ? 14 : 8);
    return cells;
  }
  strike(side, caster, cast, mult, color, size = 20) {
    const from = this.pos(side, caster);
    const target = this.targetOf(side);
    const [tx, ty] = this.pos(side.foe, target);
    FX.orb(from[0], from[1], tx, ty, color, size, 0.4, 130);
    setTimeout(() => {
      FX.ring(tx, ty, color, 100); FX.burst(tx, ty, color, 30, 300, 5);
      const crit = Math.random() < caster.stats.crit / 100 + this.buff(side, 'crit');
      this.hit(side, caster, caster.stats.atk * mult, { crit, skill: true });
    }, 380);
  }
  /** Sét từ trời giáng liên tiếp vào đối thủ. */
  async skyBolts(side, caster, count, mult) {
    for (let i = 0; i < count && !this.over; i++) {
      const [tx, ty] = this.pos(side.foe, this.targetOf(side));
      const x = tx + (Math.random() - .5) * 140;
      FX.bolt([[x, -20], [x + 30, ty * .35], [x - 25, ty * .7], [tx, ty]], '#a45bff', 0.5, 6);
      FX.ring(tx, ty, '#fff29a', 80); FX.burst(tx, ty, '#fff29a', 18, 260, 4); FX.quake(12); SFX.boom();
      const crit = Math.random() < caster.stats.crit / 100 + this.buff(side, 'crit');
      this.hit(side, caster, caster.stats.atk * mult, { crit, skill: true });
      await this.wait(170);
    }
  }
  skillCtx(caster, cast, power) { return { combo: 1, source: 'skill', actor: caster, cast, power }; }

  async fire1(side, caster, board, cast) {
    this.addBuff(side, 'fire1', 'pen', 0.3, 10);
    this.strike(side, caster, cast, 2.0, '#ff6a2b');
    const cells = await this.bombard(side, caster, board, randInt(3, 4), 3, '#ff6a2b');
    await board.clear(cells, this.skillCtx(caster, cast));
  }
  async fire2(side, caster, board, cast) {
    this.addBuff(side, 'fire2', 'pen', 0.4, 12);
    side.empower = 3;
    const cells = this.allOf(board, TILE.SWORD);
    const to = this.pos(side.foe, this.targetOf(side));
    cells.forEach(k => { const [x, y] = board.screenPos(Math.floor(k / N), k % N); FX.beam(x, y, to[0], to[1], '#ff7a30', 5); });
    await this.wait(300);
    // 3 đòn cường hóa tính từ sau đợt vạn kiếm này
    await board.clear(cells, this.skillCtx(caster, cast, 0.42));
    side.empower = 3;
  }
  async fire3(side, caster, board, cast) {
    this.addBuff(side, 'fire3pen', 'pen', 0.45, 30);
    this.addBuff(side, 'fire3atk', 'atk', 0.3, 10);
    this.addBuff(side, 'fire3crit', 'crit', 0.2, 10);
    FX.flash('#ff3000', 1.2);
    const cells = await this.bombard(side, caster, board, randInt(15, 20), 2, '#ff8a20', true);
    this.strike(side, caster, cast, 3.8, '#ff4a10', 40);
    await board.clear(cells, this.skillCtx(caster, cast));
  }

  async ice1(side, caster, board, cast) {
    this.strike(side, caster, cast, 2.4, '#6fdcff');
    const foe = this.targetOf(side);
    foe.energy = Math.max(0, foe.energy - 15);
    this.gainEnergy(side, caster, 8);
    const [x, y] = this.pos(side.foe, foe);
    FX.text(x, y + 26, '-15 ☯', '#9fe8ff', 18);
    const cells = await this.bombard(side, caster, board, 2, 3, '#6fdcff');
    await board.clear(cells, this.skillCtx(caster, cast));
  }
  async ice2(side, caster, board, cast) {
    this.heal(side, caster, this.healBase(side, caster) * (side.player ? 0.2 : 0.08));   // quái hồi ít hơn để trận không kéo dài vô tận
    this.addBuff(side, 'ice2', 'armor', 0.25, 12);
    const cells = this.allOf(board, TILE.HEART);
    const to = this.pos(side, caster);
    cells.forEach(k => { const [x, y] = board.screenPos(Math.floor(k / N), k % N); FX.orb(x, y, to[0], to[1], '#8ff0ff', 6, 0.5, 40); });
    await this.wait(350);
    await board.clear(cells, this.skillCtx(caster, cast));
  }
  async ice3(side, caster, board, cast) {
    this.addBuff(side, 'ice3armor', 'armor', 0.8, 10);
    this.addBuff(side, 'ice3regen', 'regen', side.player ? 0.01 : 0.004, 10);   // 1% mỗi giây = 10% trong 10 giây
    this.addBuff(side, 'ice3crit', 'crit', 0.2, 10);
    FX.flash('#9fe8ff', 1.4);
    const rc = board.cv.getBoundingClientRect();
    for (let i = 0; i < 140; i++) FX.burst(rc.left + Math.random() * rc.width, rc.top + Math.random() * rc.height, '#e8fbff', 1, 190, 3);
    const cells = await this.bombard(side, caster, board, randInt(5, 7), 3, '#9fe8ff', true);
    this.strike(side, caster, cast, 5, '#9fe8ff', 30);
    await board.clear(cells, this.skillCtx(caster, cast));
  }

  /** Một tia sét đi ngoằn ngoèo theo cả 8 hướng, kể cả đường chéo. */
  lightningPath(len) {
    const DIRS = [[0, 1], [1, 1], [1, 0], [1, -1], [0, -1], [-1, -1], [-1, 0], [-1, 1]];
    let r = rnd(N), c = rnd(N), d = rnd(8);
    const path = [[r, c]], seen = new Set([key(r, c)]);
    for (let guard = 0; path.length < len && guard < 90; guard++) {
      if (Math.random() < 0.6) d = (d + pick([1, 7, 2, 6])) % 8;   // lệch 45° hoặc 90°
      const nr = r + DIRS[d][0], nc = c + DIRS[d][1];
      if (!inside(nr, nc) || seen.has(key(nr, nc))) { d = rnd(8); continue; }
      r = nr; c = nc; seen.add(key(r, c)); path.push([r, c]);
    }
    return path;
  }
  async thunder1(side, caster, board, cast) {
    this.addBuff(side, 'th1p', 'pen', 0.15, 10);
    this.addBuff(side, 'th1a', 'armor', 0.15, 10);
    const cells = new Set();
    for (let i = randInt(2, 3); i > 0; i--) {
      const path = this.lightningPath(randInt(5, 8));
      FX.bolt(path.map(([r, c]) => board.screenPos(r, c).slice(0, 2)), '#b57bff');
      path.forEach(([r, c]) => cells.add(key(r, c)));
      SFX.boom();
      await this.wait(180);
    }
    this.strike(side, caster, cast, 1.9, '#c58bff');
    await this.wait(250);
    await board.clear(cells, this.skillCtx(caster, cast));
  }
  async thunder2(side, caster, board, cast) {
    side.shield = 3;
    const to = this.pos(side, caster);
    FX.ring(to[0], to[1], '#c9a0ff', 90, 0.8);
    const cells = this.allOf(board, TILE.ENERGY);
    cells.forEach(k => { const p = board.screenPos(Math.floor(k / N), k % N); FX.bolt([[p[0], p[1]], to], '#6fd6ff', 0.5, 2); });
    await this.wait(350);
    // hút năng lượng: không đủ để dựng khiên liên tục
    await board.clear(cells, { combo: 1, actor: caster, cast, enRate: BALANCE.energyPerTile / 2 });
  }
  async thunder3(side, caster, board, cast) {
    this.addBuff(side, 'th3p', 'pen', 0.5, 10);
    this.addBuff(side, 'th3a', 'armor', 0.5, 10);
    this.addBuff(side, 'th3c', 'crit', 0.2, 10);
    FX.flash('#8a4dff', 1.2);
    const cells = new Set(), hits = new Map();
    for (let i = randInt(8, 10); i > 0; i--) {
      const path = this.lightningPath(randInt(6, 10));
      const pts = path.map(([r, c]) => board.screenPos(r, c).slice(0, 2));
      FX.bolt([[pts[0][0], -20], ...pts], '#a45bff', 0.8, 4);
      path.forEach(([r, c]) => { const k = key(r, c); cells.add(k); hits.set(k, (hits.get(k) || 0) + 1); });
      SFX.boom(); FX.quake(10);
      await this.wait(110);
    }
    // điểm giao nhau nổ 3x3 (gộp các điểm sát nhau để đỡ rối)
    const done = [];
    for (const [k, n] of hits) {
      if (n < 2) continue;
      const r = Math.floor(k / N), c = k % N;
      if (done.some(([a, b]) => Math.abs(a - r) <= 1 && Math.abs(b - c) <= 1)) continue;
      done.push([r, c]);
      const [x, y, w] = board.screenPos(r, c);
      FX.ring(x, y, '#fff29a', w * 2.6); FX.burst(x, y, '#fff29a', 22, 260, 4);
      this.area(r, c, 3).forEach(a => cells.add(a));
    }
    await this.skyBolts(side, caster, 4, 1.0 + done.length * 0.03);
    await this.wait(300);
    await board.clear(cells, this.skillCtx(caster, cast));
  }

  /* ----- Tuyệt kỹ riêng của Thống Lĩnh / Boss ----- */
  sigCost(u) { return u.rank === 'boss' ? 80 : 65; }
  /** Đủ năng lượng và chiêu đã hồi xong. */
  canUse(u, lv) { return u.energy >= SKILL_COST[lv - 1] && !(u.cd && u.cd[lv - 1] > 0); }
  sigReady(u) { return !!u.sig && u.energy >= this.sigCost(u) && !(u.sigCd > 0); }
  castSignature(side, u) {
    if (this.over || u !== this.active(side) || !this.sigReady(u)) return false;
    u.energy -= this.sigCost(u); u.sigCd = SIG_CD;
    u.castT = 1.4;
    FX.banner(`${u.name}: ${u.sig.name}`, '#ff3d55');
    FX.flash('#ff1030', 0.9); SFX.skill();
    this.aiTimer = 0;
    side.board.run(async () => {
      await this.wait(300);
      for (const [kind, a, b, c] of u.sig.fx) {
        if (this.over) return;
        await this.effect(side, u, kind, a, b, c);
      }
    });
    this.updateUI();
    return true;
  }
  async effect(side, u, kind, a, b, c) {
    const foe = side.foe, target = this.active(foe);
    const [fx, fy] = this.pos(side, u), [tx, ty] = this.pos(foe, target);
    const crit = () => Math.random() < u.stats.crit / 100 + this.buff(side, 'crit');
    const strike = mult => {
      FX.orb(fx, fy, tx, ty, ELEMENTS[u.el].color, 22, 0.35, 120); FX.ring(tx, ty, '#ff3d55', 110); FX.quake(12); SFX.boom();
      return this.hit(side, u, u.stats.atk * mult, { crit: crit(), skill: true }) || 0;
    };
    const say = (text, color = '#ff9aa8') => FX.text(tx, ty + 24, text, color, 18);
    if (kind === 'hit') strike(a);
    if (kind === 'multi') for (let i = 0; i < a && !this.over; i++) { strike(b); await this.wait(130); }
    if (kind === 'leech') this.heal(side, u, Math.min(strike(a), this.healBase(side, u) * 0.12));
    if (kind === 'dot') { const k = skillPower(u.level); foe.dots.push({ dps: u.stats.atk * a * (side.player ? k : 1 + (k - 1) / 3), t: b, from: u }); say(`Trúng độc ${b}s`, '#9dff6d'); }
    if (kind === 'stun') { const sec = +(a * (1 - Math.min(70, target.perks.tenacity || 0) / 100)).toFixed(1); if (foe.player) this.stun = sec; else this.aiTimer = -sec; say(`Khống chế ${sec}s`, '#9fe8ff'); }
    if (kind === 'drain') { target.energy = Math.max(0, target.energy - a); say(`-${a} ☯`, '#9fe8ff'); }
    if (kind === 'heal') this.heal(side, u, this.healBase(side, u) * a);
    if (kind === 'buff') this.addBuff(side, 'sig_' + a, a, b, c);
    if (kind === 'weaken') { this.addBuff(foe, 'weaken', 'atk', -a, b); say(`Suy yếu ${Math.round(a * 100)}%`); }
    if (kind === 'shield') side.shield = Math.max(side.shield, a);
    if (kind === 'shuffle' || kind === 'corrupt') {
      const board = foe.board;
      await board.run(async () => {
        if (kind === 'shuffle') { board.fill(); say('Xáo bàn cờ!'); }
        else {
          const cells = [...this.allOf(board, TILE.SWORD), ...this.allOf(board, TILE.HEART)];
          for (let i = 0; i < a && cells.length; i++) {
            const k = cells.splice(rnd(cells.length), 1)[0], tile = board.cells[Math.floor(k / N)][k % N];
            Object.assign(tile, { t: TILE.GOLD, red: false, s: null, born: 1 });
            const [x, y] = board.screenPos(Math.floor(k / N), k % N);
            FX.burst(x, y, '#8a2038', 8, 150);
          }
          say('Hóa đá ô kiếm và tim!');
        }
        await this.wait(300);
        await board.resolve([], { combo: 1 });
      });
    }
    this.updateUI();
    await this.wait(120);
  }

  /* ----- AI ----- */
  /** Số chiêu quái được dùng: thường 0, Tinh Anh 1, Thống Lĩnh 2 (+ tuyệt kỹ riêng), Boss 3 (+ tuyệt kỹ riêng). */
  maxSkill(u) { return { normal: 0, elite: 1, leader: 2, boss: 3, rival: 3 }[u.rank] ?? 3; }

  /** Ước lượng sát thương một chiêu gây lên mục tiêu, để biết khi nào kết liễu được. */
  estimate(side, u, lv) {
    const mult = KIT_AI[kitOf(u)].est[lv - 1];
    const t = this.targetOf(side), K = armorK(u.level);
    const ar = t.stats.armor * BALANCE.armorEff, eff = Math.max(ar * BALANCE.minArmor, ar * (1 - this.penBuff(side)) - u.stats.pen);
    const k = skillPower(u.level), power = side.player ? k * BALANCE.skillBoost[lv - 1] : 1 + (k - 1) / 3;
    return mult * power * u.stats.atk * BALANCE.damage * (1 + this.buff(side, 'atk')) * K / (K + eff) * (side.foe.shield ? 1 - BALANCE.shieldCut : 1);
  }

  /**
   * Chọn chiêu theo tình huống. iq: 0 quái thường (đủ là tung) · 1 Tinh Anh · 2 Thống Lĩnh · 3 Boss và Auto.
   * Trả về 1/2/3, 'sig' hoặc 0 (chưa tung).
   */
  chooseSkill(side, u, iq, max) {
    const can = lv => lv <= max && this.canUse(u, lv);
    const sigReady = this.sigReady(u);
    if (iq === 0) return can(1) ? 1 : 0;
    const t = this.targetOf(side), hp = u.hp / u.max, foeHp = t.hp / t.max;
    // 1. kết liễu bằng chiêu rẻ nhất đủ sức
    for (const lv of [1, 2, 3]) if (can(lv) && this.estimate(side, u, lv) >= t.hp * 1.05) return lv;
    // 2. giữ mạng
    const ai = KIT_AI[kitOf(u)];
    if (ai.panic && can(ai.panic) && hp < 0.4) return ai.panic;
    if (ai.save && can(ai.save) && !(side.shield && kitOf(u) === 'thunder') && (hp < 0.5 || (kitOf(u) === 'thunder' && iq >= 2 && t.energy >= 90 && hp < 0.85))) return ai.save;
    // Boss đọc trận: đối thủ sắp tung đại chiêu (≥100 năng lượng) thì dựng phòng thủ trước
    if (iq >= 3 && !side.player && ai.save && can(ai.save) && t.energy >= SKILL_COST[2] && hp < 0.8 && !side.shield) return ai.save;
    // 3. tuyệt kỹ riêng
    if (sigReady) {
      const heals = u.sig.fx.some(f => f[0] === 'heal' || f[0] === 'leech');
      if (!heals || hp < 0.85 || u.energy >= EN_MAX) return 'sig';
    }
    // 4. đại chiêu khi đầy năng lượng
    if (can(3)) return 3;
    // 5. cường hóa trước khi tấn công
    const boost = ai.buff && can(ai.buff) && !side.empower && !this.buff(side, 'crit') && !this.buff(side, 'atk');
    if (boost && (max < 3 || foeHp < 0.5)) return ai.buff;
    // 6. đang để dành cho đại chiêu / tuyệt kỹ thì chưa tiêu vặt
    //    (đại chiêu / tuyệt kỹ đang hồi thì không cần để dành)
    const ultCooling = max >= 3 && u.cd && u.cd[2] > 0, sigCooling = u.sigCd > 0;
    const saving = (max >= 3 && hp > 0.35 && !ultCooling) || (u.sig && hp > 0.5 && !sigCooling);
    if (saving && u.energy < 100) return 0;
    if (boost) return ai.buff;
    // 7. chiêu 2: dùng khi dư năng lượng (vẫn giữ phần cho đại chiêu nếu nó sắp hồi xong) hoặc đối thủ yếu
    const keep = max >= 3 && !ultCooling ? 35 : 0;
    if (can(2) && (u.energy >= SKILL_COST[1] + keep || foeHp < 0.3)) return 2;
    // 8. chiêu 1: chiêu rẻ, dùng khi không còn gì tốt hơn
    if (can(1) && (u.energy >= 60 || iq < 3 || foeHp < 0.25 || (max < 2 && u.energy >= SKILL_COST[0]))) return 1;
    return 0;
  }

  /** Trọng số ô theo tình huống: thiếu máu ưu tiên tim, đầy năng lượng thì thôi gom. */
  weightsFor(side, u) {
    const hp = u.hp / u.max, t = this.targetOf(side);
    const sword = t.hp / t.max < 0.25 ? 4 : 2.8;
    const heart = hp > 0.95 ? 0.2 : hp < 0.3 ? 4.5 : hp < 0.6 ? 2.8 : 1.2;
    const energy = u.energy >= EN_MAX - 1 ? 0.2 : u.energy >= 60 ? 1.8 : 2.4;
    const loot = side.player ? 0.7 : 0.15;
    return [sword, heart, energy, loot, loot];
  }

  aiMove() {
    const side = this.E, board = side.board;
    const u = this.active(side);
    const iq = { normal: 0, elite: 1, leader: 2, boss: 3, rival: 3 }[u.rank];
    const skill = this.chooseSkill(side, u, iq, this.maxSkill(u));
    if (skill === 'sig' ? this.castSignature(side, u) : skill && this.cast(side, u, skill)) return;
    const moves = board.findMoves(this.weightsFor(side, u), iq >= 2 ? 3 : iq);
    if (!moves.length) return;
    // quái càng cao cấp càng ít đi nước ngẫu hứng
    const smart = [0.55, 0.75, 0.9, 1][iq];
    const move = Math.random() < smart ? moves[0] : pick(moves.slice(0, 8));
    board.hint = move;
    board.run(async () => { await sleep(110); board.hint = null; if (!this.over) await board.play(move); });
  }

  /**
   * Auto phối hợp chiêu: tướng có chiêu hỗ trợ (tăng công, chí mạng, xuyên giáp, cường hóa đòn) tung trước,
   * rồi đổi sang tướng đầy năng lượng tung đại chiêu khi hiệu ứng còn hiệu lực. Hết hiệu lực thì lặp lại.
   * Trả về true nếu bước này đã làm gì đó (tung chiêu / đổi tướng).
   */
  comboStep() {
    const P = this.P, units = P.units, hero = this.active(P), alive = u => u && u.hp > 0;
    const idx = u => units.indexOf(u), ultReady = u => alive(u) && this.canUse(u, 3);
    const c = this.combo;
    if (c) {
      const carrier = units[c.ult];
      if (this.time > c.until || !ultReady(carrier)) { this.combo = null; return false; }
      if (!c.cast) {
        if (hero !== units[c.sup]) return false;
        if (!this.cast(P, hero, c.lv)) { this.combo = null; return false; }
        c.cast = true; c.until = this.time + Math.max(3, c.dur - 1.5);
        return true;
      }
      if (hero === carrier) { this.combo = null; return this.cast(P, hero, 3); }
      if (this.swapCd <= 0) return this.swapTo(c.ult);
      return false;   // chờ hết thời gian đổi tướng, trong lúc đó vẫn ghép ô
    }
    const foe = this.targetOf(P);
    if (foe.hp / foe.max < 0.1 || hero.hp / hero.max < 0.35) return false;   // sắp kết liễu / đang nguy: để chọn chiêu thường lo
    const offenseOn = P.empower > 0 || P.buffs.some(b => OFFENSE[b.k] && b.v > 0);
    if (offenseOn) return false;
    const supOpt = u => {
      for (const lv of [2, 1]) {
        const sp = supportOf(kitOf(u), lv);
        if (sp && this.canUse(u, lv) && sp.dur >= 6) return { lv, ...sp };
      }
      return null;
    };
    // (đổi sang tướng hỗ trợ rồi đổi lại tốn 2 lần chờ đổi tướng — mô phỏng cho thấy chậm hơn, nên không làm)
    if (ultReady(hero)) return false;
    // tướng đang ra trận có chiêu hỗ trợ, đồng đội đã đầy năng lượng: hỗ trợ rồi đổi người tung đại chiêu
    const o = supOpt(hero), j = units.findIndex(u => u !== hero && ultReady(u) && u.hp / u.max > 0.3);
    if (!o || j < 0 || this.swapCd > 0) return false;
    // chỉ phối hợp khi đáng: phần đại chiêu được tăng thêm + sát thương chiêu hỗ trợ > phần năng lượng bỏ ra
    const carrier = units[j], estS = KIT_AI[kitOf(hero)].est, estC = KIT_AI[kitOf(carrier)].est;
    const gain = o.score * estC[2] * carrier.stats.atk * 0.8 + (estS[o.lv - 1] || 0) * hero.stats.atk;
    const cost = SKILL_COST[o.lv - 1] / 100 * estS[2] * hero.stats.atk;
    if (gain < cost * 1.15) return false;
    if (!this.cast(P, hero, o.lv)) return false;
    if (P.player) { const [x, y] = this.pos(P, hero); FX.text(x, y - 60, `Phối hợp ▸ ${carrier.name}`, '#ffd23a', 18); }
    this.combo = { ult: j, sup: idx(hero), lv: o.lv, dur: o.dur, cast: true, until: this.time + Math.max(3, o.dur - 1.5) };
    return true;
  }

  autoPlay() {
    if (!S.autoSkill && this.comboStep()) return;
    // tự đổi tướng: sắp gục thì lui, hoặc người khác đã đầy năng lượng
    if (this.swapCd <= 0 && !this.combo) {
      const now = this.active(this.P), low = now.hp / now.max < 0.25;
      const i = this.P.units.findIndex(u => u !== now && u.hp > 0 && (low ? u.hp / u.max > 0.55 : u.energy >= 100 && now.energy < 35 && u.hp / u.max > 0.4));
      if (i >= 0) this.swapTo(i);
    }
    const board = this.P.board, hero = this.active(this.P), mode = S.autoSkill || 0;
    const skill = mode ? (this.canUse(hero, mode) ? mode : 0) : this.chooseSkill(this.P, hero, 3, 3);
    if (skill && this.cast(this.P, hero, skill)) return;
    // auto của người chơi: luôn ưu tiên ghép 5 ô thẳng hàng để tạo ô đa sắc, rồi tới ô nổ / ô xóa hàng
    const moves = board.findMoves(this.weightsFor(this.P, hero), 3, { r: 200, x: 30, h: 15, c: 260 });   // c: ghép kết hợp ô đặc biệt (đa sắc + nổ/xóa hàng) luôn ưu tiên nhất
    if (moves.length) board.run(() => board.play(moves[0]));
  }

  /* ----- Vòng lặp ----- */
  tick(dt) {
    if (this.over || this.paused) return;
    if (this.time <= BALANCE.frenzyAfter && this.time + dt > BALANCE.frenzyAfter) FX.banner('Linh khí bạo tẩu — sát thương tăng, hồi máu giảm dần!', '#ff8a5a');
    this.time += dt;
    if (this.swapCd > 0) this.swapCd -= dt;
    for (const side of [this.P, this.E]) {
      side.buffs.forEach(b => { b.t -= dt; });
      side.buffs = side.buffs.filter(b => b.t > 0);
      const regen = this.buff(side, 'regen');
      for (const u of side.units) {
        if (u.hp <= 0) continue;
        if (u.woundT > 0) u.woundT -= dt;
        this.heal(side, u, (u.stats.regen + this.healBase(side, u) * (regen + (u.perks.vitality || 0) / 100)) * dt, true);
        u.energy = Math.min(EN_MAX, u.energy + u.stats.enRegen * dt);
        if (u.cd) for (let i = 0; i < 3; i++) if (u.cd[i] > 0) u.cd[i] = Math.max(0, u.cd[i] - dt);
        if (u.sigCd > 0) u.sigCd = Math.max(0, u.sigCd - dt);
        if (u.perks.tidal && u === this.active(side)) {   // Hải Triều: mỗi 5 giây khiên 1 đòn và hồi máu
          u.tideT = (u.tideT || 0) + dt;
          if (u.tideT >= 5) { u.tideT = 0; side.shield = Math.max(side.shield, 1); this.heal(side, u, u.max * u.perks.tidal / 100, true); }
        }
      }
    }
    for (const side of [this.P, this.E]) {
      const u = this.active(side);
      for (const d of side.dots) {
        d.t -= dt; d.tick = (d.tick || 0) + dt;
        if (d.tick < 1 || u.hp <= 0) continue;
        d.tick -= 1;
        let dmg = Math.max(1, Math.round(d.dps * BALANCE.damage * (1 - Math.min(70, u.perks.tenacity || 0) / 100)));
        if (S.admin && side.player && S.god) dmg = 0;
        u.hp = Math.max(0, u.hp - dmg);
        this.log[side.player ? 'taken' : 'dealt'] += dmg;
        const [x, y] = this.pos(side, u);
        FX.text(x - 30, y, `-${fmt(dmg)}`, '#9dff6d', 17);
      }
      side.dots = side.dots.filter(d => d.t > 0);
    }
    this.checkEnd();
    if (this.over) return;
    for (const side of [this.P, this.E]) { if (side.ult > 0) side.ult -= dt; }
    for (const side of [this.P, this.E]) for (const u of side.units) { if (u.castT > 0) u.castT -= dt; if (u.hurtT > 0) u.hurtT -= dt; }
    this.faces();
    if (this.stun > 0) this.stun -= dt;
    this.root.querySelector('.battle').classList.toggle('stunned', this.stun > 0);
    this.aiTimer += dt;
    const front = this.active(this.E);
    this.aiDelay = BALANCE.moveInterval[front.rank] * (front.traits.includes('swift') ? 0.85 : 1);
    if (this.aiTimer >= this.aiDelay && !this.E.board.busy) { this.aiTimer = 0; this.aiMove(); }
    const board = this.P.board;
    this.autoTimer += dt;
    if (!board.busy) {
      this.idle += dt;
      if (this.auto) {
        if (this.stun <= 0 && this.autoTimer >= BALANCE.autoInterval) { this.autoTimer = 0; this.autoPlay(); }
      } else if (this.idle > 6 && !board.hint) board.hint = board.findMoves()[0] || null;
    } else this.idle = 0;
    this.updateUI();
  }

  /** Chỉ số đang có hiệu lực của người ra trận (đã tính buff). */
  statsHTML(side, u) {
    const st = u.stats, pct = v => Math.round(v) + '%';
    const rows = [
      ['atk', 'Công', fmt(st.atk * (1 + this.buff(side, 'atk')))], ['armor', 'Giáp', fmt(st.armor * (1 + this.buff(side, 'armor')))],
      ['pen', 'Xuyên', fmt(st.pen) + (this.penBuff(side) ? ` +${Math.round(this.penBuff(side) * 100)}%` : '')],
      ['crit', 'Chí mạng', pct(Math.min(100, st.crit + this.buff(side, 'crit') * 100))], ['critDmg', 'ST CM', pct(st.critDmg)],
      ['regen', 'Hồi/s', fmt(st.regen)], ['enRegen', '☯/s', st.enRegen.toFixed(1)], ['lifesteal', 'Hút máu', pct(st.lifesteal || 0)],
      ['dodge', 'Né', pct(st.dodge || 0)], ['reduce', 'Giảm ST', pct(st.reduce || 0)], ['skill', 'ST chiêu', '+' + pct(st.skill || 0)],
    ];
    return rows.map(([, label, value]) => `<span>${label}<b>${value}</b></span>`).join('')
      + (u.sig ? `<p>☠ <b>${u.sig.name}</b> (☯${this.sigCost(u)}): ${u.sig.desc}</p>` : '')
      + (u.traits || []).map(id => `<p>✦ ${PASSIVES[id].name}: ${PASSIVES[id].desc}</p>`).join('')
      + Object.entries(u.perks).map(([id, v]) => `<p class="perk">❖ ${perkText(id, +v.toFixed(1))}</p>`).join('');
  }

  updateUI() {
    if (!this.root.querySelector('.battle')) return;
    for (const [k, side] of [['P', this.P], ['E', this.E]]) {
      const sel = this.active(side);
      side.units.forEach((u, i) => {
        const el = this.cards[k][i];
        el.classList.toggle('dead', u.hp <= 0);
        el.classList.toggle('sel', u === sel);
        el.classList.toggle('waiting', u !== sel && u.hp > 0);
        el.querySelector('.hp i').style.width = `${u.hp / u.max * 100}%`;
        el.querySelector('.hp span').textContent = `${fmt(Math.ceil(u.hp))} / ${fmt(u.max)}`;
        el.querySelector('.en i').style.width = `${u.energy / EN_MAX * 100}%`;
        el.querySelector('.en span').textContent = `☯ ${Math.floor(u.energy)}`;
        el.classList.toggle('shielded', side.shield > 0 && u.hp > 0);
      });
      const names = { dodge: '💨 Né đòn', pen: '🗡 Xuyên giáp', armor: '🛡 Giáp', atk: '⚔ Sát thương', crit: '💥 Chí mạng', regen: '💚 Hồi máu' };
      const sum = {};
      side.buffs.forEach(b => { const s = sum[b.k] || (sum[b.k] = { t: 0 }); s.t = Math.max(s.t, b.t); });
      let html = Object.entries(sum).map(([bk, s]) => { const v = Math.round((bk === 'pen' ? this.penBuff(side) : this.buff(side, bk)) * 100); return `<span>${names[bk]} ${v >= 0 ? '+' : ''}${v}% · ${Math.ceil(s.t)}s</span>`; }).join('');
      if (side.shield) html += `<span>🔮 Khiên x${side.shield}</span>`;
      if (side.dots.length) html += `<span>☠ Trúng độc</span>`;
      if (side.empower) html += `<span>🔥 Cường hóa x${side.empower}</span>`;
      const box = this.root.querySelector(`#buff${k}`);
      if (box.innerHTML !== html) box.innerHTML = html;
      const stats = this.statsHTML(side, sel), statBox = this.root.querySelector(`#stat${k}`);
      if (statBox.innerHTML !== stats) statBox.innerHTML = stats;
    }
    const hero = this.active(this.P);
    const box = this.root.querySelector('#skills');
    if (box.dataset.hero !== hero.id) {
      box.dataset.hero = hero.id;
      box.innerHTML = SKILLS[kitOf(hero)].map((s, i) => `
        <button class="skill el-${hero.el}" data-lv="${i + 1}" title="${(skillDesc(s).replace(/<[^>]+>/g, '') + '\n' + skillStats(s, i + 1, hero.stats, hero.level).join('\n')).replace(/"/g, '&quot;')}">
          <kbd>${i + 1}</kbd>${ico(kitOf(hero) + (i + 1), 'skill-ico')}<b>${s.name}</b><em>☯ ${SKILL_COST[i]} · ⏱${SKILL_CD[i]}s</em><small>${skillDesc(s)}</small><span class="cdt"></span>
        </button>`).join('');
    }
    const sealed = this.rule && this.rule.type === 'noskill';
    [...box.children].forEach((b, i) => {
      const cd = (hero.cd && hero.cd[i]) || 0, t = b.querySelector('.cdt');
      b.classList.toggle('ready', !sealed && this.canUse(hero, i + 1)); b.classList.toggle('sealed', !!sealed); b.classList.toggle('cooling', cd > 0);
      const txt = cd > 0 ? (cd < 1 ? cd.toFixed(1) : Math.ceil(cd)) + 's' : '';
      if (t && t.textContent !== txt) t.textContent = txt;
      b.style.setProperty('--cdp', cd > 0 ? `${cd / SKILL_CD[i] * 100}%` : '0%');
    });
    this.root.querySelector('#goal').textContent = this.goalText();
    this.root.querySelector('#lootG').textContent = fmt(this.loot.gold);
    this.root.querySelector('#lootE').textContent = fmt(this.loot.exp);
    this.root.querySelector('#aiBar').style.width = `${Math.max(0, Math.min(1, this.aiTimer / this.aiDelay)) * 100}%`;
  }

  draw(dt, time) {
    if (!this.P.board || !this.E.board) return;
    this.P.board.draw(dt, time);
    this.E.board.draw(dt, time);
  }

  goalText() {
    const r = this.rule;
    if (!r) return '';
    const left = Math.max(0, Math.ceil(r.time - this.time));
    if (r.type === 'survive') return `🛡 Trụ thêm ${left}s`;
    if (r.type === 'timed') return `⏳ Hạ địch trong ${left}s`;
    if (r.type === 'collect') return `🎯 Thu thập ${Math.min(this.collected, r.need)}/${r.need} ô ${r.tile === TILE.GOLD ? 'vàng' : 'cổ thư'}`;
    return '🚫 Phong ấn: không dùng được kỹ năng';
  }

  checkEnd() {
    if (this.over) return;
    const r = this.rule;
    const lose = !this.alive(this.P) || (!!r && r.type === 'timed' && this.time >= r.time && this.alive(this.E));
    const win = !lose && (!this.alive(this.E) || (!!r && ((r.type === 'survive' && this.time >= r.time) || (r.type === 'collect' && this.collected >= r.need))));
    if (!win && !lose) return;
    this.over = true;
    clearInterval(this.timer);
    this.winner = lose ? this.E : this.P;
    this.faces();
    FX.banner(lose ? 'THẤT BẠI' : 'CHIẾN THẮNG', lose ? '#ff5d6c' : '#ffd778');
    (lose ? SFX.lose : SFX.win).call(SFX);
    setTimeout(() => {
      if (Battle.cur !== this) return;
      this.destroy();
      this.onEnd(!lose, false);
    }, 1400);
  }
}
