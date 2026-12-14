// Each landing keeps the same hand, hook and water coordinates. This lets
// the user travel while a cast is still in progress.
function makeWorld(scene,pond){
  const T=THREE,{mesh,group,line,rounded,removeTree}=Plush;
  const {sin,cos,PI}=Math;
  const cream=0xffefc8,ink=0x232136,wood=0x86412e,cane=0xffac4c,red=0xf24839,
    jade=0x168877,leaf=0x6ead3f,ice=0x97dcfa,navy=0x225787,amber=0xffbe28;
  const waters={
    rain:[1,1,1],puddle:[1,1,1],lotus:[1,1,1],
    river:[1,1,1],croc:[1.01,.781,.51],onsen:[.81,1.07,1.23],
    sea:[.561,.75,1.334],cold:[1.491,1.176,1.46],deep:[.557,.289,.719]
  };
  let id,land,actions,orb,sky;
  const glow=c=>new T.MeshBasicMaterial({color:c});
  function b(g,c,x,y,z,w,h=w,d=w,a=0){
    const o=mesh(g,orb,c,x,y,z);
    o.scale.set(w,h,d);o.rotation.z=a;return o;
  }
  function block(g,c,x,y,z,w,h,d,r=.084){return mesh(g,rounded(w,h,d,r,3),c,x,y,z);}
  function pole(g,c,x,y,z,w,h,r=w,n=24){return mesh(g,new T.CylinderGeometry(r,w,h,n),c,x,y,z);}
  function rim(g,c,x,y,z,r,w,aspect=1){
    const o=mesh(g,new T.TorusGeometry(r,w,9,60),c,x,y,z);
    o.scale.y=aspect;o.rotation.x=PI/2;return o;
  }
  function buoy(o,speed,dx=.04,dy=.041){
    const {x,y}=o.position;
    actions.push(t=>{
      o.position.setX(x+dx*sin(t*speed*.63+3*x));o.position.y=y+dy*sin(t*speed+x);
      o.rotation.z=.047*cos(t*speed*.97+2*x);
    });return o;
  }
  function rock(x,z,r,c){
    const o=mesh(land,new T.DodecahedronGeometry(r,0),c,x,-.086,z);
    o.rotation.y=x;o.scale.y=.79;return o;
  }
  function tuft(x,z,h,c=leaf){
    const g=group(land,x,0,z);
    for(let i=-3;i<=3;i++){
      const a=i*.332;
      b(g,i%2?jade:c,.377*h*sin(a),h*.41*cos(a),.08*sin(14*i),.081*h,.56*h,.067*h,-a);
    }
    actions.push(t=>g.rotation.z=.043*sin(1.75*t+x));
  }
  function eyes(g,x,y,z,r){
    for(const s of [-1,1]){
      b(g,ink,x*s,y,z,r,r*1.082,r*.77);
      b(g,cream,x*s-.31*r,y+.39*r,z+r*.655,r*.269);
    }
  }
  function lantern(x,z,h,c=red){
    const g=group(land,x,h,z);
    line(land,wood,[[x+.526,0,z],[x+.49,h+.49,z],[x+.249,h+.644,z],[x-.108,h+.602,z]],.052);
    pole(g,wood,0,.383,0,.014,.471);
    const light=group(g);
    b(light,c,0,0,0,.292,.377,.291);
    for(let i=-3;i<=3;i++)rim(light,i%2?amber:c,0,i*.089,0,.292*Math.sqrt(1-(i*.231)**2),.016);
    for(const s of [-1,1])pole(light,wood,0,s*.366,0,.134,.086);
    pole(light,amber,0,-.51,0,.046,.218,.014);
    actions.push(t=>light.rotation.z=.114*sin(t*2.1+x));
  }
  function paper(x,z,size,c){
    const g=buoy(group(land,x,.043,z),2.17,.227,.039);
    g.scale.setScalar(size);
    const tri=(a,d,e,color)=>{
      const geo=new T.BufferGeometry().setFromPoints([a,d,e].map(p=>new T.Vector3(...p)));
      geo.computeVertexNormals();
      mesh(g,geo,new T.MeshStandardMaterial({color,side:T.DoubleSide}));
    };
    for(const s of [-1,1]){
      tri([0,.91,0],[s*.527,.19,.036],[0,.117,.057],s===1?cream:0xffcc77);
      tri([s*.747,.41,0],[s*.43,0,.211],[0,.096,.266],c);
      tri([s*.43,0,.211],[0,.096,.266],[0,0,.266],c);
    }
    g.rotation.y=-.266;
  }
  function puddle(){
    pond.pier.visible=true;
    lantern(3.529,-1.259,2.318);
    for(let i=0;i<5;i++)rock(-5.07+.229*i,-2.781,.461-.069*i,i%2?0x70856b:0x526356);
    tuft(-4.721,-2.741,1.846);tuft(-4.354,-2.148,1.042);
    tuft(-4.938,3.772,1.208);tuft(4.482,2.832,1.164);
    for(let i=0;i<3;i++)pole(land,wood,-4.07+.418*i,.298,-2.349,.101,.793-.165*i);
    for(let i=0;i<3;i++){
      const cane=group(land,-4.62+i*.242,-.061,-2.726+i*.131);
      cane.rotation.z=.16-i*.187;
      const h=2.14-.44*i;
      pole(cane,0x619732,0,h*.5,0,.086,h);
      for(let j=1;j<=3;j++)pole(cane,0xb4db5e,0,h*j/3,0,.099,.065);
      for(let j=-1;j<=1;j++)b(cane,j?leaf:jade,.231*j,h+.226,0,.119,.405,.067,-j*.94);
    }
    const duck=buoy(group(land,-2.287,-.01,-2.513),2,.61);
    b(duck,cream,0,.101,0,.418,.291,.266);
    b(duck,cream,.247,.428,.03,.236);
    b(duck,amber,.438,.365,.12,.145,.062,.122);
    b(duck,ink,.255,.471,.257,.037);
    b(duck,0xffdf93,-.183,.133,.167,.237,.131,.11,-.235);
    for(let j=0;j<2;j++){
      const child=duck.clone();
      land.add(child);child.scale.setScalar(.591);
      actions.push(t=>{child.position.copy(duck.position);child.position.x-=.78+j*.56;child.position.z+=.37+j*.13;child.position.y+=.05*sin(4*t+j);});
    }
    for(let i=0;i<16;i++){
      const p=b(land,glow(0xffef78),-4.412+(i%5)*.539,.979,-1.055+.38*i,.026);
      actions.push(t=>{p.position.y=.756+.504*sin(1.568*t+i);p.scale.setScalar(.016+.015*sin(t*2.6+i*12));});
    }
  }
  function street(){
    const slate=0x747498;
    block(land,0x545777,2.582,.174,-.082,5.688,.578,2.784,.166);
    for(let i=0;i<5;i++)for(let j=0;j<2;j++){
      const x=.276+1.159*i,z=-.784+1.379*j;
      block(land,[0xa7a8c0,0xb9b5c6,0x98a1c1][(i+j)%3],x,.482,z,1.15,.286,1.369,.068);
    }
    const umbrella=group(land,3.699,0,-1.022);
    pole(umbrella,wood,0,1.71,0,.047,2.305);
    umbrella.rotation.z=.091;
    const canopy=group(umbrella,0,2.288,0);
    for(let i=0;i<10;i++){
      const a=i*.2*PI,span=.62;
      const panel=group(canopy);panel.rotation.y=a;
      b(panel,i%2?0xffaa27:0xff7631,0,.257,span,.426,.173,.78).rotation.x=.395;
      b(panel,cream,0,-.042,1.31,.045);
    }
    b(canopy,amber,0,.532,0,.421,.155,.428);b(canopy,wood,0,.688,0,.098);
    actions.push(t=>canopy.rotation.y=.156*sin(t*1.52));
    for(const x of [3.469,3.869]){
      block(land,amber,x,.927,.486,.372,.621,.398,.076);
      b(land,amber,x,.793,.707,.193,.163,.318);b(land,ink,x,1.23,.482,.156,.015,.158);
      block(land,wood,x,.682,.598,.401,.105,.727,.044);
    }
    paper(-3.671,-1.87,.887,red);paper(-4.127,3.536,.564,cream);
    for(let i=0;i<7;i++){
      const x=-4.995+i*.753,z=(i%2?-2.696:3.517)+.54*sin(i*2);
      const g=buoy(group(land,x,.037,z),1.667,.217,.018);g.rotation.y=i*1.63;
      b(g,i%2?0xfe8742:amber,0,.023,0,.112,.028,.251);
      line(g,wood,[[0,.046,-.16],[0,.053,.07],[0,.05,.293]],.009);
    }
    rock(-5.152,-1.877,.593,slate);tuft(-4.818,-1.926,.754);tuft(4.576,3.381,.96);
  }
  function basket(){
    pond.garden.visible=true;
    const bridge=group(land,-3.58,.015,-3.055);
    bridge.rotation.y=-.123;
    const span=Array.from({length:11},(_,i)=>[(i-5)*.367,.19+.68*sin(PI*i/10),0]);
    line(bridge,0xa82551,span,.175);
    for(const side of [-.29,.29]){
      line(bridge,0xb62441,span.map(([x,y])=>[x,y+.52,side]),.049);
      line(bridge,amber,span.map(([x,y])=>[x,y+.58,side]),.024);
      for(let i=0;i<span.length;i+=2){
        const [x,y]=span[i];
        pole(bridge,red,x,y+.327,side,.051,.629);b(bridge,amber,x,y+.656,side,.081);
      }
    }
    for(const [i,[x,y]] of span.entries())block(bridge,i%2?0xe44357:0xf86e60,x,y+.054,0,.39,.13,.751,.045);
    for(let j=0;j<17;j++){
      const petal=b(land,j%2?0xff6fa2:0xfed9e5,0,0,0,.079,.026,.058);
      actions.push(t=>{
        const k=(t*.18+j*.217)%1;
        petal.position.set(-5+(j*1.33)%3.8+.89*k,2.9*(1-k),-2.3+(j*1.93)%5);
        petal.rotation.set(t+j,k*9,t*3);
      });
    }
    const g=group(land,1.781,0,.065);
    pole(g,wood,0,.246,0,1.842,.724,2.223,54).scale.z=.72;
    pole(g,0xe89748,0,.606,0,2.189,.04,2.206,54).scale.z=.72;
    for(let i=0;i<7;i++)rim(g,i%2?0xe5913a:0xb7652a,0,.091+i*.098,0,1.978+.0484*i,.063,.72);
    rim(g,cane,0,.727,0,2.293,.095,.72);
    for(let i=0;i<32;i++){
      const a=i*PI/16;
      b(g,i%4?wood:cream,2.299*cos(a),.73,1.664*sin(a),.052,.106,.086).rotation.y=-a;
    }
    const oar=group(land,3.666,.689,1.221);
    oar.rotation.z=.831;pole(oar,wood,0,0,0,.05,2.461);
    b(oar,cane,0,-.997,0,.209,.451,.108);oar.rotation.y=.544;
    lantern(3.875,-2.207,1.789,0xff6b89);
  }
  function market(){
    const boat=group(land,1.83,0,-.037);
    const stall=group(land,3.588,.558,-.524);
    for(const x of [-.63,.63])pole(stall,wood,x,1,-.315,.045,2);
    for(let i=-3;i<=3;i++){
      const color=i%2?red:cream;
      const roof=block(stall,color,i*.293,1.95,-.084,.308,.184,1.491,.072);
      roof.rotation.x=.31;
      b(stall,color,i*.293,1.634,.592,.166,.206,.081);
    }
    const festoon=[[-5.63,2.6,-3.1],[-3.73,2.08,-3.1],[-1.26,2.676,-3.1]];
    line(land,wood,festoon,.023);
    for(let j=0;j<7;j++){
      const light=group(land,-5.33+j*.627,1.873+.056*(j-2.78)**2,-3.1);
      pole(light,wood,0,.17,0,.012,.23);
      b(light,j%2?red:amber,0,0,0,.158,.208,.142);
      pole(light,glow(0xffda54),0,-.202,0,.06,.091);
      actions.push(t=>light.rotation.z=.152*sin(2*t+j));
    }
    pole(land,wood,-1.26,1.34,-3.1,.045,2.74);
    b(land,amber,-1.26,2.73,-3.1,.085);
    block(boat,0x773627,0,.21,0,4.089,.826,2.363,.335);
    block(boat,cane,0,.564,0,4.084,.124,2.237,.061);
    for(const s of [-1,1]){
      for(const [y,c,r] of [[.154,red,.135],[.339,jade,.106],[.487,cream,.059],[.613,wood,.087]]){
        line(boat,c,[[s*2.611,y+.528,0],[s*2.058,y+.081,1.021],[s*.724,y,1.156],[-.01*s,y,1.156]],r);
      }
      b(boat,wood,s*2.105,.496,0,.57,.227,.962,s*.644);
    }
    const g=group(land,3.535,.661,-.542);
    pole(g,wood,0,.269,0,.39,.53,.487);
    for(let i=0;i<9;i++)b(g,i%2?amber:0xe9492d,.316*sin(i*2.41),.584+.079*Math.floor(i/3),.316*cos(i*2.41),.177);
    b(g,0x5d984f,0,.889,0,.242);
    const trunk=group(land,4.463,0,-2.226);
    line(trunk,wood,[[0,0,0],[-.043,1.212,0],[-.574,2.479,0]],.137);
    for(let i=0;i<9;i++){
      const palm=group(trunk,-.576,2.469,0);
      palm.rotation.y=2.399*i;
      b(palm,i%2?leaf:jade,0,.202,.699,.306,.122,.891).rotation.x=i%2?.311:-.387;
    }
    for(let i=-1;i<=1;i++)b(trunk,0xa35827,-.554+i*.201,2.325,.179,.176,.223,.17);
    const trade=buoy(group(land,-3.721,0,-2.483),1.59,.372);
    for(let j=-2;j<=2;j++)block(trade,j%2?jade:cream,j*.38,.989,0,.396,.182,1.003,.083).rotation.x=.316;
    for(const x of [-.693,.693])pole(trade,wood,x,.596,0,.043,.76);
    b(trade,wood,0,.067,0,1.155,.245,.342);
    for(let i=-3;i<=3;i++)b(trade,i%2?leaf:amber,i*.229,.321,0,.146);
    pole(trade,wood,.246,.843,0,.034,1.592);
    for(let i=-1;i<=1;i++)b(trade,amber,.281+i*.094,1.396-.081*i*i,0,.067,.189,.068,i*.481);
  }
  function swamp(){
    for(let i=0;i<9;i++){
      const x=-.069+.484*i;
      pole(land,i%2?0xcf9231:0xb4822f,x,.372,0,.249,2.548,.249).rotation.x=PI/2;
      for(let j=-1;j<=1;j++){
        pole(land,0x725028,x,.372,j*1.086,.263,.053).rotation.x=PI/2;
      }
      b(land,0x714228,x,.372,1.27,.153,.155,.018);
    }
    for(const x of [3.77,4.27,-4.97]){
      const y=x>4?2.63:1.795;
      pole(land,wood,x,y*.485,-2.294,.216,y,.119);
      for(let i=-2;i<=2;i++){
        line(land,wood,[[x,y*.577,-2.294],[x+i*.237,.531,-2+.132*i],[x+.384*i,0,-1.882+.122*i]],.086);
        b(land,i%2?leaf:jade,x+.288*i,y+.163*cos(2*i),-2.242+.14*sin(i),.438,.42,.548);
      }
      line(land,leaf,[[x-.399,y,-2.257],[x-.56,y-.485,-2.176],[x-.446,y-.711,-2.186]],.026);
    }
    tuft(-4.464,3.335,.946);tuft(4.116,3.508,1.26);
    const croc=buoy(group(land,-3.245,.038,-1.673),1.65,.44,.057);
    croc.rotation.y=-.524;
    b(croc,0x439347,-.584,-.022,0,.838,.292,.416);
    for(let i=0;i<5;i++)pole(croc,0x266c49,-.576-.171*i,.244-.026*i,0,.133,.314,.007,5);
    b(croc,0x68af42,.206,.124,0,.622,.338,.472);
    for(const s of [-1,1]){
      b(croc,leaf,.237,.382,.24*s,.187);
      b(croc,cream,.303,.412,.286*s,.125);b(croc,ink,.362,.426,.345*s,.073);
    }
    block(croc,0x94c749,.763,.17,0,.98,.289,.716,.139);
    for(const s of [-1,1])b(croc,ink,1.091,.306,s*.179,.043);
    for(let i=0;i<4;i++)pole(croc,cream,.613+.176*i,.053,.332,.004,.136,.051);
  }
  function reef(){
    pole(land,0xf8ca7f,1.846,.162,.033,2.477,.913,1.996,10).scale.z=.794;
    rim(land,cream,1.846,.543,.033,2.072,.078,.802);
    for(const [x,z,r] of [[-4.81,-1.985,1.29],[-4.662,3.564,.916],[4.192,-1.699,1.596],[4.313,3.495,.897]]){
      rock(x,z,r*.587,0xa85d91);
      for(let j=0;j<3;j++){
        const g=group(land,x+.426*(j-1),.063,z+.47*sin(j*1.719));
        const c=[0xed4a53,0xff834c,0xcc52bd][j];
        g.rotation.z=.357*(1-j);g.scale.setScalar(r*(1.37-j*.216));
        for(const s of [-1,1]){
          const h=s===1?.691:.469;
          line(g,c,[[0,h-.143,0],[s*.224,h,0],[s*.28,h+.231,0]],.067);
          b(g,c,s*.28,h+.231,0,.066);
        }
        pole(g,c,0,.551,0,.118,1.112,.062);b(g,c,0,1.102,0,.063);
      }
      tuft(x+.356,z+.481,r*.762);
    }
    for(const [x,z,size] of [[3.304,.837,.321],[-3.416,3.654,.505],[3.879,-.67,.476]]){
      const g=Aquarium.make(x===3.879?'ngoctrai':'saobien').root;
      land.add(g);g.position.set(x,x===3.304?.722:.189,z);g.rotation.x=-.635;g.scale.setScalar(size);
    }
    const bubbles=glow(0xd8fffd);
    for(let i=0;i<15;i++){
      const o=rim(land,bubbles,i%2?-4.138:3.77,0,-1.347,.041*(1+i%3),.012);
      o.rotation.x=0;
      actions.push(t=>{o.position.y=(t*.47+i*1.379)%2.119;o.position.x=(i%2?-4.138:3.77)+.306*cos(t*1.12+i*3);});
    }
  }
  function sea(){
    block(land,navy,1.894,.143,0,4.366,.917,2.841,.443);
    block(land,cream,1.894,.459,0,4.432,.331,2.841,.154);
    block(land,red,1.894,.258,0,4.432,.151,2.85,.075);
    for(const x of [.395,1.147,2.613,3.383])b(land,ink,x,.431,1.414,.104,.104,.028);
    const ring=rim(land,red,1.853,.482,1.458,.326,.113);ring.rotation.x=0;
    for(let i=0;i<4;i++)b(land,cream,1.853+.323*cos(i*PI/2),.482+.323*sin(i*PI/2),1.466,.114,.114,.116);
    pole(land,wood,3.719,1.992,-.893,.055,2.843);
    const flag=group(land,3.725,3.068,-.886);
    block(flag,red,.457,0,0,.931,.491,.063,.03);
    b(flag,cream,.428,0,.032,.124,.124,.018);
    actions.push(t=>flag.rotation.y=.245+.33*sin(3.54*t));
    const rockX=-4.196;
    rock(rockX,-2.566,.831,0x605872);
    for(let i=0;i<5;i++)pole(land,i%2?red:cream,rockX,.628+i*.271,-2.532,.363-i*.026,.278,.337-i*.026);
    pole(land,navy,rockX,1.862,-2.532,.434,.114);
    pole(land,glow(0xffed78),rockX,2.092,-2.532,.216,.436);
    pole(land,red,rockX,2.393,-2.532,.406,.331,.014);
    for(let i=-1;i<=1;i++)b(land,navy,rockX+.245*i,2.071,-2.436,.024,.233,.024);
    for(let i=0;i<3;i++){
      const g=group(land,-2.836+i*.741,2.268+.413*sin(i*3.81),-2.566);
      const wings=[-1,1].map(s=>line(g,cream,[[0,0,0],[s*.157,.094,0],[s*.338,.047,0]],.037));
      actions.push(t=>{g.position.x=-2.966+i*.741-.545*cos(.85*t+i);wings.forEach((o,j)=>o.rotation.z=(j?1:-1)*.433*sin(6*t+i));});
    }
    const marker=buoy(group(land,-4.379,.124,2.736),2,.13,.104);
    b(marker,red,0,0,0,.323,.392,.296);rim(marker,cream,0,.104,0,.314,.047);
    pole(marker,ink,0,.433,0,.024,.356);b(marker,amber,0,.628,0,.083);
  }
  function glacier(){
    const floe=(x,y,z,r,h)=>{
      pole(land,0x4eb6dc,x,y-h*.531,z,r,h*.93,r*.957,8).scale.z=.741;
      pole(land,0xe3f9ff,x,y-.058,z,r*.954,.116,r*.911,8).scale.z=.741;
    };
    floe(1.85,.626,0,2.529,.88);floe(-3.877,.298,-1.57,1.152,.416);
    floe(-4.534,.205,3.17,.657,.253);floe(3.438,.115,3.962,.981,.125);
    for(let i=0;i<5;i++){
      const x=3.928+.412*sin(i*3.53),y=1.31+.467*sin(2*i);
      const o=pole(land,i%2?ice:0x66afef,x,y*.473,-1.418+.326*cos(i*2),.573,y*1.364,.007,5);
      o.rotation.z=-.315+.135*i;
      pole(land,0xfaffff,x-.17*o.rotation.z*y,1.035*y,o.position.z,.173,.403*y,.001,5).rotation.z=o.rotation.z;
    }
    const bird=group(land,-3.837,.297,-1.564);
    b(bird,navy,0,.551,0,.419,.612,.382);
    b(bird,cream,0,.528,.152,.361,.507,.297);eyes(bird,.153,.741,.407,.062);
    b(bird,amber,0,.63,.431,.082,.051,.081);
    for(const s of [-1,1]){
      b(bird,amber,s*.167,.039,.179,.153,.057,.181);
      b(bird,navy,s*.374,.477,0,.127,.287,.095,s*.576);
    }
    actions.push(t=>{bird.rotation.z=.134*sin(2.154*t);bird.rotation.y=.513+.21*sin(1.7*t);});
  }
  function abyss(){
    const steel=0x344570,cyan=glow(0x6afaf8);
    pole(land,steel,1.784,.197,0,2.319,.731,2.334,36).scale.z=.693;
    pole(land,0x7480aa,1.784,.568,0,2.327,.116,2.331,36).scale.z=.693;
    rim(land,cyan,1.784,.47,0,2.344,.036,.695);
    for(let i=-4;i<5;i++)b(land,cyan,1.784+2.331*sin(.319*i),.214,1.616*cos(.319*i),.073);
    for(const [x,z,size,c] of [[-3.816,-1.463,.832,0xb678ff],[-2.614,-2.895,.468,0x6fc1ff],[3.611,-1.467,1.006,0xff6dae],[-4.15,3.362,.382,0x77d1ef]]){
      const g=buoy(group(land,x,size*1.27,z),1.62,.274,.226);
      g.scale.setScalar(size);
      const lum=new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.379,roughness:.267});
      b(g,lum,0,.423,0,.711,.527,.633);rim(g,cyan,0,.255,0,.665,.045,.904);
      for(let i=0;i<7;i++){
        const x=(i-3)*.163;
        const w=line(g,lum,[[x,.213,0],[x+.133,-.324,.014],[x-.072,-.633,.054],[x+.082,-.94+.176*cos(i),0]],.05);
        actions.push(t=>w.rotation.z=.193*sin(t*2.8+i*.87));
      }
      eyes(g,.26,.464,.572,.086);
      for(let i=-1;i<=1;i++)b(g,cyan,i*.179,.754,.396,.046);
    }
    for(const x of [3.699,-4.809]){
      const base=group(land,x,0,2.689);
      for(let i=-2;i<=2;i++)b(base,i%2?0x6959e8:0xb450c6,i*.231,.083,.351*sin(i*2.87),.142,.729+.245*cos(i*1.79),.155,-i*.429);
    }
  }
  const types={rain:street,puddle,lotus:basket,river:market,croc:swamp,onsen:reef,sea,cold:glacier,deep:abyss};
  function set(next){
    if(id===next||!Object.hasOwn(types,next))return;
    removeTree(land);
    actions=[];id=next;land=group(scene);orb=new T.SphereGeometry(1,18,12);
    pond.garden.visible=pond.pier.visible=false;
    // Horizon and foreground colours are in the water shader's display space.
    const ramps={
      rain:[[.22,.41,.69],[.64,.83,.98]],puddle:[[.06,.46,.36],[.63,.9,.52]],
      lotus:[[.39,.23,.64],[1,.69,.83]],river:[[.78,.32,.17],[1,.87,.43]]
    };
    const [far,near]=ramps[id]||[[.08,.55,.62],[.36,.82,.77]];
    pond.abyss.fromArray(far);
    pond.shallow.fromArray(near);
    types[id]();
    sky=group(land);
    sky.layers.set(1);
    // One draw call for the drifting snow, rain or bioluminescent plankton.
    const count=66,mat=new T.MeshBasicMaterial({color:0xe2feff,transparent:true,opacity:.72,depthWrite:false});
    const drops=new T.InstancedMesh(new T.SphereGeometry(1,6,4),mat,count);
    drops.layers.set(1);drops.frustumCulled=false;
    sky.add(drops);
    const o=new T.Object3D();
    const ripples=Array.from({length:8},(_,i)=>rim(sky,glow(0xa6efff),-4.721+1.22*i,.032,i%2?3.17:-2.575,.2,.009));
    actions.push((t,weather)=>{
      const wet=['rain','storm'].includes(weather),deep=id==='deep',cold=id==='cold',drip=!deep&&!cold;
      sky.visible=wet||deep||cold;
      if(!sky.visible)return;
      const wind=weather==='storm'?.583:.155;
      for(let i=0;i<count;i++){
        const v=((i*.618+t*(drip?1.258:deep?-.108:.194))%1+1)%1,y=(1-v)*4.231;
        const x=-5.15+(i*3.92)%10.018+(drip?wind*y:.22*sin(2*t+i)),z=-3.51+(i*1.752)%7.616;
        o.position.set(x,y,z);
        const r=.013+(i%4)*.009;
        if(drip)o.scale.set(.009,.117,.009);else o.scale.setScalar(r);
        if(x>-.513&&x<2.684&&z>-.62&&z<2.264)o.scale.setScalar(0);
        o.rotation.z=drip?-wind:0;o.updateMatrix();drops.setMatrixAt(i,o.matrix);
      }
      drops.instanceMatrix.needsUpdate=true;
      ripples.forEach((r,i)=>{r.visible=drip;r.scale.setScalar(((t*1.496+i*.383)%1)*1.613);});
    });
  }
  function tick(t,weather,night=false){
    pond.tint.fromArray(waters[id]);
    if(night)pond.tint.multiply(new T.Vector3(.781,.806,1.081));
    if(weather==='storm')pond.tint.multiplyScalar(.773);
    if(weather==='fog')pond.tint.lerp(new T.Vector3(2.2,1.1,1.3),.29);
    actions.forEach(fn=>fn(t,weather));
  }
  return {set,tick};
}