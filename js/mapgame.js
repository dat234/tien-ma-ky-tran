'use strict';
/* ===== BẢN ĐỒ LÀ MÀN HÌNH CHÍNH =====
   Nhân vật là chấm nhỏ đi trên đường. Bấm vào làng, địa danh nhiệm vụ, điểm khám phá, thành thị hay một chỗ bất kỳ để đi tới.
   Sương mù che chỗ chưa khám phá; tiến triển cốt truyện mở dần từ một tỉnh → vùng → đất nước → châu lục → thế giới.
   Thời tiết, ngày đêm, địa lợi của từng vùng tác động lên trận đánh. */

const POI_TYPES = {
  cave: { name: 'Hang động', icon: '🕳', color: '#7a5a3a' }, ruin: { name: 'Di tích', icon: '🏛', color: '#b8a070' }, city: { name: 'Thành thị', icon: '🏯', color: '#e0503a' },
  realm: { name: 'Bí cảnh', icon: '🌀', color: '#8a5aff' }, volcano: { name: 'Núi lửa', icon: '🌋', color: '#ff6a1f' }, ice: { name: 'Băng địa', icon: '❄', color: '#7fd8ff' },
  temple: { name: 'Đền chùa', icon: '⛩', color: '#d84a4a' }, peak: { name: 'Đỉnh núi', icon: '🏔', color: '#8a9aa8' }, lake: { name: 'Hồ nước', icon: '💧', color: '#3a9ae0' },
  desert: { name: 'Hoang mạc', icon: '🏜', color: '#d8a850' }, vein: { name: 'Linh mạch', icon: '💠', color: '#30d0b0' }, gate: { name: 'Thiên môn', icon: '⛩', color: '#f0c040' },
};
const PLACE_ICON = { village: '🏘', cave: '🕳', lake: '💧', forest: '🌲', mountain: '⛰', ruins: '🏛', tower: '🗼', temple: '⛩', grave: '🪦', lair: '☠' };
const TERRAIN_EL = { bamboo: 'wood', forest: 'wood', volcano: 'fire', snow: 'ice', storm: 'thunder', desert: 'earth', ocean: 'water', castle: 'metal', heaven: 'light', demon: 'dark' };
const WORLD_CITIES = [
  ['Trường An', 108.94, 34.27], ['Lạc Dương', 112.45, 34.62], ['Yên Kinh', 116.4, 39.9], ['Kim Lăng', 118.8, 32.05], ['Hàng Châu', 120.16, 30.27], ['Thành Đô', 104.07, 30.66], ['Quảng Châu', 113.26, 23.13],
  ['Tương Dương', 112.14, 32.04], ['Đôn Hoàng', 94.66, 40.14], ['Côn Minh', 102.71, 25.04], ['La Ta', 91.11, 29.65], ['Sơ Lặc', 75.99, 39.47], ['Tát Mã Nhĩ Hãn', 66.97, 39.65], ['Bát Đạt', 44.36, 33.31],
  ['Đông La Mã Thành', 28.97, 41.01], ['Thánh Đô Roma', 12.5, 41.9], ['Lutetia', 2.35, 48.85], ['Londinium', -0.12, 51.5], ['Vindobona', 16.37, 48.21], ['Kiev', 30.52, 50.45], ['Novgorod', 31.27, 58.52],
  ['Mátxcơva', 37.62, 55.75], ['Cai Ro', 31.24, 30.04], ['Thiên Trúc Kinh', 77.2, 28.61], ['Ayutthaya', 100.57, 14.35], ['Ngô Ca', 103.86, 13.36], ['Bình An Kinh', 135.77, 35.01], ['Khánh Châu', 129.21, 35.86],
  ['Malacca', 102.25, 2.2], ['Trảo Oa', 112.4, -7.5], ['Lữ Tống Thành', 120.98, 14.6], ['Hòa Lâm', 102.83, 47.2], ['Isfahan', 51.67, 32.65], ['Tenochtitlan', -99.13, 19.43], ['Cusco', -71.97, -13.53],
  ['Timbuktu', -3.0, 16.77], ['Đại Zimbabwe', 30.93, -20.27], ['Aksum', 38.72, 14.12], ['Cahokia', -90.06, 38.66], ['Tân Pháp Thành', -71.2, 46.8], ['Cảng Nam Hải', 151.2, -33.87], ['Viêng Chăn', 102.6, 17.97],
  ['Luang Prabang', 102.13, 19.88], ['Pagan', 94.86, 21.17], ['Toledo', -4.02, 39.86], ['Uppsala', 17.64, 59.86], ['Carthage', 10.32, 36.85], ['Alexandria', 29.92, 31.2], ['Damascus', 36.29, 33.51],
  ['Lâm Ấp Thành', 109.0, 13.8], ['Champa Vijaya', 109.15, 13.9], ['Lý Nhân Phủ', 106.05, 20.55],
];
const VN_TOWN = { 'Hà Nội': 'Thăng Long', 'TP Hồ Chí Minh': 'Gia Định', 'Thừa Thiên Huế': 'Phú Xuân', 'Nam Định': 'Thiên Trường', 'Bà Rịa – Vũng Tàu': 'Vũng Tàu', 'Ninh Bình': 'Trường Yên', 'Quảng Nam': 'Hội An Trấn', 'Bình Định': 'Đồ Bàn', 'Khánh Hòa': 'Diên Khánh', 'Thanh Hóa': 'Tây Đô', 'Đồng Nai': 'Biên Hòa' };

/* ===== ĐỒ THỊ ĐƯỜNG ĐI ===== */
const MG = { built: [false, false, false], nodes: [[], [], []], byId: {}, adj: {}, spots: {} };
/** Vị trí làng (hub) và 10 địa danh nhiệm vụ của một vùng, rải quanh làng, nằm trên đất liền. */
function areaSpots(id) {
  if (MG.spots[id]) return MG.spots[id];
  const L = AREA_LOC[id], R = L.R, hub = L.hub || nearLand(R, L.u, L.v, L.r * 0.08), base = hashI(id, 0, 99) * Math.PI * 2, spots = [];
  for (let i = 0; i < 10; i++) {
    let best = null;
    for (let t = 0; t < 46 && !best; t++) {
      const a = base + (i / 10) * Math.PI * 2 + (hashI(id, i, t) - 0.5) * 1.1, d = L.r * (i === 9 ? 0.95 : 0.35 + 0.55 * hashI(id, i, t + 50)) * (1 + t * 0.025);
      const u = hub[0] + Math.cos(a) * d, v = hub[1] + Math.sin(a) * d;
      if (((L.sea && i >= 4) || isLand(R, u, v)) && spots.every(s => Math.hypot(s[0] - u, s[1] - v) > L.r * 0.2) && Math.hypot(u - hub[0], v - hub[1]) > L.r * 0.18) best = [u, v];
    }
    spots.push(best || [hub[0] + Math.cos(base + i) * L.r * 0.6, hub[1] + Math.sin(base + i) * L.r * 0.6]);
  }
  return (MG.spots[id] = { hub, spots });
}
const baseR = R => (R ? AREA_KM[R] * 0.6 : 30) / REALM_SPEC[R].km;   // bán kính khám phá cơ bản (chuẩn hoá, xấp xỉ)
function addNode(R, n) { n.R = R; MG.nodes[R].push(n); MG.byId[n.id] = n; MG.adj[n.id] = []; return n; }
function buildGraph(R) {
  if (MG.built[R]) return;
  MG.built[R] = true;
  const edges = [];
  // làng + địa danh nhiệm vụ
  for (const id of REALMS[R].areas) {
    const { hub, spots } = areaSpots(id), a = AREAS[id];
    addNode(R, { id: `h${id}`, kind: 'hub', u: hub[0], v: hub[1], name: a.village, area: id });
    spots.forEach(([u, v], i) => addNode(R, { id: `p${id}_${i}`, kind: 'place', u, v, name: PLACES[id][i], area: id, i }));
    const ids = [`h${id}`, ...spots.map((_, i) => `p${id}_${i}`)], inT = new Set([ids[0]]);
    while (inT.size < ids.length) {   // cây khung nhỏ nhất
      let best = null;
      for (const x of inT) for (const y of ids) if (!inT.has(y)) { const d = dist2(x, y); if (!best || d < best[2]) best = [x, y, d]; }
      inT.add(best[1]); edges.push([best[0], best[1], 'trail']);
    }
    for (let i = 1; i < ids.length; i++) if (hashI(id, i, 5) < 0.3) { const o = ids.filter(y => y !== ids[i]).sort((p, q) => dist2(ids[i], p) - dist2(ids[i], q))[1]; if (o) edges.push([ids[i], o, 'trail']); }
  }
  // thành thị
  const towns = [];
  if (R === 0) {
    PHAM.provinces.forEach((p, k) => towns.push(addNode(R, { id: `t0_${k}`, kind: 'town', ...uvLand(R, p.u, p.v), name: VN_TOWN[p.name] || p.name, sub: `Tỉnh ${p.name}`, minZ: 7.2 })));
    WORLD_CITIES.forEach(([name, lon, lat], k) => towns.push(addNode(R, { id: `w0_${k}`, kind: 'town', ...uvLand(R, mercU(lon), mercV(lat)), name, sub: '', minZ: inDaiViet(mercU(lon), mercV(lat)) ? 7 : 3.6 })));
  } else {
    PROC_GEO[R].cities.forEach(([name, x, y], k) => { const [u, v] = RP(x, y); towns.push(addNode(R, { id: `t${R}_${k}`, kind: 'town', ...uvLand(R, u, v), name, sub: '', minZ: 3.3 + R * 0.6 })); });
  }
  // điểm khám phá
  const pois = R === 0 ? GEO_POIS.map(([name, lon, lat, type, desc]) => [name, type, mercU(lon), mercV(lat), desc]) : PROC_GEO[R].pois.map(([name, type, x, y, desc]) => [name, type, ...RP(x, y), desc]);
  pois.forEach(([name, type, u, v, desc], k) => {
    const p = uvLand(R, u, v), minZ = R === 0 ? (inDaiViet(u, v) ? 8 : 4) : 3.6 + R * 0.7;
    addNode(R, { id: `o${R}_${k}`, kind: 'poi', ...p, name, type, desc, minZ });
  });
  // nối thành thị với nhau, với làng, với điểm khám phá
  const tw = MG.nodes[R].filter(n => n.kind === 'town');
  tw.forEach(a => { tw.filter(b => b !== a).sort((p, q) => d2n(a, p) - d2n(a, q)).slice(0, 3).forEach((b, k) => { if (k < 2 || d2n(a, b) < d2n(a, tw[0]) * 2) edges.push([a.id, b.id, landFrac(R, a, b) > 0.7 ? 'road' : seaType(R)]); }); });
  MG.nodes[R].filter(n => n.kind === 'hub').forEach(h => tw.slice().sort((p, q) => d2n(h, p) - d2n(h, q)).slice(0, 2).forEach(b => edges.push([h.id, b.id, landFrac(R, h, b) > 0.7 ? 'road' : seaType(R)])));
  const anchor = MG.nodes[R].filter(n => n.kind !== 'poi');
  MG.nodes[R].filter(n => n.kind === 'poi').forEach(p => { const b = anchor.slice().sort((x, y) => d2n(p, x) - d2n(p, y))[0]; edges.push([p.id, b.id, landFrac(R, p, b) > 0.6 ? 'trail' : seaType(R)]); });
  // làng các vùng nối liền theo thứ tự cốt truyện
  const hubs = REALMS[R].areas.map(id => MG.byId[`h${id}`]);
  for (let i = 1; i < hubs.length; i++) edges.push([hubs[i - 1].id, hubs[i].id, landFrac(R, hubs[i - 1], hubs[i]) > 0.7 ? 'road' : seaType(R)]);
  // đường biển xa của Phàm Giới
  if (R === 0) GEO_ROUTES.forEach(([type, pts], k) => {
    const uv = pts.map(LL), a = nearestNode(R, ...uv[0], n => n.kind !== 'poi'), b = nearestNode(R, ...uv[uv.length - 1], n => n.kind !== 'poi');
    edges.push([a.id, b.id, type === 'sea' ? 'sea' : 'road', [[a.u, a.v], ...uv, [b.u, b.v]]]);
  });
  // bảo đảm đồ thị liền một khối
  const comp = {}, find = x => (comp[x] === x ? x : (comp[x] = find(comp[x])));
  MG.nodes[R].forEach(n => { comp[n.id] = n.id; });
  edges.forEach(([a, b]) => { comp[find(a)] = find(b); });
  for (let guard = 0; guard < 400; guard++) {
    const groups = {};
    MG.nodes[R].forEach(n => (groups[find(n.id)] = groups[find(n.id)] || []).push(n));
    const gs = Object.values(groups);
    if (gs.length < 2) break;
    gs.sort((a, b) => b.length - a.length);
    let best = null;
    for (const a of gs[0]) for (const b of gs[1]) { const d = d2n(a, b); if (!best || d < best[2]) best = [a, b, d]; }
    edges.push([best[0].id, best[1].id, seaType(R)]); comp[find(best[0].id)] = find(best[1].id);
  }
  // đường cong tự nhiên
  MAPC.roads[R] = edges.map(([a, b, type, pts]) => {
    const A = MG.byId[a], B = MG.byId[b];
    const path = pts || roughenOpen([[A.u, A.v], [B.u, B.v]], type === 'sea' || type === 'sky' ? 2 : 3, type === 'sea' || type === 'sky' ? 0.07 : 0.11);
    const len = path.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - path[i - 1][0], p[1] - path[i - 1][1]) : 0), 0) * (type === 'sea' || type === 'sky' ? 1.25 : 1);
    MG.adj[a].push({ to: b, len, path }); MG.adj[b].push({ to: a, len, path: path.slice().reverse() });
    return { pts: path, type, box: polyBox(path) };
  });
}
const seaType = R => (R === 2 ? 'sky' : 'sea');
const dist2 = (a, b) => d2n(MG.byId[a], MG.byId[b]);
const d2n = (a, b) => (a.u - b.u) ** 2 + (a.v - b.v) ** 2;
function uvLand(R, u, v) { const [x, y] = nearLand(R, u, v, R === 0 ? 0.00004 : 0.0003); return { u: x, v: y }; }
function landFrac(R, a, b) { let k = 0; for (let i = 1; i < 10; i++) if (isLand(R, a.u + (b.u - a.u) * i / 10, a.v + (b.v - a.v) * i / 10)) k++; return k / 9; }
function nearestNode(R, u, v, ok = () => true) { let b = null, bd = 1e9; for (const n of MG.nodes[R]) { if (!ok(n)) continue; const d = (n.u - u) ** 2 + (n.v - v) ** 2; if (d < bd) { bd = d; b = n; } } return b; }
/** Đường ngắn nhất giữa hai nút (Dijkstra). Trả về danh sách điểm. */
function routeNodes(a, b) {
  if (a === b) return [];
  const dist = { [a]: 0 }, prev = {}, done = new Set(), open = [a];
  while (open.length) {
    let bi = 0; for (let i = 1; i < open.length; i++) if (dist[open[i]] < dist[open[bi]]) bi = i;
    const x = open.splice(bi, 1)[0];
    if (x === b) break;
    if (done.has(x)) continue;
    done.add(x);
    for (const e of MG.adj[x]) { const d = dist[x] + e.len; if (dist[e.to] == null || d < dist[e.to]) { dist[e.to] = d; prev[e.to] = [x, e]; open.push(e.to); } }
  }
  if (!prev[b]) return null;
  const segs = [];
  for (let x = b; x !== a; x = prev[x][0]) segs.unshift(prev[x][1].path);
  return segs.flat();
}

