// Quế (gautrucdo). Front is +Z, ground is Y=0. No scene or DOM dependencies.
function makeRedPanda(options={}) {
  const T=THREE, V=T.Vector3;
  const {group,mesh,ball,line,coat,oval,sweep,color,smooth,clamp,pow}=Plush;
  const root=new T.Group();
  const torso=group(root), head=group(torso,0,2.04,.07);
  const cream=color(0xffefd2), ginger=color(options.fur||0xe56022), pumpkin=options.fur?ginger.clone().lerp(cream,.21):color(0xff8935);
  const cocoa=color(0x482628), coffee=color(0x35202a), amber=color(0xaf3617);
  const features=ZooFace.create('gautrucdo');
  
  const sides=[-1,1], eyes=[], ears=[], arms=[];
  const sq=x=>x*x, bell=x=>Math.exp(-x*x);
  const spot=(x,y,rx,ry,soft=.1)=>smooth(1+soft,1-soft,sq(x/rx)+sq(y/ry));

  // Broad cheekbones, a softer lower jaw and a raised, continuous muzzle.
  const width=y=>1.205*(1-.075*y+.076*bell((y+.29)/.27));
  function faceZ(x,y) {
    const r=Math.sqrt(Math.max(0,1-sq(y/.96)));
    const cs=Math.sqrt(Math.max(0,1-sq(pow(x/(width(y)*r),1/.91))));
    return .916*r*pow(cs,.88)+features.relief(x,y);
  }
  function skull(u,v) {
    const a=(v-.5)*Math.PI, r=Math.cos(a), y=.96*Math.sin(a);
    const x=width(y)*r*pow(Math.sin(u),.91);
    let z=.916*r*pow(Math.cos(u),.88);
    if(z>0) z+=features.relief(x,y)*smooth(0,.4,z);
    return new V(x,y,z);
  }
  function mask(p) {
    const x=Math.abs(p.x), y=p.y;
    const c=ginger.clone().lerp(pumpkin,.33*bell((y-.4)/.56));
    if(p.z<-.24) return c.lerp(amber,.48*smooth(.2,-.65,y));
    const front=smooth(-.24,.51,p.z);
    const edge=-.26+.49*smooth(.53,1.19,x)-.22*smooth(1.02,1.32,x);
    const cheek=smooth(edge+.026,edge-.02,y)*smooth(.15,.55,x)*smooth(-.87,-.6,y);
    const tear=smooth(.135,.096,Math.abs(x-(.48-.44*y)))*
      smooth(.10,-.13,y)*smooth(-.67,-.40,y);
    const brow=spot(x-.49,y-.305+.32*(x-.49),.185,.103,.2);
    const bib=spot(x,y+.346-.032*bell((x-.16)/.12),.402,.275,.15);
    c.lerp(cream,front*Math.max(cheek,brow));
    c.lerp(amber,tear*front);
    c.lerp(cream,bib*front);
    c.lerp(color(0xff8c78),.73*spot(x-.856,y+.24,.172,.095,.9)*front);
    const socket=spot(x-.511,y+.056,.217,.238,.67);
    c.multiplyScalar(1-.42*front*socket-.32*spot(x,y+.227,.157,.122,.78)*front);
    return c.lerp(amber,.48*smooth(.51,-.24,p.z)*smooth(.2,-.65,y));
  }
  coat(head,skull,mask,{print:features.print,cols:236,rows:134,density:8800,length:.046,
    groom:(d,p)=>d.set(1.45*p.x,-.4+.7*p.y,-.33)});
  // Tapered tufts along the crown.
  for (const [x,len,tilt] of [[-.19,.215,.22],[.035,.164,.205],[.203,.10,.18]]) {
    const lock=sweep([[x,.825,.063],[x+.014,.902,.1],[x+tilt*.46,.87+len*.77,.077],[x+tilt,.87+len,.004]],
      v=>[.143*(1-v*v),.11*(1-v*v)]);
    coat(head,lock,(p,u,v)=>ginger.clone().lerp(pumpkin,.2+.64*v),
      {cols:32,rows:20,density:4700,length:.028,groom:d=>d.set(.6,.75,-.4)});
  }
  // The entire ear is a closed, cupped surface, including its pale rolled rim.
  const earOutline=new T.CatmullRomCurve3([
    [.07,.47],[.276,.416],[.395,.16],[.405,-.115],[.26,-.323],
    [-.085,-.37],[-.405,-.167],[-.37,.09],[-.18,.325]
  ].map(([x,y])=>new V(x,y,0)),true);
  const earProfile=new T.CatmullRomCurve3([
    [0,.018],[.39,.048],[.575,.112],[.724,.205],[.882,.183],
    [1,.042],[.949,-.093],[.68,-.177],[0,-.216]
  ].map(([r,z])=>new V(r,z,0)));
  function earShape(u,v) {
    const section=earProfile.getPoint(v);
    const point=earOutline.getPointAt(u/(Math.PI*2)).multiplyScalar(section.x);
    point.z=section.y+.1*point.y;
    return point;
  }
  function earColor(p,u,v) {
    const c=cocoa.clone().lerp(color(0xf88b69),.74*smooth(.06,-.15,p.y));
    c.lerp(cream,smooth(.245,.308,v)).lerp(ginger,smooth(.57,.64,v));
    return c.multiplyScalar(.7+.3*smooth(-.25,.01,p.y));
  }

  const {gaze,iris}=glassEyes();
  for (const side of sides) {
    const ear=group(head,.879*side,.648,-.024);
    ear.scale.x=side;
    ear.rotation.order='ZXY';
    ear.rotation.y=side*.35;
    ear.rotation.x=-.13;
    coat(ear,earShape,earColor,{cols:84,rows:52,density:6800,length:.044});
    ears.push(ear);

    const x=side*.511, y=-.057;
    const socket=Plush.eyeSocket(head,x,y,faceZ);
    socket.patch(socket.open,.167,.184,iris);
    eyes.push({...socket,eye:socket.open});
  }
  // Red saddle over a pear-shaped chocolate body.
  const belly=oval(.799,.91,.702,.95);
  const body=coat(torso,(u,v)=>{
    const p=belly(u,v);
    p.x*=1-.23*p.y;
    p.z*=1-.17*p.y;
    return p;
  },p=>{
    const back=smooth(-.12,-.27,p.z-.41*p.y);
    const c=coffee.clone().lerp(ginger,back);
    return c.multiplyScalar(.57+.43*bell((p.y+.22)/.56));
  },{density:4700,length:.052});
  body.position.set(0,.972,-.112);

  const builtIn={neck:group(torso)};
  const scarf=color(options.collar||0x159787), trim=color(0x77d8b3);
  coat(builtIn.neck,(u,v)=>{
    const a=Math.PI*2*v, dip=Math.pow((1+Math.cos(u))/2,11);
    const rad=.685+.125*Math.sin(a)-.043*Math.cos(a);
    return new V(Math.sin(u)*rad, 1.195-.145*Math.cos(a)-dip*(.05+.081*Math.cos(a)),
      -.072+Math.cos(u)*(rad+.05));
  },(p,u,v)=>scarf.clone().lerp(trim,.9*bell((v-.343)/.012)).multiplyScalar(.6+.4*smooth(1.28,1.04,p.y)),
  {cols:112,rows:64,density:2900,length:.018});
  const gold=new T.MeshStandardMaterial({color:0xffaf32,metalness:.24,roughness:.35});
  const tag=group(builtIn.neck,0,.968,.764);
  mesh(tag,new T.TorusGeometry(.047,.014,10,24),gold,0,.137,-.005).rotation.y=1.25;
  ball(tag,gold,[0,0,0],[.144,.144,.054]);
  ball(tag,0xffd767,[0,0,.016],[.119,.119,.048]);
  ball(tag,0xa9480d,[0,-.021,.062],[.046,.034,.008]);
  for (const i of [-1,0,1]) ball(tag,0xa9480d,[i*.05,.052-.018*i*i,.06],[.017,.021,.008]);
  const handDye=(p,u,v)=>cocoa.clone().lerp(coffee,.55).multiplyScalar(.61+.44*v);
  for (const side of sides) {
    const leg=group(torso,.62*side,.385,.158);
    leg.rotation.y=side*.34;
    coat(leg,oval(.351,.333,.458),p=>coffee.clone().multiplyScalar(.87+.45*p.y),
      {density:4200});
    const foot=coat(leg,oval(.309,.245,.351,.84),p=>cocoa.clone().multiplyScalar(.9+p.y),
      {density:4300,length:.035});
    foot.position.set(0,-.083,.318);
    foot.rotation.x=-.16;
    const sleeve=coat(root,(u,v)=>{
      const a=(v-.5)*Math.PI;
      const r=Math.pow(Math.max(0,Math.cos(a)),.55)*(.225-.04*v);
      return new V(r*Math.sin(u),v,Math.cos(u)*r+.051*Math.sin(v*Math.PI));
    },handDye,{cols:52,rows:28,density:4700,length:.038});
    const paw=group(root);
    coat(paw,oval(.226,.165,.222,.88),p=>cocoa.clone().lerp(coffee,.31),
      {cols:48,rows:32,density:6900,length:.03});
    for (const i of [-1,0,1]) {
      const toe=coat(paw,oval(.08,.087,.09),()=>cocoa.clone(),
        {cols:28,rows:20,density:3200,length:.019});
      toe.position.set(.12*i,-.031,.159-.028*i*i);
      ball(paw,0xe99882,[.112*i,-.138,.064-.022*i*i],[.038,.025,.036]);
    }
    ball(paw,0xe99882,[0,-.163,-.048],[.089,.024,.069]);
    arms.push({sleeve,paw,side});
  }

  const wag=new V();
  const tailPath=sweep([[0,.42,-.586],[.733,.354,-.987],[1.382,.402,-.9],
    [1.925,.53,-.545],[2.19,.831,-.142],[2.182,1.247,.025],[1.928,1.769,-.115]], v=>{
    const end=Math.sqrt(1-sq(clamp((v-.852)/.148)));
    const r=(.23+.161*smooth(0,.77,v))*end;
    return [r,r];
  });
  coat(root,tailPath,(p,u,v)=>{
    const wave=Math.cos((v+.03)*Math.PI*10.6+.22*Math.sin(3*u));
    const c=amber.clone().lerp(color(0xff983e),smooth(-.16,.19,wave));
    return c.lerp(cream,smooth(.86,.879,v)).multiplyScalar(.56+.44*smooth(.03,.51,p.y));
  },{cols:76,rows:154, density:6400,length:.072,wag,
    groom:(d,p,v)=>d.set(1.38-1.92*v,v*1.26,.26)});

  const up=new V(0,1,0);
  function pose({time,faceMood='',covered=false,cycle,lookX=0,lookY=0,blink=0,joy=0,sleep=0,tap=0,typing=0,hands=[],surprise=0,lean=0}) {
    const rhythm=rate=>Math.sin(cycle===undefined ? time*rate : cycle*Math.round(rate*1.91));
    const bob=rhythm(2.73), breath=.02*bob;
    torso.scale.y=1+breath*.54+.047*joy;
    head.position.y=2.04+breath-.085*sleep+.025*joy-.028*tap+.063*surprise;
    head.position.x=lean*.166;
    head.position.z=.07-.082*lean;
    head.rotation.set(-.202-.127*lookY+.317*sleep-.075*joy+.16*typing+.049*tap,
      .166*lookX+.041*rhythm(1.81),.042*rhythm(1.37)-.064*lookX+.153*sleep+.115*joy-.123*lean,'YXZ');
    ears.forEach((ear,i)=>{
      ear.rotation.z=(2*i-1)*(-.142+.025*bob-.42*sleep+.095*joy+.095*tap+.15*surprise);
    });
    gaze.set(.143*lookX,.138*lookY-.08*typing);
    iris.uniforms.aperture.value=1-.73*blink;
    eyes.forEach(({eye,closed,lid})=>{
      eye.visible=Math.max(joy,sleep,blink)<.6;
      closed.visible=!eye.visible;
      lid.material.map.rotation=sleep>.5 ? Math.PI : 0;
    });
    features.update(time,joy,tap,surprise,faceMood,covered);
    wag.set((.09+.23*joy)*rhythm(2.2)+joy*.19*Math.sin(15*time),
      .072*bob+joy*(.23+.12*Math.cos(15*time))-.33*sleep,.26*rhythm(2.15)+.3*joy*Math.sin(13*time));
    arms.forEach(({sleeve,paw,side},i)=>{
      const from=new V(.544*side,.962+breath,.267);
      const rest=new V(.58*side,.468+breath*.57,1.188);
      paw.position.copy(hands[i] || rest);
      const axis=paw.position.clone().sub(from);
      sleeve.position.copy(from);
      sleeve.quaternion.setFromUnitVectors(up,axis.clone().normalize());
      sleeve.scale.y=axis.length()+.038;
      paw.rotation.x=-.065+.09*tap;
      paw.rotation.y=-side*.16;
    });
  }
  pose({time:0});
  return {root,pose,head,torso,eyes,builtIn,fit:{mouthY:features.mouthY,surface:faceZ,w:1.205,h:.96,d:.916,eyeY:-.057,eyeX:.511},tail:true};
}

