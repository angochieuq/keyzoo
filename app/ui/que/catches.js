// Riverbank and ocean finds. The inventory and live catch share the same
// meshes. Fine ridges and markings remain visible at the inspection scale.
const KZCatch=(()=>{
  const T=THREE,V=T.Vector3,{group,mesh,ball,rounded}=Plush;
  const {cos,sin,abs,pow,max,min,PI}=Math,tau=2*PI;
  const mix=(a,b,t)=>a+(b-a)*t;
  const rgb=hex=>new V((hex>>16)/255,((hex>>8)&255)/255,(hex&255)/255);
  const vertex=`
    varying vec3 N,P;
    varying vec2 st;
    void main(){
      vec4 p=vec4(position,1.);
      vec3 n=normal;
      #ifdef USE_INSTANCING
        p=instanceMatrix*p;
        n=mat3(instanceMatrix)*n;
      #endif
      P=p.xyz;N=normalMatrix*n;st=uv;
      gl_Position=projectionMatrix*modelViewMatrix*p;
    }`;
  const fragment=`
    varying vec3 N,P;
    varying vec2 st;
    uniform vec3 base,edge;
    uniform float kind,alpha;
    float hash(vec2 p){
      vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
      q+=dot(q,q.yzx+33.33);
      return fract((q.x+q.y)*q.z);
    }
    float noise(vec2 p){
      vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.)),f.x),f.y);
    }
    void main(){
      vec3 n=normalize(N);if(n.z<0.)n=-n;
      float gloss=1.-n.z,up=.5+.5*n.y;
      vec2 p=P.xy+P.z*vec2(.47,.39);
      float grain=noise(p*110.);
      float m=.68*noise(p*10.)+.32*noise(p*37.);
      float shine=max(0.,dot(n,normalize(vec3(-.35,.48,1.))));
      vec3 c=mix(base,edge,.19+.32*m);
      float a=alpha,spec=.24;
      if(kind==1.){ // calcified shell, minute pigment spots
        c=mix(base,edge,smoothstep(.24,.88,m+.084*grain));
        c+=.132*smoothstep(.77,.91,grain);
        c*=.88+.14*grain;
      }else if(kind==2.||kind==3.){ // spiral whorls
        float w=st.x*72.+.33*sin(st.y*6.28)+m*.12;
        float rib=abs(fract(w)-.5);
        float stripe=sin(6.283*(w*.34+.25*cos(st.y*6.283)));
        c=mix(base,edge,kind==3.?smoothstep(.08,.44,stripe+m*.5):.58+.27*sin(w*.3)+.09*stripe);
        c*=.79+.12*grain+.16*smoothstep(.01,.16,rib);
        c+=.1*smoothstep(.75,.9,sin(w*12.56));
      }else if(kind==4.){ // brushed metal
        c=mix(base,edge,.46+.32*cos(n.y*9.2+n.x*3.)+.12*m);
        c+=.34*pow(abs(sin(n.y*9.2+n.x*2.1)),14.)+.06*grain;
        spec=.67;
      }else if(kind==5.){ // nacre
        c+=.096*sin(vec3(0.,2.1,4.2)+n.y*6.+n.x*4.+gloss*3.);
        c+=.17*pow(gloss,2.);
        spec=.64;
      }else if(kind==6.){ // translucent bell or glass
        c=mix(base,edge,pow(gloss,.67));
        a=min(1.,alpha+.66*pow(gloss,1.6)+.37*pow(shine,12.));
        spec=.84;
      }else if(kind==7.){ // soft mantle
        c=mix(base,edge,m*.91);
        c+=.17*smoothstep(.71,.91,noise(p*51.));
        c*=.917+.113*grain;
      }else if(kind==8.){ // timber
        float w=P.y*117.+7.*noise(vec2(P.x*1.7,P.y*12.))+m*5.;
        c=mix(base,edge,.28+.25*sin(w)+.28*grain);
        spec=.064;
      }else if(kind==9.){ // canvas and feather
        c=mix(base,edge,.4*m+.36*grain+.16*noise(vec2(p.x*36.,p.y*210.)));
        spec=.037;
      }else if(kind==10.){ // turtle scutes
        vec2 q=st*vec2(12.,3.4);
        q.x+=.5*mod(floor(q.y),2.);
        vec2 v=abs(fract(q)-.5);
        float r=max(v.x,v.y+.41*v.x);
        c=mix(base,edge,smoothstep(.42,.48,r)*.74+.16*m);
        c+=.075*cos(53.*r);
      }
      float diffuse=.77+.29*dot(n,normalize(vec3(-.49,.86,.41)))+.06*m;
      c=c*diffuse+spec*(pow(shine,44.)+.29*pow(shine,7.));
      c+=.087*pow(gloss,2.)*vec3(.52,.85,1.);
      gl_FragColor=vec4(c,a);
    }`;
  function make(root,id,inspect){
    const cache=new Map(),moves=[],pair=[-1,1];
    function mat(a,b=a,kind=0,alpha=1){
      const key=[a,b,kind,alpha].join();
      if(!cache.has(key)){
        const m=new T.ShaderMaterial({uniforms:{base:{value:rgb(a)},edge:{value:rgb(b)},kind:{value:kind},alpha:{value:alpha}},
          vertexShader:vertex,fragmentShader:fragment,side:T.DoubleSide,transparent:alpha<1,depthWrite:alpha===1});
        m.forceSinglePass=true;cache.set(key,m);
      }
      return cache.get(key);
    }
    const gold=mat(0xb35a16,0xffde75,4),brass=mat(0x733812,0xebae53,4),silver=mat(0x64737f,0xe1ecee,4);
    const dark=mat(0x12171d),milk=mat(0xffecd3,0xf2cc9e),pearl=mat(0xe7ddd3,0xfff2ef,5);
    const pearlBlue=mat(0x234281,0x4dc3ff,5);
    const orb=(host,m,x,y,z,w,h=w,d=w,tilt=0)=>{
      const o=ball(host,m,[x,y,z],[w,h,d]);o.rotation.z=tilt;return o;
    };
    const box=(host,m,x,y,z,w,h,d,r=.032)=>mesh(host,rounded(w,h,d,min(r,w*.47,h*.47,d*.47),2),m,x,y,z);
    const torus=(host,m,x,y,z,r,t,flat=false)=>{
      const o=mesh(host,new T.TorusGeometry(r,t,8,inspect?64:32),m,x,y,z);
      if(flat)o.rotation.x=PI/2;
      return o;
    };
    function pivot(host,at,axis,amp,speed,phase=0,initial=0){
      const o=group(host,...at);
      o.rotation[axis]=initial;
      moves.push(t=>o.rotation[axis]=initial+amp*sin(t*speed+phase));
      return o;
    }
    function surface(host,m,n,k,fn){
      const xyz=[],uv=[],indices=[];
      for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){
        const u=i/n,v=j/k;
        xyz.push(...fn(u,v));uv.push(u,v);
        if(i&&j){
          const a=j*(n+1)+i,b=a-n-1;
          indices.push(b-1,b,a,a,a-1,b-1);
        }
      }
      const g=new T.BufferGeometry();
      g.setIndex(indices);g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
      return mesh(host,g,m);
    }
    function strand(host,m,points,radii,ratio=[1,1,1],steps){
      const path=new T.CatmullRomCurve3(points.map(p=>new V(...p)));
      const n=steps||min(44,(points.length-1)*(inspect?6:4));
      const wide=Array.isArray(radii)&&max(...radii)>.11;
      const g=new T.TubeGeometry(path,n,1,wide?(inspect?26:14):inspect?10:6,false),p=g.attributes.position,uv=g.attributes.uv;
      const tmp=new V(),axis=new V(...ratio);
      for(let i=0;i<p.count;i++){
        const u=uv.getX(i),a=path.getPointAt(u);
        let r=radii;
        if(Array.isArray(radii)){
          const q=u*(radii.length-1),j=min(radii.length-2,Math.floor(q));
          r=mix(radii[j],radii[j+1],q-j);
        }
        tmp.fromBufferAttribute(p,i).sub(a).multiply(axis).multiplyScalar(r).add(a);
        p.setXYZ(i,tmp.x,tmp.y,tmp.z);
      }
      g.computeVertexNormals();return mesh(host,g,m);
    }
    function eye(host,x,y,z,r,tone=gold){
      const s=z<0?-1:1;
      orb(host,tone,x,y,z,r,r*.958,r*.59);
      orb(host,dark,x,y,z+s*r*.335,r*.796,r*.829,r*.549);
      orb(host,milk,x-r*.232,y+r*.304,z+s*r*.829,r*.127);
    }
    // Repeated small features share one draw call.
    function scatter(host,m,list,cone=false){
      if(!list.length)return;
      const geo=cone?new T.ConeGeometry(1,1,6):new T.SphereGeometry(1,8,5);
      const obj=new T.InstancedMesh(geo,m,list.length),p=new T.Object3D(),up=new V(0,1,0);
      list.forEach(([x,y,z,r,h=r,d=r,dir],i)=>{
        p.position.set(x,y,z);p.scale.set(r,h,d);
        if(dir)p.quaternion.setFromUnitVectors(up,new V(...dir).normalize());
        p.updateMatrix();obj.setMatrixAt(i,p.matrix);
      });
      obj.computeBoundingSphere();host.add(obj);return obj;
    }
    function shellfish(){
      const lobster=id==='tom',river=id==='tomcang',mantis=id==='tomtit',small=id==='tep';
      const shell=lobster?mat(0x70251b,0xf87728,1):river?mat(0x1b5360,0xb3b775,1):
        mantis?mat(0x0d706f,0x5ad9a1,1):mat(0xf6bb92,0x9b6147,1);
      const limb=river?mat(0x154b95,0x48c7df,1):mantis?mat(0xa62f26,0xfd9647,1):
        lobster?mat(0x9e3021,0xf2762d,1):mat(0xe39a75,0xffe2be,1);
      const seam=mat(0x5e3225,0xe5ae69,1),belly=mat(0xb68668,0xf6dec1,1);
      const rig=group(root);
      rig.rotation.x=.18;
      // Carapace and pointed rostrum. Abdomen bends through six plates.
      strand(rig,shell,[[-.827,.176,0],[-.598,.203,0],[-.308,.236,0],[-.041,.234,0],[.066,.214,0]],
        [.006,.058,.179,.221,.212,.18],[1,1,.79],26);
      for(let i=0;i<5;i++){
        const x=-.754+.076*i;
        strand(rig,limb,[[x,.21+.033*i,0],[x-.039,.264+.038*i,0]],[.018,.001]);
      }
      const tail=pivot(rig,[-.017,.226,0],'z',.068,3.6);
      let end=[0,0,0];
      for(let i=0;i<6;i++){
        const angle=(small?.332:mantis?.131:.259)*i+.063;
        const seg=pivot(tail,end,'z',.032,3.6,-.24*i,-angle);
        const r=.192-i*.016,len=mantis?.177:.159;
        strand(seg,shell,[[-.064,0,0],[.04,0,0],[len,0,0],[len+.031,0,0]],[r*.91,r*1.056,r*.975,r*.78],[1,1,.828]);
        const rim=torus(seg,i%2&&mantis?limb:seam,len-.012,0,0,r*.985,.009);
        rim.rotation.y=PI/2;rim.scale.x=.835;
        for(const s of pair){
          const leg=pivot(seg,[.031,-r*.68,.063*s],'z',.24,7,-.8*i);
          strand(leg,belly,[[0,0,0],[-.013,-.069,.01*s],[.054,-.106,.04*s],[.101,-.138,.039*s]],[.012,.024,.015,.001]);
        }
        end=[end[0]+len*cos(angle),end[1]-len*sin(angle),0];
      }
      const fan=pivot(tail,end,'z',.186,3.6,1,-(small?1.84:mantis?.82:1.41));
      for(let j=-2;j<=2;j++){
        const lobe=group(fan);lobe.rotation.z=.368*j;
        strand(lobe,j%2?limb:shell,[[0,0,0],[.123,.008,0],[.267,0,0]],[.024,.066,.071,.004],[1,1,.36]);
        strand(lobe,belly,[[.019,0,.013],[.201,0,.022],[.252,0,.005]],[.008,.004,.001]);
      }
      for(const s of pair){
        const stalk=mantis?.147:.066;
        strand(rig,shell,[[-.512,.224,s*.073],[-.582,.244+stalk,s*.126]],[.035,.024]);
        eye(rig,-.591,.242+stalk,.131*s,mantis?.072:.044,mantis?pearlBlue:brass);
        const ant=pivot(rig,[-.563,.207,.044*s],'z',.063,3.7,s);
        strand(ant,limb,[[0,0,0],[-.223,.155,s*.047],[-.537,.261,s*.14],[-.784,.137+s*.087,s*.214],[-.946,-.069+.13*s,.231*s]],
          [.014,.009,.005,.002]);
        strand(ant,seam,[[0,0,0],[-.243,.101,.098*s],[-.538,.029,.163*s],[-.757,-.163+.088*s,.228*s]],[.01,.006,.002]);
        for(let i=0;i<5;i++){
          const leg=pivot(rig,[-.465+.086*i,.124,s*.084],'z',.113,5.4,i*.83+s);
          const dx=.071*(i-2);
          strand(leg,limb,[[0,0,0],[dx-.031,-.086,.071*s],[dx+.006,-.213,.086*s],[dx-.132,-.28-i*.009,.135*s]],
            [.028,.019,.024,.014,.003]);
        }
        if(!small){
          const arm=pivot(rig,[-.416,.106,.113*s],'z',.081,3.8,s,.135*s);
          const reach=river?.738:mantis?.295:.543;
          strand(arm,limb,[[0,0,0],[-.149,-.228,s*.148],[-reach*.72,-.177,s*.175],[-reach,-.104,s*.186]],
            [.046,.07,.051,.058,.042]);
          const claw=pivot(arm,[-reach,-.104,s*.186],'z',.108,3.8,s,.097);
          strand(claw,limb,[[.033,0,0],[-.104,.045,0],[-.217,.039,0],[-.333,.114,0]],[.039,river?.06:.092,.048,.008]);
          strand(claw,limb,[[-.121,.069,0],[-.21,.148,0],[-.312,.154,0]],[.041,.026,.003]);
        }
      }
    }
    function gastropod(){
      const nautilus=id==='anhvu';
      const shell=nautilus?mat(0xfff3cd,0x9d3416,3):mat(0x4a2b16,0xb98532,2);
      const skin=nautilus?mat(0x834431,0xecd8bc,7):mat(0x293023,0x908657,7);
      const home=group(root,.124,.042,0);
      home.rotation.x=-.122;
      const angle=u=>tau*(u*(nautilus?2.4:2.99)+.618-(nautilus?2.4:2.99));
      // Radius and section grow together, wrapping the last whorl around the core.
      surface(home,shell,inspect?216:112,inspect?42:20,(u,v)=>{
        const a=angle(u),f=Math.exp((u-1)*(nautilus?3.72:4.17));
        const r=f*(nautilus?.502:.486),q=tau*v,w=f*(nautilus?.431:.445)*(1+.009*cos(u*464));
        const radius=r+w*cos(q);
        return [radius*cos(a),radius*sin(a),w*sin(q)*(nautilus?.724:1.07)+(nautilus?0:.61*(1-f))];
      });
      const ring=torus(home,milk,.496*cos(angle(1)),.486*sin(angle(1)),0,.436,.02);
      ring.rotation.order='ZXY';ring.rotation.z=angle(1);ring.rotation.x=PI/2;ring.scale.y=nautilus?.705:1.065;
      orb(home,skin,-.346,-.328,0,.411,.339,.33,.36);
      if(nautilus){
        const hood=mat(0xffcea3,0x934e37,1);
        strand(root,hood,[[-.129,-.217,0],[-.436,-.228,0],[-.811,-.131,0]],[.239,.306,.187,.016],[1,.8,.91]);
        for(let i=0;i<23;i++){
          const a=i*2.399;
          const tip=pivot(root,[-.492,-.303+.137*sin(a),.151*cos(a)],'z',.089,2.8,i*.77);
          strand(tip,skin,[[0,0,0],[-.146,.029*sin(a),.037*cos(a)],[-.35,.16*sin(a),.147*cos(a)],[-.487+.116*sin(3*a),.246*sin(a)+.069,.205*cos(a)]],[.033,.021,.009,.001]);
        }
        for(const s of pair)eye(root,-.519,-.236,.208*s,.066);
      }else{
        strand(root,skin,[[-1.025,-.503,0],[-.63,-.464,0],[-.148,-.529,0],[.488,-.559,0],[.837,-.568,0]],
          [.03,.207,.258,.245,.186,.089,.004],[1,.496,1]);
        const head=pivot(root,[-.453,-.456,0],'z',.04,1.8);
        strand(head,skin,[[.102,0,0],[-.184,.042,0],[-.392,.184,0],[-.537,.153,0]],[.138,.179,.143,.042]);
        for(const s of pair){
          const feeler=pivot(head,[-.417,.233,.072*s],'z',.13,2.5,.92*s);
          strand(feeler,skin,[[0,0,0],[-.054,.133,.041*s],[-.18+.119*s,.354,.169*s],[-.263+.153*s,.414,.241*s]],[.032,.024,.011,.005]);
          strand(feeler,skin,[[-.052,-.071,.042*s],[-.183,-.03,.149*s],[-.34,-.067,.181*s]],[.021,.016,.002]);
          eye(head,-.472,.207,.114*s,.034,brass);
        }
      }
    }
    function crab(){
      const blue=id==='ghe',snow=id==='cuatuyet',king=id==='cuahd';
      const a=blue?0x1f556d:snow?0xc3481c:king?0x841b11:0x542412;
      const b=blue?0x73bcb6:snow?0xffba83:king?0xf66525:0xb7622b;
      const carapace=mat(a,b,1),limb=mat(blue?0x266ec6:a,blue?0x97e3fb:b,1);
      const tip=mat(0x2b130e,0x5d2a1d,1),pale=mat(0xbf7953,0xffebcc,1);
      const rig=group(root);rig.rotation.x=.14;
      const R=blue?.699:snow?.462:.569;
      orb(rig,pale,0,-.158,.007,R*.952,.184,.447);
      surface(rig,carapace,72,24,(u,v)=>{
        const q=u*tau,k=PI*(v-.5),r=cos(k)*(1+.037*cos(q*16)+.038*cos(q*6));
        return [R*cos(q)*r,.046+.274*sin(k)+.024*r*cos(q*4),.488*r*sin(q)];
      });
      const studs=[];
      for(let j=0;j<95;j++){
        const a=j*2.399,r=Math.sqrt(j/98);
        const x=R*r*cos(a),z=.481*r*sin(a),y=.047+.27*Math.sqrt(1-r*r)+.024*r*cos(4*a);
        const w=king?.026:blue?.015:.009;
        studs.push([x,y,z,w,king?.095:.012,w,[x,.7,z]]);
      }
      scatter(rig,king?limb:milk,studs,king);
      for(const s of pair){
        for(let i=0;i<4;i++){
          const leg=pivot(rig,[s*R*.667,-.122,.175-.137*i],'z',.043,3.2,i*.896+s);
          const x=(snow||king?.827:.59)-i*.062,z=.163-i*.179;
          const knee=[s*x,.156-i*.037,z],ankle=[s*(x+.244),-.147-i*.017,z-.042*i];
          strand(leg,limb,[[0,0,0],[s*x*.47,.027,z*.45],knee],[.064,.083,.047]);
          orb(leg,pale,...knee,.05);
          strand(leg,limb,[knee,[s*(x+.156),.011,z-.036*i],ankle],[.046,.057,.033]);
          strand(leg,limb,[ankle,[s*(x+.312),-.304,z-.105*i],[s*(x+.366),-.413,z-.139*i]],[.034,blue&&i===3?.095:.032,.001]);
        }
        const x=.242*s;
        strand(rig,carapace,[[x,.059,.378],[x*1.175,.155,.48]],[.061,.037]);
        eye(rig,x*1.175,.167,.487,.054,brass);
        for(let i=0;i<4;i++)strand(rig,limb,[[s*(R-.079),.054,.255-.132*i],[s*(R+.082+.031*i),.095,.205-.151*i]],[.057,.003]);
        const grip=pivot(rig,[.358*s,-.053,.258],'z',.069,2.65,s);
        strand(grip,limb,[[0,0,0],[.39*s,-.036,.154],[.503*s,.307,.201]],[.084,.093,.119,.072]);
        const hand=pivot(grip,[.503*s,.307,.201],'z',.1,2.84,s);
        strand(hand,limb,[[0,0,0],[-.04*s,.133,.082],[-.187*s,.207,.164],[-.346*s,.227,.189]],[.089,.159,.136,.042]);
        strand(hand,tip,[[-.303*s,.213,.187],[-.377*s,.265,.195],[-.416*s,.308,.2]],[.055,.041,.002]);
        const claw=pivot(hand,[-.126*s,.282,.138],'z',.189,3.95,s);
        strand(claw,limb,[[0,0,0],[-.082*s,.108,.016],[-.186*s,.115,.035]],[.066,.072,.032]);
        strand(claw,tip,[[-.157*s,.116,.034],[-.236*s,.093,.056],[-.262*s,.054,.063]],[.041,.032,.002]);
        for(let i=0;i<3;i++)strand(rig,pale,[[s*.082,-.033+i*.032,.462],[s*.155,-.052+i*.023,.516],[s*.026,-.084+i*.012,.539]],[.023,.011,.003]);
      }
    }
    function jelly(){
      const glow=id==='suaanh',blue=glow?0x21dcde:0xb497ec;
      const bell=group(root,0,.148,0),skin=mat(glow?0x149db5:0x8965d5,glow?0xd2ffff:0xffccec,6,.34);
      const organ=mat(blue,glow?0xe2ffff:0xfcc4d7,5,.72);
      const strandMat=mat(glow?0x5de9ff:0xe08bde,0xfdfbff,6,.622);
      surface(bell,skin,88,28,(u,v)=>{
        const a=u*tau,r=.635*sin(v*1.68)*(1+.026*cos(18*a)*v**6);
        return [r*cos(a),.57*cos(v*1.68)+.051*sin(18*a)*v**6,r*sin(a)];
      });
      for(let i=0;i<16;i++){
        const a=i*PI/8;
        const path=Array.from({length:13},(_,j)=>{
          const u=j/12,r=.606*sin(1.563*u);
          return [r*cos(a),.555*cos(1.563*u),r*sin(a)];
        });
        strand(bell,organ,path,[.003,.008,.002],undefined,17);
      }
      for(let i=0;i<4;i++){
        const a=i*PI/2;
        const petal=torus(bell,organ,.103*cos(a),.368,.103*sin(a),.133,.037,true);
        petal.scale.x=.68;
      }
      for(let i=0;i<26;i++){
        const a=i*2.399,r=i<8?.16:.518;
        const arm=pivot(bell,[r*cos(a),.043,r*sin(a)],'z',.096,2.75,i*.7);
        const h=.793+.293*sin(2.1*i)+(i<8?.398:0);
        const path=Array.from({length:17},(_,j)=>{
          const u=j/16;
          return [.084*sin(i+8*u)*u,-u*h,.119*cos(i+9*u)*u];
        });
        strand(arm,strandMat,path,i<8?[.057,.068,.027,.003]:[.012,.007,.002],undefined,22);
        if(i<8)surface(arm,organ,24,3,(u,v)=>[.084*sin(i+8*u)*u+v*.081*sin(24*u+i),-u*h,.127*cos(i+9*u)*u+v*.041]);
      }
      moves.push(t=>{const k=sin(t*2.7);bell.scale.set(1+.053*k,1-.052*k,1+.053*k);bell.position.y=.171+.076*sin(t*2.7+.45);});
    }
    function cephalopod(){
      const big=id==='muckhong',squid=id.startsWith('muc'),dumbo=id==='dumbo';
      const skin=squid?mat(big?0x7f1823:0xa86356,big?0xf27a57:0xffe5c6,7):
        mat(dumbo?0xb54a39:0x732438,dumbo?0xffb576:0xe58655,7);
      const cup=mat(0xc47a6c,0xffdac3,1),rig=group(root,0,.148,0);
      rig.rotation.z=squid?-.374:.079;
      const h=squid?1.28:.755;
      strand(rig,skin,[[0,.106,0],[.014,h*.463,-.03],[.08,h*.784,-.055],[.052,h,0]],
        squid?[.169,.264,.245,.203,.128,.001]:[.195,.364,.454,.412,.303,.001],[1,1,.922],36);
      orb(rig,skin,0,.113,0,squid?.244:.373,.236,squid?.202:.347);
      for(const s of pair){
        const x=(squid?.142:.217)*s;
        orb(rig,skin,x,.159,squid?.115:.205,.124,.124,.116);
        eye(rig,x,.157,squid?.202:.284,squid?.092:.078,pearl);
        if(squid||dumbo){
          const fin=pivot(rig,[s*.029,h*.707,-.014],'z',.34,3.4,s,dumbo?s*.37:0);
          surface(fin,skin,22,8,(u,v)=>{
            const r=sin(u*PI)**.76*v;
            return [s*(.028+.326*r),-.267+u*.561+.096*v,-.117*r+.045*cos(u*PI)*v];
          });
        }
      }
      for(let i=0;i<(squid?10:8);i++){
        const a=tau*(i+.15)/8,whip=i>=8;
        const arm=pivot(rig,[.133*cos(a),.046,.133*sin(a)],'z',.091,3.38,i*.907);
        const length=(whip?1.307:squid?.784:dumbo?.497:.824)*(1+.123*sin(i*4));
        const spread=whip?(i===8?-.59:.59):cos(a)*(squid?.301:.658);
        const points=Array.from({length:15},(_,j)=>{
          const u=j/14;
          return [spread*(u+.19*sin(3*u))+.118*sin(i+u*6)*u,-length*(u-.073*sin(6*u)*u)+.177*u**7,
            .328*sin(a)*u+.154*sin(i*.37+u*5.8)*u];
        });
        const rad=dumbo?.113:squid?.059:.09;
        strand(arm,skin,points,whip?[.026,.021,.019,.031,.056,.006]:[rad,rad*.94,rad*.7,rad*.46,.018,.001],undefined,31);
        if(!whip&&inspect){
          const beads=[];
          for(let j=2;j<13;j++){
            const [x,y,z]=points[j],r=rad*(1-j/15);
            for(const s of pair)beads.push([x+.38*s*r,y,z+r*.926,r*.356,r*.322,r*.24]);
          }
          scatter(arm,cup,beads);
        }
      }
    }
    function reef(){
      if(id==='caugai'){
        const core=mat(0x161322,0x765080,1),spines=[];
        orb(root,core,0,0,0,.464,.438,.446);
        for(let i=0;i<510;i++){
          const z=1-2*(i+.5)/510,r=Math.sqrt(1-z*z),a=2.399963*i;
          const dir=[r*cos(a),r*sin(a),z],h=.181+.307*(.5+.5*cos(i*5.33));
          spines.push([...dir.map(v=>v*(.414+h*.5)),.026,h,.026,dir]);
        }
        scatter(root,mat(0x140f22,0x704f7f,1),spines,true);
        moves.push(t=>root.rotation.y=.094*t);
      }else{
        const orange=mat(0xcd3717,0xff9240,1),seeds=[];
        const radius=a=>.39+.538*pow(.5+.5*cos(5*a),4.);
        surface(root,orange,190,22,(u,v)=>{
          const a=u*tau,r=radius(a)*sin(PI*v);
          return [r*sin(a),r*cos(a),(.139+.024*cos(5*a))*cos(PI*v)+.054*r*sin(6*a)];
        });
        for(let i=0;i<5;i++)for(let j=1;j<=16;j++)for(const s of [-1,0,1]){
          const a=i*PI*.4+s*.073,r=.053*j;
          const z=(.139+.024*cos(5*a))*Math.sqrt(max(0,1-(r/radius(a))**2))+.054*r*sin(6*a);
          seeds.push([r*sin(a),r*cos(a),z,s?.009:.018]);
        }
        scatter(root,mat(0xe99143,0xfbe8ad,1),seeds);
      }
    }
    function vertebrate(){
      const turtle=id==='rua'||id==='kimquy',royal=id==='kimquy',duck=id==='vit',frog=id==='ech';
      const skin=duck?mat(0xda9b32,0xffed95,9):royal?mat(0xba7223,0xffde85,1):
        frog?mat(0x355c1f,0x9ab950,1):turtle?mat(0x486532,0x98ae51,1):mat(0xdb7d89,0xffcfbd,7);
      const rig=group(root);rig.rotation.x=.174;
      const bone=mat(0xc39058,0xede0b2,1),russet=mat(0xcd5325,0xffba3d,9);
      if(turtle){
        const carapace=mat(royal?0xcd7414:0x364b28,royal?0xffdd77:0xb99f52,10);
        orb(rig,bone,.074,-.133,0,.726,.146,.533);
        surface(rig,carapace,98,33,(u,v)=>{
          const a=u*tau,r=cos(1.57*v)*(1+.014*cos(24*a));
          return [.074+.736*r*cos(a),-.142+.581*sin(1.57*v),.531*r*sin(a)];
        });
        strand(rig,skin,[[.61,-.161,0],[.803,-.184,0],[.95,-.205,-.061]],[.087,.039,.003]);
        const head=pivot(rig,[-.488,-.087,0],'z',.097,2.31);
        strand(head,skin,[[.113,0,0],[-.157,.021,0],[-.34,.135,0],[-.565,.118,0]],[.127,.153,.19,.201,.069]);
        orb(head,bone,-.428,.059,0,.161,.062,.159);
        for(const s of pair){
          eye(head,-.421,.19,.143*s,.045);
          for(let j=0;j<2;j++){
            const leg=pivot(rig,[-.403+j*.94,-.14,s*.254],'z',.236,3.44,j*PI+s);
            const d=j?1:-1;
            strand(leg,skin,[[0,0,0],[d*.101,-.081,s*.164],[d*.211,-.263,s*.287]],[.101,.112,.067,.021],[1,.674,1]);
            for(let k=-1;k<=1;k++)strand(leg,bone,[[d*.179,-.216,s*.257+k*.027],[d*(.277-k*k*.017),-.293,s*.31+k*.046]],[.018,.001]);
          }
        }
        if(royal)for(let i=-1;i<2;i++)gem(rig,.037+i*.167,.425-i*i*.016,0,.082,i?gold:pearlBlue);
        return;
      }
      if(duck){
        const fluff=mat(0xd99024,0xffefac,9);
        strand(rig,skin,[[-.505,.025,0],[-.243,-.014,0],[.092,-.042,0],[.503,.013,0],[.781,.23,0]],[.125,.375,.421,.367,.174,.002],[1,1,.87]);
        const head=pivot(rig,[-.333,.235,0],'z',.115,3.2);
        orb(head,fluff,-.09,.161,0,.354,.324,.307);
        strand(head,russet,[[-.271,.117,0],[-.436,.071,0],[-.639,.054,0]],[.134,.126,.134,.026],[1,.49,.94]);
        for(const s of pair){
          eye(head,-.279,.194,.236*s,.051,brass);
          const wing=pivot(rig,[0,0,.24*s],'x',.141,3.21,s);
          for(let i=0;i<6;i++)orb(wing,i%2?skin:fluff,.232-i*.034,.163-i*.041,.049*s,.373-i*.023,.081,.066,.375-.036*i);
          const foot=pivot(rig,[.073,-.271,s*.172],'z',.349,4,s*1.51);
          strand(foot,russet,[[0,0,0],[.081,-.133,0],[-.051,-.206,0],[-.203,-.231,0]],[.043,.038,.067,.123,.011],[1,.426,1]);
        }
        return;
      }
      if(frog){
        orb(rig,skin,.09,-.063,0,.563,.371,.368);
        orb(rig,bone,-.061,-.161,0,.46,.253,.339);
        orb(rig,skin,-.376,.134,0,.481,.251,.402);
        orb(rig,bone,-.437,.016,0,.402,.112,.356);
        for(const s of pair){
          orb(rig,skin,-.503,.288,.219*s,.153);
          eye(rig,-.545,.31,.331*s,.089);
          strand(rig,dark,[[-.839,.077,.041*s],[-.634,.067,.304*s],[-.46,.075,.379*s],[-.277,.103,.378*s]],[.007,.012,.007]);
          orb(rig,skin,.341,-.138,.306*s,.382,.195,.178,.421);
          for(let i=0;i<2;i++){
            const leg=pivot(rig,[i?.55:-.244,i?-.047:-.084,.294*s],'z',.038,3,s);
            strand(leg,skin,[[0,0,0],[i?.08:.163,-.146,.113*s],[i?-.305:-.076,-.364,.172*s]],[.084,i?.084:.056,.034]);
            for(let j=-1;j<=1;j++){
              const x=i?-.299:-.073;
              const p=[x-.212+j*j*.051,-.394,(.23+j*.148)*s];
              strand(leg,skin,[[x,-.357,.172*s],p],[.022,.014]);orb(leg,skin,...p,.028,.014,.028);
            }
          }
        }
        return;
      }
      // Axolotl, with three feathered external gills per side.
      strand(rig,skin,[[-.811,.066,0],[-.533,.071,0],[-.204,.001,0],[.267,0,0],[.767,.063,0],[1.161,.233,-.091]],
        [.056,.248,.174,.184,.135,.087,.003],[1,.771,1.24]);
      const rose=mat(0xb6184e,0xff7d87,1);
      for(const s of pair){
        eye(rig,-.657,.122,.231*s,.041,brass);
        for(let j=0;j<3;j++){
          const gill=pivot(rig,[-.516+j*.053,.128,.144*s],'z',.063,3.51,j,-.486*j);
          strand(gill,rose,[[0,0,0],[.02,.212,.077*s],[.09,.329,.16*s]],[.028,.019,.001]);
          for(let k=1;k<=7;k++)for(const d of pair)strand(gill,rose,[[.004*k,.034*k,k*.015*s],[.103*d,.044*k+.056,k*.021*s]],[.009,.002]);
        }
        for(let i=0;i<2;i++){
          const leg=pivot(rig,[-.235+i*.581,-.036,.117*s],'z',.179,3.87,i*PI+s);
          strand(leg,skin,[[0,0,0],[.09,-.102,.108*s],[.019,-.213,.181*s]],[.056,.041,.018]);
          for(let j=-1;j<=1;j++)strand(leg,skin,[[.019,-.213,.181*s],[-.038+j*.046,-.272,.269*s]],[.016,.002]);
        }
      }
    }
    function gem(host,x,y,z,r,tone){
      return mesh(host,new T.OctahedronGeometry(r,0),tone,x,y,z);
    }
    function relic(){
      const rig=group(root);
      if(id==='ngoctrai'){
        const shell=mat(0x9c7eb1,0xffd5c2,5);
        for(const s of pair){
          const leaf=pivot(rig,[0,-.1,-.39],'x',.081*s,1.9,s,s>0?-.981:.382);
          surface(leaf,shell,110,27,(u,v)=>{
            const q=(u-.5)*2.348,k=cos(26*PI*u);
            const r=v*(1+.049*k);
            return [r*sin(q),s*(.126*sin(PI*v)-.036*k*v),r*cos(q)];
          });
          for(let i=0;i<13;i++){
            const q=(i/12-.5)*2.349;
            strand(leaf,pearl,[[0,0,.061],[.467*sin(q),s*.104,.467*cos(q)],[1.014*sin(q),0,1.014*cos(q)]],[.008,.016,.004]);
          }
        }
        orb(rig,pearl,.028,.004,.281,.313);
        return;
      }
      if(id==='vuong'){
        const band=mesh(rig,new T.CylinderGeometry(.594,.563,.253,64,1,true),gold,0,-.163,0);
        for(const y of [-.289,-.242,-.046])torus(rig,y===-.242?brass:gold,0,y,0,.571,.038,true);
        surface(rig,gold,144,14,(u,v)=>{
          const a=u*tau,r=.589+.09*v*v;
          return [r*sin(a),-.052+(.153+.421*(.5+.5*cos(a*10))**1.8)*v,r*cos(a)];
        });
        for(let i=0;i<10;i++){
          const a=i*tau/10;
          orb(rig,pearl,.677*sin(a),.534,.677*cos(a),.052);
          const seat=group(rig);seat.rotation.y=a;
          const bezel=torus(seat,brass,0,.084,.612,.126,.027);bezel.scale.x=.687;
          const stone=gem(seat,0,.084,.638,.137,i%2?mat(0x731439,0xf0323d,5):pearlBlue);
          stone.scale.set(.641,1,.456);
          for(let j=0;j<4;j++){
            const q=(i+j*.25)*tau/10;
            orb(rig,j?gold:pearl,.592*sin(q),-.16,.592*cos(q),j?.027:.059);
          }
        }
        moves.push(t=>band.rotation.y=t*.11);return;
      }
      if(id==='ruong'){
        const wood=mat(0x41231d,0xb46934,8),oak=mat(0x65331a,0xcb7738,8);
        box(rig,dark,0,-.367,0,1.474,.65,.898);
        for(let i=0;i<4;i++)box(rig,i%2?wood:oak,0,-.617+.164*i,0,1.49,.157,.919);
        for(const y of [-.681,-.036])box(rig,brass,0,y,0,1.56,.072,.961);
        const lid=pivot(rig,[0,.007,-.441],'x',.295,1.64,0,-.49);
        for(let j=0;j<12;j++){
          const a=PI*(j+.5)/12;
          const slat=box(lid,j%2?wood:oak,0,.446*sin(a),.446+.446*cos(a),1.486,.123,.049,.011);
          slat.rotation.x=-a;
        }
        for(const s of pair){
          orb(lid,wood,.702*s,.002,.446,.042,.423,.449);
          const x=.566*s;
          box(rig,brass,x,-.364,.011,.138,.667,.978);
          const arc=Array.from({length:25},(_,i)=>[x,.466*sin(i*PI/24),.446+.466*cos(i*PI/24)]);
          strand(lid,brass,arc,.056,[1,.68,.68],32);
          for(let i=0;i<5;i++)orb(rig,gold,x,-.581+i*.118,.505,.029);
          for(let i=0;i<5;i++)orb(lid,gold,...arc[2+5*i],.05);
        }
        box(lid,brass,0,.005,.451,1.535,.065,.953);
        for(let i=0;i<32;i++){
          const x=.566*sin(i*4.18),z=.361*cos(i*2.2);
          mesh(rig,new T.CylinderGeometry(.114,.114,.027,16),gold,x,.025+i*.0022,z).rotation.z=.264*sin(i);
        }
        for(let i=-1;i<=1;i++)gem(rig,i*.284,.106,.141,.104,i?pearlBlue:mat(0xbd1735,0xff4774,4));
        box(rig,brass,0,-.17,.514,.286,.334,.068);
        box(rig,gold,0,-.17,.553,.239,.278,.036);
        orb(rig,dark,0,-.118,.57,.049,.049,.018);
        box(rig,dark,0,-.191,.571,.048,.102,.023);
        rig.rotation.y=-.329;rig.rotation.x=.191;
        return;
      }
      if(id==='giay'){
        const leather=mat(0x57271e,0xbf6542,9),rubber=mat(0x1c1a20,0x4b4040,9);
        box(rig,leather,.269,-.309,0,.617,.19,.652,.055);
        strand(rig,leather,[[-.844,-.273,0],[-.605,-.224,0],[-.229,-.222,0],[.087,-.097,0],[.42,-.152,0],[.582,-.237,0]],
          [.066,.316,.362,.348,.447,.388,.309,.084],[1,.752,.899],38);
        box(rig,leather,.252,.209,0,.686,.731,.631,.151);
        box(rig,rubber,.255,.545,0,.716,.14,.666,.065);
        orb(rig,dark,.255,.622,0,.307,.021,.282);
        box(rig,rubber,-.113,-.467,0,1.475,.18,.676,.084);
        box(rig,boneWhite(),-.113,-.39,0,1.481,.066,.692);
        for(let i=0;i<9;i++)box(rig,rubber,-.738+i*.153,-.558,0,.106,.091,.625,.027);
        for(const s of pair){
          for(let j=0;j<5;j++){
            const p=k=>[.083-.346*(1-k/5)**2,-.151+.141*k,s*.316];
            torus(rig,brass,...p(j),.05,.014);
            const [x,y,z]=p(j);
            strand(rig,milk,[[x,y,z],[x-.117,y+.006,z*.76],[x-.228,y+.067,.015],[x-.076,y+.113,-z*.83],[x+.014,y+.141,-z]],[.015,.023,.019]);
          }
          for(let i=0;i<17;i++)box(rig,milk,-.681+.069*i,-.348,.34*s,.039,.011,.01);
        }
        rig.rotation.z=-.142;rig.rotation.y=.36;return;
      }
      const bottle=id==='chai';
      const profile=bottle?[[.004,-.833],[.307,-.83],[.389,-.773],[.391,.234],[.355,.327],[.194,.495],[.152,.569],[.151,.813],[.188,.84],[.19,.912],[.133,.932]]:
        [[.001,-.694],[.259,-.689],[.294,-.738],[.364,-.735],[.416,-.603],[.416,.586],[.348,.693],[.36,.726],[.005,.721]];
      const body=mesh(rig,new T.LatheGeometry(profile.map(v=>new T.Vector2(...v)),64),bottle?
        mat(0x0c8779,0x91f3e5,6,.214):mat(0xa43521,0xf17b31,4));
      rig.rotation.z=bottle?-.521:.398;
      if(bottle){
        const paper=mat(0xc48c52,0xffe1a7,9),cork=mat(0x844516,0xebac6f,1);
        mesh(rig,new T.CylinderGeometry(.141,.12,.281,32),cork,0,.899,0);
        torus(rig,brass,0,.738,0,.152,.021,true);
        torus(rig,mat(0x369481,0xcffffd,6,.46),0,-.757,0,.358,.034,true);
        const scroll=group(rig,0,-.151,0);scroll.rotation.z=.177;
        mesh(scroll,new T.CylinderGeometry(.162,.182,1.025,36),paper);
        for(let i=0;i<4;i++)torus(scroll,leatherCord(),0,.019*i,0,.18,.014,true);
        orb(scroll,mat(0x641525,0xda3e23,4),0,.021,.173,.087,.094,.032);
        for(let i=0;i<9;i++)strand(scroll,brass,[[-.089,-.109-i*.033,.143],[.011,-.109-i*.033,.175],[.092-i%3*.023,-.109-i*.033,.148]],.004);
      }else{
        const p=body.geometry.attributes.position;
        for(let i=0;i<p.count;i++){
          const k=1-.36*Math.exp(-(((p.getY(i)+.17)/.401)**2+((p.getX(i)+.26)/.17)**2));
          p.setXYZ(i,p.getX(i)*k,p.getY(i),p.getZ(i)*k);
        }
        body.geometry.computeVertexNormals();
        for(const y of [-.721,.721])torus(rig,silver,0,y,0,.349,.024,true);
        mesh(rig,new T.CylinderGeometry(.352,.352,.02,48),silver,0,.729,0);
        orb(rig,dark,.067,.743,.109,.135,.009,.105);torus(rig,silver,0,.766,-.019,.099,.024,true).scale.x=.67;
        for(const y of [-.504,.483])torus(rig,milk,0,y,0,.416,.019,true);
        const badge=group(rig,.085,.065,.393);badge.rotation.y=.22;
        orb(badge,milk,0,0,0,.249,.294,.028);
        orb(badge,mat(0x15778d),0,0,.025,.203,.251,.021);
        strand(badge,milk,[[-.133,-.083,.052],[.01,.052,.052],[.128,.145,.052]],.031);
        strand(badge,milk,[[-.096,.138,.052],[-.072,.02,.052],[-.057,-.125,.052]],.028);
        strand(badge,milk,[[0,.003,.052],[.105,-.117,.052]],.028);
        rig.rotation.x=.243;
      }
    }
    function boneWhite(){return mat(0xb1a58b,0xeecc99,9);}
    function leatherCord(){return mat(0x943522,0xb82d16,9);}
    if(['tep','tom','tomtit','tomcang'].includes(id))shellfish();
    else if(['oc','anhvu'].includes(id))gastropod();
    else if(['cua','cuahd','cuatuyet','ghe'].includes(id))crab();
    else if(['sua','suaanh'].includes(id))jelly();
    else if(['muc','muckhong','batuoc','dumbo'].includes(id))cephalopod();
    else if(['saobien','caugai'].includes(id))reef();
    else if(['ech','vit','kygiong','rua','kimquy'].includes(id))vertebrate();
    else if(['ngoctrai','vuong','ruong','lon','chai','giay'].includes(id))relic();
    else throw Error('Unknown catch '+id);
    return t=>{for(const move of moves)move(t);};
  }
  return {make};
})();
