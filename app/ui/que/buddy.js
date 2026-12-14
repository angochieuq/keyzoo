function makeBuddy(current,closet){
  const $=id=>document.getElementById(id);
  const fmt=n=>n.toLocaleString('vi-VN');
  const time=n=>n<60?n+' giây':n<3600?Math.floor(n/60)+' phút':Math.floor(n/3600)+' giờ '+Math.floor(n%3600/60)+' phút';
  const {invoke}=window.__TAURI__.core;
  const {goals,gifts}=KZBuddy;
  let last='',lastOutfit='',pond;
  $('missions').innerHTML=goals.map(g=>`<div class="quest">${KZGlyph.icon(g.icon,24)}
    <div><b>${g.name}</b><span></span><progress aria-label="${g.name}" max="${g.target}"></progress></div>
    <strong>${g.coins?'+'+g.coins+' xu':'+1 trứng'}</strong></div>`).join('');
  function rewards(id,level){
    const style=KZStyle.read(id);
    const key=JSON.stringify([id,level,style]);
    if(lastOutfit===key)return;
    lastOutfit=key;
    $('gifts').replaceChildren();
    gifts.slice(1).forEach((g,i)=>{
      const b=document.createElement('button');
      const open=level>=i+2,wearing=['head','neck','mood'].some(k=>g[k]&&g[k]===style[k]);
      b.dataset.gift=i+1;b.disabled=!open;b.classList.toggle('equipped',wearing);
      const status=!open?'Cấp pet '+(i+2):g.act?'Chơi ngay':wearing?'Đang dùng':g.mood?'Chọn':'Đeo';
      b.innerHTML='<b>'+g.title+'</b><small>'+status+'</small>';
      if(g.act){
        b.insertAdjacentHTML('afterbegin',KZGlyph.icon(g.act==='wave'?'portrait':'streak',34));
      }else{
        const pic=document.createElement('canvas');pic.width=pic.height=112;
        const c=pic.getContext('2d');c.translate(56,56);
        if(g.mood){
          c.scale(.78,.78);c.translate(0,12);
          InkZoo.pet(c,id,{portraitOnly:true,mood:g.mood,signs:[],t:1.34});
        }else{c.scale(2.1,2.1);InkAccessories.paint(c,g.head||g.neck);}
        b.prepend(pic);
      }
      b.onclick=()=>{
        if(g.act)return pat(g.act);
        closet.applyGift(g);refresh();
      };
      $('gifts').append(b);
    });
  }
  function refresh(){
    const profile=current();if(!profile)return;
    const s=KZG.load(localStorage),id=profile.animal,mode=s.fishingMode;
    const {points,level,previous,next,today,streak,keys,seconds}=KZBuddy.info(s,id);
    const active=mode==='auto',name=$('pvname').textContent;
    pond??=!!profile.fishing;
    const key=JSON.stringify([id,name,mode,pond,points,today,streak,s.coins,s.eggs,keys,seconds]);
    rewards(id,level);
    if(key===last)return;
    last=key;
    for(const b of document.querySelectorAll('[data-activity]'))b.setAttribute('aria-pressed',String(mode===b.dataset.activity));
    $('activityNote').textContent=mode==='companion'?'Pet ở bàn phím. Đã dừng câu và không tiêu mồi.':
      active?(pond?'Pet tự câu cả khi bạn về bàn phím.':'Pet đang tự câu trong lúc bạn làm việc.'):'Bấm Thả cần trên hồ, chờ phao chìm rồi bấm Giật cần.';
    $('background').hidden=!active;
    $('background').textContent=pond?'Về bàn phím':'Ra hồ';
    $('petTitle').textContent=name+' · Cấp pet '+level;
    $('bondPoints').textContent=fmt(points)+' điểm thân thiết';
    $('bondMeter').max=next?next.at-previous.at:1;
    $('bondMeter').value=next?points-previous.at:1;
    $('nextGift').textContent=next?'Còn '+fmt(next.at-points)+' điểm · '+next.title:'Đã mở hết quà';
    $('dailyKeys').textContent=fmt(today.keys);
    $('dailyTime').textContent=time(today.seconds);
    $('dailyStreak').textContent=fmt(streak)+' ngày';
    $('wallet').textContent=fmt(s.coins)+' xu · '+fmt(s.eggs)+' trứng · '+fmt(s.box.left)+' hộp ›';
    $('owned').textContent=(level-1)+'/'+(gifts.length-1)+' đã mở';
    $('buddyTotals').textContent='Tổng cộng · '+fmt(keys)+' phím · '+time(seconds)+' hoạt động';
    goals.forEach((g,i)=>{
      const row=$('missions').children[i],n=Math.min(g.target,today[g.key]);
      const scale=g.key==='seconds'?60:1;
      row.querySelector('progress').value=n;
      row.querySelector('span').textContent=n===g.target?'Đã nhận':fmt(Math.floor(n/scale))+'/'+fmt(g.target/scale);
      row.classList.toggle('paid',n===g.target);
    });
  }
  async function choose(mode,desk=false){
    await KZBuddy.choose(mode,desk);pond=mode!=='companion'&&!desk;refresh();
  }
  for(const b of document.querySelectorAll('[data-activity]'))b.onclick=()=>choose(b.dataset.activity);
  $('background').onclick=()=>choose('auto',pond);
  $('wallet').onclick=()=>invoke('show_game',{rewards:true});
  function pat(act){
    const id=current().animal;
    KZQue.perform(act);
    window.__TAURI__.event?.emitTo('main','buddy-pat',{id,act});
  }
  $('pat').onclick=()=>pat('pet');
  window.addEventListener('storage',e=>{
    if(e.key===KZG.KEY||e.key===KZStyle.key(current()?.animal))refresh();
  });
  window.__TAURI__.event?.listen('fishing-mode',e=>{pond=e.payload;refresh();});
  setInterval(()=>{if(!$('buddy').hidden)refresh();},5000);
  return {refresh};
}
