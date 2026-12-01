/* Câu thoại của thú cưng. Sửa thoải mái: mỗi nhóm là một danh sách, app chọn ngẫu nhiên.
   Câu ngắn (dưới ~45 ký tự) nhìn đẹp nhất trong bong bóng. */

/* tiếng kêu riêng của từng con */
const SOUND={ty:'Chít chíttttt~',suu:'Nghé ọọọọ~',dan:'Grừuuuuu~',mao:'Meowwwwww~',thin:'Gràoooooo~',ty2:'Xìiiiiiii~',
  ngo:'Hí híiiiii~',mui:'Be beeeeee~',than:'Uki ukiiii~',dau:'Ò ó oooooo~',tuat:'Gâu gâuuuuu~',hoi:'Ụt ịttttttt~',
  panda:'Ưm ưmmmmm~',capy:'Chilllll~',tho:'Hí hí, nhảy nhảy~',cao:'Ring ding ding~',canhcut:'Lạch bạch lạch bạch~',ech:'Ộp ộp ộppp~',thantai:'Gồng lên nàoooo~ tiền về!'};

/* câu riêng theo tính cách từng con (nói ngẫu nhiên lúc đang gõ) */
const OWN={
  ty:['Gõ lẹ lên, tui còn đi ăn vụng!','Tay tui nhỏ xíu mà gõ nhanh hơn bạn đó!','Có bánh quy không? Cho tui một miếng!',
      'Chít! Ai để vụn bánh trên bàn phím vậy?','Tui gặm dây chuột bây giờ!','Nhanh như chuột, chưa nghe hả?'],
  suu:['Cày như trâu là có thật đó!','Chậm mà chắc, đừng có hối tui!','Gõ xong cho tui ra đồng gặm cỏ nha.',
       'Trâu cày còn được nghỉ trưa đó!','Ọ… việc gì khó cứ để tui cày.','Tui khoẻ lắm, giao thêm việc đi!'],
  dan:['Gõ chậm là tui vồ đó!','Hổ con chứ không phải mèo đâu nha!','Grừ… gõ sai nữa là biết tay tui!',
       'Chúa sơn lâm mà phải ngồi gõ phím…','Gõ mạnh lên, yếu xìu vậy!','Tui gầm một cái là deadline chạy mất!'],
  mao:['Gõ ồn quá, tui ngủ không được!','Cho tui nằm lên bàn phím xíu được không?','Meo… cá đâu? Gõ xong cho tui cá nha!',
       'Tui đẩy cái ly xuống đất bây giờ!','Meo meo, vuốt ve tui trước đã!','Mèo tam thể đem lại may mắn đó nha!'],
  thin:['Gõ sai nữa là tui phun lửa!','Rồng mà phải đi gõ phím, khổ ghê!','Tui bay lên mây đây, gõ một mình đi!',
        'Rồng vàng phù hộ, gõ đâu trúng đó!','Hơi nóng nè, tui đang ấm máy!','Gràooo! Chữ đẹp như rồng bay!'],
  ty2:['Đuôi tui chứ có phải bút chì đâu!','Gõ nhanh nữa là đuôi tui thắt nút luôn!','Xìiii… ai cho gõ to vậy?',
       'Tui trườn qua bàn phím chút nha.','Lè lưỡi nè, sợ chưa?','Rắn mà không có tay, khổ lắm ai ơi!'],
  ngo:['Phi nước đại thôi nàooo!','Gõ chậm vậy, ngựa tui ngủ gật luôn!','Hí hí, gõ xong cho tui củ cà rốt!',
       'Mã đáo thành công nha!','Tui chạy trước, bạn gõ theo sau!','Móng tui hơi to, gõ trật đừng trách!'],
  mui:['Gõ gì mà be bét vậy?','Be… tui đói cỏ rồi!','Gõ đi, tui húc giùm cái deadline cho!',
       'Râu tui dài vì gõ chờ bạn đó.','Be be, tui gõ bằng móng mà vẫn đúng!','Ăn giấy được không? Tui đói quá!'],
  than:['Để tui gõ cho, tui có cả cái đuôi!','Chuối đâu? Gõ xong cho tui trái chuối!','Uki! Bàn phím này vui ghê!',
        'Tui gõ bằng ba tay đó, ngầu chưa?','Leo cây còn dễ hơn gõ báo cáo!','Uki uki, ai nhanh hơn tui?'],
  dau:['Mổ mỏi mỏ rồi nè!','Cốc cốc! Có ai ở nhà không?','Ò ó o… dậy làm việc đi chứ!',
       'Gà trống gáy là phải đi làm!','Mổ trúng phím nào gõ phím đó nha!','Thóc đâu? Cho tui ít thóc đi!'],
  tuat:['Gõ xong nhớ dắt tui đi dạo!','Ai gõ cửa đó? À, bạn gõ phím…','Gâu! Tui canh bàn phím cho, yên tâm!',
        'Vẫy đuôi muốn rụng luôn rồi nè!','Ném banh đi, tui bắt cho!','Gâu gâu! Có người lạ nhìn màn hình kìa!'],
  hoi:['Đói rồi, cho ăn rồi gõ tiếp!','Gõ từ từ thôi, tui còn ngủ trưa!','Ụt ịt… làm ít thôi, ăn nhiều vô!',
       'Ăn no rồi mới có sức gõ chứ!','Tui béo vì stress đó, không phải vì ăn!','Ụt… cho tui miếng trà sữa đi!'],
  panda:['Quầng mắt này là do thức khuya gõ phím đó!','Cho tui miếng trúc rồi gõ tiếp!','Tui đen trắng rõ ràng, không như deadline!',
         'Mệt quá, cho tui lăn một vòng đã…','Tui là quốc bảo đó, gõ nhẹ tay thôi!','Ăn trúc, ngủ, gõ phím. Đời vậy là đủ!'],
  capy:['Bình tĩnh… deadline rồi cũng qua thôi.','Tui chơi được với tất cả, trừ deadline.','Sếp la thì cứ gật gù, chill thôi~',
        'Trái quýt trên đầu là bùa bình an đó!','Ngâm nước ấm xíu rồi gõ tiếp nha~','Gõ nhanh làm chi, đời còn dài mà…'],
  tho:['Gõ nhanh lên, tui còn đi ăn cà rốt!','Tai tui dài nghe hết tiếng sếp đi tới đó!','Nhảy một cái là xong deadline!',
       'Cà rốt đâu? Không có cà rốt không gõ!','Tui nhanh như thỏ… à mà tui là thỏ thật!','Rùa còn chạy nhanh hơn bạn gõ đó!'],
  cao:['Tui tinh ranh lắm, đừng hòng giấu tab game!','What does the fox say? Gõ lẹ lên!','Đuôi tui bông nhất công ty!',
       'Kế hoạch của tui: gõ ít, lương nhiều.','Cáo già văn phòng là tui đây!','Ring ding ding… deadline tới rồi kìa!'],
  canhcut:['Lạch bạch lạch bạch, gõ chậm mà chắc!','Máy lạnh văn phòng là nhà tui đó!','Tui mặc vest sẵn, họp lúc nào cũng được!',
       'Trượt bụng một cái là tới giờ về!','Ở đây nóng quá, bật lạnh thêm đi!','Tui không bay được nhưng gõ được!'],
  ech:['Ộp ộp! Bắt được con bug rồi!','Ngồi đáy giếng mà gõ phím nè!','Trời mưa là tui vui nhất!',
       'Nhảy qua deadline một phát!','Tui ăn bug thay cơm đó!','Ộp… làm xong việc chưa mà ngồi đây?'],
  thantai:['Tay to vầy là để bê tiền đó!','Gym xong rồi, giờ lụm tiền thôi!','Ai trả lương trễ, tui cho ăn một cú!',
       'Đeo kính đen vì tương lai quá sáng!','Chốt đơn mạnh tay như cơ tay tui nè!','Gồng một cái tiền về, gồng cái nữa tiền ở lại!'],
};

