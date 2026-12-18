# Tiên Ma Kỳ Trận

**▶ Chơi ngay (máy tính, iPhone, Android):** https://dat234.github.io/tien-ma-ky-tran/

Game ghép ngọc đối kháng 10x10 (tu tiên + ma pháp châu Âu). Mở `index.html` bằng Chrome/Edge là chơi được, không cần cài gì.
Tiến trình lưu trong trình duyệt.

## Mới thêm
- **Đội hình & Trang bị chung một màn**: bấm đồ là mặc, nút ✕ tháo nhanh, xem ▲/▼ lực chiến.
- **Hằng ngày**: điểm danh 7 ngày, 4 nhiệm vụ ngày + rương; **Thành tựu** nhiều mốc.
- **Đột phá tướng** (✦ 0–10, mỗi bậc +4% máu/công/giáp) bằng 💠 Hồn Tinh rơi từ tinh anh / thống lĩnh / boss.
- **Đan dược** dùng trong trận (phím 4 5 6): hồi máu, năng lượng, tăng công. Mua ở cửa hàng hoặc rơi từ quái.
- **Kinh tế vàng** tăng theo hàm mũ: cuối game đồ Thánh/Chí Tôn hàng tỷ – chục tỷ.
- **Auto** ưu tiên ghép 5 ô thẳng để tạo ô đa sắc.
- **☁ Tài khoản**: đăng nhập Google + lưu đám mây (Firebase, xem `HUONG_DAN_DANG_NHAP.md`), hoặc mã chuyển dữ liệu giữa các máy.
- **Săn liên tục**: tự đánh, tự nhận thưởng, dừng khi thua hoặc bấm ⏹.
- **Dọn kho nhanh**: bán hoặc phân giải hàng loạt đồ yếu thành đá (không đụng đồ đang mặc, đồ bộ, Chí Tôn, đồ +5).
- **Bí Cảnh** theo ngày trong tuần: Kim Khố (vàng), Linh Thạch Động (đá), Hồn Điện (Hồn Tinh, đan) — 3 lượt/ngày.
- Chơi trên điện thoại qua Wi-Fi nhà: chạy `ChoiTrenDienThoai.bat`.

## Luật chính
- Hai bên đánh theo thời gian thực, mỗi bên một bàn cờ. Mỗi lúc chỉ một tướng đấu một quái.
- Cấp tối đa 200, 10 bản đồ (Lv 1–199). Xong nhiệm vụ phải về báo trưởng làng mới nhận thưởng.
- Nhiều tài khoản lưu riêng, chỉ mất khi bấm xóa. Có tài khoản Admin (mở hết bản đồ, đặt cấp, lấy mọi đồ, bất tử).
- 7 hệ, 17 nhân vật; đổi tướng giữa trận (Q W E). 3 tướng gốc theo cốt truyện; 14 tướng còn lại xuất hiện lần lượt từ yếu đến mạnh, xen kẽ mua ở quán và thưởng nhiệm vụ (`HERO_PATH` trong js/heroes.js).
- Mỗi vùng có bản đồ riêng: nhận việc ở làng, tới dấu X đỏ, về báo cáo; có việc lạ và kỳ ngộ.
- Chế độ: lôi đài đơn/đội có đặt cược, Vực Sâu, chiêu mộ.
- Cốt truyện: khai màn, mở và kết 10 chương, thoại trước boss, hồi kết; bỏ qua được, đọc lại ở nút 📖.
- Thua không nhận gì. Boss cần cày thêm cấp, kiếm đồ và nâng cấp mới thắng được.
- 380 trang bị, 7 phẩm bậc, 6 loại vũ khí, đặc quyền từ Lv40, đồ bộ từ Lv80, 5 bộ Chí Tôn ở Lv120.
- Nâng cấp tối đa +10 bằng 4 loại đá; đồ rơi ra có thể sẵn tối đa +5.
- Cửa hàng chỉ bán đồ Thường (chỉ số thấp nhất).

