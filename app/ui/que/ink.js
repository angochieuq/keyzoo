// The illustrated edition uses native canvas paths at any desktop scale.
// The origin of each character is the centre of its head. Hands and rod
// are in that same coordinate system, independently of how the head tilts.
const InkZoo=(()=>{
  const ink='#422932',honey='#ffba36',milk='#fff0cd',white='#fffaf3',rose='#ff9290',red='#e85243',jade='#278a73',teal='#47e1c3',dark='#2c3049';
  const paints={
    ty:['#a09bc6','#ffeec3','#ef92a1'],suu:['#6688a3','#bbdcdb','#44455b'],dan:['#ff9636',milk,'#ffe1a3'],mao:[white,'#ef903d',milk],
    thin:['#2abe98','#ffe08c','#43c7a0'],ty2:['#96d64d','#ffef9c','#559d42'],ngo:['#b9663e','#fdd39d','#583235'],mui:['#ffefd9','#f8dba9','#794635'],
    than:['#995334','#ffc991','#ffca92'],dau:[white,'#ffeab0','#ffd367'],tuat:['#f89a43',milk,milk],hoi:['#ffadb3','#ffddca','#a75465'],
    panda:[white,'#33334a','#393348'],capy:['#ac643b','#824731','#89422e'],tho:[white,'#ffc2c1',white],cao:['#f57423',milk,'#553036'],
    canhcut:['#293a59',white,'#263754'],ech:['#76df85','#fff8b4','#59be6c'],rua:['#6adcaa','#ffea9f','#4fbe8c'],raica:['#ad6439',milk,'#7f3c2b'],
    hama:['#a68bca','#d3acdb','#8666a3'],gautrucdo:['#e96130',milk,'#553033'],luoi:['#c8915d','#ffe6bc','#8a5135'],
    voi:['#89c4ee','#f8a7ac','#70a2d8'],tuanloc:['#d4864b','#ffe7c1','#754436'],gian:['#91503a','#ed9b4d','#643335'],
    thanlan:['#40c9ac','#ffec91','#279d86'],vit:['#ffdc59','#fff5bc','#ffbc36'],aq:['#fff0d7','#2d2342','#ffdcb9']
  };
  const ids=Object.keys(paints),{sin,cos,PI}=Math,each=fn=>{fn(-1);fn(1)};
  const cache=new Map();
  function sprite(path){
    const src=path.href;
    if(!cache.has(src)){const i=new Image();i.src=src;cache.set(src,i);}
    return cache.get(src);
  }
  const base=new URL('../art/zoo/',document.currentScript?.src||'http://localhost/que/ink.js');
  function art(c,kind,id,x,y,w,h=w){
    const a=sprite(new URL(kind+'/'+id+'.webp',base));
    if(a.naturalWidth)c.drawImage(a,x-w/2,y-h/2,w,h);
  }
  function pen(c){
    c.lineJoin='round';c.lineCap='round';
    function paint(p,f,l=ink,w=3.4){
      if(f){c.fillStyle=f;c.fill(p);}
      if(l&&w>0){c.strokeStyle=l;c.lineWidth=w;c.stroke(p);}
      return p;
    }
    const path=(d,...a)=>paint(new Path2D(d),...a);
    function oval(x,y,w,h,f,l,z,angle=0){
      const p=new Path2D();p.ellipse(x,y,w,h,angle,0,2*PI);
      return paint(p,f,l,z);
    }
    const dot=(x,y,r,f,l=null,w=3)=>oval(x,y,r,r,f,l,w);
    const stroke=(d,f=ink,w=3.2)=>path(d,null,f,w);
    function at(x,y,rot,sx,sy,fn){c.save();c.translate(x,y);c.rotate(rot);c.scale(sx,sy);fn();c.restore();}
    function box(x,y,w,h,r,f,l,z){const p=new Path2D();p.roundRect(x,y,w,h,r);return paint(p,f,l,z);}
    function clip(p,fn){c.save();c.clip(p);fn();c.restore();}
    function rim(p,f,y=7){
      paint(p,f,null);clip(p,()=>{c.save();c.translate(0,-y);paint(p,null,'#61294122',y*2);c.restore();});
      paint(p,null);
    }
    return {path,oval,dot,stroke,at,box,clip,rim,paint};
  }
  function pet(c,id,opt={}){
    const {path,oval,dot,stroke,at,box,clip,rim,paint}=pen(c);
    if(opt.look)opt={...opt,...opt.look};
    const reaction=KZStyle.reactions[opt.expression];
    if(reaction)opt={...opt,expression:'',mood:reaction,blink:false,joy:Math.min(opt.joy||0,.43)};
    const accessory=(piece,x,y,angle=0,scale=1,o={})=>at(x,y,angle,scale,scale,()=>InkAccessories.paint(c,piece,o));
    const {t=0,gaze=0,blink=false,joy=0,tap=0,lean=0,wear={},fishing=false,grip,lookY=0}=opt;
    const is=(...a)=>a.includes(id);
    const [base,mark,feet]=paints[id]||paints.mao;
    const tint=opt.fur==='rainbow'?'hsl('+t*39+' 79% 73%)':opt.fur;
    const fur=is('cao')&&joy>.4?white:tint||base;
    const identity=InkIdentity.draw(c,id,opt);
    const tone=InkIdentity.collar(opt.gender)||opt.collar;
    const scarf=tone==='rainbow'?InkIdentity.stripe(c,-32,32):tone||(is('panda','vit','tuanloc')?red:jade);
    const bird=is('canhcut','vit','dau'), hoof=is('suu','mui','ngo','tuanloc','hoi');
    const turn=fishing?1:opt.hands ? .42 : .5;
    const motion=opt.act,weight=motion?.w||0;
    const faceX=(motion?.yaw||0)*weight*9-(is('ech')?6:is('aq')?13:21)*turn;
    const bob=sin(t*2.3),side=-10*turn,dy=bob*1.55-joy*4+tap*1.75-weight*(motion?.lift||0)*47+weight*(motion?.nod||0)*24;
    const hands=opt.hands||(bird?[[-49,89],[49,93]]:[[-39,83],[25,86]]);
    const pair=fn=>each(s=>at(0,0,0,s,1,()=>fn(s)));
    const twig=(d,color,w)=>{stroke(d,ink,w+6);stroke(d,color,w);};
    function leaf(x,y,a,h=24,f='#69be47'){
      at(x,y,a,h/24,h/24,()=>{
        path('M0 0Q-15-15 0-26Q15-14 0 0Z',f,ink,2.7);
        stroke('M0 0V-16','#2d7843',1.7);
      });
    }
    function sprout(y){stroke('M0 '+y+'v-9',ink,3);leaf(0,y-8,-1.12,20);leaf(0,y-8,.904,23,'#96d941');}
    function carrot(){
      path('M-14 4Q-17-10 0-10Q18-11 15 7Q11 33 3 54Q0 61-4 54Q-12 32-14 4Z','#ff8722');
      stroke('M-13 9h9M12 20H4M-8 33h5','#cb4c19',2.6);
      for(let i=-1;i<=1;i++)leaf(0,-8,i*.691,i?22:27,i?'#62b93d':'#359354');
    }
    // The parts behind the body move with their own timing.
    at(0,71,.062*sin(t*2.2)+.129*joy*sin(13*t),1,1,()=>{
      if(is('cao','gautrucdo')){
        const p=path('M26 12C81 29 49-32 100-65C83-29 135 46 33 31Z',fur);
        clip(p,()=>{
          if(is('gautrucdo')){for(let i=0;i<4;i++)stroke('M52 '+(21-i*22)+'l53 18','#a03726',10);}
          else path('M49-84H124V-19L93-12L81-24L65-20Z',mark,null);
        });paint(p,null);
      }else if(is('tuat')){
        const brush=path('M24 22C50 48 100 35 90-5C87-34 45-36 47-12Q48 4 65 0Q68 19 31 4Z',fur);
        clip(brush,()=>path('M35-26H70L78-14L69-13L73 4L40 8Z',mark,null));
        paint(brush,null);
      }else if(is('thanlan')){
        twig('M29 17Q90 51 96 4C101-29 67-29 67-7Q69 6 80-1',fur,14);
        stroke('M49 20l-2 10M62 22l-1 10M73 20l2 10M86 14l5 7',jade,3);
      }else if(is('dan')){
        twig('M29 11C64 40 96 10 84-21Q80-34 68-32',fur,14);
        stroke('M52 16l2 13M69 12l6 10M78-1l13 1M76-16l12-4M72-31l-4-1',ink,6);
      }else if(is('ngo')){
        path('M27-1Q57-29 76 5Q79 22 90 24Q65 41 47 17Z',feet);
        stroke('M51 0Q61 19 72 19','#a67256',3);
      }else if(is('raica')){
        path('M21 5Q58 23 99-3C95 31 44 43 24 28Z',fur);
        stroke('M55 26Q71 24 79 17',feet,3);
      }else if(is('mao','ty','than','hoi')){
        twig(is('hoi')?'M25 21Q73 35 72 3C72-12 50-7 56 5Q65 14 78-4':'M24 17C84 57 110-16 80-17C59-19 53 5 73 4',is('ty')?rose:fur,is('hoi','ty')?6:13);
      }else if(is('dau'))for(let i=0;i<3;i++)at(33,7-i*6,.41-i*.424,1,1,()=>{
        path('M-3 6C5-20 40-28 52-11C28-12 37 26 3 22Z',[jade,'#35bfa7','#33789a'][i],ink,3);
      });
      else if(is('thin')){twig('M20 12Q102 51 91-31',fur,21);path('M91-23Q67-38 92-55L95-43L104-49Q110-28 91-23',honey);}
    });
    if(is('rua')){
      oval(0,64,66,51,'#ffbd61');const shell=oval(0,64,60,48,'#327359');
      clip(shell,()=>pair(()=>{for(let i=0;i<3;i++)at(51,45+i*24,0,1,1,()=>path('M-13-6L0-13L13-6V6L0 13L-13 6Z','#54af5d','#22534a',2));}));
    }
    if(!wear.back&&is('tho'))at(62+tap*2,40,.34+.055*bob,1.27,1.27,carrot);
    if(!wear.back&&is('panda'))at(49,111,.349+.047*bob,1,1,()=>{
      twig('M0 0V-118','#83cd43',11);
      for(let i=0;i<=3;i++)box(-8,-21-28*i,16,6,3,'#5ca74c',ink,2);
      leaf(0,-101,.88,36);leaf(0,-88,1.976,32);leaf(0,-110,-.409,24);
    });
    if(wear.back){
      const cape=['aomua','aochoang'].includes(wear.back);
      at(0,cape?46:57,0,cape?1.32:1,1,()=>InkAccessories.paint(c,wear.back));
    }
    if(is('gian'))pair(()=>{for(let i=0;i<2;i++)twig('M31 '+(53+17*i)+'l'+(23+10*i)+' 8 10 29 8 1',feet,5);});
    // Local Y runs down the folded wing. The primary feather stays on
    // the key or the handle while the shorter feathers fan to the outside.
    function limb(i){
      const s=i?1:-1,far=!i&&fishing;
      const [x,y]=hands[i];
      const ax=s*(bird?35:33)-turn*(i?9:3),ay=(bird?49:54)+2*bob-joy*5;
      const dx=x-ax,dy=y-ay;
      const length=Math.hypot(dx,dy),angle=Math.atan2(-dx,dy);
      if(bird){
        const duck=is('vit'),penguin=is('canhcut');
        const span=(far?.74:1)*(1+tap*.08+joy*.13+.033*bob);
        at(ax,ay,angle,s*span,Math.max(.58,length/44),()=>{
          if(penguin){
            // A tapered swimming flipper with a pale inner edge.
            const flipper=path('M-9-3C4-14 21 2 19 22C18 36 7 51-1 52Q-6 53-7 41C-6 19-19 10-9-3Z',fur);
            clip(flipper,()=>{
              path('M-12-7C-9 2 5 14 1 29Q-2 40-2 54H-20V-6Z','#becde0',null);
              stroke('M5 2Q15 10 13 23','#53678a',3.7);
            });
            paint(flipper,null,ink,3.3);
          }else{
            const warm=duck?'#e79329':'#de9f65',tip=duck?'#ffb832':'#ffdda3';
            const wing=path('M-10-2C1-12 20-6 23 11Q27 26 20 34Q16 39 13 33Q13 45 6 45Q2 45 1 39Q-4 54-12 47Q-16 43-12 32C-9 18-20 8-10-2Z',fur);
            clip(wing,()=>{
              path('M-16 19Q-9 30 1 23Q10 29 17 20L26 16V54H-16Z',tip,null);
              stroke('M1 40Q4 36 5 30M13 35L15 28',warm,2.6);
              if(duck){
                path('M-10 16Q7 27 23 13L24 20Q9 36-12 23Z',white,null);
                path('M-10 14Q7 24 23 11L24 18Q10 30-12 21Z','#257a83',null);
              }else stroke('M-11 17Q-6 24 1 18Q5 26 11 18Q18 21 22 13','#e9bf88',2.4);
              stroke('M-4 2Q4-1 11 6','#ffffffa6',4.3);
            });
            paint(wing,null,ink,3.2);
          }
        });
        return;
      }
      const sleeve=is('panda')?feet:is('aq')?mark:fur;
      const out=s*(fishing?(i?14:-7):10),lift=joy*6;
      const bend='M'+ax+' '+ay+'Q'+((ax+x)/2+out)+' '+((ay+y)/2+7-lift)+' '+x+' '+y;
      twig(bend,sleeve,is('gian')?6:far?15:20);
      at(x,y,angle*.72,far?.85:1,far?.85:1,()=>{
        if(is('gian'))oval(0,0,7,6,feet,ink,3);
        else{
          oval(0,0,hoof?13:12,12,feet,ink,3.1);
          if(!hoof&&!is('aq','voi'))stroke('M-4 10v-4m8 4v-4',ink,1.65);
          if(!hoof)oval(-4,-4,4,2.5,'#ffffff66',null);
        }
      });
    }
    if(fishing&&!is('voi','ty2'))limb(0);
    c.save();c.translate(3*turn,0);
    if(is('ty2')){
      oval(0,94,61,21,feet);oval(0,76,47,23,fur);
      box(-24,19,48,58,18,fur);box(-15,24,30,49,13,mark,null);
    }else{
      const body=oval(0,63,is('aq')?37:46,46,is('aq')?mark:fur);
      clip(body,()=>{
        if(!is('aq','gian'))oval(-17*turn,72,32-4*turn,38,is('canhcut','panda','dan','tuat','tho','raica')?white:mark,null);
        else if(is('gian'))stroke('M-25 45Q0 63 25 45M-23 62Q0 81 23 62',ink,3);
        else {stroke('M-27 42Q0 92 27 42',honey,4);dot(0,73,8,honey,ink,2);stroke('M2 75l6 6',ink,2);}
      });
      if(!is('gian'))pair(s=>{
        c.translate(-12*turn*s,0);c.scale(1-turn*(s<0?.2:.08),1);
        const w=bird?17:16;
        oval(34,100,w,bird?10:15,bird?honey:feet,ink,3.4,-.186);
        if(hoof||bird)stroke('M34 106l0-5',ink,2.4);
        else if(!is('aq'))oval(33,104,7,4,is('ech','rua')?mark:'#f59685',null);
      });
    }
    c.translate(-13*turn,0);
    if(opt.gender||!is('ty2','aq','gian','rua','ech')){
      if(!wear.neck){
        stroke('M-35 35 Q0 64 35 35',ink,16);
        stroke('M-35 35 Q0 64 35 35',is('canhcut')&&!opt.gender?'#27bed4':scarf,10);
        dot(0,55,8,honey,ink,2.9);dot(-2,52,2,white);stroke('M0 59v-3',ink,2.1);
        if(is('canhcut','tuanloc'))at(22,47,-.432,1,1,()=>{box(-7,0,15,30,5,is('canhcut')?'#2fbdd3':red,ink,2.5);stroke('M-5 21H6',white,4);});
      }
    }
    if(wear.neck)accessory(wear.neck,0,55);
    at(0,56,0,1,1,identity.badge);
    c.restore();
    const tilt=-weight*(motion?.roll||0)-.092*turn+.032*sin(2*t)+.07*lean-.088*joy+(is('aq')?-.074:0);
    at(side,dy,tilt,1-.043*turn,1,()=>{
      pair(s=>{
        c.translate(-8*turn*s,0);
        if(s<0)c.scale(1-turn*.11,1-turn*.12);
        if(is('ty','panda','capy','raica','than','dan','hoi','hama','voi')){
          const [x,y,r]=is('voi')?[64,-6,35]:is('ty','than')?[49,-28,25]:is('capy','raica','hama')?[40,-37,12]:[43,-35,18];
          dot(x,y,r,is('panda')?feet:fur,ink,3.7);if(!is('panda'))dot(x,y,r*.687,is('dan','raica','capy','than')?'#784039':rose);
        }
        if(is('ngo')){
          at(34,-37,s*.26,.95,1,()=>{
            path('M-10 7Q-19-14-3-34Q13-20 8 7Z',fur);oval(-2,-10,5,14,'#efab8b',null);
          });
        }
        if(is('mao','tuat','gautrucdo','cao')){
          at(0,-2,.031*bob+.073*tap,1,1,()=>{
            path('M17-34Q34-57 49-59Q57-60 59-20L51-12Z',is('mao')&&s===1?mark:fur);
            path('M31-36Q45-49 49-48L51-27Z',is('cao')?ink:rose,null);
          });
        }
        if(is('tho'))at(26,-31,.106*(s+2)+.082*bob+.18*tap,1,s===1?.86:1,()=>{
          oval(0,-31,14,39,fur);oval(0,-33,7,26,mark,null);
        });
        if(is('suu','mui','tuanloc','thin')){
          if(is('suu'))path('M25-32Q64-29 68-65Q78-21 44-12Z',milk);
          else if(is('mui'))twig('M28-40Q35-69 51-54Q62-40 48-38','#c68550',9);
          else{
            const a=is('thin')?honey:'#965034';
            twig('M26-35Q28-53 47-60L49-75',a,9);
            twig('M35-50L30-66',a,6);twig('M46-61L59-65',a,6);
          }
          path('M41-23Q67-45 76-31Q73-13 49-13Z',fur);
          oval(61,-24,9,4,rose,null,0,-.344);
        }
        if(is('gian')){stroke('M23-35Q47-87 68-52',ink,3.5);dot(68,-52,4,honey,ink,2);}
      });
      const frog=is('ech'),snake=is('ty2','thanlan');
      const outline=is('capy')?'M-61 9Q-60-46-12-47Q53-54 61-2C67 47 21 48-26 40Q-66 37-61 9Z':
        is('hama')?'M-57 4Q-60-47 0-46Q60-47 57 5C78 56-78 56-57 4Z':
        is('ngo')?'M-47-6Q-46-52 0-50Q48-48 47-5L38 22C36 55-36 55-40 22Z':
        is('cao','tuat','gautrucdo')?'M-54-7C-49-63 49-63 54-7L66 9L57 10L63 17Q0 72-63 17L-57 10L-66 9Z':
        is('than')?'M-55-12C-45-62 45-62 55-12Q59 4 48 17C42 55-46 55-49 17Q-60 5-55-12Z':
        frog?'M-61 3Q-65-12-53-21C-55-59-22-61-13-39Q0-42 13-39C22-61 55-59 53-21Q65-12 61 3C59 46-59 46-61 3Z':
        snake?'M-63-1C-61-56 61-56 63-1C64 47-64 47-63-1Z':
        'M-59-2C-58-65 54-67 59-2C69 57-69 57-59-2Z';
      const shape=path(outline,fur);
      function facePlane(){
        c.translate(faceX,turn*2);
        c.scale(1-turn*(frog?.064:.178),1);
      }
      clip(shape,()=>{
        c.save();facePlane();
        if(is('ty','tuat','cao','dan','gautrucdo','raica','tuanloc','ech','vit','ty2','thanlan','rua','thin','hoi'))
          path('M-110-20Q-44 18-18 12Q0 5 18 12Q44 18 110-20V53H-110Z',is('gautrucdo')?milk:mark,null);
        if(is('canhcut','than','luoi'))pair(()=>{oval(18,10,31,35,mark,null);oval(0,22,37,23,mark,null);});
        if(is('mao')){dot(49,-32,35,mark);dot(-48,-29,35,feet===milk?'#553135':feet);}
        if(is('dan'))pair(()=>{path('M0-52H32Q24-14 17-38L6-37L2-24H-2Z M68-23L37-12L62-11L44 0L68-2Z',ink,null);});
        if(is('panda','luoi'))pair(()=>oval(is('panda')?25:36,2,is('panda')?14:24,is('panda')?19:10,is('panda')?mark:feet,null,0,-.704));
        if(is('tuanloc','gautrucdo','tuat','dan'))pair(()=>oval(23,-18,8,4,milk,null,0,.187));
        if(is('tuanloc','rua','thanlan','thin','ty2'))pair(()=>{dot(31,-27,3,mark);dot(39,-21,2,mark);});
        if(is('ngo'))path('M-6-50Q-2-25-12 10H12Q3-31 6-50Z',milk,null);
        if(is('gautrucdo'))pair(()=>path('M60-5Q20 5 33 32L20 43Q14 15 19 9Z',fur,null));
        if(is('luoi'))dot(0,17,15,mark);
        c.restore();
        stroke(outline,'#79332828',13);
      });paint(shape,null);
      if(is('mui'))for(let i=-2;i<=2;i++)dot(i*14,-43+3*i*i,13,milk,ink,2.7);
      if(is('dau')&&!KZStyle.coversCrest(wear.head))path('M-18-45Q-24-62-9-57C-10-73 12-73 10-55Q26-62 20-43Z',red);
      if(is('ngo'))path('M-32-34Q-29-58 7-56L24-50L17-42Q24-31-4-24L-1-34Q-11-25-28-23Z',feet);
      if(is('thin'))pair(()=>{path('M50-15L69-28L63-9L73-8L55 12Z',honey);stroke('M9 14Q37 41 70 10Q78-1 83 6','#b67a2d',3.7);});
      if(is('aq')){
        path('M-57-4L-67-31L-55-30L-61-49L-39-45L-37-65L-16-57L2-73L9-58L32-66L31-53L58-55L52-42L68-39L57-11L42-25L26-17L35-33L3-20L7-32L-23-18L-19-31L-40-18Z',dark);
        path('M-25-49L-4-54L-18-40L0-45L-27-28L-20-41L-32-36Z','#a589f5',null);
        if(!wear.head){
          twig('M55-10L73-53',honey,5);
          pair(()=>{box(46,-23,20,39,9,'#9150eb');box(53,-17,9,27,4,teal,null);});
        }
        dot(49,22,6,honey,ink,2);dot(49,22,2,ink);
      }
      c.save();facePlane();
      const x=frog?32:is('aq')?21:is('hoi','hama','suu')?29:24;
      const y=frog?-25:is('aq')?-7:is('rua','ty2','thanlan','gian')?-6:0;
      pair(s=>{
        if(s<0)c.scale(1-turn*.08,1-turn*.084);
        const a=x+gaze*s*2,b=y+lookY*2,r=frog?11:is('aq')?7:9;
        if(!is('gian','capy','aq'))oval(x+13,frog?-3:12,8,4,rose,null);
        if(is('panda'))oval(x,1,11,13,'#5a5160',null);
        if(blink||joy>.587&&(!is('aq')||s<0)){
          at(x,y,0,1,1,()=>stroke('M-8 1Q0-11 8 1',is('panda')?white:ink,4));
        }else if(!identity.eye(s,x,y)){
          if(frog)dot(x,y,15,milk);
          oval(a,b,r,is('capy','aq','luoi')?6:r+2,'#37212c',ink,1.5);
          if(!is('aq','capy','luoi')){
            oval(a,b+5,r*.65,r*.41,'#9e5140',null);
            dot(a-3*s,b-4,3.7,white);dot(a+3*s,b+3,1.65,milk);
          }else{dot(a-2*s,b-2,1.8,white);stroke('M'+(x-8)+' '+(y-4)+'l16 -3',ink,3.3);}
        }
        if(is('aq')&&!opt.mood){
          stroke('M11 -15L30 '+(s===1?-24:-17),ink,4.7);
          if(!wear.face){
            path('M5 1L39-3L35 10Q21 16 8 11Z','#69439d');
            stroke('M20 9l6-8',white,2.8);stroke('M26 9l6-8',teal,2.1);stroke('M0 4H7M39-3L52-7',ink,3.3);
          }
        }
        if(is('ty','mao','dan','cao','gautrucdo','raica')){
          stroke('M38 14L67 11M38 18L65 23',ink,1.9);
        }
      });
      identity.face(x,y);
      if(bird){
        const bill=is('vit')?1.17:.844;
        at(-9*turn,12,.021*turn,bill,bill,()=>{
          c.scale(1+.27*turn,1);
          oval(0,5+joy*3,13,7+joy*3,'#e87321');
          path('M-17 1Q-11-9 0-7Q11-9 17 1Q10 7 0 6Q-10 7-17 1Z','#ffad21',ink,2.8);
          each(s=>dot(4*s,-2,1.26,ink));
        });
      }else if(is('capy')){
        oval(-4,15,24,16,mark,null);
        oval(-7,8,10,5,ink,null);stroke('M-7 8V20M-18 17Q-7 24 5 17',ink,2.6);
      }else if(is('hoi','suu','hama','ngo')){
        const snout=is('hama','suu');
        if(is('ngo'))oval(0,23,26,17,mark);
        else if(is('hama')){
          path('M-39 19C-35-9-12 6 0 4C20-1 46-2 39 25Q34 48-4 42Q-46 43-39 19Z',mark);
          stroke('M-20 29Q0 37 21 29',ink,2.5);
        }else oval(0,14,snout?32:19,snout?18:12,is('hoi')?'#ff7384':mark);
        each(s=>oval(s*(snout?14:8),is('ngo')?21:13,3,4,ink,null));
        if(is('ngo'))stroke('M-9 30Q1 35 10 30',ink,2.2);
        if(is('suu'))dot(0,26,6,honey,ink,2);
        if(is('hama'))pair(()=>box(14,24,6,8,2,white,ink,2));
      }else if(!is('voi')&&identity.smile(is('ech','rua','ty2','gian','thanlan')?10:20)){
        if(!is('ech','rua','ty2','gian','thanlan','aq'))oval(0,10,5,3.6,is('tuanloc')?red:ink,ink,1.7);
      }else if(is('aq'))path('M-11 21Q4 22 21 15Q12 34-11 21Z',white,ink,2.4);
      else if(is('voi'))pair(()=>path('M16 13Q16 26 23 18Q23 34 11 30Z',milk));
      else if(frog||is('rua','ty2','thanlan','gian')){
        if(frog)oval(0,12,9,8,'#f57978',ink,2.3);
        stroke('M-15 5Q0 17 15 5',ink,3.3);
        if(is('ty2'))stroke('M0 12V26M-4 28L0 24L4 28',red,3.2);
      }else{
        if(is('tuat','cao','dan','raica','tuanloc','panda'))oval(0,15,18,12,milk,null);
        if(joy>.452)oval(0,19,6,7,rose,ink,2.4);
        else stroke('M-10 17Q-5 23 0 15Q6 23 11 16',ink,2.6);
        if(is('tho','ty'))box(-4,17,8,7,2,white,ink,1.6);
        oval(0,11,is('tuanloc','capy')?10:6,is('tuanloc')?8:4.5,is('tuanloc')?red:is('mao','tho','ty')?rose:ink,ink,2);
        dot(-2,9,1.5,white);
      }
      if(opt.mood==='blep'&&wear.face!=='khautrang'){
        const y=is('suu','ngo','hama','hoi')?30:is('ech','rua','ty2','gian','thanlan')?11:bird?18:20;
        at(is('voi')?17:bird?-6:3,y,-.16+.092*sin(t*4),1,1,()=>{
          path('M-6 0Q-8 14 1 14Q10 14 7 0Z','#ff7396',ink,2.2);
          stroke('M0 1V6','#bd3b64',1.65);
        });
      }
      c.restore();
      if(!wear.head){
        if(is('gian'))at(0,-41,.088*bob,1,1,()=>{
          path('M-19 0Q-28-6-16-13Q-20-22-7-23Q1-25-5-34Q10-34 11-23Q22-21 17-12Q27-6 18 0Z','#b76532',ink,3);
          stroke('M-15-13Q0-9 16-13','#7e3b25',2.2);
          each(s=>dot(s*7,-7,3,white));stroke('M-2-4Q0-2 2-4',ink,1.4);
        });
        if(is('raica'))at(26,-38,.37,1,1,()=>{
          path('M-14 5Q-19-8-8-11Q-4-19 2-14Q13-17 14-8Q20-3 9 6Z','#f4b7b4',ink,2.6);
          stroke('M-6-8L-2 3M2-11L1 2M9-6L4 2','#b7687e',1.8);
        });
        if(is('tuanloc'))at(35,-34,.3,1,1,()=>{
          leaf(-4,1,-1.14,18);leaf(0,1,1.04,21);
          for(let j=0;j<3;j++)dot(5*j-4,j===1?-4:1,5,red,ink,1.6);
        });
        if(is('capy')){dot(0,-53,14,'#ff9722',ink,3);leaf(0,-65,.941,15);}
        if(is('rua'))sprout(-43);
        if(is('vit'))at(-17,-46,-.242+.078*bob,1,1,()=>{
          path('M-16 6L-34 4L-29-1L-36-7L-14-6Z','#275589');
          box(-22,-11,44,19,7,'#284880');
          oval(0,-10,27,10,white);dot(0,-19,4,'#285387',ink,2);
          dot(0,-4,8,'#285387',ink,2);stroke('M0-8V1M-4-4H4M-4-1Q0 3 4-1',honey,1.9);
        });
        if(frog)at(20,-48,.19+.079*bob,1,1,()=>{
          oval(0,0,25,7,'#359c6b',ink,2.7);for(let i=-1;i<=1;i++)oval(i*8,-8,5.9,11,'#ff80aa',ink,2,i*.832);
          dot(0,-4,5,honey,ink,2.2);
        });
        if(is('cao'))at(0,-48-8*joy,.126*bob-.154,1,1,()=>{
          stroke('M-23 2Q-38-12-29-13',ink);
          path('M-25 3Q-13-24 23-3L11 1L17 6Q-8 21-25 3Z','#56bb43');
          stroke('M-24 3L12-2M-7 0L-3-7M1 0L7 6','#266e41',2.3);
          if(joy>.36)pair(()=>path('M38-15L41-7L48-4L41-1L38 7L35-1L28-4L35-7Z',honey,ink,1.9));
        });
        if(is('luoi'))at(6,-39,.21+.068*bob,1,1,()=>{
          for(let i=-3;i<=3;i++)at(0,0,i*.474,1,1-.181*Math.abs(i),()=>{
            path('M0 0L-7-16L-5-15L-7-26L-4-24L0-43L4-24L7-26L5-15L7-16Z',i%2?'#38ab51':'#198b46',ink,2.2);
            stroke('M0 0V-26','#9fd447',1.2);
          });
        });
      }else if(wear.head==='pen')accessory('pen',51,-9,.39);
      else if(wear.head){
        const tall=['sinhnhat','daubep','phuthuy','len','longtai','cuopbien'].includes(wear.head);
        const side=/^(tho|suu|tuanloc|thin)$/.test(id)&&!['tainghe','vonghoadau','khanran'].includes(wear.head);
        accessory(wear.head,side?6:0,wear.head==='tainghe'?-38:wear.head==='khanran'?-27:is('aq')?-54:-40,side?.09:0,side||tall?.84:1);
      }
      identity.head();
      if(wear.face)at(0,0,0,1,1,()=>{
        facePlane();
        const low=['khautrang','rau'].includes(wear.face);
        accessory(wear.face,0,low?0:y,0,1,{eyeX:x});
      });
    });
    if(opt.portraitOnly)return;
    identity.propsAtDesk();
    opt.keyboard?.();
    if(id==='voi'){
      pair(()=>oval(25,86,13,19,fur,ink,3.3));
      const [x,y]=opt.point||[29,47];
      const d='M'+(side+faceX)+' '+(dy+11)+'C'+side+' 46 '+(x-15)+' '+(y+(fishing?-31:9))+' '+x+' '+y;
      twig(d,fur,19);
      if(fishing)twig('M'+x+' '+y+'q-17 -6 -5 -13q11 -5 12 5',fur,10);
      else{oval(x,y,10,8,mark,ink,2.5);each(s=>dot(x+s*4,y,1.7,ink));}
    }else if(id==='ty2'){
      const [x,y]=opt.point||[12,83];twig('M43 87 Q90 58 '+x+' '+y,fur,14);
    }else{
      if(!fishing)limb(0);
      limb(1);
    }
  }
  function portrait(c,id){
    const {at}=pen(c);
    const tall=['tho','thin','tuanloc','gian','luoi'].includes(id);
    at(['tho','panda','cao','gautrucdo','thanlan'].includes(id)?115:128,tall?117:103,0,1.105,1.105,()=>pet(c,id));
  }
  function desk(){
    const canvas=document.createElement('canvas'),c=canvas.getContext('2d',{willReadFrequently:true});
    const {at,box,oval,dot,path,stroke:seam}=pen(c);
    let id,prefs,flipped=false,last=-1,stroke=-5000,joyAt=-5000,clickAt=-5000,wear={};
    let caps=[],index=0;
    const controls={flip(v){flipped=v;}};
    const dress=()=>{if(id)wear=KZStyle.resolve(KZG.load(localStorage).wear,KZStyle.read(id));};
    window.addEventListener('storage',dress);
    function select(k,s){
      id=k;prefs=s;dress();
      // Reuse the actual 65% and full-size key maps, including tall keys.
      const rows=KBS[s.kb_layout]?.rows||KBS['65'].rows;
      const units=Math.max(...rows.map(row=>row.reduce((sum,v)=>sum+v[2],0)));
      const u=199/units,dy=51/rows.length;
      caps=[];stroke=-5000;index=0;
      rows.forEach((row,j)=>{
        let column=0;
        for(const [code,label,w,type,tall=1] of row){
          if(code)caps.push({code,letter:label,x:(column+w/2-units/2)*u,y:73+(j+tall/2)*dy,w:u*w-1,h:dy*tall-.9,type});
          column+=w;
        }
      });
    }
    function press(code){
      const now=performance.now();
      if(code==='Mouse'){clickAt=now;return;}
      stroke=now;
      index=caps.findIndex(k=>k.code===code);
      if(index<0)index=0;
      if(code.endsWith('Enter'))joyAt=now+147;
    }
    const capPos=k=>[k.x*(flipped?-1:1),flipped?197-k.y:k.y];
    function frame(ms,mouse,expression,force=false,act){
      const u=ms-stroke;
      if(!force&&ms-last<(act||u<450?18:59))return;
      last=ms;
      const b=canvas.getBoundingClientRect();
      if(!b.width||!b.height)return;
      const size=Math.round(Math.min(b.width*devicePixelRatio*1.65,900));
      if(size!==canvas.width){canvas.width=size;canvas.height=Math.round(size*b.height/b.width);}
      c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,canvas.width,canvas.height);
      c.lineCap=c.lineJoin='round';
      const t=ms*.001,k=Math.min(canvas.width/283,canvas.height/254);
      c.translate(canvas.width*(flipped?.526:.474),canvas.height-139*k);c.scale(k,k);
      const gaze=mouse?Math.tanh((mouse[0]-b.left)/b.width-.5):0;
      const joy=Math.max(['happy','love','shy'].includes(expression)?1:0,ms>joyAt&&ms-joyAt<716?1:0);
      const tap=Math.max(0,Math.min(1,u/95,(302-u)/149));
      const hands=['vit','dau','canhcut'].includes(id)?[[-48,87],[40,88]]:[[-41,82],[27,84]],target=capPos(caps[index]),chosen=target[0]>0?1:0;
      const active=hands[chosen];
      active[0]+=(target[0]-active[0])*tap;active[1]+=(target[1]-active[1])*tap-12*sin(tap*PI);
      KZAct.hands2D(hands,act);
      const point=[25+(target[0]-25)*tap,48+(target[1]-48)*tap];
      if(act?.goals[act.hand])for(let j=0;j<2;j++)point[j]+=(hands[act.hand][j]-point[j])*act.w;
      const accent=prefs.kb==='rainbow'?'hsl('+t*40+' 72% 63%)':prefs.kb||'#61ceae';
      oval(0,118,114,16,'#37182c36',null);
      // Draw the keyboard between the planted feet and the moving paws.
      const keyboard=()=>{
        box(-102,71,204,61,11,'#23796e',ink,3.5);
        box(-102,68,204,60,10,accent,ink,3);
        caps.forEach((v,i)=>{
          const [x,y]=capPos(v),down=i===index&&tap>.651;
          box(x-v.w/2,y-v.h/2+(down?2:0),v.w,v.h,1.6,down?red:(v.letter?.length===1||v.code.startsWith('Numpad'))?white:honey,ink,1.1);
          if(v.letter){
            at(x,y,flipped?PI:0,1,1,()=>{
              c.fillStyle=ink;c.font='bold '+(caps.length>85?4.8:5.6)+'px Segoe UI';c.textAlign='center';c.fillText(v.letter,0,1.8,v.w-1);
            });
          }
        });
        at((flipped?-123:123)+4*gaze,flipped?93:104,.127+(flipped?PI:0),1,ms-clickAt<152?.84:1,()=>{
          oval(0,0,14,21,accent,ink,3);
          path('M-13-3Q-12-20 0-20Q12-20 13-3Q0 1-13-3Z',white,ink,1.8);
          seam('M0-19V-4',ink,1.8);oval(0,-10,2.5,5,honey,ink,1.6);
        });
      };
      pet(c,id,{t,gaze,joy,tap,act,look:wear,point,hands,keyboard,expression,gender:prefs.gender,collar:prefs.collar,fur:prefs.furs?.[id],blink:t%3.61<.121||expression==='sleepy'||!!act&&act.w*act.eyes>.6});
    }
    function hit(x,y){
      const b=canvas.getBoundingClientRect();
      return c.getImageData((x-b.x)*canvas.width/b.width,(y-b.y)*canvas.height/b.height,1,1).data[3]>90;
    }
    return {canvas,select,desk:controls,press,frame,hit};
  }
  return {ids,pen,pet,art,portrait,desk};
})();