/* câu dành riêng cho người dùng đã đặt tên / cách gọi (menu "Đặt Tên - Màu Sắc…").
   {ai} = cách gọi + tên (vd "chị Lan"), {Ai} = viết hoa đầu câu, {tui}/{Tui} = thú cưng tự xưng ("em" nếu gọi anh/chị, còn lại "tui") */
const MINE={
  any:['{Ai} đỉnh nhất công ty luôn á!','{Ai} gõ mệt chưa? {Tui} đấm lưng cho nè~','{Ai} uống nước đi, {tui} nhắc nè!',
       'Hôm nay {ai} cười nhiều lên nha!','{Tui} canh bàn phím, {ai} cứ yên tâm làm!','{Ai} giỏi quá trời, {tui} nể ghê!',
       'Ai làm {ai} buồn là {tui} cắn đó!','{Ai} nghỉ mắt xíu đi, nhìn {tui} nè~','{Tui} thương {ai} nhất nhà!',
       'Làm xong việc rồi {ai} đi trà sữa nha!','Có {ai} là {tui} vui cả ngày!','Lương về nhớ mua bánh cho {tui} nha {ai}!',
       '{Ai} gõ phím cũng duyên nữa!','{Tui} là thú cưng độc quyền của {ai} đó!','{Ai} làm vừa thôi, còn giữ sức khỏe nữa!'],
  pet:['Hihi, {ai} xoa đầu {tui} nè~','{Ai} cưng {tui} nhất đúng hông?','Xoa nữa đi {ai}, {tui} thích lắm!','{Tui} ngại quá {ai} ơi~'],
  idle:['{Ai} đi đâu rồi? {Tui} nhớ quá…','{Ai} ơi, về gõ với {tui} đi mà~'],
  lunch:['{Ai} ơi, tới giờ ăn trưa rồi, đừng bỏ bữa nha!'],
  late:['Trễ rồi {ai} ơi, về nhà nghỉ ngơi đi mà!'],
};

