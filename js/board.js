'use strict';
/* ===== BÀN CỜ 10x10: ghép, ô đặc biệt, nổ, rơi, gợi ý nước đi =====
   Ô đặc biệt (tile.s): 'h' xóa hàng ngang, 'v' xóa hàng dọc, 'x' nổ 3x3, 'r' đa sắc.
   Ô đỏ (tile.red): kiếm/tim đỏ, mạnh hơn và nổ 3x3. */

const N = 10;
const CELL = 60;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const key = (r, c) => r * N + c;
const inside = (r, c) => r >= 0 && r < N && c >= 0 && c < N;
let tileSeq = 1;

const halos = new Map();
function haloSprite(color) {
  let c = halos.get(color);
  if (c) return c;
  c = document.createElement('canvas'); c.width = c.height = 80;
  const g = c.getContext('2d'), gr = g.createRadialGradient(40, 40, 5, 40, 40, 40);
  gr.addColorStop(0, color); gr.addColorStop(1, 'transparent'); g.fillStyle = gr; g.fillRect(0, 0, 80, 80);
  halos.set(color, c);
  keepSprite(halos, color, c);
  return c;
}
class Board {
  /** onTally(tally, ctx): nhận kết quả mỗi đợt ô bị ăn. */
  constructor(canvas, onTally) {
    this.cv = canvas;
    canvas.width = canvas.height = N * CELL;
    this.g = canvas.getContext('2d');
    this.onTally = onTally;
    this.dying = [];
    this.chain = Promise.resolve();
    this.pending = 0;
    this.dead = false;
    this.selected = null;
    this.hint = null;
    this.fill();
  }
  get busy() { return this.pending > 0; }
  /** Xếp hàng các hành động để bàn cờ không bị xử lý chồng nhau. */
  run(fn) {
    this.pending++;
    this.chain = this.chain
      .then(() => (this.dead ? null : fn()))
      .catch(e => console.error(e))
      .finally(() => { this.pending--; });
    return this.chain;
  }

