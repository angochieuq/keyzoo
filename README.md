<div align="center">
  <img src="docs/icon.png" alt="KeyZoo" width="120" />
  <h1>KeyZoo</h1>
  <p><strong>Sở thú bàn phím: 19 con vật (12 con giáp Việt Nam, gấu trúc, capybara, mèo thần tài…) ngồi trên màn hình, gõ phím cùng bạn, gọi tên bạn, nhắc bạn uống nước và troll bạn mỗi ngày.</strong></p>
  <p>Windows · macOS · Linux · Miễn phí · Mã nguồn mở (MIT)</p>
</div>

![Cả đàn KeyZoo](docs/preview.png)

## Tải về

Vào mục [**Releases**](../../releases/latest):

| Máy | Tải file | Ghi chú |
| --- | --- | --- |
| Windows 10/11 | `Windows-KeyZoo-ChayLuon-v*.exe` | **Chạy luôn**, không cần cài. Chép vào Desktop hoặc Documents rồi bấm đúp. |
| Windows 10/11 | `Windows-KeyZoo-CaiDat-v*.exe` | **Cài đặt** bình thường (có shortcut, gỡ cài đặt được, tự tải WebView2 nếu máy thiếu). |
| macOS 10.15+ (Intel và chip M) | `MacOS-KeyZoo-v*.dmg` | Mở file, kéo KeyZoo vào Applications. |
| Linux Ubuntu, Debian | `Linux-KeyZoo-Ubuntu-Debian-v*.deb` | `sudo apt install ./Linux-KeyZoo-Ubuntu-Debian-v*.deb` |
| Linux bản khác | `Linux-KeyZoo-v*.AppImage` | `chmod +x` rồi chạy. |

> **Windows:** lần đầu chạy, SmartScreen có thể cảnh báo vì file chưa có chữ ký số. Bấm **More info → Run anyway**.
>
> **Quyền admin (Windows):** tài khoản admin sẽ được hỏi UAC khi mở KeyZoo bằng tay; KeyZoo chạy quyền admin để thú cưng thấy cả phím gõ trong các cửa sổ chạy admin. "Mở cùng Windows" khi đó dùng Task Scheduler (tác vụ *KeyZoo*), bật máy không bị hỏi. Tài khoản thường chạy bình thường, không bị hỏi gì. Lưu ý: khi KeyZoo chạy quyền admin, UniKey/EVKey cũng phải chạy quyền admin thì mới gõ được dấu trong ô *Đặt Tên - Màu Sắc* và *Nhắc nhở*.
>
> **macOS:** app chưa được Apple ký nên lần đầu mở sẽ bị chặn. Chuột phải vào KeyZoo → **Open** → **Open**. Nếu báo "bị hỏng", chạy `xattr -cr /Applications/KeyZoo.app` trong Terminal. Sau đó bật KeyZoo trong **System Settings → Privacy & Security → Input Monitoring** (và **Accessibility** nếu được hỏi), nếu không thú cưng sẽ không thấy phím bạn gõ.
>
> **Linux:** cần phiên đăng nhập X11, hoặc app chạy qua XWayland. Trên Wayland thuần, thú cưng có thể không thấy phím gõ ở các app khác. Nền trong suốt cần trình quản lý cửa sổ có compositor (GNOME, KDE đều có sẵn).
>
> Đang dùng bản cũ "12 Con Giáp"? Thoát bản cũ rồi chạy KeyZoo. KeyZoo giữ nguyên con vật, kích thước, vị trí đã chọn và tự tắt mục khởi động cùng Windows của bản cũ.

## Có gì vui

- **19 con vật**:
  - 12 con giáp kiểu Việt: Tý (Chuột), Sửu (Trâu nước), Dần (Hổ), **Mão là Mèo** (không phải Thỏ), Thìn (Rồng), Tỵ (Rắn), Ngọ (Ngựa), Mùi (Dê), Thân (Khỉ), Dậu (Gà trống), Tuất (Chó vàng), Hợi (Lợn).
  - Thêm **Gấu trúc**, **Capybara** đội trái quýt, **Thỏ**, **Cáo**, **Chim cánh cụt**, **Ếch** và **Mèo thần tài** vàng ánh kim đeo kính đen, một tay gồng cơ bắp, một tay gõ phím.
