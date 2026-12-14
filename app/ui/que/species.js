// Sculpt dimensions are local half-extents. The front is +Z. The shared
// shoulder space lets each animal keep its proportions while reaching a key
// or holding the rod at the same contact point.
const ZooSpecies=(()=>{
  const T=THREE,V=T.Vector3;
  const {group,mesh,ball,line,coat,oval,sweep,color,smooth,clamp}=Plush;
  const sides=[-1,1],ink=0x341d28,cream=0xffefd2,rose=0xff9898,gold=0xffbb32;
  // coat, marking, feet, skull, head centre, body, ear type, eye spacing and elevation
  const shapes={
    ty:  [0x9094ba,0xffeedb,0xf2acac,[1.065,.917,.897],1.87,[.672,.81,.604],'fan',.452,.014],
    suu: [0x597889,0x9cb2ba,0x30303f,[1.18,.882,.851],1.98,[.922,.967,.761],'fold',.601,.04],
    dan: [0xff9233,cream,0xffce86,[1.156,1.016,.921],2.047,[.824,.944,.68],'disc',.494,-.05],
    mao: [0xfff2d7,0xff9a47,cream,[1.18,.963,.921],2.03,[.758,.931,.654],'point',.502,-.04],
    thin:[0x26bc91,0xffed97,0x148874,[1.116,.859,.911],1.986,[.734,.916,.634],'fin',.54,.047],
    ty2: [0x75c94a,0xffed92,0x449243,[1.185,.817,.999],2.003,[.509,.91,.50],'',.553,.012],
    ngo: [0xb96941,0xffdcac,0x532b2f,[.943,1.023,.961],1.982,[.756,.934,.757],'long',.508,.038],
    mui: [0xfff4df,0xf5ceb1,0x61373b,[1.049,.905,.852],1.946,[.793,.904,.623],'flop',.483,.004],
    than:[0x995033,0xffca83,0xffbc75,[1.093,.984,.908],2.031,[.704,.916,.611],'lobe',.445,-.045],
    dau: [0xfff4db,0xffcc65,0xffa52d,[1.008,.895,.892],2.012,[.902,.967,.761],'',.447,-.048],
    tuat:[0xe68938,0xffefcc,cream,[1.168,.964,.913],1.973,[.817,.905,.708],'point',.485,-.077],
    hoi: [0xffb4b3,0xffe2d7,0x9b515e,[1.147,.951,.954],1.988,[.863,.905,.806],'pig',.543,-.049],
    panda:[0xfff5e6,0x302731,0x302731,[1.204,.99,.914],1.974,[.898,.945,.801],'disc',.469,-.043],
    capy:[0xb67a44,0xe1ab66,0x744539,[1.09,1.025,1.01],1.908,[.933,.939,.782],'tiny',.568,.056],
    tho:[0xfff6ee,0xfdd0c4,0xfff4ed,[1.03,.893,.851],1.79,[.702,.813,.636],'bunny',.424,-.042],
    cao:[0xee6019,cream,0x462531,[1.137,.918,.914],1.961,[.702,.926,.634],'fox',.493,.013],
    canhcut:[0x283855,0xfff6e2,0xff9f24,[1.156,1.013,.956],2.014,[.941,.975,.794],'',.46,-.071],
    ech:[0x77db71,0xfff5c3,0x59b965,[1.169,.798,.827],1.828,[.856,.854,.731],'',.597,.309],
    rua:[0x62d698,0xffeeab,0x57bc7b,[1.019,.84,.829],1.837,[.783,.791,.71],'',.491,.043],
    raica:[0x945233,0xffd9a1,0x583127,[1.064,.854,.862],1.99,[.702,1.009,.591],'tiny',.468,.03],
    hama:[0x9081ad,0xc9afd4,0x735f94,[1.088,.856,.854],1.99,[.971,.98,.825],'nub',.615,.196],
    luoi:[0xbc8656,0xffebbf,0x754a40,[1.12,.941,.859],1.983,[.762,.962,.627],'',.455,-.013],
    voi:[0x7cadd5,0xb9e8f6,0x6492be,[1.009,1.017,.894],2.029,[.932,1.022,.79],'elephant',.488,-.062],
    tuanloc:[0xce8050,0xffebbe,0x532f2a,[1.114,.949,.895],1.952,[.788,.894,.695],'doe',.502,-.023],
    gian:[0x7c3e2a,0xe7993c,0x4d2633,[1.013,.864,.864],1.898,[.633,1.069,.529],'',.395,.043],
    thanlan:[0x41b793,0xcfff84,0x68c969,[1.116,.864,.979],1.916,[.624,.985,.565],'',.579,.106],
    vit:[0xffda50,0xffefaa,0xf78c24,[1.106,.94,.92],1.981,[.849,.962,.754],'',.469,-.083],
    aq:[0xfff6df,0x24243e,0xfdf2d9,[1.022,.94,.865],2.08,[.644,.904,.55],'',.389,.086]
  };
  const bell=x=>Math.exp(-x*x);
  const spot=(x,y,rx,ry,w=.14)=>smooth(1+w,1-w,(x/rx)**2+(y/ry)**2);
  function create(id,options={}){
    if(id==='gautrucdo')return makeRedPanda(options);
    const [original,patch,feet,[w,h,d],cy,[bw,bh,bd],ear,eyeX,eyeY]=shapes[id];
    const is=(...ids)=>ids.includes(id);
    const bare=is('ty2','ech','thanlan','gian','aq','rua','voi','hama');
    const hoof=is('suu','ngo','mui','tuanloc','hoi'), bird=is('canhcut','vit','dau');
    const fur=options.fur||original;
    const root=new T.Group(),torso=group(root),head=group(torso,0,cy,0);
    const {iris,gaze}=glassEyes(),eyes=[],ears=[],joints=[],arms=[];
    const fleece=bare?0:is('hoi')?.51:1;
    function plush(host,c,pos,size,e=1,fuzz=1) {
      const fn=typeof c==='function'?c:()=>color(c);
      const o=coat(host,oval(...size,e),fn,{cols:44,rows:26,density:2700*fuzz,length:.039});
      o.position.set(...pos);
      return o;
    }
    function pod(host,c,pos,size,angle=0,fuzz=fleece){
      const o=fuzz?plush(host,c,pos,size,.975,fuzz):ball(host,c,pos,size);
      o.rotation.z=angle;
      return o;
    }
    function arc(host,c,pts,r,ref){
      const rad=t=>typeof r==='function'?r(t):r;
      const shape=sweep(pts,v=>{const a=rad(v);return [a,a]},ref);
      return coat(host,shape,typeof c==='function'?c:()=>color(c),{cols:22,rows:44});
    }
    function stem(host,c,pts,r) {
      line(host,c,pts,r);
      for(const p of [pts[0],pts.at(-1)])ball(host,c,p,[r,r,r]);
    }
    function tuft(host,c,x,y,z,dx,dy,r){
      return arc(host,c,[[x,y,z],[x+.25*dx,y+dy*.6,z+.018],[x+dx,y+dy,z-.068]],v=>r*(1-v**2));
    }
    const base=color(fur),mark=color(patch);
    const stripe=color(0x51282a);
    function mask(p){
      const a=p.x/w,x=Math.abs(a),y=p.y/h,front=smooth(-.04,.49,p.z);
      const c=base.clone();
      const dye=(hex,m)=>c.lerp(color(hex),clamp(m*front));
      const patchAt=m=>c.lerp(mark,clamp(m*front));
      if(is('ty','raica','tuanloc','tuat','cao','dan','thin','thanlan','ty2')){
        const dip=is('cao','tuat')?.41:.15;
        const edge=(is('ty2','thanlan')?-.16:-.331)+dip*smooth(.38,1,x);
        patchAt(smooth(edge+.031,edge-.021,y));
      }
      if(is('tuat','tuanloc','dan','thin','suu'))dye(cream,spot(x-.442,y-.257+.205*(x-.442),.131,.071));
      if(is('dan')){
        const fangs=.413+.338*smooth(.15,.58,x)+.167*bell((x-.184)/.094);
        dye(0x56201a,smooth(fangs-.021,fangs+.018,y));
        for(const [yy,len] of [[.147,.29],[-.04,.224],[-.216,.16]]){
          const k=clamp((x-1+len)/len);
          dye(0x54231b,smooth(.019,-.019,Math.abs(y-yy-.09*k)-.078*k));
        }
      }
      if(is('mao')){
        c.lerp(mark,spot(a+.65,y-.65,.664,.789,.06));
        c.lerp(stripe,spot(a-.681,y-.49,.547,.537,.09));
        dye(0xc05c23,.74*spot(x-.426,y-.25,.136,.047));
      }
      if(is('panda'))patchAt(spot(x-.434,y+.084+.954*(x-.434),.241,.336,.1));
      if(is('canhcut')){
        const edge=.685-.24*bell(x/.226)-.892*x*x;
        patchAt(smooth(edge+.045,edge-.03,y)*smooth(.969,.829,x));
        dye(0xff967e,.868*spot(x-.615,y+.237,.165,.113,.665));
      }
      if(is('vit')){
        patchAt(smooth(-.209,-.79,y));
        dye(0xff8862,.853*spot(x-.585,y+.277,.163,.12,.441));
      }
      if(is('ech')){
        dye(0x23b178,.69*smooth(.342,.981,y));
        patchAt(smooth(-.34+x*.18,-.404+x*.18,y));
        dye(0xff8976,.963*spot(x-.654,y+.093,.128,.093,.341));
      }
      if(is('rua')){
        patchAt(smooth(-.197+.152*x*x,-.321+.152*x*x,y));
        dye(0xff8875,.833*spot(x-.65,y+.107,.153,.107,.486));
        if(is('rua'))for(const [a,b,r] of [[.63,.38,.084],[.512,.53,.065],[.745,.253,.045]])
          dye(0x228a5f,.773*spot(x-a,y-b,r,r*1.1));
      }
      if(is('hoi')){
        dye(0xffddd0,smooth(-.168,-.88,y)*.753);
        dye(0xff627c,.633*spot(x-.619,y+.263,.191,.141,.698));
        for(const [a,b] of [[.531,-.234],[.635,-.215],[.738,-.239]])dye(0xe46764,spot(x-a,y-b,.024,.031));
      }
      if(is('tuanloc')){
        patchAt(spot(x-.399,y+.204,.418,.429,.35)*.851);
        patchAt(smooth(.149,.017,x-.08*bell((y-.42)/.227))*.896);
        dye(0xff9673,.67*spot(x-.68,y+.267,.158,.093,.72));
      }
      if(is('than')){
        patchAt(Math.max(spot(x-.333,y+.091,.433,.551),spot(x,y+.462,.684,.389)));
      }
      if(is('luoi')){
        patchAt(spot(x,y+.051,.904,.792));
        dye(0x5a3535,spot(x-.653,y+.182+.68*(x-.653),.373,.182));
      }
      if(is('ngo'))dye(cream,smooth(.033,-.013,x-.127-.105*bell((y-.51)/.23)));
      if(is('tuanloc','thanlan','ty2'))for(const [xx,yy] of [[.233,.458],[.398,.635],[.561,.477]])
        dye(patch,spot(x-xx,y-yy,.049,.058)*.79);
      if(!is('aq','panda','vit','ech','canhcut','tuanloc','rua','hoi','capy','hama','suu','ngo','gian','luoi'))
        dye(0xff8182,.69*spot(x-.69,y+.227,.145,.084,.83));
      const occlusion=spot(x-eyeX/w,y-eyeY/h,.185,.215,.81);
      return features.dye(p,c).multiplyScalar(1-.31*front*occlusion);
    }
    const cheek=y=>1+(is('cao','tuat','dan','mao','vit','hoi','rua','canhcut','tuanloc')?.112:.048)*bell((y+.252)/.362);
    const round=is('suu','capy','hama','ech')?.836:1;
    const face=oval(w,h,d,round),features=ZooFace.create(id);
    function surface(x,y){
      const nx=x/(w*cheek(y/h)),ny=y/h;
      const lat=Math.sqrt(Math.max(0,1-Math.abs(ny)**(2/round)))**round;
      return d*lat*(Math.max(0,1-Math.abs(nx/(lat||1))**(2/round)))**(round/2)+features.relief(x,y);
    }
    coat(head,(u,v)=>{
      const p=face(u,v);p.x*=cheek(p.y/h);
      if(p.z>0)p.z+=features.relief(p.x,p.y)*smooth(0,.29,p.z);
      return p;
    },mask,
      {print:features.print,cols:150,rows:92,density:5100*fleece,length:.042,groom:(v,p)=>v.set(p.x,-.41+p.y*.74,-.264)});
    function earPair(s){
      if(!ear)return;
      const pivot=group(head,0,0,0);
      pivot.scale.x=s;
      const position=(x,y,z=-.032)=>pivot.position.set(x*s,y,z);
      let tone=fur;
      if(ear==='disc'&&is('panda'))tone=patch;
      if(is('mao'))tone=s===1?0x52272a:patch;
      if(['point','fox','long','fin','doe','fold','flop','bunny','pig'].includes(ear)){
        const [x,y,width,length,tilt,inner]={
          point:[.772,.72,.362,.506,-.382,rose],
          fox:[.733,.705,.371,.663,-.398,0x622836],
          long:[.604,.851,.216,.402,-.276,0x74322c],
          fin:[.843,.534,.226,.463,-.965,patch],
          doe:[1.014,.455,.266,.532,-1.161,0xf78e81],
          fold:[1.062,.188,.225,.421,-1.823,0xe39e8e],
          flop:[.997,.052,.237,.452,-2.54,0xeaa18c],
          bunny:[.417,.927,.257,.711,-.135,rose],
          pig:[.879,.636,.373,.501,-.905,0xf67c87]
        }[ear];
        position(x,y);
        pivot.rotation.z=tilt;
        pivot.rotation.y=.24*s;
        if(ear==='bunny'&&s>0)pivot.rotation.z=-.342;
        const mat=oval(width,length,.199,.881);
        coat(pivot,(u,v)=>{
          const p=mat(u,v);p.x*=1-(ear==='bunny'?.029:.483)*p.y/length;
          if(ear==='pig'){p.z+=.42*v*v;p.x+=.24*v*v;}
          return p;
        },(p,u,v)=>color(tone).lerp(stripe,ear==='fox'?smooth(.76,.81,v):0),
        {cols:48,rows:32,density:3800*fleece,length:.041});
        const innerSurface=pod(pivot,inner,[0,.021,ear==='pig'?.207:.165],
          [width*.59,length*.793,.077],0,0);
        if(ear==='pig'){innerSurface.position.set(.073,.04,.291);innerSurface.rotation.x=.458;}
      } else {
        const [x,y,rx,ry]={
          fan:[.9,.541,.512,.549],disc:[.861,.694,.349,.372],lobe:[1.073,.033,.368,.394],
          tiny:[.849,.573,.206,.222],nub:[.696,.766,.167,.203],elephant:[1.006,.095,.646,.751]
        }[ear];
        position(x,y,-.083);
        pivot.rotation.y=s*.33;
        pod(pivot,tone,[0,0,0],[rx,ry,.225]);
        if(!is('panda'))pod(pivot,is('dan','capy','raica')?0x58222d:is('than')?patch:rose,[0,0,.134],
          [rx*.78,ry*.77,.124],0,.23*fleece);
      }
      ears.push({pivot,angle:pivot.rotation.z});
    }
    for(const s of sides)earPair(s);
    const horn=(pts,r,c=cream)=>arc(head,c,pts,t=>r*(1-t)**.5);
    for(const s of sides){
      const mirror=ps=>ps.map(([x,y,z])=>[x*s,y,z]);
      if(is('suu'))horn(mirror([[.712,.502,0],[1.044,.588,-.05],[1.382,.867,-.073],[1.48,1.281,-.102]]),.237);
      if(is('mui'))horn(mirror([[.603,.659,-.12],[.764,1.029,-.139],[.979,1.178,-.06],[1.159,1.03,.03],[1.046,.887,.064]]),.174,0xbb7945);
      if(is('tuanloc')){
        const amber=0x743a29;
        const tree=group(head,s*.492,.623,-.124);tree.scale.x=s;
        stem(tree,amber,[[0,0,0],[.115,.382,0],[.383,.591,.02],[.462,.867,.092]],.106);
        stem(tree,amber,[[.146,.421,0],[.057,.604,0],[.063,.744,.018]],.086);
        stem(tree,amber,[[.397,.615,0],[.612,.638,0],[.695,.744,.04]],.083);
        for(const [x,y,z] of [[.462,.868,.092],[.063,.745,.018],[.695,.745,.04]])pod(tree,0xa75836,[x,y,z],[.092,.102,.089]);
      }
      if(is('thin')){
        const antler=gold,base=.458;
        stem(head,antler,mirror([[base,.601,.004],[.677,1.049,-.024],[.968,1.227,0],[1.038,1.481,.045]]),.092);
        stem(head,antler,mirror([[.681,1.086,0],[.594,1.394,-.045]]),.076);
      }
      if(is('gian')){
        const stalk=group(head,.41*s,.697,0);
        stem(stalk,ink,mirror([[0,0,0],[.205,.506,.005],[.615,.738,.064],[.89,.57,.086]]),.032);
        ball(stalk,patch,[.89*s,.57,.086],[.077,.085,.084]);
        joints.push(t=>stalk.rotation.z=s*.137*Math.sin(t*3));
      }
      if(is('ty','mao','raica','cao','dan')){
        for(let j=0;j<3;j++){
          const y=-.304+j*.108;
          const x=.757*w;
          const z=surface(x,y);
          const len=is('ty','raica')?.623:.486;
          line(head,is('raica')?cream:0x68363b,mirror([[x,y,z+.019],[x+.198,y+.026*(j-1),z+.03],[x+len,y+.092*(j-1),z-.084]]),.0095);
        }
      }
    }
    if(is('mui','suu','than','dan','ty','thin','tuat')){
      for(let i=-1;i<=1;i++){
        const c=is('suu','thin')?patch:is('than')?0x7b3b2f:fur;
        if(is('mui'))pod(head,c,[i*.233,.814-.023*i*i,.341],[.246,.236,.218],0,1.4);
        else tuft(head,c,-.081+i*.164,h-.086,.062,.228-.056*i,.226-.066*i*i,.14);
      }
    }
    if(is('ngo')){
      for(let i=0;i<7;i++)pod(head,feet,[0,.95-i*.206,-.287-.49*Math.sin(i*.421)],[.388,.327,.256],.23);
      for(let i=0;i<3;i++)pod(head,feet,[-.302+i*.214,.765+.087*i,.584-.111*i],[.172,.424,.126],-.721);
    }
    const builtIn={head:group(head),face:group(head),neck:group(torso),back:group(torso)};
    if(is('capy')){
      const sprout=group(builtIn.head,0,h-.033,.053);
      pod(sprout,0xff8a14,[0,.187,0],[.372,.27,.36],0,0);
      sprout.rotation.z=-.115;
      const y=.46;
      stem(sprout,0x439041,[[0,y-.174,0],[0,y+.084,0]],.027);
      for(const s of sides)pod(sprout,s>0?0x78c732:0x35a254,[.147*s,y+.075,0],[.199,.091,.078],.49*s,0);
      joints.push(t=>sprout.rotation.z=.145*sin(t*2));
    }
    if(is('dau')){
      builtIn.crest=group(head);
      for(let i=-1;i<=1;i++)pod(builtIn.crest,0xef3431,[.238*i,.974-.102*i*i,0],[.181,.385,.174],-.382*i,0);
      for(const s of sides)pod(head,0xe53724,[s*.102,-.541,.767],[.131,.214,.135],s*.307,0);
    }
    const traits={root,head,builtIn,joints,h,w,d,stem,pod,arc,roundLeaf};
    if(is('aq'))ZooDetails.author(traits);
    if(is('vit'))ZooDetails.duck(traits);
    if(is('thin','thanlan')){
      for(let i=0;i<6;i++)tuft(head,is('thin')?0xff7631:patch,0,h-.038-.183*i,-.024-.186*i,.012,.346,.169);
      if(is('thin'))for(const s of sides)for(let i=0;i<3;i++)
        tuft(head,0xff8732,s*(.891+.081*i),-.424+i*.302,-.086,.406*s,.339,.196);
    }
    const sin=Math.sin;
    const lids=is('capy','luoi');
    for(const s of sides){
      const socket=Plush.eyeSocket(head,eyeX*s,eyeY,surface);
      const {open,patch,paint}=socket;
      const r=lids?.133:is('vit','gian','canhcut','hoi','tuanloc','rua','ech','thanlan')?.176:.16;
      if(is('aq')){
        paint(open,c=>{
          c.rotate(-s*.12);
          c.fillStyle='#fff5db';
          c.fill(new Path2D('M-13-3 Q0-1 13-3 Q11 8 0 8 Q-12 8-13-3'));
          c.fillStyle='#34202b';
          c.fill(new Path2D('M-4-2 H8 Q9 7 2 7 Q-5 7-4-2'));
          c.strokeStyle='#34202b';c.lineWidth=2.8;
          c.stroke(new Path2D('M-13-3 Q0-1 13-3'));
          c.beginPath();c.arc(0,.5,1.5,0,Math.PI*2);c.fillStyle='white';c.fill();
        });
      }else{
        if(is('ech','thanlan'))paint(open,c=>{
          c.fillStyle='#fff2ce';c.beginPath();c.ellipse(0,0,14,15,0,0,Math.PI*2);c.fill();
        },.009);
        patch(open,r,r*(lids?.73:1.08),iris);
      }
      eyes.push(socket);
    }
    let trunk;
    if(is('voi')){
      trunk=ZooDetails.trunk(root,head,fur);
      for(const s of sides)horn([[.29*s,-.269,.731],[.356*s,-.437,.914],[.454*s,-.373,1.053]],.085);
    }
    if(is('thin'))for(const s of sides){
      const start=surface(.31,-.243);
      stem(head,gold,[[.31*s,-.243,start],[.654*s,-.336,start+.041],[1.064*s,-.157,.876],[1.197*s,-.074,.815]],.024);
    }
    if(is('mui'))tuft(head,cream,0,-.467,surface(0,-.467)-.027,.042,-.337,.135);

    // Coils, wings, flippers and haunches use independent silhouettes.
    const wings=[];
    function makeWing(s){
      const penguin=is('canhcut'),duck=is('vit');
      // One sweep from shoulder to contact point. The wing turns as a
      // whole so a raised key stroke cannot expose a wrist or an elbow.
      const wing=group(root),fan=group(wing);
      const feathers=penguin?0x21344e:duck?0xffb321:0xffdb9c;
      const edge=penguin?0x7186a3:duck?0xff9816:0xf0a95a;
      function plume(host,from,to,start,finish,arc,width,loft,depth,paint){
        coat(host,(u,v)=>{
          const bow=Math.sin(PI*v);
          const breadth=bow**.535*(1.21-.44*v);
          const x=-s*(start+(finish-start)*v+arc*bow)+width*breadth*sin(u);
          return new V(x,from+(to-from)*v,depth+loft*breadth*Math.cos(u)+.077*bow);
        },(p,u,v)=>paint(p,u,v).multiplyScalar(.81+.21*sin(PI*v)),{
          cols:32,rows:32,density:1040,length:.021
        });
      }
      if(penguin){
        // A swimming flipper has no separate feathers. Its far edge rolls
        // from dark blue on top to ivory on the underside.
        plume(wing,-.114,1.086,0,-.028,.221,.301,.153,.013,(p,u,v)=>{
          const pale=smooth(.528,.882,s*sin(u)+.096*v);
          return color(fur).lerp(color(edge),.23*sin(PI*v)).lerp(mark,pale);
        });
      }else{
        // Four broad, overlapping primaries step back toward the shoulder.
        // The coverts sit above the roots and the duck has a teal speculum.
        for(let j=0;j<4;j++){
          const end=1.073-.056*j-.026*j*j;
          plume(fan,.064,end,-.082+.076*j,-.137+j*.203,.043,.18-.005*j,.116,.013*j,
            (p,u,v)=>color(duck?fur:cream).lerp(color(feathers),smooth(.48,.89,v)).lerp(color(edge),smooth(.86,1,v)*.56));
        }
        plume(wing,-.142,.761,0,.165,.084,.416,.222,.041,(p,u,v)=>{
          const uEdge=v+.049*s*sin(u);
          const c=color(fur);
          if(duck){
            c.lerp(color(0xfff1b0),smooth(.552,.629,uEdge));
            c.lerp(color(0x117e8b),smooth(.64,.689,uEdge)*smooth(.887,.845,uEdge));
          }else c.lerp(color(feathers),smooth(.69,.945,uEdge)*.68);
          return c;
        });
        if(!duck)for(let j=0;j<3;j++){
          plume(wing,.076,.61-.067*j,-.038+j*.107,-.058+j*.188,.052,.163,.101,.197-j*.011,
            (p,u,v)=>color(fur).lerp(color(0xffe6ba),smooth(.76,1,v)));
        }
      }
      const forward=new V(0,.321,1).normalize(),x=new V(),y=new V(),z=new V(),basis=new T.Matrix4();
      wings.push(({point,t,tap,joy,fishing})=>{
        wing.position.set(s*(bw*.799+.039*joy),cy-.804+.024*sin(t*3.2+s),.266);
        y.copy(point).sub(wing.position);
        const reach=y.length();y.normalize();
        // Near the top of the cast the tip can point almost at the viewer.
        // Keep a continuous side direction even when it rises above the beak.
        x.set(-1,0,0).addScaledVector(y,y.x).normalize();
        z.crossVectors(x,y).normalize();
        if(z.dot(forward)<.04){
          z.lerp(forward,.24);
          x.crossVectors(y,z).normalize();
          z.crossVectors(x,y).normalize();
        }
        wing.quaternion.setFromRotationMatrix(basis.makeBasis(x,y,z));
        wing.rotateY(s*(.09+.076*sin(t*2.68)+.14*tap+.19*joy));
        wing.scale.set((fishing?.89:1)+.083*joy,Math.max(.396,reach),1);
        fan.rotation.z=s*(.054*sin(2.681*t)+.147*tap+.114*joy);
      });
    }
    const belly=oval(bw,bh,bd,is('hama','suu')?.882:1);
    if(is('aq')){
      plush(torso,0x372852,[0,.891,-.084],[.658,.725,.54],.802,.5);
      pod(torso,patch,[0,.334,0],[.621,.281,.504]);
      for(const s of sides){
        stem(torso,cream,[[s*.183,1.258,.394],[s*.126,.946,.462],[s*.14,.801,.463]],.024);
        ball(torso,patch,[s*.141,.799,.476],[.044,.065,.047]);
      }
    }
    else {
      const body=coat(torso,(u,v)=>{
        const p=belly(u,v);p.x*=1-p.y*.214;p.z*=1-p.y*.12;return p;
      },p=>{
        const c=base.clone();
        if(is('canhcut'))c.lerp(mark,smooth(.228,.387,p.z/bd));
        else if(is('panda'))c.lerp(mark,smooth(-.133,.078,p.y));
        else if(is('dan','mao','tuat','tuanloc','cao','tho','dau','capy','gian'))c.lerp(color(cream),smooth(.46,.54,p.z/bd));
        else c.lerp(mark,smooth(.399,.515,p.z/bd));
        if(is('gian'))c.multiplyScalar(.68);
        return c.multiplyScalar(.544+.525*bell((p.y+.198)/.548));
      },{density:3170*fleece,length:.044});
      body.position.set(0,bh+.039,-.107);
    }
    if(is('ty2')){
      for(let i=0;i<2;i++){
        const ring=mesh(torso,new T.TorusGeometry(.767-.15*i,.264,24,72),i?fur:feet,.032*i,.274+.361*i,.081);
        ring.rotation.x=1.57;ring.scale.y=.892;
      }
    }
    for(const s of sides){
      if(is('aq')){
        stem(torso,patch,[[0,.386,0],[s*.411,.566,.178],[.544*s,.103,.646]],.076);
        pod(torso,patch,[s*.547,.171,.657],[.224,.173,.313]);
        pod(torso,0x31c9bc,[s*.547,.091,.708],[.226,.087,.312]);
        pod(torso,cream,[s*.547,.176,.809],[.188,.106,.184]);
      }else if(!is('ty2','gian')){
        const leg=group(torso,s*bw*.78,.322,.24);
        leg.rotation.y=s*.31;
        if(!bird)pod(leg,fur,[0,.041,-.14],[hoof?.261:.327,.332,.4]);
        const flat=bird||is('ech','thanlan');
        const y=flat?-.198:-.076;
        if(hoof||is('voi'))plush(leg,feet,[0,y,.226],[.249,.238,.292],.712,0);
        else pod(leg,feet,[0,y,.221],[.303,flat?.118:.236,.344],0,bird?0:fleece);
        if(flat||is('voi'))for(let i=-1;i<=1;i++){
          const toe=ball(leg,is('voi')?patch:feet,[i*.139,y-.047,.48-.042*i*i],[.084,.069,flat?.162:.074]);
          toe.rotation.y=i*.34;
        }
      }
      if(is('gian')){
        for(let j=0;j<2;j++)stem(torso,feet,[[.474*s,.612+j*.28,0],[s*(.693+j*.272),.543+j*.113,.038],
          [s*(.823+j*.268),.071,.376-j*.448],[s*(.97+j*.27),.066,.477-j*.403]],.054);
        pod(torso,fur,[.411*s,.792,-.361],[.309,.819,.188],s*.263);
      }
      if(is('voi')){
        // The front feet stay planted while the trunk takes the active role.
        const foot=group(torso,.442*s,.397,.569);
        pod(foot,fur,[0,.237,0],[.237,.429,.243],s*.119,0);
        pod(foot,fur,[0,-.107,.081],[.252,.261,.271],0,0);
        for(let i=-1;i<=1;i++)ball(foot,patch,[i*.123,-.209,.303-.037*i*i],[.059,.081,.043]);
        continue;
      }
      if(is('ty2'))continue;
      if(bird){makeWing(s);continue;}
      const wing=is('gian','aq');
      const thickness=is('gian')?.065:is('aq')?.176:hoof?.187:.222;
      const sleeveColor=is('panda')?feet:is('aq')?0x293459:is('gian')?ink:fur;
      const sleeve=coat(root,(u,v)=>{
        const r=(.907+.135*v)*Math.sin(Math.PI*v)**.454*thickness;
        return new V(r*Math.sin(u),v,r*Math.cos(u)*(wing?.726:1)+.037*sin(v*PI));
      },(p,u,v)=>color(sleeveColor).lerp(color(hoof||is('cao')?feet:sleeveColor),smooth(.51,.82,v))
        .multiplyScalar(.573+.47*v),{cols:34,rows:20,density:fleece*2530,length:.038});
      const paw=group(root);
      const pawColor=feet;
      if(hoof)plush(paw,pawColor,[0,0,0],[.203,.164,.207],.706,0);
      else pod(paw,pawColor,[0,0,0],[wing?.185:.217,wing?.14:.164,.221],0,fleece);
      if(!hoof&&!is('aq','gian','rua'))for(let j=-1;j<=1;j++){
        const frog=is('ech','thanlan');
        const toe=ball(paw,is('luoi')?cream:pawColor,[j*.116,-.057,.161-.032*j*j],[.074,.077,frog?.137:.084]);
        toe.rotation.y=.314*j;
        if(frog)ball(paw,patch,[j*.146,-.081,.266-.042*j*j],[.063,.061,.068]);
      }
      arms.push({s,sleeve,paw});
    }
    // Tails are shaped on a continuous path, from the rump to the tip.
    let tendril;
    if(is('ty2')){
      // The snake's one free tail curls forwards and taps the keys or wraps
      // around the handle. Bend a continuous mesh instead of adding paws.
      const geo=new T.CylinderGeometry(.02,.172,1,18,32);
      const geometry=geo.toNonIndexed();
      geo.dispose();
      tendril=mesh(root,geometry,fur);
      const rest=geometry.attributes.position.clone();
      const path=new T.CatmullRomCurve3(Array.from({length:5},()=>new V()));
      const axis=new V(),x=new V(),z=new V(),p=new V(),b=new V();
      const ref=new V(0,0,1);
      tendril.frustumCulled=false;
      tendril.bend=(goal,fishing)=>{
        const [a,c,d,e,f]=path.points;
        a.set(.56,.26,.165);c.set(1.197,.446,.582);
        d.set(1.129,.696,.924);e.copy(goal);e.y+=.207;
        f.copy(goal);f.y-=fishing?.054:.157;f.x-=.117;
        if(fishing){d.y+=.352;d.z+=.278; e.x-=.095;}
        const pt=geometry.attributes.position,norm=geometry.attributes.normal;
        const basis=[];
        for(let k=0;k<=32;k++){
          path.getPoint(k/32,p);
          path.getTangent(k/32,axis);
          x.crossVectors(axis,ref).normalize();z.crossVectors(x,axis);
          basis.push([p.clone(),x.clone(),z.clone()]);
        }
        for(let i=0;i<pt.count;i++){
          const k=Math.round((rest.getY(i)+.5)*32),[ctr,right,out]=basis[k];
          b.copy(right).multiplyScalar(rest.getX(i)).addScaledVector(out,rest.getZ(i));
          p.copy(ctr).add(b);b.normalize();
          pt.setXYZ(i,p.x,p.y,p.z);norm.setXYZ(i,b.x,b.y,b.z);
        }
        pt.needsUpdate=norm.needsUpdate=true;
      };
    }
    const tail=group(root,0,.543,-.517);
    const wag=new V();
    function brush(pts,r,tone,tipColor,striped=false,fuzz=fleece) {
      const path=sweep(pts,v=>{
        const a=(typeof r==='function'?r(v):r)*Math.sqrt(clamp((1-v)/.087));
        return [a,a];
      });
      coat(tail,path,(p,u,v)=>{
        const c=color(tone);
        if(striped)c.lerp(stripe,smooth(-.19,.103,sin(v*24)));
        if(tipColor)c.lerp(color(tipColor),smooth(.703,.736,v));
        return c;
      },{cols:38,rows:84,density:3620*fuzz,length:.055,wag});
    }
    if(is('cao'))brush([[0,0,0],[.996,-.134,-.133],[1.834,.131,.125],[2.07,.785,.586],[1.877,1.329,.544]],v=>.106+.333*sin(v*2.81),fur,cream);
    if(is('dan','mao','than','ty','thin','thanlan','raica')){
      const slim=is('ty','than'),snake=is('ty2','thanlan','thin');
      const path=[[0,0,0],[.82,-.228,-.105],[1.526,-.124,.043],[1.914,.41,.233],[1.959,.989,.127]];
      if(is('than','ty'))path.push([1.578,1.144,.107],[1.399,.821,.107],[1.644,.674,.112]);
      if(is('raica'))path.splice(3,2,[2.127,.057,.423]);
      const c=is('ty')?rose:is('mao')?patch:fur;
      brush(path,v=>slim?.077:snake?.279-.203*v:is('raica')?.31-.25*v:.168,c,
        is('thin')?gold:is('mao')?stripe:is('ty2','thanlan')?patch:null,is('dan'));
    }
    if(is('tuat'))brush([[0,0,0],[.899,-.126,-.251],[1.359,.265,-.186],[1.371,.789,-.158],[.983,.927,-.166],[.905,.564,-.097]],.244,fur,cream);
    if(is('ngo','suu','mui','tuanloc','voi')){
      brush([[0,0,0],[.67,-.166,-.56],[1.196,-.271,-.433],[1.58,-.107,-.303]],v=>is('ngo')?.16+.094*v:.069+.07*v,fur,feet);
    }
    if(is('hoi'))brush([[0,0,0],[.802,.092,-.42],[1.38,.196,-.125],[1.47,.53,-.105],[1.232,.588,-.13],[1.236,.355,-.111]],.063,fur);
    if(is('dau'))for(let i=0;i<3;i++)pod(tail,[0x17826e,0x145677,0x42b6ae][i],[1.044,.47+.257*i,-.286-.092*i],[.301,.866,.154],-.986+.203*i);
    if(is('tho','vit','panda','canhcut'))pod(tail,is('panda')?feet:fur,[.13,.107,-.32],[.325,.269,.275]);
    const collar=group(builtIn.neck,0,cy-.879,-.027);
    if(!is('ty2','aq','vit','canhcut','tuanloc','ech','rua','hoi')){
      const neck=mesh(collar,new T.TorusGeometry(.68,.084,14,64),options.collar|| (is('mao','tuanloc','suu','panda')?0xef3831:0x13968e));
      neck.scale.x=bw*1.255;neck.scale.y=bd*1.404;
      neck.rotation.x=Math.PI/2+.115;
      const tag=group(collar,0,-.13,bd*.963+.052);
      ball(tag,gold,[0,0,0],[.141,.141,.064]);
      ball(tag,0xfeec98,[0,0,.038],[.101,.097,.031]);
      ball(tag,0xaa4d12,[0,-.02,.067],[.041,.031,.015]);
      for(const i of [-1,0,1])ball(tag,0xaa4d12,[.043*i,.041-.014*i*i,.066],[.014,.017,.009]);
    }
    function roundLeaf(g,c,x,y,z,size,tilt){
      const blade=group(g,x,y,z);blade.rotation.z=tilt;
      coat(blade,(u,v)=>{
        const r=sin(v*PI)**.729;
        return new V(.232*r*Math.cos(u),v,.074*r*Math.sin(u)+.29*v*v);
      },(p,u,v)=>color(c).lerp(color(0xc8ef4c),.481*v),{cols:16,rows:18});
      line(blade,0xabc549,[[0,0,0],[0,.441,.146],[0,.886,.267]],.018);
      blade.scale.setScalar(size);return blade;
    }
    if(is('rua')){
      // Domed carapace with individually raised scutes. The rim is visible
      // over the shoulders, without covering the chin or the feet.
      const shell=group(torso,0,.985,-.347);
      pod(shell,0x184d47,[0,0,0],[1.178,1.036,.786]);
      const rim=mesh(shell,new T.TorusGeometry(1.039,.087,14,54),0xeab458,0,.007,.174);
      rim.scale.set(1.083,.895,1);
      for(let i=0;i<12;i++){
        const a=i*PI/6;
        const plate=mesh(shell,new T.CylinderGeometry(.301,.368,.189,6),i%2?0x25815c:0x37975a);
        plate.position.set(1.015*sin(a),.923*Math.cos(a),-.042);
        plate.rotation.z=-a;
      }
      for(const s of sides){
        for(let i=-1;i<=1;i++){
          const tile=mesh(shell,new T.CylinderGeometry(.232,.239,.079,6),i===0?0x39975b:0x2d7851,.923*s-.105*s*Math.abs(i),i*.413,.513-.021*i*i);
          tile.rotation.set(PI/2,0,-s*.812);
          const seam=mesh(tile,new T.CylinderGeometry(.177,.202,.021,6),i===0?0x56b563:0x449755,0,.042,0);
          seam.scale.z=.935;
        }
        for(let i=0;i<3;i++)pod(torso,0xffe1a1,[s*(.496+.118*i),.114,.981-.044*i],[.063,.07,.096]);
        line(torso,0xdba45d,[[s*.094,.374,.496],[s*.301,.577,.563],[s*.289,.939,.576]],.019);
      }
      const seed=group(builtIn.head,0,h-.041,.036);
      seed.scale.setScalar(.817);
      stem(seed,0x2d7749,[[0,0,0],[-.04,.199,0],[.048,.355,0]],.033);
      roundLeaf(seed,0x55b938,.025,.291,0,.486,-.909);
      roundLeaf(seed,0x91c933,.025,.291,-.018,.339,1.334);
      joints.push((t,j,tap)=>seed.rotation.z=.146*sin(t*2.694)+.234*tap+.136*j);
    }
    if(is('ech')){
      const pad=group(builtIn.head,.392,.822,-.074);pad.scale.setScalar(.81);pad.rotation.z=-.226;
      const leaf=mesh(pad,new T.CylinderGeometry(.706,.688,.086,51,1,false,.388,5.794),0x248047);
      leaf.scale.z=.829;
      for(let i=0;i<8;i++){
        const a=.529+i*.77;
        line(pad,0x8ac43c,[[0,.048,0],[.327*sin(a),.051,.298*Math.cos(a)],[.632*sin(a),.05,.497*Math.cos(a)]],.013);
      }
      const bud=group(pad,.089,.041,.039);
      for(let i=0;i<10;i++){
        const petal=group(bud);petal.rotation.y=i*2.4;
        const tip=pod(petal,i<5?0xf85584:0xffa3b9,[0,.089,.195-i*.011],[.116,.07,.242]);
        tip.rotation.x=-.351-i*.076;
      }
      ball(bud,gold,[0,.199,.02],[.138,.125,.138]);
      for(let i=0;i<2;i++)ball(pad,0xc6ffff,[-.341-i*.084,.096,.178+i*.111],[.079-i*.031,.063-i*.022,.074-i*.022]);
      joints.push((t,j,tap)=>pad.rotation.z=-.246+.08*sin(2*t)+.137*tap);
    }
    if(is('panda')){
      const stalk=group(builtIn.back,.841,.059,-.451);
      stalk.rotation.z=-.315;
      mesh(stalk,new T.CylinderGeometry(.106,.103,.209,14),0x317337,0,.073,0);
      for(let i=0;i<3;i++)mesh(stalk,new T.TorusGeometry(.103,.022,8,20),0xd39c46,0,.808+.044*i,0).rotation.x=PI/2;
      for(let i=0;i<4;i++){
        const y=.339+.641*i;
        mesh(stalk,new T.CylinderGeometry(.079,.095,.626,18),i%2?0x67ad34:0x78bd42,0,y,0);
        mesh(stalk,new T.CylinderGeometry(.111,.109,.083,18),0x367f31,0,y-.294,0);
        mesh(stalk,new T.CylinderGeometry(.109,.1,.032,18),0xc5dc61,0,y-.238,0);
      }
      for(const [x,y,length,tilt] of [[0,2.434,.726,-.773],[0,2.316,.438,.495],[0,2.173,.642,-1.68],[0,1.333,.514,-1.302],[0,1.263,.433,-2.207]]){
        roundLeaf(stalk,0x359544,x,y,.019,length,tilt);
      }
      joints.push((t,j,tap)=>stalk.rotation.z=-.315+.047*sin(t*1.846)+.072*(j+tap));
    }
    if(is('canhcut','tuanloc')){
      const winter=is('tuanloc'),wool=options.collar||(winter?0xe32837:0x20a7ca);
      const scarf=group(builtIn.neck,0,cy-.875,.009);
      for(const s of sides){
        const knit=mesh(scarf,new T.TorusGeometry(winter?.704:.817,.128,14,52),wool,0,s*.074,0);
        knit.rotation.x=1.665;
        knit.scale.y=.943;
      }
      const end=group(scarf,.453,-.034,winter?.606:.721);
      for(let i=0;i<5;i++)mesh(end,Plush.rounded(.271,.173,.141,.062,3),i===3?cream:wool,0,-i*.127,0);
      for(let i=-1;i<=1;i++)stem(end,wool,[[.083*i,-.549,.017],[.084*i,-.667,.035]],.032);
      joints.push((t,j,tap)=>end.rotation.z=.228+.037*sin(3*t)+.087*tap);
      if(winter){
        const bell=group(scarf,0,-.176,.763);
        ball(bell,new T.MeshStandardMaterial({color:gold,metalness:.318,roughness:.211}),[0,0,0],[.156,.152,.156]);
        ball(bell,ink,[0,-.059,.15],[.038,.033,.017]);
        mesh(bell,new T.TorusGeometry(.156,.016,9,32),gold).rotation.x=1.576;
        const holly=group(builtIn.head,.718,.777,.228);
        roundLeaf(holly,0x107b54,0,0,0,.387,-1.372);roundLeaf(holly,0x13744e,0,0,0,.334,.66);
        for(const s of sides)ball(holly,0xdc2639,[s*.072,.027*s,.081],[.089,.089,.089]);
      }else{
        for(let i=-1;i<=1;i++)tuft(head,fur,.112*i,h-.169,.084,.193-.07*i,.322-.053*i*i,.143);
        const charm=group(scarf,-.131,-.206,.871);
        pod(charm,gold,[0,0,0],[.173,.092,.059]);
        ball(charm,ink,[-.074,.019,.055],[.018,.018,.016]);
        for(const s of sides)pod(charm,gold,[.166,s*.04,0],[.073,.043,.026],.562*s);
      }
    }
    if(is('hoi')){
      const bow=group(builtIn.neck,0,1.052,.779);
      for(const s of sides)pod(bow,0xc53659,[s*.167,0,0],[.162,.132,.069],s*.226);
      pod(bow,0xff674b,[0,0,.071],[.102,.099,.062]);
      const berry=group(builtIn.head,.023,.911,.054);
      const berryBase=oval(.294,.302,.278);
      coat(berry,(u,v)=>{const p=berryBase(u,v);p.x*=1+p.y*.761;p.z*=1+p.y*.76;p.y+=.223;return p;},()=>color(0xee3555),{cols:38,rows:22});
      for(let i=-1;i<=1;i++){
        roundLeaf(berry,0x268244,0,.497,.048,.239,-i*1.683);
        for(let j=0;j<2;j++)ball(berry,cream,[.154*i,.156+j*.152,.257-.053*i*i+.025*j],[.024,.043,.017]);
      }
      berry.rotation.z=-.219;
    }
    ZooDetails.accessories(id,traits);
    const up=new V(0,1,0);
    function pose({time:t,faceMood='',covered=false,lookX=0,lookY=0,blink=0,joy=0,sleep=0,tap=0,typing=0,hands=[],surprise=0,lean=0,hand=0,fishing=false,grip=null}){
      const bob=sin(t*(is('luoi')?1.5:2.63));
      const nod=bird?tap*.124:tap*.046;
      torso.scale.y=1+.009*bob+.034*joy;
      head.position.set(lean*.164,cy+.021*bob-.081*sleep+.052*surprise-.035*tap,.031-.067*lean);
      head.rotation.set(-.186-.138*lookY+.31*sleep-.086*joy+.158*typing+nod,.182*lookX+.04*sin(t*1.68),.045*sin(t*1.45)-.074*lookX+.181*sleep+.125*joy-.129*lean,'YXZ');
      if(is('aq')){
        head.rotation.y+=.169;head.rotation.z-=.093+.055*joy;head.rotation.x-=.075;
      }
      ears.forEach(({pivot,angle},i)=>pivot.rotation.z=angle+.035*bob-.32*sleep+.121*joy+.078*tap+.153*surprise+.054*Math.max(0,sin(t*2.368+i))**10);
      gaze.set(.163*lookX,.155*lookY-.108*typing);
      iris.uniforms.aperture.value=1-.73*blink;
      for(const [eye,{open,closed,lid}] of eyes.entries()){
        open.visible=Math.max(is('aq')&&eye===1?0:joy,blink,sleep)<.63;
        closed.visible=!open.visible;
        lid.material.map.rotation=sleep>.5?Math.PI:0;
      }
      wag.set(.073*sin(t*1.79)+joy*.176*sin(13*t),.069*bob+.135*joy-.174*sleep,.206*sin(2.16*t)+.269*(joy+typing)*sin(t*11));
      tail.rotation.z=.028*bob+.048*joy;
      trunk?.pose({t,joy,tap,goal:hands[hand],grip});
      if(tendril)tendril.bend(hands[fishing?0:hand]||new V(.366,.49,1.182),fishing);
      wings.forEach((wing,i)=>wing({point:hands[i]||new V((2*i-1)*.623,.487,1.202),t,tap,joy,fishing}));
      arms.forEach(({s,sleeve,paw},i)=>{
        const from=new V(bw*.652*s,cy-1.013+.019*bob,.232);
        paw.position.copy(hands[i]||new V(s*.554,.481,1.209));
        const axis=paw.position.clone().sub(from);
        sleeve.position.copy(from);
        sleeve.scale.y=axis.length()+.027;
        sleeve.quaternion.setFromUnitVectors(up,axis.normalize());
        paw.rotation.set(-.056+.076*tap,-s*.169,0);
      });
      features.update(t,joy,tap,surprise,faceMood,covered);
      for(const fn of joints)fn(t,joy,tap,surprise);
    }
    pose({time:0});
    return {root,pose,torso,head,builtIn,trunk,eyes,fit:{w,h,d,eyeX,eyeY,surface,mouthY:features.mouthY},tail:!!tail.children.length};
  }
  const PI=Math.PI;
  function palette(id,settings={}){
    return {fur:settings.furs?.[id],collar:settings.collar,gender:settings.gender};
  }
  function genderDetails(model,gender){
    const {head,torso,fit:{w,h,d,eyeX,eyeY}}=model;
    if(gender==='nu'){
      const bow=group(head,.758*w,.516*h,.652*d);
      bow.rotation.set(-.17,.397,-.411);
      for(const s of sides){
        const petal=ball(bow,0xff6297,[.166*s,0,0],[.154,.154,.088]);
        petal.rotation.z=.249*s;
        ball(bow,0xffb4c6,[.126*s,.017,.076],[.062,.026,.024]);
      }
      ball(bow,0xd32665,[0,0,.05],[.093,.106,.091]);
      model.ribbon=bow;
    }else if(gender==='nam'){
      const knot=group(torso,.519,head.position.y-.835*h,.711);
      for(const s of sides){
        const ribbon=ball(knot,0x376bda,[s*.08,-.113,0],[.073,.177,.048]);
        ribbon.rotation.z=s*.552;
      }
      ball(knot,0x72acff,[0,.019,.047],[.117,.097,.105]);
      model.knot=knot;
    }else if(gender==='lgbt'){
      for(const s of sides){
        const cheek=group(head,(eyeX+.155)*s,eyeY-.304,d*.855);
        cheek.rotation.y=s*.472;
        [0xfe4e68,0xffba2a,0x419eff].forEach((c,i)=>ball(cheek,c,[0,.049-i*.049,0],[.123,.023,.024]));
      }
    }
  }
  function customize(id,options={}){
    const sanitize=c=>/^#[\da-f]{6}$/i.test(c)?c:c==='rainbow'?'#ff99be':undefined;
    const tone=typeof InkIdentity==='undefined'?options.collar:InkIdentity.collar(options.gender)||options.collar;
    const model=create(id,{fur:sanitize(options.fur),collar:sanitize(tone)});
    model.office={id,gender:options.gender};
    genderDetails(model,options.gender);
    model.tall=['tho','tuanloc','thin','rua','suu','capy','gian','hoi','aq','cao','luoi','vit'].includes(id);
    model.tail=['thin','than','tuat','ty','dan','cao','mao','raica','thanlan','dau','panda','gautrucdo'].includes(id);
    // Colour the yarn once, keeping eyes, markings and highlights intact.
    if(tone==='rainbow'||options.fur==='rainbow'){
      const tint=new T.Color();
      model.root.traverse(o=>{
        if(!o.isMesh)return;
        const {color:rgb,position}=o.geometry.attributes;
        if(!rgb)return;
        for(let i=0;i<rgb.count;i++){
          const r=rgb.getX(i),g=rgb.getY(i),blue=rgb.getZ(i);
          if(r>g*1.9&&blue>g*1.34&&r>blue*1.3&&blue>.14){
            tint.setHSL(.66+.341*position.getY(i)+.18*position.getX(i),.784,.704,T.SRGBColorSpace);
            rgb.setXYZ(i,tint.r*r,tint.g*r,tint.b*r);
          }
        }
      });
    }
    return model;
  }
  return {create,palette,customize,ids:[...Object.keys(shapes),'gautrucdo']};
})();