  newTile(r, c, fromRow = r) {
    const t = rnd(5);
    return { id: tileSeq++, t, s: null, red: (t === TILE.SWORD || t === TILE.HEART) && Math.random() < 0.07, x: c, y: fromRow, vy: 0, born: 0 };
  }
  fill() {
    this.cells = Array.from({ length: N }, () => Array(N));
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      let tile;
      do { tile = this.newTile(r, c); } while (
        (c >= 2 && this.cells[r][c - 1].t === tile.t && this.cells[r][c - 2].t === tile.t) ||
        (r >= 2 && this.cells[r - 1][c].t === tile.t && this.cells[r - 2][c].t === tile.t));
      tile.y = r - N - Math.random();
      this.cells[r][c] = tile;
    }
    if (!this.findMoves().length) this.fill();
  }

  matchType(r, c) { const t = this.cells[r][c]; return !t || t.s === 'r' ? -1 : t.t; }

  /** Gom các dãy >= 3 cùng loại giao nhau hoặc nằm sát nhau thành từng nhóm. */
  findGroups() {
    const runs = [];
    for (const dir of ['h', 'v']) {
      for (let a = 0; a < N; a++) {
        let start = 0;
        const at = b => (dir === 'h' ? [a, b] : [b, a]);
        for (let b = 1; b <= N; b++) {
          const type = this.matchType(...at(start));
          if (b < N && type >= 0 && this.matchType(...at(b)) === type) continue;
          if (b - start >= 3 && type >= 0) {
            const cells = [];
            for (let k = start; k < b; k++) cells.push(key(...at(k)));
            runs.push({ type, dir, cells });
          }
          start = b;
        }
      }
    }
    const groups = [];
    for (const run of runs) {
      const near = k => [k, k - N, k + N, k % N ? k - 1 : -1, k % N < N - 1 ? k + 1 : -1];
      const hit = groups.filter(g => g.type === run.type && run.cells.some(k => near(k).some(n => g.cells.has(n))));
      const g = { type: run.type, cells: new Set(run.cells), runs: [run] };
      for (const o of hit) {
        o.cells.forEach(k => g.cells.add(k));
        g.runs.push(...o.runs);
        groups.splice(groups.indexOf(o), 1);
      }
      groups.push(g);
    }
    return groups;
  }

  /** Xác định ô đặc biệt được tạo ra từ một nhóm. */
  specialFor(group, prefer) {
    const longest = group.runs.reduce((a, b) => (b.cells.length > a.cells.length ? b : a));
    let s = null;
    if (longest.cells.length >= 5) s = 'r';
    else if (group.cells.size >= 5) s = 'x';
    else if (longest.cells.length === 4) s = longest.dir;
    if (!s) return null;
    let at = prefer.find(k => group.cells.has(k));
    if (at === undefined) {
      const cross = group.runs.length > 1 && group.runs[0].cells.find(k => group.runs.slice(1).some(r => r.cells.includes(k)));
      at = cross || longest.cells[Math.floor(longest.cells.length / 2)];
    }
    return { s, at, type: group.type };
  }

  screenPos(r, c) {
    const rc = this.cv.getBoundingClientRect(), w = rc.width / N;
    return [rc.left + (c + 0.5) * w, rc.top + (r + 0.5) * w, w];
  }

  /**
   * Ăn một tập ô, kích hoạt dây chuyền các ô đặc biệt, trả thưởng rồi cho ô rơi.
   * ctx: { combo, critBonus, source }
   */
  async clear(initial, ctx = {}, creations = []) {
    const marked = new Set();
    const queue = [];
    const mark = (r, c) => {
      if (!inside(r, c) || !this.cells[r][c]) return;
      const k = key(r, c);
      if (!marked.has(k)) { marked.add(k); queue.push(k); }
    };
    initial.forEach(k => mark(Math.floor(k / N), k % N));
    let exploded = false;

    while (queue.length) {
      const k = queue.shift(), r = Math.floor(k / N), c = k % N, t = this.cells[r][c];
      const [x, y, w] = this.screenPos(r, c);
      if (t.s === 'h') { for (let i = 0; i < N; i++) mark(r, i); FX.beam(this.screenPos(r, 0)[0], y, this.screenPos(r, N - 1)[0], y, TILE_COLORS[t.t], w * .6); exploded = true; }
      if (t.s === 'v') { for (let i = 0; i < N; i++) mark(i, c); FX.beam(x, this.screenPos(0, c)[1], x, this.screenPos(N - 1, c)[1], TILE_COLORS[t.t], w * .6); exploded = true; }
      if (t.s === 'x') {
        for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) mark(r + dr, c + dc);
        FX.ring(x, y, TILE_COLORS[t.t], w * 2.4); FX.burst(x, y, '#ffe36b', 14, 240, 4); exploded = true;
      }
      if (t.s === 'r') {
        for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (this.cells[i][j] && this.cells[i][j].t === t.t) { mark(i, j); FX.bolt([[x, y], this.screenPos(i, j).slice(0, 2)], TILE_COLORS[t.t], 0.35, 2); }
        exploded = true;
      }
      if (t.red) {
        for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) mark(r + dr, c + dc);
        FX.ring(x, y, '#ff4030', w * 2.4); FX.burst(x, y, '#ffb040', 18, 260, 4); exploded = true;
      }
    }

    const tally = { count: [0, 0, 0, 0, 0], red: [0, 0, 0, 0, 0], total: marked.size, from: null };
    let sx = 0, sy = 0;
    for (const k of marked) {
      const r = Math.floor(k / N), c = k % N, t = this.cells[r][c];
      (t.red ? tally.red : tally.count)[t.t]++;
      const [x, y] = this.screenPos(r, c);
      sx += x; sy += y;
      FX.burst(x, y, TILE_COLORS[t.t], marked.size > 30 ? 3 : 7, 130);
      this.dying.push({ tile: t, r, c, age: 0 });
      this.cells[r][c] = null;
    }
    for (const cr of creations) {
      const r = Math.floor(cr.at / N), c = cr.at % N;
      if (this.cells[r][c]) continue;
      this.cells[r][c] = { id: tileSeq++, t: cr.type, s: cr.s, red: false, x: c, y: r, vy: 0, born: 1 };
    }
    if (!marked.size) return;
    tally.from = [sx / marked.size, sy / marked.size];
    if (exploded) { SFX.boom(); FX.quake(7); } else SFX.match(ctx.combo || 1);
    this.onTally(tally, ctx);
    // ô bị chiêu phá: rơi nhanh hơn để chiêu kết thúc gọn
    await sleep(ctx.cast ? 60 : 170);
    this.collapse();
    await sleep(ctx.cast ? 100 : 230);
  }

  collapse() {
    for (let c = 0; c < N; c++) {
      let write = N - 1;
      for (let r = N - 1; r >= 0; r--) {
        const t = this.cells[r][c];
        if (!t) continue;
        if (write !== r) { this.cells[write][c] = t; this.cells[r][c] = null; }
        write--;
      }
      const missing = write + 1;
      for (let r = write; r >= 0; r--) this.cells[r][c] = this.newTile(r, c, r - missing - 0.3);
    }
  }

  /** Xử lý ghép liên hoàn cho tới khi bàn cờ ổn định. */
  async resolve(prefer = [], ctx = {}) {
    let combo = ctx.combo || 1;
    while (!this.dead) {
      const groups = this.findGroups();
      if (!groups.length) break;
      const cells = new Set(), creations = [];
      for (const g of groups) {
        g.cells.forEach(k => cells.add(k));
        const sp = this.specialFor(g, prefer);
        if (sp) creations.push(sp);
        if (sp && sp.s === 'r' && this.isPlayer) typeof track === 'function' && track('rainbow');
      }
      await this.clear(cells, { ...ctx, combo }, creations);
      combo++;
      prefer = [];
    }
    if (!this.dead && !this.findMoves().length) {
      this.fill();
      const [x, y] = this.screenPos(5, 5);
      FX.text(x, y, 'Xáo bàn cờ!', '#ffe7a0', 28);
      await sleep(500);
    }
  }

  swapCells(a, b) {
    const [ar, ac] = a, [br, bc] = b;
    [this.cells[ar][ac], this.cells[br][bc]] = [this.cells[br][bc], this.cells[ar][ac]];
  }

  /** Người chơi/AI vuốt 2 ô kề nhau. Trả về true nếu là nước đi hợp lệ. */
  async swap(a, b) {
    const A = this.cells[a[0]][a[1]], B = this.cells[b[0]][b[1]];
    if (!A || !B || Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) !== 1) return false;
    this.swapCells(a, b);
    // sau khi đổi: A nằm ở b, B nằm ở a
    const ka = key(...a), kb = key(...b);

    if (A.s === 'r' || B.s === 'r') {
      await sleep(150);
      await this.rainbow(A.s === 'r' ? [A, kb, B, ka] : [B, ka, A, kb]);
    } else if (A.s && B.s) {
      await sleep(150);
      await this.comboSpecial(A, B, b, ka, kb);
    } else {
      await sleep(160);
      if (!this.findGroups().length) { this.swapCells(a, b); await sleep(160); return false; }
      await this.resolve([kb, ka]);
      return true;
    }
    await this.resolve([], { combo: 2 });
    return true;
  }

  /** Đa sắc + ô bất kỳ. */
  async rainbow([rb, rbKey, other, otherKey]) {
    const all = [];
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) all.push([r, c, this.cells[r][c]]);
    const from = this.screenPos(Math.floor(rbKey / N), rbKey % N);
    const cells = [rbKey, otherKey];
    rb.s = null;
    FX.ring(from[0], from[1], '#fff', 140, 0.7);
    if (other.s === 'r') {
      other.s = null;
      all.forEach(([r, c]) => cells.push(key(r, c)));
      FX.flash('#fff', 0.8); FX.quake(18);
    } else {
      const special = other.s;
      for (const [r, c, t] of all) {
        if (!t || t.t !== other.t || t === rb) continue;
        if (special && t.s !== 'r') t.s = special === 'x' ? 'x' : pick(['h', 'v']);
        cells.push(key(r, c));
        FX.bolt([from.slice(0, 2), this.screenPos(r, c).slice(0, 2)], TILE_COLORS[other.t], 0.6, 3);
      }
      await sleep(special ? 450 : 280);
    }
    await this.clear(cells, { combo: 1, critBonus: 0.25 });
  }

  /** Ghép 2 ô đặc biệt (xóa hàng / nổ). */
  async comboSpecial(A, B, [r, c], ka, kb) {
    const cells = new Set([ka, kb]);
    const hasX = A.s === 'x' || B.s === 'x', both = A.s === 'x' && B.s === 'x';
    A.s = B.s = null;
    const [x, y, w] = this.screenPos(r, c);
    if (both) {
      for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) if (inside(r + i, c + j)) cells.add(key(r + i, c + j));
      FX.ring(x, y, '#ffd860', w * 4);
    } else {
      const wide = hasX ? 1 : 0;
      for (let d = -wide; d <= wide; d++) for (let i = 0; i < N; i++) {
        if (inside(r + d, i)) cells.add(key(r + d, i));
        if (inside(i, c + d)) cells.add(key(i, c + d));
      }
      const l = this.screenPos(r, 0), rr = this.screenPos(r, N - 1), t = this.screenPos(0, c), b = this.screenPos(N - 1, c);
      FX.beam(l[0], y, rr[0], y, '#ffe27a', w * (1 + wide * 2));
      FX.beam(x, t[1], x, b[1], '#ffe27a', w * (1 + wide * 2));
    }
    FX.quake(12);
    await this.clear(cells, { combo: 1, critBonus: 0.15 });
  }

  /** Nhấn vào ô xóa hàng / ô nổ để kích hoạt. */
  async activate(r, c) {
    const t = this.cells[r][c];
    if (!t || !['h', 'v', 'x'].includes(t.s)) return;
    await this.clear([key(r, c)], { combo: 1 });
    await this.resolve([], { combo: 2 });
  }

  /* ----- AI / gợi ý ----- */
  /** Điểm các dãy đang khớp trên lưới loại ô (-1 = trống/chưa biết); xóa chúng và cho ô rơi. */
  static cascade(grid, weights) {
    const gone = new Set();
    let score = 0;
    for (const [dr, dc] of [[0, 1], [1, 0]]) for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const t = grid[r][c];
      if (t < 0 || (inside(r - dr, c - dc) && grid[r - dr][c - dc] === t)) continue;
      let len = 1;
      while (inside(r + dr * len, c + dc * len) && grid[r + dr * len][c + dc * len] === t) len++;
      if (len < 3) continue;
      score += (len + (len >= 5 ? 14 : len === 4 ? 5 : 0)) * weights[t];
      for (let i = 0; i < len; i++) gone.add(key(r + dr * i, c + dc * i));
    }
    if (!gone.size) return 0;
    gone.forEach(k => { grid[Math.floor(k / N)][k % N] = -1; });
    for (let c = 0; c < N; c++) {
      let write = N - 1;
      for (let r = N - 1; r >= 0; r--) if (grid[r][c] >= 0) { const v = grid[r][c]; grid[r][c] = -1; grid[write--][c] = v; }
    }
    return score;
  }

  /** Các nước đi, tốt nhất đứng đầu. deep: số đợt liên hoàn nhìn trước. */
  /** bonus: điểm cộng thẳng khi nước đi tạo ra ô đặc biệt ({ r: đa sắc, x: ô nổ, h: ô xóa hàng }) — dùng cho auto của người chơi. */
  findMoves(weights = [1, 1, 1, 1, 1], deep = 0, bonus = null) {
    const moves = [];
    const worth = t => weights[t];
    // giá trị một vùng sẽ bị quét (ô tim đỏ tính gấp 3, ô đặc biệt bị cuốn theo cộng thêm vì nổ dây chuyền)
    const cellVal = (i, j) => { const x = this.cells[i][j]; return worth(x.t) * (x.red ? 3 : 1) + (x.s ? 4 : 0); };
    const zone = f => { let v = 0; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (f(i, j)) v += cellVal(i, j); return v; };
    const zoneOf = set => { let v = 0; set.forEach(k => { v += cellVal(Math.floor(k / N), k % N); }); return v; };
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const t = this.cells[r][c];
      if (['h', 'v', 'x'].includes(t.s)) {
        // ô đặc biệt: đếm đúng những ô nó sẽ quét
        let v = 0;
        for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
          const hit = t.s === 'h' ? i === r : t.s === 'v' ? j === c : Math.abs(i - r) <= 1 && Math.abs(j - c) <= 1;
          if (hit) v += worth(this.cells[i][j].t) * (this.cells[i][j].red ? 3 : 1);
        }
        moves.push({ tap: [r, c], score: v * 0.8 });
      }
      for (const [dr, dc] of [[0, 1], [1, 0]]) {
        const r2 = r + dr, c2 = c + dc;
        if (!inside(r2, c2)) continue;
        const u = this.cells[r2][c2];
        const a = [r, c], b = [r2, c2];
        if (t.s === 'r' || u.s === 'r') {
          const o = t.s === 'r' ? u : t;
          if (t.s === 'r' && u.s === 'r') { moves.push({ a, b, score: zone(() => true) + 60 + (bonus && bonus.c || 0) }); continue; }
          if (o.s) {
            // đa sắc + ô nổ/xóa hàng: mọi ô cùng màu thành ô đặc biệt rồi cùng kích hoạt → dọn gần cả bàn
            const hit = new Set();
            for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (this.cells[i][j].t === o.t) {
              if (o.s === 'x') { for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) if (inside(i + di, j + dj)) hit.add(key(i + di, j + dj)); }
              else for (let k = 0; k < N; k++) hit.add(Math.random() < 0.5 ? key(i, k) : key(k, j));
            }
            moves.push({ a, b, score: zoneOf(hit) * 1.15 + 45 + (bonus && bonus.c || 0) });
          } else {
            let n = 0;
            for (const row of this.cells) for (const x of row) if (x.t === o.t) n++;
            moves.push({ a, b, score: n * 1.2 * worth(o.t) });
          }
        } else if (t.s && u.s) {
          // hai ô đặc biệt ghép nhau: nổ+nổ = vùng 5x5, có ô nổ = chữ thập dày 3, xóa hàng+xóa hàng = chữ thập
          const both = t.s === 'x' && u.s === 'x', wide = t.s === 'x' || u.s === 'x' ? 1 : 0;
          const v = both ? zone((i, j) => Math.abs(i - r2) <= 2 && Math.abs(j - c2) <= 2)
            : zone((i, j) => Math.abs(i - r2) <= wide || Math.abs(j - c2) <= wide);
          moves.push({ a, b, score: v * 1.1 + 25 + (bonus && bonus.c || 0) * 0.4 });
        } else if (t.t !== u.t) {
          this.swapCells(a, b);
          let score = 0;
          for (const g of this.findGroups()) {
            let v = g.cells.size;
            g.cells.forEach(k => { const x = this.cells[Math.floor(k / N)][k % N]; if (x.red) v += 6; if (x.s) v += 7; });
            const sp = this.specialFor(g, []);
            if (sp) v += sp.s === 'r' ? 14 : sp.s === 'x' ? 9 : 5;
            score += v * weights[g.type];
            if (sp && bonus) score += bonus[sp.s === 'r' ? 'r' : sp.s === 'x' ? 'x' : 'h'];   // ưu tiên tạo ô đặc biệt, nhất là 5 ô thẳng hàng → đa sắc
          }
          if (score && deep) {
            const grid = this.cells.map(row => row.map(x => (x.s === 'r' ? -1 : x.t)));
            Board.cascade(grid, weights);
            for (let i = 0; i < deep; i++) score += Board.cascade(grid, weights) * 0.7;
          }
          this.swapCells(a, b);
          if (score) moves.push({ a, b, score: score + Math.max(r, r2) * 0.05 });
        }
      }
    }
    return moves.sort((a, b) => b.score - a.score);
  }

  play(move) { return move.tap ? this.activate(...move.tap) : this.swap(move.a, move.b); }

  /* ----- Vẽ ----- */
  draw(dt, time) {
    const g = this.g, S_ = N * CELL;
    g.clearRect(0, 0, S_, S_);
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      g.fillStyle = (r + c) % 2 ? 'rgba(70,52,120,.42)' : 'rgba(30,22,62,.55)';
      g.fillRect(c * CELL, r * CELL, CELL, CELL);
    }
    // pháp trận xoay dưới bàn cờ
    g.save(); g.translate(S_ / 2, S_ / 2); g.scale(S_ / 660, S_ / 660); g.rotate(time * 0.06);
    g.strokeStyle = 'rgba(255,210,120,.14)'; g.lineWidth = 3;
    for (const R of [150, 235, 300]) { g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke(); }
    for (const off of [0, Math.PI / 3]) {
      g.beginPath();
      for (let i = 0; i < 3; i++) { const a = off + i * Math.PI * 2 / 3; g.lineTo(Math.cos(a) * 235, Math.sin(a) * 235); }
      g.closePath(); g.stroke();
    }
    g.fillStyle = 'rgba(255,210,120,.2)'; g.font = '34px serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    '乾兌離震巽坎艮坤'.split('').forEach((ch, i) => { const a = i * Math.PI / 4; g.fillText(ch, Math.cos(a) * 268, Math.sin(a) * 268); });
    g.restore();

    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const t = this.cells[r][c];
      if (!t) continue;
      if (t.y < r) { t.vy = Math.min(40, t.vy + 110 * dt); t.y = Math.min(r, t.y + t.vy * dt); } else { t.vy = 0; t.y += (r - t.y) * Math.min(1, dt * 18); }
      t.x += (c - t.x) * Math.min(1, dt * 18);
      if (t.born) t.born = Math.max(0, t.born - dt * 3);
      this.drawTile(t, (t.x + .5) * CELL, (t.y + .5) * CELL, 1 + t.born * 0.6, time);
    }
    this.dying = this.dying.filter(d => (d.age += dt) < 0.22);
    for (const d of this.dying) {
      const p = d.age / 0.22;
      g.globalAlpha = 1 - p;
      this.drawTile(d.tile, (d.c + .5) * CELL, (d.r + .5) * CELL, 1 + p * 0.5, time);
      g.globalAlpha = 1;
    }
    const outline = (cell, color) => {
      g.strokeStyle = color; g.lineWidth = 4;
      g.strokeRect(cell[1] * CELL + 3, cell[0] * CELL + 3, CELL - 6, CELL - 6);
    };
    if (this.selected) outline(this.selected, '#fff3a8');
    if (this.hint) {
      const a = `rgba(255,255,255,${0.35 + 0.35 * Math.sin(time * 7)})`;
      if (this.hint.tap) outline(this.hint.tap, a); else { outline(this.hint.a, a); outline(this.hint.b, a); }
    }
  }

  drawTile(t, x, y, scale, time) {
    const g = this.g, size = CELL * 0.92 * scale;
    g.save(); g.translate(x, y);
    if (t.red || t.s) {
      const color = t.red ? '#ff3b20' : t.s === 'r' ? `hsl(${(time * 160 + t.id * 40) % 360},100%,65%)` : '#fff2a0';
      const pulse = 0.55 + 0.45 * Math.sin(time * 5 + t.id);
      g.globalAlpha *= 0.5 + pulse * .5;
      if (t.s === 'r') { const gr = g.createRadialGradient(0, 0, 8, 0, 0, CELL * .62); gr.addColorStop(0, color); gr.addColorStop(1, 'transparent'); g.fillStyle = gr; g.fillRect(-CELL * .6, -CELL * .6, CELL * 1.2, CELL * 1.2); }
      else g.drawImage(haloSprite(color), -CELL * .62, -CELL * .62, CELL * 1.24, CELL * 1.24);   // vầng sáng vẽ sẵn, đỡ tốn mỗi khung
      g.globalAlpha /= 0.5 + pulse * .5;
    }
    if (t.s === 'r') {
      for (let i = 0; i < 12; i++) {
        g.fillStyle = `hsl(${(i * 30 + time * 120) % 360},95%,60%)`;
        g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, size * .5, i * Math.PI / 6, (i + 1.05) * Math.PI / 6); g.fill();
      }
      g.drawImage(sprites[t.t], -size * .32, -size * .32, size * .64, size * .64);
      g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, size * .5, 0, 7); g.stroke();
    } else {
      g.drawImage(sprites[t.t + (t.red ? 'r' : '')], -size / 2, -size / 2, size, size);
    }
    if (t.s === 'h' || t.s === 'v' || t.s === 'x') {
      g.fillStyle = '#fff'; g.strokeStyle = '#5a2b00'; g.lineWidth = 2.5;
      const arrow = ang => {
        g.save(); g.rotate(ang);
        g.beginPath(); g.moveTo(size * .52, 0); g.lineTo(size * .32, -9); g.lineTo(size * .32, 9); g.closePath(); g.stroke(); g.fill();
        g.restore();
      };
      if (t.s === 'h') { arrow(0); arrow(Math.PI); }
      if (t.s === 'v') { arrow(Math.PI / 2); arrow(-Math.PI / 2); }
      if (t.s === 'x') {
        // khung 3x3 và tia nổ để phân biệt với ô xóa hàng
        g.strokeStyle = '#ffe36b'; g.lineWidth = 3; g.strokeRect(-size * .47, -size * .47, size * .94, size * .94);
        g.rotate(time * 1.6);
        g.beginPath();
        for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, rr = i % 2 ? size * .36 : size * .52; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
        g.closePath(); g.stroke();
      }
    }
    g.restore();
  }
}
