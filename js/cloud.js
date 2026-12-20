'use strict';
/* ===== TÀI KHOẢN ĐÁM MÂY: đăng nhập Google (Firebase) và mã chuyển dữ liệu giữa các máy =====
   - Có FIREBASE_CONFIG: đăng nhập Google, mỗi tài khoản game tự lưu lên mây, máy khác đăng nhập là tải về.
   - Không có: vẫn chuyển được bằng "Mã chuyển dữ liệu" (copy/dán) hoặc file .tmkt. */

const CLOUD = {
  on: !!window.FIREBASE_CONFIG,
  user: null, db: null, auth: null, busy: false, last: 0, timer: null, status: '',
  SDK: 'https://www.gstatic.com/firebasejs/10.12.2/',

  /** Nạp Firebase khi cần (chỉ khi đã cấu hình). */
  async init() {
    if (!this.on || this.auth) return;
    const load = f => new Promise((ok, bad) => { const s = document.createElement('script'); s.src = this.SDK + f; s.onload = ok; s.onerror = bad; document.head.appendChild(s); });
    try {
      await load('firebase-app-compat.js');
      await Promise.all([load('firebase-auth-compat.js'), load('firebase-firestore-compat.js')]);
      firebase.initializeApp(window.FIREBASE_CONFIG);
      this.auth = firebase.auth(); this.db = firebase.firestore();
      await this.auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL);
      this.auth.getRedirectResult().catch(e => toast('Đăng nhập lỗi: ' + (e.code || e.message)));
      this.auth.onAuthStateChanged(async u => {
        this.user = u;
        if (u) { await this.pullAll(true); toast(`☁ Đã đăng nhập: ${u.displayName || u.email}`); }
        if (!S && typeof titleScreen === 'function' && document.querySelector('.title')) titleScreen();
      });
    } catch (e) { this.on = false; this.status = 'Không tải được Firebase (mất mạng?)'; }
  },

  async signIn() {
    if (!this.auth) await this.init();
    if (!this.auth) return toast(this.status || 'Chưa bật đăng nhập');
    const p = new firebase.auth.GoogleAuthProvider();
    // iPhone/iPad: dùng chuyển trang (popup hay bị Safari chặn)
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
    try { if (ios) await this.auth.signInWithRedirect(p); else await this.auth.signInWithPopup(p); }
    catch (e) { if (!ios) await this.auth.signInWithRedirect(p).catch(x => toast('Đăng nhập lỗi: ' + x.code)); }
  },
  async signOut() { if (this.auth) await this.auth.signOut(); this.user = null; toast('Đã đăng xuất (dữ liệu trên máy vẫn giữ)'); },

  col() { return this.db.collection('players').doc(this.user.uid).collection('accounts'); },

  /** Đẩy một tài khoản lên mây. */
  async push(id, data) {
    if (!this.user || !this.db || !data) return;
    try { await this.col().doc(id).set({ data: JSON.stringify(data), played: data.played || Date.now(), name: data.name || '', level: data.level || 1 }); this.last = Date.now(); this.status = 'Đã lưu lên mây ' + new Date().toLocaleTimeString('vi-VN'); }
    catch (e) { this.status = 'Lưu mây lỗi: ' + (e.code || e.message); }
  },
  /** Lưu chậm: gom nhiều lần save() trong 15 giây thành một lần đẩy. */
  schedule() {
    if (!this.user || !S) return;
    clearTimeout(this.timer);
    const id = ACCOUNT, data = S;
    this.timer = setTimeout(() => this.push(id, data), Date.now() - this.last > 60000 ? 1500 : 15000);
  },
  /** Tải mọi tài khoản trên mây về; bản nào mới hơn thì thắng. Rồi đẩy những bản trên máy mới hơn lên. */
  async pullAll(quiet) {
    if (!this.user || this.busy) return;
    this.busy = true;
    try {
      const snap = await this.col().get(), seen = new Set();
      let down = 0, up = 0;
      snap.forEach(doc => {
        seen.add(doc.id);
        const remote = doc.data(), raw = localStorage.getItem(SAVE_PREFIX + doc.id);
        const local = raw ? JSON.parse(raw) : null;
        if (!local || (remote.played || 0) > (local.played || 0)) { localStorage.setItem(SAVE_PREFIX + doc.id, remote.data); down++; }
      });
      for (const a of listAccounts()) {
        const r = snap.docs.find(d => d.id === a.id);
        if (!seen.has(a.id) || (a.data.played || 0) > ((r && r.data().played) || 0)) { await this.push(a.id, a.data); up++; }
      }
      this.status = `Đồng bộ xong: tải về ${down}, đẩy lên ${up}`;
      if (!quiet) toast('☁ ' + this.status);
    } catch (e) { this.status = 'Đồng bộ lỗi: ' + (e.code || e.message); toast(this.status); }
    this.busy = false;
  },
  async remove(id) { if (this.user && this.db) try { await this.col().doc(id).delete(); } catch (e) { /* bỏ qua */ } },
};

