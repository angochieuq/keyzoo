// The main window owns the automatic clock. A manual reel is a single
// transaction against the same bag, using the same catch rules.
const T=THREE,V=T.Vector3,{smooth,clamp}=Plush;
const ui=id=>document.getElementById(id);
const {invoke}=window.__TAURI__.core;
const win=window.__TAURI__.window.getCurrentWindow();
let canvas=ui('pond');
document.addEventListener('contextmenu',e=>{e.preventDefault();invoke('show_menu');});
ui('desk').onclick=()=>KZBuddy.choose(KZG.load(localStorage).fishingMode==='auto'?'auto':'companion',true);
ui('toBuddy').onclick=()=>KZBuddy.choose('companion');
ui('bag').onclick=()=>invoke('show_game');
ui('resize').onpointerdown=e=>{if(e.button===0)win.startResizeDragging('NorthWest');};
let response='',respondUntil=0,pressed;
function react(face,ms){
  response=face;respondUntil=performance.now()+ms;
}
const dragPond=KZAct.drag(win,react);
document.addEventListener('mousedown',e=>{
  if(e.target===canvas&&e.button===0)pressed=[e.screenX,e.screenY];
});
document.addEventListener('mousemove',e=>{
  if(pressed&&Math.abs(e.screenX-pressed[0])+Math.abs(e.screenY-pressed[1])>4){
    pressed=null;dragPond();
  }
});
window.addEventListener('mouseup',()=>{
  if(pressed){
    pressed=null;react('love',1320);
    window.__TAURI__.event.emitTo('main','buddy-pat',{id:canvas.dataset.pet});
  }
});
const queue=[];
function addCatch(payload){
  const item=KZG.FISH.find(f=>f.id===payload?.id);
  if(item)queue.push({...payload,item});
}
window.__TAURI__.event.listen('que-catch',({payload})=>addCatch(payload));
// The first offline payout can precede creation of this window at startup.
function pendingAward(){
  const saved=localStorage.getItem('kz.landing');
  if(!saved)return;
  localStorage.removeItem('kz.landing');
  try{
    const payload=JSON.parse(saved);
    if(Date.now()-payload.at<60000)addCatch(payload);
  }catch{}
}
addEventListener('storage',e=>{if(e.key==='kz.landing')pendingAward();});
pendingAward();

