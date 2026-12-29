// The guide to the pointer pet: rings the real controls one after another. They stay clickable, so the user can try each.
// Opens by itself once after the update that brought the pointer pet, and from the last page of "Hướng dẫn".
function pointerTour(settings,closet){
  if(document.getElementById('pointerTour'))return;
  const swap=/Windows/.test(navigator.userAgent);
  const steps=[
    ['mouse','nav [data-panel=mouse]','Mới: MouseZoo','Thêm một thú cưng đi cùng con chuột. Mọi thứ của nó nằm trong mục <b>MouseZoo</b>, tách riêng với thú ở bàn phím.'],
    ['mouse','#cursor_mode','Chọn kiểu bạn thích','<b>Đi theo con chuột</b>: mũi tên vẫn còn, pet chạy theo sau.'+(swap?'<br><b>Thay con chuột</b>: mũi tên thành chấm tròn, pet chạy theo sau chấm.':'')+'<br>Bấm thử ngay. Không thích thì chọn <b>Tắt</b>.'],
    ['mouse','#cursor_scale','To nhỏ tùy bạn','Kéo thanh này để đổi cỡ thú con trỏ, từ 50% đến 200%.'],
    ['mouse','#cursor_solid','2D hay 3D','Đổi cách vẽ lúc nào cũng được. Ngay bên dưới là nút tắt <b>Tiếng kêu</b>.'],
    ['mouse','#cursor_animal button','Chọn thú riêng','Chọn con nào cũng được, không cần giống thú ở bàn phím.'],
    [null,'#tourV3','Lần sau tìm ở đâu?','Bấm chuột phải vào pet hoặc biểu tượng KeyZoo cạnh đồng hồ, chọn <b>Cài đặt</b>. Bấm <b>Hướng dẫn</b> để xem lại.']
  ];
  const root=document.createElement('div');root.id='pointerTour';
  root.innerHTML=`<div class="ring"></div><div class="coach" role="dialog" aria-labelledby="coachTitle" aria-describedby="coachText">
    <small></small><h2 id="coachTitle"></h2><p id="coachText"></p>
    <div><button data-coach="skip">Bỏ qua</button><span></span><button data-coach="back">Quay lại</button><button data-coach="next"></button></div></div>`;
  const ring=root.firstElementChild,card=root.lastElementChild,button=id=>card.querySelector('[data-coach='+id+']');
  let step=0;
  function place(){
    const r=document.querySelector(steps[step][1]).getBoundingClientRect(),pad=6;
    ring.hidden=!r.width;                                  // the user opened another tab
    Object.assign(ring.style,{left:r.left-pad+'px',top:r.top-pad+'px',width:r.width+2*pad+'px',height:r.height+2*pad+'px'});
    const w=card.offsetWidth,h=card.offsetHeight,below=r.bottom+18;
    card.style.left=Math.max(12,Math.min(innerWidth-w-12,r.left))+'px';
    card.style.top=Math.max(12,below+h<innerHeight-12?below:r.top-h-18)+'px';
  }
  function render(){
    const [panel,target,title,text]=steps[step],last=step===steps.length-1;
    if(panel)closet.go(panel);
    document.querySelector(target).scrollIntoView({block:'start'});
    card.querySelector('small').textContent=`Bước ${step+1} / ${steps.length}`;
    card.querySelector('h2').textContent=title;card.querySelector('p').innerHTML=text;
    button('back').hidden=!step;button('skip').hidden=last;button('next').textContent=last?'Xong':'Tiếp theo';
    place();button('next').focus({preventScroll:true});
  }
  const key=e=>{if(e.key==='Escape')close();};
  function close(){
    removeEventListener('resize',place);removeEventListener('scroll',place,true);removeEventListener('keydown',key);root.remove();
  }
  button('skip').onclick=close;
  button('back').onclick=()=>{step--;render();};
  button('next').onclick=()=>{if(step===steps.length-1)close();else{step++;render();}};
  addEventListener('resize',place);addEventListener('scroll',place,true);addEventListener('keydown',key);
  document.body.append(root);render();
  if(settings.tour_pointer===false){
    settings.tour_pointer=true;
    window.__TAURI__.core.invoke('set_option',{key:'tour_pointer',value:'1'}).catch(()=>{});
  }
}
