<div align="center">
  <img src="docs/icon.png" alt="KeyZoo" width="120" />
  <h1>KeyZoo</h1>
  <p><strong>Chọn một trong 29 nhân vật 2D và 3D để gõ phím, câu cá và nhắc bạn nghỉ ngơi.</strong></p>
  <p>Windows · macOS · Linux · Miễn phí · Mã nguồn mở (MIT)</p>
</div>

![Tám bộ phụ kiện trên pet 2D và 3D](docs/tao-hinh-3.png)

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
> **macOS:** từ v2.0.6 app được ký Developer ID và Apple công chứng, mở lần đầu không bị chặn. KeyZoo sẽ xin hai quyền một lần: **Accessibility** rồi **Input Monitoring**. Bấm nút mở Cài đặt trong hộp thoại và bật KeyZoo, nếu không thú cưng sẽ không thấy phím bạn gõ. Bật xong KeyZoo tự khởi động lại để nhận quyền. Quyền được giữ qua các lần cập nhật. Riêng lần lên v2.0.6 từ bản cũ, nếu công tắc vẫn hiện bật mà không gõ theo: bấm **–** xoá KeyZoo khỏi cả hai danh sách rồi mở lại KeyZoo. Bản cũ hơn (chưa công chứng) bị chặn khi mở lần đầu: vào **System Settings → Privacy & Security**, kéo xuống bấm **Open Anyway**.
>
> **Linux:** cần phiên đăng nhập X11, hoặc app chạy qua XWayland. Trên Wayland thuần, thú cưng có thể không thấy phím gõ ở các app khác. Nền trong suốt cần trình quản lý cửa sổ có compositor (GNOME, KDE đều có sẵn).
>
> **Linux, card Nvidia đời cũ (driver nouveau, ví dụ GeForce 210):** từ v2.0.5 KeyZoo tự vẽ bằng CPU (OpenGL phần mềm) và bỏ nhịp thở lúc đứng yên. Bản cũ hơn trên các máy này không hiện thú cưng và có thể làm treo màn hình.

> **Tự cập nhật (từ v2.0.0):** KeyZoo tự xem trên GitHub có bản mới không (lúc mở máy và mỗi 3 tiếng, hoặc chuột phải → *Kiểm tra cập nhật*). Có bản mới thì hiện thẻ **"Cập nhật ngay"**: KeyZoo tự tải, kiểm tra mã SHA-256 của file rồi tự cài và mở lại. Windows: bản Cài đặt tự chạy trình cài, bản Chạy luôn tự thay file. macOS (từ v2.0.4): tự thay KeyZoo.app. Linux (từ v2.0.4): bản AppImage tự thay file, bản .deb hỏi mật khẩu máy rồi tự cài. Không tự cài được thì mở trang tải về. Máy Mac và Linux đang chạy v2.0.3 trở về trước cần tải v2.0.4 một lần bằng tay; máy Windows đang chạy v1.8.1 trở về trước cần tải bản mới một lần bằng tay.
>
> Đang dùng bản cũ "12 Con Giáp"? Thoát bản cũ rồi chạy KeyZoo. KeyZoo giữ nguyên con vật, kích thước, vị trí đã chọn và tự tắt mục khởi động cùng Windows của bản cũ.

## Có gì vui

- **29 nhân vật** gồm 12 con giáp Việt Nam, Gấu trúc, Capybara, Thỏ, Cáo, Chim cánh cụt, Ếch, Rùa, Rái cá, Hà mã lùn, Quế, Lười, Voi, Tuần lộc, Gián, Thằn lằn, Vịt vàng và AQ.
- **Tạo hình** cho phép chọn biểu cảm, phụ kiện và đạo cụ riêng cho từng pet. Đổi qua lại 2D và 3D ngay tại bàn phím hoặc hồ câu.
- **Câu cá** bằng tay hoặc tự động ở 9 vùng nước. Nâng cần để mở vùng mới, xem 140 mẫu trong Sổ cá và bán cá ở chợ.
- **MouseZoo**: thêm một thú cưng đi cùng con chuột, chọn riêng trong 28 con. Pet chạy theo mũi tên, hoặc mũi tên thành chấm tròn (chỉ Windows). Có cỡ, kiểu vẽ 2D / 3D và tiếng riêng, bật trong *Cài đặt…* → MouseZoo.
- **Đồng hành** dành cho lúc bạn muốn pet ở bàn phím. Gõ phím để tăng độ thân thiết và nhận quà.
- **Săn mồi** có các trò chơi, trứng và Blind Box. Đồ từ trứng có thể bán lấy xu. Nút *Bán đồ trùng* giữ lại một bản mỗi loại. Đồ Blind Box dùng làm đạo cụ trong *Tạo hình*.
- **Của riêng từng người** (chuột phải → *Cài đặt…*, lần đầu mở app sẽ tự mở):
  - **Tên của bạn** và **cách gọi**: anh / chị / em / bạn / sếp / 3by / ox / bx, hoặc tự ghi kiểu gì cũng được ("ox húi", "bx hơm"…). Đặt tên "Lan", chọn "Chị" thì thú cưng xưng "em" và gọi "chị Lan": *"Tay chị Lan gắn động cơ hả?"*, *"Ai làm chị Lan buồn là em cắn đó!"*.
  - **Thú cưng xưng là**: tự động, em, tui, tớ, bé, hoặc tự ghi ("trẫm", "tại hạ"…).
  - **Tên thú cưng**, đeo trên thẻ vàng ở vòng cổ. Mỗi con một tên. Chữ tự co cho vừa thẻ.
  - **Màu lông** của từng con, **màu bàn phím** và **màu vòng cổ**: có sẵn bảng màu, hoặc bấm vòng màu để chọn màu bất kỳ. Xem trước ngay khi bấm.
