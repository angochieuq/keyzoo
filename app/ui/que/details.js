// Distinctive actions and ornaments. Positions use the same local coordinates
// as the keyboard and the rod. Static materials never depend on the clock.
const ZooDetails=(()=>{
  const T=THREE,V=T.Vector3,{ball,line,mesh,group,coat,oval,color,rounded,smooth}=Plush;
  const {sin,cos,PI}=Math;
  const cream=0xfff3d9,ink=0x251927,gold=0xffb228,teal=0x16caac;
  const sides=[-1,1];
  function trunk(root,head,fur){
    // Build one continuous, tapered tube. Transporting the cross-section
    // between samples keeps the nostrils and creases from flipping on bends.
    const rings=55,segments=21,idx=[],cols=[];
    const positions=new T.BufferAttribute(new Float32Array(rings*segments*3),3);
    positions.setUsage(T.DynamicDrawUsage);
    const c=color(fur);
    for(let i=0;i<rings;i++){
      const u=i/(rings-1);
      const tint=.92+.17*u-.17*crease(u);
      for(let j=0;j<segments;j++){
        cols.push(c.r*tint,c.g*tint,c.b*tint);
        if(i===0)continue;
        const k=i*segments+j,n=i*segments+(j+1)%segments;
        idx.push(k-segments,n-segments,k,k,n-segments,n);
      }
    }
    function crease(u){
      return Math.pow(.5+.5*cos(14*PI*u),7)*smooth(.09,.21,u)*smooth(.78,.65,u);
    }
    const geo=new T.BufferGeometry();
    geo.setIndex(idx);geo.setAttribute('position',positions);
    geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));
    const tube=mesh(root,geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.79}));
    tube.frustumCulled=false;
    const tip=group(root);
    ball(tip,0x9bc7e8,[0,0,0],[.131,.129,.066]);
    for(const s of sides)ball(tip,0x35577c,[s*.054,0,.06],[.023,.037,.015]);
    const path=new T.CatmullRomCurve3(Array.from({length:10},()=>new V()));
    const basis=new T.Matrix4(),point=new V(),p=new V(),normal=new V(),binormal=new V(),dir=new V();
    const stem=new V(),fore=new V(),across=new V(),front=new V();
    const z=new V(0,0,1);
    const idle=new V(),contact=new V();
    // At the desk the tip is always in front of the tusks. At the pond
    // the last turn follows the axis of the handle through the entire cast.
    function pose({t,joy,tap,goal,grip}){
      head.updateWorldMatrix(true,false);
      const q=path.points;
      stem.set(0,-.143,.746).applyMatrix4(head.matrixWorld);
      root.worldToLocal(stem);
      q[0].copy(stem);q[1].copy(stem).add(fore.set(0,-.086,.235));
      if(grip){
        const {center,axis}=grip;
        across.crossVectors(z,axis).normalize();
        front.crossVectors(axis,across).normalize();
        const hand=(out,offset,a)=>out.copy(center).addScaledVector(axis,offset)
          .addScaledVector(across,.176*cos(a)).addScaledVector(front,.176*sin(a));
        hand(q[4],.137,PI+.296);
        q[2].lerpVectors(q[1],q[4],.327);q[2].z+=.089;
        q[3].lerpVectors(q[1],q[4],.719);q[3].z+=.013;
        for(let i=5;i<10;i++)hand(q[i],.137-.049*(i-4),PI+.296-.953*(i-4));
      }else{
        idle.set(.456+.168*sin(1.61*t),.872+.102*sin(2.41*t)+joy*.362,1.489);
        contact.copy(goal||idle);contact.y-=.122;
        const reach=smooth(0,.945,tap);
        q[9].lerpVectors(idle,contact,reach);
        q[8].copy(q[9]).add(fore.set(-.151*(1-reach),-.153+.296*reach,-.108*(1-reach)));
        const elbow=fore.lerpVectors(q[1],q[8],.627);
        elbow.x-=(1-reach)*.222;
        elbow.z=Math.max(1.34,elbow.z+.129);
        elbow.y-=.211*(1-reach);
        q[2].lerpVectors(q[1],elbow,.287);q[2].z+=.062;
        q[3].lerpVectors(q[1],elbow,.676);q[3].z+=.044;
        q[4].copy(elbow);
        for(let i=5;i<=7;i++){
          q[i].lerpVectors(q[4],q[8],(i-4)*.25);
          q[i].y-=.138*sin(PI*(i-4)*.25)*(1-reach);
        }
      }
      normal.set(1,0,0);
      for(let i=0;i<rings;i++){
        const u=i/(rings-1);
        path.getPoint(u,point);path.getTangent(u,dir);
        binormal.crossVectors(dir,normal).normalize();normal.crossVectors(binormal,dir).normalize();
        const r=.199-.095*smooth(.015,.911,u)+.026*smooth(.89,1,u)-.01*crease(u);
        for(let j=0;j<segments;j++){
          const a=2*PI*j/segments;
          p.copy(point).addScaledVector(normal,cos(a)*r).addScaledVector(binormal,sin(a)*r);
          positions.setXYZ(i*segments+j,p.x,p.y,p.z);
        }
      }
      positions.needsUpdate=true;
      geo.computeVertexNormals();
      tip.position.copy(point);
      tip.quaternion.setFromRotationMatrix(basis.makeBasis(normal,binormal,dir));
    }
    return {pose,tip};
  }
  function accessories(id,{root,head,builtIn,h,w,joints,roundLeaf,stem,pod,arc}){
    if(id==='gian'){
      const swirl=group(builtIn.head,0,h-.061,.022);
      ball(swirl,0x8a411c,[0,.123,0],[.459,.194,.421]);
      const bowl=Array.from({length:39},(_,i)=>{
        const u=i/38,a=u*PI*4.84-1.34,r=.333*(1-u)**.82;
        return [r*cos(a)-.125*u**14,.13+.53*u+.115*u**9,r*sin(a)];
      });
      arc(swirl,0xb55825,bowl,u=>.164*(1-.469*u)*(1-u**10));
      for(const s of sides){
        ball(swirl,cream,[.143*s,.226,.401],[.072,.093,.036]);
        ball(swirl,ink,[.143*s,.223,.432],[.036,.057,.018]);
      }
      stem(swirl,ink,[[-.076,.14,.436],[0,.097,.459],[.076,.14,.436]],.015);
      joints.push((t,j,tap)=>{swirl.rotation.z=.104*sin(t*2.18)+.151*tap;swirl.scale.y=1+.113*j-.112*tap;});
    }
    if(id==='tho'){
      const carrot=group(builtIn.back,.953,.786,-.022);
      const shape=oval(.316,.765,.304);
      coat(carrot,(u,v)=>{
        const p=shape(u,v);p.x*=1+.659*p.y;p.z*=1+.659*p.y;
        return p;
      },p=>color(0xff7820).lerp(color(0xffbe41),smooth(.51,-.61,p.y)*.791),{cols:36,rows:30});
      for(let i=0;i<4;i++){
        const y=.396-.224*i,x=(-1)**i*.128;
        stem(carrot,0xd25316,[[x,y,.3-i*.028],[x*.331,y-.026,.328-i*.034]],.019);
      }
      for(let i=-1;i<=1;i++)roundLeaf(carrot,i===0?0x229543:0x69b72e,0,.622,0,i===0?.676:.549,i*.661);
      stem(builtIn.back,0x45a391,[[-.629,1.21,.403],[-.217,.896,.631],[.487,.582,.538],[.913,.637,.206]],.074);
      joints.push((t,j,tap)=>carrot.rotation.z=-.374+.065*sin(2.3*t)+.11*tap);
    }
    if(id==='luoi'){
      const leaf=group(builtIn.head,.018,.864,.266);
      leaf.rotation.x=-.266;
      stem(leaf,0x225c32,[[0,-.154,0],[0,.055,0]],.031);
      for(let i=-3;i<=3;i++){
        const blade=group(leaf);blade.rotation.z=i*.507;
        const L=.944-.159*Math.abs(i),tone=i%2?0x28883a:0x17683c;
        coat(blade,(u,v)=>{
          const tooth=1-.263*((v*10)%1),r=sin(v*PI)**.789*L;
          return new V(.145*r*tooth*cos(u),L*v,.051*r*sin(u)+.048*v);
        },(p,u,v)=>color(tone).lerp(color(0x9dca39),v*v*.834),{cols:16,rows:80});
        line(blade,0xacc94d,[[0,0,.011],[0,L*.466,.074],[0,L*.938,.059]],.011);
      }
      joints.push(t=>leaf.rotation.z=-.289+.062*sin(t*1.549));
    }
    if(id==='cao'){
      const leaf=group(builtIn.head,.012,.976,.31);
      leaf.rotation.x=-.153;
      // A curled stem and a notch on the edge of the transformation leaf.
      coat(leaf,(u,v)=>{
        const x=v*1.14-.599,y=.377*sin(PI*v)**.753*cos(u);
        const notch=.191*Math.exp(-(((x-.24)/.083)**2));
        return new V(x,y+.062*sin(v*PI)+(y<0?notch*(-y/.3):0),sin(u)*.081*sin(v*PI)+.343*x*x);
      },p=>color(0x198d42).lerp(color(0x96d739),.256+p.y*.916+.278*p.x),{cols:42,rows:51});
      stem(leaf,0x346726,[[-.514,0,.091],[-.673,.128,.057],[-.629,.272,.041]],.034);
      stem(leaf,0xc1e853,[[-.491,.025,.142],[-.122,.065,.089],[.224,.067,.096],[.456,.031,.116]],.019);
      for(const s of sides)for(const x of [-.199,.03])line(leaf,0x9dd449,[[x,.066,.089],[x+.071,.065+.112*s,.08],[x+.122,.056+.219*s,.057]],.011);
      const power={value:0},clones=new Map();
      root.traverse(o=>{
        const m=o.material;
        if(!m?.uniforms?.wag)return;
        if(!clones.has(m)){
          // The skull already owns a private material. Cloning it also clones
          // its animated texture, which would stop receiving mouth updates.
          const copy=m.uniforms.faceInk?m:m.clone();
          copy.uniforms.wag=m.uniforms.wag;copy.uniforms.magic=power;
          copy.vertexShader=copy.vertexShader.replace('uniform vec3 wag;', 'uniform vec3 wag; uniform float magic;')
            .replace('dye = color *', 'float mask=smoothstep(.05,.38,color.r-color.g); vec3 fur=mix(color,vec3(.76,.92,1.)*color.r,mask*magic); dye = fur *')
            .replace('dye += (color+', 'dye += (fur+');
          clones.set(m,copy);
        }
        o.material=clones.get(m);
      });
      const stars=Array.from({length:7},(_,i)=>mesh(builtIn.head,new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:i%2?0xffd235:0x9cffff})));
      joints.push((t,j,tap)=>{
        const amount=power.value=builtIn.head.visible?smooth(0,.784,j):0;
        leaf.rotation.z=.208+.05*sin(2*t)+tap*.093+amount*.187;
        leaf.position.y=1.023+.214*amount;
        stars.forEach((o,i)=>{
          const a=i*2.393+.448*t,k=amount*(.053+.031*sin(9*t+i*2));
          o.visible=k>.001;o.scale.set(k,k*2.1,k*.488);
          o.position.set(1.37*cos(a),.214+1.093*sin(a),.227+.776*sin(i*2.433));
        });
      });
    }
  }
  function author({head,builtIn,stem,pod,arc,joints}){
    const expression=builtIn.expression=group(head);
    const hair=0x1e1c36,navy=0x322641,violet=0x8040dc;
    pod(head,hair,[0,.524,-.169],[1.046,.636,.888],0,.08);
    const points=[[-.75,.419,-.94,.238],[-.61,.596,-.995,.828],[-.493,.667,-.814,1.142],[-.264,.825,-.22,1.357],[-.112,.829,.28,1.364],[.12,.803,.806,1.239],[.475,.775,1.021,.953],[.684,.581,1.044,.436]];
    for(const [x,y,X,Y] of points)arc(builtIn.head,hair,[[x,y,.056],[(x+X)/2,(y+Y)/2,.132],[X,Y,.128]],v=>.334*(1-v**1.611));
    for(let i=-2;i<=2;i++){
      const x=i*.291;
      arc(head,i===1?0x9b92e7:hair,[[x+.186,.778,.338],[x+.154,.843,.531],[x,.678,.723],[x-.309,.448+.051*i,.746-.087*i*i]],v=>.204*(1-v**2));
    }
    for(const s of sides){
      const cup=group(builtIn.head,s*1.005,.053,-.03);
      pod(cup,navy,[0,0,0],[.226,.404,.392]);
      pod(cup,violet,[s*.116,0,0],[.202,.359,.353]);
      pod(cup,hair,[s*.198,0,0],[.158,.274,.261]);
      pod(cup,teal,[s*.292,.018,.014],[.083,.139,.129]);
      if(s>0)mesh(cup,new T.TorusGeometry(.116,.025,9,26),gold,.046,-.391,.102);
      const brow=group(expression,s*.407,.293,.834);
      stem(brow,hair,[[-.178,.009,0],[-.034,.044,.033],[.177,.016,-.027]],.044);
      joints.push((t,j,tap)=>{brow.rotation.z=s<0?-.24:.319;brow.position.y=(s<0?.234:.312)+.052*tap+.083*j;});
      // Low mirrored frames leave the sidelong look visible.
      const lens=group(builtIn.face,s*.386,-.167,.921);lens.rotation.y=s*.248;lens.rotation.z=s*.139;
      mesh(lens,rounded(.638,.236,.088,.044),hair);
      mesh(lens,rounded(.573,.175,.049,.023),0x4c3a84,0,0,.042);
      for(const i of [0,1])stem(lens,i?teal:cream,[[.028+i*.083,-.062,.069],[.124+i*.083,.062,.069]],i?.011:.018);
      stem(builtIn.face,hair,[[.648*s,-.132,.864],[.891*s,-.027,.544],[1.041*s,.035,.181]],.026);
    }
    stem(builtIn.face,hair,[[-.105,-.137,.952],[0,-.116,.979],[.105,-.137,.952]],.033);
    joints.push((t,j,tap)=>builtIn.face.rotation.x=-.036+j*.088+.028*tap);
    const pencil=group(builtIn.head,1.041,.438,-.124);pencil.rotation.z=-.503;
    mesh(pencil,new T.CylinderGeometry(.064,.067,.899,8),gold);
    mesh(pencil,new T.ConeGeometry(.068,.199,10),cream,0,.546,0);
    mesh(pencil,new T.ConeGeometry(.03,.083,10),hair,0,.61,0);
    const chain=builtIn.neck;
    for(let i=-6;i<=6;i++)mesh(chain,new T.TorusGeometry(.058,.017,8,14),gold,.076*i,.732+i*i*.011,.495-i*i*.004).rotation.y=i%2?.917:0;
    mesh(chain,new T.TorusGeometry(.116,.036,8,24),gold,0,.579,.508);
    stem(chain,gold,[[.029,.557,.542],[.131,.464,.544]],.034);
  }
  function duck({builtIn,stem,pod,arc,joints,h}){
    const cap=group(builtIn.head,-.292,h-.026,.02);
    const blue=0x153979;
    pod(cap,blue,[0,.062,0],[.503,.144,.475]);
    pod(cap,0xfffeef,[0,.232,0],[.608,.221,.577]);
    pod(cap,blue,[0,.454,0],[.091,.047,.092]);
    pod(cap,blue,[0,.214,.566],[.133,.133,.022]);
    stem(cap,gold,[[0,.294,.592],[0,.149,.593]],.018);
    stem(cap,gold,[[-.076,.211,.592],[0,.158,.594],[.076,.211,.592]],.016);
    for(const s of sides)arc(cap,blue,[[-.226,.065,0],[-.498,.124,-.071],[-.746,.021+s*.11,-.094]],v=>.055+.036*v);
    joints.push((t,j,tap)=>cap.rotation.z=.261+.048*sin(t*2.7)+tap*.121);
    const scarf=builtIn.neck;
    mesh(scarf,new T.TorusGeometry(.729,.106,14,48),0xe33832,0,1.068,0).rotation.x=1.658;
    for(const s of sides)pod(scarf,0xe83834,[.14*s,.921,.734],[.191,.112,.103],.662*s);
    pod(scarf,gold,[0,1.01,.778],[.107,.101,.079]);
  }
  return {trunk,accessories,author,duck};
})();
