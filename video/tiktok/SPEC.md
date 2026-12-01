# SPEC – KeyZoo TikTok "POV: cài con mèo này lên máy công ty" (storyline C, bản troll)

GOAL:    dân văn phòng cười, thấy chính mình, và muốn cài KeyZoo; nhớ được một câu: "con mèo gõ phím cùng mình và troll mình".
OUTPUT:  HyperFrames, 1080 x 1920, 30 fps, TikTok safe zone (chữ trong x 120–888, y 288–1248; dưới y 840 chỉ tới x 780).
TIME:    37.2 s x 30 = 1116 frames (cảnh dài thêm để đọc kịp chữ: s1 0, s2 3.0, s3 6.4, s4 9.8, s5 12.8, s6 16.7, s7 21.4, s8 24.4, s9 29.0, s10 33.2). Nhạc nền vui, khoảng 120–128 BPM (1 phách = 14–15 frame) khi có; cắt cảnh theo hành động, không theo trống.

LOOK:
- Thế giới: màn hình laptop văn phòng Windows. Nền desktop xanh trời #9fd3f0 → #cfe9f7 (dọc, 2 màu, không dải màu tím), thanh taskbar #202432 cao 96 px ở đáy, đồng hồ góc phải taskbar.
- Một cửa sổ bảng tính phía sau (x 70–1010, y 330–1150), nền #ffffff, viền #c9cfd8 2 px, thanh tiêu đề #1f6e43 cao 64 px chữ trắng "BaoCao_CuoiNam_FINAL_v7_sua_lan_cuoi.xlsx", lưới ô #e2e6ec 1 px, vài con số giả. Cửa sổ là nền, mờ 12% trắng phủ lên để con vật nổi.
- Nhân vật: thú cưng KeyZoo vẽ đúng bằng mã của app (assets/zodiac.js), mèo tam thể "Mochi" (thẻ tên), bàn phím 65%, chuột. Kích thước: khung 300x360 phóng x2.55 = 765 x 918 px, tâm x 450, đáy y 1520 (bàn phím chạm vùng chú thích là trang trí).
- Chữ meme: Montserrat 900, 76–92 px, trắng #ffffff viền đen #111 8 px (paint-order stroke), tối đa 6 chữ/dòng, 2 dòng; nằm ở y 300–560, căn giữa x 450.
- Chữ thoại của con vật: bong bóng trắng viền #3a2b33 4 px, bo 28 px, Montserrat 800 50 px #2b2230, đuôi chỉ xuống đầu con vật.
- Một màu nhấn: cam #f2a356 (phím Space/Enter của bàn phím, nút "Xủi thôi!", chữ "KeyZoo" ở thẻ cuối). Đỏ #e8463a chỉ cho chữ "CHÁT!".
- Ánh sáng: bóng đổ 0 18px 0 rgba(0,0,0,.18) dưới thẻ/bong bóng; không phát sáng.

OBJECTS:
- Phím bấm lớn (Alt, Tab, Ctrl, C, V, Backspace): keycap 3D 220x200 px, mặt #fffaf0, thành #cdc5b6 dày 22 px, chữ Montserrat 900 72 px #3a3550; khi đập xuống thì lún 14 px.
- Đồng hồ: chữ số Montserrat 900 150 px trắng viền đen, kiểu đồng hồ tường số.
- Ô nhắc nhở: đúng như app (nền #fff9e6, viền cam 6 px, biểu tượng 💧 / 🏃, tiêu đề 64 px, nút).
- Cây roi: vệt cong nâu #6b4317 dày 10 px quất từ góc trên phải, chữ "CHÁT!" nổ hình ngôi sao răng cưa.

MOTION:
- Vào: back.out(1.7) cho phím, bong bóng, chữ meme (scale 0.6→1, 9 frame). Chữ meme hạ cánh rồi đứng yên, không trôi.
- Đập phím: power4.in 5 frame xuống, back.out 8 frame lên.
- Cắt cảnh: cắt cứng; mỗi cảnh có 1 "đập" phóng to vào mặt con vật (punch-in 1.0→1.12 trong 6 frame, power3.out) đúng lúc câu chốt.
- Gõ phím: tay con vật đổi tư thế mỗi 3 frame (stop-motion), phím nảy.
- Rung khi bị quất: x ±14 px, 8 lần trong 10 frame.

SHOTS (giây):
1. 0.0–2.6  HOOK. Frame 0 đã có chữ "POV: cài con mèo này lên máy công ty" + mèo đang gõ. 1.6 s: mèo quay sang nháy mắt, bong bóng "Chào sếp 😏". Âm: gõ phím.
2. 2.6–5.0  Phím "Alt" + "Tab" đập xuống. Chữ meme "Sếp vừa đi ngang qua…". Mèo ngạc nhiên, bong bóng "Alt+Tab nhanh vậy, sếp tới hả?". Punch-in.
3. 5.0–7.3  "Ctrl" + "C" rồi "Ctrl" + "V" đập liên tiếp. Bong bóng "Copy paste là nghề của bạn rồi!". Mèo mắt ngại (shy).
4. 7.3–9.6  "Backspace" đập 6 lần nhanh dần, số đếm "x6". Mèo mếu chảy nước mắt: "Sai hoài vậy trời!". Bàn phím rung.
5. 9.6–12.0 Chữ "Bấm đúp vào nó thì…". Roi quất, "CHÁT!", màn rung, mèo khóc: "BẠO LỰC CÔNG SỞ! Em dỗi rồi!".
6. 12.0–15.0 Đồng hồ "10:00". Ô nhắc "Uống nước thôi!". Mèo teo tóp, bạc màu, thè lưỡi. Chữ meme "Nó còn nhắc uống nước…".
7. 15.0–17.4 Đồng hồ "17:55". Bong bóng "Còn 5 phút nữa là rời xa tư bản!". Mèo nhảy tưng háo hức.
8. 17.4–20.6 Đồng hồ "18:00". Ô "Hết giờ làm rồi!" nút "Xủi thôi! 🏃" bị bấm. Mèo ôm bàn phím chạy vụt ra khỏi khung. Chữ meme "Nó xủi trước cả bạn 💨".
9. 20.6–23.0 Mèo thần tài kính đen gồng tay trượt vào: "Còn 18 con khác nữa…" rồi lưới 19 con hiện nhanh.
10. 23.0–27.0 THẺ CUỐI. "KeyZoo" (cam) đóng dấu xuống, dòng "Thú cưng gõ phím · troll bạn mỗi ngày", "Miễn phí · Windows · Mac · Linux", "GitHub: angochieuq/keyzoo". Giữ 2.5 s.

BANNED: nền tối trống, phát sáng/hạt bay, gradient tím xanh, mọi thứ mờ dần trượt lên, ba thẻ một hàng, logo dính góc, chữ trôi khi đang đọc, tiếng tổng hợp/chuông điện tử.
QA: frame 0 (chữ POV + mèo), 3.4 s (Alt+Tab + bong bóng), 8.8 s (mèo khóc + x6), 10.6 s (CHÁT!), 13.5 s (mèo teo tóp + ô nhắc), 19.2 s (khung trống/mèo đang chạy), 21.8 s (lưới 19 con), 25.5 s (thẻ cuối đủ chữ, trong vùng an toàn).
