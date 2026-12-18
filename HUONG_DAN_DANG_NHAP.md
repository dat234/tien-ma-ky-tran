# Bật đăng nhập Google và chơi trên iPhone

Game là trang web tĩnh. Để chơi trên iPhone (kể cả iPhone 8 / iOS 16) ở bất cứ đâu và đăng nhập Google,
cách dễ và **miễn phí** nhất là dùng **Firebase** (của Google): vừa chứa trang game, vừa lo đăng nhập và lưu dữ liệu.

> Vì sao không dùng GitHub Pages? Repo GitHub để **riêng tư** thì GitHub Pages chỉ chạy với gói trả phí.
> Firebase Hosting miễn phí và trang game vẫn chỉ ai có link mới biết.

## Bước 1 — Tạo dự án Firebase (5 phút, làm trên máy tính)
1. Vào https://console.firebase.google.com → **Add project / Thêm dự án**, đặt tên ví dụ `tien-ma-ky-tran`
   (có thể tắt Google Analytics).
2. Trong dự án: **Build → Authentication → Get started → Sign-in method → Google → Enable → Save**.
3. **Build → Firestore Database → Create database** → chọn vùng gần (asia-southeast1) → **Production mode**.
4. Bánh răng ⚙ **Project settings → General → Your apps → biểu tượng `</>` (Web)** → đặt tên → Register.
   Firebase hiện một đoạn `const firebaseConfig = { apiKey: ..., authDomain: ..., projectId: ..., ... }`.

## Bước 2 — Dán cấu hình vào game
Mở `js/firebase-config.js`, thay dòng `window.FIREBASE_CONFIG = null;` bằng:

```js
window.FIREBASE_CONFIG = {
  apiKey: "...",
  authDomain: "ten-du-an.firebaseapp.com",
  projectId: "ten-du-an",
  appId: "...",
};
```
**Quan trọng cho iPhone:** sửa `authDomain` thành `ten-du-an.web.app` (đúng địa chỉ trang game ở bước 3),
nếu không Safari sẽ chặn đăng nhập. Trong Authentication → Settings → Authorized domains phải có `ten-du-an.web.app` (thường có sẵn).

(Các giá trị này không phải mật khẩu, để trong code web là bình thường; dữ liệu được bảo vệ bằng `firestore.rules`.)

## Bước 3 — Đưa game lên mạng (máy đã có Node.js)
Mở PowerShell trong thư mục game, chạy lần lượt:

```powershell
npx firebase-tools login
```
```powershell
npx firebase-tools use --add
```
(chọn dự án vừa tạo)
```powershell
npx firebase-tools deploy
```
Xong sẽ có địa chỉ dạng `https://ten-du-an.web.app` — mở bằng Safari trên iPhone, bấm **☁ Đăng nhập Google**.
Trong Safari: nút Chia sẻ → **Thêm vào MH chính** để có biểu tượng như ứng dụng.

Mỗi lần cập nhật game, chỉ cần chạy lại `npx firebase-tools deploy`.

## Không muốn dùng Firebase?
- **Mã chuyển dữ liệu**: trong game bấm ☁ → "Tạo mã cho tài khoản này" → dán sang máy khác → "Nhập mã".
- **Chơi qua Wi-Fi nhà**: chạy `ChoiTrenDienThoai.bat` trên máy tính, mở địa chỉ hiện ra bằng Safari trên iPhone.
