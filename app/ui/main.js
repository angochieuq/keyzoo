/* Desktop pet: draws the chosen zodiac animal, animates it on every global key press
   (sent by the Rust side as a DOM-style key code), follows the mouse with its eyes,
   clicks along with the typing, and talks back. */
const {invoke}=window.__TAURI__.core,{listen}=window.__TAURI__.event;
const win=window.__TAURI__.window.getCurrentWindow();
const $pet=document.getElementById('pet'),$bubble=document.getElementById('bubble');
const pick=l=>l[Math.floor(Math.random()*l.length)];
/* trending lines: drawn without repeats until every one has been said; the lines already used are remembered
   between runs (localStorage), so a new day does not start with yesterday's jokes */
function pickTrend(){
  let used=[];try{used=JSON.parse(localStorage.getItem('kzTrendUsed')||'[]');}catch(e){}
  let left=TREND.map((_,i)=>i).filter(i=>!used.includes(i));
  if(!left.length){used=[];left=TREND.map((_,i)=>i);}
  const i=left[Math.floor(Math.random()*left.length)];used.push(i);
  try{localStorage.setItem('kzTrendUsed',JSON.stringify(used));}catch(e){}
  return TREND[i];
}

let cur=A[3],E={},P={},els=null,ex='idle',exUntil=0,lastKey=Date.now(),lastPet=0,bs=[],wagT=0;

function mount(){
  document.documentElement.style.setProperty('--vh',VH);
  $pet.innerHTML=art({...cur,...(me.furs[cur.id]&&{fur:me.furs[cur.id]}),...(me.kb&&{accent:me.kb}),...(me.collar?{collar:me.collar}:KZX.gender(me.gender)&&{collar:KZX.gender(me.gender).collar}),...(me.pets[cur.id]&&{tag:me.pets[cur.id]})},'idle',{anim:true});
  const svg=$pet.querySelector('svg');
  KZX.dress(svg,cur,me);
  const rf=KZX.roleFace(cur,me.role,true);if(rf)svg.querySelector('.face').innerHTML=rf;
  fitTags(svg);
  E=rig(cur);P={};
  for(const n in E)P[n]={x:E[n].home[0],y:E[n].home[1],tx:E[n].home[0],ty:E[n].home[1],lift:0,t:0};
  els={svg,head:svg.querySelector('.headG'),fx:svg.querySelector('.fx'),face:svg.querySelector('.face')};
  for(const n in E)if(n!=='H')els[n]=svg.querySelector(`.eff[data-e="${n}"]`);
  ex='idle';measureHead();
  if(alertKey){els.svg.classList.add('st-'+alertKey);setFace(STATE_FACE[alertKey]);}
  moveMouse();
}
/* while the mouse slides, the paw (or tail) that clicks it rests on it and moves with it; it goes home after its usual hold */
/* using the mouse counts as being there: a sleeping pet wakes up instead of working the mouse with its eyes shut */
function awake(){if(ex==='sleepy')flash('surprised',900);lastKey=Date.now();}
function holdMouse(){
  if(!$setup.hidden||!$remind.hidden)return;
  awake();
  for(const [n] of pickOf(cur)(MOUSE)){const e=E[n],p=P[n];if(!e||!p||e.kind==='head')continue;p.tx=MOUSE.cx;p.ty=MOUSE.cy-4;p.t=performance.now();} // a little up: the mouse shows below the paw
}
/* the desk mouse follows the real cursor: where the cursor is on the screen = where the mouse sits on its pad
   (6 px across: little room beside the board; 20 px front to back); turned toward the animal, the directions are mirrored */
let cursorAt=null;
function moveMouse(rel=cursorAt){
  const moved=rel!==cursorAt;cursorAt=rel;if(!rel||!els)return;
  const c=(v,a,n)=>Math.min(1,Math.max(0,(v-a)/n)),fx=c(screenX+rel[0],screen.availLeft||0,screen.width),fy=c(screenY+rel[1],screen.availTop||0,screen.height);
  const k=FLIP?-1:1,dx=k*(-1+(fx-.5)*6),dy=k*(fy-.5)*20; // little room sideways between the board and the window edge
  const was=[MOUSE.cx,MOUSE.cy];MOUSE.cx=MOUSE.bx+dx;MOUSE.cy=MOUSE.by+dy;
  if(moved&&Math.hypot(MOUSE.cx-was[0],MOUSE.cy-was[1])>.15)holdMouse();
  const g=els.svg.querySelector('.mouse'),cb=els.svg.querySelector('.mcable');
  if(g)g.style.transform=`translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px)`;
  if(cb)cb.setAttribute('d',cableD());
}
/* one-off body animation on the svg (class removed when done) */
function playAnim(cls,ms){els.svg.classList.remove(cls);void els.svg.getBoundingClientRect();els.svg.classList.add(cls);setTimeout(()=>els.svg&&els.svg.classList.remove(cls),ms);}
addEventListener('resize',()=>{if(els){const t=els.head.getAttribute('transform');els.head.removeAttribute('transform');measureHead();if(t)els.head.setAttribute('transform',t);placeBubble();}});
function setFace(e){
  if(e===ex||!els)return;
  if(e==='sleepy')say('sleep',pick(LINES.sleep));
  ex=e;els.face.innerHTML=e==='idle'&&KZX.roleFace(cur,me.role,true)||face(cur,e,true); // at rest the pet wears its role's face
}
function flash(e,ms){if(alertKey)return;setFace(e);exUntil=Date.now()+ms;} // a reminder on screen keeps its own face

/* ---- sound: KuroCat's keyboard clicks (MIT) ---- */
let soundOn=true,actx=null;const buf={};
async function loadSounds(){
  try{
    actx=new AudioContext();
    await Promise.all(['k0','k1','k2','k3','k4','k5','k6','k7','space0','space1','enter','backspace','purr','mouse_down0','whip'].map(async n=>{
      const r=await fetch(`sounds/${n}.mp3`);buf[n]=await actx.decodeAudioData(await r.arrayBuffer());}));
  }catch(e){console.warn('sound off:',e);}
}
function play(name,vol=.55,rate=1){
  if(!soundOn||!actx||!buf[name])return;
  if(actx.state==='suspended')actx.resume();
  const s=actx.createBufferSource(),g=actx.createGain();
  s.buffer=buf[name];s.playbackRate.value=rate;g.gain.value=vol;s.connect(g).connect(actx.destination);s.start();
}
/* ---- generated sounds (Web Audio, no recordings) ----
   used for the per-key sound packs (menu "Tiếng gõ phím") and the reminder chime.
   p = pitch factor, so repeated key sounds vary a little */
