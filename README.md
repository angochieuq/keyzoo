<div align="center">
  <img src="docs/icon.png" alt="KeyZoo" width="120" />
  <h1>KeyZoo</h1>
  <p><strong>Sở thú bàn phím: 28 con vật (12 con giáp Việt Nam, capybara, mèo thần tài, hà mã lùn, voi con…) ngồi trên màn hình, gõ phím cùng bạn, gọi tên bạn, nhắc bạn uống nước và troll bạn mỗi ngày.</strong></p>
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
> **Quyền admin (Windows):** tài khoản admin sẽ được hỏi UAC khi mở KeyZoo bằng tay; KeyZoo chạy quyền admin để thú cưng thấy cả phím gõ trong các cửa sổ chạy admin. "Mở cùng Windows" khi đó dùng Task Scheduler (tác vụ *KeyZoo*), bật máy không bị hỏi. Tài khoản thường chạy bình thường, không bị hỏi gì. Nếu không gõ được chữ có dấu trong cửa sổ *Cài đặt*, gõ ở chỗ khác (Zalo, Notepad…) rồi dán vào bằng Ctrl+V.
>
> **macOS:** app chưa được Apple công chứng nên lần đầu mở sẽ bị chặn ("developer cannot be verified"). Bấm **Cancel**, rồi chuột phải vào KeyZoo trong Applications → **Open** → **Open**. Trên macOS 15 trở lên: vào **System Settings → Privacy & Security**, kéo xuống bấm **Open Anyway**. Nếu báo "bị hỏng", chạy `xattr -cr /Applications/KeyZoo.app` trong Terminal. KeyZoo sẽ xin quyền **Accessibility** một lần: bật KeyZoo trong **System Settings → Privacy & Security → Accessibility** (và **Input Monitoring** nếu thấy), nếu không thú cưng sẽ không thấy phím bạn gõ. Bật xong KeyZoo tự khởi động lại để nhận quyền. Mỗi lần cập nhật bản mới trên Mac phải bật lại quyền này một lần (nếu công tắc vẫn hiện bật mà không gõ theo: bấm **–** xoá KeyZoo khỏi danh sách rồi bật lại). Bản v2.0.3 trở về trước trên Mac có thể không thấy phím gõ, hãy dùng v2.0.4 trở lên.
>
> **Linux:** cần phiên đăng nhập X11, hoặc app chạy qua XWayland. Trên Wayland thuần, thú cưng có thể không thấy phím gõ ở các app khác. Nền trong suốt cần trình quản lý cửa sổ có compositor (GNOME, KDE đều có sẵn).
>
> **Linux, card Nvidia đời cũ (driver nouveau, ví dụ GeForce 210):** từ v2.0.5 KeyZoo tự vẽ bằng CPU (OpenGL phần mềm) và bỏ nhịp thở lúc đứng yên. Bản cũ hơn trên các máy này không hiện thú cưng và có thể làm treo màn hình.

> **Tự cập nhật (từ v2.0.0):** KeyZoo tự xem trên GitHub có bản mới không (lúc mở máy và mỗi 3 tiếng, hoặc chuột phải → *Kiểm tra cập nhật*). Có bản mới thì hiện thẻ **"Cập nhật ngay"**: KeyZoo tự tải, kiểm tra mã SHA-256 của file rồi tự cài và mở lại. Windows: bản Cài đặt tự chạy trình cài, bản Chạy luôn tự thay file. macOS (từ v2.0.4): tự thay KeyZoo.app. Linux (từ v2.0.4): bản AppImage tự thay file, bản .deb hỏi mật khẩu máy rồi tự cài. Không tự cài được thì mở trang tải về. Máy Mac và Linux đang chạy v2.0.3 trở về trước cần tải v2.0.4 một lần bằng tay; máy Windows đang chạy v1.8.1 trở về trước cần tải bản mới một lần bằng tay.
>
> Đang dùng bản cũ "12 Con Giáp"? Thoát bản cũ rồi chạy KeyZoo. KeyZoo giữ nguyên con vật, kích thước, vị trí đã chọn và tự tắt mục khởi động cùng Windows của bản cũ.

## Có gì vui

