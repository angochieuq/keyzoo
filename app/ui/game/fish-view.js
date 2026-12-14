// A live specimen, shared by the catch, basket and field guide. Never writes the save.
const KZFishView=(()=>{
  const rarity={common:'Thường',rare:'Hiếm',epic:'Cực hiếm',legend:'Huyền thoại'};
  // A single, cached layer per visible habitat. The swimmer above it remains
  // fully 3D. The light shafts and vegetation stay still while it turns.
  function water(canvas,tier){
    if(canvas.dataset.tier===String(tier))return;
    canvas.dataset.tier=tier;
    canvas.width=900;canvas.height=720;
    const c=canvas.getContext('2d');
    const [light,mid,shade]=[
      ['#87d3c8','#367f81','#0a3645'],['#a5d2af','#387a68','#082f36'],
      ['#bfdec1','#327977','#073443'],['#b5cec0','#437976','#153441'],
      ['#a9cf94','#426d52','#0f3836'],['#8edddd','#187b99','#073454'],
      ['#78c1de','#176692','#092444'],['#a8d5e5','#497c96','#172e4b'],
      ['#436885','#133552','#040b22']
    ][tier];
    let state=816+tier;
    const rnd=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
    const grad=c.createRadialGradient(327,-30,1,327,-22,819);
    grad.addColorStop(0,light);grad.addColorStop(.43,mid);grad.addColorStop(1,shade);
    c.fillStyle=grad;c.fillRect(0,0,900,720);
    c.save();c.globalCompositeOperation='screen';
    c.translate(340,-105);c.rotate(.22);
    const glow=c.createLinearGradient(0,0,0,670);
    glow.addColorStop(0,light);glow.addColorStop(1,'transparent');c.fillStyle=glow;
    for(let i=0;i<52;i++){
      const x=rnd()*780-390;
      c.globalAlpha=.012+rnd()*.042;
      c.beginPath();c.moveTo(x,0);c.lineTo(x+5+rnd()*43,0);
      c.lineTo(x*1.43+rnd()*108,686);c.lineTo(x*1.42,670);c.fill();
    }
    c.restore();
    // Soft out-of-focus reeds near the bank. Leave the centre clear for fins.
    c.save();c.fillStyle=shade;
    for(const side of [0,1]){
      c.save();
      if(side){c.translate(900,0);c.scale(-1,1);}
      for(let i=0;i<50;i++){
        const x=rnd()*305-75,y=715-(tier<5?1:.64)*rnd()*(365-x);
        c.globalAlpha=.08+.59*rnd();
        const bend=rnd()*188-112;
        c.beginPath();c.moveTo(x,745);
        c.bezierCurveTo(x-12,642,x+bend-44,y+100,x+bend,y);
        c.bezierCurveTo(x+bend-14,y+116,x+42,681,x+23,747);c.fill();
      }
      c.restore();
    }
    c.restore();
    c.filter='blur(8px)';c.drawImage(canvas,-8,-8,916,736);c.filter='none';
    for(let i=0;i<530;i++){
      const x=rnd()*900,y=rnd()*720,r=.28+rnd()**3*2.9;
      c.globalAlpha=.04+.24*rnd();
      c.fillStyle='#e7ffef';c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill();
    }
  }
  function open(id,fromBag=false){
    const s=KZG.load(localStorage);
    const list=KZG.FISH.filter(f=>f.id===id||(fromBag?s.fish[f.id]:s.seen.includes(f.id)));
    let index=list.findIndex(f=>f.id===id);
    if(index<0||document.querySelector('dialog.specimen'))return;
    const el=document.createElement('dialog');
    el.className='specimen';el.setAttribute('aria-labelledby','fishTitle');
    el.innerHTML=`
      <div class="waterglass">
        <div class="fishPlace"></div><button class="fishClose" aria-label="Đóng" autofocus>×</button>
        <canvas class="seaLight" aria-hidden="true"></canvas>
        ${Array.from({length:12},(_,i)=>'<i style="left:'+(i*37%97)+'%;--b:'+(4+i%5*2)+'px;animation-delay:-'+(i*.61)+'s"></i>').join('')}
        <div class="fishPool"></div>
        <span class="spinHint">Kéo ngang để xoay</span>
      </div>
      <div class="fishCaption">
        <button aria-label="Loài trước" data-step="-1">‹</button>
        <div aria-live="polite"><b id="fishTitle"></b><small></small></div>
        <button aria-label="Loài sau" data-step="1">›</button>
      </div>`;
    const pool=el.querySelector('.fishPool'),hint=el.querySelector('.spinHint');
    const less=matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.body.append(el);el.showModal();
    let ctrl,frame,yaw=0,start,tilt=0;
    const stop=()=>{cancelAnimationFrame(frame);ctrl?.abort();};
    function show(step=0){
      stop();
      index=(index+step+list.length)%list.length;
      const fish=list[index],place=KZG.PONDS.find(p=>p.id===fish.pond);
      water(el.querySelector('.seaLight'),place.tier);
      el.querySelector('.fishPlace').textContent=place.name+'  ·  '+rarity[fish.rarity];
      el.querySelector('b').textContent=fish.name;
      el.querySelector('small').textContent=(s.rec[fish.id]?'Kỷ lục '+s.rec[fish.id]+' kg':fish.kg.join('–')+' kg')+'   ·   Giỏ '+(s.fish[fish.id]||0)+' con';
      ctrl=new AbortController();
      const tank=Tank.open(pool,ctrl.signal,true),model=tank.add(fish.id),began=performance.now();
      yaw=0;tilt=0;
      hint.hidden=!model.aspect;
      function draw(now){
        const w=pool.clientWidth,h=pool.clientHeight,t=less?0:(now-began)*.001;
        const k=Math.max(1,model.aspect||1);
        const size=Math.min(w*.86,h*.83*k);
        const fade=less?1:1-Math.pow(Math.max(0,1-t/.5),3);
        const swim=less?0:Math.sin(t*1.85);
        const angle=model.fullTurn?yaw+tilt:Math.max(-.72,Math.min(.72,yaw+tilt));
        model.draw(w*(.5+.023*swim+.15*(1-fade)),h*(.5+.036*Math.sin(t*2.7)),-1,size*(.32+.68*fade),t*.58,.043*swim,angle+.16*swim);
        tank.render();
        if(!less)frame=requestAnimationFrame(draw);
      }
      draw(began);
      pool.onpointerdown=e=>{start=e.clientX;pool.setPointerCapture(e.pointerId);};
      pool.onpointermove=e=>{
        if(!pool.hasPointerCapture(e.pointerId))return;
        tilt=(e.clientX-start)*Math.PI*2/pool.clientWidth;
        if(less)draw(performance.now());
      };
      pool.onlostpointercapture=()=>{yaw=model.fullTurn?yaw+tilt:Math.max(-.72,Math.min(.72,yaw+tilt));tilt=0;};
    }
    for(const b of el.querySelectorAll('[data-step]')){
      b.disabled=list.length===1;b.onclick=()=>show(+b.dataset.step);
    }
    el.onkeydown=e=>{
      if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();show(e.key==='ArrowRight'?1:-1);}
    };
    el.querySelector('.fishClose').onclick=()=>el.close();
    el.onclick=e=>{if(e.target===el)el.close();};
    el.onclose=()=>{stop();el.remove();};
    show();
  }
  return {open};
})();