/* ----- Mã chuyển dữ liệu: nén bản lưu thành một chuỗi để dán sang máy khác ----- */
const b64 = {
  enc: bytes => { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(s); },
  dec: str => Uint8Array.from(atob(str), c => c.charCodeAt(0)),
};
async function pipeBytes(bytes, stream) {
  const out = new Response(new Blob([bytes]).stream().pipeThrough(stream));
  return new Uint8Array(await out.arrayBuffer());
}
async function exportCode(data) {
  const raw = new TextEncoder().encode(JSON.stringify({ id: ACCOUNT, data }));
  if (typeof CompressionStream !== 'undefined') return 'TMKT1:' + b64.enc(await pipeBytes(raw, new CompressionStream('gzip')));
  return 'TMKT0:' + b64.enc(raw);
}
async function importCode(code) {
  code = String(code || '').trim().replace(/\s+/g, '');
  // mã khôi phục ngắn (vd KP7Q4M2X): tải file khôi phục đặt sẵn trên trang
  if (/^KP[A-Z0-9]{4,12}$/i.test(code)) {
    const res = await fetch(`khoiphuc/${code.toUpperCase()}.tmkt?t=${Date.now()}`, { cache: 'no-store' }).catch(() => null);
    if (!res || !res.ok) throw new Error('Không tìm thấy mã khôi phục này');
    code = (await res.text()).trim().replace(/\s+/g, '');
  }
  const [tag, body] = code.split(':');
  if (!body || !/^TMKT[01]$/.test(tag)) throw new Error('Mã không đúng');
  let bytes = b64.dec(body);
  if (tag === 'TMKT1') {
    if (typeof DecompressionStream === 'undefined') throw new Error('Trình duyệt này quá cũ để đọc mã nén. Hãy dùng file .tmkt');
    bytes = await pipeBytes(bytes, new DecompressionStream('gzip'));
  }
  const pack = JSON.parse(new TextDecoder().decode(bytes));
  if (!pack.data || !pack.data.heroes) throw new Error('Mã không chứa tài khoản');
  return pack;
}
/** Lưu tài khoản vừa nhập; trùng mã thì ghi đè nếu bản nhập mới hơn. */
function storeImported(pack) {
  const id = pack.id && /^[\w-]+$/.test(pack.id) ? pack.id : newAccountId();
  localStorage.setItem(SAVE_PREFIX + id, JSON.stringify(pack.data));
  return id;
}

/** Cửa sổ quản lý: đăng nhập Google, xuất/nhập mã. */
function cloudModal(after = () => {}) {
  const u = CLOUD.user, cur = S;
  const cloudPart = !CLOUD.on
    ? `<p class="dim">Đăng nhập Google chưa bật trên bản này (cần dán cấu hình Firebase — xem HUONG_DAN_DANG_NHAP.md). Bạn vẫn chuyển dữ liệu được bằng mã bên dưới.</p>`
    : u ? `<p>☁ Đang đăng nhập: <b>${cleanName(u.displayName) || u.email}</b><br><small>${CLOUD.status || 'Tự lưu lên mây sau mỗi trận.'}</small></p>
        <div class="row"><button class="gold" data-c="sync">⇅ Đồng bộ ngay</button><button data-c="out">Đăng xuất</button></div>`
      : `<p>Đăng nhập để chơi tiếp trên mọi máy (iPhone, máy tính...). Các tài khoản game trên máy này sẽ tự lưu lên mây.</p>
        <div class="row"><button class="gold" data-c="in">🔑 Đăng nhập bằng Google</button></div>`;
  const m = modal(`<div class="cloudbox"><h3>☁ Tài khoản & chuyển dữ liệu</h3>${cloudPart}
    <hr><h4>Mã chuyển dữ liệu</h4>
    <p class="dim">Không cần mạng: tạo mã ở máy này, dán vào máy kia (ô bên dưới) là có ngay tài khoản.</p>
    ${cur ? '<div class="row"><button data-c="exp">📋 Tạo mã cho tài khoản này</button><button data-c="file">💾 Tải file .tmkt</button></div>' : ''}
    <textarea id="tcode" rows="4" placeholder="Dán mã TMKT... hoặc gõ mã khôi phục ngắn (KP...) vào đây"></textarea>
    <div class="row"><button class="gold" data-c="imp">⬇ Nhập mã</button><label class="btnlike">📂 Mở file .tmkt<input id="tfile" type="file" accept=".tmkt,.txt" hidden></label><button data-m="close">Đóng</button></div></div>`, { close: after });
  const close = () => m.remove();
  const acts = {
    in: () => CLOUD.signIn(),
    out: async () => { await CLOUD.signOut(); close(); cloudModal(after); },
    sync: async () => { await CLOUD.pullAll(); close(); cloudModal(after); },
    exp: async () => {
      const code = await exportCode(cur), box = m.querySelector('#tcode');
      box.value = code; box.select();
      try { await navigator.clipboard.writeText(code); toast('Đã chép mã — dán sang máy kia'); } catch (e) { toast('Hãy chép mã trong ô'); }
    },
    file: async () => {
      const code = await exportCode(cur), a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([code], { type: 'text/plain' }));
      a.download = `${cleanName(cur.name) || 'taikhoan'}-Lv${cur.level}.tmkt`; a.click();
    },
    imp: async () => {
      try {
        const pack = await importCode(m.querySelector('#tcode').value), id = storeImported(pack);
        if (CLOUD.user) CLOUD.push(id, pack.data);
        toast(`Đã nhập "${cleanName(pack.data.name) || DEFAULT_NAME}" Lv ${pack.data.level}`);
        close(); if (!S) titleScreen();
      } catch (e) { toast(e.message); }
    },
  };
  m.addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) acts[b.dataset.c](); });
  m.querySelector('#tfile').onchange = async e => { m.querySelector('#tcode').value = await e.target.files[0].text(); };
}

CLOUD.init();
