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

let cur=A[3],els=null,ex='idle',exUntil=0,lastKey=Date.now(),lastPet=0,bs=[],wagT=0;
let queEnabled=false,fishing=false;

function mount(){
  document.documentElement.style.setProperty('--vh',VH);
  // Keep the key popup overlay separate from either renderer.
  $pet.innerHTML='<svg viewBox="0 0 300 '+VH+'"><g class="headG"><g class="face"/></g><g class="fx"/></svg>';
  const svg=$pet.querySelector('svg');

  els={svg,head:svg.querySelector('.headG'),fx:svg.querySelector('.fx'),face:svg.querySelector('.face')};
  KZQue.mount($pet,queEnabled,FLIP,cur.id,me);
  if(Date.now()>=exUntil)ex='idle';measureHead();
  moveMouse();
}
/* using the mouse counts as being there: a sleeping pet wakes up */
function awake(){if(ex==='sleepy')flash('surprised',900);lastKey=Date.now();}
/* the desk mouse follows the real cursor: where the cursor is on the screen = where the mouse sits on its pad
   (6 px across: little room beside the board; 20 px front to back); turned toward the animal, the directions are mirrored */
let cursorAt=null;
function moveMouse(rel=cursorAt){
  const moved=rel!==cursorAt;cursorAt=rel;if(!rel||!els)return;
  const c=(v,a,n)=>Math.min(1,Math.max(0,(v-a)/n)),fx=c(screenX+rel[0],screen.availLeft||0,screen.width),fy=c(screenY+rel[1],screen.availTop||0,screen.height);
  const k=FLIP?-1:1,dx=k*(-1+(fx-.5)*6),dy=k*(fy-.5)*20; // little room sideways between the board and the window edge
  const was=[MOUSE.cx,MOUSE.cy];MOUSE.cx=MOUSE.bx+dx;MOUSE.cy=MOUSE.by+dy;
  if(moved&&Math.hypot(MOUSE.cx-was[0],MOUSE.cy-was[1])>.15)awake();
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
  ex=e;els.look=null;
}
function flash(e,ms){setFace(e);exUntil=Date.now()+ms;}

/* ---- sound: KuroCat's keyboard clicks (MIT) ---- */
let soundOn=true,actx=null;const buf={};
async function loadSounds(){
  try{
    actx=new AudioContext();
    await Promise.all(['k0','k1','k2','k3','k4','k5','k6','k7','space0','space1','enter','backspace','purr','mouse_down0','whip'].map(async n=>{
      raw[n]=raw[n]||await (await fetch(`sounds/${n}.mp3`)).arrayBuffer();buf[n]=await actx.decodeAudioData(raw[n].slice(0));}));
  }catch(e){console.warn('sound off:',e);}
}
/* the sound engine can be left asleep (started before the sound device was ready, or the system wants a click first):
   wake it on every sound and on every click in the window; if it stays asleep, build a fresh one */
const raw={};let stuckAt=0;
function wakeAudio(){
  if(!actx||actx.state==='running'){stuckAt=0;return;}
  actx.resume().catch(()=>{});
  const now=Date.now();if(!stuckAt){stuckAt=now;return;}
  if(now-stuckAt>3000){stuckAt=0;try{actx.close();}catch(e){}noise=null;for(const k in vbuf)delete vbuf[k];loadSounds();}
}
addEventListener('pointerdown',wakeAudio,true);
function play(name,vol=.55,rate=1){
  if(!soundOn||!actx||!buf[name])return;
  wakeAudio();
  const s=actx.createBufferSource(),g=actx.createGain();
  s.buffer=buf[name];s.playbackRate.value=rate;g.gain.value=vol;s.connect(g).connect(actx.destination);s.start();
}
/* ---- generated sounds (Web Audio, no recordings) ----
   used for the per-key sound packs (menu "Tiếng gõ phím") and the reminder chime.
   p = pitch factor, so repeated key sounds vary a little */
