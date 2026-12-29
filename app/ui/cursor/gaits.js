// How each animal of set 4 moves. A foot is planted for the share D of its cycle and swings forward for the rest.
// at: when each foot lands [right hind, left hind, right fore, left fore]; R reach, L lift, cap: fastest cadence in rad/s
// flex: spine stretches and gathers; fly: height at both suspensions; air: one high leap per cycle; rock: fore and hind end take turns rising
// sway: side to side; nod: head pitch; bob: rise per step; head: [forward, up] carriage; ear: ear swing; thrust: head pumps forward; low: crouch
{
const WALK=[0,.5,.25,.75],TROT=[0,.5,.5,0],GALLOP=[0,.1,.5,.6],BOUND=[0,.04,.48,.53];
const walk=o=>({at:WALK,D:.64,R:10,L:6,sway:2,bob:1,cap:11,...o}),run=o=>({at:GALLOP,D:.34,R:20,L:11,flex:7,fly:8,rock:5,cap:15,...o});
const GAIT={
  panda:{walk:walk({R:9,L:7,sway:4.5,nod:.06,bob:1.6,head:[2,-4],cap:10}),run:run({R:16,flex:4,fly:6,rock:7,sway:2,cap:13}),idle:'scratch'},
  mao:{walk:walk({R:11,L:5,sway:1.4,bob:.6,head:[3,-3]}),run:run({R:22,flex:9,fly:9}),idle:'groom'},
  dan:{walk:walk({D:.66,R:12,L:5,sway:3,bob:.8,shoulder:3,low:2,head:[5,-7],cap:9}),run:run({R:22,flex:9,fly:8,cap:13}),idle:'groom'},
  tuat:{walk:walk({at:TROT,D:.5,R:9,L:7,bob:2,sway:1,ear:.3,cap:15}),run:run({R:20,flex:8,fly:9,ear:.7}),idle:'scratch'},
  cao:{walk:walk({at:TROT,D:.52,R:10,L:7,bob:1.2,sway:.6,head:[3,-3],cap:14}),run:run({R:22,flex:8,fly:12,rock:6}),idle:'sniff'},
  ngo:{walk:walk({R:10,L:9,nod:.09,bob:1.2,sway:1}),run:run({at:[0,.26,.3,.58],D:.38,R:19,L:15,flex:3,fly:8,rock:9,nod:.16,cap:13}),idle:'toss'},
  tuanloc:{walk:walk({at:TROT,D:.5,R:9,L:12,bob:2,sway:.5,nod:.04,head:[0,2],cap:11}),run:run({at:BOUND,D:.32,R:19,L:15,flex:4,fly:14,rock:8,cap:12}),idle:'toss'},
  mui:{walk:walk({R:8,L:8,nod:.05,bob:1.6,sway:1,ear:.2,cap:13}),run:run({at:[0,.03,.08,.11],D:.3,R:13,L:4,flex:2,fly:0,air:22,rock:5,ear:.5,cap:11}),idle:'toss'},
  hoi:{walk:walk({at:TROT,D:.52,R:7,L:5,bob:1.4,sway:2.6,ear:.3,cap:17}),run:run({at:TROT,D:.44,R:12,L:8,flex:0,fly:4,rock:2,sway:2,ear:.6,cap:21}),idle:'sniff'},
  capy:{walk:walk({R:7,L:5,sway:1.6,bob:.6,level:.9,cap:10}),run:run({at:TROT,D:.46,R:12,L:7,flex:0,fly:4,rock:0,level:.8,cap:17}),idle:'sniff'},
  voi:{walk:walk({D:.7,R:9,L:6,sway:4.5,nod:.05,bob:1.5,ear:.3,cap:8}),run:run({at:WALK,D:.56,R:13,L:10,flex:0,fly:4,rock:3,sway:4,nod:.08,ear:.6,cap:12}),idle:'sway'},
  suu:{walk:walk({D:.68,R:9,L:6,sway:3.4,nod:.07,bob:1.2,shoulder:2,head:[2,-4],cap:8}),run:run({R:17,L:10,flex:3,fly:6,rock:8,head:[5,-9],nod:.08,cap:12}),idle:'sniff'},
  rua:{walk:walk({D:.74,R:9,L:4,sway:3.6,thrust:3,bob:.5,cap:7}),run:run({at:WALK,D:.6,R:11,L:6,flex:0,fly:0,rock:0,sway:4,bob:1.4,cap:18}),idle:'look'},
  luoi:{walk:walk({D:.76,R:13,L:10,sway:4.5,thrust:2,bob:.8,low:3,cap:5}),run:run({at:WALK,D:.66,R:15,L:12,flex:0,fly:2,rock:3,sway:5,cap:9}),idle:'look'},
  ty:{walk:walk({at:TROT,D:.5,R:6,L:4,bob:.8,sway:.6,low:2,cap:24}),run:run({at:TROT,D:.45,R:12,L:6,flex:0,fly:2,rock:1.5,low:4,head:[5,-3],cap:30}),idle:'groom'},
  hama:{walk:walk({D:.68,R:7,L:5,sway:4,nod:.05,bob:1.4,ear:.3,cap:11}),run:run({at:TROT,D:.46,R:12,L:8,flex:0,fly:5,rock:2,sway:3,nod:.06,ear:.6,cap:18}),idle:'toss'},
  gian:{walk:walk({at:TROT,D:.5,R:7,L:4,bob:.4,sway:.8,cap:24}),run:run({at:TROT,D:.5,R:11,L:5,flex:0,fly:1,rock:0,sway:1.4,cap:30}),idle:'look'},
  than:{walk:walk({R:11,L:8,sway:3.2,bob:1.6,nod:.04,head:[0,2]}),run:run({at:BOUND,D:.33,R:19,L:13,flex:8,fly:14,rock:9,cap:13}),idle:'scratch'},
  raica:{walk:walk({R:8,L:5,sway:3.2,bob:1.4,low:1}),run:run({at:BOUND,D:.36,R:17,L:9,flex:11,fly:10,rock:7,cap:14}),idle:'groom'},
  gautrucdo:{walk:walk({R:9,L:6,sway:3.2,bob:1.2,head:[2,-3]}),run:run({at:BOUND,D:.36,R:17,L:9,flex:9,fly:10,rock:6,cap:14}),idle:'groom'},
  rong:{walk:walk({at:TROT,D:.5,R:8,L:9,bob:2.6,sway:1.4,cap:12}),run:run({at:BOUND,D:.3,R:19,L:12,flex:6,fly:15,rock:7,cap:10}),idle:'look'},
  dau:{bird:1,walk:{D:.6,R:9,L:9,roll:1.4,pump:7,bob:1.2,cap:13},run:{D:.42,R:15,L:15,roll:1.6,pump:3,lean:9,bob:4,flap:1,cap:20},idle:'peck'},
  vit:{bird:1,walk:{D:.58,R:7,L:6,roll:5,pump:2.5,bob:1.4,cap:12},run:{D:.45,R:12,L:9,roll:4,pump:1,lean:8,bob:5,flap:1.3,cap:18},idle:'peck'},
  canhcut:{bird:1,walk:{D:.6,R:5,L:6,roll:7,pump:0,bob:1.6,arms:1,cap:12},run:{D:.5,R:8,L:7,roll:6,pump:0,lean:6,bob:3,flap:.7,cap:18},idle:'flap'},
  man:{bird:1,walk:{D:.58,R:8,L:7,roll:4,pump:0,bob:2,lean:-1.5,cap:11},run:{D:.42,R:13,L:11,roll:3,pump:0,lean:5,bob:6,cap:15}}
};
const sm=q=>(q=Math.min(1,Math.max(0,q)),q*q*(3-2*q)),{sin,cos,PI,max,min}=Math,T=PI*2;
const foot=(u,D,R,L)=>{u=(u%1+1)%1;if(u<D)return [R-2*R*u/D,0];const v=(u-D)/(1-D);return [-R+2*R*sm(v),L*sin(PI*Math.pow(v,.8))];};
const FRONT=['chest','arm1','arm-1'],BACK=['rump','hip1','hip-1','tail'];
globalThis.stride=(o,ph,G,name)=>{
  const g=G[name],u=ph/T;
  if(G.bird){
    const wag=sin(ph+.6),up=(g.bob||0)*(1-cos(2*ph))*.5*(name==='run'?1.4:1);
    for(const [s,a] of [[1,0],[-1,.5]]){const [x,y]=foot(u+a,g.D,g.R,g.L);o['hind'+s][0]+=x;o['hind'+s][1]+=y+(name==='run'?up*.5:0);o['hip'+s][0]+=x*.35;o['hip'+s][1]+=y*.3;}
    for(const k in o)if(!/^(flex|nod|hind)/.test(k))o[k][1]+=up;
    for(const [k,m] of [['rump',.25],['belly',.45],['chest',.8],['arm1',.8],['arm-1',.8],['fore1',.8],['fore-1',.8],['head',1.25]])o[k][2]+=wag*g.roll*m;
    o.nod[2]+=wag*g.roll*.035;o.tail[2]-=wag*g.roll*.7;
    const l=g.lean||0;o.chest[0]+=l*.6;o.head[0]+=l;o.head[1]-=Math.abs(l)*.35;
    if(g.pump){const v=(2*u%1+1)%1,k=v<.62?.5-v/.62:-.5+sm((v-.62)/.38);o.head[0]+=2*g.pump*k*.8;o.head[1]-=g.pump*.18*sin(PI*v);}
    if(g.flap){const b=sin(2*ph);for(const s of [-1,1]){const f=o['fore'+s];f[1]+=g.flap*(9+10*b);f[2]+=s*g.flap*(7+2*b);f[0]+=3;}}
    if(g.arms)for(const s of [-1,1]){const f=o['fore'+s];f[1]+=4+3*wag*s;f[2]+=s*5;}
    return;
  }
  [['hind1',0],['hind-1',1],['fore1',2],['fore-1',3]].forEach(([k,i])=>{const [x,y]=foot(u-g.at[i],g.D,g.R,g.L);o[k][0]+=x;o[k][1]+=y;const h=(i<2?'hip':'arm')+k.slice(4);o[h][0]+=x*.22;o[h][1]+=y*.25+(g.shoulder||0)*(y>0?-.5:.5);});
  const gallop=name==='run'&&(g.flex||g.air),air=(u%1+1)%1,v=air>g.D+.1?(air-g.D-.1)/(.9-g.D):0,leap=(g.air||0)*sin(PI*v);
  const beat=gallop?.5+.5*cos(2*T*(u-.47)):.5-.5*cos(2*ph),y=(g.bob||0)*2*(beat-.5)+(g.fly||0)*beat+leap-(g.low||0);
  const x=(g.flex||0)*cos(T*(u-.47)),r=(g.rock||0)*(g.air?cos(PI*v)*(v>0?1:0):cos(T*(u-.33))),lift=(ks,d)=>{for(const k of ks)o[k][1]+=d;};
  lift(BACK,y-r);lift(FRONT,y+r);o.belly[1]+=y-x*.55;o.head[1]+=(y+r*1.15)*(1-(g.level||0));
  if(leap)for(const k of ['hind1','hind-1','fore1','fore-1'])o[k][1]+=leap*.92;
  for(const k of BACK)o[k][0]-=x*.75;for(const k of FRONT)o[k][0]+=x*.75;o.head[0]+=x*.95;
  const w=(g.sway||0)*sin(ph+.5);for(const [k,m] of [['rump',1],['hip1',.8],['hip-1',.8],['belly',.3],['chest',-.6],['arm1',-.5],['arm-1',-.5],['head',-.8]])o[k][2]+=w*m;
  o.tail[2]-=w*.8;o.nod[2]-=w*.02;
  o.nod[0]+=(g.nod||0)*sin((gallop?1:2)*ph-.6)-r*.018;if(g.head){o.head[0]+=g.head[0];o.head[1]+=g.head[1];}
  if(g.thrust){o.head[0]+=g.thrust*sin(2*ph);}
  if(g.ear)o.flex[0]+=g.ear*sin((gallop?1:2)*ph-1.2)*(name==='run'?.9:1);
};
// a small habit every few seconds while standing or sitting: k is its strength, q the time inside it
globalThis.habit=(o,t,kind,sitting,rig)=>{
  const every=6.4,q=t%every,len=2.3;if(!kind||q>len)return;const k=sm(q/.35)*sm((len-q)/.35),b=sin(q*13),H=o.head,F=o.fore1;
  const to=(p,x,y,z)=>{p[0]+=(x-p[0])*k;p[1]+=(y-p[1])*k;p[2]+=(z-p[2])*k;};
  if(kind==='groom'&&sitting&&rig!=='lie'){to(F,H[0]+20,H[1]-15+4*b,9);o.arm1[1]+=5*k;o.nod[0]+=(.26+.08*b)*k;o.nod[1]+=.16*k;}
  else if(kind==='scratch'&&sitting&&rig!=='lie'){to(F,H[0]+3,H[1]+3+5*sin(q*24),25);o.arm1[1]+=8*k;o.nod[2]+=.22*k;o.flex[0]+=.12*sin(q*24)*k;}
  else if(kind==='peck'){const p=Math.pow(max(0,sin(q*8.2)),.7)*k;H[0]+=(sitting?9:15)*p;H[1]-=(sitting?13:25)*p;o.nod[0]+=.75*p;o.chest[1]-=5*p;o.tail[1]+=5*p;}
  else if(kind==='toss'){o.nod[0]-=(.3*Math.abs(sin(q*5)))*k;H[1]+=4*Math.abs(sin(q*5))*k;o.flex[0]+=.35*sin(q*10)*k;if(!sitting){F[0]+=6*k;F[1]+=9*max(0,sin(q*7))*k;}}
  else if(kind==='sway'){const w=sin(q*5.4)*k;for(const [n,m] of [['rump',2],['chest',-2.4],['head',-4]])o[n][2]+=w*m;o.flex[0]+=.4*sin(q*8)*k;}
  else if(kind==='flap'){for(const s of [-1,1]){const f=o['fore'+s];f[1]+=(13+9*sin(q*22))*k;f[2]+=s*13*k;}H[1]+=3*k;o.chest[1]+=2*k;}
  else if(kind==='look')o.nod[1]+=.6*sin(q*PI/len*2)*k;
  else{H[0]+=5*k;H[1]-=(sitting?5:9)*k;o.nod[0]+=(.22+.05*sin(q*26))*k;o.nod[1]+=.3*sin(q*2.7)*k;}   // sniff
};
for(const id in GAIT)if(CAST[id])for(const sp of CAST[id])if(sp.rig!=='snake')sp.gait??=(sp.rig==='man'||id==='gian'&&sp.rig==='sit'?sp.rig==='man'?GAIT.man:GAIT.hoi:GAIT[id]);
}