- **28 con vật**:
  - 12 con giáp kiểu Việt: Tý (Chuột), Sửu (Trâu nước), Dần (Hổ), **Mão là Mèo** (không phải Thỏ), Thìn (Rồng), Tỵ (Rắn), Ngọ (Ngựa), Mùi (Dê), Thân (Khỉ), Dậu (Gà trống), Tuất (Chó Shiba), Hợi (Lợn).
  - Thêm **Gấu trúc**, **Capybara** mặt tỉnh bơ đội trái quýt, **Thỏ**, **Cáo**, **Chim cánh cụt**, **Ếch** và **Mèo thần tài** vàng ánh kim đeo kính đen, một tay gồng cơ bắp, một tay gõ phím.
  - Hội đang hot: **Rái cá** ôm hòn đá, **Hà mã lùn** cáu là dậm, **Gấu trúc đỏ** đuôi khoang, **Con lười** gõ chậm nhất công ty, **Voi con** tròn ủm, vòi phun nước, **Tuần lộc** mũi đỏ gạc chia nhánh, **Gián** đầu to gõ nhanh như chạy trốn, **Thằn lằn** tay có giác bám, và **Vịt vàng** cài mầm cây trên đầu.
- **Của riêng từng người** (chuột phải → *Cài đặt…*, lần đầu mở app sẽ tự mở):
  - **Tên của bạn** và **cách gọi**: anh / chị / em / bạn / sếp / 3by / ox / bx, hoặc tự ghi kiểu gì cũng được ("ox húi", "bx hơm"…). Đặt tên "Lan", chọn "Chị" thì thú cưng xưng "em" và gọi "chị Lan": *"Tay chị Lan gắn động cơ hả?"*, *"Ai làm chị Lan buồn là em cắn đó!"*.
  - **Thú cưng xưng là**: tự động, em, tui, tớ, bé, hoặc tự ghi ("trẫm", "tại hạ"…).
  - **Tên thú cưng**, đeo trên thẻ vàng ở vòng cổ. Mỗi con một tên. Chữ tự co cho vừa thẻ.
  - **Màu lông** của từng con, **màu bàn phím** và **màu vòng cổ**: có sẵn bảng màu, hoặc bấm vòng màu để chọn màu bất kỳ. Xem trước ngay khi bấm.
- **Vai diễn (mới ở v2.0.0)**, ba mục chọn riêng, ghép kiểu nào cũng được:
  - **Vị trí trong công ty**: 28 vị trí như Bé thực tập, Thợ cày KPI, Sếp tổng, Kế toán khó tính, Dân IT, Dân design, HR, Shipper, Lão làng… Mỗi vị trí có gương mặt riêng lúc nghỉ, phụ kiện riêng (không món nào trùng nhau) và câu thoại theo nghề: *"Khởi động lại máy chưa?"*, *"Thiếu một tờ hoá đơn là không duyệt đâu."*. Con vật nào cũng nhận được vị trí nào.
  - **Giới tính**: Nam, Nữ, LGBT. Chỉ đổi ngoại hình (khăn xanh, nơ hồng và lông mi, vạch cầu vồng trên má, màu vòng cổ) và hiện một huy hiệu ở góc trên bên phải.
  - **Tính cách**: Ngầu, Điệu, Thần thái. Chỉ đổi câu thoại.

  ![Vai diễn](docs/vai-dien.png)