let soundKind='kb',noise=null,mouseZoo=false; // mouseZoo: the pointer pet makes the mouse's sounds itself
function synth(name,vol=1,p=1){
  if(!actx)return;
  wakeAudio();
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
  if(KeyTones.added.has(soundKind)){wakeAudio();KeyTones.play(actx,soundKind,code);return;}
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
const pn=()=>me.pets[cur.id]||(cur.id==='gautrucdo'?'Quế':cur.name);
const cap=s=>s[0].toUpperCase()+s.slice(1);
const personal=()=>!!me.name||me.call!=='bạn'||!!me.self;
/* the pet's word for itself: chosen, else "tui" with bạn/em and "em" with everything else (anh, chị, sếp, 3by, ox…) */
const self=()=>me.self||(me.call==='bạn'||me.call==='em'?'tui':'em');
const who=()=>me.call+(me.name?' '+me.name:'');
const extraLines=()=>KZX.persona(me.persona)?.lines||[];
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
/* the animal's own call, recorded in three voices; the voice follows the chosen gender (none = the male one) */
let voiceToken=0,playing;
const vbuf={};
function stopVoice(){
  voiceToken++;
  if(playing){
    if(playing.stop)playing.stop();else playing.pause();
    playing=null;
  }
}
async function callOut(){
  stopVoice();
  if(soundKind==='off'||me.voice==='off')return;
  const token=voiceToken,url=`sounds/voice/${cur.id}-${me.gender||'nam'}${me.voice==='sass'?'-s':''}.mp3`;
  try{
    if(!actx){playing=new Audio(url);playing.volume=.85;await playing.play();return;}
    wakeAudio();
    vbuf[url]??=await actx.decodeAudioData(await (await fetch(url)).arrayBuffer());
    if(token!==voiceToken)return;
    const src=actx.createBufferSource(),g=actx.createGain();src.buffer=vbuf[url];g.gain.value=.85;
    src.connect(g).connect(actx.destination);playing=src;src.start();
  }catch(e){if(token===voiceToken)console.warn('voice off:',e);}
}
function say(cat,text,{force=false,ms=3800,raw=false}={}){
  const now=Date.now();
  if(now-(cd[cat]||0)<(CD[cat]??GAP))return false;
  if(!force&&now-lastSay<GAP)return false;
  cd[cat]=lastSay=now;
  if(cur.id==='aq'&&!raw&&AQ_SAY[cat])text=fill(pick(AQ_SAY[cat]));   // the author speaks his own lines, never a pet's
  if(cat==='greet'){if(me.voice==='sass'&&!raw&&soundKind!=='off'&&SASS[cur.id])text=SASS[cur.id];callOut();}
  $bubble.textContent=raw?text:voice(text);placeBubble();$bubble.classList.add('show');
  clearTimeout(say.t);say.t=setTimeout(()=>$bubble.classList.remove('show'),ms);
  return true;
}

/* sit the bubble right on top of the head, tail pointing at it, clamped inside the window */
/* topmost point of the resting head (ears, horns, comb included), measured once per animal */
let headTopPx=0;
function measureHead(){headTopPx=$pet.getBoundingClientRect().top+innerWidth*.04;}
function placeBubble(){
  const ax=130*innerWidth/300;
  $bubble.style.bottom=Math.max(0,innerHeight-headTopPx+12)+'px'; // 12 = tail + a small gap above the ears
  const w=$bubble.offsetWidth,left=Math.max(4,Math.min(innerWidth-4-w,ax-w/2));
  $bubble.style.left=left+'px';
  $bubble.style.setProperty('--tx',Math.max(14,Math.min(w-14,ax-left))+'px');
}

// The desktop window is the only writer of activity counts and daily rewards.
const buddyLink=document.getElementById('buddyLink');
buddyLink.onclick=()=>invoke('show_buddy');
// the way back from the keyboard to the pond; companion mode starts hand fishing there
const toPond=document.getElementById('toPond');
toPond.onclick=()=>{const m=KZG.load(localStorage).fishingMode;KZBuddy.choose(m==='companion'?'manual':m);};
let lastTouch=0,clockAt=Date.now(),lastMode;
function updateActivity(s){
  const mode=s.fishingMode;
  if(lastMode!==mode){
    if(mode==='companion'){
      localStorage.removeItem('kz.landing');
      document.querySelector('.kz-award')?.remove();
      if(lastMode)$bubble.classList.remove('show');
    }
    lastMode=mode;
  }
  const text='Cấp pet '+KZBuddy.awarded(s,cur.id).level;
  if(buddyLink.lastChild.textContent!==text)buddyLink.lastChild.textContent=text;
  buddyLink.hidden=toPond.hidden=fishing||!!alertKey;
  bagHelp.hidden=mode!=='auto'||fishing||!!alertKey||KZG.held(s)<KZG.bagCap(s)||KZG.ROD[s.rod-1].sellFee!==null;
}
function notifyBuddy(s,reward){
  if(!reward||s.fishingMode!=='companion'||alertKey)return;
  const {goal,gift,level}=reward;
  const payout=goal&&(goal.coins?'+'+goal.coins+' xu':'+1 trứng');
  flash(gift?'caught':'love',1800);
  KZHarbor.celebrate({buddy:true,opened:[],title:gift?'Pet lên cấp '+level+'!':'Xong nhiệm vụ!',
    detail:gift?[gift.title,payout].filter(Boolean).join(' · '):goal.name+' · '+payout},'desk');
}
function work(){
  const s=KZG.load(localStorage),r=KZG.addKeys(s,1);
  const reward=KZBuddy.record(s,cur.id,'keys',lastTouch=Date.now());
  KZG.save(localStorage,s);
  if(reward)notifyBuddy(s,reward);
  else if(r.boxes)say('egg','Có Blind Box mới! Vào Săn mồi để khui hộp nhé.',{raw:true,ms:4000});
  else if(r.eggs&&s.fishingMode==='companion')say('egg','Có trứng mới! Mở Đồng hành để nhận quà nhé.',{force:true,raw:true,ms:4000});
}
function playWithPet(action){
  const s=KZG.load(localStorage),level=KZBuddy.awarded(s,cur.id).level;
  const special=KZBuddy.gifts.find(g=>g.act&&g.act===action);
  const canUse=special&&KZBuddy.requirement(action)<=level;
  if(!fishing){
    flash(canUse?'happy':Math.random()<.5?'love':'shy',1600);
    reactTo(canUse?action:'pet');
  }
  const reward=KZBuddy.record(s,cur.id,'pats',lastTouch=Date.now());
  KZG.save(localStorage,s);notifyBuddy(s,reward);
}
/* idle fishing runs in the pet window because it is always open: one tick a second, time away counts on the first one */
const FISH_SAY={common:'',rare:'Hiếm! ',epic:'Cực hiếm!! ',legend:'HUYỀN THOẠI!!! '};
const bagHelp=document.getElementById('bagHelp');
bagHelp.onclick=()=>invoke('show_game');
setInterval(()=>{
  const s=KZG.load(localStorage),before=KZG.progress(s),lv=s.level,full=KZG.held(s)>=KZG.bagCap(s);
  const bait=KZG.activeBait(s),now=Date.now();
  const active=now>=lastTouch&&now-lastTouch<60000&&now-clockAt<4000;
  clockAt=now;
  const reward=active?KZBuddy.record(s,cur.id,'seconds',now):null;
  const auto=s.fishingMode==='auto',got=auto?KZG.fishTick(s,now):[];
  if(active||auto)KZG.save(localStorage,s);
  updateActivity(s);notifyBuddy(s,reward);
  if(!got.length)return;
  const best=got.reduce((a,f)=>f.price>a.price?f:a),bonus=got.reduce((a,f)=>a+f.bonus,0),nowFull=!full&&KZG.held(s)>=KZG.bagCap(s)&&KZG.ROD[s.rod-1].sellFee===null;   // several at once (after time away): name the best
  const award=KZG.milestone(before,s),empty=bait&&!KZG.activeBait(s);
  const featured=got.find(f=>f.signature&&f.isNew)||best;
  if(fishing){
    const landing={id:featured.id,kg:featured.kg,count:got.reduce((total,f)=>total+f.n,0),big:featured.big,isNew:featured.isNew,award,at:now};
    if(award)localStorage.setItem('kz.landing',JSON.stringify(landing));
    else window.__TAURI__.event.emitTo('pond','que-catch',landing).catch(()=>{});
  }else if(award){
    flash('caught',2600);
    KZHarbor.celebrate(award,'desk',()=>invoke('show_game'));
  }else if(empty&&!nowFull){
    return say('fish','Đã hết '+bait.name.toLowerCase()+'. Pet vẫn câu được. Gắn mồi mới trong Giỏ cá nhé!',{force:true,raw:true,ms:4500});
  }
  const a=s.away?.at===now?s.away:null,h=a&&Math.floor(a.ms/36e5),m=a&&Math.round(a.ms%36e5/6e4);   // a report made on this very tick
  if(a)return say('fish',`Lúc vắng ${[h&&h+' giờ',m&&m+' phút'].filter(Boolean).join(' ')}: câu được ${a.n} con${a.big?` (${a.big} cá khủng)`:''}${a.sold?` · tự bán +${a.sold.toLocaleString('vi-VN')} xu`:''}${s.level>lv?` · Lên cấp ${s.level}!`:''}`,{force:true,raw:true,ms:7000});
  say('fish',`${FISH_SAY[best.rarity]}${best.big?'Cá khủng! ':''}${best.name}${got.length>1?' +'+(got.length-1):''}${s.level>lv?` · Lên cấp ${s.level}!`:''}${bonus?` · Sổ cá +${bonus} xu`:''}${nowFull?' · Giỏ đầy rồi, bán cá đi!':''}`,
    {force:best.rarity!=='common'||s.level>lv||bonus>0||nowFull,raw:true,ms:nowFull?4500:3200});},1000);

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
  if(!fishing)KZQue.press(code);
  const k=KMAP[code]||LETTERS[Math.floor(Math.random()*LETTERS.length)];
  setTimeout(()=>{if(code!=='Mouse'||!mouseZoo)clickFor(code);keyPopup(k,code,btn);},cur.hoof?70:cur.peck?60:30);
  if(code==='Mouse'){awake();return;} // moods and effects are for typing
  (cur.fx?cur.fx(k):[]).forEach(f=>effect(f,k));
  mood(code);
}

