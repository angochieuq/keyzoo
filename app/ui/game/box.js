// Blind Box shares the mini-game lifecycle. No item is consumed before reveal.
const KZBox=(()=>{
  const {CHARMS,BOX}=KZG;
  const pack=`<svg class="pack" viewBox="0 0 220 218" aria-hidden="true">
    <defs>
      <linearGradient id="foil" x2="1" y2=".4"><stop stop-color="#ff9760"/><stop offset=".52" stop-color="#fff4a8"/><stop offset="1" stop-color="#fca84b"/></linearGradient>
      <linearGradient id="lagoon" x2=".7" y2="1"><stop stop-color="#8af0d3"/><stop offset=".64" stop-color="#3acdbf"/><stop offset="1" stop-color="#13a4b3"/></linearGradient>
      <path id="glint" d="M0-8Q1-1 7 0Q1 1 0 8Q-1 1-7 0Q-1-1 0-8" fill="#ffffcf"/>
    </defs>
    <g stroke-linejoin="round" stroke="#2d2554" stroke-width="3">
      <path d="M32 54l117 19 40-25-116-18Z" fill="#2e285e"/>
      <path d="M149 72l40-25v118l-40 28Z" fill="#1d8aab"/>
      <path d="M32 51l117 21v121L32 173Z" fill="url(#lagoon)"/>
      <path d="M33 147q16-16 35 2t39 3 41 8v31L33 172Z" fill="#056d9a" stroke="none"/>
      <path d="M34 146q16-16 35 2t39 3 39 8" fill="none" stroke="#d9fff0"/>
      <path d="M33 66l115 20v11L33 78Z" fill="#16537f" opacity=".36" stroke="none"/>
      <path d="M157 103l24-16m-24 25 24-16m-24 25 16-10" stroke="#89f4e2" stroke-width="4"/>
      <path d="M159 164v-19m4 16v-18m5 16v-20m6 17v-22m4 19v-20" stroke="#ebffdd"/>
      <g transform="translate(90,118) skewY(9)">
        <circle r="33" cy="3" fill="#216d87" stroke="none"/>
        <circle r="33" fill="#fff5ca" stroke-width="2.5"/>
        <circle r="27" fill="#454077" stroke="#ffb155" stroke-width="2"/>
        <path d="M-11-8C-10-23 13-20 12-7Q12-1 4 2Q0 4 0 8" stroke-linecap="round" stroke="url(#foil)" stroke-width="9" fill="none"/>
        <circle r="4.5" cy="18" fill="#ffca53" stroke="none"/>
      </g>
      <g stroke="none"><use href="#glint" x="50" y="95"/><use href="#glint" x="132" y="141"/><use href="#glint" x="57" y="157"/><use href="#glint" x="177" y="77"/></g>
      <g class="lid">
        <path d="M24 41l45-25 127 19-45 28Z" fill="#ffefd2"/>
        <path d="M24 41l127 22v23L24 64Z" fill="#ff806f"/>
        <path d="M151 63l45-28v23l-45 28Z" fill="#cc5270"/>
        <path d="M76 74V51l46-27 20 3-45 28v23Z" stroke-width="1.7" fill="url(#foil)"/>
        <path d="M79 52l16 3" stroke="#fff9c1" stroke-width="2"/>
        <path d="M31 49l38 6m36 7 39 7" stroke-dasharray="4 3" stroke="#ffdfbd" stroke-width="2"/>
      </g>
    </g>
    <text x="89" y="160" text-anchor="middle" transform="skewY(9)" font-size="12" font-weight="900" fill="#fff7cb" letter-spacing="2">KEYZOO</text>
  </svg>`;
  function entry({box}){
    return `<button data-g="blind" class="boxEntry">${pack}<span><b>Blind Box</b>
      <small>Kho báu biển · ${box.owned.length}/${CHARMS.length} món</small></span>
      <strong>${box.left?'Khui hộp ×'+box.left:'Bộ sưu tập'} ›</strong></button>`;
  }
  function start(){
    const g=round('blind','Blind Box'),less=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const stage=g.stage;
    stage.classList.add('blind');
    stage.innerHTML=`
      <div class="boxSky"></div>
      <div class="boxBanner"><small>KEYZOO &nbsp; / &nbsp; BỘ SỐ 01</small><h2>Kho báu biển</h2></div>
      <div class="boxScene">
        <div class="sunburst"></div>
        <button class="unseal" aria-label="Khui hộp">${pack}</button>
        <canvas class="treasure" hidden></canvas>
      </div>
      <div class="boxActions" aria-live="polite">
        <div class="boxBtns"><button class="tear">Khui hộp</button><button class="putOn" hidden>Gắn cho pet</button></div>
        <span class="odds"></span>
      </div>
      <div class="collection"><div class="shelf"></div><small></small></div>`;
    const get=q=>stage.querySelector(q);
    const title=get('h2'),ribbon=get('.boxBanner small'),scene=get('.boxScene'),gift=get('.treasure');
    const unseal=get('.unseal'),tear=get('.tear'),equip=get('.putOn'),shelf=get('.shelf'),odds=get('.odds');
    let opening=false,current=null,signature='';
    function refresh(){
      const {box}=KZG.load(localStorage);
      g.score.textContent=box.left+' hộp';
      if(opening)return;
      tear.disabled=unseal.disabled=!box.left;
      tear.textContent=current?'Khui tiếp':box.left?'Khui hộp':'Hết hộp';
      tear.hidden=!!current&&!box.left;
      odds.textContent='Secret '+(BOX.chance*100)+'% · '+(box.streak===BOX.limit-1?'Chắc chắn ở hộp kế tiếp':'Chắc chắn trong '+(BOX.limit-box.streak)+' hộp tới');
      get('.collection small').textContent=box.owned.length+'/'+CHARMS.length+' món · Gõ thêm '+(BOX.keys-box.progress).toLocaleString('vi-VN')+' phím để nhận hộp';
      const key=JSON.stringify([box.owned,current?.id,companion]);
      if(key===signature)return;
      signature=key;shelf.replaceChildren();
      for(const item of CHARMS){
        const owned=box.owned.includes(item.id),slot=document.createElement('button');
        slot.disabled=!owned;
        slot.title=owned?item.name:item.secret?'Secret chưa mở':'Chưa mở';
        slot.setAttribute('aria-label',slot.title);
        slot.setAttribute('aria-pressed',String(current===item));
        if(item.secret)slot.className='hiddenGem';
        if(item.secret&&!owned)slot.textContent='?';
        else{
          const canvas=document.createElement('canvas');
          KZCharms.render(canvas,item.id);slot.append(canvas);
        }
        slot.onclick=()=>{if(!opening)display(item);};
        shelf.append(slot);
      }
    }
    let animation,last=0;
    g.signal.addEventListener('abort',()=>cancelAnimationFrame(animation),{once:true});
    function swim(now){
      if(now-last>42){
        KZCharms.render(gift,current.id,now*.001);
        last=now;
      }
      animation=requestAnimationFrame(swim);
    }
    function display(item,drop){
      cancelAnimationFrame(animation);
      current=item;
      stage.dataset.step='shown';
      stage.classList.toggle('secret',!!item.secret);
      ribbon.textContent=(item.secret?'SECRET':drop?'ĐÃ KHUI':'BỘ SƯU TẬP')+(drop?.duplicate?'   ·   Trùng món, +'+BOX.duplicate+' xu':'');
      title.textContent=item.name;
      unseal.hidden=true;
      gift.hidden=false;
      KZCharms.render(gift,item.id);
      if(!less){
        animation=requestAnimationFrame(swim);
        if(drop&&item.secret){
          scene.animate([{filter:'brightness(2.7)'},{filter:'brightness(1)'}],{duration:1300});
          for(let i=0;i<4;i++)g.after(i*188,()=>sparkle(scene,34+i*11));
        }
        gift.animate([{transform:'scale(.18) rotate(-18deg)',opacity:.4},{transform:'scale(1.12) rotate(5deg)',offset:.71},{transform:'scale(1)'}],{duration:drop?640:260,easing:'ease-out'});
        if(drop)sparkle(scene);
      }
      equip.hidden=false;
      equip.disabled=KZStyle.read(companion).prop===item.id;
      equip.textContent=equip.disabled?'Đã gắn':'Gắn cho pet';
      refresh();
    }
    function open(){
      if(opening||!KZG.load(localStorage).box.left)return;
      cancelAnimationFrame(animation);
      opening=true;current=null;
      stage.classList.remove('secret');
      title.textContent='Kho báu biển';ribbon.textContent='ĐANG KHUI HỘP';
      gift.hidden=equip.hidden=true;unseal.hidden=false;
      unseal.disabled=tear.disabled=true;tear.textContent='Đang mở…';
      for(const b of shelf.children)b.disabled=true;
      signature='';
      stage.dataset.step='opening';
      g.after(less?200:1850,()=>{
        const drop=change(s=>KZG.openBox(s));
        opening=false;
        if(!drop)return start();
        display(drop.prize,drop);
      });
    }
    unseal.onclick=tear.onclick=open;
    equip.onclick=()=>{
      if(!current||!KZG.load(localStorage).box.owned.includes(current.id))return;
      KZStyle.save(companion,{...KZStyle.read(companion),prop:current.id});
      equip.disabled=true;equip.textContent='Đã gắn';
    };
    g.on(window,'storage',e=>{if(e.key===KZG.KEY)refresh();});
    refresh();
  }
  return {entry,start};
})();