- **Hồ sơ** lưu giới tính, tính cách và cách xưng hô. Chọn tiếng chào cho lúc đổi nhân vật và tiếng gõ phím trong Cài đặt.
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
- **Biểu cảm** có chế độ tự động và 16 lựa chọn trong Tạo hình. Pet phản ứng khi bạn kéo hoặc thả rồi trở về biểu cảm đã chọn.
- **Hơn 700 câu thoại troll**, bốc không lặp lại cho tới khi hết lượt, có trend Việt Nam: *"Gõ ít thôi!"*, *"Còn cái nịt! Lương tháng này còn cái nịt!"*, *"Alt+Tab nhanh vậy, sếp tới hả?"*… Có phản ứng với Ctrl+C/V/Z/S, Caps Lock, chụp màn hình, giờ cơm trưa, chiều thứ Sáu.
- **Không phiền**: nền trong suốt, bấm xuyên qua được, nhớ vị trí, tự mở cùng Windows.

## Nhân vật, hồ câu và đồ câu

Tất cả hình dưới đây lấy từ ảnh có sẵn trong app (`app/ui/art/zoo`). Muốn vẽ lại sau khi đổi hình, chạy `python tools/readme-sheets.py`.

![29 nhân vật 3D](docs/v3/nhan-vat-3d.webp)

![9 vùng nước câu cá và 5 kiểu thời tiết](docs/v3/canh-cau-3d.webp)

![10 cần câu](docs/v3/can-cau.webp)

![11 loại mồi và 9 món đồ nghề](docs/v3/moi-do-nghe.webp)

<details>
<summary><strong>Sổ cá: 140 mẫu ở 9 vùng nước</strong></summary>

![Sổ cá 140 mẫu](docs/v3/so-ca.webp)

</details>

<details>
<summary><strong>40 phụ kiện và 13 món từ trứng</strong></summary>

![Phụ kiện và đồ từ trứng](docs/v3/phu-kien.webp)

</details>

<details>
<summary><strong>Bản 2D của nhân vật và vùng nước</strong></summary>

![29 nhân vật 2D](docs/v3/nhan-vat-2d.webp)

![9 vùng nước 2D](docs/v3/canh-cau-2d.webp)

</details>

## Cách dùng

- **Kéo** để di chuyển. **Bấm** để xoa đầu.
- **Chuột phải** vào thú cưng, hoặc vào icon ở khay hệ thống: **Cài đặt…**, **Kiểm tra cập nhật**, **Thoát**.
- **Cài đặt…** mở một cửa sổ lớn, bên trái là hình thú cưng xem trước, đổi gì thấy ngay:
  - chọn con vật (bảng hình cả đàn)
  - tên bạn, cách gọi, tên thú cưng
  - tạo hình, biểu cảm, giới tính và tính cách
  - màu lông, màu bàn phím, màu vòng cổ
  - kích thước (Nhỏ / Vừa / Lớn), bàn phím 65% / 108 phím, quay bàn phím về phía thú cưng, hiện chữ khi gõ, luôn nằm trên cùng
  - tiếng gõ phím
  - nhắc nhở (có nút xem thử)
  - mở cùng máy tính

  ![Các món sưu tầm và giá bán trong Săn mồi](docs/do-suu-tam-3.png)

## Quyền riêng tư

