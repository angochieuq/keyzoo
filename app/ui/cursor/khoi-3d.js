// index.html?bo=4&khoi=3d : the same animals, skeleton and movement, modelled as solid 3D instead of flat outlines. Loaded last; replaces paintPet().
//  skin   torso, limbs, tail and head: round cones melted into one smooth surface (a distance field, refined from a rough mesh so few steps are needed)
//  hulls  everything else (ears, horns, hats, wings): the solid convex hull of its balls, one unit sphere mesh stretched over them on the GPU
//  dyes   colour that follows the body (bib, stripes); decals: eyes, nose, mouth and face markings, laid on the skull
{
const N=1024,TEX=256,ROWS=24,canvas3=document.createElement('canvas');canvas3.width=canvas3.height=N;
const gl=canvas3.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false});
if(!gl||!gl.getExtension('EXT_color_buffer_float'))throw Error('WebGL2 is needed for the 3D animals');
const HEAD=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
uniform sampler2D D;uniform vec4 box;                     // box: left, bottom, width, height in body units
vec4 at(int i){return texelFetch(D,ivec2(i%${TEX},i/${TEX}),0);}
`;
// the point of a hull of balls furthest along d is on the surface with normal d: that maps a sphere mesh onto any hull
const HULL_VS=HEAD+`layout(location=0)in vec3 dir;layout(location=1)in vec4 part;layout(location=2)in vec4 tone;layout(location=3)in vec4 slab;
uniform float grow;out vec3 n;out float z;flat out vec4 c;
void main(){vec3 d=normalize(dir),p=vec3(0);float dn=dot(d,slab.xyz),f=slab.w,q=1.,best=-1e9;vec3 e=d;
 if(f<1.){q=sqrt(max(1.-dn*dn+f*f*dn*dn,1e-6));e=(d-slab.xyz*dn*(1.-f*f))/q;}
 int o=int(part.x),m=int(part.y);
 for(int i=0;i<m;i++){vec4 b=at(o+i);float r=b.w+grow,h=dot(b.xyz,d)+r*q;if(h>best){best=h;p=b.xyz+e*r;}}
 p.z+=part.z;n=d;z=p.z;c=tone;gl_Position=vec4((p.xy-box.xy)/box.zw*2.-1.,-p.z/300.,1);}`;
const HULL_FS=HEAD+`in vec3 n;in float z;flat in vec4 c;layout(location=0)out vec4 A;layout(location=1)out vec4 B;uniform float rough;void main(){A=rough>.5?vec4(z,0,0,1):vec4(normalize(n),z);B=c;}`;
const QUAD=`#version 300 es
void main(){gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,0,1);}`;
const SKIN_FS=HEAD+`uniform sampler2D start;uniform vec2 size;uniform ivec4 count;uniform ivec4 more;uniform vec4 skull,snout;uniform mat3 turn;layout(location=0)out vec4 A;layout(location=1)out vec4 B;
// count: torso cones, body cones, all cones, dyes. more: first dye, decals, first decal
float cone(vec3 p,vec4 a,vec4 b){vec3 v=b.xyz-a.xyz;p-=a.xyz;float L=max(length(v),1e-4),s=clamp((a.w-b.w)/L,-.95,.95),y=dot(p,v)/L,x=sqrt(max(dot(p,p)-y*y,0.)),h=clamp((y-s*x/sqrt(1.-s*s))/L,0.,1.);return length(p-v*h)-mix(a.w,b.w,h);}
float melt(float d,float e,float k){float h=max(k-abs(d-e),0.)/k;return min(d,e)-h*h*k*.25;}
float skin(vec3 p){float d=1e3,h=1e3;for(int i=0;i<count.y;i++)d=melt(d,cone(p,at(i*3),at(i*3+1)),at(i*3+2).w);for(int i=count.y;i<count.z;i++)h=melt(h,cone(p,at(i*3),at(i*3+1)),at(i*3+2).w);return melt(d,h,float(more.w));}
float seg(vec3 p,vec4 a,vec4 b){vec3 v=b.xyz-a.xyz;p-=a.xyz;float h=clamp(dot(p,v)/max(dot(v,v),1e-5),0.,1.);return length(p-v*h)-mix(a.w,b.w,h);}
void main(){
 vec2 uv=gl_FragCoord.xy/size;vec4 s=texelFetch(start,ivec2(gl_FragCoord.xy),0);if(s.w<.5)discard;
 vec3 p=vec3(box.xy+uv*box.zw,s.x);float px=box.z/size.x,d=0.,end=s.x-160.;bool hit=false;
 for(int i=0;i<90;i++){d=skin(p);if(d<px*.25){hit=true;break;}p.z-=max(d,.25+float(i)*.012);if(p.z<end)break;}
 if(!hit)discard;
 const vec2 e=vec2(1,-1)*.12;vec3 n=normalize(e.xyy*skin(p+e.xyy)+e.yyx*skin(p+e.yyx)+e.yxy*skin(p+e.yxy)+e.xxx*skin(p+e.xxx));
 // colour: the nearest cone, with a short soft edge; then the dyes on the body
 float w=max(px*.8,.35),best=1e3,trunk=1.,face=0.;vec3 c=vec3(1);
 for(int i=0;i<count.z;i++){float q=cone(p,at(i*3),at(i*3+1)),m=clamp((best-q)/w,0.,1.);c=mix(c,at(i*3+2).rgb,m);trunk=mix(trunk,i<count.x?1.:0.,m);face=mix(face,i<count.y?0.:1.,m);best=min(best,q);}
 for(int i=0;i<count.w;i++){int o=more.x+i*3;vec4 a=at(o),b=at(o+1),t=at(o+2);float q;
  if(t.w>0.){vec3 v=p-a.xyz;float y=dot(v,b.xyz);q=max(abs(y)-a.w,length(v-b.xyz*y)-b.w);}else q=seg(p,a,b);
  c=mix(c,t.rgb,clamp(.5-q/w,0.,1.)*(abs(t.w)>1.5?1.-face:trunk));}
 float gloss=.12;
 if(face>.01){vec3 q=(p-skull.xyz)*turn,mq=(p-snout.xyz)*turn;float near=smoothstep(snout.w*1.42,snout.w*1.32,length(mq));
  for(int i=0;i<more.y;i++){int o=more.z+i*3;vec4 a=at(o),b=at(o+1),t=at(o+2);bool on=b.w>9.5;float kind=on?b.w-10.:b.w;vec3 D=a.xyz,v=normalize(on?mq:q);float R=a.w,k=dot(v,D);if(k<.12)continue;
   v=v*R/k-D*R;float l=max(length(D.xz),1e-4);vec3 E=vec3(-D.z,0,D.x)/l,U=vec3(-D.y*D.x/l,l,-D.y*D.z/l);vec2 g=vec2(dot(v,E),dot(v,U));float cs=cos(b.z),sn=sin(b.z);g=vec2(g.x*cs+g.y*sn,g.y*cs-g.x*sn);float f;
   if(kind<.5){float r=length(g/b.xy);f=(r-1.)*min(b.x,b.y);}
   else if(kind<1.5){float r=length(g/b.xy),an=atan(g.y,g.x);f=(r-1.-.14*cos(an*16.))*min(b.x,b.y);}
   else if(kind<3.5){float up=kind<2.5?1.:-1.;vec2 h=vec2(abs(g.x),g.y*up);float an=atan(h.y,h.x);vec2 tip=b.x*vec2(cos(.42),sin(.42));f=(an>.42?abs(length(h)-b.x):length(h-tip))-b.y;}
   else{float r=length(g),an=atan(g.y,g.x)+b.y;f=r>b.x?r-b.x:abs(fract(r/2.1-an/6.2832)-.5)*2.1-.62;f=max(f,r-b.x);}
   float m=clamp(.5-f/max(px*.9,.12),0.,1.)*(on?near:1.)*face;c=mix(c,t.rgb,m*min(abs(t.w),1.));gloss=mix(gloss,t.w<0.?1.:gloss,m);}}
 A=vec4(n,p.z);B=vec4(c,gloss);gl_FragDepth=.5-p.z/600.;}`;
const LIGHT_FS=HEAD+`uniform sampler2D gA,gB;uniform vec2 size;uniform int first,balls;uniform float pit;out vec4 o;
void main(){ivec2 q=ivec2(gl_FragCoord.xy);vec4 a=texelFetch(gA,q,0),b=texelFetch(gB,q,0);float px=box.z/size.x;vec2 at2=box.xy+gl_FragCoord.xy/size*box.zw;
 if(a.w<-250.){                                           // the floor: soft shade under whatever is close above it
  float C=cos(pit),S=sin(pit);vec3 G=vec3(at2.x,0,-at2.y/S);float s=0.;   // body space, turned with the camera
  for(int i=0;i<balls;i++){vec4 v=at(first+i);vec3 w=vec3(v.x,v.y*C+v.z*S,v.z*C-v.y*S);float h=max(w.y-v.w,0.),r=v.w*.92+2.+h*.5;vec2 d=(w.xz-G.xz)/r;s=max(s,exp(-dot(d,d)*1.5)*exp(-h*.07));}
  vec2 m=min(gl_FragCoord.xy,size-gl_FragCoord.xy)*px;s*=.34*smoothstep(0.,14.,min(m.x,m.y));o=vec4(vec3(.09,.08,.14)*s,s);return;}
 if(b.a>.95&&b.a<.99){o=vec4(b.rgb,1);return;}            // sparks and smoke light themselves
 vec3 n=a.xyz,p=vec3(at2,a.w);const vec3 L=normalize(vec3(-.5,.78,.62)),V=vec3(0,0,1);
 float j=float((q.x&1)*2+((q.y+q.x)&1))/4.,occ=0.,sum=0.;
 for(int i=0;i<20;i++){float k=(float(i)+.5+j*.9)/20.9,g=float(i)*2.39996+j*1.57,r=1.5+17.*k*k;vec2 d=vec2(cos(g),sin(g))*r;ivec2 u=q+ivec2(d/px);if(u.x<0||u.y<0||u.x>=int(size.x)||u.y>=int(size.y))continue;
  vec4 t=texelFetch(gA,u,0);sum+=1.;if(t.w<-250.)continue;vec3 v=vec3(d,t.w-a.w);float l=length(v);occ+=max(dot(n,v/l)-.12,0.)*smoothstep(26.,4.,l)*1.15;}
 float ao=clamp(1.-occ/max(sum,1.)*2.6,.3,1.);
 float sh=1.;for(int i=0;i<16;i++){float k=1.2+(float(i)+j)*2.3;vec3 s=p+n*.9+L*k;ivec2 u=ivec2((s.xy-box.xy)/box.zw*size);if(u.x<0||u.y<0||u.x>=int(size.x)||u.y>=int(size.y))break;float z=texelFetch(gA,u,0).w-s.z;if(z>.5&&z<30.)sh=min(sh,1.-smoothstep(.5,2.2+k*.12,z)*(1.-k/42.));}
 float w=dot(n,L),lit=smoothstep(-.45,.95,w)*mix(.42,1.,sh),sky=.5+.5*n.y,rim=pow(1.-max(n.z,0.),3.);
 vec3 c=pow(b.rgb*.965,vec3(2.2)),shade=mix(vec3(.30,.245,.30),vec3(.40,.43,.52),sky)*mix(.45,1.,ao);
 vec3 bounce=vec3(.10,.07,.05)*(1.-sky)*ao;
 vec3 col=c*(shade+bounce+lit*vec3(.80,.755,.69)*mix(.72,1.,ao));
 col+=c*c*.10*(1.-lit)*ao;                                 // light soaking through, keeps shaded colour warm
 col+=rim*ao*(.05+c*.22)*(.35+.65*sky);
 vec3 H=normalize(L+V);float hi=max(dot(n,H),0.);col+=(pow(hi,18.)*.055+pow(hi,120.)*.75*smoothstep(.3,1.,b.a))*sh;
 o=vec4(pow(clamp(col,0.,1.),vec3(1./2.2)),1);}`;
const program=(vs,fs)=>{const p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h);}
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name;u[n]=gl.getUniformLocation(p,n);}return {p,u};};
const hullP=program(HULL_VS,HULL_FS),skinP=program(QUAD,SKIN_FS),lightP=program(QUAD,LIGHT_FS);
const texture=(format,w,h)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,format,w,h);for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST);return t;};
const data=texture(gl.RGBA32F,TEX,ROWS),startT=texture(gl.RGBA16F,N,N),gA=texture(gl.RGBA32F,N,N),gB=texture(gl.RGBA8,N,N),depth=gl.createRenderbuffer();
gl.bindRenderbuffer(gl.RENDERBUFFER,depth);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,N,N);
const target=(...t)=>{const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);t.forEach((x,i)=>gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0+i,gl.TEXTURE_2D,x,0));gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);gl.drawBuffers(t.map((_,i)=>gl.COLOR_ATTACHMENT0+i));return f;};
const roughF=target(startT),solidF=target(gA,gB);
// a unit sphere from an octahedron, fine enough that its corners never show
const mesh=(()=>{const n=18,v=[],ix=[];for(const [a,b,c] of [[[1,0,0],[0,1,0],[0,0,1]],[[0,1,0],[-1,0,0],[0,0,1]],[[-1,0,0],[0,-1,0],[0,0,1]],[[0,-1,0],[1,0,0],[0,0,1]],[[0,1,0],[1,0,0],[0,0,-1]],[[-1,0,0],[0,1,0],[0,0,-1]],[[0,-1,0],[-1,0,0],[0,0,-1]],[[1,0,0],[0,-1,0],[0,0,-1]]]){
  const at=[];for(let i=0;i<=n;i++){at.push([]);for(let k=0;k<=n-i;k++){at[i].push(v.length/3);const q=a.map((x,m)=>x*(n-i-k)+b[m]*i+c[m]*k),l=hypot(...q);v.push(...q.map(x=>x/l));}}
  for(let i=0;i<n;i++)for(let k=0;k<n-i;k++){ix.push(at[i][k],at[i+1][k],at[i][k+1]);if(k<n-i-1)ix.push(at[i+1][k],at[i+1][k+1],at[i][k+1]);}}return {v:new Float32Array(v),ix:new Uint16Array(ix)};})();
const vao=gl.createVertexArray(),inst=gl.createBuffer(),MOST=700,instances=new Float32Array(MOST*12),texels=new Float32Array(TEX*ROWS*4);
gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,mesh.v,gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,mesh.ix,gl.STATIC_DRAW);
gl.bindBuffer(gl.ARRAY_BUFFER,inst);gl.bufferData(gl.ARRAY_BUFFER,instances.byteLength,gl.DYNAMIC_DRAW);for(let i=0;i<3;i++){gl.enableVertexAttribArray(1+i);gl.vertexAttribPointer(1+i,4,gl.FLOAT,false,48,i*16);gl.vertexAttribDivisor(1+i,1);}
const empty=gl.createVertexArray();gl.enable(gl.CULL_FACE);

// outlines remember the balls they were made of, so the drawing hooks of every species work unchanged
Pet.solid=true;const Flat=window.Path2D,paintFlat=paintPet;window.Path2D=class extends Flat{constructor(...a){super(...a);this.hulls=[];}addPath(p,m){if(p.hulls)this.hulls.push(...p.hulls);else super.addPath(p,m);}};
const solid=balls=>{const p=new Path2D();p.hulls.push(balls);return p;};
const tones={},colour=t=>tones[t]??=[1,3,5].map(i=>parseInt((t.length<6?'#'+[...t.slice(1)].map(c=>c+c).join(''):t).slice(i,i+2),16)/255),alpha=t=>t.length>7?parseInt(t.slice(7),16)/255:1;

/** The animal as skin cones, dyes, face decals and hulls, all in camera space (x right, y up, z to the viewer). */
function model(yaw,j,sp,eyes,t,mood){
  if(sp.sleepy&&eyes==='open')eyes='half';
  const ca=cos(yaw),sa=sin(yaw),see=([x,y,z])=>{const X=x*ca-z*sa,Z=x*sa+z*ca;return [X,-y*CP+Z*SP,y*SP+Z*CP];},cam=d=>{const s=see(d),l=hypot(...s)||1;return [s[0]/l,-s[1]/l,s[2]/l];};
  const [pitch,turn,tilt]=j.nod,H=j.head,k=H[3]/24;
  const face=([x,y,z])=>{let a=y*cos(tilt)-z*sin(tilt);z=y*sin(tilt)+z*cos(tilt);y=a;a=x*cos(pitch)+y*sin(pitch);y=y*cos(pitch)-x*sin(pitch);x=a;return [H[0]+x*cos(turn)-z*sin(turn),H[1]+y,H[2]+x*sin(turn)+z*cos(turn)];};
  const ball=(p,r)=>{const s=see(p);return [s[0],s[1],r,s[2]];},J=n=>ball(j[n],j[n][3]),lerp=(A,B,q)=>A.map((v,i)=>mix(v,B[i],q));
  if(mood.sit>.2&&mood.asleep<.5&&!sp.wing)for(const s of [-1,1]){            // a paw raised to the face rests on the fur, not inside the skull
    const B=j['fore'+s],r=B?.[3],v=B&&[0,1,2].map(i=>B[i]-H[i]),l=B&&hypot(...v),want=H[3]+r*.7;if(B&&l<want)j['fore'+s]=[...v.map((q,i)=>H[i]+q*want/l),r];}
  const parts=[],add=(tone,balls,bias=0)=>parts.push({tone,path:solid(balls),depth:balls.reduce((n,b)=>n+b[3],0)/balls.length+bias});
  const torso=[],limbs=[],head=[],dyes=[],decals=[],cone=(list,A,B,tone,melt)=>{     // one end inside the other: just the bigger ball
    const d=hypot(A[0]-B[0],A[1]-B[1],A[3]-B[3]);if(d<=abs(A[2]-B[2])+.02)A=B=A[2]>B[2]?A:B;list.push([A,B,tone,melt]);};
  const dye=(tone,A,B=A,kind=0)=>dyes.push([A,B,tone,kind]);                // kind 0 torso only, -2 limbs and tail as well
  const slab=(tone,p,axis,half,r,kind=1)=>{const a=cam(axis);dyes.push([[...ball(p,half)],[a[0],-a[1],r,a[2]],tone,kind]);};
  const two=!!(sp.wing||sp.rig==='man'),ch=j.chest,b=j.belly,R=j.rump,n=hypot(ch[0]-b[0],ch[1]-b[1])||1,up=[-(ch[1]-b[1])/n,(ch[0]-b[0])/n],stand=j.flex[3];
  const along=q=>{const m=q*2,[A,B,f]=m<1?[R,b,m]:[b,ch,m-1];return A.map((v,i)=>mix(v,B[i],f));},hoop=(q,a,out=.6)=>{const p=along(q),r=p[3]+out;return [p[0]+up[0]*cos(a)*r,p[1]+up[1]*cos(a)*r,p[2]+sin(a)*r];};
  const axisAt=q=>{const A=along(max(0,q-.12)),B=along(min(1,q+.12));return [B[0]-A[0],B[1]-A[1],B[2]-A[2]];};
  { const tuck=sp.tuck??.9,loin=lerp(R,b,.55),neck=lerp(ch,H,.62);loin[3]*=mix(1,tuck,.4+.6*stand);loin[1]+=loin[3]*(1-tuck)*stand;neck[3]=min(ch[3]*.8,H[3]*.74)*(sp.nape||1);
    const P=[R,loin,b,ch,neck];let old;
    for(let i=0;i<4;i++)for(let m=0;m<6;m++){const [A,B,C,D]=[P[max(0,i-1)],P[i],P[i+1],P[min(4,i+2)]],u=m/6,q=B.map((v,m)=>.5*(2*v+(C[m]-A[m])*u+(2*A[m]-5*v+4*C[m]-D[m])*u*u+(3*v-A[m]-3*C[m]+D[m])*u*u*u)),c=ball(q,q[3]);if(old)cone(torso,old,c,sp.body,.12);old=c;}         // melting neighbours of one curve together would raise a rib at every joint
    cone(torso,old,ball(neck,neck[3]),sp.body,.12);
  }
  const bodyDepth=(see(R)[2]+see(b)[2]+see(ch)[2])/3,headAt=see(H)[2],headDepth=headAt+6+20*max(0,sa);
  const spine=([u,h,z])=>[ch[0]+up[1]*u+up[0]*h,ch[1]-up[0]*u+up[1]*h,ch[2]+z];
  if(sp.band)slab(sp.band,ch,axisAt(1),(ch[3]-7.6)*1.05,ch[3]*2);
  if(sp.bib){const d=two?[.62,-.5]:[.95,-.3],r=ch[3],s=(sp.bibSize||.6)*r;dye(sp.bib,ball([ch[0]+d[0]*r*.92,ch[1]+d[1]*r*.92,ch[2]],s*1.08),two?ball([b[0]+r*.72,b[1]-r*.2,b[2]],s*1.05):undefined);}
  for(const [tone,q] of sp.rings||[]){let old;for(let a=-1.5;a<=1.51;a+=.25){const c=ball(hoop(q,a,.3),(2.6*(1-(a/1.6)**2)+.4)*1.05);if(old)dye(tone,old,c);old=c;}}
  for(const [tone,q] of sp.bands||[]){const p=along(q);slab(tone,p,axisAt(q),p[3]*.5,p[3]*2);}
  for(const [tone,q,a,size] of sp.dots||[])for(const s of size<3?[-1,1]:[1])dye(tone,ball(hoop(q,a*s,-size*.1),size));
  if(sp.spikes)for(let i=0;i<4;i++){const q=.02+i*.27,A=along(q),B=along(min(1,q+.14)),h=A[3]+sp.spikes[1];add(sp.spikes[0],[ball([A[0]+up[0]*(A[3]-3),A[1]+up[1]*(A[3]-3),A[2]],3),ball([B[0]+up[0]*(B[3]-3),B[1]+up[1]*(B[3]-3),B[2]],3),ball([A[0]+up[0]*h,A[1]+up[1]*h,A[2]],1.2)]);}
  if(sp.shell){
    const [tone,dark]=sp.shell,p=along(.42),r=p[3]*(sp.dome||1.08),at=(u,h,z)=>[p[0]+up[1]*u+up[0]*h,p[1]-up[0]*u+up[1]*h,p[2]+z];
    add(sp.shell[2]||dark,[ball(at(5,-1,0),r*.96),ball(at(-7,-1,0),r*.96)]);add(tone,[ball(at(3,5,0),r*.92),ball(at(-5,5,0),r*.92)]);
    for(const [u,h,z] of [[0,1,0],[.62,.72,.35],[-.68,.72,.3],[.05,.5,.86],[.62,.72,-.35],[-.68,.72,-.3],[.05,.5,-.86]]){const l=hypot(u,h,z),d=[u/l,h/l,z/l],c=[d[0]*r*.84+(u>.3?3:u<-.3?-5:-1),5+d[1]*r*.84,d[2]*r*.84],o=at(0,0,0),w=at(...d).map((v,i)=>v-o[i]);add(dark,[ball(at(...c),r*.3)]);parts.at(-1).slab=[...cam(w),.36];}
  }
  if(sp.wings)for(const s of [-1,1]){
    const q=j.flex[4],buzz=q*5*sin(t*55),r=ch[3],root=spine([3,r*.62,s*4]),tip=spine([-52+q*8,4+q*26+buzz,s*(6+q*30)]),mid=lerp(root,tip,.55);mid[2]+=s*4;
    if(q>.12){const e=spine([-50,2+q*10-buzz,s*(4+q*40)]);add(sp.under,[ball(root,4),ball(lerp(root,e,.6),10),ball(e,7)]);parts.at(-1).slab=[...cam([up[0],up[1],0]),.16];}
    add(sp.wings,[ball(root,r*.5),ball(mid,r*.62),ball(tip,4.5)]);
    for(const e of [-1,1]){const a=lerp(root,mid,.2),c=mid.map((v,i)=>i===2?v+e*4:v);a[1]+=r*.42;c[1]+=r*.56;add(sp.vein,[ball(a,.9),ball(c,.8)]);}
  }
  const feather=(o)=>Object.assign(parts.at(-1),{slab:o});
  if(sp.plume)sp.plume.forEach((tone,i)=>{
    const a=1.75-.42*i,sway=.1*sin(t*3+i*.5),q=[0,1,2,3].map(n=>[R[0]-R[3]*.6-cos(a-n*.34)*n*9,R[1]+R[3]*.35+sin(a-n*.34+sway)*n*9,R[2]+(i%2?1:-1)*n*1.4]);
    for(let n=0;n<3;n++){add(tone,[ball(q[n],4+n*.6),ball(q[n+1],n===2?2.4:4.6+n*.6)]);feather([...cam([0,0,1]),.5]);}});
  if(!sp.tail&&!sp.plume&&!sp.noTail&&j.tail){const T=J('tail');cone(limbs,T,T,sp.body,3);}
  if(sp.tail){
    const T=sp.tail,c=[];for(let i=0;i<T.n;i++)c.push(J('tail'+i));const base=T.wave?sp.body:T.tone||sp.body;
    if(T.n===1)cone(limbs,c[0],c[0],base,1.5);
    const fine=T.n>2&&T.n<14?2:1;                          // short thick tails bend in smaller steps
    for(let i=0;i<T.n-1;i++){const [A,B,C,D]=[c[max(0,i-1)],c[i],c[i+1],c[min(T.n-1,i+2)]],m=fine>1?B.map((v,n)=>(9*(v+C[n])-A[n]-D[n])/16):0,tone=T.tip&&i>=T.tip[1]?T.tip[0]:T.wave&&T.rings&&i%3===2?T.rings:base,k=i<2&&!T.wave?3:.3;if(m){cone(limbs,B,m,tone,k);cone(limbs,m,C,tone,.3);}else cone(limbs,B,C,tone,k);}
    if(T.rings&&!T.wave)for(let i=T.round?1.2+T.gap*.21:T.fat?1:2;i<(T.round?T.tip[1]-.3:T.n-1);i+=T.gap||(T.fat?1.7:2)){const a=Math.floor(i),A=j['tail'+a],B=j['tail'+(a+1)],m=lerp(A,B,i-a+(T.fat?0:.25)),l=hypot(B[0]-A[0],B[1]-A[1],B[2]-A[2]);slab(T.rings,m,[B[0]-A[0],B[1]-A[1],B[2]-A[2]],T.round?l*T.gap*.21:T.fat?m[3]*.24:l*.27,m[3]*1.5,2);}
  }
  const lay=j.flex[0]*(sp.ears?.lay||.35),swing=(s,[x,y,z])=>{const h=max(0,y-14),q=lay*1.25;return face([(x-h*sin(q))*k,(y-h*(1-cos(q)))*k,z*s*k]);},earBall=(s,b)=>ball(swing(s,b),b[3]*k);
  for(const s of [-1,1]){
    if(sp.six){const q=['hip','hind','arm','fore'].map(k=>j[k+(k[1]==='i'?s:-s)]),m=(A,B)=>A.map((v,i)=>i===2?s*(abs(A[2])+abs(B[2]))/2*1.3:(v+B[i])/2),A=m(q[0],q[2]),B=m(q[1],q[3]);cone(limbs,ball(A,A[3]),ball(B,B[3]),sp.leg,1.5);}
    if(sp.rig!=='snake')for(const [a,c] of [['hip','hind'],['arm','fore']]){
      if(sp.wing&&a==='hip'){const f=j['hind'+s];cone(limbs,J('hip'+s),J('hind'+s),sp.leg,2);for(const z of [-4,0,4])cone(limbs,ball([f[0],2.4,f[2]],2.4),ball([f[0]+9-abs(z)*.4,2.2,f[2]+z],2.2),sp.leg,2.4);continue;}
      if(sp.wing){
        const A=j['arm'+s],B=j['fore'+s],d=[0,1,2].map(i=>B[i]-A[i]),l=hypot(...d)||1,D=d.map(v=>v/l);
        if(sp.flipper){const e=[0,1,2].map(i=>B[i]+D[i]*7),m=lerp(A,B,.6);m[2]+=s*3;add(sp.wing,[ball(A,6),ball(m,7.4),ball(e,3)]);const nrm=[D[1]*0+0,-D[2]*0,1];feather([...cam([-.1,abs(D[2])>.6?1:.25,abs(D[2])>.6?.1:s]),.42]);continue;}
        const back=[-.75,-.66,0],al=back[0]*D[0]+back[1]*D[1],T=back.map((v,i)=>v-D[i]*al),q=hypot(...T)||1,N0=[D[1]*T[2]-D[2]*T[1],D[2]*T[0]-D[0]*T[2],D[0]*T[1]-D[1]*T[0]],flat=[...cam(N0),.42];
        [1,.72,.42,.12].forEach((u,i)=>{const p=lerp(A,B,u),e=p.map((v,n)=>n>2?v:v+(T[n]/q*(1-.55*u)+D[n]*(.3+.8*u))*17);add(sp.quill,[ball(p,5.4),ball(lerp(p,e,.6),4.8),ball(e,2.4)]);feather(flat);});
        add(sp.wing,[ball(A,8.5),ball(lerp(A,B,.55),7),ball(B,4.6)]);feather([...flat.slice(0,3),.62]);continue;
      }
      const A=j[a+s],B=j[c+s],hind=a==='hip',knee=lerp(A,B,.56),paw=[B[0]+B[3]*.5,max(B[1]-B[3]*.1,B[3]*.8),B[2],B[3]*.84];knee[3]=mix(A[3],B[3],.6)*.88;if(hind)knee[0]-=B[3]*.55*stand;else if(mood.sit>.2&&mood.asleep<.5&&B[1]>H[1]-H[3]){const v=[0,1,2].map(i=>knee[i]-H[i]),l=hypot(...v),q=(H[3]+knee[3]*.4)/l;if(q>1)v.forEach((d,i)=>knee[i]=H[i]+d*q);}
      const K=ball(knee,knee[3]),F=ball(B,B[3]),shoe=hind&&sp.shoe||sp.sock||sp.leg;
      cone(limbs,ball(A,A[3]),K,sp.leg,8);cone(limbs,K,F,sp.leg,2.6);cone(limbs,ball(B,B[3]+.4),ball(paw,paw[3]+.2),shoe,1.2);
      if(sp.legRings)for(const q of [.12,.45]){const m=lerp(A,B,q);slab(sp.legRings,m,[B[0]-A[0],B[1]-A[1],B[2]-A[2]],1.7,m[3]*1.4,2);}
      if(sp.claws){const l=hypot(B[0]-A[0],B[1]-A[1])||1,d=[(B[0]-A[0])/l,(B[1]-A[1])/l];for(const q of [-1,0,1])add(sp.claws,[ball([B[0]+d[0]*B[3]*.7,B[1]+d[1]*B[3]*.7,B[2]+q*3],1.5),ball([B[0]+d[0]*(B[3]+5)+2,max(1,B[1]+d[1]*(B[3]+5)),B[2]+q*3.4],.8)]);}
    }
    if(!sp.ears)continue;                                  // an ear is a leaf, not a sausage: thin across the way its inside faces
    let w;const E=sp.ears.balls,I=sp.ears.inner?.[1],o=E.map(q=>swing(s,q)),a=o[0].map((v,i)=>o.at(-1)[i]-v),la=hypot(...a)||1,_=w=face([1,0,.35*s]).map((v,i)=>v-H[i]),thin=E.length>1?.5:.62;
    if(E.length>2){                                        // a pointed ear with a wide foot: its own plane says where the inside faces
      const e=o[1].map((v,i)=>v-o[0][i]),c=[a[1]*e[2]-a[2]*e[1],a[2]*e[0]-a[0]*e[2],a[0]*e[1]-a[1]*e[0]],lc=hypot(...c),le=hypot(...e);if(lc>.35*la*le){const q=c[0]*w[0]+c[1]*w[1]+c[2]*w[2]<0?-1:1;w=c.map(v=>v*q/lc);}}
    const dot=(w[0]*a[0]+w[1]*a[1]+w[2]*a[2])/la/la;
    const nrm=cam(w.map((v,i)=>v-a[i]*dot)),leaf=[...nrm,thin];
    add(sp.ears.tones?.[s>0?1:0]||sp.ears.tone,E.map(q=>earBall(s,q)));feather(leaf);
    if(I){                                                 // the lining lies just proud of the ear's face
      const lin=I.map(q=>{const c=earBall(s,q);let best=1e9,u=0,r=4,P=c;for(let i=0;i<max(1,E.length-1);i++)for(let m=0;m<=6;m++){const A=earBall(s,E[i]),B=earBall(s,E[min(i+1,E.length-1)]),g=lerp(A,B,m/6),l=hypot(g[0]-c[0],g[1]-c[1],g[3]-c[3]);if(l<best){best=l;P=g;}}
        const v=[c[0]-P[0],-(c[1]-P[1]),c[3]-P[3]],h=v[0]*nrm[0]+v[1]*nrm[1]+v[2]*nrm[2],lift=P[2]*thin*.8-h;return [c[0]+nrm[0]*lift,c[1]-nrm[1]*lift,min(c[2],P[2]*.72),c[3]+nrm[2]*lift];});
      add(sp.ears.inner[0],lin);feather([...nrm,.3]);
    }
  }
  const snoutAt=sp.muzzle||[10,-6,0,12],muzzle=snoutAt.slice(0,3).map(v=>v*k),mr=snoutAt[3]*k,skin=sp.skull||sp.body,bridge=sp.jaw?sp.jaw.map(v=>v*k):[muzzle[0]*.4,muzzle[1]*.75,0,max(mr*1.12,9*k)];
  const S0=ball(face([0,k,0]),H[3]),M0=ball(face(muzzle),mr);
  cone(head,S0,S0,skin,3);cone(head,ball(face([2*k,-4*k,7*k]),20*k),ball(face([2*k,-4*k,-7*k]),20*k),skin,3);cone(head,ball(face(bridge.slice(0,3)),bridge[3]),M0,skin,4);
  if(sp.jowl)for(const s of [-1,1])cone(head,ball(face([0,0,0]),H[3]*.8),ball(face([sp.jowl[0]*k,sp.jowl[1]*k,sp.jowl[2]*s*k]),sp.jowl[3]*k),skin,6);
  const smooth=q=>{const o=[];for(let i=0;i<q.length-1;i++){const [A,B,C,D]=[q[max(0,i-1)],q[i],q[i+1],q[min(q.length-1,i+2)]];for(let m=0;m<4;m++){const u=m/4;o.push(B.map((v,n)=>{const w=.5*(2*v+(C[n]-A[n])*u+(2*A[n]-5*v+4*C[n]-D[n])*u*u+(3*v-A[n]-3*C[n]+D[n])*u*u*u);return n===3?max(w,.4):w;}));}}o.push(q.at(-1));return o;};
  const wear=(tone,balls,linked,bias=0)=>{
    if(linked&&balls.length>2&&balls.length<9)balls=smooth(balls);
    const q=balls.map(([x,y,z,r])=>ball(face([x*k,y*k,z*k]),r*k)),path=new Path2D(),rel=q.reduce((n,b)=>n+b[3],0)/q.length-headAt+bias;
    if(linked&&q.length>1)for(let i=1;i<q.length;i++)path.hulls.push([q[i-1],q[i]]);else path.hulls.push(q);
    parts.push({tone,path,bare:linked,depth:headDepth+(rel>-4?.5:-30)+rel*.01});};
  const wearAt=wear;
  for(const o of sp.on||[])for(const s of o.mirror?[-1,1]:[1])wear(o.tone,o.balls.map(([x,y,z,r])=>[x,y,z*s,r]),o.chain);
  const gape=j.flex[1];
  if(sp.beak?.[2]==='spoon'){
    const [tone,l]=sp.beak,q=(x,y,z,r)=>ball(face([x*k,y*k,z*k]),r*k),row=(x,y,z,r)=>[q(x,y,z,r),q(x,y,0,r*1.12),q(x,y,-z,r)],put=(tone,rows)=>{for(let i=1;i<rows.length;i++)add(tone,[...rows[i-1],...rows[i]]);};
    if(gape>.08)put('#8f2f38',[row(16,-10-gape,4.6,2),row(19+l*.7,-10-4.5*gape,4,1.8)]);
    put(shade(tone),[row(15,-11.4-3*gape,4.6,2),row(19+l*.45,-12-5*gape,4.2,1.8),row(19+l*.82,-11.4-7*gape,4,1.7)]);
    put(tone,[row(15,-5.6,3.2,4.2),row(19+l*.45,-9,4,2.7),[...row(18+l*.85,-9.2,5.2,2.4),q(19+l*1.05,-9.6,0,3.4)]]);
    for(const s of [-1,1])add(shade(tone),[q(19+l*.3,-4.6,2.6*s,.85),q(19+l*.42,-5.5,2.7*s,.75)]);
  }else if(sp.beak?.[2]){
    const [tone,long]=sp.beak,tip=20+long,bill=(y,lift,r)=>[[17,y,5,r],[17,y,-5,r],[tip,y+lift,3.6,r*.9],[tip,y+lift,-3.6,r*.9]];
    if(gape>.08)wear('#8f2f38',[[17,-10-3*gape,4,2.6],[17,-10-3*gape,-4,2.6],[tip-4,-10-6*gape,0,2.4]]);wear(shade(tone),bill(-11-4*gape,-5*gape,2));wear(tone,bill(-8,1,2.9));
  }else if(sp.beak){                                       // stands clear of the round face, however big the head
    const [tone,long,flat]=sp.beak,w=flat?7:4.5,tip=22+long,wear=(t,b)=>wearAt(t,b.map(([x,y,z,r])=>[x+max(2.5,31-tip),y,z,r]));
    if(gape>.08)wear('#8f2f38',[[17,-9-2*gape,w*.7,2.6],[17,-9-2*gape,-w*.7,2.6],[tip-4,-9-5*gape,0,2.2]]);
    wear(tone,[[17,-10-5*gape,w*.7,2.4],[17,-10-5*gape,-w*.7,2.4],[tip-4,-10-9*gape,0,flat?3:1.6]]);wear(tone,[[17,-4,w,3.4],[17,-4,-w,3.4],[tip,flat?-5:-8,0,flat?4.4:1.6]]);
  }
  if(sp.glasses){for(const s of [-1,1]){wear(sp.glasses,[[23.5,6,3.6*s,1.5],[23.5,1,4.4*s,1.5],[19.5,6.5,14.5*s,1.5],[20,1.5,13*s,1.5]]);parts.at(-1).gloss=true;wear(sp.glasses,[[19.5,6.5,14.5*s,.9],[2,6,24.5*s,.9]],true);}wear(sp.glasses,[[24.4,5.5,-4,1.1],[24.4,5.5,4,1.1]]);}
  if(sp.trunk){const q=[];let x=19,y=-7,nap=mood.asleep>.5,a=nap?-.3:-.75+gape*1.5;for(let i=0;i<8;i++){q.push([x,y,0,6.6-.45*i]);x+=cos(a)*5.4;y+=sin(a)*5.4;a+=(nap?.1:gape>.3?.2:i<3?-.28:.36)+.05*sin(t*2+i*.5);}const c=q.map(([x,y,z,r])=>{const f=face([x*k,y*k,z*k]);if(nap)f[1]=max(f[1],r*k);return ball(f,r*k);});for(let i=1;i<c.length;i++)cone(head,c[i-1],c[i],sp.trunk,i<2?6:3);}
  sp.extra?.({j,t,mood,k,H,ball,face,spine,along,up,see,lerp,add,wear,parts,hull:solid,headDepth,bodyDepth,ca,sa,open:gape,eyes,solid:true,cam,flesh:(A,B,melt=3,tone=sp.body)=>cone(torso,A,B,tone,melt)});

  // ---- the face
  // how far the head's surface is from the middle of the muzzle: a flat face hides the muzzle ball, and nose and mouth must still sit on the skin
  const bumps=[[0,k,0,H[3]],[2*k,-4*k,7*k,20*k],[2*k,-4*k,-7*k,20*k],bridge,[...muzzle,mr]],out=dir=>{const l=hypot(...dir),d=dir.map(v=>v/l);return max(...bumps.map(([x,y,z,r])=>{const c=[x-muzzle[0],y-muzzle[1],z-muzzle[2]],m=c[0]*d[0]+c[1]*d[1]+c[2]*d[2],q=r*r-(c[0]**2+c[1]**2+c[2]**2-m*m);return q>0?m+Math.sqrt(q):0;}));},snoutR=out([1,-.1,0]);
  const mark=(dir,rx,ry,slant,tone,kind=0,on=0,gloss=0)=>{const l=hypot(...dir);decals.push([[...dir.map(v=>v/l),on?out(dir):H[3]+1],[rx,ry,slant,kind+(on?10:0)],[...colour(tone),(gloss?-1:1)*alpha(tone)]]);};
  if(sp.snout&&!sp.beak&&!sp.trunk){const l=hypot(...muzzle),q=mr*(sp.pad||1)*min(1.3,(H[3]+1)/l)*1.04;mark(muzzle,q,q,0,sp.snout);if(mr+l>H[3]+3)mark([1,.02,0],mr*2.2,mr*2.2,0,sp.snout,0,1);}
  const under=decals.splice(0);
  if(sp.cheeks)for(const s of [-1,1])mark([.86,-.42,.46*s],sp.cheeks[1]*k,sp.cheeks[2]*k,.3*s,sp.cheeks[0]);
  for(const [dir,rx,ry,slant,tone,zig] of sp.marks||[])mark(dir,rx*k,ry*k,slant,tone,zig?1:0);
  if(sp.stripes&&!sp.brow)for(const [a,l] of [[0,5.5],[.24,4.4],[-.24,4.4]])mark([.62,.86,a],1.5*k,l*k,a*-1.2,sp.stripes);
  if(sp.stripes)for(const s of [-1,1])for(const h of sp.brow?[.18,-.12,-.42]:[-.1,-.34])mark([sp.brow?.22:.12,h,1*s],(sp.brow?6.5:5)*k,(sp.brow?1.7:1.3)*k,.15*s,sp.stripes);
  if(sp.brow)for(const [h,w] of [[1.5,6.4],[1.05,5],[.72,3.2]])mark([1,h,0],w*k,1.4*k,0,sp.brow);
  decals.push(...under);
  if(gape>.08&&!sp.beak&&!sp.trunk){const w=(2.2+2.6*gape)*k*(sp.maw||1),h=(1+5.4*gape)*k*(sp.maw?.6+sp.maw*.4:1);mark([1,-.42-.12*gape,0],w,h,0,'#6d2530',0,1);if(gape>.5)mark([1,-.75,0],w*.62,h*.38,0,'#f2858f',0,1);}
  if(!sp.ownEyes)for(const s of [-1,1]){
    const E=sp.eye||{},at=sp.eyeAt?[sp.eyeAt[0],sp.eyeAt[1],sp.eyeAt[2]*s]:sp.patch?[.77,.04,.61*s]:[.76,.08,.64*s],lash=E.line||sp.line;
    if(sp.patch)mark(at,6.8*k,9.4*k,.7*s,sp.patch);if(sp.brows)mark([.74,.5,.36*s],2.6*k,1.8*k,-.3*s,sp.brows);
    if(sp.glasses&&eyes!=='happy'&&eyes!=='dizzy')continue;
    if(eyes==='open'){
      if(sp.patch){mark(at,4*k,4.4*k,0,'#0e0f13',0,0,1);mark([at[0],at[1]+.09,at[2]-.05*s],1.7*k,1.8*k,0,'#ffffff');}
      else{if(E.iris){mark(at,4.6*k,4.7*k,0,sp.line);mark(at,3.9*k,4*k,0,E.iris,0,0,1);}const z=(E.size||1)*k;mark(at,(E.iris?2.2:4)*z,(E.iris?3.3:5.1)*z,.25*s,E.tone||sp.line,0,0,1);mark([at[0],at[1]+.08*(E.size||1),at[2]-.05*s],1.5*z,1.65*z,0,'#ffffff');mark([at[0],at[1]-.1*(E.size||1),at[2]+.05*s],.75*z,.75*z,0,'#ffffffb0');}
    }else if(eyes==='half'){mark([at[0],at[1]-.03,at[2]],3.2*k,2.1*k,.12*s,E.tone||sp.line,0,0,1);mark([at[0],at[1],at[2]-.05*s],1*k,.8*k,0,'#ffffff');}
    else if(eyes==='happy')mark([at[0],at[1]-.09,at[2]],3.2*k,.85*k,0,lash,2);
    else if(eyes==='dizzy')mark(at,4.6*k,t*7*s,0,lash,4);
    else mark([at[0],at[1]+.09,at[2]],3.2*k,.85*k,0,lash,3);
  }
  if(sp.nose&&!sp.beak){const l=hypot(1,.38)/out([1,.38,0])*1.02,r=min(sp.nose[1],sp.nose[2])*k,w=max(0,sp.nose[1]*k-r),c=[muzzle[0]+1/l,muzzle[1]+.38/l],o=face([1,.38,0]).map((v,i)=>v-H[i]);add(sp.nose[0],[-w,w].map(z=>ball(face([c[0],c[1],z]),r)));Object.assign(parts.at(-1),{slab:[...cam(o),.62],gloss:.45});}
  if(sp.disc)for(const s of [-1,1])mark([1,.1,.34*s],1.3,2.3,0,sp.disc,0,1);
  if(sp.nostrils)for(const s of [-1,1])mark([1,.42,.3*s],1.3*k,1.5*k,0,sp.nostrils,0,1);
  if(gape<.1&&(sp.nostrils||sp.smile||sp.smirk)&&!sp.beak)mark([.95,-.24,sp.smirk?.14:0],min(mr*.3,3*k)*(sp.grin||1),.6*k*(sp.grin?1.25:1),0,sp.line,3,1);
  if(sp.tongue&&(gape>.1||t%2.6<.35)){const p=q=>ball(face([muzzle[0]+mr+q,muzzle[1]-mr*.3-q*.12,0]),.8);add(sp.tongue,[p(-2),p(8)]);for(const s of [-1,1])add(sp.tongue,[p(8),ball(face([muzzle[0]+mr+11,muzzle[1]-mr*.3-1.4,2.2*s]),.6)]);}

  const hulls=[];
  for(const p of parts){if(alpha(p.tone)<.4)continue;
    for(const h of p.path.hulls){
      if(p.skin){if(h.length<3)dye(p.tone,h[0],h[1]);else h.forEach((q,i)=>dye(p.tone,q,h[(i+1)%h.length]));}
      else if(h.every(b=>isFinite(b[0]+b[1]+b[2]+b[3])))hulls.push([h,p.tone,p.glow?.97:p.gloss===true?1:p.gloss||.12,p.bare?1.4:0,p.slab]);
    }
  }
  const frame=[[1,0,0],[0,1,0],[0,0,1]].map(v=>{const f=face(v);return cam(f.map((x,i)=>x-H[i]));});
  return {torso,limbs,head,dyes,decals,hulls,frame,S:ball(H,H[3]),M:[M0[0],M0[1],max(mr,snoutR),M0[3]]};
}

paintPet=function(g,x,y,size,yaw,j,sp,{eyes='open',t=0,mood}={}){
  mood={run:0,glad:0,dizzy:0,sit:0,asleep:0,tap:0,roll:0,ph:0,...mood};            // the small portraits pass none
  const m=model(yaw,j,sp,eyes,t,mood),cones=[...m.torso,...m.limbs,...m.head];let o=0,hullAt=0,l=1e9,r=-1e9,lo=1e9,hi=-1e9;
  const put=(a,b,c,d)=>{texels[o++]=a;texels[o++]=b;texels[o++]=c;texels[o++]=d;},see=b=>{l=min(l,b[0]-b[2]);r=max(r,b[0]+b[2]);lo=min(lo,-b[1]-b[2]);hi=max(hi,-b[1]+b[2]);};
  const point=(b,w=b[2])=>put(b[0],-b[1],b[3],w);
  for(const [A,B,tone,melt] of cones){see(A);see(B);point(A);point(B);put(...colour(tone),melt);}
  const dyeAt=o/4;for(const [A,B,tone,kind] of m.dyes){point(A);point(B);put(...colour(tone),kind);}
  const decalAt=o/4;for(const d of m.decals)for(const q of d)put(...q);
  let count=0;const row=(at,n,tone,mat,bias,slab)=>{if(count>=MOST)return;instances.set([at,n,bias,0,...colour(tone),mat,...(slab||[0,0,1,1])],count++*12);};
  const ballAt=o/4;for(const [A,B] of cones){row(o/4,2,'#ffffff',1,0);point(A);point(B);}
  const rough=count;for(const [h,tone,mat,bias,slab] of m.hulls){if((o/4+h.length)>=TEX*ROWS)break;row(o/4,h.length,tone,mat,bias,slab);for(const b of h){see(b);point(b);}}
  l-=26;r+=26;lo-=20;hi+=5;
  const a=g.getTransform().a||1,scale=min(2*a*size,(N-2)/(r-l),(N-2)/(hi-lo)),W=Math.ceil((r-l)*scale),Hh=Math.ceil((hi-lo)*scale),w=W/scale,h=Hh/scale;
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,data);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,TEX,Math.ceil(o/4/TEX),gl.RGBA,gl.FLOAT,texels);
  gl.bindBuffer(gl.ARRAY_BUFFER,inst);gl.bufferSubData(gl.ARRAY_BUFFER,0,instances,0,count*12);
  gl.viewport(0,0,W,Hh);gl.enable(gl.SCISSOR_TEST);gl.scissor(0,0,W+3,Hh+3);
  const use=q=>{gl.useProgram(q.p);gl.uniform1i(q.u.D,0);gl.uniform4f(q.u.box,l,lo,w,h);if(q.u.size)gl.uniform2f(q.u.size,W,Hh);},draw=(from,n)=>{gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,inst);for(let i=0;i<3;i++)gl.vertexAttribPointer(1+i,4,gl.FLOAT,false,48,from*48+i*16);gl.drawElementsInstanced(gl.TRIANGLES,mesh.ix.length,gl.UNSIGNED_SHORT,0,n);};
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);
  use(hullP);gl.uniform1f(hullP.u.grow,2.4);gl.uniform1f(hullP.u.rough,1);gl.bindFramebuffer(gl.FRAMEBUFFER,roughF);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  draw(0,rough);
  gl.bindFramebuffer(gl.FRAMEBUFFER,solidF);gl.clearBufferfv(gl.COLOR,0,[0,0,0,-999]);gl.clearBufferfv(gl.COLOR,1,[0,0,0,0]);gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.uniform1f(hullP.u.grow,0);gl.uniform1f(hullP.u.rough,0);if(count>rough)draw(rough,count-rough);
  use(skinP);const u=skinP.u;gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,startT);gl.uniform1i(u.start,1);
  gl.uniform4i(u.count,m.torso.length,m.torso.length+m.limbs.length,cones.length,m.dyes.length);gl.uniform4i(u.more,dyeAt,m.decals.length,decalAt,sp.blend||3);
  gl.uniform4f(u.skull,m.S[0],-m.S[1],m.S[3],m.S[2]);gl.uniform4f(u.snout,m.M[0],-m.M[1],m.M[3],m.M[2]);gl.uniformMatrix3fv(u.turn,false,m.frame.flat());
  gl.bindVertexArray(empty);gl.disable(gl.CULL_FACE);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.disable(gl.SCISSOR_TEST);gl.clear(gl.COLOR_BUFFER_BIT);gl.viewport(0,0,W,Hh);gl.disable(gl.DEPTH_TEST);
  use(lightP);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,gA);gl.uniform1i(lightP.u.gA,1);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,gB);gl.uniform1i(lightP.u.gB,2);
  gl.uniform1i(lightP.u.first,ballAt);gl.uniform1i(lightP.u.balls,cones.length*2);gl.uniform1f(lightP.u.pit,PITCH);gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.CULL_FACE);
  g.save();g.imageSmoothingQuality='high';g.drawImage(canvas3,0,N-Hh,W,Hh,x+l*size,y-hi*size,w*size,h*size);g.restore();
};
// sleep or a driver update can take the graphics context away: draw flat until it is back, then start the page again
canvas3.addEventListener('webglcontextlost',e=>{e.preventDefault();window.Path2D=Flat;paintPet=paintFlat;});
canvas3.addEventListener('webglcontextrestored',()=>{sessionStorage.setItem('worn',JSON.stringify(worn));location.reload();});
}
