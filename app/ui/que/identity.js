// Local facial features, collar and collectible props for the ink pet.
const InkIdentity=(()=>{
  const ink='#422932',paper='#fff6db',gold='#ffc042',coral='#f46149',jade='#43bca0',blue='#438dee',pink='#f3619a',navy='#364264',snow='#fffefa';
  const rainbow=['#ff5264','#ff8e2b','#ffdb48','#54ce71','#4aaeff','#ad80ea'];
  function collar(gender){return typeof KZX==='undefined'?null:KZX.gender(gender)?.collar;}
  function stripe(c,left,right){
    const gradient=c.createLinearGradient(left,0,right,0);
    rainbow.forEach((paint,i)=>gradient.addColorStop(i/5,paint));return gradient;
  }
  function draw(c,id,opt){
    const {at,path,stroke,box,dot,oval}=InkZoo.pen(c);
    const {gender,wear={},expression='',t=0}=opt;
    const props=opt.signs||[];
    const [eyes,mouth]=(KZStyle.traits[opt.mood]||'').split(' ');
    function star(x,y,r=1){
      at(x,y,0,r,r,()=>path('M0-12L4-4L12-3L6 3L8 11L0 7L-8 11L-6 3L-12-3L-4-4Z',gold,ink,2.1));
    }
    const pair=fn=>{for(const s of [-1,1])at(0,0,0,s,1,()=>fn(s));};
    function bow(color){
      path('M0-3Q-20-19-16 1Q-17 17 0 4Q18 16 16 0Q19-18 0-3Z',color,ink,2.6);
      stroke('M-9-2L-4 0M10-2L5 0','#ffdedc',2.5);box(-4,-6,9,12,3,color,ink,2.2);
    }
    function eye(s,x,y){
      if(!eyes&&!expression)return false;
      const kind=({surprised:'wide',cry:'wet',love:'heart',shy:'happy',sleepy:'tired',angry:'angry'})[expression]||eyes;
      if(!kind||['normal','cool'].includes(kind))return false;
      if(kind==='wink'){
        if(s>0)return false;
        at(x,y,0,1,1,()=>stroke('M-9 1Q1-11 10 1',ink,4));
        return true;
      }
      at(x,y,0,1,1,()=>{
        if(kind==='cross'||kind==='blep'){
          if(kind==='blep'&&s<0)stroke('M-10-7L1 0L-10 6',ink,4);
          else{
            dot(0,0,11,snow,ink,2.6);
            dot(kind==='cross'?-5:3,kind==='cross'?2:-4,5,ink);
          }
        }
        if(kind==='sparkle'){
          oval(0,0,11,13,navy,ink,2.6);
          oval(0,7,7,3,blue,null);
          path('M-3-11L-1-6L4-4L-1-2L-3 3L-5-2L-10-4L-5-6Z',snow,null);
          dot(5,2,2.4,gold);
        }
        if(kind==='pixel'){
          path('M-10-6H-6V-10H6V-6H10V6H6V10H-6V6H-10Z',navy,ink,2);
          box(-6,-6,6,6,0,snow,null);box(1,3,5,4,0,jade,null);
        }
        if(kind==='blank'){dot(0,0,s>0?4:3,ink);stroke('M-5-14H5',ink,2.4);}
        if(kind==='ko')stroke('M-8-8L8 8M8-8L-8 8',ink,5);
        if(kind==='dizzy'){
          dot(0,0,12,paper,ink,2.4);
          at(0,0,s*t*2.8,1,1,()=>stroke('M0 0C-3-4-7 2-2 5C5 9 12-3 4-8Q-3-13-9-6',navy,2.7));
        }
        if(kind==='star')star(0,0,1.02);
        if(kind==='heart')path('M0 9C-25-6-8-17 0-8C10-17 23-4 0 9Z',pink,ink,2.5);
        if(kind==='dot')dot(0,0,4,ink);
        if(kind==='tired'){
          oval(0,0,10,8,snow,ink,2.5);dot(-2,2,4,ink);
          path('M-11-2Q0-14 11-2Q0 0-11-2Z',navy,ink,2);
          stroke('M-6 11Q2 15 7 11','#9e7791',2.4);
        }
        if(kind==='smug'||kind==='happy'){
          stroke('M-8 2Q0-9 8 2',ink,4);
          if(kind==='smug')stroke('M-10-11L9 '+(s>0?-15:-9),ink,2.9);
          else stroke('M11-6l4-5',ink,2.6);
        }
        if(kind==='angry'){
          oval(0,2,7,8,ink,null);dot(2,-1,2.7,snow);
          stroke('M-10-3L10-12',ink,4.5);
        }
        if(kind==='wet'){
          oval(0,0,11,13,ink,null);dot(-3,-4,5,snow);dot(5,2,2,snow);
          oval(0,9,8,3,'#93dafa',null);dot(7,14,2.8,'#5dbdf2');
        }
        if(kind==='wide'){
          oval(0,1,10,11.5,paper,ink,1.7);
          oval(0,2,7.6,8.8,ink,null);
          dot(-2*s,-1,3.3,snow);
          stroke('M-5-14Q0-17 6-14',ink,2.3);
        }
        if(['strict','left','right'].includes(kind)){
          dot(0,0,9.5,snow,ink,2.5);
          const x=(kind==='left'?-4:4)*s;
          dot(x,kind==='strict'?-3:1,4.8,ink);
          if(kind==='strict')stroke('M-9-10L9-15',ink,3.4);
          if(['left','right'].includes(kind))stroke('M-9-7H10',ink,2.7);
        }
      });
      return true;
    }
    function face(x,y){
      pair(s=>{
        if(gender==='nu'){
          at(x+8,y-6,0,1,1,()=>stroke('M0 1L4-5M2 5L8 1',ink,2.3));
          oval(x+8,id==='ech'?-4:12,8,4,'#fc507f98',null);
        }
        if(gender==='lgbt'){
          at(x+10,id==='ech'?-6:12,-.11,1,1,()=>{
            [coral,gold,blue].forEach((color,i)=>stroke('M-6 '+(-3+i*3)+'h12',color,2.7));
          });
          star(x+12,y-13,.47);
        }
      });
    }
    function smile(y){
      if(!mouth||opt.joy>.4||['surprised','love','shy','cry'].includes(expression))return false;
      at(0,y,0,1,1,()=>{
        if(mouth==='o')oval(0,0,5,6,ink,null);
        if(mouth==='open'){oval(0,1,12,9,'#7a2639',ink,2.5);oval(0,5,7,4,pink,null);}
        if(mouth==='grin'){
          path('M-12-2Q0 14 13-3Z',snow,ink,2.4);
          stroke('M-5-1v5M2-1v6M7-1v4',ink,1.4);
        }
        const d={wob:'M-10 2q4-6 8-1t10-1',flat:'M-7 0H7',smirk:'M-9 1Q2 6 13-4',smile:'M-9-1Q0 12 9-1',frown:'M-7 3Q0-4 7 3'}[mouth];
        if(d)stroke(d,ink,2.9);
      });return true;
    }
    function head(){
      if(gender==='nu'&&wear.head!=='none')at(47,-27,.42,1.04,1.04,()=>bow(pink));
      if(gender==='nam'&&!wear.neck)at(31,39,.3,1,1,()=>{
        path('M-5-4Q-2 8-12 15L-1 13L3 6L10 11L20 6L5-4Z',blue,ink,2.5);
        dot(1,0,6,'#87baff',ink,2.3);
      });
    }
    function badge(){
      if(wear.neck)return;
      if(gender){
        const fill=gender==='nam'?blue:gender==='nu'?pink:stripe(c,-9,9);
        dot(0,0,10,gold,ink,2.5);dot(0,0,8,fill);
        if(gender!=='lgbt'){
          dot(gender==='nu'?0:-1,gender==='nu'?-2:1,3,null,snow,1.8);
          stroke(gender==='nu'?'M0 1v5M-2 4H2':'M1-1l4-4m-3 0h3v3',snow,1.65);
        }
      }
    }
    function propsAtDesk(){
      const signs=props.filter(key=>tools[key]);
      signs.forEach((key,i)=>{
        const upper=signs.length===1||['sweat','q','anger','bulb','clock','zzz','calendar','mail','heart','slide','gantt','bug','truck','balloon','chart','notes'].includes(key);
        const other=signs.some(s=>s!==key&&['sweat','q','anger','bulb','clock','zzz'].includes(s));
        const right=opt.fishing||!upper&&i!==0||upper&&(!other||i===0);
        const x=opt.fishing?88:right?96:-93;
        const y=opt.fishing?(i===0?-34:19):upper?-39:43;
        const special=typeof KZCharms!=='undefined'&&key===KZCharms.moon;
        const size=special?1.27:1;
        at(x,y+(special?4:1.68)*Math.sin(2*t+i),.1*Math.sin(t*1.5+i),size,size,()=>tools[key]());
      });
    }

    // Pocket-sized desk objects. Keep them separated from hats and tackle.
    function label(text,y=5,size=13,color=ink){
      c.textAlign='center';c.font='900 '+size+'px Segoe UI';c.fillStyle=color;c.fillText(text,0,y);
    }
    function glaze(color,top=-16,base=16){
      const sh=c.createLinearGradient(-5,top,4,base);
      const edge=({[gold]:'#de6c23',[jade]:'#096862',[coral]:'#be243f',[blue]:'#274a98',[pink]:'#cf2661',
        [paper]:'#e1b37c',[snow]:'#bad5e1',[navy]:'#161831'})[color]||'#83404a';
      sh.addColorStop(0,color);sh.addColorStop(.4,color);sh.addColorStop(1,edge);return sh;
    }
    function glass(){
      const g=c.createLinearGradient(-9,-12,11,11);
      ['#c8faf3','#77ddff','#519ee5','#584ead'].forEach((v,i)=>g.addColorStop(i/3,v));
      return g;
    }
    function sheet(color=snow){
      box(-14,-18,28,36,4,glaze(color),ink,2.6);
      stroke('M-10-14H9','#ffffff9c',1.8);
    }
    function lines(){stroke('M-8-7H8M-8-1H8M-8 5H3',navy,2.1);}
    function parcel(color){
      box(-16,-14,32,29,3,glaze(color),ink,2.6);
      box(-17,-14,34,8,2,glaze(color,-14,-6),ink,1.8);
      box(-4,-14,8,29,1,paper,ink,1.6);stroke('M-1-11V12',snow,2);
    }
    function watch(){
      dot(0,1,16,glaze(gold),ink,2.8);dot(0,1,12.5,snow,navy,1.5);
      for(let i=0;i<12;i++)at(0,1,i*Math.PI/6,1,1,()=>dot(0,-10,i%3?.7:1.2,navy));
      stroke('M0-6V1L6 5',ink,2.4);stroke('M0 1l-5 5',coral,1.6);dot(0,1,2.1,coral);
    }
    function screen(){
      box(-20,-15,40,30,5,glaze(navy),ink,2);box(-16,-11,32,22,3,glass(),ink,1.6);
      path('M-13-10H0L-12 10H-15V-7Z','#ffffff57',null);
      dot(18,1,1,snow);
    }
    const tools={
      cup(){
        dot(13,-2,7,paper,ink,2.5);dot(13,-2,3,null,ink,1.6);
        path('M-14-11H11V7Q11 16-2 16Q-14 15-14 7Z',glaze(coral),ink,2.7);
        oval(-1,-10,12,4,'#7f4c3c',paper,1.7);oval(-1,-10,8,2.7,'#cd8f55',null);
        stroke('M-5-10q4-3 7 0l-3 1',paper,1.2);stroke('M-4-17q-4-3 0-8M4-17q4-3 0-7',navy,2);
        stroke('M-10-3V5',paper,1.7);star(0,4,.56);
      },
      notes(){sheet(gold);lines();path('M4 18V8H14Z',paper,ink,2);dot(-4,-15,3.4,coral,ink,1.6);},
      sweat(){path('M0-19Q23 10 0 14Q-20 13 0-19Z',glass(),ink,2.8);stroke('M-4 2q-2 5 3 6',snow,2.5);},
      chart(){sheet();for(let j=0;j<3;j++)box(-10+j*7,5-j*6,5,6+6*j,1,[coral,gold,jade][j],ink,1.3);stroke('M-10-5L9-14M4-14H9V-10',coral,2.1);},
      anger(){pair(()=>{stroke('M4-15Q4-5 15-5M4 15Q4 5 15 5',ink,6);stroke('M4-15Q4-5 15-5M4 15Q4 5 15 5',glaze(coral),3.4);});},
      ceo(){path('M-22 12L-16-10H17L22 12Z',glaze(navy));stroke('M-18 9H18M-14-7H14',gold,1.4);label('CEO',6,14,gold);},
      mail(){box(-20,-13,40,26,4,glaze(paper));stroke('M-17 9L0-4L17 9','#bc8960',2);path('M-18-11L0 3L18-11',snow,ink,2.4);dot(0,4,5,coral,ink,1.6);star(0,4,.33);},
      calc(){sheet(jade);box(-10,-13,20,9,1,paper,ink,1.8);stroke('M3-8h3',navy,2);for(let i=0;i<9;i++)dot(-7+i%3*7,Math.floor(i/3)*6,2.5,i===8?coral:ink);},
      receipt(){sheet();lines();stroke('M2 11h7',coral,2.8);stroke('M-8 10v2M-5 10v2M-2 10v2',navy,1.3);},
      scroll(){sheet(paper);lines();pair(()=>dot(15,-15,4,'#8e5436',ink,2));box(-15,-19,30,8,3,glaze(gold,-19,-11),ink,2);dot(6,11,6,coral,ink,2);star(6,11,.37);},
      trophy(){
        pair(()=>{dot(12,-7,8,null,ink,5);dot(12,-7,8,null,gold,2.5);});
        path('M-12-15H12Q12 5 3 6V13H10V18H-10V13H-3V6Q-12 5-12-15Z',glaze(gold),ink,2.7);
        stroke('M-9-12H9M-8-9L-7-4',snow,2);dot(0,-4,6,navy);star(0,-4,.48);box(-11,13,22,6,2,navy,ink,1.6);stroke('M-5 16H5',gold,2);
      },
      like(){box(-17,-3,10,18,3,glaze(blue));dot(-12,9,1.8,snow);path('M-8 0L-1-7Q0-20 6-15L5-5H15Q21-4 14 12Q13 17-8 13Z',glaze(paper),ink,2.6);},
      folder(){path('M-20-14H-4L0-9H19V13H-20Z',gold,ink,2.5);box(-15,-7,30,20,1,snow,ink,2);path('M-20 14L-16-2H22L18 14Z',glaze(gold,0,14),ink,2.6);stroke('M-11 4h10',paper,3);},
      hourglass(){path('M-12-16H12Q12-6 3 0Q12 7 12 16H-12Q-12 8-3 0Q-12-6-12-16Z',glass());
        path('M-7-10H7L0-2ZM-9 14L0 6L9 14Z',gold,null);stroke('M0-3V8',gold,1.2);stroke('M-15-17H15M-15 17H15',ink,5);stroke('M-13-17H13M-13 17H13',gold,2);},
      heart(){path('M-15 12Q-19 12-19 6V-9Q-19-15-12-15H12Q19-15 19-8V6Q19 12 13 12H3L-5 19V12Z',glaze(paper),ink,2.5);
        path('M0 8C-26-8-6-15 0-7C9-16 23-6 0 8Z',glaze(pink,-9,7),null);dot(-6,-5,2,snow);},
      bulb(){dot(0,-4,13,glaze(gold,-14,10),ink,2.6);box(-6,7,12,9,3,blue,ink,2);
        stroke('M-5-5L0 0L5-5M0 0V7M17-9l4-3M-17-9l-4-3',ink,2);
        stroke('M-8-7q1-4 5-5M-4 11H4',snow,2);},
      wrench(){path('M3-7Q1-19 13-18L9-10L14-6L21-13Q24 1 9 0L-8 18Q-19 21-16 10Z',glaze(snow),ink,2.8);dot(-10,13,2,ink);stroke('M-5 7L4-2','#608baa',2.6);},
      clock(){pair(()=>{dot(11,-14,6,glaze(coral,-18,-9),ink,2);stroke('M9 12l4 5',ink,4);});watch();},
      finger(){sheet(navy);box(-10,-13,20,20,3,'#a9ebc8',ink,2);stroke('M-6 2C-7-14 7-14 6 2M-2 1Q0-9 2 1',jade,2.6);dot(0,12,2,jade);},
      torch(){path('M-8-16H8L5-4V17H-5V-4Z',glaze(blue),ink,2.4);box(-10,-18,20,6,2,gold,ink,2);
        oval(0,-17,8,2.5,paper,null);stroke('M-4-6H4M-4 11H4',ink,2);dot(0,1,2.5,coral,ink,1.2);},
      stapler(){box(-18,5,36,7,3,glaze(navy),ink,2);box(-14,-5,29,6,2,snow,ink,1.6);
        path('M-16 5L-18-4L15-11Q21-12 18-2Z',glaze(coral,-11,3),ink,2.6);dot(-13,0,1.9,paper);stroke('M4-6l10-2',paper,1.6);},
      plant(){
        path('M0 4Q-13-11 0-23Q13-11 0 4Z',glaze(jade,-23,2),ink,2);
        pair(()=>{path('M0 2Q-3-13 18-14Q17 3 0 2Z',glaze(jade,-14,0),ink,2);stroke('M3 0L12-9','#bbfba5',1.6);});
        path('M-14 0H14L10 17H-10Z',glaze(coral,0,17),ink,2.6);box(-15,-1,30,6,2,gold,ink,1.9);star(0,11,.41);
      },
      palette(){path('M-15 12C-31-12-4-24 11-13Q22-6 14 1Q1-2 7 10Q5 23-15 12Z',glaze(paper),ink,2.6);
        [blue,pink,gold,jade].forEach((k,j)=>dot(-12+j*7,-7+1.3*(2-j)**2,3.6,k));dot(-8,7,3,ink);
        stroke('M6 15L17-7',ink,5);stroke('M6 15L17-7',gold,2.4);oval(18,-10,3,6,coral,ink,1.5,.41);},
      brief(){box(-9,-17,18,10,3,gold,ink,2);box(-20,-11,40,26,4,glaze('#bc703d'),ink,2.7);
        pair(()=>box(11,-10,4,24,1,'#694038',null));stroke('M-18 0h36',ink,2.2);box(-4,-3,8,7,2,gold,ink,2);dot(0,0,1.2,snow);},
      q(){dot(0,0,16,glaze(paper),ink,2.5);dot(0,0,12,null,gold,1.6);label('?',8,23,coral);},
      clip(){sheet(gold);box(-10,-13,20,26,1,snow,ink,1.6);box(-7,-19,14,8,2,jade,ink,2);lines();stroke('M3 7l2 2 5-6',jade,2.4);},
      camera(){
        box(-9,-18,18,9,2,navy,ink,2);box(-20,-12,40,26,5,glaze(navy),ink,2.5);
        box(-19,-11,38,9,3,glaze(snow,-11,-2),null);box(-15,-16,6,4,1,coral,ink,1.4);
        dot(0,2,10,navy,gold,2);dot(0,2,7,glass(),ink,1.7);dot(-2,-1,2.6,snow);dot(3,5,1.2,paper);
        dot(13,-7,2.5,coral);stroke('M-15 1V8M-12 1V8','#7896a7',1.6);
      },
      mega(){box(-9,2,8,14,3,coral,ink,2);path('M-15-5L13-16V11L-15 5Z',glaze(paper),ink,2.6);
        box(-17,-6,8,12,2,blue,ink,2);oval(13,-2,5,15,glaze(coral),ink,2.5);oval(13,-2,2,9,navy,null);},
      bell(){dot(0,-11,5,gold,ink,2);path('M-16 7Q-14-15 0-11Q14-15 16 7Z',glaze(gold,-10,7),ink,2.6);
        stroke('M-10 1q2-6 6-7',snow,2.6);box(-18,6,36,7,2,navy,ink,2);stroke('M-12 9H9',gold,1.8);},
      phone(){sheet(navy);box(-10,-14,20,24,2,glass(),ink,2);dot(0,14,1.9,snow);
        for(let i=0;i<6;i++)box(-7+(i%3)*5,-2+Math.floor(i/3)*5,4,4,1,[jade,pink,snow,gold,blue,coral][i],null);
        box(-4,-15,8,3,1,ink,null);stroke('M-6-7H2',snow,1.6);},
      book(){sheet(blue);box(-13,11,26,5,2,paper,ink,1.7);box(-9,-12,20,12,2,paper,ink,1.6);
        stroke('M-17-9h7M-17 0h7M-17 9h7',ink,2.6);stroke('M-6-8H7M-6-5H2',navy,1.6);
        path('M3 7H9V20L6 17L3 20Z',coral,ink,1.5);},
      calendar(){sheet();box(-14,-17,28,9,3,coral,ink,2);pair(()=>stroke('M8-20V-14',ink,3));label('T4',10,16);},
      bag(){box(-9,-19,18,12,4,gold,ink,2);box(-15,-15,30,32,8,glaze(jade),ink,2.6);
        box(-12,0,24,13,3,glaze(gold,0,13),ink,2);stroke('M-9 5H9M6 6V9',ink,1.7);
        pair(()=>box(7,-14,4,16,1,navy,null));star(0,-7,.49);},
      piggy(){
        pair(()=>box(6,9,6,8,2,pink,ink,2));stroke('M-14 3Q-24 1-21-6Q-18-9-18-4L-22-2',ink,2);
        oval(0,2,17,13,glaze('#ff99bc',-7,16),ink,2.5);path('M5-8Q12-18 14-5Z',pink,ink,2);
        oval(15,5,7,5,pink,ink,2);dot(7,-1,2,ink);dot(14,5,1.1,ink);dot(18,5,1.1,ink);
        dot(-5,-13,6.5,gold,ink,2);stroke('M-6-16v5',snow,2);stroke('M-12-8H2',ink,2.5);
      },
      stamp(){box(-6,-18,12,17,4,glaze(gold),ink,2);box(-15,-2,30,9,2,navy,ink,2);
        stroke('M-13 13h26',coral,4);stroke('M-2-14v6',snow,2.4);stroke('M-11 1H11',gold,1.4);},
      gantt(){screen();stroke('M-12-6h10M-5 0h11M3 6h9',coral,3.8);stroke('M-1-6v4M7 0v4',navy,1.6);},
      stopwatch(){box(-4,-21,8,8,2,coral,ink,2);watch();},
      bug(){stroke('M-5-12l-5-6M5-12l5-6',ink,2.5);dot(0,-9,8,ink);oval(0,4,13,14,glaze(coral),ink,2.5);
        pair(()=>{dot(3,-11,1.6,paper);dot(6,1,2.4,ink);dot(7,9,2,ink);});
        stroke('M0-7V17M-14 1h-5m6 7-5 5M14 1h5m-6 7 5 5',ink,2.5);},
      loupe(){stroke('M3 5l13 13',ink,8);stroke('M6 8l9 9',gold,3.5);
        dot(-4,-4,13,glass(),ink,3.5);dot(-4,-4,10.7,null,paper,1.5);stroke('M-12-5l7-7',snow,2.6);},
      zzz(){path('M-14 13C-24 12-24-3-16-5Q-11-19 1-12Q15-16 17-4C25 0 22 13 15 13Z',glaze('#b9c0ff'),ink,2.4);
        stroke('M-13-2H-5L-13 7H-5M0-5H10L0 7H10',navy,2.4);star(14,-13,.6);},
      pillow(){
        path('M-15-11Q-27-18-19-4L-18 6Q-25 18-12 12Q1 17 12 12Q25 18 18 6L19-4Q27-18 15-11Q0-16-15-11Z',glaze('#d4b5ff'),ink,2.6);
        stroke('M-13-7Q-7-12 9-8',snow,2.5);star(7,2,.58);
      },
      balloon(){stroke('M0 8Q-9 15 3 25',ink,1.7);oval(0,-5,13,16,glaze(coral),ink,2.5);
        oval(-5,-11,3,5,snow,null);path('M0 10L-3 14H3Z',pink,ink,1.7);},
      gift(){parcel(pink);at(0,-14,.05,.72,.72,()=>bow(gold));},
      truck(){
        box(-20,-12,26,22,4,glaze(gold,-12,10),ink,2);path('M6-7H14L21 0V10H6Z',glaze(coral),ink,2);
        path('M9-4H13L17 1H9Z',glass(),ink,1.3);dot(18,6,1.8,paper);
        for(const x of [12,-11]){dot(x,11,5,navy,ink,2);dot(x,11,2,paper);}
        stroke('M-15-6H-5M-15-1H-10',paper,2.3);
      },
      box(){parcel('#e19b4a');box(5,-2,9,10,1,paper,ink,1.4);stroke('M7 1h5M7 4h3',ink,1.4);},
      chess(){path('M-14 16L-12 8H-8L-5-6H-11V-13H11V-6H5L8 8H12L14 16Z',glaze(gold),ink,2.6);
        stroke('M0-21v8M-4-18h8',ink,2.7);stroke('M-8 9H8',navy,2.4);dot(0,-9,2,coral);},
      tablet(){screen();path('M-14 9L-6-2L0 4L6-4L14 9Z',jade,navy,1.3);
        dot(-8,-6,2.8,paper);stroke('M6 12L19-4',ink,4.4);stroke('M7 11L19-4',gold,1.8);},
      keys(){
        stroke('M7-6l9 13-4 3',navy,6);stroke('M7-6l9 13-4 3',snow,3);
        dot(0,-8,9,glaze(gold,-17,3),ink,2.5);dot(0,-8,4,paper,ink,1.4);
        path('M-3 1H3V6H7V9H3V12H8V17H-3Z',gold,ink,2);stroke('M0 4V13',paper,1.5);
      },
      slide(){screen();path('M-5-8L9 0L-5 8Z',coral,ink,1.8);},
      mic(){
        path('M-6-6H6L4 17H-4Z',glaze(gold),ink,2.6);dot(0,-8,10,glaze(navy,-18,2),ink,2.5);
        stroke('M-7-10H7M-6-5H6M-3-15V-2M3-15V-2','#a5c5e4',1.6);dot(-3,-12,2.3,snow);
        stroke('M-4 4H4',navy,2.3);dot(0,9,1.7,coral);
      }
    };
    if(typeof KZCharms!=='undefined'){
      for(const charm of KZG.CHARMS)tools[charm.id]=()=>KZCharms.draw(c,charm.id,t);
    }
    return {eye,smile,face,head,badge,propsAtDesk,tools};
  }
  return {draw,collar,stripe};
})();