function makePicker(id,solid){
  const names={ty:'Chuột',suu:'Trâu',dan:'Hổ',mao:'Mèo',thin:'Rồng',ty2:'Rắn',ngo:'Ngựa',mui:'Dê',than:'Khỉ',dau:'Gà',tuat:'Chó',hoi:'Heo',
    panda:'Gấu trúc',capy:'Capybara',tho:'Thỏ',cao:'Cáo',canhcut:'Chim cánh cụt',ech:'Ếch',rua:'Rùa',raica:'Rái cá',hama:'Hà mã lùn',gautrucdo:'Gấu trúc đỏ',luoi:'Lười',voi:'Voi',tuanloc:'Tuần lộc',gian:'Gián',thanlan:'Thằn lằn',vit:'Vịt vàng',aq:'AQ'};
  const panel=ui('choose');
  const thumbnail=k=>'../art/zoo/'+(solid?'pets':'ink')+'/'+k+'.webp';
  const looks=document.querySelectorAll('[data-look]');
  for(const b of looks)b.onclick=()=>{
    if(b.dataset.look!==String(Number(solid)))invoke('set_option',{key:'que_3d',value:b.dataset.look});
  };
  ui('pets').querySelector('img').src=thumbnail(id);
  const showName=k=>{ui('choice').textContent=names[k]+(k===id?' · Đang chọn':'');};
  for(const k of Object.keys(names)){
    const b=document.createElement('button');
    b.setAttribute('aria-pressed',String(k===id));b.dataset.pet=k;
    const photo=document.createElement('img');
    photo.alt=names[k];photo.src=thumbnail(k);b.append(photo);
    b.onpointerenter=b.onfocus=()=>showName(k);
    b.onclick=async()=>{
      panel.hidden=true;
      if(k!==id)await invoke('set_option',{key:'animal',value:k});
    };
    ui('choices').append(b);
  }
  ui('pets').onclick=()=>{showName(id);panel.hidden=false;ui('choices').querySelector('[aria-pressed=true]').focus();};
  ui('dress').onclick=async()=>{
    await invoke('show_closet');
    panel.hidden=true;
  };
  ui('close').onclick=()=>{panel.hidden=true;ui('pets').focus();};
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)ui('close').click();});
  return next=>{
    solid=next;
    for(const b of looks)b.setAttribute('aria-pressed',String(b.dataset.look===String(Number(solid))));
    ui('pets').querySelector('img').src=thumbnail(id);
    for(const b of ui('choices').children)b.firstChild.src=thumbnail(b.dataset.pet);
  };
}
function makeSolid(canvas,id,palette){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
  const scene=new T.Scene();
  const camera=new T.OrthographicCamera(-5,5,3,-3,.1,60);
  camera.layers.enable(1);
  // The deck is shallower than the desk. Limit the orbit to keep the
  // rod tip, float and landing spot in frame at both extremes.
  function setAngle(){
    camera.rotation.set(-.36,-KZView.read()*Math.PI/540,0,'YXZ');
    camera.position.set(0,0,17).applyQuaternion(camera.quaternion).add(new V(-.18,1.49,.7));
  }
  setAngle();
  window.addEventListener('storage',e=>{if(e.key===KZView.key)setAngle();});
  const sun=new T.DirectionalLight(0xffedca,2.15);
  sun.position.set(-5,8,3);
  scene.add(sun,new T.HemisphereLight(0xfff9ee,0xbdedef,1.62));
  const model=ZooSpecies.customize(id,palette);
  const pond=makePond(scene,renderer,true);
  pond.tailShade.visible=model.tail;
  const homeY=camera.position.y;
  model.root.position.set(1.09,pond.deck,0);
  model.root.rotation.y=-.44;
  model.root.traverse(o=>{
    if(o.isMesh&&o.geometry.attributes.along&&!o.geometry.index)o.layers.set(1);
  });
  scene.add(model.root);
  const rig=makeAngling(scene,model,true);
  const world=makeWorld(scene,pond);
  const detail=new T.SphereGeometry(1,14,10);
  scene.traverse(o=>{
    if(o.isMesh&&o.geometry.type==='SphereGeometry'&&o.scale.x<.22)o.geometry=detail;
  });
  function fit(){
    const aspect=innerWidth/innerHeight;
    if(!aspect||!isFinite(aspect))return;
    const room=model.tall||model.parts?.some(o=>o.parent===model.head);
    camera.position.y=homeY+(room ? .182 : 0);
    camera.top=Math.max(room?3.124:2.93,4.61/aspect);
    camera.bottom=-camera.top;
    camera.right=camera.top*aspect;
    camera.left=-camera.right;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio*1.55,2,1160/innerWidth));
    renderer.setSize(innerWidth,innerHeight,false);
  }
  const pixel=new Uint8Array(4);
  return {
    fit,
    hit(x,y){
      const gl=renderer.getContext();
      gl.readPixels(x,canvas.height-1-y,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
      return pixel[3]>96;
    },
    sync(s,place,weather,night){
      world.set(place.id);
      const old=model.outfit;
      Wardrobe.wear(model,s.wear);
      if(old!==model.outfit)fit();
      rig.setRod(s.rod);
      sun.color.set(night?0xffe6d4:0xffedca);
      sun.intensity=(night?1.78:2.15)*(weather==='storm'?.73:weather==='cloud'?.89:1);
    },
    fishCenter(){
      const p=rig.fishCenter(camera);
      return [(1+p.x)/2,(1-p.y)/2];
    },
    setCatch:item=>rig.setCatch(item),
    draw(t,phase,now,weather,night,face){
      Wardrobe.react(model,face);
      const {center,amount}=rig.pose(t,phase,camera);
      world.tick(now*.001,weather,night);
      pond.reflect(camera,phase,center,amount);
      renderer.render(scene,camera);
    }
  };
}
async function runPond(){
  const settings=await invoke('get_settings');
  const id=ZooSpecies.ids.includes(settings.animal)?settings.animal:'dan';
  if(KZG.load(localStorage).fishingMode==='companion')return invoke('set_fishing',{on:false});
  canvas.dataset.pet=id;
  const palette=ZooSpecies.palette(id,settings);
  const selectLook=makePicker(id,settings.que_3d);
  // Keep the hook clock, preview, prize and queue alive across switches.
  // Each renderer owns one canvas because a 2D context can't become WebGL.
  const views=new Map();
  let view;
  function display(solid){
    if(view&&views.get(solid)?.view===view)return;
    if(!views.has(solid)){
      const surface=view?canvas.cloneNode(false):canvas;
      const engine=solid?makeSolid(surface,id,palette):makeInkPond(surface,id,palette);
      views.set(solid,{surface,view:engine});
    }
    const next=views.get(solid);
    if(canvas!==next.surface)canvas.replaceWith(next.surface);
    canvas=next.surface;view=next.view;
    view.fit();
    selectLook(solid);
    sync();
    if(catchAt!==null)view.setCatch(prize.item);
    last=-100;
  }
  addEventListener('resize',()=>view?.fit());

  // The top half is cut out around the pet. The app still sends cursor
  // positions while the OS is passing clicks through this window.
  let cursor,ignoring=false;
  window.__TAURI__.event.listen('cursor',e=>{cursor=e.payload;});
  function hitTest(){
    if(!cursor)return;
    const [x,y]=cursor;
    cursor=null;
    const el=document.elementFromPoint(x,y);
    let over=!!el?.closest('button,#choose,.switch,.destinations')||!!document.querySelector('.destinations[open],dialog.specimen[open]');
    if(!over&&el===canvas)over=view.hit(Math.floor(x*canvas.width/innerWidth),Math.floor(y*canvas.height/innerHeight));
    if(over===ignoring){
      ignoring=!over;
      win.setIgnoreCursorEvents(ignoring).catch(()=>{});
    }
  }
  let fraction=0,blocked=false,weather,night,preview=null,until=0;
  let mode,cast,note='',noteUntil=0;
  let start=performance.now(),last=-100,catchAt=null,prize;
  const inspect=ui('inspectFish');
  inspect.onclick=ui('prize').onclick=()=>{if(prize)KZFishView.open(prize.item.id);};
  const manual=()=>mode==='manual'&&!preview;
  let adviceTimer,priorPond,baitId,worth=0,priorFull,nearFull=false;
  function advise(text){
    const el=ui('advice');el.textContent=text;el.hidden=false;
    clearTimeout(adviceTimer);adviceTimer=setTimeout(()=>{el.hidden=true;},4400);
  }
  function chooseRegion(){
    KZHarbor.regions({
      maps:'../art/zoo/'+(views.get(true)?.view===view?'maps':'inkMaps'),
      preview:previewPlace,
      visit:()=>{preview=null;sync();}
    });
  }
  ui('regions').onclick=chooseRegion;
  function status(now){
    if(blocked)return 'full';
    if(!cast)return 'idle';
    return now<cast.hook?'wait':now<cast.end?'hook':'miss';
  }
  const labels={full:'Mở giỏ',idle:'Thả cần',wait:'Chờ cá cắn…',hook:'Giật cần!',miss:'Trượt · Thả lại'};
  function controls(now){
    const key=status(now),button=ui('cast');
    button.hidden=(!manual()&&!blocked)||!!preview||catchAt!==null||!!queue.length;
    ui('practice').disabled=catchAt!==null||(manual()&&['wait','hook'].includes(key));
    if(!button.hidden){
      button.dataset.state=key;
      const title=key==='full'?'Bán +'+worth.toLocaleString('vi-VN')+' xu':now<noteUntil&&key==='idle'?note:labels[key];
      if(button.textContent!==title)button.textContent=title;
    }
  }
  for(const b of document.querySelectorAll('[data-mode]'))b.onclick=()=>{
    const s=KZG.load(localStorage);
    if(KZG.setMode(s,b.dataset.mode)){KZG.save(localStorage,s);start=performance.now();noteUntil=0;}
    preview=null;sync();
  };
  ui('cast').onclick=()=>{
    if(preview||catchAt!==null||queue.length)return;
    const s=KZG.load(localStorage),now=Date.now(),key=KZG.manualStatus(s,now);
    if(ui('cast').dataset.state==='full'){
      if(KZG.held(s)>=KZG.bagCap(s)&&KZG.ROD[s.rod-1].sellFee===null){
        const coins=KZG.sellAll(s,now);KZG.save(localStorage,s);
        advise('Đã bán cá · +'+coins.toLocaleString('vi-VN')+' xu');react('happy',1400);
      }
      sync();return;
    }
    if(!manual()||key==='full')return sync();
    if(key==='wait'||key==='hook'){
      const before=KZG.progress(s),item=KZG.reel(s,now);
      if(item)queue.push({item,kg:item.kg,count:item.n,big:item.big,isNew:item.isNew,award:KZG.milestone(before,s)});
      else{react('cry',1400);note='Sớm · Thả lại';noteUntil=now+1500;}
    }else if(KZG.castLine(s,now)){
      start=performance.now();noteUntil=0;
    }else return;
    KZG.save(localStorage,s);sync();
  };
  function previewPlace(place){
    preview=place;until=performance.now()+18000;sync();
  }
  ui('tour').onclick=()=>previewPlace(null);
  window.__TAURI__.event.listen('zoo-preview',({payload})=>{
    previewPlace(KZG.PONDS.find(p=>p.id===payload.pond));
  });
  function sync(){
    const s=KZG.load(localStorage);
    if(s.fishingMode==='companion'){mode='companion';queue.length=0;return;}
    const cost=KZG.catchCost(s),n=KZG.held(s),cap=KZG.bagCap(s);
    const place=KZG.PONDS.find(p=>p.id===s.pond);
    if(priorPond&&priorPond!==s.pond){
      preview=null;start=performance.now();noteUntil=0;
      advise('Đang câu ở '+place.name);
    }
    priorPond=s.pond;
    if(preview&&(performance.now()>until||preview.id===place.id))preview=null;
    const next=KZG.PONDS[place.tier+1];
    ui('regions').classList.toggle('ready',!!next&&KZG.pondGate(s,next.id).open);
    ui('regions').title=place.name+' · Đổi vùng câu';
    const active=KZG.activeBait(s)?.id;
    if(baitId&&!active&&!s.baits[baitId])advise('Hết mồi · Mở giỏ để gắn mồi mới.');
    baitId=active;
    ui('tour').hidden=!preview;
    if(preview)ui('tour').textContent='Xem thử · '+preview.name+'  ×';
    const now=Date.now();
    weather=KZG.weather(now).id;night=KZG.isNight(now);
    view.sync(s,preview||place,weather,night);
    mode=s.fishingMode;cast=s.cast;
    ui('desk').title=mode==='auto'?'Về bàn phím, vẫn câu Auto':'Về bàn phím và dừng câu';
    for(const b of document.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===mode));
    blocked=n>=cap&&KZG.ROD[s.rod-1].sellFee===null;
    if(blocked)worth=KZG.bagWorth(s,now);
    if(priorFull===false&&blocked)react('surprised',1300);
    priorFull=blocked;
    const low=!blocked&&KZG.ROD[s.rod-1].sellFee===null&&cap-n<=3;
    if(low&&!nearFull)advise('Còn '+(cap-n)+' chỗ · Mở giỏ bán cá.');
    if(blocked&&!priorFull)ui('advice').hidden=true;
    nearFull=low;
    fraction=manual()?0:Math.min(1,s.bite/cost);
    controls(now);
    ui('count').textContent=blocked?'Giỏ đầy':n+' / '+cap;
    ui('progress').style.width=100*fraction+'%';
    ui('info').textContent=blocked?'Giỏ đầy · Bán cá để câu tiếp':'Vùng '+(place.tier+1)+' · '+place.name+(manual()?'': ' · '+Math.ceil(100*fraction)+'%');
  }
  display(settings.que_3d);
  window.__TAURI__.event.listen('reload',({payload})=>{
    if(payload.animal!==id)return;
    if(JSON.stringify(palette)!==JSON.stringify(ZooSpecies.palette(id,payload)))return location.reload();
    display(payload.que_3d);
  });
  const poll=setInterval(sync,500);
  window.addEventListener('pagehide',()=>clearInterval(poll),{once:true});
  window.addEventListener('storage',e=>{if(e.key==='kz.game'||e.key===KZStyle.key(id))sync();});
  ui('practice').onclick=()=>{
    if(catchAt!==null||queue.length)return;
    const s=KZG.load(localStorage);
    const options=KZG.FISH.filter(f=>f.pond===(preview?.id||s.pond)&&(!f.signature||s.seen.includes(f.id)));
    const item=options[Math.floor(Math.random()*options.length)];
    if(item)queue.push({item,practice:true});
  };
  function frame(now){
    requestAnimationFrame(frame);
    if(document.hidden||mode==='companion'||now-last<(catchAt!==null||now-start<2500?31:73))return;
    last=now;
    const wall=Date.now();
    const since=manual()&&cast?Math.max(0,(wall-cast.at)/1000):(now-start)/1000;
    controls(wall);
    if(catchAt===null&&(since>2.32||manual())&&queue.length){
      prize=queue.shift();
      view.setCatch(prize.item);
      catchAt=now;
      ui('practice').disabled=true;
    }
    // Pause at the float until a real catch. The water, breathing, tail and
    // bite indicator continue to move independently of the fishing clock.
    const phase=now*Math.PI/6000;
    const idle=Math.min(since,2.71)+(blocked?0:1.29*fraction*smooth(2,3,since));
    let t=idle;
    if(manual()){
      const key=status(wall);
      t=key==='hook'?4.45+.095*Math.sin(now*.024):key==='wait'?Math.min(3.85,since):0;
      ui('progress').style.width=(key==='hook'?Math.max(0,(cast.end-wall)/17.5):0)+'%';
    }
    if(catchAt!==null){
      t=4.04+(now-catchAt)/1000;
      if(t>=7.51&&ui('prize').hidden){
        if(prize.award)KZHarbor.celebrate(prize.award,'lake',chooseRegion);
        ui('prize').textContent=prize.practice?'Câu thử · '+prize.item.name:(prize.isNew?'Loài mới! ':prize.big?'Cá khủng! ':'')+prize.item.name+' · '+prize.kg+' kg'+
          (prize.count>1?' · +'+(prize.count-1)+' con':'');
        const line=prize.isNew&&prize.item.signature?'Cá đặc trưng của vùng!':prize.big?'Ôi, nặng tay quá!':prize.practice?'Thử thôi mà dính luôn!':'Lên bờ nào!';
        if(line){
          const remark=document.createElement('span');remark.className='catchLine';
          remark.textContent=line;ui('prize').prepend(remark);
        }
        ui('prize').hidden=false;
        ui('info').hidden=true;
      }
      if(t>=10.03){
        ui('prize').hidden=true;
        ui('info').hidden=false;
        start=now;
        catchAt=null;
        ui('practice').disabled=false;
        t=0;
      }
    }
    const key=manual()?status(wall):'';
    const expression=now<respondUntil?response:
      catchAt!==null&&t>=7.54&&t<9.5?'caught':
      key==='hook'||catchAt!==null&&t<5.29?'surprised':
      key==='miss'&&wall-cast.end<1500?'cry':'idle';
    view.draw(t,phase,now,weather,night,expression);
    inspect.hidden=catchAt===null||t<7.15||t>9.85;
    if(!inspect.hidden){
      const [x,y]=view.fishCenter();
      inspect.style.left=x*100+'%';inspect.style.top=y*100+'%';
    }
    hitTest();
  }
  requestAnimationFrame(frame);
}
runPond().catch(error=>{ui('error').hidden=false;console.error(error);});