/* ===== TRẠNG THÁI NGƯỜI CHƠI TRÊN BẢN ĐỒ ===== */
function mapState() {
  if (!S.pos || S.pos.R == null || !REALMS[S.pos.R]) { const a = S.map != null && AREAS[S.map] ? S.map : 0; S.pos = { R: realmOf(a), id: `h${a}` }; }
  S.fogx = S.fogx || { 0: [], 1: [], 2: [] }; S.tp = S.tp || {}; S.seen = S.seen || {}; S.kn = S.kn || {}; S.disc = S.disc || {};
  if (S.map != null) S.tp[S.map] = 1;
  return S.pos;
}
function posUV(p = mapState()) {
  buildGraph(p.R);
  if (p.id && MG.byId[p.id]) { const n = MG.byId[p.id]; return [n.u, n.v]; }
  if (p.u != null) return [p.u, p.v];
  const h = MG.byId[`h${S.map || 0}`]; return [h.u, h.v];
}
const realmOpenM = R => S.admin || isAreaOpen(REALMS[R].areas[0]);

/* ----- sương mù ----- */
const PHAM_STAGES = [
  [[105.85, 20.25, 48]],
  [[105.9, 20.85, 95], [105.45, 21.05, 60]],
  [[106.6, 21.0, 80], [107.25, 21.1, 75]],
  [[104.2, 22.1, 140], [105.3, 22.3, 130], [106.3, 22.2, 110], [104.6, 21.2, 110], [105.4, 20.0, 90]],
  [[105.0, 19.0, 150], [106.2, 17.6, 130], [107.4, 16.2, 120], [108.3, 14.6, 150], [108.0, 12.8, 150], [107.2, 11.3, 150], [105.7, 10.0, 160], [109.5, 12.5, 100], [104.0, 10.2, 90]],
  [[103, 16, 500], [101, 13, 420], [112, 15, 600], [100, 21, 320]],
  [[114, 12, 800], [120, 18, 650], [98, 10, 520], [110, 5, 700], [106, 0, 600]],
  [...GEO_ROUTES[0][1].map(([lo, la]) => [lo, la, 520]), [10, 48, 1300], [0, 45, 900], [20, 45, 900], [15, 55, 900], [25, 38, 700], [33, 30, 600], [-4, 52, 600]],
  [[100, 25, 950], [95, 28, 800], [108, 30, 1200], [115, 35, 1300], [80, 25, 1500], [70, 35, 1200], [60, 40, 1200], [125, 40, 900]],
  [[90, 32, 1800], [120, 45, 1600], [50, 55, 2000], [100, 60, 2200], [45, 25, 1500], [20, 15, 2000], [135, 40, 900], [10, 62, 1200], [0, 5, 1500]],
];
let FOG_CACHE = null;
function revealCircles(R) {
  const now = performance.now();
  if (FOG_CACHE && FOG_CACHE.R === R && now - FOG_CACHE.t < 1500) return FOG_CACHE.val;   // tính lại tối đa 1,5 giây một lần
  const key = `${R}|${S.admin}|${S.fogx && S.fogx[R] && S.fogx[R].length}|${AREAS.filter(a => isAreaOpen(a.id)).length}`;
  if (FOG_CACHE && FOG_CACHE.key === key) { FOG_CACHE.t = now; FOG_CACHE.R = R; return FOG_CACHE.val; }
  let val;
  if (S.admin) val = { all: true, circles: [] };
  else {
    const out = [], open = REALMS[R].areas.filter(id => isAreaOpen(id));
    if (R === 0) open.forEach(id => (PHAM_STAGES[orderPos(id)] || []).forEach(([lo, la, km]) => { const u = mercU(lo), v = mercV(la); out.push([u, v, km / kmPerUnit(0, v)]); }));
    open.forEach((id, k) => {
      const { hub } = areaSpots(id), L = AREA_LOC[id];
      out.push([hub[0], hub[1], L.r * 3]);
      if (R && k > 0) { const p = areaSpots(open[k - 1]).hub, n = Math.ceil(Math.hypot(hub[0] - p[0], hub[1] - p[1]) / (L.r * 2.5)); for (let i = 1; i < n; i++) out.push([p[0] + (hub[0] - p[0]) * i / n, p[1] + (hub[1] - p[1]) * i / n, L.r * 2]); }
    });
    if (R && open.length) { const { hub } = areaSpots(open[0]); out.push([hub[0], hub[1], AREA_LOC[open[0]].r * 9]); }
    (S.fogx[R] || []).forEach(c => out.push(c));
    val = { all: false, circles: out };
  }
  FOG_CACHE = { key, val, R, t: now };
  return val;
}
function isRevealed(R, u, v, k = 0.8) {
  const F = revealCircles(R);
  if (F.all) return true;
  return F.circles.some(([x, y, r]) => (x - u) ** 2 + (y - v) ** 2 < (r * k) ** 2);
}
function revealAt(R, u, v, r) {
  const L = S.fogx[R] || (S.fogx[R] = []);
  if (isRevealedStrict(R, u, v, r)) return false;
  L.push([u, v, r]);
  if (L.length > 320) L.splice(0, L.length - 320);
  FOG_CACHE = null;
  return true;
}
const isRevealedStrict = (R, u, v, r) => revealCircles(R).all || revealCircles(R).circles.some(([x, y, rr]) => Math.hypot(x - u, y - v) + r * 0.6 < rr);
function revealBounds(R) {
  const F = revealCircles(R);
  if (F.all) return R ? [0, 0.12, 1, 0.88] : [0, 0.06, 1, 0.94];
  let a = 1, b = 1, c = 0, d = 0;
  F.circles.forEach(([u, v, r]) => { a = Math.min(a, u - r); b = Math.min(b, v - r); c = Math.max(c, u + r); d = Math.max(d, v + r); });
  const mu = (c - a) * 0.35 + 0.0005, mv = (d - b) * 0.35 + 0.0005;
  return [Math.max(0, a - mu), Math.max(0, b - mv), Math.min(1, c + mu), Math.min(1, d + mv)];
}
/* phần trăm đã khám phá: lấy mẫu cố định các điểm đất liền */
const DISC_PTS = [null, null, null];
function discoverPct(R) {
  if (!DISC_PTS[R]) {
    const pts = [];
    for (let k = 0; pts.length < 500 && k < 20000; k++) { const u = hashI(k, R, 1), v = R ? 0.2 + hashI(k, R, 2) * 0.6 : 0.12 + hashI(k, R, 2) * 0.72; if (isLand(R, u, v)) pts.push([u, v]); }
    DISC_PTS[R] = pts;
  }
  const F = revealCircles(R);
  if (F.all) return 100;
  return Math.round(DISC_PTS[R].filter(([u, v]) => isRevealed(R, u, v, 1)).length / DISC_PTS[R].length * 1000) / 10;
}
function checkDiscovery(R) {
  const pct = discoverPct(R), got = S.disc[R] || 0, step = Math.floor(pct / 5) * 5;
  if (step <= got) return;
  S.disc[R] = step;
  const lv = realmLv(R), res = emptyReward();
  res.gold = killGold(lv) * 25 * (step / 5); res.exp = killExp(lv) * 12 * (step / 5) * expScale(lv);
  res.stones[rollStone(lv, 'leader')] += 2 + step / 10; addTokens(res, 2 + Math.floor(step / 10));
  res.notes.push(`🧭 Đã khám phá ${step}% ${REALMS[R].name}!`);
  payOut(res); save();
  setTimeout(() => rewardScreen(res, [['Tiếp tục ▸']]), 400);
}

