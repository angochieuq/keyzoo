// Sunlit pond, timber pier and floating plants for Quế's fishing loop.
function makePond(scene, renderer, desktop=false) {
  const T=THREE, V=T.Vector3, {ball,mesh,group,rounded,line}=Plush;
  const tau=2*Math.PI;
  const set=group(scene),garden=group(set);
  const blooms=[], reeds=[];
  const sheen=new T.MeshStandardMaterial({color:0xc4fff1,roughness:.13});
  const shadowMaterial=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`
      varying vec2 v;
      void main() { v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader:`
      varying vec2 v;
      uniform float amount;
      void main() { gl_FragColor=vec4(.05,.107,.105,amount*(1.-smoothstep(.0,1.,dot(v,v)))); }`
  });
  function shade(parent,x,y,z,w,d,opacity) {
    const mat=shadowMaterial.clone();
    mat.uniforms.amount={value:opacity};
    const o=mesh(parent,new T.PlaneGeometry(2,2),mat,x,y,z);
    o.rotation.x=-Math.PI/2;
    o.scale.set(w,d,1);
    o.layers.set(1);
  }

  // The reflected scene is rendered from the opposite side of the water.
  // A little distortion in screen space keeps the reflection soft and moving.
  const mirror=new T.OrthographicCamera();
  const target=new T.WebGLRenderTarget(desktop?320:704,desktop?192:448,{minFilter:T.LinearMipmapLinearFilter,generateMipmaps:true});
  const uniforms={clock:{value:0}, reflection:{value:target.texture}, wake:{value:new T.Vector3()},
    desktop:{value:desktop}, shallow:{value:new T.Vector3(.36,.82,.77)},abyss:{value:new T.Vector3(.08,.55,.62)},tint:{value:new T.Vector3(1,1,1)}};
  const water=mesh(scene,new T.PlaneGeometry(140,140),new T.ShaderMaterial({
    uniforms, vertexShader:`
      varying vec2 world;
      varying vec2 screen;
      void main(){
        vec4 p=modelMatrix*vec4(position,1.);
        world=p.xz;
        gl_Position=projectionMatrix*viewMatrix*p;
        screen=gl_Position.xy*.5+.5;
      }`,
    fragmentShader:`
      varying vec2 world;
      varying vec2 screen;
      uniform float clock;
      uniform sampler2D reflection;
      uniform vec3 wake;
      uniform bool desktop;
      uniform vec3 tint, shallow, abyss;
      float hash(vec2 p) {
        vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
        p3+=dot(p3,p3.yzx+33.33);
        return fract((p3.x+p3.y)*p3.z);
      }
      float noise(vec2 p) {
        vec2 q=floor(p), f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(hash(q),hash(q+vec2(1,0)),f.x),
                   mix(hash(q+vec2(0,1)),hash(q+vec2(1)),f.x),f.y);
      }
      void main(){
        float t=clock;
        vec2 loop=vec2(cos(t),sin(t));
        vec2 p=world;
        if(desktop && p.y < -3.75+.27*sin(p.x*1.64)) discard;
        float depthMix=smoothstep(-.25,1.14,screen.y);
        float glow=smoothstep(.54,1.02,screen.y);
        float cloud=noise(p*.44+.26*loop);
        float a=noise(vec2(p.x*1.88,p.y*3.1)+loop);
        float b=noise(vec2(p.x*4.,p.y*7.52)+loop.yx+3.*a);
        float waves=.63*a+.37*b;
        float dist=distance(p,wake.xy);
        float ring=sin(21.*dist-15.*t)*wake.z*exp(-1.75*dist);
        vec3 c=mix(abyss,shallow,depthMix);
        c=mix(c,vec3(1.,.966,.71),glow*.9);
        c+=(cloud-.5)*vec3(.16,.125,.071)+(waves-.53)*.057;
        c+=.056*ring;
        vec2 uv=vec2(screen.x,1.-screen.y)+vec2(a-.5,b-.5+ring)*vec2(.011,.029);
        vec4 image=texture2D(reflection,uv,1.12);
        float shade=.53*(1.-smoothstep(.2,1.,screen.y));
        c=c*(1.-shade*image.a)+image.rgb*shade;
        float glare=smoothstep(.63,.8,waves+.084*cloud);
        c+=glare*(.081+.22*glow)*vec3(1.,.92,.62);
        c+=.05*smoothstep(.42,.48,abs(a-.5));
        c-=.094*dot(screen-.5,screen-.5);
        gl_FragColor=vec4(c*tint,1.);
      }`
  }));
  water.rotation.x=-Math.PI/2;

  // Each plank has its own grain, bevel and pegs.
  const woodCanvas=document.createElement('canvas');
  woodCanvas.width=1024; woodCanvas.height=256;
  const g=woodCanvas.getContext('2d');
  g.fillStyle='#ffc388';
  g.fillRect(0,0,1024,256);
  for(let i=0;i<96;i++) {
    const x=(i*283)%1140-110, y=(i*193)%256;
    g.strokeStyle=i%3?'#a4471c36':'#ffeaba65';
    g.lineWidth=1+i%4;g.lineCap='round';
    g.beginPath();g.moveTo(x,y);
    g.bezierCurveTo(x+68,y+7,x+127,y-5,x+190+(i*23)%140,y+2);
    g.stroke();
  }
  for(const [x,y] of [[214,157],[826,76]]) for(let j=1;j<=3;j++){
    g.strokeStyle='#89472444';g.lineWidth=2;
    g.beginPath();g.ellipse(x,y,j*19,j*5,-.03,0,tau);g.stroke();
  }
  const grain=new T.CanvasTexture(woodCanvas);
  grain.colorSpace=T.SRGBColorSpace;
  grain.anisotropy=8;
  const pier=group(set,0,0,0);
  const deck=.626;
  const plankGeo=rounded(8,.207,.516,.045);
  // Project the grain along X on all the long faces.
  const {uv,position}=plankGeo.attributes;
  for(let i=0;i<position.count;i++) {
    uv.setXY(i,position.getX(i)/8+.5,position.getZ(i)/.76+position.getY(i)/.68+.5);
  }
  grain.wrapT=T.RepeatWrapping;
  for(let i=0;i<6;i++) {
    const z=1.16-i*.537;
    const mat=new T.MeshStandardMaterial({map:grain,color:[0xeaad79,0xffd49b,0xf0bc88,0xffe3ac][i%4]});
    const plank=mesh(pier,plankGeo,mat,3.51+.044*Math.sin(i*8),deck-.104,z);
    if(i%2) plank.rotation.y=Math.PI;
    for (const x of [-.23,3.84]) ball(pier,0x864326,[x,deck,z],[.04,.008,.04]);
  }
  for(const x of [-.18,3.80]) {
    mesh(pier,rounded(.35,.24,3.14,.045),0x874229,x,.32,-.17);
    for(const z of [-1.48,1.178]) {
      const post=group(pier,x,0,z);
      const top=z>0?.799:.976;
      mesh(post,new T.CylinderGeometry(.171,.18,top+.105,20),0xb16332,0,(top-.105)/2,0);
      mesh(post,new T.CylinderGeometry(.167,.168,.021,24),0xffc888,0,top,0);
      for(const r of [.065,.123]) mesh(post,new T.TorusGeometry(r,.006,6,28),0xc07842,0,top+.011,0).rotation.x=Math.PI/2;
      for(let j=0;j<2;j++) mesh(post,new T.TorusGeometry(.17,.022,8,24),0xffdd93,0,top-.054-j*.045,0).rotation.x=Math.PI/2;
      shade(post,0,.013,0,.42,.35,.42);
    }
  }
  shade(set,2.85,.006,-.48,4.6,2.72,.49);
  shade(set,1.09,deck+.003,.032,1.49,1.12,.42);
  shade(set,1.09,deck+.004,.028,.91,.74,.61);
  shade(set,.72,deck+.005,.44,.55,.5,.35);
  const tailShade=group(set);
  shade(tailShade,2.64,deck+.003,.12,1.27,.71,.37);
  shade(tailShade,3.07,deck+.004,.49,.66,.61,.23);
  for(const x of [.35,1.58]) shade(set,x,deck+.005,.44,.55,.64,.49);

  const pad=new T.Shape();
  pad.moveTo(0,0);
  pad.absarc(0,0,1,.125,tau-.125,false);
  pad.lineTo(0,0);
  const padGeo=new T.ExtrudeGeometry(pad,{depth:.023,bevelSegments:2,bevelThickness:.009,bevelSize:.008,curveSegments:26});
  padGeo.rotateX(-Math.PI/2);
  function flower(parent,size) {
    const bud=group(parent,0,.029,0);
    bud.scale.setScalar(size);
    for(let k=0;k<3;k++) {
      const count=[9,7,5][k];
      for(let i=0;i<count;i++) {
        const petal=group(bud);
        petal.rotation.y=i*tau/count+k*1.9;
        const leaf=ball(petal,[0xff80a1,0xffadbe,0xffdae0][k],
          [0,.089+k*.074,.293-.065*k],[.142-.02*k,.079,.341-.05*k]);
        leaf.rotation.x=-.227-k*.368;
      }
    }
    ball(bud,0xffac17,[0,.231,0],[.151,.119,.151]);
    for(let i=0;i<9;i++) ball(bud,0xffdf5d,[.102*Math.cos(i*.698),.314,.102*Math.sin(i*.698)],[.042,.055,.042]);
  }
  function lily(x,z,r,angle,pink=0) {
    if(desktop && z < -3.4)return;
    const cluster=group(garden,x,.019,z);
    cluster.rotation.y=angle;
    mesh(cluster,padGeo,[0x61ac4b,0x9ecf53,0x339965,0x89b839][blooms.length%4]).scale.set(r,1,r*.89);
    shade(cluster,0,-.011,0,r*1.28,r*1.13,.46);
    if(pink) flower(cluster,pink);
    if(r>.32) {
      ball(cluster,sheen,[r*-.55,.055,.32*r],[.054,.031,.052]);
      ball(cluster,sheen,[r*-.48,.048,.48*r],[.026,.019,.025]);
    }
    blooms.push(cluster);
  }
  for(const args of [
    [-4.66,3.52,.75,1.37,.94],[-3.63,4.24,.41,-1.7],[-5.46,2.58,.69,3],
    [-5.57,-2.73,.78,.7],[-4.68,-2.09,.63,-.87,.73],[-3.94,-2.89,.43,-1.65],
    [-5.76,-7.32,.61,1],[-4.92,-7.06,.513,1,.65],[-4.22,-7.97,.36,1],
    [3.54,3.53,.76,1.7,1.02],[2.39,3.98,.54,-.92],[4.66,2.97,.603,2.5],[4.33,4.94,.88,-1.2],
    [.72,5.25,.86,-1.05,.76],[-.34,5.64,.59,1.89],[-6.43,-1.68,.71,.3,.85],
    [4.93,-4.47,.82,.65,.96],[4,-5.52,.68,-2.1],[5.86,-5.34,.63,-1.6]
  ]) lily(...args);

  function rushes(x,z,height) {
    const tuft=group(garden,x,0,z);
    for(let j=0;j<14;j++) {
      const a=j*2.4, d=.21+.49*(j%5)/5;
      const h=height*(.47+.41*(Math.sin(j*11)*.5+.5));
      const blade=ball(tuft,[0x418450,0x80bd55,0xb7d956][j%3],
        [d*Math.sin(a),h*.45,d*Math.cos(a)],[.075,h*.59,.044]);
      blade.rotation.order='YXZ';
      blade.rotation.y=a; blade.rotation.x=.3+.27*(j%5)/5;
    }
    for(let i=0;i<3;i++) {
      const d=(i-1)*.316, h=height*(1-.18*Math.abs(i-1)-.041*i);
      line(tuft,0x729d40,[[d*.6,0,0],[d,h*.5,0],[d*1.48,h,0]],.019);
      ball(tuft,0xb95a26,[d*1.48,h,0],[.083,.241,.083]).rotation.z=-d*.52;
    }
    reeds.push(tuft);
    shade(garden,x,.008,z,1.26,.72,.38);
  }
  rushes(-5.71,-2.06,1.93);
  rushes(-6.68,3.35,1.66);
  rushes(4.41,-2.31,2.03);
  rushes(5.27,3.23,1.47);

  function reflect(camera,t,center,amount) {
    uniforms.clock.value=t;
    uniforms.wake.value.set(center.x,center.z,amount);
    reeds.forEach((o,i)=>o.rotation.z=.049*Math.sin(2*t+i));
    blooms.forEach((o,i)=>{
      o.position.y=.023+.011*Math.sin(t*3+i);
      o.rotation.x=.013*Math.sin(4*t+i);
    });
    mirror.copy(camera);
    mirror.layers.set(0);
    mirror.position.y*=-1;
    mirror.rotation.x*=-1;
    water.visible=false;
    renderer.setRenderTarget(target);
    renderer.render(scene,mirror);
    renderer.setRenderTarget(null);
    water.visible=true;
  }
  return {deck,reflect,pier,garden,tailShade,tint:uniforms.tint.value,shallow:uniforms.shallow.value,abyss:uniforms.abyss.value,dispose:()=>target.dispose()};
}