/* ---- eyes (and head) follow the mouse ---- */
let mouse=null;
/* clicks pass through the transparent parts of the window; only the drawing itself catches them */
let ignoring=false;
function hitTest([rx,ry]){
  const el=document.elementFromPoint(rx,ry);
  const over=!!(el&&el.closest&&(el.closest('.card,#bagHelp,#deskBar button,.kz-award button')||(KZQue.active&&KZQue.hit(rx,ry))));
  if(over===ignoring){ignoring=!over;win.setIgnoreCursorEvents(ignoring).catch(()=>{});}
}

function loop(now){
  if(KZQue.active&&!fishing)KZQue.frame(now,mouse,ex);
  requestAnimationFrame(loop);
}

/* ---- mood + things it says ---- */
const SLEEP_MS=3*60*1000;
let lastRush=0,keys=[],session=Date.now(),lastCtrl=0,lastAlt=0,idleSaid=false;
const morningDay={v:''};
/* reactions to shortcuts: returns true when it already said something */
function shortcut(code,now){
  if(code.startsWith('Control')){lastCtrl=now;return false;}
  if(code.startsWith('Alt')){lastAlt=now;return false;}
  const ctrl=now-lastCtrl<700;
  const r=(cat,face)=>{if(say(cat,pick(LINES[cat]))){reactTo(cat);if(face)flash(face,1200);return true;}return false;};
  if(ctrl&&code==='KeyC')return r('copy','surprised');
  if(ctrl&&code==='KeyV')return r('paste','grumpy');
  if(ctrl&&code==='KeyZ')return r('undo','shy');
  if(ctrl&&code==='KeyS')return r('save','happy');
  if(code==='Tab'&&now-lastAlt<700)return r('alttab','surprised');
  if(code==='PrintScreen')return r('shot','love');
  if(code==='CapsLock')return r('caps','surprised');
  return false;
}
function reactTo(event){
  if(!fishing)KZQue.perform(event);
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
    if(bs.length>=6){flash('cry',1400);reactTo('bs');say('bs',pick(LINES.bs));}
    else if(bs.length>=4){flash('grumpy',1100);reactTo('bs');say('bs',pick(LINES.bs));}
  }
  else if((code==='Enter'||code==='NumpadEnter')&&now>exUntil){
    flash('happy',700);reactTo('enter');say('enter',pick(LINES.enter));
  }
  const burst=keys.filter(t=>now-t<5000).length;
  if(keys.length>200&&say('much',pick(LINES.much)))flash('grumpy',1500);
  else if(burst>40&&now>exUntil&&now-lastRush>9000){
    lastRush=now;flash('fast',1300);reactTo('fast');say('fast',pick(LINES.fast));
  }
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
  if(!idleSaid&&quiet>90000&&quiet<SLEEP_MS-20000&&say('idle',pk('idle'))){idleSaid=true;reactTo('idle');}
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
const dragPet=KZAct.drag(win,flash);
let down=null;
$pet.addEventListener('mousedown',e=>{if(e.button===0)down={x:e.screenX,y:e.screenY};});
window.addEventListener('mousemove',e=>{
  if(down&&Math.abs(e.screenX-down.x)+Math.abs(e.screenY-down.y)>4){down=null;dragPet();reactTo('drag');say('drag',pick(LINES.drag),{force:true});}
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
  playWithPet();
});
window.addEventListener('contextmenu',e=>{e.preventDefault();invoke('show_menu');});

