// A little mechanical keyboard. Each cap provides both the picking target
// and the world-space point the paw reaches for.
function makeDesk(scene) {
  const T=THREE, {mesh,group,rounded,ball,smooth}=Plush;
  const root=group(scene), keys=new Map(), caps=[], moving=[];
  const sea=0x17645e, mint=0x6ad0b4, ivory=0xfff2d1, mango=0xffad31, rose=0xff683a;
  const pitch=.169, z0=1.398;
  const block=(parent,w,h,d,r,mat,y)=>mesh(parent,rounded(w,h,d,r),mat,0,y,0);
  const base=group(root,0,0,z0);
  block(base,2.696,.10,1.008,.047,sea,.052);
  block(base,2.71,.093,1.025,.042,mint,.102);
  block(base,2.56,.054,.889,.026,0x143336,.132);
  block(base,.424,.02,.015,.007,sea,.102).position.z=.51;
  for(const i of [-1,0,1]) ball(base,i===-1?rose:ivory,[1.087+i*.061,.103,.51],[.017,.017,.007]);

  const letters=word=>Array.from(word,s=>['Key'+s,s]);
  const rows=[
    [['Escape','Esc',1,rose],...Array.from('1234567890',s=>['Digit'+s,s]),
      ['Minus','−'],['Equal','='],['Backspace','←',2,mango]],
    [['Tab','Tab',1.5,mint],...letters('QWERTYUIOP'),
      ['BracketLeft','['],['BracketRight',']'],['Backslash','\\',1.5,mint]],
    [['CapsLock','Caps',1.75,mint],...letters('ASDFGHJKL'),['Semicolon',';'],['Quote',"'"],['Enter','↵',2.25,rose]],
    [['ShiftLeft','Shift',2.25,mint],...letters('ZXCVBNM'),['Comma',','],['Period','.'],['Slash','/'],
      ['ShiftRight','Shift',1.75,mint],['ArrowUp','↑',1,mango]],
    [['ControlLeft','Ctrl',1.25,mint],['MetaLeft','◆',1.25,mint],['AltLeft','Alt',1.25,mint],
      ['Space','',6.25,mango],['AltRight','Alt',1,mint],['ControlRight','Ctrl',1,mint],
      ['ArrowLeft','←',1,mango],['ArrowDown','↓',1,mango],['ArrowRight','→',1,mango]]
  ];
  // All lettering shares one transparent sheet, with UVs pointing at cells.
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=1024;
  const ctx=canvas.getContext('2d');
  ctx.font='bold 53px Segoe UI, sans-serif';
  ctx.fillStyle='#42302b';ctx.textAlign='center';ctx.textBaseline='middle';
  const atlas=new T.CanvasTexture(canvas);
  atlas.colorSpace=T.SRGBColorSpace;
  atlas.anisotropy=8;
  const legends=new T.MeshBasicMaterial({map:atlas,transparent:true,opacity:.84,depthWrite:false});
  const geometries=new Map();
  rows.forEach((row,j)=>{
    let start=-7.5;
    row.forEach(([code,label,size=1,paint=ivory])=>{
      if(!geometries.has(size)) geometries.set(size,rounded(pitch*size-.013,.102,pitch-.013,.029,3));
      const cap=mesh(base,geometries.get(size),paint,(start+size/2)*pitch,.202,(j-2)*pitch);
      cap.userData.code=code;
      const x=caps.length%8,y=Math.floor(caps.length/8);
      ctx.fillText(label,(x+.5)*128,(y+.5)*128,114);
      const decal=new T.PlaneGeometry(.132*(label.length>1?1.23:1),.132);
      const uv=decal.attributes.uv;
      for(let i=0;i<uv.count;i++) uv.setXY(i,(x+uv.getX(i))/8,1-(y+1-uv.getY(i))/8);
      mesh(cap,decal,legends,0,.0515,0).rotation.x=-Math.PI/2;
      keys.set(code,cap);
      caps.push(cap);
      start+=size;
    });
  });

  const mouse=group(root,1.758,0,1.442);
  mouse.rotation.y=.16;
  ball(mouse,sea,[0,.082,0],[.215,.079,.358]);
  ball(mouse,ivory,[0,.136,0],[.219,.135,.359]);
  ball(mouse,mint,[0,.15,.096],[.211,.14,.277]);
  Plush.line(mouse,sea,[[0,.125,-.36],[0,.195,-.32],[0,.242,-.216],[0,.266,-.105]],.008);
  ball(mouse,sea,[0,.243,-.091],[.046,.044,.126]);
  ball(mouse,mango,[0,.272,-.117],[.034,.053,.10]);

  const aliases={Delete:'Backspace',Backquote:'Escape',NumpadEnter:'Enter',MetaRight:'MetaLeft'};
  const trim=[];
  root.traverse(o=>{
    const c=o.material?.color;
    if(c&&[mint,sea,mango].includes(c.getHex()))trim.push([c,c.getHex(),o.position.x]);
  });
  function paint(hex){
    for(const [c,original,x] of trim){
      if(hex==='rainbow')c.setHSL(.55+x*.311,.81,.66,T.SRGBColorSpace);
      else if(/^#[a-f0-9]{6}$/i.test(hex))c.set(hex).lerp(new T.Color(0xfffaff),original===mango?.25:0);
      else{c.setHex(original);continue;}
      if(original===sea)c.multiplyScalar(.382);
    }
  }
  function press(code,time) {
    const cap=keys.get(aliases[code] || code.replace('Numpad','Digit'));
    if(!cap) return;
    if(!moving.includes(cap)) moving.push(cap);
    cap.userData.at=time;
    const dir=base.rotation.y===0?1:-1;
    return new T.Vector3(cap.position.x*dir,.422,z0+dir*cap.position.z-.036);
  }
  function update(time) {
    for(let i=moving.length-1; i>=0; i--) {
      const cap=moving[i], age=time-cap.userData.at;
      const down=smooth(.05,.105,age)*smooth(.229,.141,age);
      cap.position.y=.202-.041*down;
      cap.material.emissive.setHex(0xff843b).multiplyScalar(down*.85);
      if(age>.24) moving.splice(i,1);
    }
  }
  function moveMouse(x=0,y=0){
    const dir=base.rotation.y===0?1:-1;
    mouse.position.set(dir*1.755+.104*x,0,z0+dir*.042-.12*y);
  }
  function flip(on){
    base.rotation.y=on?Math.PI:0;
    mouse.rotation.y=.16+base.rotation.y;
    moveMouse();
  }
  return {root,caps,mouse,press,paint,update,flip,moveMouse};
}

// Soft overlapping contact shadows stay transparent outside the silhouette.
function makeShadows(scene,desk) {
  const T=THREE;
  const geometry=new T.PlaneGeometry(2,2);
  function shade(parent,x,z,w,d,strength,power=2,height=.001) {
    const mat=new T.ShaderMaterial({
      transparent:true,depthWrite:false,
      uniforms:{amount:{value:strength},power:{value:power}},
      vertexShader:`
        varying vec2 coord;
        void main() {
          coord=uv*2.-1.;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        varying vec2 coord;
        uniform float amount;
        uniform float power;
        void main() {
          float r = pow(abs(coord.x),power)+pow(abs(coord.y),power);
          gl_FragColor=vec4(.32,.111,.048,amount*(1.-smoothstep(.0,1.,r)));
        }`
    });
    const plane=Plush.mesh(parent,geometry,mat,x,height,z);
    plane.rotation.x=-Math.PI/2;
    plane.scale.set(w,d,1);
    return plane;
  }
  shade(scene,.45,-.2,2.86,1.73,.107);
  shade(scene,0,-.05,1.61,1.09,.29);
  shade(scene,0,-.03,1.04,.847,.39);
  for(const s of [-1,1]) shade(scene,s*.698,.364,.496,.58,.45);
  const tail=Plush.group(scene);
  shade(tail,1.41,-.698,1.26,.693,.206);
  shade(tail,1.086,-.903,.853,.391,.28);
  shade(tail,2.077,-.366,.677,.857,.17);
  shade(desk.root,.073,1.37,1.726,.784,.18,4);
  shade(desk.root,0,1.406,1.459,.599,.43,8);
  shade(desk.mouse,0,0,.352,.498,.26);
  shade(desk.mouse,0,0,.217,.377,.39);
  const paws=[-1,1].map(()=>shade(desk.root,0,0,.419,.367,.38,2,.256));
  return (hands,hasTail=true)=>{
    tail.visible=hasTail;
    paws.forEach((obj,i)=>{
      obj.visible=!!hands[i];
      if(!obj.visible)return;
      obj.position.x=hands[i].x;
      obj.position.z=hands[i].z;
      obj.material.uniforms.amount.value=.36*Plush.smooth(.725,.396,hands[i].y);
    });
  };
}