- **Giọng của thú cưng (mới ở v2.0.2)**: mỗi con có tiếng kêu riêng và một câu đanh đá riêng, thu ba giọng (nam, nữ, LGBT) theo mục Giới tính. Phát khi thú cưng chào và khi bạn bấm vào nó. Chọn *Tắt / Tiếng kêu / Câu đanh đá* trong *Cài đặt…* → Tiếng gõ phím.
- **AQ, tác giả (mới ở v2.0.2)**: không phải thú cưng. Người que mặt nhếch mép, tóc vuốt lệch, có sẹo trên trán, nói câu nào móc họng câu đó, có bộ câu thoại riêng.
- **Bảy màu**: mục Màu sắc có thêm ô cầu vồng cho lông, bàn phím và vòng cổ; lông thành bảy sọc.
- **Hai kiểu bàn phím** như KuroCat: **65%** gọn hoặc **108 phím** đầy đủ có cụm số. Mỗi kiểu đều **xoay ngược được** cho bàn phím quay về phía thú cưng (chuột phải → *Cài đặt…* → Hiển thị).
- **Nhắc nhở có diễn xuất** (chuột phải → *Cài đặt…* → Nhắc nhở): uống nước (mặc định mỗi 60 phút), cho mắt nghỉ (30 phút), đứng dậy vận động (120 phút), **lời nhắc tự ghi** (bấm **＋** để thêm, tối đa 9 lời nhắc, mỗi cái một chu kỳ riêng), và **giờ tan làm** (mặc định 18:00).
  - Đến giờ, một ô thông báo to có chuông hiện lên và **con vật diễn luôn lời nhắc**: khát nước thì teo tóp, bạc màu, thè lưỡi; mỏi mắt thì mắt đỏ gân, xoáy vòng, sao bay quanh đầu; mỏi lưng thì còng lưng nghiến răng; sắp tan làm thì nhảy tưng tưng.
  - Con vật giữ nguyên trạng thái đó tới khi bạn báo đã làm: bấm **"Đã uống nước 💧"**, **"Đã nghỉ mắt 👀"**, **"Đã vận động 🧘"**, hoặc **"Nhắc lại sau 5'"**. Nghỉ mắt và vận động còn tự nhận ra khi bạn rời bàn phím và chuột 20 giây / 2 phút.
  - Giờ tan làm: trước 5 phút báo *"Còn 5 phút nữa là rời xa tư bản!"*, đúng giờ bấm **"Xủi thôi! 🏃"** là con vật ôm bàn phím chạy mất.
  - Nút ▶ cạnh mỗi dòng trong phần Nhắc nhở để xem thử ngay. Bạn rời máy thì thú cưng chờ bạn quay lại mới nhắc.

  ![Nhắc nhở](docs/nhac-nho.png)
- **Gõ phím theo bản tính**: con vật gõ đúng phím bạn bấm.
  - Gà mổ bằng mỏ, Rắn chọt bằng đuôi thon nhọn, Khỉ quơ đuôi bấm phím xa.
  - Trâu dậm móng chậm mà chắc, Ngựa nhấc móng phi nước đại.
  - Hổ vồ cả hai chân khi bấm Space, Rồng phun lửa khi bấm Enter, Chó càng gõ đuôi càng vẫy.
- **Có cả con chuột máy tính**: bạn rê chuột thì con chuột trên bàn tự chạy theo; bạn bấm chuột thì nó lún xuống, có tiếng click và chữ bay lên.
- **Phím nảy, chữ bay lên** mỗi lần gõ, kèm **tiếng gõ phím tự chọn** (chuột phải → *Cài đặt…* → Tiếng gõ phím): bàn phím cơ "cóc cóc", "ớ ớ", quất roi "chát!", boing, bong bóng "póc", meo meo, hoặc tắt.
- **Quất roi**: bấm đúp vào thú cưng, hai vệt roi quất xuống "**chát! chát!**", thú cưng giật mình mếu máo và than *"Bạo lực công sở! Tui dỗi rồi đó!"* (ý tưởng từ OpenWhip).
- **Mắt nhìn theo chuột**, đầu nghiêng theo.
- **13 biểu cảm** (10 biểu cảm thường và 3 kiểu khi nhắc nhở) đổi theo cách bạn làm việc:
  - đang gõ thì chăm chú
  - Enter thì vui
  - xoá nhiều thì cáu, xoá nhiều quá thì mếu
  - bỏ máy 3 phút thì ngủ, gõ lại thì giật mình
  - bấm vào thì thả tim
- **Hơn 700 câu thoại troll**, bốc không lặp lại cho tới khi hết lượt, có trend Việt Nam: *"Gõ ít thôi!"*, *"Còn cái nịt! Lương tháng này còn cái nịt!"*, *"Alt+Tab nhanh vậy, sếp tới hả?"*… Có phản ứng với Ctrl+C/V/Z/S, Caps Lock, chụp màn hình, giờ cơm trưa, chiều thứ Sáu.
- **Không phiền**: nền trong suốt, bấm xuyên qua được, nhớ vị trí, tự mở cùng Windows.

## Cách dùng