/* ===== THỜI TIẾT, NGÀY ĐÊM, ĐỊA LỢI ===== */
const WEATHER = {
  clear: { icon: '☀️', name: 'Nắng đẹp', el: { light: 0.08 } }, cloudy: { icon: '⛅', name: 'Nhiều mây', el: {} },
  rain: { icon: '🌧', name: 'Mưa', fx: 'rain', el: { water: 0.12, wood: 0.06, fire: -0.1 } }, storm: { icon: '⛈', name: 'Giông sét', fx: 'storm', el: { thunder: 0.15, wind: 0.08, fire: -0.05 } },
  snow: { icon: '🌨', name: 'Tuyết rơi', fx: 'snow', el: { ice: 0.15, fire: -0.08 } }, fog: { icon: '🌫', name: 'Sương mù', fx: 'fog', el: { dark: 0.12, soul: 0.12, light: -0.08 } },
  sand: { icon: '🌪', name: 'Bão cát', fx: 'sand', el: { earth: 0.15, wind: 0.1, water: -0.08 } }, heat: { icon: '🔥', name: 'Nắng gắt', fx: 'heat', el: { fire: 0.15, ice: -0.1 } },
  spirit: { icon: '✨', name: 'Linh vũ', fx: 'spirit', el: { wood: 0.1, light: 0.06 }, exp: 0.25 }, aurora: { icon: '🌌', name: 'Cực quang', fx: 'aurora', el: { astral: 0.15, light: 0.08 } },
  divine: { icon: '🌟', name: 'Thần quang', fx: 'divine', el: { light: 0.15, dark: -0.1 }, gold: 0.15 }, starfall: { icon: '☄️', name: 'Mưa sao băng', fx: 'starfall', el: { astral: 0.15, chaos: 0.1 }, exp: 0.15 },
  chaos: { icon: '🌀', name: 'Bão hỗn độn', fx: 'chaos', el: { chaos: 0.2, dark: 0.08, light: -0.06 } },
};
const CLIMATE = {   // xếp từ quang đãng tới dữ dội để thời tiết liền mảng theo không gian
  dry: [['clear', 40], ['heat', 30], ['cloudy', 5], ['sand', 25]], cold: [['clear', 20], ['aurora', 5], ['cloudy', 20], ['fog', 10], ['snow', 35], ['storm', 10]],
  wet: [['clear', 30], ['cloudy', 15], ['fog', 10], ['rain', 30], ['storm', 15]], hot: [['clear', 30], ['heat', 40], ['cloudy', 15], ['storm', 15]],
  dark: [['cloudy', 35], ['fog', 35], ['storm', 30]], holy: [['clear', 50], ['spirit', 25], ['cloudy', 25]], mild: [['clear', 40], ['cloudy', 25], ['fog', 10], ['rain', 20], ['storm', 5]],
  tien: [['clear', 30], ['spirit', 22], ['cloudy', 18], ['fog', 12], ['rain', 12], ['storm', 6]], than: [['clear', 22], ['divine', 25], ['aurora', 15], ['starfall', 15], ['storm', 10], ['chaos', 13]],
};
const BIOME_CLIMATE = { desert: 'dry', sand: 'dry', steppe: 'dry', savanna: 'hot', ice: 'cold', tundra: 'cold', taiga: 'cold', snow: 'cold', jungle: 'wet', tropical: 'wet', delta: 'wet', bamboo: 'wet', forest: 'wet', karst: 'wet', volcano: 'hot', demon: 'dark', heaven: 'holy' };
const WCELL = 128, WSLOT = 40 * 60 * 1000;
const W_CACHE = new Map();
function weatherAt(R, u, v, t = Date.now()) {
  const cx = Math.floor(u * WCELL), cy = Math.floor(v * WCELL), slot = Math.floor(t / WSLOT), key = `${R}|${cx}|${cy}|${slot}`;
  let w = W_CACHE.get(key);
  if (w) return w;
  const cu = (cx + 0.5) / WCELL, cv = (cy + 0.5) / WCELL, s = makeSampler(R, cu, cv, cu, cv, 1e6).at(cu, cv), bk = BIOME_KEYS[s.b];
  let table = CLIMATE[BIOME_CLIMATE[bk] || 'mild'];
  if (R === 1 && !['dark', 'cold', 'dry', 'hot'].includes(BIOME_CLIMATE[bk])) table = CLIMATE.tien;
  if (R === 2 && !['dark', 'cold', 'dry', 'hot'].includes(BIOME_CLIMATE[bk])) table = CLIMATE.than;
  const x = 0.65 * vnoise(cx / 3.5 + slot * 0.27, cy / 3.5 + slot * 0.11, 31 + R) + 0.35 * hashI(cx, cy, slot);
  const tot = table.reduce((s2, [, p]) => s2 + p, 0);
  let acc = 0; w = table[table.length - 1][0];
  for (const [k, p] of table) { acc += p / tot; if (x * 1.12 - 0.06 < acc) { w = k; break; } }
  if (W_CACHE.size > 5000) W_CACHE.clear();
  W_CACHE.set(key, w);
  return w;
}
function nightFactor(R) {
  if (R !== 0) return 0;
  const d = new Date(), h = d.getHours() + d.getMinutes() / 60;
  if (h >= 19 || h < 5) return 1;
  if (h >= 17) return (h - 17) / 2;
  if (h < 7) return (7 - h) / 2;
  return 0;
}
const NIGHT_EL = { dark: 0.1, soul: 0.1, light: -0.05 };
/** Môi trường trận đánh ở một vùng: thời tiết, ngày đêm, địa lợi, phúc lành. */
function battleEnv(areaId) {
  const L = AREA_LOC[areaId], { hub } = areaSpots(areaId), w = weatherAt(L.R, hub[0], hub[1]), W2 = WEATHER[w];
  return { w, W: W2, night: nightFactor(L.R) >= 0.5, terrain: TERRAIN_EL[L.theme] || null, gold: (W2.gold || 0) + (nightFactor(L.R) >= 0.5 ? 0.1 : 0), exp: W2.exp || 0 };
}
const pctTxt = v => `${v > 0 ? '+' : '−'}${Math.round(Math.abs(v) * 100)}%`;
function envLines(env) {
  const els = Object.entries(env.W.el).map(([k, v]) => `${ELEMENTS[k] ? ELEMENTS[k].name : k} ${pctTxt(v)}`);
  const out = [`${env.W.icon} ${env.W.name}${els.length ? ': ' + els.join(', ') : ''}${env.W.exp ? ` · EXP ${pctTxt(env.W.exp)}` : ''}${env.W.gold ? ` · Vàng ${pctTxt(env.W.gold)}` : ''}`];
  if (env.night) out.push('🌙 Ban đêm: Ám/U Hồn +10%, Quang −5%, quái thêm 5% máu, vàng +10%');
  if (env.terrain) out.push(`⛰ Địa lợi: tướng hệ ${ELEMENTS[env.terrain].name} +10% công và máu`);
  return out;
}
/** Gọi từ Battle: áp hiệu ứng môi trường lên hai bên. */
function applyEnv(b, info) {
  if (info.areaId == null || info.noEnv || !AREA_LOC[info.areaId]) return;
  const env = battleEnv(info.areaId);
  info.env = env;
  const mult = el => 1 + (env.W.el[el] || 0) + (env.night ? NIGHT_EL[el] || 0 : 0);
  const boon = S.boon && S.boon.n > 0 ? S.boon : null;
  b.P.units.forEach(u => {
    let m = mult(u.el), hp = 1;
    if (u.el === env.terrain) { m += 0.1; hp *= 1.1; }
    if (boon) { m += boon.atk || 0; hp *= 1 + (boon.hp || 0); }
    u.stats.atk *= m; u.max *= hp; u.hp *= hp;
  });
  b.E.units.forEach(u => { u.stats.atk *= mult(u.el); if (env.night) { u.max *= 1.05; u.hp *= 1.05; } });
  if (boon) { boon.n--; if (boon.n <= 0) delete S.boon; }
  setTimeout(() => toast(envLines(env).concat(boon ? [`🙏 ${boon.name}: còn ${Math.max(0, boon.n)} trận`] : []).join(' · ')), 250);
}

/* ===== KỲ NGỘ (sự kiện ngẫu nhiên, đổi mỗi 2 giờ) ===== */
const KN_TYPES = {
  treasure: { icon: '💰', name: 'Rương báu vô chủ' }, herb: { icon: '🌿', name: 'Linh thảo ngàn năm' }, sage: { icon: '🧙', name: 'Ẩn sĩ dạo chơi' },
  beast: { icon: '🐉', name: 'Linh thú xuất thế' }, shrine: { icon: '🙏', name: 'Miếu thần cổ' }, merchant: { icon: '🐫', name: 'Thương đoàn lạc đường' },
};
const KN_WIN = 2 * 3600 * 1000;
const KN_CACHE = {};
function knList(R) {
  const c = KN_CACHE[R], now = performance.now();
  if (c && now - c.t < 2000 && c.n === Object.keys(S.kn).length) return c.list;
  const list = knBuild(R);
  KN_CACHE[R] = { t: now, list, n: Object.keys(S.kn).length };
  return list;
}
function knBuild(R) {
  const w = Math.floor(Date.now() / KN_WIN), open = REALMS[R].areas.filter(id => isAreaOpen(id)), out = [];
  if (!open.length) return out;
  for (let k = 0; k < 7; k++) {
    const id = `${w}_${R}_${k}`;
    if (S.kn[id]) continue;
    const area = open[Math.floor(hashI(w, k, R + 3) * open.length)], { hub } = areaSpots(area), L = AREA_LOC[area];
    const a = hashI(w, k, 7) * Math.PI * 2, d = L.r * (1.2 + hashI(w, k, 8) * 2.6), u = hub[0] + Math.cos(a) * d, v = hub[1] + Math.sin(a) * d;
    if (!isLand(R, u, v) || !isRevealed(R, u, v)) continue;
    const types = Object.keys(KN_TYPES);
    out.push({ id, R, u, v, area, type: types[Math.floor(hashI(w, k, 9) * types.length)], kind: 'kn' });
  }
  return out;
}