/* nhắc nhở (menu "Nhắc nhở…"), cùng ký hiệu {ai}/{Ai}/{tui}/{Tui} như trên */
const REMIND={
  water:['{Ai} ơi, uống nước đi nè! 💧','Tới giờ uống nước rồi {ai}, một ngụm thôi cũng được!','Uống nước đi {ai}, da đẹp dáng xinh nè~',
         'Khô cổ chưa {ai}? Đi lấy ly nước đi!','{Tui} nhắc nè: nước lọc là chân ái!'],
  stand:['Đứng dậy vươn vai xíu đi {ai}!','Ngồi lâu đau lưng á, đi một vòng đi {ai}!','Vận động 2 phút rồi gõ tiếp nha {ai}!',
         'Đứng lên lắc lư cùng {tui} nè~'],
  eyes:['Nhìn ra xa 20 giây cho mắt nghỉ nha {ai}!','Chớp mắt vài cái đi {ai}, mắt khô rồi đó!','Rời màn hình xíu đi {ai}, nhìn cây xanh nè~'],
  /* 5 phút trước giờ tan làm */
  soon:['Còn 5 phút nữa là rời xa tư bản, chuẩn bị đi {ai}! 🎒','Đếm ngược 5 phút! Lưu file, cất đồ, sẵn sàng xủi!',
        '5 phút nữa thôi, đừng nhận thêm việc gì nha {ai}!','Sắp được thả rồi {ai} ơi, giả vờ bận thêm 5 phút nữa thôi!',
        'Tắt bớt tab đi {ai}, 5 phút nữa là tự do!','Nhìn đồng hồ đi {ai}… 5 phút nữa là hết làm công rồi!'],
  /* đúng giờ tan làm */
  off:['Hết giờ làm rồi, xủi lẹ đi {ai}! 🏃','Tan ca! Tư bản hết quyền với {ai} rồi!','Hết giờ rồi, ở lại là làm free cho tư bản đó!',
       'Xủi thôi {ai}! Việc chưa xong thì mai tính!','Tắt máy, đi về, ăn cơm, nằm lướt điện thoại thôi {ai}!',
       'Giờ này còn ngồi đây là sếp tưởng {ai} thích OT đó nha!','Chuông tan ca reo rồi {ai} ơi, chạy ngay kẻo sếp gọi lại!'],
};

/* bị quất roi (bấm đúp vào thú cưng) */
const WHIP=['Á! Đánh tui chi vậy?!','Ớ ớ… tui gõ nhanh liền nè!','Dạ dạ, tui làm liền, đừng đánh!','Bạo lực công sở! Tui báo công đoàn đó!',
  'Đau! Mà thôi, tui làm tiếp…','Quất nữa là tui nghỉ việc luôn á!','Tư bản bóc lột thú cưng!','Ớ! Tui có làm gì đâu mà!'];

