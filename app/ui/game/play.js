// Every round stays inside the fishing window, including the species hunt.
// Only the result can add bait. Leaving early always cancels the round.
function poolAt(id){
  const seen=KZG.load(localStorage).seen;
  return KZG.FISH.filter(f=>f.pond===id&&Aquarium.horizontal(f.id)&&(!f.signature||seen.includes(f.id)));
}
function playMenu(s){
  const place=KZG.PONDS.find(p=>p.id===s.pond),pool=poolAt(s.pond);
  const card=(id,title,detail,art)=>`<button class="mission" data-g="${id}">${art}<b>${title}</b><small>${detail}</small></button>`;
  return `<section class="expedition" style="${bg(place)}">
    <div><small>VÙNG 0${place.tier+1} &nbsp; / &nbsp; ${place.name}</small>
    <h2>Săn mồi</h2><p>Kiếm tối đa 5 lượt mồi mỗi ván.<br>Gắn ngay hoặc cất cho chuyến sau.</p></div>
    <img src="${picture(lakeStyle,place.id)}" alt=""></section>
    ${KZBox.entry(s)}
    <section class="missions">
    ${card('shoal','Soi đàn cá','Canh móc câu · Kỷ lục '+(s.best.shoal||0),artIcon('catch/'+pool[Math.floor(pool.length/2)].id,88))}
    ${card('catch','Hứng mồi','Hứng tôm, né vỏ lon · Kỷ lục '+s.best.catch,artIcon('gear/gio',81))}
    ${card('race','Gõ kéo lưới','Gõ đúng để kéo cá · '+s.best.race+' từ/phút',KZGlyph.icon('keyboard',62))}
    ${card('rps','Cá, cua, tép','Đấu 3 ván với pet',artIcon(petStyle+'/'+companion,78))}
    ${card('egg','Trứng bờ sông',s.eggs?'Còn '+s.eggs+' quả':'Gõ thêm '+(500-s.keys%500)+' phím',egg(49))}
    </section>`;
}