function glassEyes(){
  const T=THREE;
  // Polished glass eyes. The iris follows the gaze, while the window
  // reflections stay on the curved lens.
  const gaze=new T.Vector2();
  const iris=new T.ShaderMaterial({
    uniforms:{ gaze:{value:gaze},aperture:{value:1} },
    vertexShader:`
      varying vec3 lens;
      varying vec3 n;
      void main() {
        lens = vec3(uv*2.-1.,0.);
        n = normalMatrix * normal;
        gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform vec2 gaze;
      uniform float aperture;
      varying vec3 lens;
      varying vec3 n;
      float dotAt(vec2 p, vec2 c, float r) {
        return 1.-smoothstep(r-.025,r+.015,length(p-c));
      }
      void main() {
        vec2 p = lens.xy / vec2(1.,max(.1,aperture));
        if(dot(p,p)>1.) discard;
        vec2 q = p - gaze;
        float dist = length(q);
        vec3 dark = vec3(.095,.046,.07);
        vec3 c = mix(vec3(.86,.39,.095),dark,smoothstep(-1.,0.,q.y));
        c = mix(c,dark,smoothstep(.77,.94,dist));
        c = mix(c,dark,dotAt(q,vec2(0.,.108),.72));
        vec3 norm = normalize(n);
        float fresnel = pow(1.-abs(norm.z),2.);
        c += vec3(.11,.1,.125) * smoothstep(.05,.93,norm.y);
        c += vec3(.17,.11,.085)*fresnel;
        c = mix(c,vec3(1.,.993,.94),dotAt(p,vec2(-.323,.414),.235));
        c = mix(c,vec3(1.,.87,.65),dotAt(p,vec2(.37,-.265),.09));
        gl_FragColor = vec4(c,1.);
      }`
  });
  return {gaze,iris};
}