const LINES={
  much:['Gõ ít thôi!','Gõ gì mà như đánh trống trận vậy?','Bàn phím nó cũng biết đau đó nha!','Từ từ thôi, deadline chứ có phải cháy nhà đâu!',
        'Tay ơi là tay, nghỉ xíu đi!','Gõ hăng vậy lương có tăng không?','Gõ nữa là bàn phím bốc khói á!','Viết sớ dâng vua hả?',
        'Gõ nhiều vậy, sếp có đọc hết không?','Nghỉ tay đi, tui mỏi giùm luôn rồi!'],
  fast:['Ủa gõ nhanh dữ vậy?!','Tay bạn gắn động cơ hả?','Chậm thôi, tui theo không kịp!','Woa, thần tốc luôn!','Gõ nhanh vậy chắc sắp được thưởng!'],
  long:['Đứng dậy vươn vai cái coi!','Uống miếng nước đi rồi gõ tiếp.','Mắt đỏ hết rồi kìa, nhìn ra xa chút đi.','Ngồi lâu đau lưng đó nha!',
        'Đi rót ly nước đi, tui canh máy cho.','Chớp mắt cái coi, khô mắt bây giờ!'],
  bs:['Sai hoài vậy trời!','Xoá nữa là hết chữ luôn á!','Gõ cho đàng hoàng coi!','Lại sai chính tả hả?','Backspace là bạn thân của bạn hả?',
      'Nghĩ kỹ rồi hẵng gõ chứ!','Xoá xoá xoá… tui chóng mặt luôn!','Gõ một, xoá hai, giỏi ghê!','Bình tĩnh, gõ lại từ đầu nha.'],
  enter:['Gửi rồi á? Đọc lại chưa đó?','Enter mạnh tay ghê!','Xong! Thưởng tui miếng bánh đi.','Gửi rồi thì đừng có hối hận nha!',
         'Bấm Enter như bấm nút phóng tên lửa vậy!','Đi luôn rồi, thu hồi không kịp đâu!'],
  copy:['Lại copy hả? Tui thấy hết nha!','Copy ở đâu đó? Khai mau!','Ctrl+C thần chưởng!'],
  paste:['Dán y chang luôn hả trời?','Copy paste là nghề của bạn rồi!','Dán xong nhớ sửa lại cho khác chút nha!'],
  undo:['Ctrl+Z hoài, muốn quay lại quá khứ hả?','Hối hận rồi đúng không?','Undo nữa là về thời tiền sử luôn!'],
  save:['Lưu rồi hả? Ngoan lắm!','Ctrl+S đều tay, cúp điện khỏi sợ!','Lưu cẩn thận vậy, tui thương!'],
  alttab:['Đổi tab nhanh vậy, sếp tới hả?','Ủa, đang lướt gì đó? Tui thấy rồi!','Alt+Tab thần tốc, đáng nghi ghê!'],
  shot:['Chụp màn hình hả? Chụp tui góc đẹp nha!','Cheese~ nhớ gửi ảnh cho tui!','Chụp gì đó? Bằng chứng hả?'],
  caps:['Bật Caps Lock chi vậy, đang la ai đó?','VIẾT HOA LÀ ĐANG GIẬN ĐÓ NHA!','Ai chọc bạn mà viết hoa vậy?'],
  sleep:['Không ai chơi với tui… ngủ đây.','Zzz… đừng gọi tui…','Đi đâu mất tiêu rồi? Thôi ngủ.','Tui chợp mắt xíu, có gì kêu nha.'],
  wake:['Hết hồn! Gõ nhẹ thôi!','Ủa về rồi hả? Làm tiếp đi!','Đang mơ đẹp mà…','Ai cho đánh thức tui?','Ơ… tui đâu có ngủ đâu!'],
  idle:['Sao im re vậy?','Ủa đi đâu rồi? Đừng bỏ tui!','Không gõ nữa hả? Buồn ghê…','Đang suy nghĩ hay đang lướt điện thoại đó?','Nghỉ hơi lâu rồi đó nha!'],
  pet:['Awwwwww~','Xoa nữa đi… à mà thôi, đi làm đi!','Đừng có sờ đầu, rối lông hết!','Xoa thì xoa, mà lương có tăng không?','Hihi nhột quá!',
       'Thích ghê… xoa thêm cái nữa!','Thương tui thì cho tui ăn vặt đi!','Ê, tay có rửa chưa đó?','Hứ, xoa có một cái à?'],
  drag:['Ê ê, thả tui xuống!','Đi đâu đó? Cho đi theo với!','Chóng mặt quá trời!','Nhẹ tay thôi, tui dễ vỡ lắm!','Chỗ này đẹp nè, để tui đây!'],
  rand:['Gõ hay đó, mà sai chính tả kìa.','Gõ gì đó? Cho tui coi với!','Tui gõ nhanh hơn bạn đó nha.','Làm xong sớm đi rồi tụi mình chơi!',
        'Hôm nay làm tốt lắm, tui chấm 10 điểm!','Nhớ uống nước nha, tui nhắc rồi đó.','Cố lên, sắp xong rồi!','Gõ đẹp vậy, chắc được tăng lương.'],
  morning:['Chào buổi sáng! Hôm nay gõ gì đây?','Sáng rồi! Uống cà phê chưa đó?','Một ngày mới, gõ ít sai thôi nha!','Chào sếp nhỏ! Bắt đầu làm việc nào!'],
  lunch:['Tới giờ cơm rồi! Gõ gì nữa!','Đói bụng rồi, nghỉ trưa đi!','Trưa rồi, ăn cơm rồi ngủ xíu nha!'],
  late:['Giờ này còn làm? Sếp có trả OT không?','Về nhà đi, mai làm tiếp!','Tối rồi đó, về ăn cơm đi!','Làm khuya vậy mai dậy nổi không?'],
  fri:['Thứ Sáu rồi, gõ chậm thôi cho sếp khỏi giao thêm việc.','Cuối tuần tới rồi, vui lên coi!','Thứ Sáu! Đi chơi đâu không rủ tui?'],
  mon:['Thứ Hai… tui cũng không muốn đi làm đâu.','Đầu tuần rồi, cố lên nha!','Thứ Hai mà gõ nhanh vậy, đáng nể!'],
};