- **Của riêng từng người** (chuột phải → *Đặt Tên - Màu Sắc…*, lần đầu mở app sẽ tự hỏi):
  - **Tên của bạn** và **cách gọi**: anh / chị / em / bạn / sếp / 3by / ox / bx, hoặc tự ghi kiểu gì cũng được ("ox húi", "bx hơm"…). Đặt tên "Lan", chọn "Chị" thì thú cưng xưng "em" và gọi "chị Lan": *"Tay chị Lan gắn động cơ hả?"*, *"Ai làm chị Lan buồn là em cắn đó!"*.
  - **Thú cưng xưng là**: tự động, em, tui, tớ, bé.
  - **Tên thú cưng**, đeo trên thẻ vàng ở vòng cổ. Mỗi con một tên. Chữ tự co cho vừa thẻ.
  - **Màu bàn phím** và **màu vòng cổ**, xem trước ngay khi bấm.
- **Hai kiểu bàn phím** như KuroCat: **65%** gọn hoặc **108 phím** đầy đủ có cụm số. Mỗi kiểu đều **xoay ngược được** cho bàn phím quay về phía thú cưng (chuột phải → *Bàn phím*).
- **Nhắc nhở có diễn xuất** (chuột phải → *Nhắc nhở…*): uống nước (mặc định mỗi 60 phút), cho mắt nghỉ (30 phút), đứng dậy vận động (120 phút), một lời nhắc tự ghi, và **giờ tan làm** (mặc định 18:00).
  - Đến giờ, một ô thông báo to có chuông hiện lên và **con vật diễn luôn lời nhắc**: khát nước thì teo tóp, bạc màu, thè lưỡi; mỏi mắt thì mắt đỏ gân, xoáy vòng, sao bay quanh đầu; mỏi lưng thì còng lưng nghiến răng; sắp tan làm thì nhảy tưng tưng.
  - Con vật giữ nguyên trạng thái đó tới khi bạn báo đã làm: bấm **"Đã uống nước 💧"**, **"Đã nghỉ mắt 👀"**, **"Đã vận động 🧘"**, hoặc **"Nhắc lại sau 5'"**. Nghỉ mắt và vận động còn tự nhận ra khi bạn rời bàn phím và chuột 20 giây / 2 phút.
  - Giờ tan làm: trước 5 phút báo *"Còn 5 phút nữa là rời xa tư bản!"*, đúng giờ bấm **"Xủi thôi! 🏃"** là con vật ôm bàn phím chạy mất.
  - Nút ▶ cạnh mỗi dòng trong thẻ *Nhắc nhở…* để xem thử ngay. Bạn rời máy thì thú cưng chờ bạn quay lại mới nhắc.

  ![Nhắc nhở](docs/nhac-nho.png)
- **Gõ phím theo bản tính**: con vật gõ đúng phím bạn bấm.
  - Gà mổ bằng mỏ, Rắn chọt bằng đuôi thon nhọn, Khỉ quơ đuôi bấm phím xa.
  - Trâu dậm móng chậm mà chắc, Ngựa nhấc móng phi nước đại.
  - Hổ vồ cả hai chân khi bấm Space, Rồng phun lửa khi bấm Enter, Chó càng gõ đuôi càng vẫy.
- **Có cả con chuột máy tính**: bạn bấm chuột, thú cưng cũng bấm chuột theo, có tiếng click.
- **Phím nảy, chữ bay lên** mỗi lần gõ, kèm **tiếng gõ phím tự chọn** (chuột phải → *Tiếng gõ phím*): bàn phím cơ "cóc cóc", "ớ ớ", quất roi "chát!", boing, bong bóng "póc", meo meo, hoặc tắt.
- **Quất roi**: bấm đúp vào thú cưng, hai vệt roi quất xuống "**chát! chát!**", thú cưng giật mình mếu máo và than *"Bạo lực công sở! Tui dỗi rồi đó!"* (ý tưởng từ OpenWhip).
- **Mắt nhìn theo chuột**, đầu nghiêng theo.
- **13 biểu cảm** (10 biểu cảm thường và 3 kiểu khi nhắc nhở) đổi theo cách bạn làm việc:
  - đang gõ thì chăm chú
  - Enter thì vui
  - xoá nhiều thì cáu, xoá nhiều quá thì mếu
  - bỏ máy 3 phút thì ngủ, gõ lại thì giật mình
  - bấm vào thì thả tim
