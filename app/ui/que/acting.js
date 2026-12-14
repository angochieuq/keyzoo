// One score for the ink pet and plush rig. Targets use plush coordinates,
// with +Y up. The keyboard renderer projects these onto its drawing plane.
const KZAct=(()=>{
  const {sin,cos,PI}=Math;
  const ease=(x,a,b)=>{
    const k=Math.max(0,Math.min(1,(x-a)/(b-a)));
    return k*k*(3-2*k);
  };
  const length={wave:2210,dance:2970,direct:2320,debug:2570,rush:2410,sketch:2760,count:2860,salute:2540,cheer:2490,doze:3260};
  function sample(act,u,event){
    if(!act||u<=0||u>=1)return null;
    const w=ease(u,0,.16)*(1-ease(u,.81,1));
    const p=u*2*PI,fail=event==='bs',win=event==='catch'||event==='enter';
    const a={w,yaw:0,roll:0,nod:0,lift:0,eyes:0,hand:1,goals:[null,null]};
    const left=(x,y,z=1.17)=>a.goals[0]=[x,y,z];
    const right=(x,y,z=1.17)=>a.goals[1]=[x,y,z];
    const both=(x,y,z)=>{left(-x,y,z);right(x,y,z);};
    function keys(list,n){
      const beat=Math.floor((u-.1)*n/.72);
      if(beat>=0&&beat<n)a.key=list[beat%list.length];
    }
    switch(act){
      case 'wave':{
        const sway=sin(3*p);
        right(.89+.258*sway,1.88+.12*cos(6*p),1.08);
        left(-.65,.625,1.09);
        a.roll=-.18+.074*sway;a.yaw=.26;a.lift=.127;a.nod=.13*cos(3*p);
        break;
      }
      case 'dance':{
        const beat=sin(p*4),step=sin(p*2);
        left(-.96+.157*beat,1.31+.55*step,.999);
        right(.96+.157*beat,1.31-.55*step,.999);
        a.roll=.272*step;a.lift=.147*(1-beat);a.yaw=.61*step;a.nod=.13*cos(4*p);
        break;
      }
      case 'direct':{
        const order=ease(u,.21,.35)-ease(u,.63,.81);
        right(.74+.53*order,1.24+.28*order+.09*sin(3*p),1.08-.18*order);
        left(-.46,.91,.94);
        a.yaw=.66*order;a.roll=-.11;a.nod=-.14+.28*ease(u,.43,.57)*sin(3*p);a.lift=.097;
        break;
      }
      case 'debug':{
        const answer=ease(u,.58,.73);
        left(-.93,1.84-.96*answer,.82);
        right(.93+.145*answer,1.84+.32*answer,.82);
        a.roll=.143*sin(p*3)*(1-answer)-.158*answer;
        a.nod=.24-.5*answer;a.yaw=.46*cos(p*3)*(1-answer);a.lift=.149*answer;
        a.eyes=.74*(1-answer);break;
      }
      case 'rush':{
        const hit=sin(9*p),run=1-ease(u,.68,.84);
        a.nod=.322*run-.15;a.roll=hit*.076*run;a.lift=-.164*run+.087;
        a.yaw=.491*sin(p*4)*run;a.eyes=.75*(1-run);
        keys(['KeyD','KeyK','KeyR','KeyJ','KeyS','KeyL'],16);
        if(event==='catch')right(.96,1.1+.15*hit);
        break;
      }
      case 'sketch':{
        const angle=(ease(u,.09,.84)*2-.5)*PI;
        right(.525+.417*cos(angle),1.144+.357*sin(angle),1.381);
        left(-.67,1,.916);
        a.yaw=.36+.45*cos(angle);a.roll=.26*cos(angle);a.nod=-.16*sin(angle);
        break;
      }
      case 'count':{
        const tick=sin(5*p),verify=ease(u,.62,.69);
        a.yaw=.63*sin(2*p)*(1-verify);a.nod=.13+verify*.186*tick;
        a.roll=.073*sin(2*p);left(-.76,1.015+.057*tick,.952);
        keys(['Digit7','Digit9','Digit8','Digit0'],5);
        if(verify||event==='catch')right(.495,.68+verify*(.411+.118*tick));
        break;
      }
      case 'salute':{
        const scan=ease(u,.234,.452)-ease(u,.61,.792);
        right(.925,2.05+.064*sin(p),.997);left(-.666,.687,.94);
        a.yaw=.92-1.92*scan;a.nod=-.127+.18*sin(p*2);a.lift=.066;break;
      }
      case 'cheer':{
        const clap=ease(u,.32,.48),beat=.5+.5*cos(5*p);
        both(1.15*(1-clap)+(.211+.54*beat)*clap,1.83-.817*clap+.113*beat,1+.18*clap);
        a.lift=.148*beat;a.roll=.18*sin(p*3);a.nod=-.13;a.eyes=.74;break;
      }
      case 'doze':{
        const stretch=ease(u,.534,.743);
        right(.711+.435*stretch,1.313+.487*stretch,.976);
        left(-.52-.63*stretch,.568+1.232*stretch,1.071);
        a.roll=-.312+.28*stretch;a.nod=.197+.097*sin(2*p)-.366*stretch;
        a.eyes=.94*(1-stretch);a.lift=-.115+.237*stretch;break;
      }
    }
    if(fail){a.yaw+=.42*sin(3*p);a.nod+=.14;a.eyes=Math.max(.85,a.eyes);}
    if(win){a.lift+=.077*(1-cos(2*p));a.nod-=.1*sin(p*3);}
    if(event==='pet')a.roll+=.115*sin(p*2);
    return a;
  }
  const actions={wave:'wave',dance:'dance',pet:'cheer',drag:'debug',bs:'debug',fast:'rush',idle:'doze',enter:'direct',
    save:'salute',copy:'sketch',paste:'count',greet:'salute'};
  function catchPose(t){
    return t>7.54&&t<9.94?sample('cheer',(t-7.54)/2.4,'catch'):null;
  }
  function director(){
    let animal,act,started=-Infinity,next=0,event='',lastKey=-Infinity,beat;
    function play(kind,ms){
      if(!actions[kind])return;
      if(!['pet','drag','wave','dance'].includes(kind)&&ms-started<(length[act]||0)+400)return;
      act=actions[kind];event=kind;started=ms;next=ms+36000;beat=undefined;
    }
    function select(pet,ms){
      if(animal===pet)return;
      animal=pet;started=-Infinity;next=ms+36000;lastKey=-Infinity;
    }
    function frame(ms,face){
      if(face==='sleepy')return null;
      if(ms>=next&&ms-lastKey>7800)play('idle',ms);
      if(!act)return null;
      const a=sample(act,(ms-started)/length[act],event);
      if(!a)return null;
      if(ms-lastKey<320){a.goals=[null,null];a.key=null;}
      if(a.key===beat)a.key=null;
      else beat=a.key;
      return a;
    }
    return {select,play,frame,key(ms){lastKey=ms;}};
  }
  function pose3D(model,a){
    if(!a)return;
    const head=model.head;
    head.rotation.y+=a.w*a.yaw*.37;
    head.rotation.z+=a.w*a.roll;
    head.rotation.x+=a.w*a.nod;
    head.position.y+=a.w*a.lift;
  }
  function hands3D(hands,a,pond=false){
    if(!a)return;
    for(let i=pond?1:0;i<2;i++){
      const target=a.goals[i];if(!target)continue;
      const p=hands[i],w=a.w;
      p.x+=(target[0]-p.x)*w;p.y+=(target[1]-p.y)*w;p.z+=(target[2]-p.z)*w;
    }
  }
  function hands2D(hands,a,pond=false){
    if(!a)return;
    for(let i=pond?1:0;i<2;i++){
      const goal=a.goals[i];if(!goal)continue;
      const hand=hands[i];
      hand[0]+=(goal[0]*55-5-hand[0])*a.w;
      hand[1]+=(108-goal[1]*47-hand[1])*a.w;
    }
  }
  // A native move can take over pointer capture. Keep a short fallback
  // after the last move for platforms that swallow the release event.
  function drag(win,react){
    let held=false,settled,angry;
    function release(){
      if(!held)return;
      held=false;clearTimeout(settled);clearTimeout(angry);
      react('cry',1550);
    }
    function moved(){
      if(!held)return;
      clearTimeout(settled);settled=setTimeout(release,780);
    }
    win.onMoved?.(moved).catch(()=>{});
    window.addEventListener('mouseup',release);
    return ()=>{
      if(held)return;
      held=true;react('surprised',360);
      angry=setTimeout(()=>react('grumpy',60000),330);
      moved();win.startDragging().catch(release);
    };
  }
  return {director,sample,catchPose,pose3D,hands2D,hands3D,drag};
})();
if(typeof module!=='undefined')module.exports=KZAct;