/* ===== Bổ sung 100 câu troll theo trend Việt Nam ===== */

/* 40 câu trend: nói ngẫu nhiên lúc đang gõ (xen với câu riêng của từng con) */
const TREND=[
  'Ét o ét! Cứu tui với, deadline dí kìa!','Gõ đỉnh nóc kịch trần bay phấp phới luôn!','Khum biết đâu, tui chỉ là con giáp thôi.',
  'Ủa alo? Gõ gì mà nghiêm túc dữ vậy?','Ảo thật đấy! Gõ nhanh như ảo ma Canada!','Còn cái nịt! Lương tháng này còn cái nịt!',
  'Gét gô! Làm xong sớm đi chơi!','Ối dồi ôi, sai chính tả kìa trời!','Xỉu up xỉu down với tốc độ gõ này!',
  'Toang rồi ông giáo ạ!','Mãi mận, mãi đỉnh, mãi gõ phím!','Chằm Zn quá, gõ nhẹ thôi!',
  'Quá là xịn sò luôn đó nha!','U là trời, sắp hết giờ làm rồi!','Tới công chuyện luôn rồi!',
  'Căng đét! Gõ kiểu này là gánh team rồi!','Hết nước chấm với bạn luôn!','Kiếp nạn thứ 82: ngồi canh bạn gõ phím.',
  'Thao túng tâm lý tui hả? Không có cửa đâu!','Bủh bủh lmao, gõ sai nữa rồi kìa!','Dảk dảk bờ rồ! Tui vui quá trời!',
  'Xin vía làm xong việc sớm!','Gõ chill phết đấy, cho tui một like!','Hỏi chấm? Đoạn này viết gì vậy?',
  'Cạn lời với độ chăm chỉ của bạn!','Nhân phẩm bạn hôm nay đang lên hương!','Đỉnh của chóp, nóc của nhà!',
  'Thanh niên nghiêm túc gõ phím là đây!','Rồi xong, quên lưu file chưa đó?','Hú hồn chim én, tưởng mất bài rồi chứ!',
  'Còn thở là còn gỡ, cố lên nha!','Đu trend gì cũng đu, mà làm việc thì khum?','Tâm hồn ăn uống đang réo gọi rồi nè!',
  'Nói ít hiểu nhiều, gõ ít sai ít!','Nỗi buồn hiện rõ trên bàn phím…','Mlem mlem, gõ xong đi ăn gì đó!',
  'Ghi tên bạn vào sổ vàng vì quá chăm!','Ủa em? Gõ vậy là hết nước nói rồi!','Đẳng cấp là mãi mãi, KPI là tạm thời.',
  'Sống ảo ít thôi, làm việc nhiều lên!',
];

