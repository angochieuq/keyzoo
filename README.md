<div align="center">
  <img src="docs/icon.png" alt="Bàn phím 12 con giáp" width="120" />
  <h1>Bàn phím 12 con giáp</h1>
  <p><strong>Thú cưng 12 con giáp Việt Nam ngồi trên màn hình, gõ phím cùng bạn, troll bạn mỗi ngày.</strong></p>
  <p>Windows 10/11 · 1 file .exe · Miễn phí · Mã nguồn mở (MIT)</p>
</div>

![12 con giáp](docs/preview.png)

## Tải về

Vào mục [**Releases**](../../releases/latest):

| File | Dùng khi |
| --- | --- |
| `12ConGiap-v*.exe` | Chạy luôn, không cần cài. Chép vào Desktop hoặc Documents rồi bấm đúp. |
| `12ConGiap-CaiDat-v*.exe` | Cài đặt bình thường (có shortcut, gỡ cài đặt được, tự tải WebView2 nếu máy thiếu). |

> Lần đầu chạy, Windows SmartScreen có thể cảnh báo vì file chưa có chữ ký số. Bấm **More info → Run anyway**.

## Có gì vui

- **12 con giáp kiểu Việt**: Tý (Chuột), Sửu (Trâu nước), Dần (Hổ), **Mão là Mèo** (không phải Thỏ), Thìn (Rồng), Tỵ (Rắn), Ngọ (Ngựa), Mùi (Dê), Thân (Khỉ), Dậu (Gà trống), Tuất (Chó vàng), Hợi (Lợn). Con nào cũng đeo dây đỏ với đồng xu vàng lấy may.
- **Gõ phím theo bản tính**: con vật gõ đúng phím bạn bấm trên bàn phím cơ 65%.
  - Gà mổ bằng mỏ, Rắn chọt bằng đuôi thon nhọn, Khỉ quơ đuôi bấm phím xa.
  - Trâu dậm móng chậm mà chắc, Ngựa nhấc móng phi nước đại.
  - Hổ vồ cả hai chân khi bấm Space, Rồng phun lửa khi bấm Enter, Chó càng gõ đuôi càng vẫy.
- **Phím nảy, tiếng "cóc cóc", chữ bay lên** mỗi lần gõ.
- **Mắt nhìn theo chuột**, đầu nghiêng theo.
- **10 biểu cảm** đổi theo cách bạn làm việc:
  - đang gõ thì chăm chú
  - Enter thì vui
  - xoá nhiều thì cáu, xoá nhiều quá thì mếu
  - bỏ máy 3 phút thì ngủ, gõ lại thì giật mình
  - bấm vào thì thả tim
- **Gần 300 câu thoại troll**, có trend Việt Nam: *"Gõ ít thôi!"*, *"Còn cái nịt! Lương tháng này còn cái nịt!"*, *"Alt+Tab nhanh vậy, sếp tới hả?"*, *"Giờ này còn làm? Sếp có trả OT không?"*… Có phản ứng với Ctrl+C/V/Z/S, Caps Lock, chụp màn hình, giờ cơm trưa, chiều thứ Sáu.
- **Không phiền**: nền trong suốt, bấm xuyên qua được, nhớ vị trí, tự mở cùng Windows.

## Cách dùng

- **Kéo** để di chuyển. **Bấm** để xoa đầu.
- **Chuột phải** vào thú cưng, hoặc vào icon ở khay hệ thống, để mở menu:
  - chọn con giáp
  - kích thước (Nhỏ / Vừa / Lớn)
  - tiếng gõ phím
  - hiện chữ khi gõ
  - luôn nằm trên cùng
  - mở cùng Windows
  - ẩn / hiện, thoát

## Quyền riêng tư

App nghe phím bấm toàn máy để con vật gõ theo, nhưng **chỉ dùng vị trí phím** (ví dụ "phím A"). App không lưu, không gửi đi đâu và không có kết nối mạng. Phím giả do phần mềm gửi (UniKey/EVKey bỏ dấu, macro) được bỏ qua.

> ⚠️ Tính năng **"Hiện chữ khi gõ"** cho chữ của phím bay lên màn hình, nên người đứng sau có thể nhìn thấy khi bạn gõ mật khẩu. Tắt nó trong menu chuột phải nếu cần.

## Tự build

Cần [Node.js](https://nodejs.org), [Rust](https://rustup.rs) và Visual Studio Build Tools (C++).

```bash
cd app
npm install
npm run build
```

File ra ở `app/src-tauri/target/release/` (bản chạy liền `congiap.exe`) và `app/src-tauri/target/release/bundle/nsis/` (bản cài đặt).

| Thư mục / file | Nội dung |
| --- | --- |
| `app/ui/zodiac.js` | Hình 12 con giáp (vẽ bằng SVG) và cách từng con gõ phím |
| `app/ui/lines.js` | Toàn bộ câu thoại, sửa thoải mái |
| `app/ui/main.js` | Hoạt ảnh, biểu cảm, bong bóng thoại, tiếng gõ |
| `app/src-tauri/src/main.rs` | Cửa sổ trong suốt, menu, bắt phím toàn máy (Tauri v2 + Rust) |
| `art-preview/12-con-giap.html` | Trang xem trước hình và biểu cảm, mở bằng trình duyệt |

## Cảm ơn

Lấy cảm hứng từ [KuroCat](https://github.com/qianyiai/KuroCat) (MIT). Tiếng gõ phím và tiếng rừ rừ lấy từ KuroCat, giấy phép kèm trong [`app/ui/sounds/LICENSE-KuroCat.txt`](app/ui/sounds/LICENSE-KuroCat.txt). Toàn bộ hình 12 con giáp, cách gõ và câu thoại là của dự án này.

## Giấy phép

[MIT](LICENSE)
