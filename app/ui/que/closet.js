// The editor never writes to kz.game. It previews the same resolved outfit as
// the pond and the keyboard, including items equipped in the fishing shop.
function makeCloset(getSettings,preview){
  const $=id=>document.getElementById(id);
  const target=new URLSearchParams(location.search).get('panel');
  let panel=['style','buddy'].includes(target)?target:'pets',slot='head',style={},animal,signature='',level=1;
  const slots={...KZG.SLOTS,prop:'Đạo cụ'};
  function go(name){
    panel=name;
    $('styleFoot').hidden=name!=='style';
    for(const b of document.querySelectorAll('nav [data-panel]'))b.setAttribute('aria-pressed',String(panel===b.dataset.panel));
    for(const section of document.querySelectorAll('main>[data-pane]'))section.hidden=section.dataset.pane!==panel;
    $('scroll').scrollTop=0;
  }
  function item(key,label,value){
    const b=document.createElement('button');b.type='button';b.dataset[key]=value;
    const pic=document.createElement('span'),text=document.createElement('span');
    b.append(pic,text);text.textContent=label;b.title=label;
    const unlock=KZBuddy.requirement(value);
    if(unlock>level){
      b.disabled=true;text.textContent='Cấp pet '+unlock;b.title=label+' · Cấp pet '+unlock;
    }
    return [b,pic];
  }
  function canvas(host,span,y=0){
    const a=document.createElement('canvas');a.width=a.height=144;host.append(a);
    const c=a.getContext('2d');c.translate(72,72);c.scale(144/span,144/span);c.translate(0,y);
    return c;
  }
  function emotions(s){
    const wrap=$('moods');wrap.replaceChildren();
    for(const [value,label] of Object.entries({'':'Tự động',...KZStyle.moods})){
      const [b,pic]=item('mood',label,value);
      if(!value)pic.innerHTML=KZGlyph.icon('rebuy',33);
      else{
        const c=canvas(pic,136,13);
        c.save();
        c.beginPath();c.arc(0,-7,68,0,Math.PI*2);c.clip();
        InkZoo.pet(c,animal,{portraitOnly:true,mood:value,fur:s.furs[animal],signs:[],t:1.34});
        c.restore();
      }
      wrap.append(b);
    }
  }
  function accessories(s,owned){
    const wrap=$('pieces');wrap.replaceChildren();
    const choices=slot==='prop'?Object.entries(KZStyle.props).filter(([id])=>!KZG.CHARMS.some(a=>a.id===id)||owned.includes(id)).sort(([a],[b])=>Number(owned.includes(b))-Number(owned.includes(a))):KZStyle.pieces.filter(a=>a.slot===slot).map(a=>[a.id,a.name]);
    for(const [value,label] of [['','Mặc định'],['none',slot==='prop'?'Ẩn đi':'Không đeo'],...choices]){
      const [b,pic]=item('piece',label,value);
      if(!value||value==='none')pic.innerHTML=KZGlyph.icon(value?'bare':'reset',30);
      else if(slot==='prop'){
        const tool=InkIdentity.draw(canvas(pic,55),animal,{}).tools[value];
        if(!tool)continue;
        tool();
      }else if(s.que_3d){
        const img=new Image();img.alt='';img.draggable=false;img.src='art/zoo/acc/'+value+'.webp';pic.append(img);
      }else{
        // Centre off-axis pieces independently from their attachment on the pet.
        const [span,x,y]=({
          tainghe:[156,0,-19],matna:[145,-4,11],canhthien:[222,0,22],
          balo:[108,-49,2],binhoxy:[112,-58,2],mairua:[128,-18,0],
          pen:[58,0,8],sprout:[54,0,6],monocle:[53,-2,-4],whistle:[42,0,0],badge:[41,0,0],buddyStar:[43,0,-2],
          khautrang:[132,0,-16],rau:[75,0,-16],vonghoadau:[116,0,0],khanran:[117,0,5],
          longtai:[127,0,9],daubep:[112,0,25],noel:[140,-8,14]
        })[value]||({head:[122,0,14],face:[128,0,0],neck:[108,0,-4],back:[171,0,-3]})[slot];
        const c=canvas(pic,span,y);c.translate(x,0);
        InkAccessories.paint(c,value);
      }
      wrap.append(b);
    }
  }
  function refresh(reload=false){
    const s=getSettings();if(!s)return;
    if(reload||s.animal!==animal){animal=s.animal;style=KZStyle.read(animal);}
    const game=KZG.load(localStorage);
    level=KZBuddy.awarded(game,animal).level;
    const next=JSON.stringify([animal,s.que_3d,s.furs[animal],slot,level,game.box.owned]);
    if(next!==signature){signature=next;emotions(s);accessories(s,game.box.owned);}
    for(const b of $('moods').children)b.setAttribute('aria-pressed',String((style.mood||'')===b.dataset.mood));
    for(const b of $('pieces').children)b.setAttribute('aria-pressed',String((style[slot]||'')===b.dataset.piece));
    for(const b of $('slots').children){
      b.setAttribute('aria-pressed',String(b.dataset.slot===slot));
      b.classList.toggle('picked',!!style[b.dataset.slot]&&style[b.dataset.slot]!=='none');
    }
    $('resetStyle').disabled=!Object.keys(style).length;
    $('moodValue').textContent=KZStyle.moods[style.mood]||'Tự động';
    const {wear,signs}=KZStyle.resolve(game.wear,style);
    $('pieceValue').textContent=slot==='prop'?(signs.map(x=>KZStyle.props[x]).join(' · ')||'Không có'):(KZStyle.pieces.find(a=>a.id===wear[slot])?.name||(wear[slot]==='none'?'Không đeo':'Mặc định'));
  }
  function apply(next){
    try{style=KZStyle.save(animal,next);$('styleNotice').hidden=true;}
    catch{$('styleNotice').hidden=false;return;}
    refresh();preview();
  }
  for(const [value,label] of Object.entries(slots)){
    const b=document.createElement('button');b.type='button';b.dataset.slot=value;b.textContent=label;
    $('slots').append(b);
  }
  document.addEventListener('click',e=>{
    const d=e.target.closest('button')?.dataset;
    if(!d)return;
    if(d.panel)return go(d.panel);
    if(d.slot){slot=d.slot;refresh();return;}
    if(KZBuddy.requirement(d.mood||d.piece)>level)return;
    if('mood' in d)return apply({...style,mood:d.mood});
    if('piece' in d)return apply({...style,[slot]:d.piece});
  });
  $('resetStyle').onclick=()=>apply({});
  const yaw=$('yaw');
  function turn(degrees,save=true){
    yaw.value=degrees;
    $('centerView').textContent=(+yaw.value>0?'+':'')+yaw.value+'°';
    if(save)KZView.save(+yaw.value);
    KZQue.setAngle(+yaw.value);
  }
  turn(KZView.read(),false);
  yaw.oninput=()=>turn(yaw.value);
  $('turnLeft').onclick=()=>turn(+yaw.value-6);
  $('turnRight').onclick=()=>turn(+yaw.value+6);
  $('centerView').onclick=()=>turn(0);
  window.addEventListener('storage',e=>{if(e.key===KZView.key)turn(KZView.read(),false);});
  $('pv').onclick=()=>$('pat').click();
  $('tryKeys').onclick=()=>{
    ['KeyK','KeyE','KeyY','KeyZ','KeyO','Enter'].forEach((code,i)=>setTimeout(()=>KZQue.press(code),i*158));
  };
  window.addEventListener('storage',e=>{
    if(!animal)return;
    if(e.key===KZStyle.key(animal)){refresh(true);preview();}
    if(e.key==='kz.game')refresh();
  });
  function loop(now){
    if(!document.hidden&&KZQue.active)KZQue.frame(now,null,'idle');
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  window.__TAURI__.event?.listen('show-closet',()=>go('style'));
  window.__TAURI__.event?.listen('show-buddy',()=>go('buddy'));
  go(panel);
  return {refresh,go,applyGift(gift){
    refresh();
    const slotName=['head','neck','mood'].find(k=>gift[k]);
    if(!slotName||KZBuddy.requirement(gift[slotName])>level)return;
    if(slotName!=='mood')slot=slotName;
    const value=gift[slotName];
    apply({...style,[slotName]:style[slotName]===value?'':value});
  }};
}