function round(id,title){
  stop?.();
  const state=KZG.load(localStorage),place=KZG.PONDS.find(p=>p.id===state.pond);
  hub.innerHTML=`<div id="play"><div id="top"><button id="back">‹ Săn mồi</button><b>${title}</b><span id="score"></span></div>
    <div id="field" style="${bg(place)}"><div class="roundSky"><img src="${picture(lakeStyle,place.id)}" alt=""></div>
    <div id="stage"></div></div></div>`;
  const stage=$('stage'),score=$('score'),controller=new AbortController();
  $('back').onclick=()=>{tab='play';showHub();};
  let raf,ended=false;
  stop=()=>{ended=true;controller.abort();cancelAnimationFrame(raf);};
  const on=(el,key,fn)=>el.addEventListener(key,fn,{signal:controller.signal});
  function next(fn){
    if(!ended)raf=requestAnimationFrame(fn);
  }
  function after(ms,fn){
    const timer=setTimeout(()=>{if(!ended)fn();},ms);
    controller.signal.addEventListener('abort',()=>clearTimeout(timer),{once:true});
  }
  function finish(points,summary,pay){
    if(ended)return;
    stop();
    const {gift,coins,prize}=change(s=>{
      const prize=id==='egg'?KZG.hatch(s):null;
      if(id==='egg'&&!prize)return {};
      const coins=pay?pay(s):KZG.reward(s,id,points);
      return {coins,gift:KZG.gameBait(s,points),prize};
    });
    if(id==='egg'&&!prize)return GAMES.egg();
    score.textContent='Đã xong';
    stage.innerHTML=`<div class="mid result">
      ${prize?artIcon('prize/'+prize.id,111):gift?artIcon('bait/'+gift.bait.id,103):artIcon(petStyle+'/'+companion,103)}
      ${prize?'<b class="rewardName '+prize.rarity+'">'+prize.name+' · '+RN[prize.rarity]+'</b>':''}
      ${prize?'<span>Đồ sưu tầm, không phải mồi câu. Giữ làm kỷ niệm hoặc bán lấy xu.</span>':`<b>${gift?'+'+gift.uses+' lượt '+gift.bait.name:'Chưa kiếm được mồi'}</b>`}
      ${prize?`<button data-collection="${prize.id}">Xem đồ sưu tầm và bán ›</button>`:`<span>${summary}${coins?' · '+coin+' +'+coins+' xu':''}</span>`}
      ${gift?'<button id="equip">Gắn mồi và về hồ</button>':''}
      <button id="again">${id==='egg'?'Trứng tiếp theo':'Chơi lại'}</button></div>`;
    if(prize){stage.querySelector('.result').classList.add('unboxed');sparkle(stage);}
    if(gift)$('equip').onclick=()=>{
      change(s=>KZG.useBait(s,gift.bait.id));
      tab='fish';showHub();
      TAURI?.core.invoke('set_fishing',{on:true});
    };
    $('again').onclick=GAMES[id];
  }
  function timer(seconds,run,done){
    const start=performance.now();
    let last=start;
    function step(now){
      if(ended)return;
      const elapsed=(now-start)/1000;
      if(elapsed>=seconds){done();return;}
      run(elapsed,Math.min(.06,(now-last)/1000),Math.ceil(seconds-elapsed));
      last=now;
      if(!ended)raf=requestAnimationFrame(step);
    }
    step(start);
  }
  return {stage,score,on,finish,timer,state,place,signal:controller.signal,next,after};
}
function sparkle(host,x=50){
  for(let i=0;i<16;i++){
    const fleck=document.createElement('i');
    fleck.className='fleck';host.append(fleck);
    const a=(i+.21)*Math.PI/8,r=46+(i%4)*19;
    fleck.style.left=x+'%';
    fleck.animate([{transform:'translate(0,0) scale(.2)'},{opacity:1,offset:.33},
      {transform:'translate('+Math.cos(a)*r+'px,'+(Math.sin(a)*r+18)+'px) rotate(240deg)',opacity:0}],
      {duration:675+19*i,easing:'ease-out',fill:'forwards'}).onfinish=()=>fleck.remove();
  }
}
const GAMES={
  blind:KZBox.start,
  shoal(){
    const g=round('shoal','Soi đàn cá');
    const pool=poolAt(g.place.id);
    const target=pool[Math.floor(Math.random()*pool.length)],others=pool.filter(f=>f!==target);
    const title=target.name;
    g.stage.innerHTML=`<div class="seaFloor" aria-hidden="true"></div>
      <div class="briefing">${artIcon('catch/'+target.id,52)}<span>Câu đúng loài<b>${title}</b></span></div>
      <div class="crew">${artIcon(petStyle+'/'+companion,76)}<i></i></div>
      <div class="hookRules">Đúng <b>+10</b><br>Nhầm <b>−2</b></div>
      <canvas id="rig"></canvas>
      <button id="launch" aria-label="Thả móc câu"><span>Chạm hoặc nhấn Space để thả móc</span></button>
      <div id="hookNote" role="status"></div>`;
    const field=g.stage,button=$('launch'),label=button.firstChild,canvas=$('rig'),c=canvas.getContext('2d');
    const tank=Tank.open(field,g.signal);
    let w,h,y0,depth,limit,started=0,previous=0,points=0,held=null,distance=0,angle=0,mode='swing';
    function fit(){
      w=field.clientWidth;h=field.clientHeight;y0=Math.min(95,h*.18);
      const ratio=Math.min(devicePixelRatio*1.45,2);
      canvas.width=w*ratio;canvas.height=h*ratio;c.setTransform(ratio,0,0,ratio,0,0);
      depth=h-y0-43;
    }
    fit();g.on(window,'resize',fit);
    let nextKind=0;
    const fish=Array.from({length:7},(_,i)=>{
      const wanted=[1,3,6].includes(i);
      const f=wanted?target:others[nextKind++%others.length];
      return {id:f.id,wanted,model:tank.add(f.id),d:i%2?1:-1,u:[.18,.66,.87,.39,.73,.13,.48][i],
        lane:[.17,.23,.42,.5,.69,.79,.91][i],speed:.093+Math.random()*.063,
        size:wanted?64:51+i%3*6};
    });
    function launch(){
      if(mode!=='swing')return;
      if(!started)started=performance.now();
      mode='out';label.textContent='Đang thả móc…';
      limit=Math.min((w*.5-16)/Math.max(.001,Math.abs(Math.sin(angle))),depth/Math.cos(angle));
    }
    g.on(button,'click',launch);
    g.on(window,'keydown',e=>{
      if(e.code==='Space'&&!e.repeat&&!e.altKey&&!e.ctrlKey&&!e.metaKey){
        e.preventDefault();launch();
      }
    });
    function notice(text,won,x,y){
      const n=$('hookNote');n.textContent=text;n.classList.toggle('lost',!won);
      n.style.left=Math.min(w-74,Math.max(74,x))+'px';n.style.top=Math.max(y0+16,y-26)+'px';
      n.animate([{opacity:1,transform:'translate(-50%,0)'},{opacity:1,offset:.7},{opacity:0,transform:'translate(-50%,-37px)'}],{duration:860});
    }
    function rig(x,y,t){
      c.clearRect(0,0,w,h);
      c.lineCap='round';c.lineJoin='round';
      c.beginPath();c.moveTo(w/2,y0-10);c.lineTo(x,y);
      c.lineWidth=4.2;c.strokeStyle='#123542';c.stroke();
      c.lineWidth=1.9;c.strokeStyle='#fff8dd';c.stroke();
      c.save();c.translate(x,y);c.rotate(-angle);
      if(mode==='swing'){
        c.setLineDash([2,7]);c.beginPath();c.moveTo(0,17);c.lineTo(0,Math.min(depth*.32,118));
        c.lineWidth=2.7;c.strokeStyle='#ffffffab';c.stroke();c.setLineDash([]);
      }
      c.beginPath();c.moveTo(0,-8);c.lineTo(0,7);c.bezierCurveTo(0,21,19,19,16,2);
      c.lineTo(12,7);c.lineWidth=7;c.strokeStyle='#21343b';c.stroke();
      c.lineWidth=3.6;c.strokeStyle='#ffe399';c.stroke();
      c.beginPath();c.arc(0,-8,5,0,Math.PI*2);c.fillStyle='#ff6850';c.fill();
      c.strokeStyle='#253539';c.lineWidth=2;c.stroke();c.restore();
      for(let i=0;i<15;i++){
        const k=(i*71.1+t*(12+i%3*5))%depth;
        c.beginPath();c.arc((i*.381966%1)*w+6*Math.sin(t+i),h-40-k,1.35+i%4,0,Math.PI*2);
        c.strokeStyle='rgba(215,255,247,.4)';c.lineWidth=1.1;c.stroke();
      }
    }
    function frame(now){
      const t=now/1000,dt=Math.min(.05,(now-previous)/1000||0);
      previous=now;
      const left=started?Math.max(0,30-(now-started)/1000):30;
      g.score.textContent=Math.ceil(left)+'s · '+points+' đ';
      if(mode==='swing'){
        if(!left)return g.finish(points,points+' điểm');
        angle=1.06*Math.sin(t*1.584);distance=24;
      }else if(mode==='out'){
        distance=Math.min(limit,distance+dt*depth*1.46);
      }else{
        distance=Math.max(24,distance-dt*depth*(held?.896:1.61));
        if(distance===24){
          if(held){
            const delta=held.wanted?10:-2;
            points=Math.max(0,points+delta);
            notice(held.wanted?'+10 điểm':'Nhầm loài −2',held.wanted,w*.5,y0+56);
            held.u=held.d>0?-.08:1.08;held=null;
          }
          mode='swing';label.textContent='Thả móc  ·  Space';
          if(!left)return g.finish(points,points+' điểm');
        }
      }
      const x=w*.5+distance*Math.sin(angle),y=y0+distance*Math.cos(angle);
      for(const [i,f] of fish.entries()){
        const size=f.size*Math.min(1.22,w/430,depth/323);
        if(f!==held){
          f.u+=dt*f.d*f.speed;
          if(f.u>1.1)f.u=-.094;else if(f.u<-.1)f.u=1.094;
          const fx=f.u*w,fy=y0+f.lane*depth+Math.sin(i+t*2.86)*Math.min(depth*.017,7);
          if(mode==='out'&&Math.hypot((x-fx)/(.43*size+6),(y+6-fy)/(.27*size+6))<=1){
            held=f;mode='back';label.textContent='Đang kéo lên…';
          }else f.model.draw(fx,fy,f.d,size,t+i,.069*Math.sin(t*3+i));
        }
        if(f===held)f.model.draw(x+4,y+10,f.d,size,t*2,.4*Math.sin(t*11));
      }
      if(mode==='out'&&distance>=limit){mode='back';label.textContent='Trượt rồi…';}
      rig(x,y,t);tank.render();
      g.next(frame);
    }
    g.next(frame);
  },
  catch(){
    const g=round('catch','Hứng mồi'),drops=[];
    g.stage.innerHTML=`<div class="task">Rê chuột để hứng ${artIcon('bait/tom',43)} +5 &nbsp; ${artIcon('catch/lon',39)} −3</div>
      <div id="basket">${artIcon('gear/gio',76)}</div>`;
    const basket=$('basket');
    let x=.5,points=0,next=0;
    function move(pos){x=Math.max(.08,Math.min(.92,pos));basket.style.left=100*x+'%';}
    move(x);
    g.on(g.stage,'pointermove',e=>{
      const r=g.stage.getBoundingClientRect();move((e.clientX-r.left)/r.width);
    });
    g.on(window,'keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key))move(x+(e.key==='ArrowLeft'?-.074:.074));});
    g.timer(24,(t,dt,left)=>{
      if(t>=next){
        const el=document.createElement('span'),bad=Math.random()<.26,dx=.075+.85*Math.random();
        el.className='drop';el.innerHTML=artIcon(bad?'catch/lon':'bait/tom',49);
        el.style.left=dx*100+'%';g.stage.append(el);
        drops.push({el,x:dx,y:.13,bad,speed:.29+Math.random()*.18+t*.005});
        next=t+.79-.015*t;
      }
      const r=g.stage.clientHeight;
      for(let i=drops.length-1;i>=0;i--){
        const item=drops[i];item.y+=dt*item.speed;item.el.style.top=item.y*100+'%';
        const hit=item.y*r>=r-74&&item.y*r<r-20&&Math.abs(item.x-x)*g.stage.clientWidth<43;
        if(hit){
          points=Math.max(0,points+(item.bad?-3:5));
          basket.animate([{translate:'0 -10px'},{}],{duration:190});
        }
        if(hit||item.y>1.04){item.el.remove();drops.splice(i,1);}
      }
      g.score.textContent=left+'s · '+points+' đ';
    },()=>g.finish(points,points+' điểm'));
  },
  race(){
    const g=round('race','Gõ kéo lưới');
    const target='giu chac can cau va doi phao chim roi keo luoi dua dan ca ve ben truoc khi troi toi';
    const pool=poolAt(g.place.id);
    let typed='',started=0;
    g.stage.innerHTML=`<div class="lineRun">${artIcon(petStyle+'/'+companion,72)}<span id="tow">${artIcon('catch/'+pool[0].id,65)}</span></div>
      <div id="race"></div><div class="tipline">Gõ không dấu. Đồng hồ chạy từ phím đầu tiên.</div>`;
    function draw(){
      $('race').innerHTML=[...target].map((c,i)=>`<span class="${i<typed.length?typed[i]===c?'ok':'bad':i===typed.length?'cur':''}">${esc(c)}</span>`).join('');
      $('tow').style.right=(2+65*typed.length/target.length)+'%';
    }
    const end=()=>{
      const r=KZG.raceScore(target,typed,Math.max(1,(performance.now()-started)/1000));
      const points=Math.floor(typed.length*r.acc/100);
      g.finish(points,r.wpm+' từ/phút · '+r.acc+'%',s=>{
        s.coins+=r.coins;s.best.race=Math.max(s.best.race,r.wpm);return r.coins;
      });
    };
    g.on(window,'keydown',e=>{
      if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
      if(e.key==='Backspace')typed=typed.slice(0,-1);
      else if(e.key.length===1){
        if(!started){
          started=performance.now();
          g.timer(SECS,(_,dt,left)=>{g.score.textContent=left+'s';},end);
        }
        typed+=e.key.toLowerCase();
      }else return;
      e.preventDefault();draw();if(typed.length===target.length)end();
    });
    g.score.textContent=SECS+'s';draw();
  },
  egg(){
    const g=round('egg','Trứng bờ sông');
    const n=g.state.eggs;
    g.score.textContent=n+' quả';
    g.stage.innerHTML=`<div class="nest">
      <div class="sunburst"></div>
      <button class="shell" id="egg" aria-label="Đập trứng" ${n?'':'disabled'}>
        <span class="shellTop"></span><span class="shellBase"></span>
        <svg class="fracture" viewBox="0 0 150 150" aria-hidden="true">
          <path pathLength="1" d="M70 11L80 37 65 49 83 66 75 79 50 68 32 81 16 70M75 79L99 61 113 77 140 65" />
        </svg>
        <svg class="mallet" viewBox="0 0 120 136" aria-hidden="true">
          <rect x="51" y="40" width="18" height="90" rx="8" fill="#ae6035"/>
          <path d="M57 59V116" stroke="#ffc66c" stroke-width="5"/>
          <rect x="11" y="12" width="98" height="49" rx="12" fill="#f69033"/>
          <rect x="7" y="9" width="22" height="54" rx="8" fill="#fff1bd"/>
          <rect x="91" y="9" width="22" height="54" rx="8" fill="#fff1bd"/>
          <path d="M60 17L66 30 81 33 70 43 71 55 60 49 47 54 49 41 39 32 53 29Z" fill="#ffdd64"/>
        </svg>
      </button>
      <div class="nestLabel"><b>${n?'Chạm để đập trứng':'Chưa có trứng'}</b>
      <span>${n?'Bên trong có món gì nhỉ?':'Gõ thêm '+(500-g.state.keys%500)+' phím để nhận trứng.'}</span></div>
    </div>`;
    const egg=$('egg');
    g.on(egg,'click',()=>{
      if(egg.disabled)return;
      egg.disabled=true;
      const nest=egg.parentElement;
      nest.classList.add('cracking');
      const text=nest.querySelector('b');
      text.textContent='Cốc… cốc…';
      g.after(880,()=>{text.textContent='Nứt rồi!';});
      g.after(1440,()=>{
        nest.classList.add('opening');
        text.textContent='Mở ra nào!';
        sparkle(nest);
      });
      // Commit the egg only once the shell opens. An egg holds a keepsake, never bait: 0 points.
      g.after(2150,()=>g.finish(0,'Đã cất vào bộ sưu tập',()=>0));
    });
  },
  rps(){
    const g=round('rps','Cá, cua, tép');
    const options={rock:['ro','Cá'],paper:['cua','Cua'],scissors:['tep','Tép']};
    const moves=Object.keys(options);
    let played=0,wins=0,busy=false;
    g.score.textContent='Ván 1/3';
    g.stage.innerHTML=`<div class="duelBoard">
      <div class="rivals"><span>Bạn</span><b id="tally">0 – 0</b><span>${artIcon(petStyle+'/'+companion,43)} Pet</span></div>
      <div id="arena"><i></i><i></i></div>
      <div class="duelHint"><b id="verdict" role="status">Chọn một con đi!</b><small>Cá ăn tép · Tép né cua · Cua kẹp cá</small></div>
      <div class="duelrow">${Object.entries(options).map(([k,[id,name]])=>`<button data-move="${k}">${artIcon('catch/'+id,62)}${name}</button>`).join('')}</div>
    </div>`;
    const stage=$('arena'),tank=Tank.open(stage,g.signal),verdict=$('verdict');
    const models=[0,1].map(()=>moves.map(k=>tank.add(options[k][0])));
    const buttons=[...g.stage.querySelectorAll('[data-move]')];
    let drawAt=0,outcome,pet,move,losses=0;
    function loop(now){
      const w=stage.clientWidth,h=stage.clientHeight,t=now/1000;
      const phase=(now-drawAt)/1000;
      const roll=busy&&phase<1.08;
      const hit=busy?Math.max(0,1-Math.abs(phase-1.28)*6):0;
      for(let i=0;i<2;i++){
        const d=i?-1:1;
        const choice=roll?moves[(Math.floor(phase*10)+i)%3]:(i?pet:move)||moves[(Math.floor(t*.98)+i)%3];
        const side=i?-outcome:outcome;
        const won=busy&&phase>=1.28&&side===1,lost=busy&&phase>=1.28&&side===-1;
        const jump=won?Math.abs(Math.sin((phase-1.28)*8))*h*.148:0;
        const x=w*(i?.747:.253)+d*(hit*.12*w-(lost?9:0));
        const y=.51*h+Math.sin(t*5+i)*5-jump+(lost?h*.097:0);
        const size=Math.min(w*.328,h*.71)*(won?1.07:lost?.82:1);
        models[i].forEach((model,k)=>model.draw(moves[k]===choice?x:-w,y,d,size,t,
          lost?d*.61:Math.sin(t*5+i)*.1-d*hit*.211));
      }
      tank.render();g.next(loop);
    }
    g.next(loop);
    g.on(g.stage,'click',e=>{
      const pick=e.target.closest('[data-move]')?.dataset.move;
      if(!pick||busy)return;
      busy=true;move=pick;drawAt=performance.now();
      pet=moves[Math.floor(Math.random()*3)];
      outcome=KZG.rps(move,pet);
      for(const b of buttons){b.disabled=true;b.classList.toggle('chosen',b.dataset.move===move);}
      stage.dataset.win='';
      verdict.textContent='Một…';
      g.after(365,()=>verdict.textContent='Hai…');
      g.after(731,()=>verdict.textContent='Ba!');
      g.after(1300,()=>{
        wins+=Number(outcome===1);losses+=Number(outcome===-1);played++;
        $('tally').textContent=wins+' – '+losses;
        const line=options[move][1]+' gặp '+options[pet][1].toLowerCase()+' · '+(outcome===1?'Bạn thắng!':outcome===0?'Hòa':'Pet thắng!');
        verdict.textContent=line;
        stage.dataset.win=outcome===1?'me':outcome===0?'tie':'pet';
        if(outcome!==0)sparkle(stage,outcome===1?25:75);
        g.after(1160,()=>{
          if(played===3){
            g.finish(wins*10,'Thắng '+wins+'/3 ván',s=>{s.coins+=wins*5;return wins*5;});return;
          }
          g.score.textContent='Ván '+(played+1)+'/3';
          for(const b of buttons){b.disabled=false;b.classList.remove('chosen');}
          busy=false;
        });
      });
    });
  }
};
$('help').innerHTML=KZGlyph.icon('help',26);
showHub();
try { if(!openingRewards&&!localStorage.getItem('kz.guide'))guide(); } catch {}