- **Kéo** để di chuyển. **Bấm** để xoa đầu.
- **Chuột phải** vào thú cưng, hoặc vào icon ở khay hệ thống: **Cài đặt…**, **Kiểm tra cập nhật**, **Thoát**.
- **Cài đặt…** mở một cửa sổ lớn, bên trái là hình thú cưng xem trước, đổi gì thấy ngay:
  - chọn con vật (bảng hình cả đàn)
  - tên bạn, cách gọi, tên thú cưng
  - vai diễn: vị trí trong công ty, giới tính, tính cách
  - màu lông, màu bàn phím, màu vòng cổ
  - kích thước (Nhỏ / Vừa / Lớn), bàn phím 65% / 108 phím, quay bàn phím về phía thú cưng, hiện chữ khi gõ, luôn nằm trên cùng
  - tiếng gõ phím
  - nhắc nhở (có nút xem thử)
  - mở cùng máy tính

  ![Cửa sổ Cài đặt](docs/cai-dat.png)

## Quyền riêng tư

App nghe phím bấm và cú bấm chuột toàn máy để con vật gõ theo, nhưng **chỉ dùng vị trí phím** (ví dụ "phím A") và việc "có bấm chuột". App không lưu và không gửi phím bấm đi đâu. Kết nối mạng duy nhất là hỏi GitHub xem có bản mới không, và tải bản mới khi bạn bấm *Cập nhật ngay*. Phím giả do phần mềm gửi (UniKey/EVKey bỏ dấu, macro) được bỏ qua. Tên bạn đặt chỉ nằm trong file cài đặt trên máy (Windows: `%APPDATA%\vn.congiap.desktoppet\settings.json`, macOS: `~/Library/Application Support/vn.congiap.desktoppet/`, Linux: `~/.config/vn.congiap.desktoppet/`).

> ⚠️ Tính năng **"Hiện chữ khi gõ"** cho chữ của phím bay lên màn hình, nên người đứng sau có thể nhìn thấy khi bạn gõ mật khẩu. Tắt nó trong *Cài đặt…* → Hiển thị nếu cần.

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
| `app/ui/zodiac.js` | Hình 28 con vật (vẽ bằng SVG), 2 kiểu bàn phím, con chuột, thẻ tên và cách từng con gõ phím |
| `app/ui/lines.js` | Toàn bộ câu thoại, sửa thoải mái |
| `app/ui/roles.js` | Vai diễn: 28 vị trí (gương mặt, phụ kiện, câu thoại), 3 giới tính, 3 tính cách |
| `app/ui/main.js` | Hoạt ảnh, biểu cảm, bong bóng thoại, tiếng gõ tự tạo bằng Web Audio, nhắc nhở |
| `app/ui/settings.html` | Cửa sổ *Cài đặt* |
| `app/src-tauri/src/main.rs` | Cửa sổ trong suốt, menu, lưu cài đặt, bắt phím và chuột toàn máy (Tauri v2 + Rust) |
| `app/src-tauri/src/updater.rs` | Tự cập nhật: xem bản mới trên GitHub, tải, kiểm tra SHA-256, cài |
| `art-preview/keyzoo.html` | Cả đàn, vẽ từ đúng mã của app (thêm `?names=1` để xem thẻ tên, `?full=1` để xem cả thân) |
| `art-preview/vai-dien.html` | 28 vị trí và 3 giới tính, vẽ từ đúng mã của app (thêm `?con=capy` để xem cả 28 vị trí trên một con) |
| `art-preview/12-con-giap.html` | Bản hình 12 con giáp đã duyệt ban đầu, có 10 biểu cảm |

## Cảm ơn

Lấy cảm hứng từ [KuroCat](https://github.com/qianyiai/KuroCat) (MIT). Tiếng gõ phím, tiếng click chuột và tiếng rừ rừ lấy từ KuroCat, giấy phép kèm trong [`app/ui/sounds/LICENSE-KuroCat.txt`](app/ui/sounds/LICENSE-KuroCat.txt). Tiếng roi: "Whip Crack" của SciFiSounds trên freesound.org (CC0). Giọng của thú cưng tạo bằng [ElevenLabs](https://elevenlabs.io) (các file trong `app/ui/sounds/voice`). Toàn bộ hình con vật, cách gõ và câu thoại là của dự án này.

## Giấy phép

[MIT](LICENSE)