- **Hơn 300 câu thoại troll**, có trend Việt Nam: *"Gõ ít thôi!"*, *"Còn cái nịt! Lương tháng này còn cái nịt!"*, *"Alt+Tab nhanh vậy, sếp tới hả?"*… Có phản ứng với Ctrl+C/V/Z/S, Caps Lock, chụp màn hình, giờ cơm trưa, chiều thứ Sáu.
- **Không phiền**: nền trong suốt, bấm xuyên qua được, nhớ vị trí, tự mở cùng Windows.

## Cách dùng

- **Kéo** để di chuyển. **Bấm** để xoa đầu.
- **Chuột phải** vào thú cưng, hoặc vào icon ở khay hệ thống, để mở menu:
  - chọn con vật
  - kích thước (Nhỏ / Vừa / Lớn)
  - bàn phím (65% / 108 phím, quay về phía thú cưng)
  - đặt tên - màu sắc
  - nhắc nhở
  - tiếng gõ phím (chọn kiểu tiếng)
  - hiện chữ khi gõ
  - luôn nằm trên cùng
  - mở cùng Windows
  - ẩn / hiện, thoát

## Quyền riêng tư

App nghe phím bấm và cú bấm chuột toàn máy để con vật gõ theo, nhưng **chỉ dùng vị trí phím** (ví dụ "phím A") và việc "có bấm chuột". App không lưu, không gửi đi đâu và không có kết nối mạng. Phím giả do phần mềm gửi (UniKey/EVKey bỏ dấu, macro) được bỏ qua. Tên bạn đặt chỉ nằm trong file cài đặt trên máy (Windows: `%APPDATA%\vn.congiap.desktoppet\settings.json`, macOS: `~/Library/Application Support/vn.congiap.desktoppet/`, Linux: `~/.config/vn.congiap.desktoppet/`).

> ⚠️ Tính năng **"Hiện chữ khi gõ"** cho chữ của phím bay lên màn hình, nên người đứng sau có thể nhìn thấy khi bạn gõ mật khẩu. Tắt nó trong menu chuột phải nếu cần.

## Tự build

Cần [Node.js](https://nodejs.org), [Rust](https://rustup.rs) và công cụ build của từng hệ: Visual Studio Build Tools (C++) trên Windows, Xcode Command Line Tools trên macOS, các gói `libwebkit2gtk-4.1-dev libappindicator3-dev librsvg2-dev libx11-dev` trên Linux.

Bản cho cả 3 hệ được GitHub Actions build tự động khi đẩy tag `v*` (xem `.github/workflows/release.yml`). Trên macOS/Linux tự build bằng `npx tauri build --bundles dmg` hoặc `--bundles deb,appimage` trong thư mục `app`.

```bash
cd app
npm install
npm run build
```

File ra ở `app/src-tauri/target/release/` (bản chạy liền `keyzoo.exe`) và `app/src-tauri/target/release/bundle/nsis/` (bản cài đặt).

| Thư mục / file | Nội dung |
| --- | --- |
| `app/ui/zodiac.js` | Hình 19 con vật (vẽ bằng SVG), 2 kiểu bàn phím, con chuột, thẻ tên và cách từng con gõ phím |
| `app/ui/lines.js` | Toàn bộ câu thoại, sửa thoải mái |
| `app/ui/main.js` | Hoạt ảnh, biểu cảm, bong bóng thoại, tiếng gõ tự tạo bằng Web Audio, thẻ *Đặt Tên - Màu Sắc*, nhắc nhở |
| `app/src-tauri/src/main.rs` | Cửa sổ trong suốt, menu, lưu cài đặt, bắt phím và chuột toàn máy (Tauri v2 + Rust) |
| `art-preview/keyzoo.html` | Cả đàn, vẽ từ đúng mã của app (thêm `?names=1` để xem thẻ tên) |
| `art-preview/12-con-giap.html` | Bản hình 12 con giáp đã duyệt ban đầu, có 10 biểu cảm |

## Cảm ơn

Lấy cảm hứng từ [KuroCat](https://github.com/qianyiai/KuroCat) (MIT). Tiếng gõ phím, tiếng click chuột và tiếng rừ rừ lấy từ KuroCat, giấy phép kèm trong [`app/ui/sounds/LICENSE-KuroCat.txt`](app/ui/sounds/LICENSE-KuroCat.txt). Tiếng roi: "Whip Crack" của SciFiSounds trên freesound.org (CC0). Toàn bộ hình con vật, cách gõ và câu thoại là của dự án này.

## Giấy phép

[MIT](LICENSE)
