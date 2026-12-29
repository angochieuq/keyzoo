// Only an existing installation with no tour marker opens automatically.
// Reading the journal never rewrites a player's game or cosmetic choices.
function welcomeV3(settings,closet){
  const launch=document.getElementById('tourV3');
  const invoke=window.__TAURI__.core.invoke;
  function show(){
    if(document.getElementById('welcomeV3'))return;
    const s=KZG.load(localStorage),here=KZG.PONDS.find(p=>p.id===s.pond);
    const next=KZG.PONDS[here.tier+1]||here;
    const available=KZG.pondGate(s,next.id).open;
    const stats=KZG.journal(s), art=settings.que_3d?'maps':'inkMaps';
    const illustration=(kind,id)=>'<img src="art/zoo/'+kind+'/'+id+'.webp" alt="">';
    const pages=[
      {title:'Pet của bạn đã sẵn sàng',image:illustration(settings.que_3d?'pets':'ink',settings.animal),
        text:'Trong <b>Tạo hình</b>, bạn có thể chọn biểu cảm và phụ kiện riêng cho từng pet. Đổi giữa 2D và 3D vẫn giữ bộ đồ đã chọn. Pet chỉ cất tiếng chào khi bạn đổi nhân vật.',
        note:'Cấp '+s.level+' · Cần câu cấp '+s.rod+' · '+s.coins.toLocaleString('vi-VN')+' xu · '+s.seen.length+' loài',
        alt:'Thử tạo hình'},
      {title:'Đổi vùng ngay trên hồ',image:illustration(art,next.id),
        text:'Bạn đang ở <b>'+here.name+'</b>. Bấm <b>Đổi vùng</b> rồi chọn <b>Đến câu</b>. Nếu vùng còn khóa, bạn vẫn có thể xem thử cảnh trong 18 giây.',
        note:next.id===here.id?'Bạn đã mở cả 9 vùng':available?'Đã mở '+next.name:next.name+' cần cấp '+next.lv+', cần câu '+next.rod+' và '+next.dex+' loài.',
        alt:'Mở giỏ cá'},
      {title:'Mỗi vùng có một loài đặc trưng',image:illustration('catch',stats.signature.id),
        text:'Chọn <b>Auto</b> để pet câu giúp hoặc <b>Tự câu</b> để canh phao và giật cần. Cả hai đều tính tiến độ. Khi giỏ đầy, bạn có thể bán cá ngay trên hồ. Mở <b>Săn mồi</b> trong giỏ để chơi và kiếm thêm mồi.',
        note:stats.found?'Bạn đã bắt được '+stats.signature.name:stats.landings>=stats.threshold?'Cá đặc trưng đã xuất hiện ở '+here.name:'Câu thành công thêm '+(stats.threshold-stats.landings)+' lượt ở '+here.name+' để mở cơ hội gặp cá đặc trưng.',
        alt:'Mở giỏ cá'},
      {title:'Cùng làm việc với pet',image:illustration('prize','trophy'),
        text:'Trong <b>Đồng hành</b>, pet ngừng câu và ở lại bàn phím. Gõ phím hoặc chơi với pet để tăng độ thân thiết, mở quà riêng và nhận xu, trứng mỗi ngày. Muốn câu ngầm, chọn <b>Auto câu cá</b> rồi <b>Về bàn phím</b>.',
        note:'Cấp pet và cấp câu cá tăng độc lập.',
        alt:'Xem Đồng hành'},
      {title:'MouseZoo',image:illustration(settings.que_3d?'pets':'ink',settings.animal),
        text:'Pet có thể <b>đi theo con chuột</b>'+(/Windows/.test(navigator.userAgent)?' hoặc <b>thay luôn con chuột</b>':'')+'. Bật, tắt và chọn thú riêng cho con chuột trong mục <b>MouseZoo</b>.',
        note:'Bấm Chỉ chỗ bật để xem từng nút.',
        alt:'Chỉ chỗ bật'}
    ];
    const dialog=document.createElement('dialog');dialog.id='welcomeV3';dialog.setAttribute('aria-labelledby','welcomeTitle');
    dialog.innerHTML=`<div class="welcomeTop">${KZGlyph.icon('portrait',26)}<strong>Hướng dẫn KeyZoo</strong><button data-tour="skip">Bỏ qua</button></div>
      <div class="tourPage" aria-live="polite"></div>
      <div class="welcomeEnd"><button data-tour="back">Quay lại</button><span></span>
        <button data-tour="try"></button><button data-tour="next" autofocus></button></div>`;
    const button=id=>dialog.querySelector('[data-tour="'+id+'"]');
    let step=0,pointer=false;
    function render(){
      const p=pages[step];
      dialog.querySelector('.tourPage').innerHTML=`<div class="tourArt art${step}">${p.image}</div>
        <div><small>Bước ${step+1} / ${pages.length}</small><h2 id="welcomeTitle">${p.title}</h2>
        <p>${p.text}</p><div class="tourNote">${KZGlyph.icon(['book','map','fish','bond','sliders'][step],22)}<b>${p.note}</b></div></div>`;
      button('back').hidden=step===0;
      button('next').textContent=step===pages.length-1?'Hoàn tất':'Tiếp theo';
      button('try').textContent=p.alt;
    }
    button('skip').onclick=()=>dialog.close();
    button('back').onclick=()=>{if(step>0){step--;render();button('next').focus();}};
    button('next').onclick=()=>{if(step===pages.length-1)dialog.close();else{step++;render();}};
    button('try').onclick=()=>{
      dialog.close();
      if(step===0)closet.go('style');
      else if(step===3)closet.go('buddy');
      else if(step===4)pointer=true;                       // opens once this dialog is gone
      else invoke('show_game');
    };
    dialog.onclose=()=>{dialog.remove();launch.focus({preventScroll:true});if(pointer||settings.tour_pointer===false)pointerTour(settings,closet);};
    document.body.append(dialog);render();dialog.showModal();
    if(settings.tour_v3===false){
      invoke('set_option',{key:'tour_v3',value:'1'}).then(()=>{settings.tour_v3=true;}).catch(()=>{});
    }
  }
  launch.onclick=show;
  // after an update: the big guide for those who never saw it (the short one follows when it closes), else only what is new
  if(settings.tour_v3===false)show();
  else if(settings.tour_pointer===false)pointerTour(settings,closet);
}