/* everything chosen in the settings window (Rust sends the whole lot again after each change) */
let remJson='';
function applySettings(s){
  queEnabled=!!s.que_3d;
  fishing=!!s.fishing;
  soundKind=s.sound_kind||'kb';soundOn=soundKind!=='off';mouseZoo=!!(s.cursor_pet&&s.cursor_sound);popupsOn=s.popups!==false;
  me={name:s.name||'',call:s.call||'bạn',self:s.selfcall||'',kb:s.kb||'',kb_layout:s.kb_layout,collar:s.collar||'',pets:s.pets||{},furs:s.furs||{},gender:s.gender||'',persona:s.persona||'',voice:s.voice||'sass'};
  if(soundKind==='off'||me.voice==='off')stopVoice();
  layoutKeys(s.kb_layout,s.flip);
  const r=JSON.stringify(s.remind);if(r!==remJson){remJson=r;setReminders(s.remind);} // timers restart only when reminders change
  const a=A.find(a=>a.id===s.animal)||cur||A[3],changed=a!==cur;cur=a;
  mount();return changed;
}
(async()=>{
  const initial=await invoke('get_settings');
  if(!localStorage.getItem(KZG.KEY)&&!initial.fishing){
    const fresh=KZG.fresh();KZG.setMode(fresh,'companion');KZG.save(localStorage,fresh);
  }
  applySettings(initial);
  updateActivity(KZG.load(localStorage));
  window.addEventListener('storage',e=>{if(e.key===KZG.KEY)updateActivity(KZG.load(localStorage));});
  await listen('activity-choice',({payload:mode})=>{
    const s=KZG.load(localStorage);
    if(mode==='desk')return KZBuddy.choose(s.fishingMode==='auto'?'auto':'companion',true);
    return KZBuddy.choose(mode);
  });
  await listen('buddy-pat',({payload})=>{
    if(payload?.id===cur.id)playWithPet(payload.act);
  });
  if(await invoke('lite').catch(()=>false))document.documentElement.classList.add('lite');
  requestAnimationFrame(loop);
  loadSounds();
  let demo=0;
  await listen('key-preview',()=>{
    const run=++demo;
    ['KeyD','KeyJ','Space','Enter'].forEach((code,i)=>setTimeout(()=>{
      if(run!==demo||soundKind==='off')return;
      clickFor(code);if(!fishing)KZQue.press(code);
    },i*184));
  });
  await listen('reload',e=>{const snd=soundKind;
    if(applySettings(e.payload)){flash('happy',1200);say('greet',`${SOUND[cur.id]} ${pn()} tới rồi đây!`,{force:true,ms:3500});}
    if(soundKind!==snd){demo++;clickFor('KeyA');}});
  await listen('try',e=>{const m=/^more:(\d)$/.exec(e.payload);if(m&&rem.more?.[+m[1]])remindNote(+m[1]);else if(ALERT[e.payload]){note=null;remindNow(e.payload);}});
  await listen('update',e=>{const {ver,current,offline}=e.payload;
    if(ver)showUpdate(ver);
    else say('update',offline?'Không kết nối được GitHub, thử lại sau nha!':`Đang là bản mới nhất v${current} rồi nha! ✨`,{force:true,raw:true,ms:4000});});
  await listen('key',e=>{lastAct=Date.now();press(e.payload);work();});
  await listen('fishing-mode',e=>{fishing=e.payload;});
  await listen('click',e=>{lastAct=lastTouch=Date.now();press('Mouse',e.payload);});
  await listen('cursor',e=>{if(mouse)lastTouch=Date.now();mouse=e.payload;moveMouse(mouse);hitTest(mouse);lastAct=Date.now();});
})();

