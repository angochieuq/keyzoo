// Each drawing is local to the attachment point on the pet, also used in the closet.
const InkAccessories=(()=>{
  const ink='#402534',gold='#ffc148',red='#ed4246',blue='#409ee5',jade='#178f76',cream='#fff2ce',white='#fffef6',
    navy='#2a3150',pink='#fa6797',brown='#a45833',mint='#86e7cf';
  function paint(c,id,opt={}){
    if(!id||id==='none')return;
    const {at,oval,dot,stroke,path,box,clip}=InkZoo.pen(c);
    const pair=fn=>{for(const s of [-1,1])at(0,0,0,s,1,()=>fn(s));};
    function shade(y,end,...stops){
      const g=c.createLinearGradient(0,y,0,end);
      stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v));return g;
    }
    function silk(tone,y=-35,base=4){
      return shade(y,base,tone,tone,({[red]:'#ad1c3b',[gold]:'#ee8730',[brown]:'#693133',[blue]:'#315ca0',
        [cream]:'#deb77b',[white]:'#d0d9eb',[navy]:'#11172f',[jade]:'#085471'})[tone]||'#522646');
    }
    function seam(d,col=cream,w=1.5){
      c.save();c.setLineDash([3,3]);stroke(d,col,w);c.restore();
    }
    function star(x,y,r=1){at(x,y,0,r,r,()=>{
      path('M0-11L3-4L11-3L6 2L7 10L0 7L-7 10L-6 2L-11-3L-3-4Z',shade(-10,10,cream,gold,'#ed8126'),ink,2);
      path('M0-9V2L-8-2L-2-3Z',white,null);
    });}
    function stone(x,y,r,col){
      at(x,y,0,r,r,()=>{
        dot(0,0,1.07,gold,ink,.22);
        path('M0-.9L.81 0L0 .9L-.81 0Z',shade(-.8,.9,white,col,navy),null);
        path('M0-.9L.81 0H0Z','#fff8',null);dot(-.28,-.18,.17,white);
      });
    }
    function bloom(x,y,i){
      at(x,y,i*.39,1,1,()=>{
        const color=[pink,white,red][i%3];
        for(let n=0;n<5;n++)at(0,0,n*1.257,1,1,()=>oval(0,-5,4.3,6,shade(-11,-1,white,color,'#e15548'),ink,1.2));
        dot(0,0,3.7,gold,ink,1.2);dot(-1,-1,1.4,white);
      });
    }
    function string(d,col,w){stroke(d,ink,w+4);stroke(d,col,w);}
    const lensX=opt.eyeX||24;
    switch(id){
      case 'sprout':
        string('M0 9Q4-1 0-12',jade,3);
        pair(s=>at(0,-7,s>0?-.17:.04,1,1,()=>{
          path('M0 0Q0-16 22-10Q19 6 0 0Z',shade(-11,2,'#e3f885','#9ed941','#4ba866'),ink,2.4);
          stroke('M0 0L15-7M6-3L8-8M11-5H16','#44844b',1.5);
        }));dot(-17,-16,2.1,white);break;
      case 'buddyStar':
        path('M-15-9L-6-13L0-3L7-13L15-9L6 6H-7Z',jade,ink,2.5);
        stroke('M-10-10L0 4L11-10',mint,2);
        dot(0,5,12,gold,ink,2.5);dot(0,5,9,navy);star(0,5,.73);break;
      case 'pen':
        box(-4,-23,8,37,2,gold,ink,2);path('M-4-23L0-32L4-23Z',cream,ink,2);
        path('M-2-28L0-32L2-28Z',navy,null);stroke('M-1.6-21V4',cream,1.4);
        box(-4,8,8,7,2,pink,ink,2);box(-4,4,8,5,1,shade(4,9,white,gold,brown),ink,1.6);break;
      case 'monocle':
        at(opt.eyeX||0,-3,0,1,1,()=>{
          dot(0,0,13,shade(-12,12,'#38c9ed66','#fefaff0f','#55cec94f'),ink,5);dot(0,0,13,null,gold,2.6);
          for(let i=0;i<7;i++)oval(11+6*Math.sin(i*.36),7+i*2.35,1.3,2,null,'#d88220',1.2,i%2?.4:-.4);
          stone(16,24,2.8,blue);stroke('M-8-2L-3-7M-4 0L0-4',white,2);
        });break;
      case 'badge':
        box(-15,-9,30,21,3,silk(white,0,12),ink,2);box(-14,-8,28,5,1,jade,null);
        dot(-8,1,2.9,blue);oval(-8,6,4.5,2.4,blue,null);stroke('M0 1h9M0 5h6',navy,2);
        box(-3,-13,6,8,2,gold,ink,1.6);dot(0,-10,1.1,white);break;
      case 'whistle':
        dot(-13,0,4,null,brown,3);dot(-13,0,4,null,gold,1.4);
        box(-3,-4,18,7,2,silk(blue,-4,3),ink,2);dot(-4,0,8,silk(blue,-8,8),ink,2);
        dot(-4,0,3,navy,gold,1.5);stroke('M-8-4l3-2',white,1.6);box(8,-4,4,3,1,navy,null);break;
      case 'capdo':case 'mucoi':case 'taibeo':case 'baohiem':case 'thuyentruong':{
        const captain=id==='thuyentruong',helmet=id==='baohiem',jungle=id==='taibeo'||id==='mucoi';
        const color={capdo:red,mucoi:'#7fa34c',taibeo:jade,baohiem:gold,thuyentruong:white}[id];
        path(captain?'M-35-1L-45-23Q-45-31-26-33Q-4-45 25-34Q48-30 45-22L35-1Z':
          'M-40 2C-39-49 37-46 40 2Q2 9-40 2Z',silk(color));
        if(captain){
          box(-37,-17,74,16,4,navy,ink,2);stroke('M-34-12Q0-4 34-12',gold,3.2);
          pair(()=>dot(33,-12,3.1,gold,ink,1.3));
        }else{
          pair(()=>{
            const ridge='M1-33Q16-29 17-4';
            stroke(ridge,helmet?'#d87928':'#52263888',helmet?5:1.9);
            if(helmet)stroke(ridge,cream,2);else seam('M4-32Q19-28 20-5','#fff8',1.2);
            if(!helmet)dot(26,-16,2,ink,'#ffffff88',1.3);
          });
          if(helmet)box(-4,-37,8,31,4,gold,'#b76626',2);
          else dot(0,-34,4,color,ink,2);
        }
        if(jungle){
          box(-39,-10,78,12,4,brown,ink,2);seam('M-36-6H36');
          path('M-38-4Q1-1 38-4L54 5Q50 14 0 9Q-49 15-54 5Z',silk(color,0,10),ink,3);
          seam('M-48 5Q-24 10 0 6Q26 10 48 5','#fff9');
        }else{
          path('M-37-5Q-17-9 36-4Q11 12-42 10Q-58 8-37-5Z',silk(captain?navy:color,-6,9),ink,2.6);
          seam('M-44 5Q-14 10 24-1',captain?gold:cream);
        }
        if(captain||id==='mucoi'){
          dot(0,-18,11.4,navy,gold,2.2);
          if(captain){dot(0,-24,2,null,cream,1.7);stroke('M0-22V-11M-6-16Q0-6 6-16M-4-19H4',cream,1.9);}
          else star(0,-18,.7);
        }else if(id==='capdo')star(0,-18,.86);
        else if(id==='taibeo')pair(()=>dot(33,-5,2,gold));
        break;
      }
      case 'sinhnhat':case 'phuthuy':{
        const magic=id==='phuthuy';
        if(magic)oval(0,2,51,9,shade(-6,10,'#bd76fd','#613398','#271947'));
        path(magic?'M-30 0Q-16-53 8-52L31-43L12-37L30 0Q0 8-30 0Z':'M-24 0L1-50L24 0Q1 9-24 0Z',
          magic?shade(-52,4,'#9959dc','#5732a4','#2c184b'):silk(blue,-51,4));
        stroke('M-19-9Q-6-6 21-12',magic?gold:pink,7);
        if(magic){
          stone(3,-9,5.6,jade);star(-1,-27,.69);star(27,-41,.5);
          dot(6,-41,2,cream);dot(-12,-18,1.6,white);
        }else{
          dot(1,-50,6,gold,ink,2);stroke('M-10-23l18-7',gold,5);dot(-1,-52,2,white);
          for(const [x,y] of [[1,-37],[6,-20],[-10,-16],[1,-3]])dot(x,y,2.2,cream);
        }
        break;
      }
      case 'vuongmien':
        path('M-28 2L-35-29L-14-15L0-38L15-15L35-29L27 2Z',shade(-38,4,'#ef9133',cream,gold,'#e47932'));
        for(const x of [-35,0,35])dot(x,x?-29:-38,4,cream,ink,2.4);
        pair(()=>{path('M17-12L31-24L25-9Z','#dd702a',null);dot(11,-12,2,white);});
        box(-29,-6,58,11,5,gold,ink,2.6);stroke('M-24 1H24',cream,2);
        stone(0,-6,8.3,red);pair(()=>stone(18,-1,4.5,blue));break;
      case 'vonghoadau':case 'vonghoa':
        string('M-40-4Q0 15 40-4',jade,4);
        for(let i=-3;i<=3;i++)oval(i*13+3,2-i*i,6,14,jade,ink,1.5,i%2?-.6:.6);
        for(let i=0;i<7;i++)bloom((i-3)*13,6-(i-3)**2,i);break;
      case 'khanran':{
        const wrap=path('M-47-15Q0-6 47-15L51 3Q0 12-51 3Z',navy);
        clip(wrap,()=>{
          for(let i=-6;i<=6;i++){
            const y=-10-.133*i*i;
            box(i*8-4,y,8,18,0,i%2?'#ffffff8c':'#ffffff16',null);
            box(i*8-4,y,8,8,0,i%2?cream:'#ffffff55',null);
          }
          stroke('M-49 1Q0 11 49 1',red,2);
        });break;
      }
      case 'tainghe':
        string('M-56 38C-60-39 60-39 56 38',navy,8);
        stroke('M-54 11C-39-33 39-33 54 11',blue,2.5);
        pair(()=>{
          box(48,8,10,25,4,cream,ink,2.5);box(46,21,21,39,9,navy,ink,3);
          box(54,25,15,29,7,silk(blue,25,54),ink,2.6);oval(62,40,4.1,9,navy,mint,2.3);dot(62,39,2,white);
        });break;
      case 'daubep':
        path('M-28 0V-17C-64-23-36-60-17-43C-10-68 23-57 20-41C49-54 54-17 28-17V0Z',silk(white,-46,-7));
        box(-29,-10,58,15,5,silk(cream,-8,8));stroke('M-11-13q0-10-6-15M3-13v-15M15-13l4-10','#a99593',2.5);
        seam('M-24 1H24',brown);star(15,-3,.55);break;
      case 'caoboi':case 'cuopbien':{
        const pirate=id==='cuopbien',tone=pirate?navy:brown;
        path(pirate?'M-42 1L-47-23Q-32-14-15-34Q1-53 18-31Q32-14 47-23L39 1Z':'M-27 0L-23-30Q-20-38 0-30Q21-39 24-29L28 0Z',silk(tone));
        if(!pirate){box(-26,-13,52,12,3,red);stroke('M-18-28Q0-20 18-28','#7a3d2e',3);}
        else stroke('M-40-17Q-28-13-12-31Q0-44 12-31Q28-13 40-17',gold,2);
        path('M-50-10Q0 6 50-10Q43 11 0 6Q-41 11-50-10Z',silk(tone,-9,8),ink,3);
        seam('M-43-4Q-17 7 0 3Q27 6 44-4',cream);
        if(pirate){
          stroke('M-17-18L17-8M-17-8L17-18',cream,3);
          path('M-6-12C-21-21-9-32 0-31C11-31 19-20 6-12V-8H-6Z',cream,ink,2.3);
          pair(()=>dot(5,-20,3.2,ink));stroke('M0-8v-4',ink,1.8);
        }else{dot(0,-10,10,navy,gold,1.8);star(0,-10,.83);}
        break;
      }
      case 'beret':at(2,-5,-.19,1,1,()=>{
        dot(3,-23,5,ink);oval(0,-9,43,17,shade(-25,8,'#e05d79','#a63058','#641541'));
        stroke('M-28-17Q-20-21-6-21','#f6999f',2.6);
        box(-31,0,62,9,4,navy,ink,2.5);seam('M-27 4H27','#ceb5a9');star(19,-5,.72);
      });break;
      case 'len':case 'longtai':case 'noel':{
        const elf=id==='noel',flap=id==='longtai',color=elf?red:flap?brown:'#d85867';
        if(flap)pair(()=>{box(37,-1,17,35,8,silk(brown,0,32));box(41,6,9,24,4,cream,null);});
        const crown=path(elf?'M-36 0Q-6-63 53-24L26-19L36 0Z':'M-39 0Q-35-53 5-42Q37-40 40 0Z',silk(color));
        if(!elf)clip(crown,()=>{
          for(let i=-3;i<=3;i++)stroke('M'+i*6+'-43Q'+i*10+'-34 '+i*11+'-9','#5f142f77',2);
          seam('M-36-20Q0-14 36-20',cream,2);
        });
        dot(elf?52:0,elf?-23:-42,10,silk(cream,elf?-28:-46,elf?-12:-30),ink,2.5);
        box(-43,-10,86,17,7,silk(cream,-5,10));
        if(!elf)for(let x=-30;x<=30;x+=12)stroke('M'+x+'-6v9','#ccab77',2.4);
        if(elf){pair(()=>oval(-22,-4,4,9,jade,ink,1.2,-.89));dot(-18,0,5,red,ink,1.5);}
        else box(14,-9,15,14,3,brown,ink,1.6);
        if(!elf)star(21,-2,.48);break;
      }
      case 'cua':
        pair(()=>{path('M22-5Q47-4 49-26L37-21L31-34Q17-22 24-14Z',silk(red));dot(14,-24,8,white,ink,2.5);
          dot(14,-24,4,ink);dot(13,-26,1.6,white);stroke('M26-22l3-5',cream,2.2);});
        oval(0,-8,30,16,silk(red,-22,8));stroke('M-5-9Q0-2 5-9',ink,2.5);
        pair(()=>{oval(16,-8,5,2.7,'#ff9974',null);dot(12,-16,1.5,cream);});break;
      case 'kinhtron':case 'kinhram':case 'kinhtim':case 'kinhboi':case 'bitmat':case 'matna':{
        if(id==='bitmat'){
          string('M-55-21Q0-12 50 7',brown,3);
          at(lensX,0,0,1,1,()=>{
            path('M-17-9Q0-16 17-9C21 25-20 26-17-9Z',silk(navy,-12,16));
            seam('M-13-6Q0-11 13-6');star(0,2,.76);
          });break;
        }
        const swim=id==='kinhboi'||id==='matna',heart=id==='kinhtim';
        const color=id==='kinhboi'?blue:id==='matna'?jade:heart?'#bb2354':ink;
        string('M-12 0Q0-6 12 0',swim?color:gold,2);
        pair(()=>at(lensX,0,0,1,1,()=>{
          string('M17-3l13-4',color,swim?5:2);
          const lens=heart?shade(-18,18,'#ff97b0',pink,'#bb2354'):id==='kinhram'?shade(-14,14,'#6279a2',navy,'#190e29'):
            shade(-16,16,'#3aa2e27f','#e7f9ff1f','#61e3e976');
          if(heart)path('M0 17C-40-4-12-29 0-12C16-30 38-3 0 17Z',lens,color,3);
          else if(id==='kinhtron')dot(0,0,17,lens,ink,3.2);
          else{
            const d='M-19-5Q-19-15-10-15L15-14Q22-14 20-5Q18 16 6 15H-6Q-19 15-19-5Z';
            path(d,lens,color,swim?5.4:3.4);if(swim)stroke(d,cream,1.3);
          }
          dot(id==='kinhtron'?17:19,-4,2.6,gold,ink,1);
          stroke('M6-10l-5 7M11-7L8-3',white,2.2);
          stroke('M-8 9l-3-3','#bff8ff9f',1.8);
        }));
        if(id==='matna'){
          string('M42 4Q62 5 57-36',gold,5);box(51,-42,11,11,2,red,ink,2.5);
          stroke('M54-37h5',cream,2);box(-6,3,12,11,3,jade,ink,2);
        }break;
      }
      case 'khautrang':
        string('M-55 0L-23 14M55 0L23 14',white,2);
        path('M-29 11Q-28 5-23 6Q0 0 23 6Q29 5 29 11V26Q0 42-29 26Z',shade(5,34,'#caefff','#74c6eb','#488ac3'));
        for(let i=0;i<3;i++)stroke('M-21 '+(11+i*6)+'q21 6 42 0',white,1.9);
        pair(()=>seam('M25 10V26',navy,1.2));break;
      case 'rau':pair(()=>{
        path('M0 14Q6 9 15 16Q23 21 30 11Q26 32 0 22Z',silk(navy,14,25),ink,2.2);
        stroke('M5 16Q10 15 13 18Q20 22 24 19','#816275',1.8);
      });break;
      case 'chuong':case 'no':case 'khanquang':case 'cavat':case 'huychuong':case 'ngoctrai':{
        const strand='M-37-15Q0 10 37-15';
        string(strand,id==='huychuong'?navy:id==='ngoctrai'?gold:silk(red,-14,1),id==='khanquang'?13:7);
        if(id==='no'){
          pair(()=>{
            path('M0-4C-30-23-27-8-24 6Q-24 20 0 6Z',silk(red,-15,13),ink,2.6);
            stroke('M-4 1Q-10-3-17-2','#911b36',2.4);stroke('M-20-9l6 1','#ff9ca7',2);
          });stone(0,0,7,pink);
        }
        if(id==='khanquang'){
          seam('M-36-18Q0 7 36-18');
          pair(()=>at(9,-3,-.38,1,1,()=>{
            for(let x=-5;x<=6;x+=3.5)stroke('M'+x+' 26v6',gold,2);
            box(-7,-3,14,31,3,silk(red,-3,30),ink,2.2);stroke('M-5 18H5M-5 23H5',cream,2);
          }));
        }
        if(id==='ngoctrai'){
          for(let i=-4;i<=4;i++){
            const x=i*8,y=-2-i*i*.68;
            dot(x,y,5,shade(y-5,y+5,white,cream,'#c9a6ca'),ink,1.5);dot(x-1,y-2,1.5,white);
          }stone(0,7,6.5,jade);
        }
        if(id==='cavat'){
          path('M-4 1H4L9 21L0 29L-9 21Z',silk(red,0,28),ink,2.6);
          stroke('M-5 11L5 7M-6 22L7 17',cream,2.1);stroke('M-5 16L6 12',gold,2.6);
          path('M-8-6H8L4 3H-4Z','#be1c41',ink,2);
        }
        if(id==='chuong'||id==='huychuong'){
          if(id==='huychuong')pair(()=>stroke('M15-4L3 3',red,4.6));
          dot(0,6,12,shade(-6,18,cream,gold,'#da6b22'),ink,2.6);
          if(id==='chuong'){
            stroke('M-11 4Q0 7 11 4',brown,2);stroke('M-11 2Q0 5 11 2',cream,2);
            dot(-4,-1,2.2,white);dot(0,10,3,ink);stroke('M0 10v7',ink,2.6);
          }else{dot(0,6,9,navy);star(0,6,.75);}
        }break;
      }
      case 'canhthien':
        pair(()=>at(28,6,0,1,1,()=>{
          for(let i=0;i<6;i++)at(0,i*3-12,-.39+i*.166,1-i*.068,1,()=>{
            path('M0 0C8-18 39-14 78-28C66-2 49 15 0 9Z',shade(-24,11,cream,white,i%2?'#c1d9f4':'#e8c4a3'),ink,2.5);
            stroke('M12 4Q36 5 64-14','#be977261',1.9);
          });
          for(let i=0;i<4;i++)oval(17+i*5,-7+i*5,17,5.5,white,'#aa7a5b',1.7,-.39);
          stone(21,1,8.5,blue);
        }));break;
      case 'balo':
        at(49,-2,.12,1,1,()=>{
          string('M-10-30V-42Q-2-46 8-42V-34',brown,5);
          box(-32,-36,59,75,12,silk(brown,-36,39));
          pair(()=>box(24,2,13,26,4,silk(brown,2,30),ink,2));
          box(-19,-3,46,35,5,shade(-4,33,'#ebad5d','#c37941','#86452b'),ink,2.5);
          stroke('M-14 10H22',gold,2.3);box(14,10,3,7,1,gold,ink,1.3);seam('M-14 27H21');
          path('M-27-31Q-25-39 10-37Q30-37 30-27V-11Q27-3 5-4H-21Z',shade(-35,-4,'#ffd274','#db904c',brown),ink,2.6);
          seam('M-20-10H20Q26-10 25-20');
          for(const x of [-12,17]){
            box(x-4,-34,8,38,3,'#773d2d',ink,1.7);
            box(x-6,-12,12,11,2,gold,ink,1.6);box(x-3,-9,6,5,1,brown,null);
          }
          stone(3,-21,5,jade);
        });break;
      case 'binhoxy':
        at(52,0,.12,1,1,()=>{
          string('M-14-39H14C44-39 38-3 35 20',navy,3.7);
          for(const x of [-13,13]){
            box(x-6,-46,12,16,3,navy,ink,2);box(x-5,-48,10,5,2,gold,ink,1.6);
            box(x-12,-35,24,75,11,shade(-35,39,mint,'#40bedd',blue,'#215b92'),ink,2.8);
            stroke('M'+(x-6)+'-28v50','#ffffff9f',3);
            for(const y of [-20,16])box(x-12,y,24,5,1,navy,ink,1.6);
            box(x-7,-8,14,18,2,cream,null);star(x,0,.54);
          }
          dot(34,22,8,cream,ink,2);dot(34,22,6,null,gold,2);stroke('M34 22l3-4',red,1.9);
        });break;
      case 'mairua':
        at(18,0,-.13,1,.91,()=>{
          oval(0,0,55,53,shade(-51,51,cream,gold,brown));
          dot(0,0,48,'#153d38',ink,2);
          for(let i=-1;i<6;i++)at(0,0,i*Math.PI/3,1,1,()=>{
            at(0,i<0?0:-29,0,1,1,()=>{
              path('M-17 0L-9-14H9L17 0L9 14H-9Z',shade(-14,14,i<0?'#a9da59':'#5fbc71',i%2?'#369c62':'#25806c','#195a4a'),null);
              stroke('M-11-1L-6-9H6L10-3','#eeffa46b',2.4);
            });
          });
          stroke('M-38-29Q-24-50 0-49',cream,2.2);
        });break;
      case 'aochoang':case 'aomua':{
        const rain=id==='aomua',trim=rain?'#df7331':gold;
        const cloth=path('M-31-33Q-54-12-72 36Q-62 44-51 41Q-25 50-5 45Q13 50 31 43Q51 47 75 33Q51-14 29-33Z',
          rain?shade(-33,44,cream,gold,'#eb8323'):shade(-33,44,'#ff535d','#b91a44','#6c1642'));
        clip(cloth,()=>{
          pair(()=>{
            path('M25-25Q31 13 52 46L37 47Z',rain?'#b84f2259':'#36092a88',null);
            stroke('M31-19Q48 17 58 32',rain?'#fffbc9ac':'#ff708376',4);
            stroke('M30-28Q56 7 69 36',trim,3);
          });
          for(const y of [29,34])stroke('M-71 '+y+'q8 5 20 3q26 8 46 4q22 5 36-2q21 4 44-10',trim,2);
        });
        string('M-27-29Q0-11 27-29',cream,6);break;
      }
    }
  }
  return {paint};
})();