App nghe phím bấm và cú bấm chuột toàn máy để con vật gõ theo, nhưng **chỉ dùng vị trí phím** (ví dụ "phím A") và việc "có bấm chuột". App không lưu và không gửi phím bấm đi đâu. Kết nối mạng duy nhất là hỏi GitHub xem có bản mới không, và tải bản mới khi bạn bấm *Cập nhật ngay*. Phím giả do phần mềm gửi (UniKey/EVKey bỏ dấu, macro) được bỏ qua. Tên bạn đặt chỉ nằm trong file cài đặt trên máy (Windows: `%APPDATA%\vn.congiap.desktoppet\settings.json`, macOS: `~/Library/Application Support/vn.congiap.desktoppet/`, Linux: `~/.config/vn.congiap.desktoppet/`).

> ⚠️ Tính năng **"Hiện chữ khi gõ"** cho chữ của phím bay lên màn hình, nên người đứng sau có thể nhìn thấy khi bạn gõ mật khẩu. Tắt nó trong *Cài đặt…* → Hiển thị nếu cần.

## Tự build

Cần [Node.js](https://nodejs.org), [Rust](https://rustup.rs) và công cụ build của từng hệ: Visual Studio Build Tools (C++) trên Windows, Xcode Command Line Tools trên macOS, các gói `libwebkit2gtk-4.1-dev libappindicator3-dev librsvg2-dev libx11-dev` trên Linux.

Khi đẩy tag `v*`, [GitHub Actions](.github/workflows/release.yml) tạo bản nháp với bộ cài Windows và hai gói Linux. Bản Windows chạy ngay và bản macOS được đóng gói trên máy local. Trên Mac đã có hai Rust target `aarch64-apple-darwin` và `x86_64-apple-darwin`, chạy `npm ci` rồi `npx tauri build --target universal-apple-darwin --bundles app,dmg` trong thư mục `app`. Để tự build Linux, dùng `npx tauri build --bundles deb,appimage`.

Trên Windows, chạy các lệnh sau trong thư mục dự án.

```bash
cd app
npm install
npm run build
```

File ra ở `app/src-tauri/target/release/` (bản chạy liền `keyzoo.exe`) và `app/src-tauri/target/release/bundle/nsis/` (bản cài đặt).

| Thư mục / file | Nội dung |
| --- | --- |
| `app/ui/que/` | Pet 2D và 3D, bàn phím, tạo hình, hoạt ảnh và hồ câu |
| `app/ui/game/` | Sổ cá, chợ, cửa hàng, trò chơi, trứng và Blind Box |
| `app/ui/lines.js` | Toàn bộ câu thoại, sửa thoải mái |
| `app/ui/roles.js` | Giới tính và tính cách |
| `app/ui/main.js` | Hoạt ảnh, biểu cảm, bong bóng thoại, tiếng gõ tự tạo bằng Web Audio, nhắc nhở |
| `app/ui/settings.html` | Cửa sổ *Cài đặt* |
| `app/src-tauri/src/main.rs` | Cửa sổ trong suốt, menu, lưu cài đặt, bắt phím và chuột toàn máy (Tauri v2 + Rust) |
| `app/src-tauri/src/updater.rs` | Tự cập nhật: xem bản mới trên GitHub, tải, kiểm tra SHA-256, cài |
| `art-preview/keyzoo.html` | Cả đàn, vẽ từ đúng mã của app (thêm `?names=1` để xem thẻ tên, `?full=1` để xem cả thân) |
| `tools/zoo-*.cjs` | Kiểm tra và tạo ảnh từ mô hình trong ứng dụng |
| `art-preview/12-con-giap.html` | Bản hình 12 con giáp đã duyệt ban đầu, có 10 biểu cảm |

## Cảm ơn

Phần 3D sử dụng Three.js ([MIT](docs/THREE-LICENSE.txt)). Lấy cảm hứng từ [KuroCat](https://github.com/qianyiai/KuroCat) (MIT). Tiếng gõ phím, tiếng click chuột và tiếng rừ rừ lấy từ KuroCat, giấy phép kèm trong [`app/ui/sounds/LICENSE-KuroCat.txt`](app/ui/sounds/LICENSE-KuroCat.txt). Tiếng roi: "Whip Crack" của SciFiSounds trên freesound.org (CC0). Giọng của thú cưng tạo bằng [ElevenLabs](https://elevenlabs.io) (các file trong `app/ui/sounds/voice`). Toàn bộ hình con vật, cách gõ và câu thoại là của dự án này.

## Giấy phép

[MIT](LICENSE)
