// Illustrated water, shorelines and fishing rig. One 500x292 design space
// lets the keyboard characters use the same gestures on every map.
function makeInkPond(canvas,id,palette){
  const c=canvas.getContext('2d',{willReadFrequently:true});
  const {path,oval,dot,stroke,at,box,clip}=InkZoo.pen(c);
  const {sin,cos,PI}=Math;
  const ink='#422932',paper='#fff3d1',honey='#ffbe41',leaf='#61bc57',red='#f95748',jade='#237760';
  const colors={rain:['#97d7f8','#497fc7'],puddle:['#a2dd9b','#248e8a'],lotus:['#f2aec8','#875aaf'],river:['#ffce6a','#d96c35'],
    croc:['#7dc281','#24574f'],onsen:['#56ead9','#087dbe'],sea:['#64c8ff','#1748af'],cold:['#ebfeff','#50b4e8'],deep:['#3a437e','#181a46']};
  let catchPoint;
  let zone='rain',wear={},rod=1,loot,weather,night;
  const info=InkZoo.pet;
  const art=(...args)=>InkZoo.art(c,...args);
  function tuft(x,y,k=1){
    at(x,y,0,k,k,()=>path('M0 0Q-2-24-20-32Q-5-30 5-18Q0-34 10-44Q17-31 15-19Q24-37 34-29Q20-19 20 1Z',leaf,ink,2.6));
  }
  function lily(x,y,k,t,flower=true){
    at(x,y+2*sin(t+x),.05*sin(t+y),k,k,()=>{
      oval(0,0,31,10,'#4cc16b',ink,2.2);
      stroke('M0 0L26-6M0 0L-12 8','#19865e',2);
      if(flower){
        for(let i=-2;i<=2;i++)oval(i*7,-8-9*cos(i*.7),6,14,i%2?'#f37398':'#ffb8cf',ink,2,i*.512);
        oval(0,-10,9,4,honey,ink,2);
      }
    });
  }
  function lamp(x,y,k,t){
    at(x,y,.087*sin(t*2.3+x),k,k,()=>{
      stroke('M0 0V13',ink,3);box(-7,12,14,36,4,honey,ink,1.9);
      oval(0,30,17,16,red,ink,2.1);oval(0,30,8,16,'#ff8841',ink,1.6);box(-2,48,4,15,2,honey,ink,1.5);
    });
  }
  function shore(t){
    const sky=colors[zone];
    const water=path('M-300 123Q-80 106 143 125T800 125V600H-300Z',null,'#3b284578',2);
    const fill=c.createLinearGradient(0,116,0,300);
    fill.addColorStop(0,sky[0]);fill.addColorStop(1,sky[1]);
    c.fillStyle=fill;c.fill(water);
    clip(water,()=>{
      for(let i=0;i<48;i++){
        const x=(i*157.7)%565-28+8*cos(t*1.26+i),y=132+(i*68.339)%172;
        oval(x,y,5+10*(1+sin(t*.693+i)),1.5,i%5?'#ffffff48':'#29367727',null);
      }
      if(night){c.fillStyle='#29227221';c.fillRect(-300,100,1100,380);}
      oval(371,182,157,28,'#22345641',null);
      if(zone==='rain'||weather==='rain'||weather==='storm'){
        for(let i=0;i<11;i++){
          const k=(t*.727+i*.574)%1;
          oval(14+i*49,151+(i*73)%139,21*k,6*k,null,'rgba(255,255,255,'+(.77-.76*k)+')',1.8);
        }
      }
    });
    switch(zone){
      case 'rain':
        at(68+13*sin(t),155+3*cos(2*t),.071*sin(t),1,1,()=>{
          path('M-32-7L-13 8H15L31-8L-2-1Z',red,ink,2);
          path('M-18-4L0-23L16-4L0-1Z',paper,ink,2);
          stroke('M0-22V-2',ink,1.7);
        });
        box(239,151,318,67,13,'#7179a0');box(238,137,330,52,11,'#c7c8df');
        stroke('M271 138L249 188M347 138L337 188M422 138L430 188M241 163H530','#827593',2);
        for(let i=0;i<3;i++)oval(280+i*31,202,8,3,'#b5c7e5',null);
        tuft(3,145,.72);tuft(464,264,.84);
        break;
      case 'puddle':
        for(let i=0;i<2;i++)box(244+196*i,154,16,67,6,'#884e31');
        for(let i=0;i<5;i++){
          box(225+sin(i)*4,126+13*i,312,17,5,i%2?'#dc8552':'#ffb973');
          stroke('M256 '+(134+i*13)+'q22 -3 39 1','#b16944',1.9);
        }
        path('M449 143V50Q448 44 439 44H397',null,ink,6);lamp(412,45,1.06,t);
        for(let i=0;i<3;i++){
          const x=87-i*36+15*sin(.968*t),y=138+2*sin(2*t+i);
          at(x,y,.068*sin(2.2*t),i?.61:.958,i?.61:.958,()=>{
            oval(0,0,19,10,paper,ink,2);dot(12,-12,11,paper,ink,2);dot(15,-14,2,ink);oval(23,-9,5,2,honey,ink,1.3);
            oval(-6,0,9,5,honey,ink,1.3);
          });
        }
        tuft(0,144,.82);tuft(455,294,1.42);lily(35,260,.71,t,false);tuft(21,274,.96);
        break;
      case 'lotus':
        path('M-20 140Q64 61 174 123L171 132Q62 98-18 152Z','#bd4355');
        stroke('M-15 118Q63 44 167 106','#9b3645',4);
        for(let i=0;i<6;i++)box(i*30,71+(i-2.3)**2*3.64,5,34,2,red,ink,1.7);
        for(const x of [22,456]){stroke('M'+x+' 145v-90',ink,4);lamp(x+12,42,.826,t);}
        path('M211 153Q216 235 358 232Q474 230 482 153Z','#b45c39');
        for(let i=0;i<4;i++)stroke('M'+(218+i*5)+' '+(167+i*12)+'Q343 '+(212+i*12)+' '+(475-i*5)+' '+(167+i*12),'#ffbc58',3);
        oval(346,155,136,41,'#efb04e');oval(346,154,128,33,'#fac777');
        for(let i=0;i<18;i++)stroke('M'+(217+i*15)+' '+(167+28*sin(i*PI/17))+'l3-7',ink,2.3);
        for(const [x,y,z] of [[29,171,1.08],[70,183,.56],[26,267,1.37],[455,258,1.08],[482,164,.87],[404,277,.58]])lily(x,y,z,t);
        break;
      case 'river':
        for(let i=0;i<3;i++){
          const x=28+i*59+sin(t*.74+i)*4;
          at(x,124-i*7,0,.736-i*.1,.736-i*.1,()=>{
            box(-34,-43,68,48,3,'#ffe0a0',ink,2);
            for(let k=-2;k<=2;k++)box(k*17-8,-60,19,30,5,(k+i)%2?red:paper,ink,2);
            box(-42,0,85,14,5,'#884834');box(-13,-22,26,23,3,'#3d4258');
          });
        }
        stroke('M3 45Q115 83 212 29',ink,2);for(let i=0;i<6;i++)lamp(i*34+10,47+14*sin(i*.81)-i,.464,t);
        path('M192 120Q257 179 483 128L514 101L493 181Q474 225 297 219Q208 211 192 120Z',jade);
        stroke('M209 162Q261 223 488 170',honey,10);stroke('M209 155Q261 213 488 163',red,6);
        oval(351,154,130,32,'#ffbb52');
        for(let i=0;i<7;i++)dot(419+13*(i%4),150-14*Math.floor(i/4),11,i%3?honey:leaf,ink,2);
        box(401,150,83,28,8,'#94543a');stroke('M409 155H479M411 169H474',honey,3);
        stroke('M460 138V49',ink,6);
        for(let i=-2;i<=2;i++)box(434+22*i,26,24,36,8,i%2?red:paper,ink,2);
        lamp(406,54,.721,t);
        break;

      case 'croc':
        for(let i=0;i<5;i++){
          box(224,129+13*i,296,21,9,i%2?'#bc9b48':'#ead06d');
          oval(234,140+13*i,9,10,'#ffd48b',ink,2);
        }
        for(const x of [256,438])stroke('M'+x+' 132l-7 67','#554237',7);
        for(const x of [28,477]){
          stroke('M'+x+' 155q-18 -28 3 -75m-2 34l19 -34m-19 21l-18 -13','#6b4741',9);
          for(let j=-1;j<2;j++)dot(x+j*25,70+12*j*j,28,j===0?leaf:jade,ink,2.7);
          tuft(x,161);
        }
        at(96+17*sin(t*.6),148+2*sin(t*1.9),0,1,1,()=>{
          oval(0,0,48,12,'#97ce4d');
          for(const x of [-24,-7]){dot(x,-10,10,'#97ce4d',ink,2);dot(x+2,-11,4,ink);}
          stroke('M32-2l2-3M39 0l2-2M-10 4H43',ink,2);
          for(let j=0;j<4;j++)path('M'+(5+j*10)+' 4l4 6 4-6Z',paper,ink,1);
        });
        lily(440,240,1,t,false);lily(37,246,.75,t,false);
        break;
      case 'onsen':
        path('M218 163Q271 119 343 137Q404 99 533 122V225Q423 268 369 224Q188 206 218 163Z','#ffce74');
        stroke('M236 184Q380 211 408 220T516 201',paper,5);
        for(const [x,y] of [[33,161],[446,165],[469,278]]){
          stroke('M'+x+' '+y+'v-53m0 28q-23 0-23-16m23 1q18 0 18-21',ink,14);
          stroke('M'+x+' '+y+'v-53m0 28q-23 0-23-16m23 1q18 0 18-21','#fc736a',9);
          tuft(x+12,y+7,.755);
          at(x-23,y+24,sin(t)*.08,1,1,()=>path('M0-20L6-6L22-5L10 5L13 19L0 11L-12 18L-9 4L-21-6L-6-6Z',red,ink,2));
        }
        for(let i=0;i<9;i++)dot(380+11*i,183+11*sin(i*5),2.5,'#b47641');
        break;
      case 'sea':
        path('M194 119L240 145L528 131L475 219H287Q234 218 194 119Z',paper);
        stroke('M216 154Q250 210 489 181',red,12);
        stroke('M207 132Q230 165 510 148','#804237',10);
        stroke('M430 144V25',ink,6);
        path('M426 24L382 129H426Z',paper);path('M437 35L502 128H437Z',red);
        dot(433,173,27,paper,ink,3);dot(433,173,14,'#5d87ad',ink,3);
        for(let i=0;i<4;i++)at(433,173,i*PI/2,1,1,()=>box(-6,15,12,11,1,red,null));
        path('M10 124L22 56H44L56 124Z',paper);box(16,78,34,16,2,red);
        box(18,36,30,22,2,honey);path('M13 37L32 18L54 37Z',red);oval(30,124,41,11,'#887c84');
        for(let i=0;i<3;i++)at(78+i*35,89-14*i+4*sin(t+i),0,1,1,()=>stroke('M-12 0Q-5-4 0 6Q6 -5 12 0',ink,2.3));
        break;
      case 'cold':
        path('M202 171L242 126L364 119L455 140L486 177L450 226L310 231L234 214Z','#65cbe7');
        path('M202 171L242 126L364 119L455 140L486 177L432 200L315 211Z',paper);
        stroke('M367 206L386 190L367 186L388 175M234 185L253 180L242 169','#69bee6',3);
        path('M-3 128L58 41L73 76L93 53L154 126Z','#a2e7ff');
        path('M43 65L58 41L74 77L61 67Z',paper,ink,2);
        for(const x of [54,430]){
          oval(x,167,44,11,'#f9fdff',ink,2);
          oval(x,145,19,25,'#293957');oval(x,151,13,15,paper,null);
          dot(x-6,136,2.4,paper);dot(x+6,136,2.4,paper);oval(x,141,6,3,honey,null);
        }
        for(let i=0;i<32;i++)dot(12+(i*157)%495,49+(i*76+t*23)%224,2+i%2,'#fffeedda');
        break;
      case 'deep':
        const glow='#60fff1';
        box(230,124,270,98,49,'#453e6a');box(211,145,286,58,29,'#7462a6');
        stroke('M252 194H446',glow,4);
        for(let i=0;i<5;i++)dot(265+i*41,207,10,glow,ink,3);
        stroke('M413 145V75L432 56H455',ink,20);stroke('M413 145V75L432 56H455','#ba98e1',13);
        box(442,39,21,34,8,glow);
        for(const [x,y,k] of [[56,141,1.3],[151,114,.87],[432,257,.88],[20,259,.66]]){
          at(x,y+6*sin(t*1.5+x),0,k,k,()=>{
            for(let i=-1;i<2;i++)stroke('M'+(i*10)+' 0q-11 13 1 20t-1 17',glow,3.5);
            path('M-26 0C-26-49 26-49 26 0Q0 10-26 0Z','#ee93fd',glow,2);
            dot(-7,-13,3,ink);dot(7,-13,3,ink);
          });
        }
        break;
    }
  }
  const ease=(a,b,n)=>{const x=Math.max(0,Math.min(1,(n-a)/(b-a)));return x*x*(3-2*x);};
  function draw(t,phase,now,weatherNow,isNight,expression){
    const time=now/1000,w=canvas.width,h=canvas.height;
    c.resetTransform();c.clearRect(0,0,w,h);
    const zoom=Math.min(w/500,h/292);
    c.setTransform(zoom,0,0,zoom,w/2-250*zoom,h/2-146*zoom);
    c.lineJoin=c.lineCap='round';
    shore(time);
    const pull=ease(4.7,5.42,t),toss=ease(.83,1.62,t),strike=ease(4,4.55,t)-pull;
    const land=ease(5.9,7.6,t),stow=ease(8.99,9.97,t);
    const jump=sin(PI*ease(5.07,5.73,t)),joy=land-stow;
    const angle=.44+.84*sin(PI*ease(0,1.6,t))-.23*strike+.57*pull-.46*stow+.024*sin(time*2.3);
    const x=313+8*pull,y=101-jump*12,k=.728;
    const hx=x-42+9*pull,hy=y+54-9*pull+strike*4;
    const tx=hx-163*cos(angle),ty=hy-144*sin(angle)+14*strike;
    const fly=ease(1.24,2.35,t),swim=4*sin(time*2.61);
    const fx=tx+(101+swim-tx)*fly+60*land,fy=ty+63+(223+3*sin(time*3.2)+strike*13-ty-63)*fly-77*land-81*sin(PI*ease(1.06,2.37,t));
    const xx=fx+(68-fx)*stow,yy=fy+(30-fy)*stow-65*sin(PI*stow);
    if(fly>.95&&land<.16){
      for(let i=0;i<3;i++){
        const v=(time*.716+i/3)%1;
        oval(fx,fy,8+40*v,2+9*v,null,'rgba(255,255,255,'+(1-v)+')',2);
      }
      if(strike>.4)at(fx+23,fy-42+swim,.22,1,1,()=>{
        box(-5,-19,10,25,4,honey,ink,2.6);dot(0,14,6,honey,ink,2.6);
      });
    }
    stroke('M'+tx+' '+ty+'Q'+(tx+10)+' '+((ty+yy)*.5+6)+' '+xx+' '+yy,'#3e314c',1.65);
    if(t<6.41){
      at(fx,fy,.172*sin(3*time),1,1,()=>{
        box(-2,-36,4,43,2,red,ink,1.6);oval(0,-10,8,13,paper,ink,2);
        path('M-7-12Q0-35 7-12Z',red,ink,1.6);
      });
    }else{
      const r=(27+56*ease(6.4,7.2,t))*(1-.93*stow);
      catchPoint=[.5+(xx-250)*zoom/w,.5+(yy+6-146)*zoom/h];
      at(xx,yy+6,.17*sin(time*6.3),1,1,()=>{
        dot(0,0,r*.474,'#fff8dcd9','#fff0ad',2);
        if(loot)art('catch',loot.id,0,0,r);
      });
      for(let i=0;i<5;i++){
        const a=i*PI*.4+time*.82;
        at(xx+r*.61*cos(a),yy+r*.61*sin(a),a,.8+sin(a)*.2,.8,()=>path('M0-10L3-3L8 0L3 3L0 10L-3 3L-8 0L-3-3Z',honey,paper,1.4));
      }
    }
    oval(320,184,50,7,'#4b243248',null);
    const grip=[(hx-x)/k,(hy-y)/k];
    const act=KZAct.catchPose(t);
    const hands=[[grip[0]-9*cos(angle),grip[1]-9*sin(angle)],[grip[0]+37*cos(angle),grip[1]+37*sin(angle)]];
    KZAct.hands2D(hands,act,true);
    at(x,y,0,k,k,()=>info(c,id,{...palette,act,expression,look:wear,t:time,gaze:-.73,lookY:.35,fishing:true,joy,
      blink:time%4.2<.13,lean:.12*strike-.08*jump,point:grip,hands,
      keyboard:()=>{
        at(-x/k,-y/k,0,1/k,1/k,()=>{
          const d='M'+hx+' '+hy+'Q'+(tx+(hx-tx)*.36)+' '+(ty-18+11*toss-15*strike)+' '+tx+' '+ty;
          stroke(d,ink,7);stroke(d,['#ffb955','#67c9af','#c590d9','#fc744b','#91cb46','#51bdf5','#fa8a78','#d4f6ff','#f5c337','#46ffe3'][rod-1],3.5);
          at(hx,hy,angle,1,1,()=>{
            box(-6,-5,48,11,4,'#974933',ink,2);box(31,-6,9,14,2,honey,ink,2);
            dot(15,12,10,honey,ink,2.6);dot(15,12,4,ink);
          });
        });
      }
    }));
  }
  function fit(){
    const ratio=Math.min(2,Math.max(1,devicePixelRatio*1.5),1400/Math.max(1,innerWidth));
    canvas.width=innerWidth*ratio;canvas.height=innerHeight*ratio;
  }
  return {draw,fit,fishCenter:()=>catchPoint,hit:(x,y)=>c.getImageData(x,y,1,1).data[3]>96,
    sync(s,place,sky,dark){zone=place.id;wear=KZStyle.resolve(s.wear,KZStyle.read(id));rod=s.rod;weather=sky;night=dark;},
    setCatch(item){loot=item;}};
}
