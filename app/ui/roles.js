// Gender controls the appearance and voice. Personalities add dialogue.
const KZX=(()=>{
const genders=[
  {id:'nam',label:'Nam',collar:'#3a6fd8'},
  {id:'nu',label:'Nữ',collar:'#f06aa0'},
  {id:'lgbt',label:'LGBT',collar:'rainbow'}
];
const PERSONA={
  ngau:{label:'Ngầu',lines:['Để {tui} lo, {ai} cứ gõ đi.','Deadline hả? Chuyện nhỏ.','{Tui} không nói nhiều, {tui} gõ.','Khó quá thì… vẫn làm thôi.','Bình tĩnh. Có {tui} ở đây.','Việc này {tui} xử trong một nốt nhạc.','Ai làm khó {ai}, nói {tui}.','Gõ ít thôi, gõ chất.','Áp lực tạo kim cương. Cố lên.','{Tui} canh cho, {ai} nghỉ mắt đi.','Sai thì sửa. Có gì đâu.','Xong việc rồi về. Gọn.']},
  dieu:{label:'Điệu',lines:['{Tui} gõ phụ nha, đừng la {tui}!','Ui, hôm nay {ai} xinh ghê á!','Xong việc dẫn {tui} đi trà sữa nha!','Hong chịu đâu, {ai} gõ nhanh quá à!','Thương {ai} nhất luôn đó!','{Ai} ơi, nghỉ tay xíu đi mà!','Mệt hông? {Tui} xoa lưng cho nè!','Ỏ, dễ thương dữ thần!','Khen {tui} đi, {tui} gõ hăng hơn á!','Hôm nay {tui} mặc đẹp hông?','Giận rồi nha, {ai} quên {tui} nãy giờ!','Mai nhớ mua bánh cho {tui} đó nha!']},
  thanthai:{label:'Thần thái',lines:['Slay chưa? Gõ tiếp đi {ai}!','{Tui} đẹp, {tui} có quyền gõ chậm.','Hôm nay thần thái mười điểm nha!','Deadline không làm {tui} mất dáng.','Bước vô văn phòng là phải toả sáng!','Ai nói gì kệ họ, {ai} đỉnh mà.','Mười điểm, không nhưng!','Gõ thôi mà cũng phải có khí chất.','{Tui} không trễ, {tui} xuất hiện đúng lúc.','Tự tin lên, {ai} là ngôi sao của team!','Drama để sau, deadline trước.','Nhìn {tui} nè, có chút mệt nào đâu.']},
};

const personas=Object.keys(PERSONA).map(id=>({id,...PERSONA[id]}));
return {genders,personas,gender:id=>genders.find(g=>g.id===id),persona:id=>personas.find(p=>p.id===id)};
})();
