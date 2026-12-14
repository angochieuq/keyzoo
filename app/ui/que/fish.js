// Parametric swimmers. Model space is in standard lengths, snout x=0,
// caudal joint x=1. All parts share one travelling wave through the spine.
const KZFish=(()=>{
  const T=THREE,{sin,cos,PI,abs,pow,max,min}=Math;
  const clamp=t=>max(0,min(1,t)),mix=(a,b,t)=>a+(b-a)*t;
  const vertex=`
    uniform float phase, stride, wave, flex, vertical;
    varying vec3 N,P;
    varying vec2 st;
    void main(){
      st=uv;
      P=position;
      vec3 p=P,n=normal;
      float u=max(0.,p.x-.12),a=phase-wave*u;
      float bend=stride*u*u;
      float slope=stride*2.*u*sin(a)-wave*bend*cos(a);
      float gain=inversesqrt(1.+slope*slope);
      // Rotate each cross section along the spine, preserving thickness.
      // Shortening is integrated along the wave to keep the tip from folding.
      float off=mix(P.z,P.y,vertical);
      float shift=bend*sin(a)+off*(gain-1.);
      p.zy+=vec2(1.-vertical,vertical)*shift;
      p.x-=off*slope*gain+.053*stride*stride*wave*wave*u*u*u*u*u;
      p.y+=.006*u*sin(a*.84);
      if(flex>0.){
        float fin=st.y*st.y;
        p.z+=flex*fin*sin(phase*1.12+st.x*1.7+st.y);
        p.y+=.13*flex*fin*cos(phase+st.x*3.);
      }
      if(vertical>.5)n.xy=vec2(n.x-slope*n.y,n.y+slope*n.x)*gain;
      else n.xz=vec2(n.x-slope*n.z,n.z+slope*n.x)*gain;
      N=normalize(normalMatrix*n);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`;
  const common=`
    varying vec3 N,P;
    varying vec2 st;
    uniform vec3 back,trim;
    uniform float seed;
    float sat(float v){return clamp(v,0.,1.);}
    float hash(vec2 p){
      vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973)+seed);
      q+=dot(q,q.yzx+33.33);
      return fract((q.x+q.y)*q.z);
    }
    float noise(vec2 p){
      vec2 i=floor(p),f=fract(p);
      f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);
    }
    float mark(float d,float w){return 1.-smoothstep(w*.32,w,abs(d));}
    float spot(vec2 v,float r,float e){return 1.-smoothstep(r-e,r+e,length(v));}
    vec3 sun=normalize(vec3(-.45,.86,.56));
  `;
  const skin=common+`
    uniform float H,pattern,scales,operculum,muzzle,teeth;
    uniform vec3 eye;
    uniform vec4 markings;
    uniform vec3 biology;
    // The rows are offset by half a scale. Each rim catches the light at a
    // slightly different angle, with a soft shadow under its free edge.
    vec3 plate(vec3 c,vec2 p,float area,vec3 n){
      vec2 cell=vec2(p.x*scales,p.y*scales*1.24);
      float row=floor(cell.y);
      cell.x+=.5*mod(row,2.)+.06*sin(cell.y*.85);
      float rnd=hash(floor(cell));
      vec2 k=fract(cell)-.5;
      float arc=k.x+.52*k.y*k.y-.28;
      float rim=mark(arc,.089);
      float shine=mark(arc+.125,.14);
      float soft=1.-smoothstep(.25,.86,fwidth(cell.x)+fwidth(cell.y));
      float tilt=dot(normalize(n+vec3(.48*k.x+.15*rnd,.48*k.y,0)),normalize(vec3(-.28,.43,1.)));
      float spark=pow(max(tilt,0.),35.)*(.23+.77*rnd);
      vec3 silver=vec3(.87,.97,1.);
      vec3 shade=c*(.92+.105*rnd-.24*rim+.067*shine+.085*k.x);
      shade+=silver*(spark*(.085+.21*shine)+shine*.057);
      return mix(c,shade,soft*area);
    }
    void main(){
      vec3 n=normalize(N);
      float x=P.x,y=P.y/H;
      vec2 p=vec2(x,P.y);
      vec2 v=vec2(x,st.y*H);
      float side=smoothstep(.43,.96,abs(cos(st.y)));
      float gill=operculum-.096*pow(abs(y-.025),1.91)+.027*y-.015*mark(y+.58,.23);
      float mantle=smoothstep(gill-.02,gill+.042,x);
      float mottled=noise(p*21.)*.58+noise(p*58.)*.3+noise(p*122.)*.12;
      float grain=noise(p*280.);
      float top=smoothstep(-.82,.67,y+.14*(mottled-.5));
      vec3 pearl=vec3(.91,.905,.814);
      vec3 c=mix(pearl,back,top*.92+.08);
      c=mix(c,back*(.46+.14*mottled),smoothstep(.05,1.,y));
      c+=vec3(.07,.085,.088)*mark(y-.04,.32);
      vec2 w=vec2(9.*x,3.8*y);
      float band=sin(x*42.+y*y*1.35+noise(w)*2.);
      vec2 water=vec2(x*30.,P.y*32.);
      float dapple=noise(water+.44*noise(water*1.89))*.75+.25*noise(water*.52);
      if(markings.x>0.)c*=1.-markings.x*smoothstep(.06,.99,band)*smoothstep(-.55,.45,y);
      if(markings.y>0.){
        float splat=smoothstep(.61,.759,dapple+.034*grain)*smoothstep(-.55,.15,y)*smoothstep(.16,.35,x);
        c=mix(c,markings.y>1.5?trim:back*.26,splat*.806);
      }
      if(markings.z>0.){
        float lat=y-.065-.12*sin(5.*x+1.)+.055*(grain-.5);
        c=mix(c,trim,mark(lat,.135)*mantle*.82);
        c*=1.-.27*mark(lat+.13,.062)*mantle;
      }
      if(markings.w>0.)c=mix(c,trim,smoothstep(.06,.68,-y)*markings.w);
      if(pattern==1.){
        // Irregular islands of coloured pigment over a pearly koi.
        vec2 q=vec2(x*7.6,P.y*6.75);
        float patches=noise(q+.43*noise(q*3.))+.112*noise(q*4.)+.04*mottled;
        float red=smoothstep(.581,.649,patches+.114*y);
        c=mix(vec3(.984,.957,.87),vec3(.965,.261,.082),red);
        c*=.905+.119*mottled;
        c+=.05*vec3(.22,.52,.74)*smoothstep(.52,1.,-y);
      }else if(pattern==2.){
        float u=x+.046*y*y+.013*sin(4.*y+14.*x);
        float a=min(min(abs(u-.242)-.044,abs(u-.537)-.068),abs(u-.86)-.034);
        c=mix(vec3(.96,.36,.051),vec3(.119,.094,.075),1.-smoothstep(.009,.027,a));
        c=mix(c,pearl,1.-smoothstep(-.006,.002,a));
      }else if(pattern==3.){
        c=mix(back,trim,.95*smoothstep(.43,.61,noise(w*1.65)+.13*sin(y*8.)));
        c=mix(c,vec3(.07,.15,.24),mark(noise(w*1.65)-.47,.069)*.74);
      }else if(pattern==4.){
        float u=y-.33*sin(5.*x)-.1;
        c=mix(back,vec3(.078,.103,.17),smoothstep(-.16,.066,u)*.95);
        c=mix(c,back,spot(vec2(x-.47,P.y-.05)*vec2(.65,1.),.09,.01));
      }else if(pattern==5.){
        c=mix(c,trim,mark(y-.38*sin(6.*x+3.*y),.29)*.91);
        c+=vec3(.14,.23,.12)*smoothstep(.57,.94,dapple);
      }else if(pattern==6.){
        c=mix(c,vec3(.83,.336,.44),mark(y-.1*cos(x*9.),.34)*.55);
        c*=1.-.67*smoothstep(.64,.74,noise(water*1.54))*smoothstep(-.45,.05,y);
      }else if(pattern==7.){
        c=mix(c,trim,mark(y-.4*sin(10.*x),.23)*.73);
        c+=mark(y-.4*sin(10.*x)-.19,.07)*.26;
      }else if(pattern==8.){
        c=mix(c,vec3(.94,.91,.76),smoothstep(.74,.81,noise(water))*smoothstep(-.23,.25,y));
      }
      float illum=dot(n,sun);
      float glitter=pow(max(0.,dot(n,normalize(sun+vec3(0,0,1)))),28.);
      float bounce=pow(max(0.,dot(n,normalize(vec3(.62,-.45,1.)))),10.);
      c*=.804+.276*illum+.155*(mottled-.45)+.067*(grain-.5);
      float pearlBand=mark(n.y-.23,.57)*smoothstep(.03,.47,x);
      c+=pearlBand*(vec3(.034,.065,.095)+.031*sin(vec3(0.,2.,4.)+14.*n.y+4.*x));
      c*=1.-.168*smoothstep(.64,1.,n.y);
      c+=vec3(.09,.093,.097)*pow(max(0.,n.y),9.);
      c+=vec3(.25,.39,.48)*bounce*.27;
      c+=vec3(.89,.93,.84)*glitter*(.16+.065*mottled);
      if(scales>0.)c=plate(c,vec2(x+.048*P.y*P.y/(H*H),v.y),mantle*(1.-smoothstep(.79,1.,x))*biology.x,n);
      float line=y+.082+.152*sin(5.*x);
      c*=1.-.104*mark(line,.019)*mantle*biology.x;
      c+=.041*mark(line-.029,.027)*mantle*biology.x;
      float cover=mark(x-gill,.076)*side*biology.y;
      c=mix(c,vec3(.67,.59,.46),.108*cover);
      c+=cover*vec3(.118,.088,.063)*mark(x-gill+.017,.012);
      c*=1.-cover*(mark(x-gill,.0058)*.489+.185*mark(x-gill-.006,.018));
      c*=1.-.141*cover*mark(x-gill+.052,.0045);
      float cheek=mark(x-.15,.081)*mark(y+.245,.287)*biology.y;
      c+=vec3(.069,.008,.013)*cheek;
      c+=vec3(.058,.068,.06)*cheek*mark(x-gill+.08,.016);
      if(biology.z>0.){
        for(int i=0;i<5;i++)c*=1.-.45*mark(x-.196-.017*float(i)+.035*y*y,.005)*mark(y-.04,.38);
      }
      // The mouth seam and nostril follow the snout in model space.
      float lip=muzzle-.14*x-.012*sin(x*24.)+.003*mark(x-.018,.02);
      float mouth=1.-smoothstep(.049,.102+teeth*.072,x);
      c=mix(c,back*vec3(.83,.65,.63),.39*mouth*mark(P.y-lip,.014));
      c*=1.-.75*mouth*mark(P.y-lip,.004+teeth*.007);
      c+=.169*mouth*mark(P.y-lip+.007,.004);
      if(teeth>.5)c+=vec3(.8,.68,.55)*mark(P.y-lip+.001,.008)*smoothstep(.32,.88,cos(x*418.))*mouth;
      c*=1.-.61*spot(p-vec2(eye.x*.42,eye.y*.59),.0045,.002);
      // Tiny corneal glint, dark limbus, flecked iris and lens.
      vec2 e=(p-eye.xy)/eye.z;
      float r=length(e);
      if(r<1.85){
        float rim=mark(r-1.06,.16);
        c*=1.-.37*mark(r-1.19,.58);
        c+=vec3(.23,.21,.16)*rim;
        float rays=noise(vec2(atan(e.y,e.x)*24.,r*4.));
        vec3 iris=mix(vec3(.9,.72,.36),vec3(.84,.91,.924),biology.z+.26);
        iris*=.69+.31*rays-.14*e.y;
        iris*=1.-.85*smoothstep(.82,.995,r);
        iris=mix(vec3(.029,.042,.053),iris,smoothstep(.52,.61,length(e+vec2(.076,0))));
        iris+=vec3(.18,.24,.28)*spot(e-vec2(-.16,.245),.32,.31);
        iris+=.86*spot(e-vec2(-.27,.29),.102,.065);
        c=mix(c,iris,1.-smoothstep(.937,1.024,r));
      }
      gl_FragColor=vec4(c,1.);
    }`;
  const membrane=common+`
    uniform float rays,opacity,solid,flame;
    void main(){
      float u=st.x,v=st.y;
      if(solid>.5){
        vec3 satin=mix(back*.74,vec3(.72,.785,.82),.19+.23*(1.-v));
        satin*=.79+.26*abs(dot(normalize(N),sun))+.081*sin(3.14159*u);
        gl_FragColor=vec4(satin,1.);return;
      }
      float ray=u*rays;
      float edge=min(u,1.-u);
      float dist=abs(fract(ray+.5)-.5);
      // Integrate sub-pixel rays over the fragment footprint so they don't
      // break into dots at a distance, on HiDPI screens or near the joint.
      float pix=clamp(fwidth(ray)*.63,.044,.5);
      float rib=(1.-smoothstep(.064-pix,.064+pix,dist))*min(1.,.137/pix);
      float split=abs(fract(ray*2.+.5)-.5);
      float fine=(1.-smoothstep(.045-pix*2.,.045+pix*2.,split))*min(1.,.082/pix)*smoothstep(.42,.84,v);
      float thin=1.-smoothstep(.24,.52,pix);
      vec3 c=mix(mix(back,trim,.41),trim,smoothstep(.01,.77,v));
      float stripe=noise(vec2(3.*u,v*8.));
      c*=.787+.094*cos(ray*6.283)*thin+.078*stripe+.114*v;
      c+=thin*(.217*rib+.109*fine);
      c+=.085*noise(vec2(ray*5.,v*2.));
      c=mix(c,vec3(.953,.808,.597),v*v*.21);
      c*=1.-.113*mark(v-.106,.21);
      c=mix(c,vec3(.95,.79,.44),flame*smoothstep(.72,.96,v)*.84);
      c+=.076*mark(v-.938,.044);
      c*=1.-.41*mark(1.-v,.045)-.25*mark(edge,.028);
      c*=.93+.12*abs(dot(normalize(N),sun));
      float alpha=opacity+.34*(1.-v)+.18*thin*(rib+fine)+.18*mark(edge,.03);
      gl_FragColor=vec4(c,mix(sat(alpha),1.,solid));
    }`;
  // Cross sections, with separate controls for the forehead, gill cover,
  // back, ventral profile, caudal peduncle and thickness.
  const stations=[0,.018,.055,.12,.22,.34,.48,.63,.77,.88,.96,1];
  const contours={
    carp:   [.09,.235,.375,.58,.83,.99,1,.85,.55,.31,.236,.26],
    perch:  [.11,.255,.401,.62,.86,1,.94,.785,.515,.328,.30,.33],
    torpedo:[.04,.15,.28,.49,.79,.968,1,.80,.53,.28,.147,.18],
    deep:   [.073,.22,.436,.68,.925,1,.978,.839,.54,.241,.19,.21],
    cat:    [.13,.293,.451,.671,.9,1,.894,.677,.52,.34,.246,.279],
    ribbon: [.16,.47,.694,.904,.99,.993,.961,.83,.634,.42,.212,.015],
    box:    [.12,.328,.605,.816,.944,1,.973,.927,.65,.246,.128,.14],
    whale:  [.124,.313,.571,.787,.938,1,.933,.749,.512,.281,.166,.15],
    shark:  [.05,.163,.293,.479,.723,.933,1,.873,.616,.351,.21,.237],
    round:  [.11,.31,.57,.817,.979,1,.966,.756,.476,.243,.20,.248]
  };
  function value(profile,x){
    let i=0;
    while(i<stations.length-2&&x>stations[i+1])i++;
    const j=max(0,i-1),k=min(profile.length-1,i+2);
    const a=profile[i],b=profile[i+1],l=stations[i+1]-stations[i],t=clamp((x-stations[i])/l);
    const da=(b-profile[j])*l/(stations[i+1]-stations[j]),db=(profile[k]-a)*l/(stations[k]-stations[i]);
    return a+t*(da+t*(3*(b-a)-2*da-db+t*(2*(a-b)+da+db)));
  }
  function grid(parent,mat,cols,rows,point){
    const xyz=[],uv=[],tris=[];
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const u=i/cols,v=j/rows,[x,y,z,s=u,t=v]=point(u,v);
      xyz.push(x,y,z);uv.push(s,t);
      if(i&&j){
        const a=j*(cols+1)+i,b=a-cols-1;
        tris.push(b-1,b,a,a,a-1,b-1);
      }
    }
    const geometry=new T.BufferGeometry();
    geometry.setIndex(tris);
    geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geometry.computeVertexNormals();
    return Plush.mesh(parent,geometry,mat);
  }
  function rgb(hex){
    return new T.Vector3((hex>>16)/255,((hex>>8)&255)/255,(hex&255)/255);
  }
  // River fish lean towards silver and bronze, reef fish keep their pigment.
  const colours={
    ro:[0x5b6043,0x946236],diec:[0x899081,0xa57b4b],longtong:[0x789ca2,0xd1a64d],
    chep:[0x977243,0xb44723],tre:[0x383d38,0x70584a],rophi:[0x526861,0x976150],
    me:[0x738486,0x77776e],sac:[0x516f6e,0xac774b],linh:[0x76989a,0x969375],
    keo:[0x737246,0x676b3d],bong:[0x66593d,0x795033],chach:[0x93774a,0x836033],
    tram:[0x63714b,0x706039],muong:[0x597989,0xa4986c],chay:[0x6c8a7d,0xc83f29],
    koi:[0xeee3cb,0xf3e5c9],tra:[0x44555f,0x9c9486],basa:[0x4b626e,0xaa6558],
    bonglau:[0x58767d,0xbda070],thoi:[0x76654e,0xb89b57],luon:[0x806036,0x845c29],
    map:[0x4c606f,0x54606b],hoi:[0x455950,0x7c6154],trich:[0x456780,0x788279],
    thu:[0x344e62,0x728892],ngu:[0x203e5c,0xdaba52],ngan:[0x74999e,0x789a96],
    cheplua:[0xe49319,0xeb8521],chot:[0x666453,0xb28b52],caho:[0x706b62,0x995137]
  };
  function make(root,id,species,inspect){
    const {l,h,flags}=species,has=f=>flags.includes(f),is=(...list)=>list.includes(id);
    const cat=is('tre','ngat','lang','tra','basa','dua','bonglau','chot');
    const mammal=has('dolphin')||has('whale'),shark=has('shark');
    const eel=(has('eel')&&!cat)||is('mai','thatlat'),veil=has('veil'),fan=has('fantail');
    const discus=is('dia','thantien','chim','buom','nguyetngu','taituong','mattrang','senhong');
    const carp=is('koi','chep','cheplua','diec','tram','cavang','hoarong','caho');
    const round=is('noc','caech','cavang','longden','lahan','matquy');
    const fast=has('fork')||has('sword')||is('thu','ngu','hoi','hoivan','bop','trich','nhong','chuon','nuc','muong','longtong');
    const group=mammal?'whale':shark?'shark':eel?'ribbon':cat?'cat':round?'round':has('box')?'box':discus?'deep':carp?'carp':fast?'torpedo':'perch';
    const profile=contours[group];
    const H=eel?.063:shark?.107:mammal?.126:cat?.121:is('koi','cheplua')?.158:clamp(h/l)*.345;
    const W=H*(round?.84:discus?.32:mammal||shark||eel?.77:cat?.82:has('flat')?.27:has('box')?.85:carp?.574:.512);
    const muzzle=(cat||shark?-.028:carp?-.131:has('teeth')?.036:-.074)*H;
    function section(x){
      const r=value(profile,x),head=1-clamp(x/.27),tail=clamp((x-.7)/.3);
      const shift=muzzle*head*head+(cat?-.14:discus?0:.043)*H*sin(PI*x)+.011*tail*tail;
      const bulge=has('hump')?.347*H*Math.exp(-((x-.204)**2)/.008):0;
      const deep=H*r*(1-.168*head);
      const high=deep*(1+(carp?.117:.036)*sin(x*PI*1.4))+bulge+
        (x<.095?H*.079*Math.exp(-((x-.021)**2)/.00055):0);
      const low=deep*(1.07-.214*x+.037*sin(6.5*x))+.047*H*Math.exp(-((x-.033)**2)/.00068);
      const wide=W*max(.01,r)*(1.23-.52*x-.17*tail)*(cat?1+.26*head:1);
      return {mid:shift+(high-low)/2,r:(high+low)/2,w:wide};
    }
    const dorsal=x=>{const p=section(x);return p.mid+p.r;};
    const ventral=x=>{const p=section(x);return p.mid-p.r;};
    const [a,b]=colours[id]||[species.a,species.b];
    const seed=Array.from(id).reduce((acc,k)=>(acc*31+k.charCodeAt(0))%541,0)/541;
    const smooth=shark||mammal||cat||eel;
    const pattern=has('koi')?1:has('clown')?2:has('maze')?3:has('tang')?4:has('aurora')?5:has('rainbow')?6:has('petal')?7:id==='mapvoi'?8:0;
    const darkSpots=is('mu','bongtuong','loc','sac','chach','tuyet','tuyetdo','thoi','hoi','tyba','lichbien','cabong','samset');
    const eyeX=eel?.091:mammal?.18:cat?.127:shark?.132:round?.165:.137;
    const eyeY=H*(has('highEyes')?.5:mammal?.078:shark?.093:has('teeth')?.31:.218);
    const eyeR=mammal?.009:shark?.012:cat||eel?.014:has('lure')?.04:discus?.033:round?.029:min(.028,max(.016,.135*H));
    const phase={value:0};
    const params={
      phase,vertical:{value:mammal?1:0},stride:{value:eel?.139:mammal?.107:.093},wave:{value:eel?7.9:4.25},flex:{value:0},
      H:{value:H},seed:{value:seed},back:{value:rgb(a)},trim:{value:rgb(b)},pattern:{value:pattern},
      scales:{value:smooth?0:carp?31:has('scale')?35:fast?63:44},
      operculum:{value:cat?.226:eel?.15:carp?.279:.25},muzzle:{value:muzzle},teeth:{value:has('teeth')&&!shark?1:0},
      eye:{value:new T.Vector3(eyeX,eyeY,eyeR)},
      biology:{value:new T.Vector3(smooth?0:has('scale')||carp?1:.68,mammal||shark?0:eel?.45:1,shark?1:0)},
      markings:{value:new T.Vector4(has('bar')?discus?.65:.38:0,has('spots')||darkSpots?darkSpots?1:2:0,has('streak')?1:0,has('red')?.93:0)}
    };
    const body=new T.ShaderMaterial({uniforms:params,vertexShader:vertex,fragmentShader:skin});
    const steps=inspect?100:56,rings=inspect?60:28;
    const trunk=grid(root,body,steps,rings,(u,v)=>{
      const x=.5-.5*cos(u*PI),angle=(v-.5)*2*PI,ar=sin(angle),az=cos(angle);
      const {mid,r,w}=section(x);
      const expand=Math.sqrt(min(1,x*157,(1-x)*175));
      const y=mid+r*ar*expand;
      const socket=Math.exp(-((x-eyeX)**2+(y-eyeY)**2)/(eyeR*eyeR));
      const width=(w+.22*eyeR*socket)*expand;
      const z=width*az*(has('box')?1+.39*ar*ar:1);
      return [x,y,z,x,Math.asin(ar)];
    });
    // Average across the duplicate vertices along the UV seam.
    const normal=trunk.geometry.attributes.normal;
    for(let i=0;i<=steps;i++){
      const j=i+rings*(steps+1),v=new T.Vector3().fromBufferAttribute(normal,i);
      v.add(new T.Vector3().fromBufferAttribute(normal,j)).normalize();
      normal.setXYZ(i,v.x,v.y,v.z);normal.setXYZ(j,v.x,v.y,v.z);
    }
    const rigid=shark||mammal;
    function fin(parent,rays,flex,fn,alpha=.593){
      const mat=new T.ShaderMaterial({
        uniforms:{...params,rays:{value:rays},flex:{value:flex},opacity:{value:alpha},
          solid:{value:rigid?1:0},flame:{value:has('aurora')||has('dragon')||id==='cheplua'?1:0}},
        vertexShader:vertex,fragmentShader:membrane,transparent:!rigid,
        side:T.DoubleSide,depthWrite:rigid
      });
      mat.forceSinglePass=true;
      return grid(parent,mat,inspect?max(26,3*rays):max(12,rays),inspect?12:5,(u,t)=>{
        const scallop=(1-cos(u*2*PI*rays))*.5;
        return fn(u,t*(1-scallop*(rigid?0:veil?.023:.016)*t*t));
      });
    }
    const tail=section(1);
    if(!eel){
      const rise=shark?.204:mammal?.226:fan||veil?.24:fast?.17:round?.129:max(.11,min(.205,1.06*H));
      const reach=veil?.492:fan?.43:mammal?.128:shark?.254:fast?.214:.243;
      fin(root,rigid?0:veil||fan?28:20,rigid?0:veil?.038:.014,(u,v)=>{
        const h=u*2-1,C=abs(h);
        let dx=veil?.728+.337*sin(C*1.72)**1.68+.035*cos(PI*8*u):fan?1.-.41*h*h+.053*sin(19*u):
          fast||shark||mammal?.387+.634*pow(C,1.71):carp?.721+.323*pow(C,1.48):.982-.238*h*h;
        dx-=(veil?.227:.126)*pow(C,13);
        if(shark&&h<0)dx*=.67;
        if(id==='mattrang')dx=.31+.065*cos(PI*10*u);
        const edge=mix(h,Math.sign(h)*sin(C*1.55),.57);
        const x=mix(.946+.032*C,1+dx*reach,v)-.016*h*h*sin(PI*v);
        const r=mix(h*tail.r*.81,rise*edge*(shark&&h<0?.675:1),v)
          -(veil?.031:.009)*h*sin(PI*v)+.013*sin(4*v)*v;
        const fold=(veil?.029:.006)*v*v*sin(5*PI*u+v);
        return mammal?[x,tail.mid+fold+.298*r,r]:[x,tail.mid+r,fold];
      },veil?.529:.619);
    }
    // A swept membrane grows from each attachment curve. On spiny species
    // the anterior rays extend beyond the softer trailing part of the fin.
    function blade(upper,begin,end,length,sweep,count,mode='crest'){
      const dir=upper?1:-1,surface=upper?dorsal:ventral;
      const rays=rigid?0:count;
      fin(root,rays,rigid?0:.009,(u,v)=>{
        const attach=mix(begin,end,u);
        const rootY=surface(attach);
        const arc=pow(max(0,sin(PI*pow(u,.682))),.64);
        const spike=has('comb')||has('spikes');
        let span=arc*(1.24-.69*u);
        if(mode==='sickle')span=pow(max(0,sin(PI*pow(u,.43))),1.65);
        if(mode==='veil')span=sin(u*PI*.76)**.62*(.98+.072*sin(21*u));
        if(mode==='fan')span=sin(u*PI*.8)**.47;
        if(spike)span*=1+.173*cos(2*PI*count*u);
        if(mode==='ribbon')span=sin(PI*u)**.55*(.81+.112*sin(14.*u));
        const x=attach+sweep*v*(mode==='sickle'?.88-u*.68:.54+u*.49)-.022*v*sin(v*PI);
        const y=rootY+dir*(v*(length*span+.012)-.012);
        return [x,y,.0045*sin(count*2*PI*u)*v];
      },veil?.48:.635);
    }
    if(eel){
      blade(true,id==='thatlat'?.51:.208,.996,.043,.018,34,'ribbon');
      blade(false,.295,.997,id==='thatlat'?.11:.035,.018,36,'ribbon');
    }else if(rigid){
      blade(true,.348,.647,mammal?.128:.175,.149,0,'sickle');
      if(shark)blade(true,.81,.919,.041,.043,0);
    }else if(fast&&!cat){
      blade(true,.312,.502,has('sail')?.252:.086,.102,10,'sickle');
      blade(true,.556,.723,.062,.061,9);
      blade(false,.586,.738,.065,.068,9);
      if(is('thu','ngu','nuc','kiem','co'))for(let i=0;i<4;i++){
        const x=.742+i*.054;
        for(const upper of [true,false])blade(upper,x,x+.033,.021,.018,3);
      }
    }else{
      const long=has('comb')||has('spikes')||discus||is('ro','tre','loc','bongtuong');
      const size=has('sail')?.179:cat?.084:veil||fan?.133:carp?.091:.077;
      const mode=is('thantien','chim')?'sickle':fan?'veil':has('sail')?'fan':'crest';
      blade(true,long?.235:fan?.415:.335,long?.783:cat?.53:.713,size,long?.061:.112,long?21:14,mode);
      blade(false,cat?.441:discus?.363:fan?.332:.635,.819,fan||discus?.129:cat?.06:.075,fan?.172:.077,fan?21:12,fan?'veil':'crest');
    }
    const paired=Plush.group(root);
    const atSide=(x,fraction)=>{
      const p=section(x);
      return [x,p.mid+p.r*fraction,p.w*Math.sqrt(max(0,1-fraction*fraction))];
    };
    // Paired fins attach just behind the operculum, with a fine leading ray.
    const width=has('wing')?.406:rigid?.257:veil?.237:.173;
    if(!eel||is('rong','mai','thatlat')){
      fin(paired,rigid?0:12,.033,(u,v)=>{
        const [x,y,z]=atSide((carp?.277:eel?.157:.255)-.04*u,-.09-.28*u);
        const length=width*(rigid?1.07-.664*u-.086*pow(2*u-1,2):1.04-.289*u-.247*pow(2*u-1,4));
        const drop=rigid?.187-.093*u:.046+.043*u+.146*u*width-.024*cos(u*PI);
        return [x+v*length,y-v*drop+.018*v*v-.017*sin(v*PI),z-.006+(.048+.31*width)*v+.016*sin(v*PI)];
      },.535);
    }
    if(!rigid&&!eel){
      fin(paired,8,.013,(u,v)=>{
        const [x,y,z]=atSide(.433+.067*u,-.866-.073*u);
        return [x+(.116+.03*sin(PI*u))*v,y-(.095-.051*u)*v,z+.044*v];
      },.71);
    }
    // Taper the barbels, ventral filaments and lures to the tips.
    function tendril(parent,points,radius,tone){
      const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
      const geo=new T.TubeGeometry(curve,inspect?28:14,radius,6,false),p=geo.attributes.position;
      for(let i=0;i<p.count;i++){
        const t=geo.attributes.uv.getX(i);
        const pt=new T.Vector3().fromBufferAttribute(p,i).lerp(curve.getPointAt(t),.86*t);
        p.setXYZ(i,pt.x,pt.y,pt.z);
      }
      return Plush.mesh(parent,geo,tone);
    }
    if(has('whisker')||cat){
      const L=cat?.243:.093;
      const pigment=cat?0x53453b:0xa17c53;
      tendril(paired,[[.041,muzzle-.014,.025],[.006,muzzle-.024,.06],[-L*.26,-.078,.093],[L*.377,-.066-L*.59,.119]],cat?.005:.0038,pigment);
      if(cat)tendril(paired,[[.019,muzzle-.01,.019],[-.066,-.051,.103],[-.098,-.052,.197],[.006,-.176,.253]],.0045,pigment);
    }
    if(has('ribbon')){
      tendril(paired,[atSide(.373,-.8),[.435,-H*1.36,W],[.583,-H*1.64,W*1.3],[.768,-H*1.54,W*1.52]],.0046,b);
    }
    if(has('lure')){
      const end=[-.079,.078,.013];
      tendril(root,[[.245,dorsal(.245)-.01,0],[.175,H+.102,.01],[-.023,H+.068,.025],end],.0064,a);
      Plush.ball(root,new T.MeshBasicMaterial({color:b}),end,[.022,.023,.022]);
    }
    if(has('sword')||has('snout')||has('dolphin')){
      const len=has('sword')?.356:.177;
      tendril(root,[[.06,.002,0],[0,0,0],[-len*.5,-.003,0],[-len,.014,0]],has('sword')?.022:.031,a);
    }
    if(has('hammer')){
      Plush.ball(root,a,[.076,.004,0],[.069,.032,.214]);
      Plush.ball(paired,0x111621,[.049,.012,.193],[.013,.013,.017]);
    }
    if(has('antlers')||has('dragon')||has('ice')){
      for(let i=0;i<6;i++){
        const x=.202+i*.107,y=dorsal(x);
        tendril(paired,[[x,y-.014,.008],[x+.026,y+.032,.027],[x+.077,y+.084-i*.008,.04]],.011,b);
      }
    }
    const far=paired.clone();
    far.scale.z=-1;root.add(far);
    return t=>{phase.value=t*(eel?5.4:rigid?3.3:6.1)+seed;};
  }

  // Sweep elliptical sections through a flexible spine for the ray's tail
  // and the seahorse. The path lies in XY and the thickness tapers in Z.
  function sweep(parent,points,width,depth,mat,steps=64,flute=0){
    const spine=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    return grid(parent,mat,steps,24,(u,v)=>{
      const p=spine.getPoint(u),t=spine.getTangent(u);
      const theta=2*PI*v,rad=width(u)*(1+flute*cos(6*theta));
      return [p.x-t.y*rad*cos(theta),p.y+t.x*rad*cos(theta),p.z+rad*depth*sin(theta)];
    });
  }
  function lens(parent,x,y,z,r){
    const rim=new T.MeshStandardMaterial({color:0xbd923f,roughness:.56});
    const iris=new T.MeshStandardMaterial({color:0x151c21,roughness:.15});
    Plush.ball(parent,rim,[x,y,z],[r,r*.98,r*.44]);
    Plush.ball(parent,iris,[x,y,z+r*.268],[r*.731,r*.707,r*.343]);
    Plush.ball(parent,0xfffcca,[x-r*.28,y+r*.244,z+r*.587],[r*.108,r*.094,r*.035]);
  }
  function ray(root,id){
    const manta=id==='manta',time={value:0};
    const wing=new T.ShaderMaterial({
      side:T.DoubleSide,
      uniforms:{phase:time,seed:{value:.4},mantis:{value:manta?1:0}},
      vertexShader:`
        varying vec3 N,P;
        varying vec2 st;
        uniform float phase;
        void main(){
          st=uv;P=position;
          vec3 p=P;
          float x=abs(P.x),wave=phase-3.*x+st.y;
          p.z+=.64*x*x*sin(wave);
          p.y+=.17*x*x*cos(wave);
          N=normalMatrix*normalize(normal+vec3(.5*P.x*sin(wave),0.,0.));
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        }`,
      fragmentShader:common+`
        uniform float mantis;
        void main(){
          float x=abs(P.x),y=P.y;
          float freckles=noise(P.xy*64.);
          float border=mark(st.y-.035,.043)+mark(st.y-.95,.042);
          vec3 c=mix(vec3(.32,.341,.294),vec3(.056,.088,.126),mantis);
          if(mantis>.5){
            c+=vec3(.34,.4,.47)*mark(y-.19+.45*x,.062)*smoothstep(.073,.16,x)*(1.-smoothstep(.232,.39,x));
          }else{
            c=mix(c,vec3(.28,.70,.82),smoothstep(.742,.832,noise(P.xy*32.)));
            c+=.17*smoothstep(.72,.87,noise(P.xy*92.));
          }
          c+=.052*freckles+.111*border;
          c+=.095*mark(x,.046)+.097*mark(y-.16,.041);
          c+=.11*abs(dot(normalize(N),sun));
          gl_FragColor=vec4(c,1.);
        }`
    });
    const colour=manta?0x293b4d:0x695f4a;
    grid(root,wing,100,36,(u,v)=>{
      const x=u*2-1,a=abs(x),k=pow(max(0,1-a*a),.62);
      const lead=manta?.287-.423*pow(a,.806):.35*k-.133*a;
      const rear=manta?-.324+.237*a-.049*a*a:-.313*k-.133*a;
      const z=(.015+.112*Math.exp(-x*x*26))*sin(PI*v)**.72*k;
      return [.63*x,mix(lead,rear,v),z];
    });
    sweep(root,[[0,-.24,.038],[.014,-.363,0],[.049,-.51,.013],[.163,-.602,.053],[.327,-.565,.084]],
      u=>.004+.032*(1-u)**3,.631,colour);
    for(const sign of [-1,1]){
      const x=sign*(manta?.102:.066),y=manta?.174:.207;
      if(manta)sweep(root,[[sign*.09,.179,.035],[sign*.094,.256,.042],[sign*.105,.339,.03],[sign*.082,.37,.021]],
        u=>.034-.027*u,.7,colour,20);
      Plush.ball(root,colour,[x,y,.078],[.031,.045,.023]);
      lens(root,x,y,.094,.016);
    }
    return t=>{time.value=t*2.9;root.rotation.z=.055*sin(t*2.4);};
  }
  function seahorse(root){
    const gold=0xae6221;
    const coat=new T.ShaderMaterial({
      side:T.DoubleSide,uniforms:{seed:{value:.93}},
      vertexShader:`
        varying vec3 N,P;
        varying vec2 st;
        void main(){
          P=position;st=uv;N=normalMatrix*normal;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(P,1.);
        }`,
      fragmentShader:common+`
        void main(){
          float noise1=noise(P.xy*31.)*.67+noise(P.xy*84.)*.33;
          vec3 c=mix(vec3(.356,.17,.062),vec3(1.,.784,.313),noise1);
          float ridge=abs(fract(st.x*29.)-.5);
          c*=.797+.22*abs(dot(normalize(N),sun));
          c+=.168*mark(ridge,.077)+.253*smoothstep(.736,.835,noise1);
          c+=vec3(.157,.118,.065)*pow(abs(normalize(N).z),4.);
          gl_FragColor=vec4(c,1.);
        }`
    });
    const pts=[[-.35,.261,.013],[-.24,.32,.012],[-.155,.358,0],[-.062,.348,0],[.011,.272,0],
      [.038,.118,0],[.035,-.037,0],[.097,-.18,0],[.156,-.296,0],[.076,-.386,0],[-.048,-.365,0],
      [-.069,-.272,0],[.016,-.23,0],[.055,-.278,0],[.002,-.301,0]];
    const radii=[.022,.018,.072,.079,.047,.101,.116,.062,.041,.031,.022,.017,.013,.01,.002];
    sweep(root,pts,u=>{
      const f=u*(pts.length-1),i=min(radii.length-2,Math.floor(f)),k=f-i;
      return mix(radii[i],radii[i+1],k*k*(3-2*k))*(1+.052*sin(58*PI*u));
    },.683,coat,174,.069);
    for(let i=0;i<8;i++){
      const x=-.12+.047*i-.0018*i*i,y=.411-.036*i-.006*i*i;
      sweep(root,[[x-.025,y-.036,0],[x,y,0],[x+.041,y+.029,0]],u=>.022*(1.-u)+.001,.77,gold,12);
    }
    const flap=Plush.group(root,.096,.045,.005);
    grid(flap,new T.MeshStandardMaterial({color:0xffc260,transparent:true,opacity:.67,side:T.DoubleSide}),27,6,(u,v)=>
      [.131*v*pow(sin(PI*u),.46),.116-.242*u+.038*v,.009*v*sin(24*PI*u)]);
    lens(root,-.167,.366,.048,.023);
    return t=>{flap.rotation.y=.55*sin(t*24);root.rotation.z=.055*sin(t*2.68);};
  }
  return {make,ray,seahorse};
})();