let soundKind='kb',noise=null;
function synth(name,vol=1,p=1){
  if(!actx)return;
  if(actx.state==='suspended')actx.resume().catch(()=>{});
  if(!noise){noise=actx.createBuffer(1,actx.sampleRate,actx.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}
  const t=actx.currentTime,out=actx.createGain();out.gain.value=vol;out.connect(actx.destination);
  const env=(node,at,peak,attack,decay)=>{const g=actx.createGain();g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(peak,at+attack);g.gain.exponentialRampToValueAtTime(.0001,at+attack+decay);node.connect(g).connect(out);return g;};
  const hiss=(at,dur,f0,f1,q,peak,attack)=>{const n=actx.createBufferSource(),f=actx.createBiquadFilter();n.buffer=noise;f.type='bandpass';f.Q.value=q;
    f.frequency.setValueAtTime(f0,at);f.frequency.exponentialRampToValueAtTime(f1,at+dur);n.connect(f);env(f,at,peak,attack,dur-attack);n.start(at);n.stop(at+dur+.05);};
  /* buzzy voice through two vowel formants; f0 = [start, end] pitch */
  const voice=(at,dur,f0,fa,fb)=>{const o=actx.createOscillator(),f1=actx.createBiquadFilter(),f2=actx.createBiquadFilter(),mix=actx.createGain();
    o.type='sawtooth';o.frequency.setValueAtTime(f0[0],at);o.frequency.exponentialRampToValueAtTime(f0[1],at+dur*.8);
    f1.type='bandpass';f1.frequency.value=fa;f1.Q.value=7;f2.type='bandpass';f2.frequency.value=fb;f2.Q.value=9;
    o.connect(f1).connect(mix);o.connect(f2).connect(mix);env(mix,at,.9,.025,dur-.025);o.start(at);o.stop(at+dur+.05);return {o,f1};};
  if(name==='whip'){ // swoosh through the air, then the crack
    hiss(t,.16,500,3500,1.2,.18,.12);hiss(t+.15,.06,2500,6000,.7,.9,.004);hiss(t+.15,.12,900,300,1.5,.35,.003);
  }else if(name==='crack'){ // the crack alone, short enough for every key
    hiss(t,.05,2500*p,6000*p,.7,.8,.003);hiss(t,.09,900*p,300*p,1.5,.3,.003);
  }else if(name==='oo'){ // two rising "ớ"
    for(const at of [t,t+.24])voice(at,.19,[210*p,330*p],560,1150);
  }else if(name==='o1'){ // one short "ớ"
    voice(t,.14,[220*p,340*p],560,1150);
  }else if(name==='boing'){ // spring: pitch jumps up and wobbles down
    const o=actx.createOscillator(),lfo=actx.createOscillator(),depth=actx.createGain(),d=.45;
    o.type='sine';o.frequency.setValueAtTime(180*p,t);o.frequency.exponentialRampToValueAtTime(520*p,t+.05);o.frequency.exponentialRampToValueAtTime(260*p,t+d);
    lfo.frequency.value=16;depth.gain.setValueAtTime(70*p,t);depth.gain.exponentialRampToValueAtTime(1,t+d);lfo.connect(depth).connect(o.frequency);
    env(o,t,.35,.01,d);o.start(t);lfo.start(t);o.stop(t+d+.1);lfo.stop(t+d+.1);
  }else if(name==='chime'){ // two soft bell notes
    for(const [at,f] of [[t,1318.5],[t+.18,1046.5]]){const o=actx.createOscillator(),o2=actx.createOscillator();o.type='sine';o2.type='sine';
      o.frequency.value=f;o2.frequency.value=f*2.76;const g2=actx.createGain();g2.gain.value=.25;o2.connect(g2);env(o,at,.5,.005,.9);env(g2,at,.5,.005,.5);
      o.start(at);o2.start(at);o.stop(at+1);o2.stop(at+.6);}
  }else if(name==='pop'){ // bubble pop
    const o=actx.createOscillator();o.type='sine';o.frequency.setValueAtTime(900*p,t);o.frequency.exponentialRampToValueAtTime(180*p,t+.07);
    env(o,t,.5,.002,.08);o.start(t);o.stop(t+.12);hiss(t,.02,3000,5000,1,.12,.001);
  }else if(name==='meo'){ // "meo": pitch up then down while the vowel opens (i → a → o)
    const {o,f1}=voice(t,.28,[520*p,760*p],900,2700);
    o.frequency.exponentialRampToValueAtTime(430*p,t+.28);f1.frequency.setValueAtTime(900,t);f1.frequency.exponentialRampToValueAtTime(1900,t+.08);f1.frequency.exponentialRampToValueAtTime(800,t+.28);
  }
}
/* the user's chosen sound for one key press; Space/Enter/Backspace sound bigger, letters vary in pitch */
const PACKS={
  oo:(big,enter)=>enter?synth('oo',1.1):synth('o1',1.2,big?.8:.9+Math.random()*.3),
  whip:(big,enter)=>enter?synth('whip',.7):synth('crack',.5,big?.75:.9+Math.random()*.25),
  boing:(big)=>synth('boing',.9,big?.7:.9+Math.random()*.35),
  pop:(big)=>synth('pop',.55,big?.6:.85+Math.random()*.4),
  meo:(big,enter)=>{synth('meo',.85,big?.85:.95+Math.random()*.25);if(enter)setTimeout(()=>synth('meo',.85,1.15),180);},
};
function clickFor(code){
  if(soundKind==='off')return;
  if(soundKind!=='kb'&&PACKS[soundKind]){const enter=code==='Enter'||code==='NumpadEnter';PACKS[soundKind](enter||code==='Space'||code==='Backspace'||code==='Mouse',enter);return;}
  if(code==='Mouse')play('mouse_down0',.6);
  else if(code==='Space')play(pick(['space0','space1']));
  else if(code==='Enter'||code==='NumpadEnter')play('enter',.6);
  else if(code==='Backspace')play('backspace');
  else play('k'+Math.floor(Math.random()*8),.5,.94+Math.random()*.12);
}

/* ---- speech bubble ---- */
const GAP=20000,cd={};let lastSay=0;
/* cat = category (own cooldown below); force = reply to a direct action (pet, drag, wake) */
const CD={whip:0,remind:0,much:180000,long:1500000,bs:45000,enter:120000,rand:420000,sleep:0,wake:0,pet:1200,drag:4000,greet:0,time:0,
  copy:90000,paste:90000,undo:60000,save:120000,alttab:120000,shot:60000,caps:120000,idle:0,morning:0,fast:240000,update:0};
/* ---- who the pet is talking to (menu "Đặt Tên - Màu Sắc…"): name, how to call them, colours ---- */
let me={name:'',call:'bạn',self:'',kb:'',collar:'',pets:{},furs:{}};
const pn=()=>me.pets[cur.id]||cur.name; // the pet's own name, else the animal's
const cap=s=>s[0].toUpperCase()+s.slice(1);
const personal=()=>!!me.name||me.call!=='bạn'||!!me.self;
/* the pet's word for itself: chosen, else "tui" with bạn/em and "em" with everything else (anh, chị, sếp, 3by, ox…) */
const self=()=>me.self||(me.call==='bạn'||me.call==='em'?'tui':'em');
const who=()=>me.call+(me.name?' '+me.name:'');
const extraLines=()=>[...(KZX.role(me.role)?.lines||[]),...(KZX.persona(me.persona)?.lines||[])]; // lines of the chosen role and personality
const fill=l=>l.replaceAll('{ai}',who()).replaceAll('{Ai}',cap(who())).replaceAll('{tui}',self()).replaceAll('{Tui}',cap(self()));
/* pick a line of a category, mixing in the personal ones once the user set a name or a way to be called */
const pk=c=>pick(personal()&&MINE[c]?[...LINES[c],...MINE[c].map(fill)]:LINES[c]);
/* rewrite the stock lines: "bạn" → how the user wants to be called (+ name the first time), "tui" → "em" for anh/chị */
function voice(t){
  if(!personal()||(me.name&&t.includes(me.name)))return t;
  let first=true;
  t=t.replace(/(?<!\p{L})([Tt])ui(?!\p{L})/gu,(m,T)=>T==='T'?cap(self()):self())
     .replace(/(?<!\p{L})([Bb])ạn(?!\p{L})(?! thân)/gu,(m,B)=>{const w=first&&me.name?who():me.call;first=false;return B==='B'?cap(w):w;});
  return first&&me.name&&Math.random()<.35?`${cap(who())} ơi! ${t}`:t;
}
function say(cat,text,{force=false,ms=3800,raw=false}={}){
  const now=Date.now();
  if(now-(cd[cat]||0)<(CD[cat]??GAP))return false;
  if(!force&&now-lastSay<GAP)return false;
  cd[cat]=lastSay=now;
  $bubble.textContent=raw?text:voice(text);placeBubble();$bubble.classList.add('show');
  clearTimeout(say.t);say.t=setTimeout(()=>$bubble.classList.remove('show'),ms);
  return true;
}

/* sit the bubble right on top of the head, tail pointing at it, clamped inside the window */
/* topmost point of the resting head (ears, horns, comb included), measured once per animal */
let headTopPx=0;
function measureHead(){headTopPx=els.head.getBoundingClientRect().top;}
function placeBubble(){
  const ax=130*innerWidth/300;
  $bubble.style.bottom=Math.max(0,innerHeight-headTopPx+12)+'px'; // 12 = tail + a small gap above the ears
  const w=$bubble.offsetWidth,left=Math.max(4,Math.min(innerWidth-4-w,ax-w/2));
  $bubble.style.left=left+'px';
  $bubble.style.setProperty('--tx',Math.max(14,Math.min(w-14,ax-left))+'px');
}

/* ---- key label popups (like KuroCat): the pressed key's label pops out of the keyboard and floats up ---- */
let popupsOn=true;
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function keyPopup(k,code,btn){
  if(!popupsOn)return;
  const EXTRA={NumpadAdd:'+',NumpadSubtract:'-',NumpadMultiply:'*',NumpadDivide:'/',NumpadDecimal:'.',PrintScreen:'PrtSc',Insert:'Ins',Home:'Home'};
  let t=KMAP[code]?k.label:EXTRA[code]||code.replace(/^(Key|Digit|Numpad)/,'');
  if(code==='Space')t='Space';
  if(code==='Mouse')t=btn==='R'?'R-Click':'Click';
  if(!t||/^Unknown/.test(code))return;
  t=t.slice(0,7); // the label stays inside the window (x clamped below)
  const w=Math.max(13,t.length*5.6+8),x=Math.min(290-w/2,Math.max(10+w/2,k.cx)),y=(k.y??k.cy-12)-3,dx=(Math.random()*14-7).toFixed(1);
  spawn(`<g class="pop" style="--dx:${dx}px"><rect x="${x-w/2}" y="${y-13}" width="${w}" height="13" rx="4.5" fill="#fff" stroke="${cur.line}" stroke-width="1.3"/>`+
    `<text x="${x}" y="${y-3.6}" text-anchor="middle" font-family="Segoe UI,sans-serif" font-weight="800" font-size="8.5" fill="${shade(cur.accent,-.35)}">${esc(t)}</text></g>`,850);
}

/* ---- typing (same motion as the approved draft) ---- */
function spawn(markup,ms=800){const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.innerHTML=markup;els.fx.appendChild(g);setTimeout(()=>g.remove(),ms);}
const fxs=(x,y,dx,dy,t,s)=>`style="--dx:${dx}px;--dy:${dy}px;--t:${t}s;--s:${s}"`;
function effect(name,k){
  const svg=els.svg,a=cur;
  if(name==='shake'){svg.classList.remove('shake');void svg.getBoundingClientRect();svg.classList.add('shake');}
  if(name==='wag'){svg.classList.add('wagging');clearTimeout(wagT);wagT=setTimeout(()=>svg.classList.remove('wagging'),700);}
  if(name==='flap'){svg.classList.add('flapping');clearTimeout(svg._fl);svg._fl=setTimeout(()=>svg.classList.remove('flapping'),450);}
  if(name==='peck')spawn(`<path d="M${k.cx-9} ${k.cy-2} l-5 -3 M${k.cx+9} ${k.cy-2} l5 -3 M${k.cx} ${k.y-1} l0 -4" ${st('#f2b632',2)} ${fxs(0,0,0,-4,.35,1.4)}/>`);
  if(name==='star')spawn(`<path d="M0 -7 L2 -2 L7 -2 L3 1.5 L4.5 7 L0 3.8 L-4.5 7 L-3 1.5 L-7 -2 L-2 -2Z" transform="translate(${k.cx} ${k.cy-6})" fill="#f2c14e" stroke="#c48a10" stroke-width="1" ${fxs(0,0,0,-14,.6,1.8)}/>`);
  if(name==='puff')a.nostrils.forEach(([x,y],i)=>spawn([0,1,2].map(j=>`<circle cx="${x+10}" cy="${y+4}" r="${3+j}" fill="#e9eef3" stroke="#b7c0cc" stroke-width="1" ${fxs(0,0,(i?1:-1)*(16+j*8),10+j*4,.7+j*.1,2)}/>`).join('')));
  if(name==='flame')spawn([0,1,2,3].map(j=>`<path d="M0 -6 C4 -2 4 3 0 6 C-4 3 -4 -2 0 -6Z" transform="translate(${130+(j-1.5)*6} 150)" fill="${['#ffd25a','#ff9a3c','#ff5a3c','#ffd25a'][j]}" ${fxs(0,0,(j-1.5)*6,26+j*5,.55+j*.06,1.6)}/>`).join(''),900);
}
function press(code,btn){
  if(!els)return;
  const k=KMAP[code]||LETTERS[Math.floor(Math.random()*LETTERS.length)],now=performance.now();
  for(const [n,dx] of pickOf(cur)(k)){const p=P[n];if(!p)continue;p.tx=k.cx+dx;p.ty=k.cy-1;p.lift=1;p.t=now;}
  const el=els.svg.querySelector(`.key[data-code="${k.code}"]`);
  setTimeout(()=>{ // the key bounces and clicks when the paw / beak / tail lands on it
    clickFor(code);keyPopup(k,code,btn);
    if(el){el.classList.remove('hit');void el.getBoundingClientRect();el.classList.add('hit');}
  },cur.hoof?70:cur.peck?60:30);
  if(code==='Mouse'){awake();return;} // a click only moves the paw; moods and effects are for typing
  (cur.fx?cur.fx(k):[]).forEach(f=>effect(f,k));
  mood(code);
}

/* ---- eyes (and head) follow the mouse ---- */
let mouse=null;const look={x:0,y:0};
function toView([rx,ry]){const k=300/innerWidth,top=innerHeight-innerWidth*VH/300;return [rx*k,(ry-top)*k];}
function follow(){
  let tx=0,ty=0;
  if(mouse){
    const [vx,vy]=toView(mouse),dx=vx-130,dy=vy-(cur.eyeY||104),d=Math.hypot(dx,dy)||1,m=Math.min(1,d/120)*4.6;
    tx=dx/d*m;ty=dy/d*m*.8;
  }
  look.x+=(tx-look.x)*.2;look.y+=(ty-look.y)*.2;
  const t=`translate(${look.x.toFixed(2)} ${look.y.toFixed(2)})`;
  els.face.querySelectorAll('.eyes,.blinkEyes').forEach(g=>g.setAttribute('transform',t));
  if(!E.H&&!cur.blob)els.head.setAttribute('transform', // a one-piece animal's head outline is part of its body: only the eyes follow
    `translate(${(look.x*.7).toFixed(2)} ${(look.y*.5).toFixed(2)}) rotate(${(look.x*1.1).toFixed(2)} 120 150)`);
}
/* clicks pass through the transparent parts of the window; only the drawing itself catches them */
let ignoring=false;
function hitTest([rx,ry]){
  const el=document.elementFromPoint(rx,ry);
  const over=!!(el&&el.closest&&(el.closest('.card')||el.closest('#pet svg')&&el.tagName.toLowerCase()!=='svg'));
  if(over===ignoring){ignoring=!over;win.setIgnoreCursorEvents(ignoring).catch(()=>{});}
}

function loop(now){
  if(els){
    for(const n in E){
      const e=E[n],p=P[n];
      if(now-p.t>e.hold){p.tx=e.home[0];p.ty=e.home[1];}
      p.x+=(p.tx-p.x)*e.speed;p.y+=(p.ty-p.y)*e.speed;p.lift*=.8;
      const y=p.y-p.lift*e.lift;
      if(e.kind==='head'){els.head.setAttribute('transform',headXf(e,[p.x,y]));continue;}
      const g=els[n];
      if(e.taper){const t=tube(taperPts(e,[p.x,y]));g.querySelector('.tf').setAttribute('d',t.fill);g.querySelector('.te').setAttribute('d',t.edge);continue;}
      const d=e.kind==='tail'?tailD(e.base,[p.x,y]):armD(n,[p.x,y]);
      g.querySelectorAll('.ao,.af,.ah,.as').forEach(x=>x.setAttribute('d',d));
      if(e.kind==='arm'){const t=armTube(n,[p.x,y],cur);g.querySelector('.at').setAttribute('d',t.fill);g.querySelector('.ate').setAttribute('d',t.edge);}
      const pw=g.querySelector('.pw');if(pw)pw.setAttribute('transform',`translate(${p.x.toFixed(1)} ${y.toFixed(1)})`);
    }
    follow();
  }
  requestAnimationFrame(loop);
}

/* ---- mood + things it says ---- */
const SLEEP_MS=3*60*1000;
let keys=[],session=Date.now(),lastCtrl=0,lastAlt=0,idleSaid=false;
const morningDay={v:''};
/* reactions to shortcuts: returns true when it already said something */
function shortcut(code,now){
  if(code.startsWith('Control')){lastCtrl=now;return false;}
  if(code.startsWith('Alt')){lastAlt=now;return false;}
  const ctrl=now-lastCtrl<700;
  const r=(cat,face)=>{if(say(cat,pick(LINES[cat]))){if(face)flash(face,1200);return true;}return false;};
  if(ctrl&&code==='KeyC')return r('copy','surprised');
  if(ctrl&&code==='KeyV')return r('paste','grumpy');
  if(ctrl&&code==='KeyZ')return r('undo','shy');
  if(ctrl&&code==='KeyS')return r('save','happy');
  if(code==='Tab'&&now-lastAlt<700)return r('alttab','surprised');
  if(code==='PrintScreen')return r('shot','love');
  if(code==='CapsLock')return r('caps','surprised');
  return false;
}
function mood(code){
  const now=Date.now();
  if(now-lastKey>60000)session=now;
  idleSaid=false;
  keys=keys.filter(t=>now-t<60000);keys.push(now);
  const day=new Date().toDateString();
  if(morningDay.v!==day&&new Date().getHours()<11&&say('morning',pick(LINES.morning),{force:true})){morningDay.v=day;flash('happy',1400);}
  if(shortcut(code,now)){lastKey=now;return;}
  if(ex==='sleepy'){flash('surprised',1200);say('wake',pick(LINES.wake),{force:true});}
  else if(code==='Backspace'){
    bs=bs.filter(t=>now-t<3000);bs.push(now);
    if(bs.length>=6){flash('cry',1400);say('bs',pick(LINES.bs));}
    else if(bs.length>=4){flash('grumpy',1100);say('bs',pick(LINES.bs));}
  }
  else if(code==='Enter'&&now>exUntil){flash('happy',700);if(Math.random()<.12)say('enter',pick(LINES.enter));}
  const burst=keys.filter(t=>now-t<5000).length;
  if(keys.length>200&&say('much',pick(LINES.much)))flash('grumpy',1500);
  else if(burst>40&&say('fast',pick(LINES.fast)))flash('surprised',1300);
  else if(now-session>25*60000&&say('long',pick(LINES.long)))flash('shy',1500);
  else if(Math.random()<.004){const r=Math.random();say('rand',extraLines().length&&Math.random()<.45?fill(pick(extraLines())):personal()&&Math.random()<.35?fill(pick(MINE.any)):r<.25?pick(OWN[cur.id]):r<.9?pickTrend():pick(LINES.rand));}
  lastKey=now;
}
setInterval(()=>{
  const now=Date.now();if(now<exUntil)return;
  if(now-lastKey<1500)setFace('focus');
  else if(now-Math.max(lastKey,lastPet)>SLEEP_MS)setFace('sleepy');
  else setFace('idle');
  /* left alone for a while (but not asleep yet): say something once */
  const quiet=now-Math.max(lastKey,lastPet);
  if(!idleSaid&&quiet>90000&&quiet<SLEEP_MS-20000&&say('idle',pk('idle')))idleSaid=true;
},250);
setInterval(()=>{if(!els||!['idle','focus'].includes(ex))return;els.svg.classList.add('blinking');setTimeout(()=>els.svg.classList.remove('blinking'),150);},3400);
/* time-of-day lines, each at most once per day (late: once per 45 min) while someone is typing */
const saidToday={};
setInterval(()=>{
  const d=new Date(),day=d.toDateString(),h=d.getHours()+d.getMinutes()/60,wd=d.getDay(),active=Date.now()-lastKey<120000;
  const once=(key,list)=>{if(saidToday[key]===day)return;if(say('time',pick(list)))saidToday[key]=day;};
  if(!active)return;
  if(h>=11.5&&h<12.25)once('lunch',[pk('lunch')]);
  else if(wd===5&&h>=15)once('fri',LINES.fri);
  else if(wd===1&&h>=8&&h<10)once('mon',LINES.mon);
  else if(h>=18.5&&Date.now()-(saidToday.lateAt||0)>45*60000&&say('time',pk('late')))saidToday.lateAt=Date.now();
},30000);

/* ---- mouse: drag to move, click to pet, right-click for the menu ---- */
let down=null;
$pet.addEventListener('mousedown',e=>{if(e.button===0)down={x:e.screenX,y:e.screenY};});
window.addEventListener('mousemove',e=>{
  if(down&&Math.abs(e.screenX-down.x)+Math.abs(e.screenY-down.y)>4){down=null;flash('surprised',1200);say('drag',pick(LINES.drag),{force:true});win.startDragging();}
});
/* double-click = crack the whip (idea from OpenWhip): the pet flinches and gets back to work */
/* the whip (OpenWhip-style): two lashes from the corners, a "CHÁT!" burst and a crack each, the pet flinches */
const $whip=document.getElementById('whip');
function lash(i){
  const g=$whip.querySelectorAll('.lash')[i];g.classList.remove('go');void g.getBoundingClientRect();g.classList.add('go');
  if(soundKind!=='off')play('whip',.9,.95+Math.random()*.1);
  els.svg.classList.remove('shake');void els.svg.getBoundingClientRect();els.svg.classList.add('shake');
}
$pet.addEventListener('dblclick',()=>{
  lash(0);setTimeout(()=>lash(1),260);
  flash('cry',1800);setTimeout(()=>say('whip',pick(LINES.whip),{force:true,ms:3200}),300);
});
window.addEventListener('mouseup',()=>{
  if(!down)return;down=null;lastPet=Date.now();
  flash(Math.random()<.5?'love':'shy',1600);
  say('pet',Math.random()<.35?SOUND[cur.id]:pk('pet'),{force:true,ms:2600});
  if(cur.id==='mao'||cur.id==='dan')play('purr',.5);
});
window.addEventListener('contextmenu',e=>{e.preventDefault();invoke('show_menu');});

/* everything chosen in the settings window (Rust sends the whole lot again after each change) */
let remJson='';
function applySettings(s){
  soundKind=s.sound_kind||'kb';soundOn=soundKind!=='off';popupsOn=s.popups!==false;
  me={name:s.name||'',call:s.call||'bạn',self:s.selfcall||'',kb:s.kb||'',collar:s.collar||'',pets:s.pets||{},furs:s.furs||{},role:s.role||'',gender:s.gender||'',persona:s.persona||''};
  layoutKeys(s.kb_layout,s.flip);setFull(s.full_body);
  const r=JSON.stringify(s.remind);if(r!==remJson){remJson=r;setReminders(s.remind);} // timers restart only when reminders change
  const a=A.find(a=>a.id===s.animal)||cur||A[3],changed=a!==cur;cur=a;
  mount();return changed;
}
(async()=>{
  applySettings(await invoke('get_settings'));
  requestAnimationFrame(loop);
  loadSounds();
  say('greet',me.name?`Chào ${who()}! ${SOUND[cur.id]} ${cap(self())} là ${pn()} nè, hôm nay ${self()} gõ phụ ${me.call} nha!`
                     :`${SOUND[cur.id]} Tui là ${pn()} nè, gõ phụ bạn nha!`,{force:true,ms:4500});
  await listen('reload',e=>{const snd=soundKind;
    if(applySettings(e.payload)){flash('happy',1200);say('greet',`${SOUND[cur.id]} ${pn()} tới rồi đây!`,{force:true,ms:3500});}
    if(soundKind!==snd)clickFor('KeyA');});
  await listen('try',e=>{const m=/^more:(\d)$/.exec(e.payload);if(m&&rem.more?.[+m[1]])remindNote(+m[1]);else if(ALERT[e.payload]){note=null;remindNow(e.payload);}});
  await listen('update',e=>{const {ver,current,offline}=e.payload;
    if(ver)showUpdate(ver);
    else say('update',offline?'Không kết nối được GitHub, thử lại sau nha!':`Đang là bản mới nhất v${current} rồi nha! ✨`,{force:true,raw:true,ms:4000});});
  await listen('key',e=>{lastAct=Date.now();press(e.payload);});
  await listen('click',e=>{lastAct=Date.now();press('Mouse',e.payload);});
  await listen('cursor',e=>{mouse=e.payload;moveMouse(mouse);hitTest(mouse);lastAct=Date.now();});
})();

/* ---- settings card: name, how to be called, keyboard + collar colour (previewed live) ---- */
const CALLS=['anh','chị','em','bạn','sếp','3by','ox','bx'],SELF=['','em','tui','tớ','bé'];
const KB=['','#f2a356','#e8463a','#f39bb2','#b48cf2','#5b8def','#4fb8c9','#66c845','#f2c14e','#5e5868'];
/* coat colours the user can give the current animal ('' = its own) */
const FUR=['','#f6f2ef','#cbc5d8','#f3a550','#c58b5b','#f8bfcc','#c9b8f5','#9fd0f5','#9fe0b4','#f6dc6a'];
const COLLAR=['','#f39bb2','#b48cf2','#5b8def','#4fb8c9','#66c845','#f2c14e','#3a3550','#ffffff'];
const $setup=document.getElementById('setup'),$nm=document.getElementById('nm'),$pn=document.getElementById('pn'),$callx=document.getElementById('callx');
let draft=null,saved=null;
/* label: text for each chip, or none for a colour swatch */
function chips(id,list,key,label){
  document.getElementById(id).innerHTML=list.map(v=>`<button type="button" data-k="${key}" data-v="${v}" aria-pressed="${draft[key]===v}"`+
    (label?`>${label(v)}</button>`:` title="${v||'Theo con vật'}" style="--c:${v||'transparent'}" class="${v?'':'auto'}"></button>`)).join('');
}
/* the little pet at the top of the card, drawn with what is chosen right now */
function paintPreview(){
  const tag=$pn.value.trim().slice(0,12);
  document.getElementById('pv').innerHTML=art({...cur,...(draft.fur&&{fur:draft.fur}),...(draft.kb&&{accent:draft.kb}),...(draft.collar&&{collar:draft.collar}),...(tag&&{tag})},'happy')
    .replace(/viewBox="[^"]*"/,'viewBox="0 0 300 272"');
  fitTags(document.getElementById('pv'));
}
function paintSetup(){paintPreview();chips('call',CALLS,'call',cap);chips('selfc',SELF,'self',v=>v?cap(v):'Tự động');chips('fur',FUR,'fur');chips('kb',KB,'kb');chips('collar',COLLAR,'collar');}
function openSetup(){
  if(!$setup.hidden)return;
  $picker.hidden=true;
  saved={...me,pets:{...me.pets},furs:{...me.furs}};draft={...me,fur:me.furs[cur.id]||''};$nm.value=me.name;$pn.value=me.pets[cur.id]||'';$pn.placeholder=cur.name;
  $callx.value=CALLS.includes(me.call)?'':me.call;paintSetup();
  $setup.hidden=false;$bubble.classList.remove('show');
  invoke('pause_keys',{pause:true}); // global key hook off while typing here, or UniKey/EVKey accents fail
  ignoring=false;win.setIgnoreCursorEvents(false).catch(()=>{});
  win.setFocus().catch(()=>{});setTimeout(()=>$nm.focus(),60);
}
$setup.addEventListener('click',e=>{
  const b=e.target.closest('[data-k]');if(!b)return;
  draft[b.dataset.k]=b.dataset.v;if(b.dataset.k==='call')$callx.value='';paintSetup();
  if(b.dataset.k!=='call'){me.kb=draft.kb;me.collar=draft.collar;me.furs={...me.furs,[cur.id]:draft.fur};mount();}
});
async function closeSetup(keep){
  me=keep?{...draft,name:$nm.value.trim().slice(0,20),pets:{...me.pets,[cur.id]:$pn.value.trim().slice(0,12)},furs:{...me.furs,[cur.id]:draft.fur}}:saved;
  $setup.hidden=true;mount();invoke('pause_keys',{pause:false});
  await invoke('save_profile',{name:me.name,call:me.call,selfcall:me.self,kb:me.kb,collar:me.collar,animal:cur.id,pet:me.pets[cur.id]||'',fur:me.furs[cur.id]||''});
  if(keep)say('greet',me.name?`${pn()} nhớ rồi nha, ${who()}! 💖`:`${pn()} lưu rồi nha!`,{force:true,ms:3500});
}
/* typing your own way to be called overrides the chips (empty again = back to "bạn") */
$callx.addEventListener('input',()=>{draft.call=$callx.value.trim().slice(0,16)||'bạn';paintSetup();});
/* live preview of the name tag while typing */
$pn.addEventListener('input',()=>{paintPreview();me.pets={...me.pets,[cur.id]:$pn.value.trim().slice(0,12)};mount();});
$setup.addEventListener('submit',e=>{e.preventDefault();closeSetup(true);});
document.getElementById('skip').addEventListener('click',()=>closeSetup(false));

/* ---- reminders (menu "Nhắc nhở…"): every N minutes, only while the user is at the computer ---- */
const EVERY=[0,20,30,45,60,90,120],RKEYS=['water','stand','eyes','custom'];
const $remind=document.getElementById('remind'),$rtext=document.getElementById('rtext');
const $wend=document.getElementById('wend');
let rem={water:60,stand:120,eyes:30,custom:0,text:'',work_end:'18:00'},due={},rdraft=null,offDone={};
function setReminders(r){
  rem={...rem,...(r||{})};const now=Date.now();
  for(const k of RKEYS)due[k]=rem[k]?now+rem[k]*60000:0;
  moreDue=(rem.more||[]).map(n=>n.every&&n.text?now+n.every*60000:0);
}
/* extra self-written reminders: shown as the 'custom' reminder with their own text; note = the one on screen */
let moreDue=[],note=null;
function remindNote(i){note=i;remindNow('custom');}
/* reminders show as a big notice (not a chat bubble) that waits for an answer */
const ALERT={
  water:['💧','Uống nước thôi!'],stand:['🧘','Đứng dậy vận động!'],eyes:['👀','Cho mắt nghỉ xíu!'],custom:['📝','Nhắc nhở'],
  soon:['🎒','Còn 5 phút tan làm!'],off:['🏃','Hết giờ làm rồi!'],
};
const $alert=document.getElementById('alert');let alertKey=null,lastAct=Date.now(),earned=false;
/* what the "done" button says, and reminders KeyZoo can see were done by itself: away from keyboard and mouse long enough */
const DONE_BTN={water:'Đã uống nước 💧',eyes:'Đã nghỉ mắt 👀',stand:'Đã vận động 🧘',custom:'Xong rồi ✓',soon:'Xủi thôi! 🏃',off:'Xủi thôi! 🏃'};
const AWAY={eyes:[20000,'Hoặc rời bàn phím và chuột 20 giây, tui tự biết.'],stand:[120000,'Hoặc đứng dậy rời máy 2 phút, tui tự biết.']};
/* face held while a reminder is waiting */
const STATE_FACE={water:'thirsty',eyes:'strain',stand:'stiff',custom:'surprised',soon:'happy',off:'happy'};
function remindNow(k){
  const [icon,title]=ALERT[k],work=k==='soon'||k==='off';
  document.getElementById('aicon').textContent=icon;document.getElementById('atitle').textContent=title;
  document.getElementById('amsg').textContent=k==='custom'?((note!=null?rem.more[note]?.text:rem.text)||'Tới giờ rồi nè!'):fill(pick(REMIND[k]));
  document.getElementById('adone').textContent=DONE_BTN[k];
  document.getElementById('ahint').textContent=AWAY[k]?AWAY[k][1]:'';earned=false;lastAct=Date.now();
  document.getElementById('asnooze').textContent=work?'Làm thêm chút 😢':"Nhắc lại sau 5'";
  alertKey=null;setFace('surprised');exUntil=Infinity;
  if(soundKind!=='off')synth('chime',.6);
  /* a moment of surprise, then the pet acts the reminder out until it is answered */
  setTimeout(()=>{alertKey=k;els.svg.classList.add('st-'+k);setFace(STATE_FACE[k]);},700);
  $alert.hidden=false;$picker.hidden=true;$bubble.classList.remove('show');
  ignoring=false;win.setIgnoreCursorEvents(false).catch(()=>{});
}
const DONE={water:['revive',900,'Ực ực… sống lại rồi! 💧'],eyes:[null,0,'Mắt sáng trở lại rồi! ✨'],stand:['stretch',1000,'Rắc rắc… đã cái lưng! 🙆'],
  custom:[null,0,null],soon:[null,0,'Chuẩn bị xủi nè! 🎒'],off:['runaway',1800,'Về thôi về thôi! 🏃💨']};
function closeAlert(done){
  const k=alertKey||Object.keys(STATE_FACE).find(x=>els.svg.classList.contains('st-'+x));
  $alert.hidden=true;alertKey=null;exUntil=0;
  for(const x in STATE_FACE)els.svg.classList.remove('st-'+x);
  const wasDemo=demo;demo=null;
  if(wasDemo)setTimeout(()=>{rdraft=wasDemo;$rtext.value=wasDemo.text;$wend.value=wasDemo.work_end;paintRemind();$remind.hidden=false;},done?1800:400);
  else if(!done&&k==='custom'&&note!=null)moreDue[note]=Date.now()+300000;
  else if(!done&&RKEYS.includes(k))due[k]=Date.now()+300000; // snooze 5 minutes
  note=null;
  if(done){const [anim,ms,line]=DONE[k]||[];if(anim)playAnim(anim,ms);flash('love',1500);
    say('pet',line||`Giỏi quá ${who()}! 💖`,{force:true,ms:2600});if(k==='water')effect('star',KMAP.Space);}
  else if(k==='off'||k==='soon'){flash('cry',1500);say('pet','Tư bản lại thắng rồi… 😢',{force:true,ms:2500});}
  else flash('sleepy',1200);
}
document.getElementById('adone').addEventListener('click',()=>upd?installUpdate():closeAlert(true));
/* ▶ in the reminder card: show that reminder right now; the card comes back afterwards with what was being edited */
let demo=null;
$remind.addEventListener('click',e=>{
  const b=e.target.closest('[data-try]');if(!b)return;
  demo={...rdraft,text:$rtext.value,work_end:$wend.value};$remind.hidden=true;
  const keep=rem.text;rem.text=$rtext.value.trim()||'Ví dụ: gọi khách lúc 3 giờ chiều';remindNow(b.dataset.try);rem.text=keep;
});
/* eyes / stand: being away long enough counts as done; the pet thanks the user when they come back */
setInterval(()=>{
  if($alert.hidden||!AWAY[alertKey])return;
  const idle=Date.now()-lastAct;
  if(idle>=AWAY[alertKey][0])earned=true;
  else if(earned&&idle<3000)closeAlert(true);
},1000);
document.getElementById('asnooze').addEventListener('click',()=>{if(upd){upd=null;$alert.hidden=true;exUntil=0;flash('sleepy',1200);}else closeAlert(false);});
/* a new version on GitHub: the same big card, "Cập nhật ngay" downloads it, checks it and restarts KeyZoo */
let upd=null;
function showUpdate(ver){
  if(!$alert.hidden||!$setup.hidden||!$remind.hidden||!$picker.hidden){setTimeout(()=>showUpdate(ver),60000);return;} // after the current card
  upd=ver;
  document.getElementById('aicon').textContent='🎁';document.getElementById('atitle').textContent=`Có bản mới v${ver}!`;
  document.getElementById('amsg').textContent=`${cap(who())} ơi, KeyZoo có bản mới nè. Bấm cập nhật là ${self()} tự tải, tự cài rồi quay lại liền!`;
  document.getElementById('ahint').textContent='Đang làm dở gì thì cứ để sau cũng được.';
  document.getElementById('adone').textContent='Cập nhật ngay 🚀';document.getElementById('asnooze').textContent='Để sau';
  setFace('surprised');exUntil=Infinity;if(soundKind!=='off')synth('chime',.6);
  $alert.hidden=false;$bubble.classList.remove('show');
  ignoring=false;win.setIgnoreCursorEvents(false).catch(()=>{});
}
async function installUpdate(){
  const ver=upd;upd=null;$alert.hidden=true;setFace('focus');exUntil=Infinity;
  say('update',`Đang tải bản v${ver}… chờ ${self()} xíu nha ⏳`,{force:true,raw:true,ms:600000});
  try{await invoke('install_update',{ver});exUntil=0;say('update','Mở trang tải bản mới rồi đó, tải về cài là xong!',{force:true,raw:true,ms:6000});}
  catch(e){exUntil=0;flash('cry',2000);say('update',`Cập nhật không được: ${e} ${cap(self())} mở trang tải cho ${who()} rồi nha.`,{force:true,raw:true,ms:8000});}
}
/* away for 5+ minutes: hold the reminder and give it within ~15 s of coming back */
setInterval(()=>{
  const now=Date.now();
  if(now-lastKey>300000){wasAway=true;return;}
  if(!$setup.hidden||!$remind.hidden||!$alert.hidden)return;
  /* end of the working day: once 5 minutes before, once on time (each once a day, within half an hour) */
  if(rem.work_end){
    const d=new Date(),[h,m]=rem.work_end.split(':').map(Number),end=new Date(d).setHours(h,m,0,0),day=d.toDateString();
    for(const [key,at] of [['soon',end-300000],['off',end]])
      if(offDone[key]!==day&&now>=at&&now<at+1800000){offDone[key]=day;
        if(key==='off'&&now<end+300000||key==='soon'&&now<end){remindNow(key);return;}}
  }
  const k=RKEYS.find(k=>due[k]&&now>=due[k]);
  const n=moreDue.findIndex(d=>d&&now>=d);
  /* reminders never pile up: only one is shown. The others that are also due start over after an absence
     (one reminder per return to the desk), and otherwise wait 5 minutes for their turn */
  const later=(d,every)=>d&&now>=d?now+(wasAway?every*60000:300000):d;
  if(k||n>=0){
    for(const x of RKEYS)if(x!==k)due[x]=later(due[x],rem[x]);
    moreDue=moreDue.map((d,i)=>!k&&i===n?d:later(d,rem.more[i].every));
  }
  wasAway=false;
  if(k){due[k]=now+rem[k]*60000;note=null;remindNow(k);}
  else if(n>=0){moreDue[n]=now+rem.more[n].every*60000;remindNote(n);}
},15000);
let wasAway=false;
function paintRemind(){
  for(const el of $remind.querySelectorAll('select[data-r]')){const k=el.dataset.r,opts=EVERY.includes(rdraft[k])?EVERY:[...EVERY,rdraft[k]].sort((a,b)=>a-b);
    el.innerHTML=opts.map(m=>`<option value="${m}"${rdraft[k]===m?' selected':''}>${m?'mỗi '+m+' phút':'Tắt'}</option>`).join('');}
}
/* animal picker (menu "Chọn con vật…"): a grid of faces, 12 zodiac animals then the rest */
const $picker=document.getElementById('picker');
function openPicker(){
  if(!$setup.hidden)closeSetup(false);
  if(!$remind.hidden)return;
  if(!document.getElementById('pk1').childElementCount)
    A.forEach((a,i)=>document.getElementById(i<12?'pk1':'pk2').insertAdjacentHTML('beforeend',
      `<button type="button" data-a="${a.id}" title="${a.howLong}">${art(a,'happy').replace(/viewBox="[^"]*"/,'viewBox="22 4 256 186"')}${a.name}</button>`));
  for(const b of $picker.querySelectorAll('[data-a]'))b.setAttribute('aria-pressed',b.dataset.a===cur.id);
  $picker.hidden=false;$bubble.classList.remove('show');
  ignoring=false;win.setIgnoreCursorEvents(false).catch(()=>{});
  $picker.querySelector('[aria-pressed="true"]')?.scrollIntoView({block:'nearest'});
}
$picker.addEventListener('click',e=>{
  if(e.target.closest('#pkclose')){$picker.hidden=true;return;}
  const b=e.target.closest('[data-a]');if(!b)return;
  $picker.hidden=true;
  if(b.dataset.a===cur.id)return;
  cur=A.find(a=>a.id===b.dataset.a);mount();flash('happy',1200);invoke('set_animal',{animal:cur.id});
  say('greet',`${SOUND[cur.id]} ${pn()} tới rồi đây!`,{force:true,ms:3500});
});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$picker.hidden)$picker.hidden=true;});
function openRemind(){
  if(!$remind.hidden)return;
  $picker.hidden=true;
  if(!$setup.hidden)closeSetup(false);
  rdraft={...rem};$rtext.value=rem.text;$wend.value=rem.work_end;paintRemind();
  $remind.hidden=false;$bubble.classList.remove('show');
  invoke('pause_keys',{pause:true});
  ignoring=false;win.setIgnoreCursorEvents(false).catch(()=>{});
  win.setFocus().catch(()=>{});
}
$remind.addEventListener('change',e=>{const k=e.target.dataset.r;if(k)rdraft[k]=+e.target.value;});
async function closeRemind(keep){
  $remind.hidden=true;invoke('pause_keys',{pause:false});
  if(!keep)return;
  rdraft.text=$rtext.value.trim().slice(0,60);rdraft.work_end=$wend.value||'';
  if(rdraft.custom&&!rdraft.text)rdraft.custom=0;
  setReminders(rdraft);
  await invoke('save_reminders',{water:rem.water,stand:rem.stand,eyes:rem.eyes,custom:rem.custom,text:rem.text,workEnd:rem.work_end});
  const on=RKEYS.filter(k=>rem[k]).concat(rem.work_end?['off']:[]);
  say('greet',on.length?`Ok, ${pn()} sẽ nhắc ${who()} nha! ⏰`:`${pn()} tắt nhắc nhở rồi nha.`,{force:true,ms:3500});
}
$remind.addEventListener('submit',e=>{e.preventDefault();closeRemind(true);});
document.getElementById('rskip').addEventListener('click',()=>closeRemind(false));