/* ---- settings card: name, how to be called, keyboard + collar colour (previewed live) ---- */
const CALLS=['anh','chị','em','bạn','sếp','3by','ox','bx'],SELF=['','em','tui','tớ','bé'];

/* ---- reminders (menu "Nhắc nhở…"): every N minutes, only while the user is at the computer ---- */
const EVERY=[0,20,30,45,60,90,120],RKEYS=['water','stand','eyes','custom'];
let rem={water:60,stand:120,eyes:30,custom:0,text:'',work_end:'18:00'},due={},offDone={};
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
  water:['water','Uống nước thôi!'],stand:['stand','Đứng dậy vận động!'],eyes:['eyes','Cho mắt nghỉ xíu!'],custom:['book','Nhắc nhở'],
  soon:['clock','Còn 5 phút tan làm!'],off:['clock','Hết giờ làm rồi!'],
};
const $alert=document.getElementById('alert');let alertKey=null,lastAct=Date.now(),earned=false;
/* what the "done" button says, and reminders KeyZoo can see were done by itself: away from keyboard and mouse long enough */
const DONE_BTN={water:'Đã uống nước',eyes:'Đã nghỉ mắt',stand:'Đã vận động',custom:'Xong rồi',soon:'Xủi thôi!',off:'Xủi thôi!'};
const AWAY={eyes:[20000,'Hoặc rời bàn phím và chuột 20 giây, tui tự biết.'],stand:[120000,'Hoặc đứng dậy rời máy 2 phút, tui tự biết.']};
function remindNow(k){
  const [icon,title]=ALERT[k],work=k==='soon'||k==='off';
  document.getElementById('aicon').innerHTML=KZGlyph.icon(icon,Math.round(innerWidth*.12));document.getElementById('atitle').textContent=title;
  document.getElementById('amsg').textContent=k==='custom'?((note!=null?rem.more[note]?.text:rem.text)||'Tới giờ rồi nè!'):fill(pick(REMIND[k]));
  document.getElementById('adone').textContent=DONE_BTN[k];
  document.getElementById('ahint').textContent=AWAY[k]?AWAY[k][1]:'';earned=false;lastAct=Date.now();
  document.getElementById('asnooze').textContent=work?'Làm thêm chút 😢':"Nhắc lại sau 5'";
  alertKey=k;
  if(soundKind!=='off')synth('chime',.6);
  $alert.hidden=false;$bubble.classList.remove('show');
  ignoring=false;win.setIgnoreCursorEvents(false).catch(()=>{});
}
const DONE={water:['revive',900,'Ực ực… sống lại rồi! 💧'],eyes:[null,0,'Mắt sáng trở lại rồi! ✨'],stand:['stretch',1000,'Rắc rắc… đã cái lưng! 🙆'],
  custom:[null,0,null],soon:[null,0,'Chuẩn bị xủi nè! 🎒'],off:['runaway',1800,'Về thôi về thôi! 🏃💨']};
function closeAlert(done){
  const k=alertKey;
  if(!k)return;
  $alert.hidden=true;alertKey=null;
  if(!done&&k==='custom'&&note!=null)moreDue[note]=Date.now()+300000;
  else if(!done&&RKEYS.includes(k))due[k]=Date.now()+300000; // snooze 5 minutes
  note=null;
  if(done){const [anim,ms,line]=DONE[k]||[];if(anim)playAnim(anim,ms);
    say('pet',line||`Giỏi quá ${who()}! 💖`,{force:true,ms:2600});if(k==='water')effect('star',KMAP.Space);}
  else if(k==='off'||k==='soon'){say('pet','Tư bản lại thắng rồi… 😢',{force:true,ms:2500});}
}
document.getElementById('adone').addEventListener('click',()=>upd?installUpdate():closeAlert(true));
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
  if(!$alert.hidden){setTimeout(()=>showUpdate(ver),60000);return;} // after the current card
  upd=ver;
  document.getElementById('aicon').innerHTML=KZGlyph.icon('upgrade',Math.round(innerWidth*.12));document.getElementById('atitle').textContent=`Có bản mới v${ver}!`;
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
  if(!$alert.hidden)return;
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