## Cấu trúc
| File | Nội dung |
|---|---|
| js/data.js | Tướng, kỹ năng, chỉ số theo cấp, đá nâng cấp, cân bằng |
| js/items.js | Phẩm bậc, loại vũ khí, danh sách trang bị, đặc quyền, đồ bộ |
| js/world.js | 10 map, 100 nhiệm vụ, cốt truyện, chiêu riêng của thống lĩnh và boss |
| js/heroes.js | Nhân vật mới, bộ chiêu, phần phá bàn và hiệu ứng cộng thêm (`BOARD_BOOST`) |
| js/story.js | Toàn bộ lời truyện và màn trình chiếu |
| js/region.js | Bản đồ từng khu, địa danh, việc lạ, kỳ ngộ |
| js/modes.js | Lôi đài, Vực Sâu, chiêu mộ |
| js/vfx.js | Hiệu ứng từng chiêu: thần thú, trận pháp, thiên tượng (bảng `SHOWS`) |
| js/heroart.js | Tranh nhân vật mới |
| js/state.js | Lưu game, chỉ số nhân vật, sức mạnh quái, phần thưởng, tỉ lệ rơi |
| js/board.js | Luật ghép, ô đặc biệt, vẽ bàn cờ |
| js/battle.js | Sát thương, kỹ năng, đặc quyền, AI hai bên |
| js/ui.js | Làng, bản đồ, kho đồ, cửa hàng |
| js/screens.js | Màn mặc đồ, sổ trang bị, màn kết thúc và nhận thưởng |
| js/admin.js | Tài khoản Admin và bảng điều khiển |
| js/gfx.js | Biểu tượng ô cờ, hiệu ứng, âm thanh |
| js/art.js | Tranh tướng, quái, boss (khai báo `CUSTOM_ART` để dùng ảnh riêng trong thư mục assets/) |
| js/gearart.js | Tranh trang bị |
| js/scene.js | Phong cảnh, nhân vật toàn thân, biểu tượng |
| js/mapart.js | Đảo thế giới, địa danh, địa hình bản đồ nhiệm vụ |

## Chỉnh nhanh
- Độ khó, độ cày, tỉ lệ gặp quái: `BALANCE` trong js/data.js; `RANK`, `questBoost` trong js/state.js
- Mốc năng lượng: `SKILL_COST` trong js/data.js
- Phẩm bậc, đặc quyền và trần đặc quyền: `TIERS`, `PERKS`, `PERK_CAP` trong js/items.js

## Bản mở rộng: 3 hệ mới, phẩm đồ tới Lv200, bộ Vĩnh Hằng
- **Hệ mới:** Thủy (hồi máu, khống chế), Tinh Tú (chí mạng, năng lượng), U Hồn (hút máu, rút năng lượng), mỗi hệ có quái riêng ở các vùng.
- **Tướng mới:** Lạc Thần (Lv50), Merlin (Lv92), Mạnh Bà (Lv112), Poseidon (Lv136), Tử Vi Tinh Quân (Lv172), Thanatos (Lv192).
- **Phẩm đồ:** thêm Đế Phẩm 140, Thiên Đạo 160, Hồng Mông 180, Vĩnh Hằng 200 (đủ mốc 0-20-40-...-200).
- **Chủng loại:** thêm vũ khí Phiến, Liêm Đao, Ma Thư cùng giáp/quần/nhẫn kiểu mới, tổng ~1.300 món.
- **8 bộ Vĩnh Hằng (Lv180+):** Thiên Đế, Tinh Thần Vĩnh Dạ, Minh Vương Thu Hồn, Hải Hoàng Bất Tử, Tổ Long Khai Thiên, Thái Cực Vô Cực, Thánh Linh Thiên Sứ, Bàn Cổ Bất Hoại, với 6 nội tại riêng.
- **Kho đồ:** lọc theo phẩm/đồ bộ/chưa mặc/đã khóa, xếp theo cấp/phẩm/lực chiến/mới nhặt, khóa đồ chống bán và dọn nhầm.