/* 60 câu trend thêm vào các tình huống có sẵn */
const MORE={
  much:['Gõ như đi thi Rap Việt vậy!','Ét o ét! Bàn phím đang kêu cứu!','Chạy KPI hay chạy marathon vậy?','Gõ quá trời, ngón tay bốc cháy rồi!',
        'Sếp không có ở đây đâu, gõ chậm lại đi!','Gõ vầy là tới công chuyện với bàn phím rồi!','Bình tĩnh, mọi chuyện rồi sẽ ổn áp thôi!','Viết luận văn hay viết tiểu thuyết vậy?'],
  bs:['Xoá xoá xoá, tâm trạng bất ổn hả?','Gõ sai còn cái nịt điểm!','Ối dồi ôi, lại sai nữa rồi!','Backspace mòn luôn rồi kìa!','Gõ một đằng, xoá một nẻo!',
      'Sai thì sửa, đừng có xỉu!','Toang! Xoá sạch rồi gõ lại đi!','U là trời, chính tả lớp mấy vậy?','Hỏi chấm? Vừa gõ gì mà xoá lẹ vậy?','Chữ nghĩa trả lại cho thầy hết rồi hả?'],
  idle:['Ủa alo? Còn ở đó không?','Đi pha cà phê hay đi lướt TikTok đó?','Ngồi im vậy là đang overthinking hả?','Khum gõ nữa là tui ngủ đó nha!',
        'Ét o ét, có ai không? Tui cô đơn quá!','Lướt Facebook hoài, sếp thấy bây giờ!','Treo máy là treo luôn lương nha!','Chờ người yêu nhắn tin hả? Nhìn mặt là biết!'],
  pet:['Xoa nhẹ thôi, tui là hàng limited đó!','Ủa, thả thính tui hả?','Thích ghê, xỉu up xỉu down luôn!','Xoa vậy là phải bao trà sữa nha!',
       'Mlem mlem, thêm cái nữa đi!','Dễ thương vậy ai chịu nổi, đúng không?','Tui biết tui đẹp mà, khỏi khen!','Cưng xỉu chưa? Cưng xỉu rồi đó!'],
  enter:['Gửi rồi! Còn thở là còn sửa được!','Enter cái rụp, đỉnh nóc kịch trần!','Gửi xong là toang hay ổn áp đây?','Bấm Enter mạnh vậy, giận ai hả?',
         'Gét gô! Gửi luôn khỏi suy nghĩ!','Chốt đơn! Ai mua gì nữa không?'],
  fast:['Ảo ma Canada! Gõ gì nhanh vậy?','Tay này là tay đi thi Olympic gõ phím!','Gõ nhanh hơn người yêu cũ trở mặt!','Căng đét! Bàn phím sắp bốc khói!','Đỉnh nóc! Tốc độ này ai đỡ nổi!'],
  sleep:['Ngủ đông đây, có biến gọi tui!','Khum ai chơi thì tui ngủ, bai bai!'],
  wake:['Ủa alo, tui đâu có ngủ, tui đang thiền!','Hú hồn chim én! Gõ cái gì vậy?','Ét o ét, ai phá giấc mơ của tui?'],
  copy:['Copy bài ai đó? Bóc phốt bây giờ!'],
  paste:['Dán y chang không sửa chữ nào luôn hả?'],
  undo:['Ctrl+Z hoài, đúng là mãi mận!'],
  save:['Lưu cẩn thận, mất bài là toang đó!'],
  alttab:['Alt+Tab nhanh vậy, có biến hả?'],
  caps:['VIẾT HOA VẬY LÀ ĐANG ÉT O ÉT HẢ?'],
  lunch:['Bụng réo rồi, đi ăn thôi gét gô!'],
  late:['Làm khuya vậy, lương có x2 không?','Tối rồi, về nhà còn đu phim nữa!'],
  morning:['Sáng rồi, xin vía một ngày ít deadline!'],
};
for(const k in MORE)LINES[k].push(...MORE[k]);
LINES.whip=WHIP;
