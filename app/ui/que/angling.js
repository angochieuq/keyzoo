// All motions sample the same twelve-second clock. The rod is integrated
// along its length, so a deep bend never makes the bamboo longer.
function makeAngling(scene,model,desktop=false) {
  const {group,mesh,ball,coat,oval,color}=Plush;
  const {sin,cos,PI}=Math;
  const tau=2*PI, up=new V(0,1,0);
  const bamboo=0xf5a33d, ink=0x283344, coral=0xff4729, jade=0x16847c, cream=0xfff3d4;
  const brass=new T.MeshStandardMaterial({color:0xffbd42,metalness:.28,roughness:.26});
  const white=new T.MeshBasicMaterial({color:0xfffbe0});
  const rod=group(scene);
  function cyl(parent,x,y,z,r,h,c,rt=r) {
    return mesh(parent,new T.CylinderGeometry(rt,r,h,20),c,x,y,z);
  }
  cyl(rod,0,-.206,0,.062,.926,0x693422,.056);
  cyl(rod,0,-.624,0,.081,.097,brass);
  const gripTrim=cyl(rod,0,-.35,0,.076,.394,jade);
  for(const y of [-.54,-.174,.144,.219]) cyl(rod,0,y,0,.076,.037,brass);
  const reel=group(rod,0,-.29,.218);
  cyl(reel,0,0,-.101,.04,.233,ink).rotation.x=PI/2;
  cyl(reel,0,0,0,.161,.123,ink).rotation.x=PI/2;
  cyl(reel,0,0,.071,.141,.036,brass).rotation.x=PI/2;
  const hub=cyl(reel,0,0,.093,.097,.023,jade);
  hub.rotation.x=PI/2;
  const crank=group(reel,0,0,.123);
  cyl(crank,.09,0,0,.022,.186,brass).rotation.z=PI/2;
  cyl(crank,.177,0,.058,.035,.142,ink).rotation.x=PI/2;
  const knob=group(crank,.177,0,.166);
  function link(obj,a,b) {
    const v=new V().subVectors(b,a);
    obj.position.lerpVectors(a,b,.5);
    obj.scale.y=v.length()+.002;
    obj.quaternion.setFromUnitVectors(up,v.normalize());
  }
  const segments=40;
  const cane=Array.from({length:segments},(_,i)=>{
    const r=.053-.036*(i/segments);
    return cyl(scene,0,0,0,r,1,i%8===1 ? ink : i%8===2 ? brass : bamboo,r-.001);
  });
  const guide=mesh(scene,new T.TorusGeometry(.047,.012,8,22),ink);
  const nylon=Array.from({length:24},()=>cyl(scene,0,0,0,.0087,1,new T.MeshBasicMaterial({color:0x405158})));
  function string(start,end,sag,sway) {
    let a=start;
    nylon.forEach((n,i)=>{
      const u=(i+1)/nylon.length;
      const b=new V().lerpVectors(start,end,u);
      b.y-=4*u*(1-u)*sag;
      b.x+=sway*sin(PI*u);
      link(n,a,b);
      a=b;
    });
  }
  const float=group(scene);
  const bottom=group(float,0,-.167,0);
  cyl(float,0,.101,0,.018,.481,ink);
  ball(float,coral,[0,.307,0],[.036,.071,.036]);
  ball(float,cream,[0,-.029,0],[.118,.156,.118]);
  ball(float,coral,[0,.051,0],[.118,.129,.118]);
  cyl(float,0,.007,0,.121,.024,ink);
  const leader=cyl(scene,0,0,0,.008,1,ink);

  // The fish pivots about the lip. Its tail, fan and side fins have a
  // shorter period than the whole fish swinging beneath the float.
  const fish=group(scene);
  const orange=color(0xff7315), gold=color(0xffb429), pearl=color(0xfff5cf);
  const body=coat(fish,oval(.347,.498,.264),p=>{
    const wave=.043*Math.sin(11*p.x+5*p.y)+p.z*.12;
    const c=orange.clone().lerp(gold,smooth(-.22,.17,p.x));
    c.lerp(pearl,smooth(.245,.305,p.x));
    c.lerp(pearl,smooth(.024,.006,Math.abs(p.y+.115+wave)-.073));
    c.lerp(color(0xff4714),smooth(.32,.46,p.y));
    return c;
  },{cols:86,rows:72});
  body.position.y=-.473;
  const fins=[], finMat=new T.MeshStandardMaterial({color:0xff8a28,roughness:.31});
  for(const s of [-1,1]) {
    const fin=group(fish,.239*s,-.44,.013);
    ball(fin,finMat,[.11*s,-.07,.04],[.095,.188,.086]).rotation.z=s*.88;
    fins.push(fin);
    const eye=group(fish,.157*s,-.274,.211);
    eye.rotation.y=.43*s;
    ball(eye,cream,[0,0,0],[.098,.106,.058]);
    ball(eye,ink,[0,.013,.028],[.075,.081,.056]);
    ball(eye,white,[-.019,.036,.08],[.021,.024,.012]);
    ball(fish,0xff6656,[.217*s,-.393,.19],[.051,.029,.022]);
  }
  ball(fish,0xff9648,[0,.001,.003],[.043,.028,.043]);
  ball(fish,0x9f351d,[0,-.302,.253],[.045,.039,.018]);
  const tail=group(fish,0,-.847,0);
  const fan=group(tail,0,-.122,0);
  ball(tail,bamboo,[0,-.041,0],[.113,.151,.083]);
  for(const s of [-1,1]){
    const lobe=ball(fan,finMat,[s*.131,-.142,.003],[.138,.266,.083]);
    lobe.rotation.z=s*.764;
    const ray=ball(fan,0xffc657,[s*.085,-.17,.037],[.097,.21,.062]);
    ray.rotation.z=s*.59;
  }
  const shoal=group(scene);
  const teal=new T.MeshBasicMaterial({color:0x105561,transparent:true,opacity:.42,depthWrite:false});
  ball(shoal,teal,[0,0,0],[.53,.006,.209]);
  for(const s of [-1,1]) {
    ball(shoal,teal,[-.574,0,.085*s],[.198,.005,.102]).rotation.y=.56*s;
    ball(shoal,teal,[-.047,0,.19*s],[.157,.005,.083]).rotation.y=.55*s;
  }

  const fx=makeSplashes(scene,desktop);
  const loot=desktop?group(scene):null;
  let species,catchModel,rodLevel;
  function setRod(level){
    if(rodLevel===level)return;
    const id=KZG.ROD[level-1]?.img.match(/rod(\d+)\.webp$/)?.[1];
    if(!id)return;
    rodLevel=level;
    const [shaft,trim]=Wardrobe.rods[+id-1];
    hub.material.color.set(trim);gripTrim.material.color.set(trim);
    cane.forEach((o,i)=>{if(i%8!==2)o.material.color.set(i%8===1?ink:shaft);});
  }
  function setCatch(item){
    if(!loot||species===item.id)return;
    const next=Aquarium.make(item.id);
    const box=new T.Box3().setFromObject(next.root,true);
    const size=box.getSize(new V()),mid=box.getCenter(new V());
    const length=Math.max(size.x,size.y);
    const pivot=group(loot);
    pivot.scale.setScalar(1/length);
    pivot.add(next.root);
    next.root.position.set(-mid.x,-box.max.y+.082*length,-mid.z);
    pivot.traverse(o=>o.layers.set(1));
    Plush.removeTree(catchModel?.pivot);
    catchModel={...next,pivot};
    species=item.id;
  }
  let launch;
  const center=new V();
  function pose(t,phase,camera) {
    const ramp=(a,b)=>smooth(a,b,t);
    const windowed=(a,b,c,d)=>ramp(a,b)*(1-ramp(c,d));
    const lift=windowed(.11,.752,.752,1.249);
    const cast=windowed(.778,1.25,1.25,1.88);
    const dip=windowed(4.07,4.23,4.26,4.49)+windowed(4.73,4.898,4.99,5.16);
    const strike=windowed(5.23,5.55,5.68,6.27);
    const pull=windowed(5.66,6.11,6.98,7.53);
    const load=windowed(5.33,5.64,7.08,7.58);
    const catchUp=windowed(7.045,7.603,9.40,10.12);
    const bounce=windowed(7.274,7.613,7.626,7.993);
    const free=windowed(9.53,10.013,10.14,10.98);
    const tension=load*(.082*sin(24*phase)+.044*sin(45*phase));
    const ready=windowed(1.01,1.56,7.38,7.93);
    const joy=windowed(7.92,8.19,9.11,9.48)+.81*windowed(10.63,10.92,11.23,11.77);
    const blink=Math.max(windowed(1.09,1.19,1.21,1.29),desktop?smooth(.95,1,cos(3*phase)):windowed(3.16,3.25,3.27,3.36),windowed(7,7.12,7.19,7.34));
    const swing=.035*sin(5*phase)+.035*pull*sin(27*phase);
    const grip=new V(-.523+.084*lift-.094*cast,.817+swing+.20*lift-.137*cast-.164*strike+.11*pull+.24*catchUp+.043*dip,1.222+.079*cast+.054*strike-.055*pull);
    const angle=.419+.045*sin(4*phase)+.52*lift-.391*cast-.23*strike+.41*pull+tension+.331*catchUp+.225*bounce-.067*dip+.419*free;
    const bend=.178+.69*load+.44*pull-.16*bounce+.18*cast+.12*catchUp;
    const dir=new V(-.933,0,.36).normalize();
    function tangent(a) {return dir.clone().multiplyScalar(cos(a)).addScaledVector(up,sin(a))}
    rod.position.copy(model.root.localToWorld(grip.clone())).add(new V(0,-.031,-.072));
    rod.quaternion.setFromUnitVectors(up,tangent(angle));
    crank.rotation.z=-.87+tau*(2*ramp(5.5,7.52)+ramp(7.52,8.22));
    const reelHand=model.root.worldToLocal(knob.getWorldPosition(new V()));
    const other=new V(.454,.56+.018*sin(6*phase),.81);
    other.lerp(reelHand,windowed(4.32,5.36,8.28,8.82));
    other.y+=joy*.396+.101*lift;
    other.x+=joy*.334;
    other.z+=joy*.197;
    const anchor=model.trunk&&{
      center:model.root.worldToLocal(rod.position.clone()),
      axis:tangent(angle).transformDirection(model.root.matrixWorld.clone().invert())
    };
    const act=KZAct.catchPose(t);
    const hands=[grip,other];
    KZAct.hands3D(hands,act,true);
    model.pose({time:t,fishing:true,grip:anchor,cycle:phase,hands,joy,blink,lookX:-.89+.36*catchUp,
      lookY:-1.06*ready+.4*lift+.27*bounce-.83*windowed(9.94,10.46,10.601,11.235),typing:.38*ready+.31*strike,tap:dip*.62,
      lean:.63*lift-.63*cast-.98*strike+.81*pull+.27*catchUp-.44*free,
      surprise:windowed(5.259,5.49,5.94,6.2)+.88*windowed(9.61,9.857,10.39,10.551)});
    if(act)KZAct.pose3D(model,act);
    let tip=rod.position.clone().addScaledVector(tangent(angle),.238);
    cane.forEach((piece,i)=>{
      const a=angle-bend*Math.pow((i+.5)/segments,1.5);
      const end=tip.clone().addScaledVector(tangent(a),2.687/segments);
      link(piece,tip,end);
      tip=end;
    });
    guide.position.copy(tip);
    guide.position.y-=.033;
    const waterX=-3.031+.098*sin(6*phase)+.278*load+.154*load*sin(24*phase);
    const waterZ=2.392+.114*sin(4*phase)+.184*load*sin(18*phase);
    const wet=new V(waterX,.055+.034*sin(16*phase)-.16*dip-.243*strike-.169*load,waterZ);
    const loose=tip.clone().add(new V(.167*sin(6*phase)+.415*lift+.332*free,-.917+.051*sin(5*phase),.06));
    const flight=ramp(.856,1.747);
    const air=4*flight*(1-flight);
    loose.lerp(wet,flight);
    loose.y+=.822*air;
    loose.x-=.725*air;
    const prize=tip.clone().add(new V(.121*sin(11*phase)-.183*bounce,-.637-.122*bounce,.043));
    loose.lerp(prize,ramp(7.105,7.704));
    loose.lerp(tip.clone().add(new V(.167*sin(6*phase)+.332*free,-.917+.051*sin(5*phase),.06)),ramp(9.516,10.435));
    float.position.copy(loose);
    float.traverse(o=>o.layers.set(loose.y<-.076?1:0));
    float.rotation.z=.132*sin(12*phase)+.4*lift-.55*air+.36*dip+.32*load*sin(19*phase);
    const top=float.localToWorld(new V(0,.366,0));
    string(guide.position,top,.112*air,.184*air+.065*(1-load)*sin(7*phase));

    const lip=bottom.getWorldPosition(new V()).add(new V(.076*sin(16*phase),-.322,.032));
    link(leader,bottom.getWorldPosition(new V()),lip);
    leader.visible=t>=7.1&&t<9.613;
    fish.visible=t>=7.1&&t<10.7;
    if(loot) {
      // Main has already credited the bag. Show the actual item, not a second roll.
      const stow=smooth(9.29,9.98,t);
      loot.visible=t>=7.1&&t<9.98&&!!catchModel;
      if(loot.visible) {
        loot.position.copy(lip).lerp(new V(-3.62,3.79,.14),stow);
        loot.scale.setScalar(1.48*(1-stow));
        loot.rotation.z=.183*sin(21*phase);
        loot.rotation.y=.19+.415*sin(13*phase);
        catchModel.tick(t);
      }
      leader.visible=leader.visible&&!stow;
      fish.visible=false;
    }
    const release=clamp((t-9.613)/1.078);
    if(!launch) launch=lip.clone();
    fish.position.copy(t<9.613?lip:launch);
    fish.position.lerp(new V(-3.275,-1.715,2.263),release);
    fish.position.x-=1.433*release*(1-release);
    fish.position.y+=6.14*release*(1-release);
    // Keep submerged geometry out of the reflection pass.
    const layer=fish.position.y<.09 ? 1 : 0;
    fish.traverse(o=>o.layers.set(layer));
    fish.rotation.z=.217*sin(18*phase)+.32*bounce+PI*smooth(.026,.748,release);
    fish.rotation.y=.204+.35*sin(13*phase);
    tail.rotation.z=.45*sin(31*phase);
    fan.rotation.z=.32*sin(31*phase-.8);
    fins.forEach((o,i)=>o.rotation.z=(i*2-1)*.36*sin(33*phase));
    const leave=ramp(10.50,12);
    const approach=ramp(2.05,5.47);
    shoal.visible=t>=2.05&&t<7.43 || !desktop&&t>10.4;
    teal.opacity=.42*(windowed(2.05,2.68,7.13,7.43)+windowed(10.4,10.72,11.29,11.94));
    shoal.position.set((t<10 ? waterX : -3.162)-.32-3.145*(1-approach)+2.569*leave,.014,waterZ+.28*sin(11*phase)+.66*(1-approach)+2*leave);
    shoal.rotation.y=.054+.184*sin(18*phase)-.71*leave;
    center.set(waterX,0,waterZ).lerp(new V(-3.253,0,2.259),ramp(8.5,9.9));
    fx(t,phase,center,fish,camera);
    return {center,amount:ready+.76*free};
  }
  // Sample the release point once so seeking is independent of frame rate.
  pose(9.613,tau*9.613/12);
  return {pose,setCatch,setRod,fishCenter(camera){
    return (loot||fish).localToWorld(new V(0,-.40,0)).project(camera);
  }};
}
// Short-lived effects use absolute start times and fixed splash centres.
function makeSplashes(scene,desktop) {
  const {group,ball,mesh}=Plush;
  const {sin,cos,PI}=Math;
  const pool=group(scene);
  const foam=new T.MeshBasicMaterial({color:0xe1fffd});
  const bead=new T.MeshStandardMaterial({color:0x78ecf5,roughness:.14});
  const red=new T.MeshBasicMaterial({color:0xff6230});
  const yellow=new T.MeshBasicMaterial({color:0xffe36e});
  const events=[
    [1.709,-3.09,2.33,.55],[4.17,-3.04,2.33,.235],[4.81,-2.989,2.34,.245],
    [5.405,-2.798,2.51,.539],[6.28,-2.69,2.32,.29],[7.241,-2.731,2.289,1],
    [10.476,-3.292,2.28,1.04]
  ];
  const rings=Array.from({length:8},()=> {
    const material=new T.MeshBasicMaterial({color:0xd3ffff,transparent:true,opacity:.76,depthWrite:false});
    const obj=mesh(pool,new T.RingGeometry(.973,1,84),material);
    obj.rotation.x=-PI/2;
    return obj;
  });
  const splash=group(pool), drops=[];
  for(let i=0;i<31;i++){
    const o=group(splash);
    const r=.029+.035*(i*7%11)/11;
    ball(o,i%3?bead:foam,[0,0,0],[r,r*1.41,r]);
    if(i%3)ball(o,foam,[-r*.34,r*.64,r*.66],[.34*r,.36*r,.35*r]);
    drops.push(o);
  }
  const jets=Array.from({length:11},(_,i)=>ball(splash,i%3?bead:foam,[0,0,0],[1,1,1]));
  const star=new T.Shape();
  star.moveTo(0,1);
  star.quadraticCurveTo(.085,.074,.731,0);star.quadraticCurveTo(.085,-.074,0,-1);
  star.quadraticCurveTo(-.085,-.074,-.731,0);star.quadraticCurveTo(-.085,.074,0,1);
  const glint=new T.ShapeGeometry(star);
  const magic=Array.from({length:9},(_,i)=>mesh(pool,glint,i%2?foam:yellow));
  const suns=Array.from({length:29},(_,i)=>mesh(pool,glint,foam,
    -6+12*((i*.381966)%1),.117,4.1-13*((i*.5321)%1)));
  const alert=group(pool);
  ball(alert,red,[0,.145,0],[.053,.185,.054]);
  ball(alert,red,[0,-.138,0],[.056,.056,.056]);
  alert.position.set(-.594,3.53,.172);
  alert.rotation.z=.29;
  pool.traverse(o=>o.layers.set(1));
  return (t,p,center,fish,camera)=>{
    if(!camera) return;
    let idx=0;
    splash.visible=false;
    function ripple(x,z,u,size,strength){
      if(u<0||u>1||idx>=rings.length) return;
      const ring=rings[idx++];
      ring.position.set(x,.024,z);
      ring.scale.setScalar(.114+size*(1-(1-u)**1.55));
      ring.material.opacity=strength*(1-u)*smooth(0,.065,u);
    }
    for(const [start,x,z,strength] of events) {
      if(desktop && start>10)continue;
      const age=t-start;
      if(age<0 || age>1.63)continue;
      ripple(x,z,age/1.342,.59+.98*strength,.83);
      ripple(x,z,(age-.159)/1.38,.49+.81*strength,.68);
      const u=age/(.417+.50*strength);
      if(u>=1)continue;
      splash.visible=true;
      splash.position.set(x,0,z);
      splash.scale.setScalar(strength);
      drops.forEach((drop,i)=>{
        const a=i*2.4, f=u*(1+.73*((i*73)%23)/23);
        drop.visible=f<1;
        const r=.084+(.72+.61*sin(7.65*i))*f;
        drop.position.set(r*cos(a),4*f*(1-f)*(.34+.86*(1+sin(4.7*i))*.5),r*sin(a));
        drop.rotation.z=cos(a)*(f-.48)*2.46;
        drop.scale.setScalar(Math.min(1,2*(1-f)));
      });
      jets.forEach((jet,i)=>{
        const a=2*PI*i/jets.length, lift=sin(PI*clamp(u*2.73));
        const r=.163+.626*u;
        jet.visible=lift>.01;
        const h=(.18+.13*sin(i*1.36))*lift;
        jet.position.set(r*sin(a),h*.38,r*cos(a));
        jet.rotation.set(.64,a,0,'YXZ');
        jet.scale.set(.093*lift,h,.093*lift);
      });
    }
    if(t>1.76&&t<7.31) for(let i=0;i<2;i++) {
      const seconds=desktop?p*6/PI:t-1.76;
      ripple(center.x,center.z,(seconds*.75+.5*i)%1,.606,.58*smooth(7.31,7,t));
    }
    rings.forEach((r,i)=>r.visible=i<idx);
    alert.scale.setScalar(smooth(5.24,5.46,t)*smooth(6.03,5.772,t)*(1+.078*sin(71*p)));
    magic.forEach((obj,i)=>{
      const a=2*PI*i/magic.length;
      const pulse=smooth(7.58,7.96,t)*smooth(9.671,9.17,t);
      obj.position.set(fish.position.x+.8*cos(a),fish.position.y-.48+.913*sin(a),fish.position.z+.38);
      obj.scale.setScalar(pulse*(.09+.067*sin(23*p+2*i)));
      obj.quaternion.copy(camera.quaternion);
    });
    suns.forEach((o,i)=>{
      o.scale.setScalar(.095*Math.pow(.5+.5*cos(i*23.7+7*p),9));
      o.quaternion.copy(camera.quaternion);
    });
  };
}