/* ===== MÀN HÌNH CHÍNH ===== */
const MV = { R: 0, sel: null, hits: [], walk: null, crumbT: 0, parts: [], path: null };
function mapScreen(opt = {}) {
  const pos = mapState(), R = opt.R != null ? opt.R : MV.keepR != null && opt.keep ? MV.keepR : pos.R;
  if (!realmOpenM(R)) return toast('Chưa tới được giới này');
  buildGraph(R); setRealm(R); MV.R = R; MV.keepR = R; MV.sel = null; FOG_CACHE = null;
  const need = expNeed(S.level), lead = S.team[0];
  const realms = REALMS.map((r, i) => `<button class="${i === R ? 'on' : ''} ${realmOpenM(i) ? '' : 'dim'}" data-act="realm" data-r="${i}" style="--rc:${r.color}">${realmOpenM(i) ? '' : '🔒'}${r.name}</button>`).join('');
  const dock = [['quests', 'quest', 'Nhiệm vụ'], ['fight', 'fight', 'Chiến đấu'], ['heroes', 'hero', 'Tướng'], ['bag', 'bag', 'Hành trang'], ['shop', 'shop', 'Cửa hàng'], ['daily', 'daily', 'Hằng ngày']];
  screen(`<div class="mapscreen r${R}">
    <header class="mtop">
      <button class="me" data-act="heroes"><img src="${heroArt(lead)}" alt=""><span><b>${playerName()}</b><small>Lv ${S.level}</small><i class="xp"><i style="width:${S.level >= MAX_LEVEL ? 100 : Math.min(100, S.exp / need * 100)}%"></i></i></span></button>
      <div class="res" data-act="vault"><span>${ico('gold', 'sm')} ${fmt(S.gold)}</span><span>🔖 ${fmt(S.tokens || 0)}</span><span class="stones">${stoneList(S.stones) || '◆ 0'}</span></div>
      <button class="burger" data-act="menu">☰${dailyDot() ? '<mark class="dot"></mark>' : ''}</button>
    </header>
    <div class="mrow"><div class="mrealm">${realms}</div><button class="wchip" data-act="weather" id="wchip"></button></div>
    <div class="mapwrap">
      <canvas id="mapcv"></canvas>
      <div class="crumb" id="crumb"></div>
      <aside class="tracker" id="tracker"></aside>
      <div class="mctl"><button data-act="zin">＋</button><button data-act="zout">－</button><button data-act="me" title="Về chỗ nhân vật">◎</button><button data-act="search" title="Tìm địa danh">🔍</button><button data-act="overview" title="Toàn giới">🌐</button></div>
      <div class="sheet" id="sheet" hidden></div>
      <div class="walkbar" id="walkbar" hidden></div>
    </div>
    <nav class="mdock">${dock.map(([act, icon, label]) => `<button data-act="${act}">${ico(icon, 'lg')}<span>${label}</span>${act === 'daily' && dailyDot() ? '<mark class="dot"></mark>' : ''}${act === 'quests' && trackerItems().some(t => t.k === 'rep') ? '<mark class="dot"></mark>' : ''}</button>`).join('')}</nav>
  </div>`, {
    ...NAV, heroes: heroScreen, bag: bagMenu, shop: shopScreen, daily: () => dailyScreen(), quests: questLog, fight: fightMenu, menu: moreMenu,
    realm: d => { const r = +d.r; if (!realmOpenM(r)) return toast(`🔒 Hãy phi thăng tới ${REALMS[r].name} trước`); mapScreen({ R: r }); },
    zin: () => zoomAt(MAPC.cam.z + 1, MAPC.W / 2, MAPC.H / 2), zout: () => zoomAt(MAPC.cam.z - 1, MAPC.W / 2, MAPC.H / 2),
    me: () => { const p = mapState(); if (p.R !== MV.R) return mapScreen({ R: p.R }); const [u, v] = posUV(); flyTo(u, v, Math.max(MAPC.cam.z, areaZoom(S.map)), 700); },
    overview: () => flyTo(MAPC.cam.u, MAPC.cam.v, MAPC.zMinNow || 2, 800),
    search: searchModal, weather: weatherModal,
    trk: (d) => trackerGo(+d.n),
    sheetact: d => sheetAction(d.a),
    sheetx: () => closeSheet(),
    walkskip: () => { if (MV.walk) MV.walk.skip = true; },
  });
  const cv = document.getElementById('mapcv');
  MAPC.bounds = revealBounds(R);
  MAPC.hooks = { tap: onMapTap, items: drawMarkers, under: drawUnder, over: drawOver, fog: revealCircles, hidden: (u, v) => !isRevealed(MV.R, u, v, 0.9), night: () => nightFactor(MV.R), animating: () => weatherFxOn() || !(typeof FX !== 'undefined' && FX.lite), fxdraw: drawFx };
  // camera
  const p = mapState(), [pu, pv] = p.R === R ? posUV() : areaSpots(REALMS[R].areas.find(id => isAreaOpen(id)) ?? REALMS[R].areas[0]).hub;
  if (opt.cam) Object.assign(MAPC.cam, opt.cam);
  else if (opt.area != null) { const { hub } = areaSpots(opt.area); Object.assign(MAPC.cam, { u: hub[0], v: hub[1], z: areaZoom(opt.area) }); }
  else if (opt.overview) Object.assign(MAPC.cam, { u: pu, v: pv, z: 1 });
  else if (!opt.keep || MAPC.R !== R || !MV.camSet) Object.assign(MAPC.cam, { u: pu, v: pv, z: areaZoom(S.map != null && realmOf(S.map) === R ? S.map : REALMS[R].areas[0]) });
  MV.camSet = true;
  mountMap(cv);
  clampCam();
  renderTracker(); updateChips();
  if (opt.then) opt.then();
  // lần đầu tới vùng: chiếu mở đầu chương
  if (S.map != null && isAreaOpen(S.map) && p.id === `h${S.map}`) storyOnce(`i${S.map}`, done => playIntro(S.map, done));
}
const areaZoom = id => { const L = AREA_LOC[id]; return Math.log2(Math.min(MAPC.W || 360, MAPC.H || 500) * 0.42 / (L.r * MTILE)); };
function updateChips() {
  const el = document.getElementById('wchip');
  if (!el) return;
  const [u, v] = [MAPC.cam.u, MAPC.cam.v], w = WEATHER[weatherAt(MV.R, u, v)], nf = nightFactor(MV.R), d = new Date();
  el.innerHTML = `${nf > 0.5 ? '🌙' : w.icon} ${w.name} · ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}
/* đường dẫn vị trí kiểu "Đại Việt › Đồng bằng sông Hồng › Ninh Bình" */
function crumbAt(R, u, v, z) {
  const parts = [REALMS[R].name];
  if (R === 0) {
    if (z >= 3.2) {
      if (inDaiViet(u, v)) { const p = nearestOf(PHAM.provinces, u, v); parts.push('Đại Việt'); if (z >= 5.2) parts.push(p.region); if (z >= 6.8) parts.push(p.name); }
      else if (isLand(0, u, v)) { const c = nearestOf(PHAM.countries, u, v); parts.push(c.name); }
      else { const s = GEO_SEAS.slice().sort((a, b) => Math.hypot(mercU(a[1]) - u, mercV(a[2]) - v) - Math.hypot(mercU(b[1]) - u, mercV(b[2]) - v))[0]; parts.push(s[0].charAt(0) + s[0].slice(1).toLowerCase()); }
    }
  } else if (z >= 2.6) {
    const P = PROC[R];
    if (isLand(R, u, v)) { const c = nearestOf(P.countries, u, v); parts.push(c.name); }
    else parts.push(R === 1 ? 'Biển mây' : 'Tinh không');
  }
  const a = REALMS[R].areas.find(id => { const { hub } = areaSpots(id); return Math.hypot(hub[0] - u, hub[1] - v) < AREA_LOC[id].r * 1.6; });
  if (a != null && z >= areaZoom(a) - 2.5) parts.push(AREAS[a].name);
  return parts.join(' › ');
}

/* ----- vẽ mốc trên bản đồ ----- */
const ICON_CACHE = new Map();
function badgeIcon(emoji, col, size, ring = '#fff', dim = false) {
  const key = `${emoji}|${col}|${size}|${ring}|${dim}|${MAPC.dpr}`;
  let c = ICON_CACHE.get(key);
  if (!c) {
    const d = MAPC.dpr, S2 = Math.ceil((size + 8) * d);
    c = mkCanvas(S2, S2);
    const g = c.getContext('2d');
    g.scale(d, d); const m = (size + 8) / 2;
    g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 4; g.shadowOffsetY = 1.5;
    g.beginPath(); g.arc(m, m, size / 2, 0, 7); g.fillStyle = dim ? '#8a8a8a' : col; g.fill();
    g.shadowColor = 'transparent'; g.lineWidth = 2; g.strokeStyle = ring; g.stroke();
    g.font = `${Math.round(size * 0.58)}px system-ui,"Segoe UI Emoji","Apple Color Emoji",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (dim) g.globalAlpha = 0.6;
    g.fillText(emoji, m, m + 1);
    c.sz = size + 8;
    if (ICON_CACHE.size > 400) ICON_CACHE.clear();
    ICON_CACHE.set(key, c);
  }
  return c;
}
function markerItem(g, x, y, icon, label, pr, opts = {}) {
  const sz = icon.sz, f = opts.font || '700 11px system-ui,sans-serif', lw = label ? textW(g, f, label) + 8 : 0;
  const w = Math.max(sz, lw), h = sz + (label ? 14 : 0);
  return { x, y: y + (label ? 7 : 0), w, h, pr, force: opts.force, draw: g2 => {
    g2.drawImage(icon, x - sz / 2, y - sz / 2, sz, sz);
    if (opts.badge) { g2.font = '700 12px system-ui,sans-serif'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.lineWidth = 3; g2.strokeStyle = '#000'; g2.strokeText(opts.badge, x + sz / 2 - 3, y - sz / 2 + 3); g2.fillStyle = opts.badgeCol || '#ffd84a'; g2.fillText(opts.badge, x + sz / 2 - 3, y - sz / 2 + 3); }
    if (label) { g2.font = f; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.lineJoin = 'round'; g2.lineWidth = 3.2; g2.strokeStyle = 'rgba(255,255,255,.92)'; g2.strokeText(label, x, y + sz / 2 + 6); g2.fillStyle = opts.col || '#1a1208'; g2.fillText(label, x, y + sz / 2 + 6); }
    if (opts.sub) { g2.font = '600 9.5px system-ui,sans-serif'; g2.lineWidth = 3; g2.strokeText(opts.sub, x, y + sz / 2 + 18); g2.fillStyle = opts.subCol || '#5a3a1a'; g2.fillText(opts.sub, x, y + sz / 2 + 18); }
    MV.hits.push({ x, y, r: Math.max(16, sz / 2 + 4), node: opts.node });
  } };
}
function drawMarkers(g, items) {
  const R = MV.R, z = MAPC.cam.z, wp = wpx(z);
  MV.hits = [];
  const hubXY = [], cur = S.map;
  const okey = `${R}|${cur}|${MG.nodes[R].length}`;
  if (MV.okey !== okey) { MV.okey = okey; MV.order = MG.nodes[R].slice().sort((a, b) => (b.kind === 'hub' && b.area === cur) - (a.kind === 'hub' && a.area === cur) || (b.kind === 'hub' ? orderPos(b.area) : -1) - (a.kind === 'hub' ? orderPos(a.area) : -1)); }
  const order = MV.order;
  for (const n of order) {
    const [x, y] = toScreen(n.u, n.v);
    if (x < -60 || y < -60 || x > MAPC.W + 60 || y > MAPC.H + 60) continue;
    if (n.kind === 'hub') {
      const a = AREAS[n.area], open = isAreaOpen(n.area);
      if (!open && !isRevealed(R, n.u, n.v)) continue;
      if (hubXY.some(([hx, hy]) => Math.hypot(hx - x, hy - y) < 52)) continue;   // làng quá gần nhau khi nhìn xa: chỉ hiện một
      hubXY.push([x, y]);
      const rep = open && reportable(n.area).length, off = open && offers(a).some(i => questState(a, i) === 'offer'), done = a.quests.filter(q => S.cleared[q.id]).length;
      items.push(markerItem(g, x, y, badgeIcon(open ? '🏯' : '🔒', MAP_DATA[n.area].color || '#c0392b', 30, '#ffe9a8', !open), z > areaZoom(n.area) - 3.2 ? a.village : a.name, 95, { force: true, node: n, badge: rep ? '❓' : off ? '❗' : '', sub: open ? `${a.name.length > 18 && z > areaZoom(n.area) - 3.2 ? '' : ''}Lv ${a.quests[0].lv}–${a.quests[9].lv} · ${done}/10` : `Lv ${a.quests[0].lv}+` }));
    } else if (n.kind === 'place') {
      const L = AREA_LOC[n.area];
      if (L.r * wp < 55 || !isAreaOpen(n.area)) continue;
      const a = AREAS[n.area], q = a.quests[n.i], st = questState(a, n.i), b = bountiesOf(n.area).find(x2 => x2.i === n.i);
      const icon = badgeIcon(PLACE_ICON[placeType(n.area, n.i)] || '📍', st === 'active' ? '#c0392b' : st === 'done' ? '#3f7a3a' : st === 'pending' ? '#d89a20' : '#5a4a3a', 24);
      items.push(markerItem(g, x, y, icon, n.name, st === 'active' || st === 'pending' ? 80 : 60, { node: n, badge: st === 'active' ? '✖' : st === 'pending' ? '❓' : st === 'done' ? '✔' : b ? BOUNTY[b.type].icon : '', badgeCol: st === 'active' ? '#ff6a5a' : st === 'done' ? '#8aff8a' : '#ffd84a', sub: `Lv ${q.lv}${b ? ` · ${BOUNTY[b.type].icon}` : ''}`, subCol: S.level < q.lv - 2 ? '#c0392b' : '#5a3a1a' }));
    } else if (n.kind === 'poi') {
      if (z < n.minZ || !isRevealed(R, n.u, n.v)) continue;
      const T = POI_TYPES[n.type] || POI_TYPES.ruin, wait = poiWait(n.id) > 0;
      items.push(markerItem(g, x, y, badgeIcon(T.icon, T.color, 24, S.seen[n.id] ? '#fff' : '#ffe14a', wait), n.name, 50, { node: n, font: '600 10.5px system-ui,sans-serif', col: '#2a1a40', badge: S.seen[n.id] ? '' : '!' }));
    } else if (n.kind === 'town') {
      if (z < n.minZ || !isRevealed(R, n.u, n.v)) continue;
      items.push(markerItem(g, x, y, badgeIcon('🏘', '#8a5a2a', 20, '#f4dc98'), n.name, 45, { node: n, font: '700 11px system-ui,sans-serif' }));
    }
  }
  // kỳ ngộ
  for (const k of knList(R)) {
    const L = AREA_LOC[k.area];
    if (L.r * wp < 18) continue;
    const [x, y] = toScreen(k.u, k.v);
    items.push(markerItem(g, x, y, badgeIcon('✨', '#7a3ad8', 22, '#ffe14a'), 'Điểm lạ', 70, { node: k }));
  }
}
const W_BLOB = {};
/** Đốm mây thời tiết vẽ sẵn một lần cho mỗi kiểu. */
function wBlob(w) {
  if (W_BLOB[w]) return W_BLOB[w];
  const col = { rain: '90,110,150', storm: '60,60,90', snow: '235,240,250', fog: '220,220,220', sand: '220,180,110', heat: '255,140,60', spirit: '200,255,230', aurora: '120,255,200', divine: '255,240,160', starfall: '200,180,255', chaos: '180,80,255' }[w] || '200,200,200';
  const c = mkCanvas(64, 64), g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, `rgba(${col},.26)`); gr.addColorStop(1, `rgba(${col},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return (W_BLOB[w] = c);
}
function drawUnder(g) {
  const R = MV.R, wp = wpx(MAPC.cam.z), cell = wp / WCELL;
  // mây thời tiết khi nhìn xa
  if (cell > 26 && cell < 900) {
    const [ua, va] = toWorld(-cell, -cell), [ub, vb] = toWorld(MAPC.W + cell, MAPC.H + cell);
    g.save(); g.font = `${Math.min(30, Math.max(13, cell * 0.28))}px system-ui,"Segoe UI Emoji",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let cy = Math.max(0, Math.floor(va * WCELL)); cy <= Math.min(WCELL - 1, Math.floor(vb * WCELL)); cy++) for (let cx = Math.max(0, Math.floor(ua * WCELL)); cx <= Math.min(WCELL - 1, Math.floor(ub * WCELL)); cx++) {
      const u = (cx + 0.5) / WCELL, v = (cy + 0.5) / WCELL, w = weatherAt(R, u, v);
      if (w === 'clear' || w === 'cloudy' || !isRevealed(R, u, v, 1)) continue;
      const [x, y] = toScreen(u, v), r = cell * 0.55;
      g.drawImage(wBlob(w), x - r, y - r, r * 2, r * 2);
      if (cell > 40 && w !== 'fog' && hashI(cx, cy, 77) < 0.3) { g.globalAlpha = 0.85; g.fillText(WEATHER[w].icon, x, y); g.globalAlpha = 1; }
    }
    g.restore();
  }
  // ban đêm
  const nf = nightFactor(R);
  if (nf > 0) { g.fillStyle = `rgba(10,18,52,${0.34 * nf})`; g.fillRect(0, 0, MAPC.W, MAPC.H); }
  // đường đang đi
  if (MV.path && MV.path.length > 1) {
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    [[7, 'rgba(255,255,255,.85)'], [4, '#2a7ae0']].forEach(([w, c]) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); MV.path.forEach(([u, v], i) => { const [x, y] = toScreen(u, v); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); });
    g.restore();
  }
  // vòng chọn
  if (MV.sel && MV.sel.u != null) { const [x, y] = toScreen(MV.sel.u, MV.sel.v); g.save(); g.strokeStyle = '#ffe14a'; g.lineWidth = 3; g.setLineDash([5, 4]); g.beginPath(); g.arc(x, y, 22, 0, 7); g.stroke(); g.restore(); }
}
function drawOver(g, dt) {
  // nhân vật: chấm xanh, có chân dung khi phóng gần
  const p = mapState();
  if (p.R === MV.R || MV.walk) {
    const [u, v] = MV.walk ? MV.walk.pos : posUV(), [x, y] = toScreen(u, v), t = performance.now() / 1000;
    g.save();
    g.fillStyle = 'rgba(40,130,255,.22)'; g.beginPath(); g.arc(x, y, 15, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill();
    g.fillStyle = '#2a7ae0'; g.beginPath(); g.arc(x, y, 6.5, 0, 7); g.fill();
    const img = heroImg();
    if (img && img.complete && img.naturalWidth) {
      g.beginPath(); g.arc(x, y - 30, 16, 0, 7); g.fillStyle = '#fff'; g.fill();
      g.save(); g.beginPath(); g.arc(x, y - 30, 14, 0, 7); g.clip(); g.drawImage(img, x - 14, y - 44, 28, 28); g.restore();
      g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x - 5, y - 16); g.lineTo(x + 5, y - 16); g.lineTo(x, y - 9); g.fill();
    }
    g.restore();
  }
  // đường dẫn vị trí
  const now = performance.now();
  if (now - MV.crumbT > 250) {
    MV.crumbT = now;
    const el = document.getElementById('crumb');
    if (el) { const t = crumbAt(MV.R, MAPC.cam.u, MAPC.cam.v, MAPC.cam.z); if (el.textContent !== t) el.textContent = t; }
    updateChips();
  }
}
/* lớp hiệu ứng: vòng sáng nhấp nháy quanh nhân vật + hạt thời tiết */
function drawFx(g, dt) {
  const p = mapState();
  if ((p.R === MV.R && !MV.walk) && !(typeof FX !== 'undefined' && FX.lite)) {
    const [u, v] = posUV(), [x, y] = toScreen(u, v), t = performance.now() / 1000, pr = 14 + (t * 30 % 14);
    g.fillStyle = `rgba(40,130,255,${0.35 * (1 - (pr - 14) / 14)})`; g.beginPath(); g.arc(x, y, pr, 0, 7); g.fill();
  }
  weatherParticles(g, dt);
}
let HERO_IMG = null;
function heroImg() { const src = heroArt(S.team[0]); if (!HERO_IMG || HERO_IMG.srcKey !== src) { HERO_IMG = new Image(); HERO_IMG.srcKey = src; HERO_IMG.onload = mapRequest; HERO_IMG.src = src; } return HERO_IMG; }
/* hạt thời tiết khi phóng gần */
function weatherFxOn() { const cell = wpx(MAPC.cam.z) / WCELL; return cell > 500 && !!WEATHER[weatherAt(MV.R, MAPC.cam.u, MAPC.cam.v)].fx; }
function weatherParticles(g, dt) {
  if (!weatherFxOn()) { MV.parts.length = 0; return; }
  const W2 = WEATHER[weatherAt(MV.R, MAPC.cam.u, MAPC.cam.v)], fx = W2.fx, P = MV.parts, lite = typeof FX !== 'undefined' && FX.lite, max = lite ? 45 : 120;
  const spawn = () => ({ x: Math.random() * (MAPC.W + 100) - 50, y: -10 - Math.random() * MAPC.H * 0.3, s: Math.random(), a: Math.random() * 6.28 });
  while (P.length < max) { const q = spawn(); q.y = Math.random() * MAPC.H; P.push(q); }
  g.save();
  if (fx === 'fog') { g.fillStyle = 'rgba(235,238,245,.22)'; g.fillRect(0, 0, MAPC.W, MAPC.H); }
  if (fx === 'heat') { g.fillStyle = 'rgba(255,170,60,.08)'; g.fillRect(0, 0, MAPC.W, MAPC.H); }
  if (fx === 'storm' && Math.random() < 0.012) { g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(0, 0, MAPC.W, MAPC.H); }
  if (fx === 'aurora' || fx === 'divine') { const gr = g.createLinearGradient(0, 0, MAPC.W, 0), t = performance.now() / 3000; gr.addColorStop(0, 'rgba(80,255,180,0)'); gr.addColorStop(0.5 + Math.sin(t) * 0.3, fx === 'divine' ? 'rgba(255,240,150,.18)' : 'rgba(100,255,200,.16)'); gr.addColorStop(1, 'rgba(160,120,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, MAPC.W, MAPC.H * 0.6); }
  for (const q of P) {
    switch (fx) {
      case 'rain': case 'storm': q.x += -120 * dt; q.y += (700 + q.s * 300) * dt; g.strokeStyle = 'rgba(200,220,255,.55)'; g.lineWidth = 1; g.beginPath(); g.moveTo(q.x, q.y); g.lineTo(q.x - 3, q.y + 12); g.stroke(); break;
      case 'snow': q.a += dt; q.x += Math.sin(q.a) * 20 * dt; q.y += (40 + q.s * 40) * dt; g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(q.x, q.y, 1.2 + q.s * 1.8, 0, 7); g.fill(); break;
      case 'sand': q.x += (260 + q.s * 200) * dt; q.y += 30 * dt; g.fillStyle = 'rgba(200,150,80,.5)'; g.fillRect(q.x, q.y, 2 + q.s * 3, 1.4); if (q.x > MAPC.W + 20) q.x = -20; break;
      case 'spirit': case 'divine': q.a += dt * 2; q.y += (25 + q.s * 30) * dt; g.fillStyle = `rgba(${fx === 'divine' ? '255,240,160' : '180,255,220'},${0.5 + Math.sin(q.a) * 0.4})`; g.beginPath(); g.arc(q.x, q.y, 1.5 + q.s * 1.5, 0, 7); g.fill(); break;
      case 'starfall': q.x += 260 * dt; q.y += 260 * dt; if (q.s > 0.8) { g.strokeStyle = 'rgba(255,240,200,.8)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(q.x, q.y); g.lineTo(q.x - 18, q.y - 18); g.stroke(); } break;
      case 'chaos': q.a += dt * 1.5; q.x += Math.cos(q.a) * 60 * dt; q.y += Math.sin(q.a) * 60 * dt + 20 * dt; g.fillStyle = 'rgba(200,100,255,.5)'; g.beginPath(); g.arc(q.x, q.y, 2 + q.s * 2, 0, 7); g.fill(); break;
      case 'heat': case 'fog': case 'aurora': q.y += 10 * dt; break;
      default: q.y += 30 * dt;
    }
    if (q.y > MAPC.H + 20 || q.x > MAPC.W + 60) Object.assign(q, spawn());
  }
  g.restore();
}

/* ----- bấm vào bản đồ ----- */
function onMapTap(x, y) {
  if (MV.walk) { MV.walk.skip = true; return; }
  let best = null, bd = 1e9;
  for (const h of MV.hits) { const d = Math.hypot(h.x - x, h.y - y); if (d < h.r && d < bd) { bd = d; best = h; } }
  if (best) return openSheet(best.node);
  const [u, v] = toWorld(x, y);
  openSheet({ kind: 'spot', u, v, R: MV.R });
}
function closeSheet() { const el = document.getElementById('sheet'); if (el) el.hidden = true; MV.sel = null; mapRequest(); }
const kmTxt = km => (km < 1 ? `${Math.round(km * 1000)} m` : km < 100 ? `${km.toFixed(1)} km` : `${fmt(Math.round(km))} km`);
function poiWait(id) { return ((S.poi && S.poi[id]) || 0) + 3 * 3600 * 1000 - Date.now(); }
function openSheet(n) {
  const el = document.getElementById('sheet');
  if (!el) return;
  MV.sel = n; mapRequest();
  const R = MV.R, p = mapState(), here = p.R === R && p.id && p.id === n.id, [pu, pv] = p.R === R ? posUV() : [n.u, n.v];
  const km = p.R === R ? geoKm(R, [pu, pv], [n.u, n.v]) : null, dTxt = km != null ? `📏 Cách ${kmTxt(km)}` : '🌀 Ở giới khác';
  const W2 = WEATHER[weatherAt(R, n.u, n.v)];
  let head = '', body = '', acts = [];
  const go = (label = 'Đi tới ▸') => acts.push(['go', label, 'gold']);
  if (n.kind === 'hub') {
    const a = AREAS[n.area], open = isAreaOpen(n.area), done = a.quests.filter(q => S.cleared[q.id]).length, terr = TERRAIN_EL[AREA_LOC[n.area].theme];
    head = `🏯 ${a.village}<small>${a.name} · Lv ${a.quests[0].lv}–${a.quests[9].lv} · ${done}/10 nhiệm vụ</small>`;
    body = `<p>${a.desc}</p><p class="envs">${W2.icon} ${W2.name}${terr ? ` · ⛰ Địa lợi hệ ${ELEMENTS[terr].name}` : ''} · ${dTxt}</p>`;
    if (!open) body += `<p class="need">🔒 Hạ boss ${AREAS[prevArea(n.area)].name} để mở vùng này.</p>`;
    else {
      if (!here) { const far = km == null || km > (R ? AREA_KM[R] * 2.5 : 120); if (far && S.tp[n.area] && (S.tp[S.map] || p.R !== R)) acts.push(['tp', '🌀 Truyền tống', 'gold']); else if (p.R !== R) acts.push(['tp', '🌀 Truyền tống', 'gold']); else go(); }
      acts.push(['log', '📜 Nhiệm vụ']);
      if (here) acts.push(['hunt', '🗡 Săn quái']);
    }
  } else if (n.kind === 'place') {
    const a = AREAS[n.area], q = a.quests[n.i], st = questState(a, n.i), b = bountiesOf(n.area).find(x => x.i === n.i);
    head = `${PLACE_ICON[placeType(n.area, n.i)] || '📍'} ${n.name}<small>${a.name} · quái Lv ${q.lv}</small>`;
    body = `<p>${st === 'active' ? `✖ Đang làm: <b>${kindTag(q)}${q.name}</b>` : st === 'pending' ? '❓ Đã xong, mở Sổ nhiệm vụ để báo cáo.' : st === 'done' ? '✔ Đã dẹp yên. Quái vẫn tụ về.' : st === 'offer' ? `❗ Có việc: ${q.name}` : 'Vùng đất còn lạ.'}</p>${b ? `<p class="bounty">${BOUNTY[b.type].icon} Việc lạ: ${BOUNTY[b.type].name}</p>` : ''}<p class="envs">${W2.icon} ${W2.name} · ${dTxt}</p>`;
    here ? acts.push(['enter', 'Vào ▸', 'gold']) : go();
  } else if (n.kind === 'poi') {
    const T = POI_TYPES[n.type] || POI_TYPES.ruin, wait = poiWait(n.id);
    head = `${T.icon} ${n.name}<small>${T.name}${S.seen[n.id] ? '' : ' · chưa ghé'} · quái Lv ${poiLv(n)}</small>`;
    body = `<p>${n.desc}</p><p class="envs">${W2.icon} ${W2.name} · ${dTxt}${wait > 0 ? ` · ⏳ ${Math.ceil(wait / 60000)} phút` : ''}</p>`;
    here ? acts.push(['enter', n.type === 'vein' ? '🧘 Tu luyện' : 'Thám hiểm ▸', 'gold']) : go();
  } else if (n.kind === 'town') {
    head = `🏘 ${n.name}<small>${n.sub || 'Thành thị'}${S.seen[n.id] ? '' : ' · chưa ghé'}</small>`;
    body = `<p>Phố chợ đông vui, có thương nhân, quán trà và tin đồn bốn phương.</p><p class="envs">${W2.icon} ${W2.name} · ${dTxt}</p>`;
    here ? acts.push(['enter', 'Vào thành ▸', 'gold']) : go();
  } else if (n.kind === 'kn') {
    head = `✨ Điểm lạ<small>${AREAS[n.area].name}</small>`;
    body = `<p>Có ánh sáng lạ lấp lánh. Ai biết được sẽ gặp điều gì?</p><p class="envs">${dTxt}</p>`;
    go();
  } else {
    const rev = isRevealed(R, n.u, n.v), land = isLand(R, n.u, n.v), crumb = crumbAt(R, n.u, n.v, 12), bk = BIOME_KEYS[makeSampler(R, n.u, n.v, n.u, n.v, 1e6).at(n.u, n.v).b];
    head = `${rev ? (land ? '📍' : '🌊') : '☁'} ${rev ? (land ? 'Một chỗ hoang vu' : R === 2 ? 'Tinh không' : R === 1 ? 'Biển mây' : 'Mặt biển') : 'Vùng chưa khám phá'}<small>${crumb}</small>`;
    if (!rev) {
      const cost = exploreCost(R), reach = canExplore(R, n.u, n.v);
      body = `<p>Sương mù dày đặc. ${reach ? 'Có thể cử người dò đường khai phá vùng này.' : 'Quá xa vùng đã biết. Hãy khai phá dần từ mép sương mù.'}</p>`;
      if (reach) acts.push(['explore', `🧭 Khai phá (${fmt(cost)} vàng)`, 'gold']);
    } else {
      body = `<p>${land ? `Địa hình: ${BIOME_NAME[bk] || bk}. Có thể tự đi khám phá, biết đâu gặp kỳ ngộ hoặc quái vật.` : 'Không đi bộ được tới đây.'}</p><p class="envs">${W2.icon} ${W2.name} · ${dTxt}</p>`;
      if (land && p.R === R) go('🚶 Đi tới đây');
    }
  }
  el.innerHTML = `<button class="x" data-act="sheetx">✕</button><h3>${head}</h3>${body}<div class="row">${acts.map(([a, l, c]) => `<button class="${c || ''}" data-act="sheetact" data-a="${a}">${l}</button>`).join('')}</div>`;
  el.hidden = false;
}
const BIOME_NAME = { ice: 'băng nguyên', tundra: 'đài nguyên', taiga: 'rừng lá kim', temperate: 'đồng cỏ và rừng thưa', steppe: 'thảo nguyên', desert: 'sa mạc', savanna: 'xavan', tropical: 'rừng nhiệt đới', jungle: 'rừng rậm', delta: 'đồng bằng lúa nước', karst: 'núi đá vôi', bamboo: 'rừng trúc', forest: 'rừng sâu sương mù', volcano: 'vùng núi lửa', snow: 'tuyết sơn', storm: 'cao nguyên sấm sét', sand: 'biển cát', castle: 'thành quách cổ', heaven: 'biển mây thánh địa', demon: 'ma địa', meadow: 'tiên thảo nguyên', jade: 'rừng ngọc bích', divine: 'thần nguyên', aether: 'tinh không thạch lâm' };
const poiLv = n => { const open = REALMS[n.R].areas.filter(id => isAreaOpen(id)); if (!open.length) return n.R * 100 + 1; const a = open.slice().sort((x, y) => d2n(n, MG.byId[`h${x}`]) - d2n(n, MG.byId[`h${y}`]))[0]; return areaLevel(a); };
const exploreCost = R => Math.round(killGold(realmLv(R)) * 20);
/** Cấp quái của một giới: theo vùng mở xa nhất của giới đó (Phàm Giới tối đa Lv100). */
function realmLv(R) { const open = REALMS[R].areas.filter(id => isAreaOpen(id)); return open.length ? areaLevel(open.sort((a, b) => orderPos(b) - orderPos(a))[0]) : R * 100 + 1; }
/** Cấp quái ở một chỗ trên bản đồ: theo vùng gần nhất. */
const spotLv = (R, u, v) => areaLevel(nearestArea(R, u, v));
function canExplore(R, u, v) { const F = revealCircles(R); return F.all || F.circles.some(([x, y, r]) => Math.hypot(x - u, y - v) < r + baseR(R) * 4); }
function sheetAction(a) {
  const n = MV.sel;
  if (!n) return;
  const p = mapState();
  if (a === 'go') return travelTo(n, () => arrive(n));
  if (a === 'enter') return arrive(n, true);
  if (a === 'log') return questLog();
  if (a === 'hunt') return huntMenu();
  if (a === 'tp') return portalTo(AREAS[n.area], () => { S.pos = { R: n.R, id: n.id }; save(); mapScreen({ R: n.R, then: () => arrive(n) }); });
  if (a === 'explore') {
    const cost = exploreCost(MV.R);
    if (S.gold < cost) return toast('Không đủ vàng');
    S.gold -= cost; revealAt(MV.R, n.u, n.v, baseR(MV.R) * 3.5); save();
    MAPC.bounds = revealBounds(MV.R); closeSheet(); mapRequest(); toast('🧭 Sương mù tan, lộ ra vùng đất mới!');
    checkDiscovery(MV.R);
  }
}

/* ----- đi lại ----- */
function travelTo(dest, then, opt = {}) {
  const p = mapState(), R = dest.R;
  if (p.R !== R) return portalTo({ id: REALMS[R].areas[0] }, () => { const h = REALMS[R].areas.filter(id => isAreaOpen(id))[0]; S.pos = { R, id: `h${h}` }; save(); mapScreen({ R, then: () => travelTo(dest, then, opt) }); });
  const [pu, pv] = posUV();
  let path;
  const destNode = dest.id && MG.byId[dest.id] ? dest : null;
  const startNode = p.id && MG.byId[p.id] ? MG.byId[p.id] : nearestNode(R, pu, pv, n => n.kind !== 'poi' || true);
  const endNode = destNode || nearestNode(R, dest.u, dest.v);
  path = routeNodes(startNode.id, endNode.id) || [[startNode.u, startNode.v], [endNode.u, endNode.v]];
  if (!(p.id && MG.byId[p.id])) path.unshift([pu, pv]);
  if (!destNode) path.push([dest.u, dest.v]);
  if (!path.length) path = [[pu, pv], [dest.u, dest.v]];
  // bỏ đoạn vòng vèo nếu đích tự do gần hơn nút
  const lens = [0];
  for (let i = 1; i < path.length; i++) lens.push(lens[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
  const total = lens[lens.length - 1];
  if (total <= 0) return then();
  const km = total * kmPerUnit(R, pv), dur = Math.min(3400, Math.max(900, 700 + Math.log10(1 + km / (R ? AREA_KM[R] / 20 : 4)) * 1100));
  const ambush = !opt.safe && km > (R ? AREA_KM[R] * 0.1 : 2) && Math.random() < BALANCE.encounterRate, stopAt = opt.from || 0, endAt = ambush ? Math.max(stopAt, 0.55) : 1;
  closeSheet();
  MV.path = path;
  // khung nhìn: vừa đủ cả quãng đường
  const box = polyBox(path), need = Math.log2(Math.min(MAPC.W / ((box[2] - box[0]) * MTILE * 1.4 + 1e-9), (MAPC.H - 120) / ((box[3] - box[1]) * MTILE * 1.4 + 1e-9)));
  const zNow = MAPC.cam.z, zFit = Math.min(zNow, need);
  MAPC.lock = true;
  const bar = document.getElementById('walkbar');
  if (bar) { bar.hidden = false; bar.innerHTML = `🚶 Đang đi… <button data-act="walkskip">⏩ Tới nơi</button>`; }
  const at = f => { const d = f * total; let i = 1; while (i < lens.length - 1 && lens[i] < d) i++; const t = (d - lens[i - 1]) / ((lens[i] - lens[i - 1]) || 1); return [path[i - 1][0] + (path[i][0] - path[i - 1][0]) * t, path[i - 1][1] + (path[i][1] - path[i - 1][1]) * t]; };
  MV.walk = { pos: at(stopAt), skip: false };
  const start = () => {
    const t0 = performance.now();
    MAPC.anim = now => {
      const w = MV.walk;
      if (!w) return false;
      let f = stopAt + (endAt - stopAt) * Math.min(1, (now - t0) / dur);
      if (w.skip) f = endAt;
      w.pos = at(f);
      if (zFit < zNow - 0.3) { /* camera đứng yên, nhìn toàn quãng */ } else { MAPC.cam.u = w.pos[0]; MAPC.cam.v = w.pos[1]; clampCam(); }
      MAPC.dirty = true;
      if (f >= endAt) { MAPC.anim = null; setTimeout(finish, 30); return false; }
      return true;
    };
    mapRequest();
  };
  const finish = () => {
    MAPC.lock = false;
    if (bar) bar.hidden = true;
    const w = MV.walk; MV.walk = null;
    if (endAt < 1) {   // phục kích giữa đường
      S.pos = { R, u: w.pos[0], v: w.pos[1] }; save();
      const area = nearestArea(R, w.pos[0], w.pos[1]), info = wildBattle(area);
      const goOn = () => mapScreen({ R, keep: true, cam: { ...MAPC.cam }, then: () => travelTo(dest, then, { safe: true }) });
      const m = modal(`<h3>⚠ ${info.title}</h3><div class="foes">${info.enemies.map(e => `<div class="mini el-${e.el}"><div class="portrait big"><img src="${unitArt(e)}" alt=""></div><b>${e.name}</b><small>Lv ${e.level} ${RANK[e.rank].label}</small></div>`).join('')}</div>
        <div class="row"><button data-m="run">🏃 Rút lui, đi tiếp</button><button class="gold" data-m="fight">Chiến đấu ⚔</button></div>`, { run: goOn, fight: () => startBattle(info, goOn, goOn) });
      m.classList.add('alert');
      MV.path = null; mapRequest();
      return;
    }
    MV.path = null;
    if (zFit < zNow - 0.3) flyTo(dest.u, dest.v, zNow, 500);
    then();
  };
  if (zFit < zNow - 0.3) flyTo((box[0] + box[2]) / 2, (box[1] + box[3]) / 2, zFit, 550, start); else start();
}
function nearestArea(R, u, v) {
  const open = REALMS[R].areas.filter(id => isAreaOpen(id));
  return (open.length ? open : REALMS[R].areas).slice().sort((a, b) => { const A = areaSpots(a).hub, B = areaSpots(b).hub; return Math.hypot(A[0] - u, A[1] - v) - Math.hypot(B[0] - u, B[1] - v); })[0];
}
/** Tới nơi: cập nhật vị trí, mở sương mù, rồi mở việc ở nơi đó. */
function arrive(n, already = false) {
  const R = n.R;
  if (!already) {
    S.pos = n.id && MG.byId[n.id] ? { R, id: n.id } : { R, u: n.u, v: n.v };
    const r = n.kind === 'hub' ? AREA_LOC[n.area].r * 2 : baseR(R) * (n.kind === 'town' ? 2 : 1.4);
    if (revealAt(R, n.u, n.v, r)) { MAPC.bounds = revealBounds(R); checkDiscovery(R); }
    if (n.area != null && n.kind !== 'kn') S.map = n.area;
    save(); mapRequest(); renderTracker();
  }
  if (n.kind === 'hub') {
    const first = !S.tp[n.area];
    S.tp[n.area] = 1; S.at = { area: n.area, i: -1 }; save();
    toast(`🏯 Đã tới ${AREAS[n.area].village}${first ? ' · mở Truyền Tống Trận' : ''}`);
    storyOnce(`i${n.area}`, done => playIntro(n.area, done), () => { if (reportable(n.area).length || offers(AREAS[n.area]).some(i => questState(AREAS[n.area], i) === 'offer')) questLog(n.area); });
    return;
  }
  if (n.kind === 'place') { S.at = { area: n.area, i: n.i }; save(); return placeModal(n.area, n.i); }
  if (n.kind === 'poi') return poiVisit(n);
  if (n.kind === 'town') return townVisit(n);
  if (n.kind === 'kn') return knEvent(n);
  if (n.kind === 'spot') return spotEvent(n);
}
/** Truyền tống: một vòng sáng rồi tới nơi. */
function portalTo(a, arrive2) {
  const el = document.createElement('div');
  el.className = 'portalfx';
  el.innerHTML = `<div class="ring"></div><b>Truyền tống${a && a.id != null ? ` tới ${REALMS[realmOf(a.id)].name}` : ''}</b>`;
  document.body.appendChild(el);
  setTimeout(() => { el.remove(); arrive2(); }, 1200);
}
/* travel cũ (từ cửa sổ địa danh) → đi trên bản đồ mới */
function travel(areaId, i, then) {
  buildGraph(realmOf(areaId));
  const n = MG.byId[i < 0 ? `h${areaId}` : `p${areaId}_${i}`];
  if (!document.getElementById('mapcv')) { S.pos = { R: n.R, id: n.id }; save(); return then(); }
  travelTo(n, () => { S.pos = { R: n.R, id: n.id }; save(); then(); });
}

/* ----- sự kiện ở các nơi ----- */
const backToMap = () => mapScreen({ keep: true, cam: { ...MAPC.cam } });
function firstVisit(n, res) {
  if (S.seen[n.id]) return false;
  S.seen[n.id] = Date.now();
  const lv = spotLv(n.R, n.u, n.v);
  res.gold += killGold(lv) * 6; res.exp += killExp(lv) * 4 * expScale(lv);
  res.notes.push(`🧭 Khám phá mới: ${n.name}`);
  return true;
}
function poiVisit(n) {
  const T = POI_TYPES[n.type] || POI_TYPES.ruin, wait = poiWait(n.id), lv = poiLv(n);
  const fresh = emptyReward(), isNew = firstVisit(n, fresh);
  if (isNew) { payOut(fresh); save(); }
  const note = wait > 0 ? `Vừa thám hiểm xong. Quay lại sau ${Math.ceil(wait / 60000)} phút.` : `Quái quanh đây Lv ${lv}.`;
  modal(`<h3>${T.icon} ${n.name}</h3><p class="poitype">${T.name}</p><p>${n.desc}</p>${isNew ? `<p class="bounty">🧭 Khám phá mới! +${fmt(fresh.gold)} vàng, +${fmt(fresh.exp)} EXP</p>` : ''}<p><small>${note}</small></p>
    <div class="row"><button data-m="no">Rời đi</button>${wait <= 0 ? `<button class="gold" data-m="go">${n.type === 'vein' ? '🧘 Tu luyện' : 'Thám hiểm ▸'}</button>` : ''}</div>`, { go: () => poiExplore(n, lv) });
}
function poiExplore(n, lv) {
  S.poi = S.poi || {}; S.poi[n.id] = Date.now(); save();
  const area = nearestArea(n.R, n.u, n.v), back = backToMap;
  const quick = (txt, extra) => { const res = emptyReward(); extra(res); res.exp *= expScale(lv); res.notes.push(txt); payOut(res); save(); back(); rewardScreen(res, [['Tiếp tục ▸']]); };
  if (n.type === 'vein') return quick(`💠 Tu luyện ở ${n.name}: linh khí thấm vào kinh mạch. Phúc lành "Linh khí" (+10% máu, +5% công) trong 5 trận.`, res => { res.exp = killExp(lv) * 45; S.boon = { name: 'Linh khí', hp: 0.1, atk: 0.05, n: 5 }; });
  if (n.type === 'temple' && Math.random() < 0.6) return quick(`⛩ Thắp hương ở ${n.name}. Phúc lành "Thần hộ" (+12% công) trong 5 trận.`, res => { res.gold = killGold(lv) * 5; S.boon = { name: 'Thần hộ', atk: 0.12, n: 5 }; });
  if (n.type === 'peak' || n.type === 'gate') {
    revealAt(n.R, n.u, n.v, baseR(n.R) * (n.type === 'gate' ? 7 : 5)); checkDiscovery(n.R);
    if (Math.random() < 0.6) return quick(`${POI_TYPES[n.type].icon} Từ ${n.name} nhìn ra bốn phía, sương mù quanh vùng tan đi.`, res => { res.exp = killExp(lv) * 10; res.stones[rollStone(lv, 'elite')] += randInt(1, 3); });
  }
  if (n.type === 'city' || n.type === 'lake' || Math.random() < 0.22) return quick(n.type === 'city' ? `🏯 Dạo ${n.name}: một thương nhân bán rẻ đồ quý, nghe được nhiều chuyện lạ.` : `✨ Kỳ ngộ ở ${n.name}: tìm thấy kho báu bị bỏ quên.`, res => {
    res.gold = killGold(lv) * randInt(8, 16); res.stones[rollStone(lv, 'elite')] += randInt(1, 3); if (Math.random() < 0.35) res.items.push(rollItem(lv, 'quest'));
  });
  const a = AREAS[area], pool = [...a.mobs, ...(EXTRA_MOBS[area] || [])], k = randInt(1, Math.min(maxFoesOf(area), S.team.length + 1));
  const foes = Array.from({ length: k }, (_, i) => [...pick(pool), i === 0 ? 'elite' : 'normal']);
  if (['realm', 'ruin', 'volcano', 'ice'].includes(n.type)) foes[0] = [...a.mini, 'leader'];
  const info = { title: `Thám hiểm ${n.name}`, areaId: area, lv, quest: null, enemies: foes.map(f => makeEnemy(f, lv)) };
  info.onResult = (win, fled, battle) => {
    if (fled) return back();
    if (!win) return resultScreen(false, info, battle.log, back);
    resultScreen(true, info, battle.log, () => {
      const r = grantRewards(info, battle.loot), extra = emptyReward();
      extra.stones[rollStone(lv, 'leader')] += randInt(2, 4);
      if (Math.random() < 0.5) extra.items.push(rollItem(lv, n.type === 'realm' ? 'questBoss' : 'quest'));
      if (Math.random() < 0.3) extra.chests = { [lv >= 100 ? 'gold' : lv >= 60 ? 'silver' : 'bronze']: 1 };
      extra.notes.push(`${(POI_TYPES[n.type] || POI_TYPES.ruin).icon} Sâu trong ${n.name} còn sót lại bảo vật.`);
      payOut(extra);
      ['gold', 'exp'].forEach(key => { r[key] += extra[key]; });
      r.stones = r.stones.map((v, i) => v + extra.stones[i]); r.items.push(...extra.items); r.notes.push(...extra.notes);
      save(); back(); rewardScreen(r, [['Tiếp tục ▸']]);
    });
  };
  startBattle(info);
}
function townVisit(n) {
  const fresh = emptyReward(), isNew = firstVisit(n, fresh);
  if (isNew) { payOut(fresh); save(); }
  S.townT = S.townT || {};
  const tea = (S.townT[n.id] || 0) + 6 * 3600 * 1000 - Date.now();
  modal(`<h3>🏘 ${n.name}</h3><p class="poitype">${n.sub || 'Thành thị'}</p><p>Người qua kẻ lại tấp nập. Thương nhân rao hàng, quán trà rì rầm chuyện thiên hạ.</p>${isNew ? `<p class="bounty">🧭 Lần đầu tới! +${fmt(fresh.gold)} vàng, +${fmt(fresh.exp)} EXP</p>` : ''}
    <div class="row"><button data-m="no">Rời đi</button><button data-m="shop">🏪 Dạo chợ</button>${tea <= 0 ? '<button class="gold" data-m="tea">🍵 Quán trà nghe ngóng</button>' : `<button disabled>🍵 ${Math.ceil(tea / 60000)} phút</button>`}</div>`, {
    shop: shopScreen,
    tea: () => {
      S.townT[n.id] = Date.now();
      const R = n.R, lv = spotLv(n.R, n.u, n.v), res = emptyReward();
      res.exp = killExp(lv) * 6 * expScale(lv);
      // tin đồn: chỉ đường tới một vùng còn trong sương mù gần đó
      const F = revealCircles(R);
      let hint = null;
      for (let k = 0; k < 40 && !hint; k++) { const a = Math.random() * 6.28, d = baseR(R) * (3 + Math.random() * 8), u = n.u + Math.cos(a) * d, v = n.v + Math.sin(a) * d; if (isLand(R, u, v) && !isRevealed(R, u, v)) hint = [u, v]; }
      if (hint && !F.all) { revealAt(R, hint[0], hint[1], baseR(R) * 3); res.notes.push(`🍵 Một lữ khách kể về vùng đất phía ${dirName(hint[0] - n.u, hint[1] - n.v)}. Sương mù ở đó đã tan.`); checkDiscovery(R); }
      else res.notes.push('🍵 Uống trà nghe chuyện giang hồ, ngộ ra đôi điều.');
      payOut(res); save(); backToMap(); rewardScreen(res, [['Tiếp tục ▸']]);
    },
  });
}
const dirName = (dx, dy) => { const a = Math.atan2(-dy, dx) * 180 / Math.PI; return a > 67 && a < 113 ? 'bắc' : a > 22 && a <= 67 ? 'đông bắc' : a > -22 && a <= 22 ? 'đông' : a > -67 && a <= -22 ? 'đông nam' : a > -113 && a <= -67 ? 'nam' : a > -158 && a <= -113 ? 'tây nam' : a >= 113 && a < 158 ? 'tây bắc' : 'tây'; };
function knEvent(n) {
  S.kn[n.id] = Date.now();
  const lv = areaLevel(n.area), res = emptyReward(), T = KN_TYPES[n.type];
  const done = txt => { res.exp *= expScale(lv); res.notes.push(txt); payOut(res); save(); backToMap(); rewardScreen(res, [['Tiếp tục ▸']]); };
  switch (n.type) {
    case 'treasure': res.gold = killGold(lv) * randInt(15, 30); res.items.push(rollItem(lv, Math.random() < 0.3 ? 'questBoss' : 'quest')); return done(`${T.icon} ${T.name}: bên trong toàn vàng bạc!`);
    case 'herb': res.stones[rollStone(lv, 'leader')] += randInt(2, 5); res.stones[rollStone(lv, 'elite')] += randInt(1, 3); return done(`${T.icon} Hái được ${T.name.toLowerCase()}, luyện thành đá nâng cấp.`);
    case 'sage': res.exp = killExp(lv) * randInt(30, 50); return done(`${T.icon} ${T.name} chỉ điểm vài chiêu, tu vi tăng mạnh.`);
    case 'shrine': S.boon = { name: 'Phúc thần', atk: 0.12, hp: 0.08, n: 6 }; res.gold = killGold(lv) * 5; return done(`${T.icon} ${T.name}: được ban phúc lành "Phúc thần" (+12% công, +8% máu) trong 6 trận.`);
    case 'merchant': addTokens(res, randInt(2, 5)); res.potions = { hp: randInt(1, 2), en: 1, atk: 1 }; return done(`${T.icon} Giúp ${T.name.toLowerCase()} tìm đường, được tặng Linh Phù và đan dược.`);
    default: {
      const a = AREAS[n.area], info = { title: T.name, areaId: n.area, lv, quest: null, enemies: [makeEnemy([...a.mini, 'leader'], lv)] };
      info.onResult = (win, fled, battle) => {
        if (fled) return backToMap();
        if (!win) return resultScreen(false, info, battle.log, backToMap);
        resultScreen(true, info, battle.log, () => { const r = grantRewards(info, battle.loot); r.chests = Object.assign(r.chests || {}, { [lv >= 100 ? 'gold' : 'silver']: 1 }); payOut({ ...emptyReward(), chests: { [lv >= 100 ? 'gold' : 'silver']: 1 } }); r.notes.push(`${T.icon} Thu phục linh thú, nhặt được rương báu.`); save(); backToMap(); rewardScreen(r, [['Tiếp tục ▸']]); });
      };
      return startBattle(info);
    }
  }
}
function spotEvent(n) {
  const R = n.R, area = nearestArea(R, n.u, n.v), r = Math.random();
  if (r < 0.35) {
    const info = wildBattle(area, 'Quái vật nơi hoang dã');
    const m = modal(`<h3>⚠ ${info.title}</h3><div class="foes">${info.enemies.map(e => `<div class="mini el-${e.el}"><div class="portrait big"><img src="${unitArt(e)}" alt=""></div><b>${e.name}</b><small>Lv ${e.level} ${RANK[e.rank].label}</small></div>`).join('')}</div>
      <div class="row"><button data-m="no">🏃 Tránh đi</button><button class="gold" data-m="fight">Chiến đấu ⚔</button></div>`, { fight: () => startBattle(info, backToMap, backToMap) });
    m.classList.add('alert');
    return;
  }
  if (r < 0.55) {
    const lv = areaLevel(area), res = emptyReward();
    res.gold = killGold(lv) * randInt(3, 8); if (Math.random() < 0.5) res.stones[rollStone(lv, 'normal')] += randInt(1, 2);
    res.notes.push(pick(['🌿 Nhặt được ít thảo dược quý.', '💰 Tìm thấy túi tiền ai đánh rơi.', '🪨 Đào được vài viên đá lạ.', '📜 Gặp tấm bia cổ, đọc xong thấy đầu óc minh mẫn.']));
    payOut(res); save();
    return rewardScreen(res, [['Tiếp tục ▸']]);
  }
  toast(`📍 Đã tới ${crumbAt(R, n.u, n.v, 12).split(' › ').pop()}`);
}

/* ===== SỔ NHIỆM VỤ (thay trưởng làng) ===== */
function trackerItems() {
  const out = [];
  for (const id of AREA_ORDER) {
    if (!isAreaOpen(id)) continue;
    const a = AREAS[id];
    reportable(id).forEach(q => out.push({ k: 'rep', t: `❓ ${q.name}`, s: 'Xong rồi · bấm để báo cáo', area: id }));
    activeQuests(a).forEach(i => out.push({ k: 'act', t: `✖ ${a.quests[i].name}`, s: `${PLACES[id][i]} · Lv ${a.quests[i].lv}`, area: id, i }));
  }
  const cur = S.map != null ? S.map : 0, offerN = offers(AREAS[cur]).filter(i => questState(AREAS[cur], i) === 'offer').length;
  if (offerN) out.push({ k: 'off', t: `❗ ${offerN} việc mới ở ${AREAS[cur].name}`, s: 'Bấm để nhận', area: cur });
  if (!out.length) {
    const nx = nextQuest();
    if (nx && isAreaOpen(nx.a.id)) out.push({ k: 'main', t: `➤ ${nx.q.name}`, s: `Đến ${nx.a.name}`, area: nx.a.id });
  }
  return out;
}
function renderTracker() {
  const el = document.getElementById('tracker');
  if (!el) return;
  const list = trackerItems();
  MV.trk = list;
  const collapsed = S.trkHide;
  el.innerHTML = `<button class="th" onclick="S.trkHide=!S.trkHide;save();renderTracker()">📜 Nhiệm vụ ${collapsed ? '▸' : '▾'}</button>${collapsed ? '' : list.slice(0, 4).map((t, n) => `<button class="ti k-${t.k}" data-act="trk" data-n="${n}"><b>${t.t}</b><small>${t.s}</small></button>`).join('') || '<p>Không có việc gì. Đi khám phá thôi!</p>'}`;
}
function trackerGo(n) {
  const t = MV.trk && MV.trk[n];
  if (!t) return;
  if (t.k === 'rep' || t.k === 'off') return questLog(t.area);
  buildGraph(realmOf(t.area));
  const node = MG.byId[t.k === 'act' ? `p${t.area}_${t.i}` : `h${t.area}`];
  if (realmOf(t.area) !== MV.R) return mapScreen({ R: realmOf(t.area), then: () => openSheet(node) });
  flyTo(node.u, node.v, Math.max(MAPC.cam.z, areaZoom(t.area)), 700, () => openSheet(node));
}
function questLog(focus) {
  const handlers = {}, cur = focus != null ? focus : S.map != null ? S.map : 0;
  const order = [cur, ...AREA_ORDER.filter(id => id !== cur)].filter(id => isAreaOpen(id));
  let body = '';
  for (const id of order) {
    const a = AREAS[id], rep = reportable(id), act = activeQuests(a), off = offers(a).filter(k => questState(a, k) === 'offer');
    if (!rep.length && !act.length && !off.length) continue;
    body += `<h4>${a.name} <small>${a.quests.filter(q => S.cleared[q.id]).length}/10</small></h4>`;
    rep.forEach((q, n) => {
      body += `<div class="job"><div><b>❓ ${q.name}</b><small>Đã xong · chờ báo cáo</small></div><button class="gold" data-m="rep${id}_${n}">Báo cáo</button></div>`;
      handlers[`rep${id}_${n}`] = () => {
        const r = reportQuest(q); delete accepted()[q.id]; save(); backToMap();
        const next = q === a.quests[9] ? () => playOutro(id, () => questLog(id)) : () => questLog(id);
        rewardScreen(r, [['Nhận thưởng', next]]);
      };
    });
    act.forEach(i => {
      body += `<div class="job"><div><b>✖ ${kindTag(a.quests[i])}${a.quests[i].name}</b><small>Tại ${PLACES[id][i]} · Lv ${a.quests[i].lv}</small>${giftTag(a.quests[i])}</div><button data-m="go${id}_${i}">Đi tới ▸</button></div>`;
      handlers[`go${id}_${i}`] = () => { buildGraph(realmOf(id)); const node = MG.byId[`p${id}_${i}`]; const goNow = () => travelTo(node, () => arrive(node)); document.getElementById('mapcv') && MV.R === node.R ? goNow() : mapScreen({ R: node.R, then: goNow }); };
    });
    off.forEach(i => {
      const q = a.quests[i], low = !S.admin && S.level < questMinLevel(q), [who, line] = q.story[0];
      body += `<div class="job"><div><b>${i === 9 ? '☠ ' : '❗ '}${kindTag(q)}${q.name}</b><small>${PLACES[id][i]} · quái Lv ${q.lv}${q.kind !== 'hunt' ? ` · ${QUEST_KINDS[q.kind].tag}` : ''}</small><em>${who}: ${storyText(line)}</em>${giftTag(q)}</div>
        <button class="${low ? '' : 'gold'}" data-m="take${id}_${i}">${low ? `Cần Lv ${questMinLevel(q)}` : 'Nhận'}</button></div>`;
      handlers[`take${id}_${i}`] = () => { if (low) { toast(`Cần đạt Lv ${questMinLevel(q)}`); return questLog(id); } acceptQuest(a, i); save(); renderTracker(); questLog(id); };
    });
  }
  const bs = S.map != null ? bountiesOf(S.map) : [];
  if (bs.length) body += `<h4>Việc lạ · ${AREAS[S.map].name}</h4>` + bs.map(b => `<div class="job"><div><b>${BOUNTY[b.type].icon} ${BOUNTY[b.type].name}</b><small>${PLACES[S.map][b.i]} — ${BOUNTY[b.type].desc}</small></div></div>`).join('');
  if (!body) { const nx = nextQuest(); body = nx ? `<p>Chưa có việc ở các vùng đã mở. Nhiệm vụ chính tiếp theo ở <b>${nx.a.name}</b> — cần hạ boss vùng trước để mở.</p>` : '<p>Thiên hạ thái bình, tất cả là nhờ thiếu hiệp.</p>'; }
  save();
  const m = modal(`<h3>📜 Sổ nhiệm vụ</h3><div class="jobs">${body}</div><div class="row"><button data-m="no">Đóng</button></div>`, handlers);
  m.classList.add('board');
  renderTracker();
}
const chiefModal = () => questLog();

/* ===== MENU GỌN ===== */
function fightMenu() {
  modal(`<h3>⚔ Chiến đấu</h3><div class="menugrid">
    <button data-m="hunt">🗡<b>Săn quái</b><small>${AREAS[S.map || 0].name}</small></button>
    <button data-m="idle">🔥<b>Cày ải</b><small>Treo máy cả khi offline</small></button>
    <button data-m="modes">🏟<b>Chế độ</b><small>Vực sâu, lôi đài, bí cảnh...</small></button>
    <button data-m="team">🛡<b>Đội hình</b><small>Xếp tướng ra trận</small></button></div><div class="row"><button data-m="no">Đóng</button></div>`, {
    hunt: huntMenu, idle: () => idleScreen(), modes: modesScreen, team: () => formationScreen(),
  });
}
function bagMenu() {
  modal(`<h3>🎒 Hành trang</h3><div class="menugrid">
    <button data-m="bag">⚔<b>Trang bị</b><small>Mặc, cường hóa, phân giải</small></button>
    <button data-m="vault">📦<b>Kho đồ</b><small>Rương, đá, đan dược</small></button>
    <button data-m="codex">📖<b>Sổ đồ</b><small>Bộ sưu tập trang bị</small></button>
    <button data-m="story">📜<b>Sử ký</b><small>Đọc lại cốt truyện</small></button></div><div class="row"><button data-m="no">Đóng</button></div>`, {
    bag: bagScreen, vault: () => vaultScreen(), codex: codexScreen, story: storyBook,
  });
}
function moreMenu() {
  const d = ['', '', ''].map((_, R) => (realmOpenM(R) ? `${REALMS[R].name}: ${discoverPct(R)}%` : '')).filter(Boolean).join(' · ');
  modal(`<h3>☰ ${playerName()}</h3><p class="poitype">🧭 Khám phá — ${d}</p>${S.boon ? `<p class="bounty">🙏 ${S.boon.name}: còn ${S.boon.n} trận</p>` : ''}<div class="menugrid">
    <button data-m="daily">📅<b>Hằng ngày</b><small>Điểm danh, nhiệm vụ ngày</small></button>
    <button data-m="help">❓<b>Cách chơi</b><small>Hướng dẫn</small></button>
    <button data-m="sound">${S.sound ? '🔊' : '🔇'}<b>Âm thanh</b><small>${S.sound ? 'Đang bật' : 'Đang tắt'}</small></button>
    <button data-m="fx">${fxLiteWanted() ? '🍃' : '✨'}<b>Hiệu ứng</b><small>${fxLiteWanted() ? 'Gọn, nhẹ máy' : 'Đầy đủ'}</small></button>
    <button data-m="cloud">☁<b>Đám mây</b><small>Lưu / chuyển máy</small></button>
    <button data-m="rename">👤<b>Đổi tên</b><small>${playerName()}</small></button>
    <button data-m="switch">⇄<b>Tài khoản</b><small>Đổi tài khoản</small></button>
    ${S.admin ? '<button data-m="admin">🔐<b>Admin</b><small>Công cụ</small></button>' : ''}</div><div class="row"><button data-m="no">Đóng</button></div>`, {
    daily: () => dailyScreen(), help: helpModal, cloud: () => cloudModal(villageScreen), rename: renameModal, switch: titleScreen, admin: adminScreen,
    sound: () => { S.sound = !S.sound; save(); moreMenu(); },
    fx: () => { S.fxLite = !fxLiteWanted(); FX.lite = S.fxLite; save(); toast(S.fxLite ? '🍃 Hiệu ứng gọn: bật' : '✨ Hiệu ứng đầy đủ'); moreMenu(); },
  });
}
function weatherModal() {
  const R = MV.R, u = MAPC.cam.u, v = MAPC.cam.v, now = Date.now(), w = weatherAt(R, u, v), W2 = WEATHER[w];
  const fc = [1, 2, 3].map(k => WEATHER[weatherAt(R, u, v, now + k * WSLOT)]);
  const env = { W: W2, night: nightFactor(R) >= 0.5, terrain: null };
  modal(`<h3>${W2.icon} Thời tiết · ${crumbAt(R, u, v, MAPC.cam.z).split(' › ').pop()}</h3><p>${envLines(env).join('<br>')}</p>
    <p class="poitype">Dự báo: ${fc.map((f, k) => `+${(k + 1) * 40}′ ${f.icon} ${f.name}`).join(' · ')}</p>
    <p><small>Thời tiết thay đổi mỗi 40 phút và khác nhau theo từng vùng. Trận đánh chịu ảnh hưởng thời tiết ở làng của vùng đó. ${R === 0 ? 'Phàm Giới có ngày đêm theo giờ thật.' : ''}</small></p><div class="row"><button data-m="no">Đóng</button></div>`);
}
function searchModal() {
  const m = modal(`<h3>🔍 Tìm địa danh</h3><input id="msq" placeholder="Tên làng, địa danh, thành thị..." autocomplete="off"><div class="sres" id="msr"></div><div class="row"><button data-m="no">Đóng</button></div>`);
  const inp = m.querySelector('#msq'), out = m.querySelector('#msr');
  const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
  const run = () => {
    const q = norm(inp.value.trim());
    const all = [0, 1, 2].filter(realmOpenM).flatMap(R => { buildGraph(R); return MG.nodes[R]; });
    const hits = all.filter(n => (!q || norm(n.name).includes(q) || (n.area != null && norm(AREAS[n.area].name).includes(q))) && (n.kind === 'hub' ? isAreaOpen(n.area) || isRevealed(n.R, n.u, n.v) : n.kind === 'place' ? isAreaOpen(n.area) : isRevealed(n.R, n.u, n.v))).slice(0, 30);
    out.innerHTML = hits.map(n => `<button data-id="${n.id}">${n.kind === 'hub' ? '🏯' : n.kind === 'place' ? PLACE_ICON[placeType(n.area, n.i)] || '📍' : n.kind === 'town' ? '🏘' : (POI_TYPES[n.type] || POI_TYPES.ruin).icon} <b>${n.name}</b><small>${REALMS[n.R].name}${n.area != null ? ' · ' + AREAS[n.area].name : ''}</small></button>`).join('') || '<p>Không thấy (có thể còn trong sương mù).</p>';
  };
  inp.oninput = run; run(); setTimeout(() => inp.focus(), 50);
  out.onclick = e => {
    const b = e.target.closest('[data-id]');
    if (!b) return;
    const n = MG.byId[b.dataset.id]; m.remove();
    const z = n.kind === 'hub' ? areaZoom(n.area) : n.kind === 'place' ? areaZoom(n.area) + 0.6 : Math.max(MAPC.cam.z, n.minZ + 1.5);
    if (n.R !== MV.R) return mapScreen({ R: n.R, cam: { u: n.u, v: n.v, z }, then: () => openSheet(n) });
    flyTo(n.u, n.v, z, 900, () => openSheet(n));
  };
}

/* ===== thay các màn hình cũ ===== */
function worldScreen(realm) { mapScreen({ R: typeof realm === 'number' ? realm : mapState().R, overview: true }); }
function questScreen(areaId) { mapScreen(realmOf(areaId) === MV.R && MV.camSet ? { keep: true } : { R: realmOf(areaId), area: areaId }); }
