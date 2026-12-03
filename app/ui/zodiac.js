/* Shared zodiac art + typing rig. Extracted from art-preview/12-con-giap.html (the approved draft). */
const EXPR=[['idle','Bình thường'],['blink','Chớp mắt'],['happy','Vui'],['shy','Ngại ngùng'],['sleepy','Buồn ngủ'],['grumpy','Cáu'],['surprised','Ngạc nhiên'],['love','Thích quá'],['cry','Mếu'],['focus','Chăm gõ'],
  /* used by reminders */ ['thirsty','Khát khô'],['strain','Mỏi mắt'],['stiff','Mỏi lưng']];
const EYE='#2b2230';
let uid=0;
function shade(hex,t){const n=parseInt(hex.slice(1),16),r=n>>16,g=n>>8&255,b=n&255,m=t<0?0:255,k=Math.abs(t);
  return '#'+[r,g,b].map(c=>Math.round(c+(m-c)*k).toString(16).padStart(2,'0')).join('');}
const st=(c,w)=>`fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
const S=(d,c,w)=>`<path d="${d}" ${st(c,w)}/>`;
const mk=a=>({
  E:(cx,cy,rx,ry,f,ln=true)=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}" ${ln?`stroke="${a.line}" stroke-width="3"`:''}/>`,
  C:(cx,cy,r,f,ln=true)=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${f}" ${ln?`stroke="${a.line}" stroke-width="3"`:''}/>`,
  P:(d,f,ln=true)=>`<path d="${d}" fill="${f}" ${ln?`stroke="${a.line}" stroke-width="3" stroke-linejoin="round"`:''}/>`,
  T:(d,f,w)=>S(d,a.line,w+5)+S(d,f,w)+(w>=6?`<path d="${d}" transform="translate(-1.2 -1.6)" ${st(shade(f,.45),Math.max(1.6,w*.3))} opacity=".55"/>`:''),
});
const mirror=g=>`<g transform="translate(240 0) scale(-1 1)">${g}</g>`;
const both=g=>g+mirror(g);
const BIG=['Enter','Space','Backspace'];

/* ---- keyboards: 65% compact or 108-key full size (like KuroCat), + a mouse on the right; drawn foreshortened, scene coords ---- */
const YS=.62;let KY=200,U=16,KX=14,KW=16,KR=5;
/* full body (menu "Hiện cả thân"): keyboard 50 lower, scene 52 taller, feet drawn; VH = scene height */
let FULL=false,VH=272;
function setFull(on){FULL=!!on;KY=FULL?250:200;VH=FULL?324:272;SH.L[1]=SH.R[1]=FULL?190:170;layoutKeys();}
const L1=s=>[...s].map(c=>[/\d/.test(c)?'Digit'+c:'Key'+c,c,1,'a']);
const SP=w=>[null,'',w]; // empty space between key blocks
/* [code, label, width in u, type (a letter / m modifier / x accent), rows tall (default 1)] */
const ROWS65=[
 [['Escape','Esc',1,'x'],...L1('1234567890'),['Minus','-',1,'a'],['Equal','=',1,'a'],['Backspace','⌫',2,'m'],['Delete','Del',1,'m']],
 [['Tab','Tab',1.5,'m'],...L1('QWERTYUIOP'),['BracketLeft','[',1,'a'],['BracketRight',']',1,'a'],['Backslash','\\',1.5,'m'],['PageUp','PgUp',1,'m']],
 [['CapsLock','Caps',1.75,'m'],...L1('ASDFGHJKL'),['Semicolon',';',1,'a'],['Quote',"'",1,'a'],['Enter','Enter',2.25,'x'],['PageDown','PgDn',1,'m']],
 [['ShiftLeft','Shift',2.25,'m'],...L1('ZXCVBNM'),['Comma',',',1,'a'],['Period','.',1,'a'],['Slash','/',1,'a'],['ShiftRight','Shift',1.75,'m'],['ArrowUp','↑',1,'x'],['End','End',1,'m']],
 [['ControlLeft','Ctrl',1.25,'m'],['MetaLeft','Win',1.25,'m'],['AltLeft','Alt',1.25,'m'],['Space','',6.25,'x'],['AltRight','Alt',1,'m'],['Fn','Fn',1,'m'],['ControlRight','Ctrl',1,'m'],['ArrowLeft','←',1,'x'],['ArrowDown','↓',1,'x'],['ArrowRight','→',1,'x']],
];
const FN=l=>l.map(f=>[f,f,1,'m']);
/* 108 keys: main block 15u, navigation 3u, numpad 4u, with 0.25u gaps = 22.5u */
const ROWS108=[
 [['Escape','Esc',1,'x'],SP(1),...FN(['F1','F2','F3','F4']),SP(.5),...FN(['F5','F6','F7','F8']),SP(.5),...FN(['F9','F10','F11','F12']),SP(.25),['PrintScreen','PrtSc',1,'m'],['ScrollLock','ScrLk',1,'m'],['Pause','Pause',1,'m']],
 [['Backquote','`',1,'a'],...L1('1234567890'),['Minus','-',1,'a'],['Equal','=',1,'a'],['Backspace','⌫',2,'m'],SP(.25),['Insert','Ins',1,'m'],['Home','Home',1,'m'],['PageUp','PgUp',1,'m'],SP(.25),['NumLock','Num',1,'m'],['NumpadDivide','/',1,'m'],['NumpadMultiply','*',1,'m'],['NumpadSubtract','-',1,'m']],
 [['Tab','Tab',1.5,'m'],...L1('QWERTYUIOP'),['BracketLeft','[',1,'a'],['BracketRight',']',1,'a'],['Backslash','\\',1.5,'m'],SP(.25),['Delete','Del',1,'m'],['End','End',1,'m'],['PageDown','PgDn',1,'m'],SP(.25),['Numpad7','7',1,'a'],['Numpad8','8',1,'a'],['Numpad9','9',1,'a'],['NumpadAdd','+',1,'m',2]],
 [['CapsLock','Caps',1.75,'m'],...L1('ASDFGHJKL'),['Semicolon',';',1,'a'],['Quote',"'",1,'a'],['Enter','Enter',2.25,'x'],SP(3.5),['Numpad4','4',1,'a'],['Numpad5','5',1,'a'],['Numpad6','6',1,'a']],
 [['ShiftLeft','Shift',2.25,'m'],...L1('ZXCVBNM'),['Comma',',',1,'a'],['Period','.',1,'a'],['Slash','/',1,'a'],['ShiftRight','Shift',2.75,'m'],SP(1.25),['ArrowUp','↑',1,'x'],SP(1.25),['Numpad1','1',1,'a'],['Numpad2','2',1,'a'],['Numpad3','3',1,'a'],['NumpadEnter','Ent',1,'x',2]],
 [['ControlLeft','Ctrl',1.25,'m'],['MetaLeft','Win',1.25,'m'],['AltLeft','Alt',1.25,'m'],['Space','',6.25,'x'],['AltRight','Alt',1.25,'m'],['MetaRight','Win',1.25,'m'],['ContextMenu','Menu',1.25,'m'],['ControlRight','Ctrl',1.25,'m'],SP(.25),['ArrowLeft','←',1,'x'],['ArrowDown','↓',1,'x'],['ArrowRight','→',1,'x'],SP(.25),['Numpad0','0',2,'a'],['NumpadDecimal','.',1,'a']],
];
const KBS={'65':{U:16,KX:14,rows:ROWS65},'108':{U:11.5,KX:12,rows:ROWS108}};
/* the mouse is a pseudo-key, so every rig (paw, beak, tail) can click it the same way */
/* bx,by = its place on the desk; cx,cy = where it is now (it slides after the real cursor, see main.js) */
const MOUSE={code:'Mouse',label:'',t:'x',bx:287,by:222,cx:287,cy:222};
const KEYS=[],KMAP={},LETTERS=[],HOME={};let KIND='65',FLIP=false;
/* kind = '65' | '108'; flip = turned 180° to face the animal (KuroCat's "facing the cat" view): the row nearest the
   animal is Space and labels read upside down for the viewer; a key mirrors to column W-c-u and row R-r-tall */
function layoutKeys(kind=KIND,flip=FLIP){
  KIND=KBS[kind]?kind:'65';FLIP=!!flip;const L=KBS[KIND];U=L.U;KR=L.rows.length;
  KEYS.length=0;for(const c in KMAP)delete KMAP[c];KW=0;
  L.rows.forEach((row,r)=>{let c=0;row.forEach(([code,label,u,t,tall=1])=>{if(code)KEYS.push({code,label,t,r,c,u,tall});c+=u;});KW=Math.max(KW,c);});
  /* turned around: the board is mirrored across the scene (x → 300-x) and the mouse goes to the left */
  KX=FLIP?300-L.KX-KW*U:L.KX;MOUSE.bx=MOUSE.cx=FLIP?13:287;MOUSE.by=MOUSE.cy=KY+22;
  for(const k of KEYS){const c=FLIP?KW-k.c-k.u:k.c,r=FLIP?KR-k.r-k.tall:k.r;
    k.x=KX+c*U+.8;k.y=KY+r*U*YS+.6;k.w=k.u*U-1.6;k.h=k.tall*U*YS-1.2;k.cx=k.x+k.w/2;k.cy=k.y+k.h/2;KMAP[k.code]=k;}
  KMAP.MetaRight=KMAP.MetaRight||KMAP.MetaLeft;KMAP.NumpadEnter=KMAP.NumpadEnter||KMAP.Enter;KMAP.Mouse=MOUSE;
  LETTERS.length=0;LETTERS.push(...KEYS.filter(k=>k.code.startsWith('Key')));
  /* resting paws sit on F and J, left paw on whichever is on the left */
  const [l,r]=[KMAP.KeyF,KMAP.KeyJ].sort((a,b)=>a.cx-b.cx);HOME.L=[l.cx,l.cy-1];HOME.R=[r.cx,r.cy-1];
}
layoutKeys();
function keyboard(a,down){
  const acc=a.accent,cols={a:['#e3dccc','#fffaf0','#5e5868'],m:['#cdc5b6','#ece5d8','#5e5868'],x:[shade(acc,-.28),acc,'#ffffff']};
  const w=KW*U+12,h=KR*U*YS+12,z=Math.min(1,U/16*1.12); // z: label size for the denser 108-key board
  let s=`<ellipse cx="150" cy="${KY+h+2}" rx="146" ry="8" fill="#000" opacity=".12"/><g class="kb">`+
    `<rect x="${KX-6}" y="${KY-6}" width="${w}" height="${h+7}" rx="9" fill="#24202f"/>`+
    `<rect x="${KX-6}" y="${KY-6}" width="${w}" height="${h}" rx="9" fill="#3a3550"/>`+
    `<rect x="${KX-3}" y="${KY-3}" width="${w-6}" height="${h-6}" rx="6" fill="#2c283c"/>`+
    `<circle cx="${FLIP?KX+8:KX+w-14}" cy="${FLIP?KY+h-9.5:KY-2.5}" r="1.4" fill="${acc}"/>`;
  for(const k of KEYS){const [b,t,ink]=cols[k.t],one=k.t==='a'&&k.label.length===1,fy=k.y+U*YS/2-1.2;
    s+=`<g class="key${down&&down.includes(k.code)?' down':''}" data-code="${k.code}"><rect x="${k.x}" y="${k.y}" width="${k.w}" height="${k.h}" rx="${2.2*z}" fill="${b}"/><g class="top"><rect x="${k.x+1.4*z}" y="${k.y+.2}" width="${k.w-2.8*z}" height="${k.h-2.6*z}" rx="${1.8*z}" fill="${t}"/>`+
      (FLIP?`<g transform="rotate(180 ${k.cx.toFixed(1)} ${(k.tall>1?k.cy-1.2:fy).toFixed(1)})">`:'')+
      (k.label?`<text x="${one?k.cx:k.x+2.6*z}" y="${(k.y+5.4*z).toFixed(2)}" font-size="${((k.label.length>2?3.6:4.4)*z).toFixed(2)}" font-family="Segoe UI,system-ui,sans-serif" font-weight="600" fill="${ink}" ${one?'text-anchor="middle"':''}>${k.label}</text>`:'')+
      (k.code==='KeyF'||k.code==='KeyJ'?`<rect x="${k.cx-2*z}" y="${k.y+k.h-4.4*z}" width="${4*z}" height=".9" rx=".45" fill="${ink}" opacity=".6"/>`:'')+(FLIP?'</g>':'')+`</g></g>`;}
  const m={cx:MOUSE.bx,cy:MOUSE.by};
  s+=`<path class="mcable" d="${cableD()}" ${st('#24202f',1.6)}/>`+
    `<g class="mouse"><ellipse cx="${m.cx}" cy="${m.cy+12}" rx="11" ry="3" fill="#000" opacity=".15"/>`+
    `<g class="key" data-code="Mouse"><g class="top"><g${FLIP?` transform="rotate(180 ${m.cx} ${m.cy})"`:''}><ellipse cx="${m.cx}" cy="${m.cy}" rx="10" ry="13" fill="#ece5d8" stroke="#24202f" stroke-width="2"/>`+
    `<path d="M${m.cx-9.6} ${m.cy-3} Q${m.cx} ${m.cy-1} ${m.cx+9.6} ${m.cy-3} M${m.cx} ${m.cy-12.8} L${m.cx} ${m.cy-2}" ${st('#5e5868',1.2)}/>`+
    `<rect x="${m.cx-1.6}" y="${m.cy-10}" width="3.2" height="5" rx="1.6" fill="${acc}"/></g></g></g></g>`;
  return s+'</g>';
}
/* mouse cable to where the mouse is now; leaves the button end: top when the desk faces the viewer, bottom when turned to the animal */
function cableD(){const m=MOUSE,w=KW*U+12,h=KR*U*YS+12,f=n=>n.toFixed(1);
  return FLIP?`M${f(m.cx)} ${f(m.cy+12)} C${f(m.cx)} ${KY+h+10} ${KX+4} ${KY+h+12} ${KX+12} ${KY+h}`:`M${KX+w-12} ${KY-6} C${KX+w-8} ${KY-18} ${f(m.cx)} ${KY-14} ${f(m.cx)} ${f(m.cy-12)}`;}

/* ---- typing rig: effectors that reach keys (scene coords; animal art sits at x+10) ---- */
/* shoulders: up on the chest when only the upper body shows (so the arms come down onto the keys instead of
   sprouting from the keyboard edge), lower when the whole body shows and the arms are front legs */
const SH={L:[90,170],R:[170,170]};
/* left or right paw: split at the middle of the resting keys F and J (not the animal), so it works on every layout */
const side=k=>k.cx<(HOME.L[0]+HOME.R[0])/2?'L':'R';
/* centre line of an arm: nearly straight, bowed a little outward, so the tapered tube never folds on itself */
const armC=(s,[px,py])=>{const[sx,sy]=SH[s];return [sx+(px-sx)*.25+(s==='L'?-5:5),sy+(py-sy)*.45];};
const armD=(s,[px,py])=>{const[sx,sy]=SH[s],c=armC(s,[px,py]);return `M${sx} ${sy} Q${c[0].toFixed(1)} ${c[1].toFixed(1)} ${px.toFixed(1)} ${py.toFixed(1)}`;};
const bez=(p0,p1,p2,p3,t)=>{const u=1-t;return [0,1].map(i=>u*u*u*p0[i]+3*u*u*t*p1[i]+3*u*t*t*p2[i]+t*t*t*p3[i]);};
/* variable-width tube along [x,y,w] points → {fill: closed outline, edge: open outline without the start cap} */
function tube(pts){
  const L=[],R=[],f=q=>q[0].toFixed(1)+' '+q[1].toFixed(1);
  pts.forEach((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)];let dx=b[0]-a[0],dy=b[1]-a[1];const n=Math.hypot(dx,dy)||1,h=p[2]/2;dx/=n;dy/=n;L.push([p[0]-dy*h,p[1]+dx*h]);R.push([p[0]+dy*h,p[1]-dx*h]);});
  const sides='M'+L.map(f).join(' L')+' M'+R.map(f).join(' L');
  const edge='M'+L.map(f).join(' L')+' L'+R.reverse().map(f).join(' L');
  return {fill:edge+'Z',edge,sides};
}
/* (a key to the left of the tail's base: the tail lifts straight up first, so it does not fold at the base) */
/* snake tail: leaves the body horizontally, arcs up and over, tapers to a point on the key */
const taperPts=(e,[px,py])=>{const b=e.base,c1=[b[0]+(px<b[0]?-10:20),b[1]-(px<b[0]?34:20)],c2=[px+(b[0]-px)*.15,py-52];return Array.from({length:29},(_,i)=>{const t=i/28,q=bez(b,c1,c2,[px,py],t);return [q[0],q[1],e.w*Math.pow(1-t,.8)+1.2];});};
const headXf=(e,[x,y])=>{const dx=x-e.home[0],dy=y-e.home[1];
  if(!e.peck)return `translate(${dx.toFixed(1)} ${dy.toFixed(1)})`;
  const r=Math.max(-28,Math.min(28,dx*.25));
  return `translate(${(dx*.4).toFixed(1)} ${Math.min(dy*.62,62+KY-200).toFixed(1)}) rotate(${r.toFixed(1)} 120 ${e.pivot})`;};
const tailD=([bx,by],[px,py])=>`M${bx} ${by} C${bx+22} ${by-36} ${(px+(bx-px)*.25).toFixed(1)} ${(py-40).toFixed(1)} ${px.toFixed(1)} ${py.toFixed(1)}`;

/* Animals are drawn in a 240×240 space centred on x=120.
   tail = body layer (behind keyboard); ears = moves with the head; how = typing style shown on the page. */
const A=[
 {id:'ty',chi:'Tý',name:'Chuột',fluff:true,fur:'#cbc5d8',fur2:'#efebf4',line:'#55506a',accent:'#f2a9bd',head:[106,64,56],eyeY:102,mouthY:129,
  speed:.55,lift:6,hold:500,
  how:'Gõ bằng tay nhỏ',howLong:'Hai tay nhỏ xíu gõ lia lịa, nhanh nhất cả đàn.',
  note:'Chuột nhắt xám, tai tròn to hồng, má phúng phính, râu dài.',
  tail:(a,d)=>d.T('M166 200 C206 208 228 182 214 162 C204 148 218 134 228 142','#f2a9bd',5),
  ears:(a,d)=>both(d.C(64,58,30,a.fur)+d.C(64,60,19,'#f6b6c8',false)+d.C(60,54,7,'#fbd3de',false)),
  front:(a,d)=>d.E(120,124,24,16,a.fur2,false)+d.E(120,118,6.5,5,'#f08aa6')+`<circle cx="118" cy="116.5" r="1.6" fill="#fff"/>`+both(d.C(104,126,1.3,a.line,false)+d.C(100,122,1.3,a.line,false)+S('M96 122 L68 115 M96 128 L66 131',a.line,2))+`<path d="M116 136 h8 v5 q-4 2 -8 0z" fill="#fff" stroke="${a.line}" stroke-width="1.6"/>`},
 {id:'suu',chi:'Sửu',name:'Trâu',fur:'#7f8696',fur2:'#c3c8d2',line:'#373c48',accent:'#c9a96e',hoof:'#3f4350',head:[106,70,58],eyeY:98,eyeDX:30,mouthY:149,blush:[118,52],
  speed:.2,lift:20,hold:1100,
  how:'Dậm móng chậm mà chắc',howLong:'Nhấc móng lên rồi dậm xuống, chậm rãi chăm chỉ như đi cày. Gặp Enter thì thở phì một cái, bàn phím rung.',
  fx:k=>k.code==='Enter'?['puff','shake']:[],nostrils:[[106,134],[134,134]],
  note:'Trâu nước Việt, sừng cong hình lưỡi liềm có vân, mõm to hiền lành.',
  tail:(a,d)=>d.T('M168 200 C200 202 214 182 210 162',a.fur,5)+d.P('M210 166 C200 160 204 150 210 152 C214 148 222 154 216 162Z',a.line,false),
  ears:(a,d)=>both(d.P('M72 74 C40 72 20 52 30 24 C42 44 58 54 86 58 Z','#efe3c4')+S('M44 52 Q52 50 56 44 M38 42 Q44 40 47 35','#cdbd98',2)+`<g transform="rotate(-15 50 100)">${d.E(50,100,20,10,a.fur)}${d.E(50,100,11,5,'#c99aa5',false)}</g>`),
  front:(a,d)=>d.P('M106 50 C110 62 116 64 120 72 C124 64 130 62 134 50 Z','#5d6372',false)+d.E(120,136,38,22,a.fur2)+d.E(120,128,24,6,'#d4d8df',false)+d.E(106,134,4,5.5,a.line,false)+d.E(134,134,4,5.5,a.line,false)},
 {id:'dan',chi:'Dần',name:'Hổ',fur:'#f5a442',fur2:'#fff4e4',line:'#6e3810',accent:'#f08a24',fluff:true,head:[104,68,58],eyeY:102,mouthY:133,iris:'#e0a81c',
  lift:13,
  how:'Vồ bằng cả bàn chân',howLong:'Vỗ phím bằng cả bàn chân. Gặp Space hay Enter thì vồ cả hai chân, bàn phím rung.',
  pick:k=>k.code==='Space'||k.code==='Enter'?[['L',-9],['R',9]]:[[side(k),0]],fx:k=>k.code==='Space'||k.code==='Enter'?['shake','star']:[],
  note:'Hổ con vằn đen, má trắng xù, vằn trên trán và trên mình.',
  tail:(a,d)=>d.T('M166 200 C204 208 224 186 216 158',a.fur,9)+S('M210 194 L218 186 M219 176 L227 178',a.line,3),
  ears:(a,d)=>both(d.C(70,58,19,a.fur)+d.C(70,60,10,a.fur2,false)),
  detail:(a,d)=>both(S('M64 182 L78 186 M62 196 L76 198',a.line,4))+S('M120 166 L120 176',a.line,4),
  front:(a,d)=>d.E(104,128,20,14,a.fur2,false)+d.E(136,128,20,14,a.fur2,false)+d.E(120,140,16,10,a.fur2,false)+S('M120 50 L120 64 M106 54 L110 64 M134 54 L130 64','#4a2a14',4.5)+both(S('M53 96 L68 99 M54 110 L68 110','#4a2a14',4.5)+d.C(106,130,1.3,a.line,false)+d.C(101,126,1.3,a.line,false))+d.P('M113 118 Q120 114 127 118 Q122 126 120 126 Q118 126 113 118Z','#e8826e')},
 {id:'mao',chi:'Mão',name:'Mèo',fur:'#fffaf3',fur2:'#fffaf3',line:'#5b4a45',accent:'#f2a356',fluff:true,head:[106,66,56],eyeY:106,mouthY:130,iris:'#8fae1e',
  how:'Vỗ bằng đệm thịt',howLong:'Vỗ nhẹ từng phím bằng đệm thịt hồng, đúng kiểu mèo.',
  note:'Mèo tam thể (người Việt tính tuổi Mão là mèo, không phải thỏ). Tam thể được coi là mèo may mắn.',
  tail:(a,d)=>d.T('M166 200 C206 206 226 180 214 154','#f2a356',10),
  ears:(a,d)=>d.P('M64 84 L68 34 L106 58 Z','#f2a356')+d.P('M73 72 L75 47 L95 60Z','#f7b7c5',false)+S('M76 66 L84 58 M74 60 L82 54','#fff',1.4)+mirror(d.P('M64 84 L68 34 L106 58 Z','#3b3236')+d.P('M73 72 L75 47 L95 60Z','#f7b7c5',false)),
  detail:(a,d)=>d.E(150,192,20,16,'#3b3236',false)+d.E(90,200,16,12,'#f2a356',false),
  pattern:(a,d)=>d.E(80,80,40,30,'#f2a356',false)+d.E(174,68,28,22,'#3b3236',false)+S('M104 52 L106 62 M112 50 L112 60','#e08a3c',2.5),
  front:(a,d)=>d.P('M114 118 L126 118 L120 125Z','#f08aa6')+both(S('M96 124 L68 117 M96 130 L66 133',a.line,2))},
 {id:'thin',chi:'Thìn',name:'Rồng',fur:'#67c9a0',fur2:'#c9f0dc',line:'#22604a',accent:'#ec6a4f',claw:true,head:[106,68,56],eyeY:100,mouthY:141,blush:[118,50],iris:'#1fae7a',
  how:'Gõ bằng vuốt',howLong:'Gõ bằng móng vuốt. Gặp Enter thì phun một đốm lửa nhỏ.',
  fx:k=>k.code==='Enter'?['flame']:[],nostrils:[[108,124],[132,124]],
  note:'Rồng xanh ngọc, sừng vàng, bờm đỏ, râu dài, bụng vảy kem. Dáng tròn cho dễ thương.',
  tail:(a,d)=>d.T('M166 200 C206 206 226 178 210 154',a.fur,10)+d.P('M204 158 L212 136 L222 156Z','#ec6a4f')+d.P('M198 176 L212 168 L208 184Z','#ec6a4f'),
  ears:(a,d)=>d.P('M66 78 L56 56 L78 62 L76 40 L96 52 L104 30 L118 48 L134 30 L142 52 L162 40 L162 62 L184 56 L174 78 Z','#ec6a4f')+both(S('M88 58 C84 40 78 30 66 20 M80 38 C72 38 66 34 62 28',a.line,11)+S('M88 58 C84 40 78 30 66 20 M80 38 C72 38 66 34 62 28','#f2c14e',6)+d.P('M56 102 C36 94 30 82 34 72 C46 78 54 84 62 92Z',a.fur2)),
  detail:(a,d)=>d.E(120,204,30,26,'#fdf0c8',false)+S('M98 190 Q120 198 142 190 M96 202 Q120 210 144 202',shade('#fdf0c8',-.2),2),
  pattern:(a,d)=>[[78,80],[86,92],[160,78],[154,92],[70,120],[170,120]].map(([x,y])=>`<path d="M${x-5} ${y} Q${x} ${y+5} ${x+5} ${y}" ${st(shade(a.fur,-.18),1.8)}/>`).join(''),
  front:(a,d)=>d.C(120,66,5,'#f2c14e')+`<circle cx="118.5" cy="64.5" r="1.6" fill="#fff"/>`+d.E(120,130,32,19,a.fur2)+d.C(108,124,2.8,a.line,false)+d.C(132,124,2.8,a.line,false)+both(S('M90 128 C70 130 58 142 46 136',a.line,6)+S('M90 128 C70 130 58 142 46 136','#f2c14e',3))},
 {id:'ty2',chi:'Tỵ',name:'Rắn',fur:'#9db84c',fur2:'#f7e183',line:'#2c3a12',accent:'#79a83a',head:[98,62,50],eyeY:98,eyeDX:27,mouthY:124,tongue:true,noArms:true,flat:true,dotEyes:.9,wideMouth:true,
  /* snake head: a rounded cap, with full cheeks pushing out at the jaw */
  headD:'M60 112 C48 104 52 86 68 82 C72 58 94 48 120 48 C146 48 168 58 172 82 C188 86 192 104 180 112 C172 136 146 148 120 148 C94 148 68 136 60 112Z',
  tailFx:{base:[204,184],home:[258,150],w:22,taper:true},lift:10,hold:700,
  how:'Chọt bằng đuôi',howLong:'Không có tay. Thân cuộn tròn hai vòng, cổ vươn lên, cái đuôi thon nhọn vươn ra chọt từng phím, vừa gõ vừa thè lưỡi.',
  pick:k=>[['T',0]],
  note:'Rắn con kiểu chibi: đầu mũ xanh, hàm và má vàng phình ra, mắt chấm đen, hai lỗ mũi, miệng cười rộng thè lưỡi chẻ, cổ vươn lên có dải bụng vàng chia đốt, thân cuộn hai vòng có đốm xanh sẫm và viền bụng vàng, đuôi thon nhọn.',
  /* two stacked coils (yellow underside, dark spots) and the neck rising out of them with its yellow belly stripe */
  body:(a,d)=>{const dk=shade(a.fur,-.32),seg=shade(a.fur2,-.2);
    const spot=(x,y,k=1)=>`<path d="M${x-7*k} ${y-8*k} q${7*k} ${-5*k} ${14*k} 0 q${2*k} ${11*k} ${-7*k} ${15*k} q${-9*k} ${-4*k} ${-7*k} ${-15*k}Z" fill="${dk}"/>`;
    const coil=(pill,yb,xs,spots)=>{const id='s'+(++uid);
      return `<clipPath id="${id}"><path d="${pill}"/></clipPath><path d="${pill}" fill="${a.fur}"/><g clip-path="url(#${id})"><rect x="20" y="${yb}" width="200" height="40" fill="${a.fur2}"/>`+
        S(xs.map(x=>`M${x} ${yb+2} q-3 8 0 16`).join(' '),seg,2)+spots.join('')+`</g><path d="${pill}" ${st(a.line,3)}/>`;};
    const P=[[120,140],[112,168],[100,192],[120,224]],pts=Array.from({length:19},(_,i)=>{const t=i/18,q=bez(...P,t);return [q[0],q[1],30+6*t];}),nk=tube(pts);
    const st2=tube(pts.map(([x,y,w])=>[x-6,y,w*.42]));
    let rings='';for(const t of [.28,.44,.6,.76]){const [x,y]=bez(...P,t);rings+=`M${(x-12).toFixed(1)} ${y.toFixed(1)} q6 4 12 1 `;}
    return coil('M62 196 C62 180 84 174 124 174 C170 174 210 172 210 190 C210 208 168 216 124 216 C84 216 62 210 62 196Z',204,[84,108,150,172],[spot(92,186,.8),spot(156,186,.8)])+
      coil('M36 220 C36 200 62 194 120 194 C180 194 208 200 208 220 C208 240 184 247 120 247 C60 247 36 240 36 220Z',226,[60,84,150,174,194],[spot(64,212),spot(170,212),spot(196,220,.7)])+
      `<path d="${nk.fill}" fill="${a.fur}"/><path d="${st2.fill}" fill="${a.fur2}"/>`+S(rings,seg,2)+spot(126,190,.7)+`<path d="${nk.sides}" ${st(a.line,3)}/>`+
      collarBand(a,[104,152],[119,166],[136,153],[119,166]);},
  noCollar:true,
  tail:()=>'',ears:()=>'',
  /* yellow jaw and cheeks: everything below a line that rises a little between the eyes */
  pattern:(a,d)=>`<path d="M40 104 C70 100 92 90 120 90 C148 90 170 100 200 104 L200 160 L40 160Z" fill="${a.fur2}"/>`,
  front:(a,d)=>d.C(111,110,2.4,a.line,false)+d.C(129,110,2.4,a.line,false)},
 {id:'ngo',chi:'Ngọ',name:'Ngựa',fur:'#c98b58',fur2:'#f0cda4',line:'#5c3418',accent:'#c98b58',hoof:'#4a2c18',head:[104,62,58],eyeY:100,mouthY:150,blush:[120,46],
  speed:.45,lift:22,
  how:'Dậm móng như phi ngựa',howLong:'Nhấc móng thật cao rồi dậm, nhanh như phi nước đại.',
  note:'Ngựa hồng, bờm nâu sẫm có sợi, mõm sáng, tai dựng, chân móng guốc.',
  tail:(a,d)=>d.T('M166 200 C200 200 222 186 222 162','#5a3420',12)+S('M204 196 Q214 186 216 172','#7a4a30',2),
  ears:(a,d)=>d.P('M150 60 C176 62 196 92 192 130 C184 150 176 160 168 166 C176 140 176 110 160 84Z','#5a3420')+S('M166 80 Q180 100 180 130 M160 92 Q172 112 172 140','#7a4a30',2)+both(d.P('M76 66 C64 44 66 28 76 18 C90 32 98 46 98 60Z',a.fur)+d.P('M80 58 C73 44 74 34 78 28 C86 38 90 46 91 56Z','#f2b9a8',false)),
  front:(a,d)=>d.P('M98 52 C104 68 114 74 118 86 C124 72 136 66 146 56 C130 44 110 44 98 52Z','#5a3420')+S('M110 54 Q114 64 118 76 M128 52 Q130 62 126 72','#7a4a30',2)+d.E(120,136,34,24,a.fur2)+d.E(108,133,3.5,5,a.line,false)+d.E(132,133,3.5,5,a.line,false)+d.C(120,72,4,'#fff6ea',false)},
 {id:'mui',chi:'Mùi',name:'Dê',tagDX:26,fur:'#f7f0e2',fur2:'#ffffff',line:'#75664f',accent:'#c8ad80',hoof:'#8f7c5e',head:[106,64,56],eyeY:104,mouthY:132,iris:'#b89a4a',
  lift:14,speed:.4,
  how:'Gõ bằng móng guốc',howLong:'Gõ bằng hai móng guốc nhỏ, lanh lẹ. Gặp Enter hay Space thì gõ mạnh một cái, hiện ngôi sao.',
  fx:k=>k.code==='Enter'||k.code==='Space'?['star']:[],
  note:'Dê trắng, sừng nhỏ cong có vân, tai cụp ngang, lông xoăn trên trán, chòm râu dưới cằm.',
  tail:(a,d)=>d.P('M168 190 C182 178 192 184 186 196Z',a.fur),
  ears:(a,d)=>both(S('M92 60 C86 36 98 22 112 28',a.line,13)+S('M92 60 C86 36 98 22 112 28','#c8ad80',8)+S('M90 46 l6 -2 M92 36 l6 1',a.line,1.6)+d.P('M60 96 C38 94 26 106 32 116 C46 116 58 110 64 104Z',a.fur)+d.P('M54 101 C42 101 36 106 38 110 C46 110 52 107 56 104Z','#f3c3c3',false)),
  front:(a,d)=>d.P('M112 158 C112 172 118 182 122 190 C124 178 128 170 128 158Z','#e7dcc6')+[[108,54],[118,48],[128,50],[136,56],[114,60]].map(([x,y])=>d.C(x,y,6,'#efe4cf')).join('')+d.P('M114 120 L126 120 L120 126Z','#c98f8f')},
 {id:'than',chi:'Thân',name:'Khỉ',fur:'#a96e46',fur2:'#f7d2b2',line:'#4c2a16',accent:'#e3a06b',head:[106,64,56],eyeY:104,mouthY:138,blush:[128,40],iris:'#b06a2a',
  speed:.45,tailFx:{base:[180,186],home:[238,150],w:7},
  how:'Hai tay và cái đuôi',howLong:'Hai tay gõ thoăn thoắt. Phím xa bên phải (Del, PgUp, PgDn, End, mũi tên) thì quơ đuôi bấm.',
  pick:k=>k.cx>236?[['T',0]]:[[side(k),0]],
  note:'Khỉ nâu, mặt hồng đào hình trái tim, chỏm tóc xoăn, đuôi dài.',
  tail:()=>'',
  ears:(a,d)=>d.P('M104 56 C106 40 118 40 120 50 C124 38 138 40 136 56 Z',a.fur)+both(d.C(54,106,20,a.fur)+d.C(54,106,12,a.fur2,false)+S('M50 102 Q56 106 52 112',shade(a.fur2,-.15),2)),
  detail:(a,d)=>d.E(120,204,30,24,a.fur2,false),
  front:(a,d)=>d.C(100,104,25,a.fur2,false)+d.C(140,104,25,a.fur2,false)+d.E(120,132,34,24,a.fur2,false)+S('M112 82 Q120 78 128 82',shade(a.fur2,-.15),2)+d.C(114,124,2.4,a.line,false)+d.C(126,124,2.4,a.line,false)},
 {id:'dau',chi:'Dậu',name:'Gà',fur:'#fff2c8',fur2:'#fff2c8',line:'#8a5a1e',accent:'#e8463a',head:[108,62,56],eyeY:100,beak:true,noArms:true,blush:[120,44],iris:'#d98a1c',
  cp:[120,136],peck:true,pivot:150,headLift:10,headHold:160,headSpeed:.6,
  how:'Mổ bằng mỏ',howLong:'Không có tay. Chúi đầu mổ từng phím như mổ thóc, kêu "cốc!", vừa mổ vừa vỗ cánh.',
  pick:k=>[['H',0]],fx:()=>['flap','peck'],
  note:'Gà trống mào đỏ, đuôi ba màu xanh cam đỏ, đôi cánh có lớp lông.',
  tail:(a,d)=>d.P('M160 170 C170 126 194 106 210 110 C196 124 184 146 174 182Z','#f59a2e')+d.P('M160 176 C180 136 210 126 222 136 C206 146 190 166 176 190Z','#2f8f6a')+d.P('M164 182 C190 156 220 156 228 168 C210 172 194 182 180 196Z','#e8463a')+S('M170 168 Q190 140 214 132 M172 180 Q196 162 222 162','#fff',1.5),
  ears:(a,d)=>d.C(102,60,13,'#e8463a')+d.C(138,60,13,'#e8463a')+d.C(120,50,15,'#e8463a'),
  detail:(a,d)=>both(`<g class="wing">${d.P('M70 166 C46 172 38 200 52 214 C62 210 74 196 80 178Z',shade(a.fur,-.06))}${S('M52 198 Q60 196 66 188 M56 208 Q64 204 70 196',shade(a.fur,-.3),2)}</g>`),
  front:()=>''},
 {id:'tuat',chi:'Tuất',name:'Chó',fur:'#e9a04e',fur2:'#fff6e8',line:'#6b4317',accent:'#e9a04e',fluff:true,head:[106,68,56],eyeY:102,mouthY:138,blush:[124,50],tongueHappy:true,iris:'#a8651c',
  how:'Gõ chân, vẫy đuôi',howLong:'Shiba gõ bằng chân trước, mặt lúc nào cũng cười. Càng gõ cái đuôi cuộn tròn càng vẫy tít.',
  fx:()=>['wag'],
  note:'Chó Shiba Inu: lông cam vàng, má - mõm - ngực trắng, hai chấm mày trắng, tai tam giác nhỏ dựng đứng, đuôi cuộn tròn.',
  tail:(a,d)=>`<g class="wag">${d.T('M168 198 C204 194 214 160 194 150 C178 143 168 160 182 168 C190 172 196 166 194 160',a.fur,11)}${S('M182 168 C190 172 196 166 194 160',a.fur2,5)}</g>`,
  ears:(a,d)=>both(d.P('M66 82 C60 60 64 42 74 32 C88 42 98 54 102 64Z',a.fur)+d.P('M73 70 C70 57 72 47 76 42 C84 49 89 55 91 61Z',a.fur2,false)),
  /* white mask: two full cheeks meeting at the nose bridge, down to the chin */
  pattern:(a,d)=>d.P('M50 118 C56 98 84 96 102 108 C112 114 116 110 120 104 C124 110 128 114 138 108 C156 96 184 98 190 118 C186 150 156 164 120 164 C84 164 54 150 50 118Z',a.fur2,false),
  front:(a,d)=>both(d.E(93,84,6,4,a.fur2,false))+d.P('M111 118 Q120 113 129 118 Q126 127 120 127 Q114 127 111 118Z','#33241c')+`<ellipse cx="117" cy="117.5" rx="3" ry="1.5" fill="#fff" opacity=".7"/>`+S('M120 127 L120 133',a.line,2)},
 {id:'hoi',chi:'Hợi',name:'Lợn',fur:'#f8bfcc',fur2:'#f39bb2',line:'#a0526a',accent:'#f39bb2',hoof:'#d07a92',head:[106,68,58],eyeY:100,mouthY:150,blush:[126,48],iris:'#c2507a',
  speed:.28,lift:12,hold:1100,
  how:'Gõ bằng móng, thong thả',howLong:'Gõ bằng hai móng guốc nhỏ, chậm rãi thong thả, không vội.',
  note:'Lợn hồng, mũi to, tai cụp, đuôi xoắn, móng guốc nhỏ.',
  tail:(a,d)=>d.T('M168 192 C186 186 194 196 186 202 C178 208 172 196 184 190 C192 186 200 190 202 196',a.fur,5),
  ears:(a,d)=>both(d.P('M66 74 L64 38 L102 58 Z',a.fur)+d.P('M72 65 L71 47 L92 59Z',a.fur2,false)),
  front:(a,d)=>d.E(120,128,22,15,a.fur2)+d.E(120,122,13,4,shade(a.fur2,.3),false)+d.E(113,128,3.5,5.5,a.line,false)+d.E(127,128,3.5,5.5,a.line,false)+S('M100 58 Q104 52 108 56 M112 54 Q116 48 120 52',shade(a.fur,-.2),2)},
 /* ---- extra pets (not zodiac) ---- */
 {id:'panda',chi:'Gấu trúc',name:'Gấu trúc',fur:'#ffffff',fur2:'#ffffff',line:'#1b1a6b',accent:'#66c845',limb:'#5f6082',head:[106,72,56],eyeY:106,eyeDX:30,mouthY:132,blush:[128,50],iris:'#7a8ae0',
  speed:.3,lift:10,hold:1000,
  how:'Vỗ bằng tay mũm mĩm',howLong:'Hai tay xám mũm mĩm vỗ phím thong thả như đang nhai trúc. Gặp Enter thì hiện ngôi sao.',
  fx:k=>k.code==='Enter'?['star']:[],
  note:'Gấu trúc mặt tròn dẹt, quầng mắt và tai xám tím, viền xanh đậm, cài lá trúc trên tai (theo ảnh mẫu).',
  tail:(a,d)=>d.C(176,200,10,a.limb),
  ears:(a,d)=>both(d.C(70,58,22,a.limb)+S('M54 60 C54 46 66 40 78 42',shade(a.limb,.35),5))+d.P('M172 34 C182 20 200 18 208 24 C200 34 186 38 172 34Z','#66c845')+d.P('M176 40 C178 26 188 14 198 12 C196 24 188 34 176 40Z','#44a321')+S('M172 34 Q190 28 204 25',a.line,1.6),
  detail:(a,d)=>both(d.E(84,186,21,17,a.limb,false))+d.E(120,226,40,14,'#dfe3f3',false),
  /* lavender shade along the bottom of the face, like the reference */
  pattern:(a,d)=>d.E(120,172,90,26,'#dfe3f3',false),
  front:(a,d)=>both(`<path d="M76 102 C80 92 92 88 102 92 C112 96 112 112 106 122 C98 132 80 130 74 120 C70 114 72 108 76 102Z" fill="${a.limb}"/>`)+d.P('M111 120 Q120 115 129 120 Q127 127 120 128 Q113 127 111 120Z',a.line,false)+`<ellipse cx="119" cy="120" rx="3.2" ry="1.6" fill="#9a9ad0"/>`},
 {id:'capy',chi:'Capybara',name:'Capybara',fur:'#c98a5c',fur2:'#c98a5c',line:'#3a2412',accent:'#f29a2e',foot:'#b06a3c',head:[102,48,42],headR:26,collarAt:[137,48,7],blob:true,flat:true,calmEyes:true,vMouth:true,
  eyeY:92,eyeDX:23,mouthY:124,iris:'#3a2414',
  speed:.22,lift:8,hold:1300,
  how:'Gõ chill chill',howLong:'Gõ chậm rãi, mặt tỉnh bơ mắt nhắm hờ, trên đầu đội trái quýt. Deadline tới cũng chill.',
  note:'Capybara vẽ bằng MỘT nét liền (phong cách theo Capy trên OpenPets): đỉnh đầu phẳng bo góc, hai bên má hơi thắt rồi phình ra thành thân to hơn đầu, đáy phẳng. Tai nhỏ ở hai góc, mắt hai gạch ngang, mõm vòm sẫm màu nằm gọn trên đầu để lộ cổ, vòng cổ nhỏ ôm chỗ thắt, mũi chữ T, miệng chữ ʌ, gạch râu ở má, đội trái quýt.',
  tail:()=>'',
  /* the whole silhouette in one line: flat-topped head, a slight pinch at the cheeks, body wider than the head, flat base */
  bodyD:'M94 58 L146 58 C162 58 170 70 170 90 C170 106 168 122 162 136 C182 150 190 180 188 214 C187 236 176 247 156 247 L84 247 C64 247 53 236 52 214 C50 180 58 150 78 136 C72 122 70 106 70 90 C70 70 78 58 94 58Z',
  body:(a,d)=>d.P(a.bodyD,a.fur),
  ears:(a,d)=>both(`<g transform="rotate(-38 78 64)"><rect x="68" y="52" width="20" height="20" rx="8" fill="${a.fur}" stroke="${a.line}" stroke-width="3"/><rect x="73.5" y="57" width="9" height="9" rx="3.5" fill="#a9683c"/></g>`),
  front:(a,d)=>both(S('M71 96 l-7 -3 M70 103 l-8 0 M71 110 l-7 3',a.line,2.4))+
    d.P('M107 95 Q107 85 120 85 Q133 85 133 95 L137 120 Q137 131 120 131 Q103 131 103 120Z','#b8744a',false)+
    S('M113 95 L127 95',a.line,4.4)+S('M120 95 L120 118',a.line,3)+
    `<ellipse cx="120" cy="50" rx="13" ry="11" fill="#f29a2e" stroke="${a.line}" stroke-width="2.6"/><ellipse cx="115" cy="46" rx="4" ry="2.4" fill="#fff" opacity=".5"/>`+
    S('M120 39 L120 43',a.line,2.4)+d.P('M120 40 C122 32 131 30 136 33 C132 39 126 42 120 40Z','#5fae45')},
 {id:'tho',chi:'Thỏ',name:'Thỏ',fur:'#f6f2ef',fur2:'#ffffff',line:'#6b5a60',accent:'#f2a9bd',fluff:true,head:[110,64,54],eyeY:108,mouthY:134,blush:[126,46],iris:'#d0607e',
  speed:.55,lift:16,hold:600,
  how:'Gõ nhún nhảy',howLong:'Hai chân trước gõ nhún nhảy như đang chạy. Gặp Space thì nhảy cẫng lên, hiện ngôi sao.',
  fx:k=>k.code==='Space'?['star']:[],
  note:'Thỏ trắng tai dài hồng, mũi hồng, răng thỏ, đuôi bông.',
  tail:(a,d)=>d.C(176,200,11,'#ffffff'),
  ears:(a,d)=>both(`<g transform="rotate(-12 92 46)">${d.E(92,46,13,36,a.fur)}${d.E(92,50,6.5,25,'#f7b7c5',false)}</g>`),
  front:(a,d)=>S('M112 58 Q116 50 120 58 Q124 50 128 58',a.line,2.2)+d.P('M114 121 Q120 116 126 121 Q120 128 114 121Z','#f08aa6')+both(S('M98 126 L74 120 M98 132 L72 134',a.line,1.8))+`<path d="M116 137 h8 v6 q-4 2 -8 0z" fill="#fff" stroke="${a.line}" stroke-width="1.6"/>`+S('M120 137 L120 143',a.line,1.2)},
 {id:'cao',chi:'Cáo',name:'Cáo',fur:'#f08a3e',fur2:'#fff4e8',line:'#6b3410',accent:'#f08a3e',sock:'#5a3422',fluff:true,head:[106,68,56],eyeY:104,mouthY:138,blush:[126,48],iris:'#d98a1c',
  speed:.5,
  how:'Gõ lanh lẹ, tinh ranh',howLong:'Gõ nhanh nhẹn, tinh ranh. Gặp Enter thì vẫy cái đuôi bông to.',
  fx:k=>k.code==='Enter'?['wag']:[],
  note:'Cáo cam tai nhọn chóp đen, mặt trắng, đuôi bông to chóp trắng.',
  tail:(a,d)=>`<g class="wag">${d.T('M166 198 C204 204 230 178 214 146',a.fur,16)}${d.C(214,146,10,a.fur2)}</g>`,
  detail:(a,d)=>d.P('M100 168 L108 182 L114 170 L120 186 L126 170 L132 182 L140 168 Q120 160 100 168Z',a.fur2),
  ears:(a,d)=>both(d.P('M62 86 L60 24 L106 58 Z',a.fur)+d.P('M69 74 L67 40 L92 58Z',a.fur2,false)+d.P('M60 24 L62 42 L74 34Z','#3b2a22',false)),
  front:(a,d)=>both(d.E(98,86,6,3.6,a.fur2,false))+d.P('M62 114 Q92 112 120 126 Q148 112 178 114 Q170 154 120 162 Q70 154 62 114Z',a.fur2,false)+d.E(120,126,7,5,'#3b2a22')+`<ellipse cx="118" cy="124.5" rx="2.4" ry="1.3" fill="#fff" opacity=".7"/>`},
 {id:'canhcut',chi:'Cánh cụt',name:'Chim cánh cụt',fur:'#2c3247',fur2:'#ffffff',line:'#161a26',accent:'#f2b632',head:[110,62,52],eyeY:108,eyeDX:24,beak:'small',noArms:true,blush:[126,40],dotEyes:true,scarf:'#2f7fe0',
  cp:[120,134],peck:true,pivot:152,headLift:10,headHold:170,headSpeed:.55,
  how:'Mổ bằng mỏ',howLong:'Không có tay, chỉ có vây. Chúi đầu mổ từng phím như gà, vừa mổ vừa vỗ vây lạch bạch.',
  pick:k=>[['H',0]],fx:()=>['flap'],
  note:'Chim cánh cụt lưng xanh đen, mặt trắng hình trái tim, mắt đen tròn, má hồng, mỏ cam nhỏ, quàng khăn len xanh có đuôi khăn rủ, bụng trắng, chân cam, hai vây vỗ (phong cách theo Penguin trên OpenPets).',
  body:(a,d)=>`<ellipse cx="120" cy="200" rx="56" ry="46" fill="${a.fur}" stroke="${a.line}" stroke-width="3"/>`+d.E(120,208,40,36,'#ffffff',false)+
    [[106,184],[126,182],[114,196],[134,196]].map(([x,y])=>`<path d="M${x-4} ${y} l4 4 l4 -4" ${st('#d6dbe6',1.6)}/>`).join(''),
  tail:(a,d)=>d.P('M164 214 L188 222 L166 228Z',a.fur),
  ears:()=>'',
  detail:(a,d)=>both(`<g class="wing">${d.P('M82 162 C60 170 44 190 48 210 C62 206 78 190 86 174Z',a.fur)}</g>`),
  front:(a,d)=>d.P('M120 92 C108 70 72 72 72 106 C72 134 96 152 120 152 C144 152 168 134 168 106 C168 72 132 70 120 92Z',a.fur2,false)},
 {id:'ech',chi:'Ếch',name:'Ếch',armW:[17,11],fur:'#7cc86a',fur2:'#eaf6c8',line:'#2f6a2a',accent:'#7cc86a',toes:true,head:[116,72,46],eyeY:72,eyeDX:36,mouthY:134,blush:[130,50],iris:'#5fbf1e',
  speed:.45,lift:12,
  how:'Gõ bằng tay dính',howLong:'Gõ bằng bàn tay có giác bám, dính phím chắc nịch. Gặp Enter thì hiện ngôi sao.',
  fx:k=>k.code==='Enter'?['star']:[],
  note:'Ếch xanh mắt lồi trên đỉnh đầu, bụng vàng nhạt, má hồng.',
  tail:()=>'',
  ears:()=>'',
  pattern:(a,d)=>d.E(120,150,64,20,a.fur2,false)+[[150,100],[160,114],[86,104],[104,90],[138,88]].map(([x,y])=>d.C(x,y,3.5,shade(a.fur,-.15),false)).join(''),
  /* eye bumps sit on top of the head (in front of its outline); the eyes are drawn inside them */
  front:(a,d)=>both(d.C(84,74,21,a.fur)+`<ellipse cx="84" cy="74" rx="15" ry="15" fill="#fff"/>`)+d.C(112,120,1.8,a.line,false)+d.C(128,120,1.8,a.line,false)},
 {id:'thantai',chi:'Thần tài',name:'Mèo thần tài',fur:'#f6c445',fur2:'#ffe08a',line:'#8f5a0c',accent:'#e8463a',head:[108,66,54],eyeY:106,mouthY:134,blush:[124,48],iris:'#6a4a10',oneArm:'R',shades:true,bib:true,
  speed:.4,
  how:'Một tay gồng, một tay gõ',howLong:'Tay trái gồng cơ bắp to đùng hút tài lộc, tay phải gõ phím. Đeo kính đen chất chơi, yếm đỏ chuông vàng. Gặp Enter thì hiện ngôi sao.',
  pick:k=>[['R',0]],fx:k=>k.code==='Enter'?['star']:[],
  note:'Mèo thần tài vàng ánh kim, tai đỏ, kính đen, yếm đỏ chuông vàng, tay trái gồng cơ bắp (theo ảnh mẫu troll).',
  tail:(a,d)=>d.T('M166 200 C200 206 222 186 214 160',a.fur,10)+d.P('M206 164 C210 150 222 150 222 162Z','#e03a2e'),
  ears:(a,d)=>both(d.P('M62 88 L64 32 L108 58 Z',a.fur)+d.P('M71 76 L72 46 L96 60Z','#e03a2e',false)+S('M70 64 L80 60',shade('#e03a2e',.3),1.6)),
  /* metallic shine on the head */
  pattern:(a,d)=>`<ellipse cx="88" cy="70" rx="22" ry="10" fill="#fff" opacity=".45" transform="rotate(-24 88 70)"/><circle cx="110" cy="62" r="3" fill="#fff" opacity=".7"/>`+
    S('M118 54 L118 64 M110 56 L112 64 M126 56 L124 64',shade(a.fur,-.22),2.2),
  /* the flexing arm, shaped like 💪: upper arm out to the side with a round bicep on top, elbow low, forearm rising
     and narrowing to the wrist, a fist with knuckles. Every part is drawn twice, outline first and fill on top, so the
     parts merge into one arm. Gold gradient, muscle lines, white shine; pumps a little (class "beckon") */
  detail:(a,d)=>{const dk=shade(a.fur,-.32),g='url(#ttGold)',el=(cx,cy,rx,ry)=>`M${cx-rx} ${cy} a${rx} ${ry} 0 1 0 ${2*rx} 0 a${rx} ${ry} 0 1 0 ${-2*rx} 0Z`;
    const tb=p=>tube(p).fill,parts=[
      el(96,186,19,19),                                                           // shoulder, rounded into the body
      tb([[92,186,38],[70,184,38],[48,182,36],[30,180,34]]),                       // upper arm
      el(60,160,27,19),                                                           // bicep
      el(30,180,18,18),                                                           // elbow
      tb([[30,182,34],[27,160,34],[25,138,31],[25,116,25],[26,98,21]]),            // forearm
      `M8 62 Q8 50 20 50 L32 50 Q46 50 46 62 L46 84 Q46 96 34 96 L20 96 Q8 96 8 84Z`, // fist
      el(13,53,6.5,6.5),el(23,49,7,7),el(33,49,7,7),el(42,54,6.5,6.5),            // knuckles
      el(47,76,7,10)];                                                            // thumb
    return `<defs><linearGradient id="ttGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1b8"/><stop offset=".45" stop-color="${a.fur}"/><stop offset="1" stop-color="#cf8f16"/></linearGradient></defs><g class="beckon">`+
      parts.map(p=>`<path d="${p}" fill="${a.fur}" stroke="${a.line}" stroke-width="6" stroke-linejoin="round"/>`).join('')+
      parts.map(p=>`<path d="${p}" fill="${g}"/>`).join('')+
      S('M36 158 Q58 142 84 156',dk,2.4)+S('M40 172 Q62 180 86 174',dk,2)+S('M22 150 Q30 132 26 112',dk,2)+S('M16 98 L36 98',dk,2.2)+
      S('M18 60 L18 72 M28 57 L28 72 M37 59 L37 72',dk,1.8)+S('M44 150 Q58 140 72 146','#fff',3.4)+S('M17 164 Q15 146 18 126','#fff',2.6)+
      `<path d="M14 66 q6 -5 14 -4" ${st('#fff',2)} opacity=".8"/></g>`;},
  front:(a,d)=>d.E(120,128,24,15,a.fur2,false)+d.P('M115 119 Q120 116 125 119 L120 125Z','#e03a2e')+both(S('M98 126 L72 120 M98 132 L70 136',a.line,1.8))}, /* ---- trending pets (v1.9.0) ---- */
 {id:'raica',chi:'Rái cá',name:'Rái cá',fluff:true,fur:'#9a6640',fur2:'#f1dcc0',line:'#4a2a14',accent:'#4fb0d8',head:[104,66,54],eyeY:100,eyeDX:28,mouthY:138,blush:[124,48],iris:'#a8651c',
  speed:.5,
  how:'Gõ lách cách bằng tay nhỏ',howLong:'Hai tay nhỏ gõ lách cách, bụng kem tròn ủm. Gặp Enter thì hiện ngôi sao.',
  fx:k=>k.code==='Enter'?['star']:[],
  note:'Rái cá nâu mặt kem, tai tròn nhỏ, mũi đen to, râu dài, đuôi dày, ôm hòn đá cuội trên bụng.',
  tail:(a,d)=>d.T('M166 206 C202 214 228 198 230 172',a.fur,13),
  ears:(a,d)=>both(d.C(62,78,11,a.fur)+d.C(62,79,5.5,'#6e4428',false)),
  front:(a,d)=>d.P('M70 114 Q84 96 104 106 Q120 112 136 106 Q156 96 170 114 Q172 146 120 154 Q68 146 70 114Z',a.fur2,false)+both(d.E(94,84,6,3.5,a.fur2,false)+d.C(104,132,1.3,a.line,false)+d.C(99,128,1.3,a.line,false)+S('M96 128 L70 122 M96 134 L68 138',a.line,1.8))+
    d.P('M110 118 Q120 112 130 118 Q128 127 120 128 Q112 127 110 118Z','#3a2418')+`<ellipse cx="117" cy="117.5" rx="3" ry="1.5" fill="#fff" opacity=".7"/>`},
 {id:'hama',chi:'Hà mã lùn',name:'Hà mã lùn',fur:'#948fa6',fur2:'#d9c3cd',line:'#3d3b52',accent:'#f39bb2',hoof:'#55536a',head:[106,74,54],eyeY:88,eyeDX:30,mouthY:147,blush:[108,60],iris:'#6a7ad0',
  speed:.3,lift:14,hold:900,
  how:'Dậm chân, cáu là cắn',howLong:'Hà mã lùn tính khí thất thường: dậm chân mũm mĩm gõ phím, gặp Backspace là cáu, dậm mạnh rung cả bàn phím.',
  fx:k=>k.code==='Backspace'?['shake']:[],
  note:'Hà mã con: mõm to bè ngang màu hồng xám, hai lỗ mũi nằm trên mõm, mắt nằm cao, tai bé xíu, da bóng nước.',
  tail:(a,d)=>d.T('M168 200 C180 196 186 204 182 212',a.fur,6),
  ears:(a,d)=>both(d.E(72,60,10,8.5,a.fur)+d.E(72,61,5,4,'#e9a0b0',false)),
  front:(a,d)=>d.P('M62 132 C62 112 88 106 120 106 C152 106 178 112 178 132 C178 152 152 160 120 160 C88 160 62 152 62 132Z',a.fur2)+
    `<ellipse cx="96" cy="114" rx="20" ry="4.5" fill="#fff" opacity=".35"/>`+both(d.E(100,122,5.5,4,shade(a.fur2,-.45),false))+
    both([[78,140],[84,147],[72,134]].map(([x,y])=>d.C(x,y,1.3,shade(a.fur2,-.3),false)).join(''))},
 {id:'gautrucdo',chi:'Gấu trúc đỏ',name:'Gấu trúc đỏ',fluff:true,fur:'#d4602a',fur2:'#fff4e6',line:'#5a2410',accent:'#d4602a',sock:'#3b2418',head:[106,66,54],eyeY:102,eyeDX:28,mouthY:136,blush:[124,48],iris:'#b8601c',
  speed:.5,
  how:'Gõ lanh chanh, vẫy đuôi khoang',howLong:'Gấu trúc đỏ hai tay đen gõ lanh chanh. Gặp Enter thì vẫy cái đuôi khoang sọc.',
  fx:k=>k.code==='Enter'?['wag']:[],
  note:'Gấu trúc đỏ lông cam, mặt có mảng trắng, vệt nước mắt nâu, tai viền trắng, tay chân đen, đuôi khoang.',
  /* the red panda's big bushy tail, as long as its body: a fat tube with dark rings and a dark tip */
  tail:(a,d)=>{const P=[[160,214],[214,232],[246,196],[222,138]],w=t=>30-10*Math.abs(t-.55)*1.6;
    const pts=Array.from({length:25},(_,i)=>{const t=i/24;return [...bez(...P,t),w(t)];}),tb=tube(pts);let r='';
    for(const t of [.2,.36,.52,.68,.84]){const [x,y]=bez(...P,t),[x2,y2]=bez(...P,t+.02),n=Math.hypot(x2-x,y2-y),h=w(t)/2-2,px=-(y2-y)/n*h,py=(x2-x)/n*h;
      r+=`M${(x-px).toFixed(1)} ${(y-py).toFixed(1)} L${(x+px).toFixed(1)} ${(y+py).toFixed(1)} `;}
    return `<g class="wag"><path d="${tb.fill}" fill="${a.fur}"/>${S(r,'#8a3414',7)}<path d="${tb.fill}" fill="none" stroke="${a.line}" stroke-width="3" stroke-linejoin="round"/>${d.C(222,138,9,'#5a2410')}</g>`;},
  ears:(a,d)=>both(d.P('M62 82 C54 56 62 34 80 34 C94 38 102 52 104 62Z',a.fur)+d.P('M68 72 C64 54 70 42 80 42 C88 46 94 54 95 60Z',a.fur2,false)+d.P('M74 66 C72 56 76 49 81 49 C86 52 89 57 89 61Z','#3b2418',false)),
  front:(a,d)=>both(d.E(94,82,8,5,a.fur2,false)+d.P('M60 116 Q72 106 88 118 Q86 136 68 140 Q58 130 60 116Z',a.fur2,false)+S('M96 114 Q98 124 104 128','#8a2e10',4))+
    d.E(120,132,24,16,a.fur2)+d.P('M112 122 Q120 117 128 122 Q125 129 120 130 Q115 129 112 122Z','#2a1a12')+`<ellipse cx="118" cy="121" rx="2.6" ry="1.3" fill="#fff" opacity=".7"/>`},
 {id:'luoi',chi:'Con lười',name:'Con lười',fluff:true,fur:'#a89078',fur2:'#efe3cf',line:'#4e3c2c',accent:'#8cc66e',claw:true,head:[106,62,54],eyeY:104,eyeDX:28,mouthY:136,blush:[126,50],iris:'#8a6a3a',
  speed:.12,lift:8,hold:1800,
  how:'Gõ chậm nhất công ty',howLong:'Con lười gõ chậm rì rì bằng móng dài, một phím nghỉ ba nhịp, trên đầu cài lá cây. Deadline ơi cứ từ từ.',
  note:'Con lười nâu xám, mặt kem, vệt mắt nâu kéo dài, mũi đen, miệng lúc nào cũng cười, lông bờm xờm, móng dài.',
  tail:()=>'',ears:()=>'',
  pattern:(a,d)=>S('M96 58 l4 8 M108 54 l2 9 M122 53 l0 9 M134 55 l-2 8 M146 60 l-4 7',shade(a.fur,-.2),2.4),
  front:(a,d)=>d.P('M66 104 C66 78 92 70 120 74 C148 70 174 78 174 104 C174 136 150 150 120 150 C90 150 66 136 66 104Z',a.fur2,false)+
    both(`<path d="M72 100 C80 92 96 94 104 100 C108 106 104 114 96 114 C86 114 76 110 70 106Z" fill="#a08268"/>`)+
    d.E(120,122,9,6,'#3a2a1e')+`<ellipse cx="117" cy="120.5" rx="3" ry="1.5" fill="#fff" opacity=".6"/>`+
    d.P('M136 56 C140 40 156 34 166 38 C162 50 150 58 136 56Z','#8cc66e')+S('M138 55 Q150 46 162 40',a.line,1.4)},
 {id:'voi',chi:'Voi',name:'Voi con',fur:'#aeb9cf',fur2:'#dfe5f0',line:'#454b5e',accent:'#7fb2e8',head:[106,64,54],eyeY:100,eyeDX:33,mouthY:136,mouthDX:-25,blush:[120,54],iris:'#5a80c8',nails:true,tuft:true,
  speed:.3,lift:14,hold:1000,nostrils:[[128,158]],
  how:'Gõ bằng chân, vòi phun nước',howLong:'Voi con gõ bằng hai chân tròn có móng trắng. Gặp Enter thì vòi phun nước, hiện ngôi sao.',
  fx:k=>k.code==='Enter'?['puff','star']:[],
  note:'Voi con xám xanh tròn ủm, tai to tròn hồng bên trong, vòi ngắn thả xuống hơi cong, chỏm tóc trên đầu.',
  tail:(a,d)=>S('M168 204 C184 204 192 214 190 226',a.line,5)+S('M168 204 C184 204 192 214 190 226',a.fur,2.4)+d.P('M186 224 L196 232 L188 234 L184 228Z','#454b5e',false),
  ears:(a,d)=>both(d.P('M74 70 C44 44 6 66 8 106 C10 142 44 152 76 132Z',a.fur)+d.P('M66 80 C46 64 22 80 22 106 C22 130 44 138 66 124Z','#f6c9d0',false)),
  front:(a,d)=>{const P=[[120,102],[120,128],[116,150],[130,154]],pts=Array.from({length:19},(_,i)=>{const t=i/18,q=bez(...P,t);return [q[0],q[1],25-11*t];}),t=tube(pts);
    return `<path d="${t.fill}" fill="${a.fur}"/><path d="${t.edge}" ${st(a.line,3)}/>`+S('M112 128 q8 3 16 0 M113 139 q7 3 14 0',shade(a.fur,-.2),1.6)+
      `<path d="M113 108 q-2 12 0 22" ${st('#fff',2.4)} opacity=".4"/>`;}},
 {id:'tuanloc',chi:'Tuần lộc',name:'Tuần lộc',fur:'#b9783f',fur2:'#f7e6cc',line:'#5a3418',accent:'#d63a30',hoof:'#4a2c18',fluff:true,head:[106,62,54],eyeY:98,eyeDX:29,mouthY:143,blush:[118,52],iris:'#b06a1c',
  speed:.4,lift:16,
  how:'Gõ bằng móng, mũi đỏ sáng rực',howLong:'Tuần lộc gõ bằng hai móng guốc nhỏ, cặp gạc chia nhánh, cái mũi đỏ bóng. Gặp Enter thì hiện ngôi sao.',
  fx:k=>k.code==='Enter'?['star']:[],
  note:'Tuần lộc con: lông nâu, mõm và ngực kem, mũi đỏ tròn bóng, cặp gạc chia nhánh màu ngà, tai hình lá chĩa ngang, đốm trắng trên hông như hươu con, đuôi ngắn mặt dưới trắng, móng guốc sẫm.',
  tail:(a,d)=>d.P('M166 196 C182 182 196 190 188 206Z',a.fur)+d.P('M172 200 C182 192 190 196 186 204Z',a.fur2,false),
  /* antlers: a main beam with two tines on each side; leaf-shaped ears pointing sideways */
  ears:(a,d)=>{const h='M92 62 C86 46 78 30 66 12 M82 42 C90 36 94 28 94 16 M74 28 C64 28 54 24 46 16';
    return both(S(h,a.line,12)+S(h,'#e3c79a',7)+S('M90 58 C85 46 79 34 70 20','#fff',2)+
      d.P('M60 90 C40 76 20 80 14 92 C26 106 46 106 62 100Z',a.fur)+d.P('M54 91 C42 84 30 86 23 92 C32 99 44 99 54 96Z','#f3c1b4',false));},
  pattern:(a,d)=>d.E(120,60,8,12,a.fur2,false),
  body2:(a,d)=>both([[68,186,4],[78,198,3.4],[62,202,3],[76,176,2.6]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff6e6" opacity=".9"/>`).join('')),
  front:(a,d)=>d.E(120,134,27,20,a.fur2)+d.E(120,121,11,9,'#e8463a')+`<ellipse cx="116" cy="117.5" rx="4" ry="2.2" fill="#fff" opacity=".85"/><circle cx="125" cy="124" r="1.4" fill="#fff" opacity=".6"/>`+
    both(d.C(104,140,1.3,shade(a.fur2,-.3),false)+d.C(100,135,1.3,shade(a.fur2,-.3),false))},
 {id:'gian',chi:'Gián',name:'Gián',fur:'#d6a07c',fur2:'#d6a07c',line:'#1f1512',accent:'#9a6748',limb:'#1f1512',armW:[5,4],stick:true,flat:true,blushOn:true,dotEyes:.55,head:[98,66,46],
  eyeY:80,eyeDX:20,mouthY:126,blush:[94,36],
  speed:.7,lift:7,hold:500,
  how:'Gõ nhanh như chạy trốn',howLong:'Gián con đầu to gõ lia lịa bằng hai tay mảnh như que. Gặp Backspace là giật mình, rung cả bàn phím.',
  fx:k=>k.code==='Backspace'?['shake']:k.code==='Enter'?['wag','flap']:[],
  note:'Gián con kiểu hoạt hình dễ thương: đầu to bè ngang màu nâu nhạt, hai mắt chấm nhỏ nằm cao, má hồng, miệng cười bé, hai râu ngắn đậm, thân nâu nhỏ hơn đầu, hai cánh nâu sẫm ôm hai bên và hai cánh lớn xòe ra phía sau, tay chân là que đen.',
  /* two big wings spread out behind the body (they flap on Enter) */
  tail:(a,d)=>both(`<g class="wing">${d.P('M94 152 C56 144 24 168 22 204 C22 230 44 246 74 240 C86 222 92 190 98 160Z','#b9773e')}${S('M88 160 C62 166 42 188 36 214 M90 170 C72 188 62 210 62 232 M92 182 C84 200 80 218 80 234','#6a3a22',1.6)}<ellipse cx="50" cy="190" rx="6" ry="16" fill="#fff" opacity=".3" transform="rotate(24 50 190)"/></g>`),
  /* small oval body, darker wings folded along both sides, two short legs with black feet */
  body:(a,d)=>both(d.P('M88 150 C62 168 58 214 74 240 C86 246 96 240 100 230 C82 208 82 176 100 154Z','#6a3a22'))+
    d.E(120,198,40,46,'#9a6748')+S('M108 240 L108 252 M132 240 L132 252',a.line,6)+both(d.E(105,254,9,5,a.line,false)),
  /* two short thick antennae, the left one longer */
  ears:(a,d)=>`<g class="wag">${S('M108 56 C106 38 100 24 88 12',a.line,6)}</g>`+S('M132 56 C132 46 136 38 142 34',a.line,6),
  front:()=>''},
 {id:'thanlan',chi:'Thằn lằn',name:'Thằn lằn',fur:'#4fb07a',fur2:'#f3efb8',line:'#1f5a40',accent:'#4fb07a',toes:true,armW:[13,8],bodyR:[50,47],collarAt:[158,27],head:[104,58,44],
  /* lizard head: wide and low, eyes bulging at the top corners, a rounded snout */
  headD:'M64 94 C60 72 88 62 120 62 C152 62 180 72 176 94 C172 122 142 152 120 152 C98 152 68 122 64 94Z',
  eyeY:84,eyeDX:38,mouthY:132,blush:[112,50],iris:'#e0a81c',
  speed:.55,lift:10,
  how:'Gõ bằng tay có giác bám',howLong:'Thằn lằn bám phím chắc nịch bằng bàn tay có giác, mắt lồi nhìn quanh, cái đuôi dài cuộn tròn. Gặp Enter thì vẫy đuôi.',
  fx:k=>k.code==='Enter'?['wag']:[],
  note:'Thằn lằn xanh: đầu bè thấp, hai mắt lồi ở hai góc trên đầu, mõm tròn có hai lỗ mũi, bụng vàng nhạt, lưng có đốm sẫm, bàn tay có giác bám, đuôi dài thon cuộn tròn ở đầu mút.',
  /* long tapering tail curled at the tip */
  tail:(a,d)=>{const P=[[160,214],[214,226],[244,196],[226,160]],Q=[[226,160],[214,138],[190,146],[198,164]];
    const pts=[...Array.from({length:17},(_,i)=>{const t=i/16;return [...bez(...P,t),20-9*t];}),...Array.from({length:13},(_,i)=>{const t=(i+1)/13;return [...bez(...Q,t),11-8*t];})],tb=tube(pts);
    return `<g class="wag"><path d="${tb.fill}" fill="${a.fur}"/><path d="${tb.edge}" ${st(a.line,3)}/>${[[196,222],[226,206],[236,184]].map(([x,y])=>d.C(x,y,3,shade(a.fur,-.2),false)).join('')}</g>`;},
  ears:()=>'',
  pattern:(a,d)=>[[120,76],[104,84],[136,84],[120,92]].map(([x,y])=>d.C(x,y,3.4,shade(a.fur,-.18),false)).join('')+d.E(120,146,34,16,a.fur2,false),
  body2:(a,d)=>both([[80,186],[76,202],[84,216]].map(([x,y])=>d.C(x,y,3.6,shade(a.fur,-.2),false)).join('')),
  /* eye bumps sit on the top corners of the head, in front of its outline */
  front:(a,d)=>both(d.C(82,84,16,a.fur))+d.C(114,120,1.6,a.line,false)+d.C(126,120,1.6,a.line,false)},
 {id:'vit',chi:'Vịt',name:'Vịt vàng',fur:'#ffd23f',fur2:'#fff1a8',line:'#a8700c',accent:'#7cc86a',head:[108,62,52],eyeY:100,eyeDX:26,beak:'bill',noArms:true,blush:[120,44],iris:'#c08a10',
  cp:[120,134],peck:true,pivot:150,headLift:10,headHold:160,headSpeed:.6,
  how:'Mổ bằng mỏ dẹt',howLong:'Vịt vàng cài mầm cây trên đầu (đang trend), không có tay, chúi mỏ dẹt mổ từng phím, vừa mổ vừa vỗ cánh.',
  pick:k=>[['H',0]],fx:()=>['flap','peck'],
  note:'Vịt con vàng ươm, mỏ dẹt cam, cài kẹp mầm cây xanh trên đỉnh đầu, hai cánh nhỏ.',
  tail:(a,d)=>d.P('M164 186 C180 180 196 170 204 160 C204 178 192 196 172 204Z',a.fur),
  ears:(a,d)=>S('M120 60 L120 40','#4e8a30',3.4)+d.P('M120 42 C112 28 96 28 92 34 C98 44 112 46 120 42Z','#7cc86a')+d.P('M120 42 C128 26 146 24 150 32 C144 42 128 46 120 42Z','#7cc86a'),
  detail:(a,d)=>both(`<g class="wing">${d.P('M70 166 C46 172 38 200 52 214 C62 210 74 196 80 178Z',shade(a.fur,-.06))}${S('M52 198 Q60 196 66 188 M56 208 Q64 204 70 196',shade(a.fur,-.3),2)}</g>`),
  front:()=>''},
 /* AQ: a hand-drawn doodle man (own drawing in the stick-figure comic style): white round head, heavy lids, a long flat
    mouth. One arm types, the other stays up with one finger raised. */
 {id:'aq',chi:'Tác giả',name:'AQ',fur:'#ffffff',fur2:'#ffffff',line:'#111111',accent:'#5e87a0',armW:[11,10],flat:true,lidEyes:true,lineMouth:true,iris:'#111111',head:[92,56,60],
  eyeY:88,eyeDX:26,mouthY:124,blush:[108,40],fist:true,noCollar:true,
  speed:.5,
  how:'Tác giả. Không phải thú cưng',howLong:'AQ là tác giả của KeyZoo: đẹp trai, cá tính, bất cần, nói câu nào móc họng câu đó. Hai tay gõ phím, mặt lúc nào cũng nhếch mép.',
  fx:k=>k.code==='Enter'?['shake']:[],
  note:'Người que vẽ tay kiểu truyện tranh chế: đầu tròn trắng viền đen dày, mí mắt sụp, miệng ngang dài, một đường má. Tay trái giơ lên với một ngón tay.',
  /* the raised arm: a white tube with a fist and one finger up (drawn outline first, fill on top, so it reads as one arm) */
  /* a lean body: square shoulders, narrow waist */
  tail:()=>'',
  body:(a,d)=>`<path d="M102 140 Q80 146 73 168 Q88 188 94 258 L146 258 Q152 188 167 168 Q160 146 138 140Z" fill="${a.fur}" stroke="${a.line}" stroke-width="5" stroke-linejoin="round"/>`,
  /* hair behind the head: the lock that stands up, and the top of the hair */
  ears:(a,d)=>`<path d="M74 62 Q72 28 120 24 Q166 26 170 64 Q150 34 120 36 Q92 36 74 62Z" fill="#17141a" stroke="#17141a" stroke-width="4" stroke-linejoin="round"/>`+
    `<path d="M124 30 Q116 4 136 -2 Q130 10 138 18 Q142 6 152 6 Q144 18 148 32Z" fill="#17141a" stroke="#17141a" stroke-width="3" stroke-linejoin="round"/>`,
  /* on the head: the fringe swept to one side, the scar with its stitch marks, stubble on the lip and chin */
  pattern:(a,d)=>`<path d="M58 78 Q62 30 120 26 Q176 28 184 82 Q172 56 146 50 Q116 44 92 54 Q72 62 58 78Z" fill="#17141a"/>`+
    S('M96 58 Q101 66 98 76','#d9566a',2.8)+S('M93 62 l7 -2 M95 69 l7 -1','#d9566a',1.8)+
    [[104,134],[112,137],[120,138],[128,137],[136,134],[108,142],[116,145],[124,145],[132,142],[120,150],[112,150],[128,150],[106,116],[134,114]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.2" fill="#4a4550" opacity=".75"/>`).join(''),
  /* eyebrows: one flat and low, the other cocked */
  front:(a,d)=>S('M78 70 L104 72',a.line,5.5)+S('M132 70 Q146 58 160 66',a.line,5.5)}
];

/* ---- extra detail for every animal: ears2 = inside the ears, more = on the face (under the eyes/mouth),
   body2 = on the body; tuft = fur tuft on the head; chest = fluffy chest ---- */
const XTRA={
 ty:{tuft:true,chest:true,ears2:(a,d)=>both(S('M56 50 Q62 58 60 70 M68 48 Q72 56 70 66','#e58fa7',1.5)),
   more:(a,d)=>S('M112 62 q8 -5 16 0',shade(a.fur,-.18),1.8)+both(d.C(92,84,2,shade(a.fur,-.15),false))},
 suu:{ears2:(a,d)=>both(S('M40 46 l4 -3 M34 36 l4 -2',shade('#efe3c4',-.25),1.4)),
   more:(a,d)=>S('M112 72 q8 -7 16 0 q-8 4 -7 10',shade(a.fur,-.28),2.2)+both(S('M86 126 q4 7 2 14',shade(a.fur2,-.3),1.8))+`<ellipse cx="110" cy="124" rx="7" ry="2.2" fill="#fff" opacity=".45"/>`,
   body2:(a,d)=>S('M88 172 q32 10 64 0 M94 182 q26 7 52 0',shade(a.fur,-.22),2)},
 dan:{armMarks:{c:'#4a2a14',w:14,dash:'3.5 9',off:-6},tuft:true,chest:true,ears2:(a,d)=>both(S('M54 50 Q58 42 68 40','#4a2a14',3.4)),
   more:(a,d)=>both(S('M96 132 L74 128 M96 138 L72 142',a.line,1.6)+S('M60 128 L70 126 M62 138 L72 134','#4a2a14',3.6))},
 mao:{armMarks:{c:'#f2a356',w:14,dash:'0 14 12 100',off:0},tuft:true,tuftColor:'#f2a356',chest:true,ears2:(a,d)=>S('M176 50 l-6 8 M182 56 l-8 6','#fff',1.4),
   more:(a,d)=>`<ellipse cx="117.5" cy="119.5" rx="2.4" ry="1.1" fill="#fff" opacity=".8"/>`+both(d.C(102,128,1.3,a.line,false)+d.C(98,124,1.3,a.line,false))},
 thin:{armMarks:{c:'#4fb488',w:4,dash:'.1 7',off:-3,round:true},more:(a,d)=>both(d.P('M80 84 L90 78 L96 88Z','#ec6a4f')+d.P('M92 80 L102 76 L104 86Z','#ec6a4f')+S('M60 112 q6 4 12 0',shade(a.fur,-.2),1.6)),
   body2:(a,d)=>[[78,176],[162,176],[70,190],[170,190]].map(([x,y])=>`<path d="M${x-5} ${y} Q${x} ${y+5} ${x+5} ${y}" ${st(shade(a.fur,-.2),1.8)}/>`).join('')},
 ty2:{},
 ngo:{more:(a,d)=>both(S('M82 92 l-7 -4 M85 88 l-5 -6',a.line,1.8))+both(S('M100 140 q4 5 10 5',shade(a.fur2,-.3),1.6))+`<ellipse cx="114" cy="126" rx="8" ry="2.4" fill="#fff" opacity=".4"/>`,
   body2:(a,d)=>S('M92 172 q28 8 56 0',shade(a.fur,-.2),2)},
 mui:{more:(a,d)=>both(S('M82 94 l-6 -4 M85 90 l-4 -6',a.line,1.6)),
   body2:(a,d)=>[[84,172,7],[100,180,6],[140,180,6],[156,172,7],[120,186,5]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fffaf0" stroke="${shade(a.fur,-.2)}" stroke-width="1.6"/>`).join('')},
 than:{chest:true,chestColor:'#f7d2b2',more:(a,d)=>both(S('M86 84 q8 -5 16 -1',a.line,2.4))+S('M112 140 q8 4 16 0',shade(a.fur2,-.25),1.6)},
 dau:{ears2:(a,d)=>`<ellipse cx="114" cy="44" rx="4.5" ry="2" fill="#fff" opacity=".6"/>`,
   body2:(a,d)=>[[100,174],[120,172],[140,174],[110,186],[130,186],[90,188],[150,188]].map(([x,y])=>`<path d="M${x-7} ${y} Q${x} ${y+7} ${x+7} ${y}" ${st(shade(a.fur,-.16),1.8)}/>`).join('')},
 tuat:{chest:true,chestColor:'#fff6e8'},
 hoi:{more:(a,d)=>`<ellipse cx="113" cy="121" rx="5" ry="2" fill="#fff" opacity=".55"/>`+both([[92,128],[86,122],[96,120]].map(([x,y])=>d.C(x,y,1.2,shade(a.fur,-.25),false)).join('')),
   body2:(a,d)=>d.E(154,180,9,5,shade(a.fur,-.12),false)+d.E(86,186,6,4,shade(a.fur,-.12),false)},
 panda:{},
 capy:{},
 tho:{tuft:true,chest:true,ears2:(a,d)=>both(`<g transform="rotate(-12 92 46)">${S('M92 26 L92 66',shade('#f7b7c5',-.15),1.6)}</g>`)},
 cao:{tuft:true,chest:true,more:(a,d)=>both(d.C(104,136,1.3,a.line,false)+d.C(100,132,1.3,a.line,false)+S('M64 116 l-6 4 M66 124 l-7 2',a.fur2,2.4))},
 canhcut:{more:(a,d)=>both(`<path d="M86 88 Q96 82 106 86" ${st(shade(a.fur2,-.12),2)}/>`),
   body2:(a,d)=>`<path d="M100 176 Q120 168 140 176 Q132 186 120 186 Q108 186 100 176Z" fill="#ffe48a" opacity=".55"/>`+both(S('M60 196 q6 -4 12 -2 M58 206 q6 -4 12 -2',shade(a.fur,.25),1.6))},
 ech:{armMarks:{c:'#5aa84a',w:5,dash:'.1 10',off:-4,round:true},more:(a,d)=>S('M96 132 Q120 146 144 132',shade(a.fur,-.3),1.6)+both(`<ellipse cx="78" cy="66" rx="4" ry="2.4" fill="#fff" opacity=".6"/>`),
   body2:(a,d)=>[[80,178],[160,176],[92,190],[150,190]].map(([x,y])=>d.C(x,y,4,shade(a.fur,-.15),false)).join('')},
 thantai:{more:(a,d)=>`<ellipse cx="117.5" cy="119.5" rx="2.2" ry="1" fill="#fff" opacity=".8"/>`,
   body2:(a,d)=>d.C(152,190,7,'#f2c14e')+`<rect x="149.8" y="187.8" width="4.4" height="4.4" fill="${shade('#f2c14e',-.45)}"/>`},
 raica:{tuft:true,chest:true,more:(a,d)=>both(S('M82 132 l-10 -2',a.line,1.2))+S('M114 142 q6 3 12 0',a.line,1.6)},
 hama:{more:(a,d)=>`<path d="M152 62 q4 6 0 8 q-4 -2 0 -8Z" fill="#bfe6ff" stroke="#7cc6ff" stroke-width="1.2"/>`},
 gautrucdo:{tuft:true,more:(a,d)=>both(d.C(106,136,1.3,a.line,false)+d.C(102,132,1.3,a.line,false))},
 luoi:{chest:true,chestColor:'#cdb89e',more:(a,d)=>S('M112 142 q8 3 16 0',shade(a.fur2,-.3),1.4),
   body2:(a,d)=>S('M74 172 q4 8 0 14 M84 178 q4 6 1 12 M166 172 q-4 8 0 14 M156 178 q-4 6 -1 12',shade(a.fur,-.25),2)},
 voi:{},
 tuanloc:{chest:true,chestColor:'#f7e6cc'},
 vit:{ears2:(a,d)=>S('M108 58 C104 50 108 46 112 50 M130 58 C134 50 132 46 128 50',a.fur,4),
   body2:(a,d)=>[[100,176],[120,174],[140,176],[110,186],[130,186]].map(([x,y])=>`<path d="M${x-7} ${y} Q${x} ${y+6} ${x+7} ${y}" ${st(shade(a.fur,-.16),1.8)}/>`).join('')},
};
for(const a of A)Object.assign(a,XTRA[a.id]||{});

function rig(a){
  const E={};
  if(!a.noArms) for(const s of a.oneArm?[a.oneArm]:['L','R']) E[s]={kind:'arm',home:HOME[s],lift:a.lift||(a.hoof?18:9),speed:a.speed||.35,hold:a.hold||900};
  if(a.cp) E.H={kind:'head',home:[a.cp[0]+10,a.cp[1]],lift:a.headLift||10,speed:a.headSpeed||.45,hold:a.headHold||250,peck:a.peck,pivot:a.pivot};
  if(a.tailFx) E.T={kind:'tail',...a.tailFx,lift:a.lift||8,speed:.4,hold:a.hold||650};
  return E;
}
const pickOf=a=>a.pick||(k=>[[side(k),0]]);

function pawShape(a){
  if(a.fist) return `<ellipse rx="12" ry="10" fill="${a.fur}" stroke="${a.line}" stroke-width="4"/>`+S('M-6 -3 q6 -5 12 0',a.line,2); // doodle fist (AQ)
  /* insect foot: a little two-pronged hook */
  if(a.stick) return S('M0 -2 L0 5 M0 5 L-5 9 M0 5 L5 9',a.line,5)+S('M0 -2 L0 5 M0 5 L-5 9 M0 5 L5 9',a.limb||a.fur,2.2);
  if(a.wings) return `<ellipse rx="15" ry="9.5" fill="${a.fur}" stroke="${a.line}" stroke-width="3"/>`+S('M-9 -2 L-4 6 M-2 -4 L3 6 M5 -3 L9 4',shade(a.fur,-.3),1.8);
  let s=`<ellipse rx="13" ry="9.5" fill="${a.sock||a.limb||a.fur}" stroke="${a.line}" stroke-width="3"/>`;
  if(a.hoof) return s+`<path d="M-12 1 Q0 14 12 1 Q6 8 0 8 Q-6 8 -12 1Z" fill="${a.hoof}"/>`+S('M0 3 L0 9',a.line,1.8);
  /* frog: three round sticky finger pads on the front edge */
  if(a.toes) return s+[-7,0,7].map(x=>`<circle cx="${x}" cy="6.5" r="3.4" fill="${shade(a.fur,.25)}" stroke="${a.line}" stroke-width="1.6"/>`).join('');
  if(a.nails) return s+[-6.5,0,6.5].map(x=>`<ellipse cx="${x}" cy="5.8" rx="2.8" ry="2.2" fill="#fffaf0" stroke="${a.line}" stroke-width="1.2"/>`).join('');
  if(a.claw) return s+[-6,0,6].map(x=>`<path d="M${x-2} 6 L${x} 11 L${x+2} 6Z" fill="#fff" stroke="${a.line}" stroke-width="1.2"/>`).join('');
  return s+[[-6,-1.5],[0,-3.4],[6,-1.5]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.2" fill="#f4a6b8"/>`).join('')+`<ellipse cx="0" cy="3.2" rx="4.6" ry="3" fill="#f4a6b8"/>`;
}
/* an arm is a tapering tube from the shoulder to the paw (thick where it leaves the body, like a real front leg),
   open at the shoulder so it reads as part of the body; main.js redraws it every frame with armTube() */
function armTube(s,[px,py],a){const [sx,sy]=SH[s],c=armC(s,[px,py]),pts=[],[w0,w1]=a&&a.armW||[25,15];
  for(let i=0;i<=12;i++){const t=i/12,u=1-t;pts.push([u*u*sx+2*u*t*c[0]+t*t*px,u*u*sy+2*u*t*c[1]+t*t*py,w0+(w1-w0)*t]);}
  return tube(pts);}
function armSvg(a,s,p){const d=armD(s,p),t=armTube(s,p,a),f=a.limb||a.fur,[sx,sy]=SH[s];
  return `<g class="eff" data-e="${s}"><circle cx="${sx}" cy="${sy}" r="${(a.armW?a.armW[0]:25)/2}" fill="${f}"/><path class="at" d="${t.fill}" fill="${f}"/><path class="ate" d="${t.edge}" ${st(a.line,3)}/>`+
    `${a.stick?`<path class="ah" d="${d}" stroke="none" fill="none"/>`:`<path class="ah" d="${d}" transform="translate(-3 -2)" ${st(shade(f,.4),3.6)} opacity=".5"/>`}${armMarks(a,d)}`+
    `<g class="pw" transform="translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})">${a.stick?'':'<ellipse cx="0" cy="7" rx="11" ry="3" fill="#000" opacity=".2"/>'}<g transform="scale(.88)">${pawShape(a)}</g></g></g>`;}
/* stripes (tiger) or spots (frog, dragon) along an arm: a dashed stroke on the arm path, so it follows the arm as it moves */
function armMarks(a,d){const m=a.armMarks;if(!m)return '';
  return `<path class="as" d="${d}" fill="none" stroke="${typeof m.c==='function'?m.c(a):m.c}" stroke-width="${m.w}" stroke-dasharray="${m.dash}" stroke-dashoffset="${m.off||0}" stroke-linecap="${m.round?'round':'butt'}"/>`;}
function tailSvg(a,e,p){
  if(e.taper){const t=tube(taperPts(e,p));return `<g class="eff" data-e="T"><path class="tf" d="${t.fill}" fill="${a.fur}"/><path class="te" d="${t.edge}" ${st(a.line,3)}/></g>`;}
  const d=tailD(e.base,p);return `<g class="eff" data-e="T"><path class="ao" d="${d}" ${st(a.line,e.w+5)}/><path class="af" d="${d}" ${st(a.fur,e.w)}/><path class="ah" d="${d}" transform="translate(-1.2 -1.6)" ${st(shade(a.fur,.45),Math.max(1.6,e.w*.3))} opacity=".55"/></g>`;}

function eye(x,y,ex,a){
  const s=w=>st(EYE,w),ir=a.iris||'#7a68c8';
  /* sparkling eye, the way KuroCat draws its cats' eyes: the whole eye is a bright iris (darker at the top, lighter
     below), a large dark oval pupil in the middle, and two catchlights (big top-left, small bottom-right) */
  const gid='e'+(++uid);
  const base=`<linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(ir,.05)}"/><stop offset=".5" stop-color="${shade(ir,.38)}"/><stop offset="1" stop-color="${shade(ir,.72)}"/></linearGradient>`+
    `<ellipse cx="${x}" cy="${y}" rx="10.5" ry="12.5" fill="url(#${gid})" stroke="${EYE}" stroke-width="2.2"/>`+
    `<ellipse cx="${x}" cy="${y+.5}" rx="6" ry="8.4" fill="#0e0e10"/>`+
    `<circle cx="${x-3.6}" cy="${y-4.2}" r="3.1" fill="#fff"/><circle cx="${x+3.2}" cy="${y+4}" r="1.6" fill="#fff" opacity=".85"/>`;
  /* heavy-lidded doodle eyes (AQ): a white ball, a dot looking at you, a thick flat lid across the top */
  if(a.lidEyes&&!['blink','happy','sleepy','love'].includes(ex))return `<circle cx="${x}" cy="${y+3}" r="13" fill="#fff" stroke="${EYE}" stroke-width="3"/><circle cx="${x+(ex==='surprised'?0:5)}" cy="${y+6}" r="${ex==='surprised'?2.4:3.8}" fill="${EYE}"/>`+
    (ex==='surprised'?'':`<rect x="${x-15}" y="${y-13}" width="30" height="${ex==='grumpy'?15:11}" fill="${a.fur}"/><path d="M${x-15} ${y-1+(ex==='grumpy'?4:0)} L${x+15} ${y-3+(ex==='grumpy'?4:0)}" ${s(5)}/>`)+
    (ex==='cry'?`<path d="M${x} ${y+16} Q${x-3} ${y+28} ${x+1} ${y+40}" ${st('#7cc6ff',5)} opacity=".85"/>`:'');
  /* calm, half-closed eyes (capybara) for the resting and typing faces */
  if(a.calmEyes&&(ex==='idle'||ex==='focus'))return `<path d="M${x-6} ${y} L${x+6} ${y}" ${s(3.8)}/>`; // calm: eyes are two flat dashes
  /* plain black eye with one highlight (penguin) */
  if(a.dotEyes&&!['blink','happy','shy','sleepy','grumpy','surprised','love','thirsty','strain','stiff'].includes(ex))
    {const k=a.dotEyes===true?1:a.dotEyes;return `<ellipse cx="${x}" cy="${y}" rx="${7*k}" ry="${9*k}" fill="${EYE}"/>`+(k>.7?`<circle cx="${x+2.2}" cy="${y-3.2}" r="2.6" fill="#fff"/>`:'')+
      (ex==='cry'?`<path d="M${x} ${y+9} Q${x-3} ${y+22} ${x+1} ${y+34}" ${st('#7cc6ff',5)} opacity=".85"/>`:'');}
  switch(ex){
    case 'blink': return `<path d="M${x-9} ${y} Q${x} ${y+6} ${x+9} ${y}" ${s(3.4)}/>`;
    case 'happy': return `<path d="M${x-9} ${y+3} Q${x} ${y-9} ${x+9} ${y+3}" ${s(3.6)}/>`;
    case 'shy': { const k=x<120?1:-1; return `<path d="M${x-8*k} ${y-7} L${x+6*k} ${y} L${x-8*k} ${y+7}" ${s(3.6)}/>`; }
    case 'sleepy': return `<path d="M${x-9} ${y+2} Q${x} ${y+5} ${x+9} ${y+2}" ${s(3.6)}/><path d="M${x-8} ${y+5} l-2 3 M${x} ${y+6} l0 3.4 M${x+8} ${y+5} l2 3" ${s(1.6)}/>`;
    case 'grumpy': { const k=x<120?1:-1; return `<ellipse cx="${x}" cy="${y+3}" rx="8.5" ry="7" fill="${EYE}"/><circle cx="${x+2.5}" cy="${y+3}" r="2" fill="#fff"/><path d="M${x-9} ${y-3} L${x+9} ${y-3}" ${st(a.fur,5)}/><path d="M${x-12*k} ${y-14} L${x+8*k} ${y-7}" ${s(3.6)}/>`; }
    case 'surprised': return `<circle cx="${x}" cy="${y}" r="11" fill="#fff" stroke="${EYE}" stroke-width="3"/><circle cx="${x}" cy="${y}" r="4.5" fill="${EYE}"/><circle cx="${x+1.5}" cy="${y-1.5}" r="1.3" fill="#fff"/>`;
    case 'love': return `<path d="M${x} ${y+9} C${x-14} ${y} ${x-11} ${y-12} ${x} ${y-5} C${x+11} ${y-12} ${x+14} ${y} ${x} ${y+9}Z" fill="#ff4f74" stroke="${EYE}" stroke-width="2"/><circle cx="${x-4}" cy="${y-3}" r="2" fill="#fff" opacity=".8"/>`;
    case 'cry': return base+`<path d="M${x-9} ${y+6} Q${x} ${y+12} ${x+9} ${y+6}" ${st('#9fd8ff',3)} opacity=".9"/><path d="M${x} ${y+11} Q${x-3} ${y+24} ${x+1} ${y+36}" ${st('#7cc6ff',5)} opacity=".85"/>`;
    /* droopy, half-closed lids */
    case 'thirsty': return `<path d="M${x-10} ${y-1} L${x+10} ${y-1}" ${s(3.4)}/><path d="M${x-8} ${y} Q${x} ${y+9} ${x+8} ${y}Z" fill="${EYE}"/><circle cx="${x+2}" cy="${y+3}" r="1.4" fill="#fff"/>`;
    /* bloodshot and spinning: white eye, red veins, spiral pupil that turns (class "spin") */
    case 'strain': return `<circle cx="${x}" cy="${y}" r="11.5" fill="#fff" stroke="${EYE}" stroke-width="2.6"/>`+
      [[-1,-.2],[1,.3],[-.5,1],[.6,-1]].map(([a,b])=>`<path d="M${x+a*11} ${y+b*9} q${-a*3} ${-b*1} ${-a*5} ${-b*4} q${-a*1} ${b*2} ${-a*3} ${-b*1}" ${st('#e8463a',1.3)}/>`).join('')+
      `<g class="spin"><path d="M${x} ${y} m-1 0 a1 1 0 1 1 2 0 a2.5 2.5 0 1 1 -5 0 a4 4 0 1 1 8 0 a5.5 5.5 0 1 1 -11 0" ${st(EYE,1.9)}/></g>`;
    /* squeezed shut in pain */
    case 'stiff': { const k=x<120?1:-1; return `<path d="M${x-8*k} ${y-6} L${x+6*k} ${y+1} L${x-8*k} ${y+7}" ${s(3.8)}/><path d="M${x-9*k} ${y-11} L${x+7*k} ${y-6}" ${s(3)}/>`; }
    case 'focus': return `<g transform="translate(${x} ${y+3}) scale(.9) translate(${-x} ${-y})">${base}</g>`; // looking down at the keys
    default: return base;
  }
}
function mouth(a,ex,d){
  const x=120,y=a.mouthY||130,l=a.line;
  /* AQ: one long flat line and a cheek fold; it only opens for the big feelings */
  if(a.lineMouth&&!['happy','surprised','cry','love'].includes(ex))return S(`M${x-24} ${y+2} Q${x} ${y+7} ${x+24} ${y-5}`,l,3.6)+S(`M${x+24} ${y-11} q5 6 1 12`,l,2.6);   // one corner pulled up
  /* duck: wide flat bill */
  if(a.beak==='bill'){
    const open=['happy','surprised','cry','love'].includes(ex);
    return open?`<path d="M102 122 Q120 140 138 122Z" fill="#c2384f"/>`+d.P('M100 124 Q120 146 140 124 Q132 136 120 138 Q108 136 100 124Z','#f59a2e')+d.P('M98 116 Q120 104 142 116 Q140 124 120 124 Q100 124 98 116Z','#f59a2e')
               :d.P('M98 118 Q120 106 142 118 Q144 130 120 132 Q96 130 98 118Z','#f59a2e')+d.C(113,115,1.4,l,false)+d.C(127,115,1.4,l,false)+S('M102 124 Q120 128 138 124',l,1.6);
  }
  if(a.beak==='small'){
    const open=['happy','surprised','cry','love'].includes(ex);
    return open?`<path d="M112 120 L128 120 L120 132Z" fill="#c2384f"/>`+d.P('M112 123 L128 123 L120 132Z','#f59a2e')+d.P('M110 114 Q120 110 130 114 L120 123 Z','#f59a2e')
               :d.P('M110 115 Q120 110 130 115 L120 130 Z','#f59a2e')+S('M114 121 L126 121',l,1.4);
  }
  if(a.beak){
    const open=['happy','surprised','cry','love'].includes(ex);
    const wattle=y=>a.noWattle?'':d.E(120,y,7,10,'#e8463a');
    return open? wattle(150)+`<path d="M110 126 L130 126 L120 142Z" fill="#c2384f"/>`+d.P('M110 130 L130 130 L120 142Z','#f59a2e')+d.P('M106 118 Q120 112 134 118 L120 130 Z','#f59a2e')
               : wattle(146)+d.P('M106 118 Q120 112 134 118 L120 136 Z','#f59a2e')+S('M112 126 L128 126',l,2)+`<ellipse cx="114" cy="119" rx="3" ry="1.4" fill="#fff" opacity=".6"/>`;
  }
  const w='M110 '+(y-2)+` Q115 ${y+5} 120 ${y-1} Q125 ${y+5} 130 ${y-2}`;
  const tongue=a.tongue?S(`M120 ${y+3} L120 ${y+14} M120 ${y+14} L115 ${y+20} M120 ${y+14} L125 ${y+20}`,'#e8465c',3):'';
  switch(ex){
    case 'happy': return d.P(`M${x-11} ${y-3} Q${x} ${y+16} ${x+11} ${y-3} Z`,'#c2384f')+`<ellipse cx="${x}" cy="${y+6}" rx="5" ry="3.2" fill="#ff8da0"/>`;
    case 'shy': return S(`M${x-7} ${y} Q${x-3.5} ${y-3} ${x} ${y} Q${x+3.5} ${y+3} ${x+7} ${y}`,l,2.6);
    case 'sleepy': return `<circle cx="${x}" cy="${y+1}" r="3.4" fill="${l}"/>`;
    case 'grumpy': return S(`M${x-8} ${y+3} Q${x} ${y-4} ${x+8} ${y+3}`,l,2.8);
    case 'surprised': return `<ellipse cx="${x}" cy="${y+2}" rx="6" ry="8" fill="${l}"/><ellipse cx="${x}" cy="${y+6}" rx="3.5" ry="2.5" fill="#ff8da0"/>`;
    case 'love': return S(`M${x-9} ${y-2} Q${x} ${y+8} ${x+9} ${y-2}`,l,2.8)+(a.tongueHappy?`<ellipse cx="${x}" cy="${y+7}" rx="5" ry="6" fill="#ff7f97"/>`:'');
    case 'cry': return S(`M${x-9} ${y+4} Q${x-4.5} ${y-3} ${x} ${y+2} Q${x+4.5} ${y-3} ${x+9} ${y+4}`,l,2.8);
    /* panting, tongue hanging out */
    case 'thirsty': return d.P(`M${x-9} ${y-2} Q${x} ${y+9} ${x+9} ${y-2} Z`,'#7a2a3a')+`<path d="M${x-4.5} ${y+1} L${x-4.5} ${y+11} Q${x} ${y+16} ${x+4.5} ${y+11} L${x+4.5} ${y+1}Z" fill="#ff7f97" stroke="${l}" stroke-width="1.8"/>`+S(`M${x} ${y+4} L${x} ${y+10}`,'#e05a75',1.2);
    case 'strain': return S(`M${x-9} ${y+2} q3 -4 6 0 q3 4 6 0 q3 -4 6 0`,l,2.6);
    /* gritted teeth */
    case 'stiff': return `<rect x="${x-9}" y="${y-3}" width="18" height="8" rx="3" fill="#fff" stroke="${l}" stroke-width="2.2"/>`+S(`M${x-9} ${y+1} L${x+9} ${y+1} M${x-3} ${y-3} L${x-3} ${y+5} M${x+3} ${y-3} L${x+3} ${y+5}`,l,1.2);
    case 'focus': if(a.wideMouth)return S(`M${x-27} ${y-5} Q${x-14} ${y+9} ${x} ${y} Q${x+14} ${y+9} ${x+27} ${y-5}`,l,3)+tongue;
      return a.vMouth?S(`M${x} ${y-6} L${x-6} ${y} M${x} ${y-6} L${x+6} ${y}`,l,3):S(w,l,2.6)+(a.tongue?tongue:`<ellipse cx="${x+4}" cy="${y+5}" rx="3.6" ry="4.4" fill="#ff8da0"/>`);
    default: if(a.wideMouth)return S(`M${x-27} ${y-5} Q${x-14} ${y+9} ${x} ${y} Q${x+14} ${y+9} ${x+27} ${y-5}`,l,3)+(ex==='idle'?tongue:'');
      return a.vMouth?S(`M${x} ${y-6} L${x-6} ${y} M${x} ${y-6} L${x+6} ${y}`,l,3):S(w,l,2.6)+(ex==='idle'&&a.tongue?tongue:'');
  }
}
function extras(ex,a){
  const l=a.line;
  switch(ex){
    case 'sleepy': return `<g font-family="Baloo 2, sans-serif" font-weight="800" fill="${l}"><text x="176" y="62" font-size="16">z</text><text x="188" y="46" font-size="22">Z</text><text x="204" y="28" font-size="14">z</text></g><circle cx="140" cy="${(a.mouthY||130)-6}" r="7" fill="#bfe6ff" opacity=".75" stroke="#7cc6ff" stroke-width="1.5"/><circle cx="138" cy="${(a.mouthY||130)-8}" r="2" fill="#fff"/>`;
    case 'grumpy': return S('M178 42 Q184 50 190 42 M196 48 Q188 54 196 60 M190 66 Q184 58 178 66 M172 60 Q180 54 172 48','#e8463a',3.5);
    case 'surprised': return `<g fill="#e8463a"><rect x="186" y="28" width="6" height="20" rx="3"/><circle cx="189" cy="55" r="3.5"/><rect x="200" y="34" width="6" height="16" rx="3"/><circle cx="203" cy="57" r="3.2"/></g>`+S('M42 50 l8 6 M36 64 l10 2 M48 38 l4 8','#f2b632',3);
    case 'love': return [[186,46,1],[204,70,.7],[44,52,.6]].map(([x,y,s])=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0 9 C-14 0 -11 -12 0 -5 C11 -12 14 0 0 9Z" fill="#ff4f74"/>`).join('');
    case 'happy': return S('M190 40 L190 56 M182 48 L198 48 M206 66 L206 76 M201 71 L211 71 M44 44 L44 54 M39 49 L49 49','#f2b632',3);
    case 'shy': return `<path d="M184 70 Q190 82 184 86 Q178 82 184 70Z" fill="#9fd8ff" stroke="#5aa9d6" stroke-width="1.5"/>`;
    /* sweat drops and heat waves */
    case 'thirsty': return `<g fill="#9fd8ff" stroke="#5aa9d6" stroke-width="1.5"><path d="M182 74 Q188 86 182 90 Q176 86 182 74Z"/><path d="M52 96 Q57 106 52 110 Q47 106 52 96Z"/></g>`+
      S('M176 34 q4 -5 0 -10 q-4 -5 0 -10 M190 40 q4 -5 0 -10 q-4 -5 0 -10 M50 46 q4 -5 0 -10 q-4 -5 0 -10','#f2a356',2.6);
    /* dizzy stars circling above the head (class "spin") */
    case 'strain': return `<g class="orbit">${[[96,30],[144,30],[120,18]].map(([x,y])=>`<path transform="translate(${x} ${y})" d="M0 -6 L1.8 -1.8 L6 0 L1.8 1.8 L0 6 L-1.8 1.8 L-6 0 L-1.8 -1.8Z" fill="#f2c14e" stroke="#c98a1e" stroke-width="1"/>`).join('')}</g>`;
    /* aching back: little lightning bolts at the shoulders + sweat */
    case 'stiff': return S('M44 150 l8 -6 l-4 -2 l8 -6 M196 150 l-8 -6 l4 -2 l-8 -6','#f2b632',3)+`<path d="M184 70 Q190 82 184 86 Q178 82 184 70Z" fill="#9fd8ff" stroke="#5aa9d6" stroke-width="1.5"/>`;
    case 'cry': return `<path d="M60 150 q4 -6 8 0 q-4 6 -8 0z M176 152 q4 -6 8 0 q-4 6 -8 0z" fill="#9fd8ff"/>`;
    default: return '';
  }
}
/* shade on the side away from the light (top-left): the shape minus itself shifted up-left; use inside a clip of the shape */
function crescent(cx,cy,rx,ry,fur){const e=(x,y)=>`M${x-rx} ${y} a${rx} ${ry} 0 1 0 ${2*rx} 0 a${rx} ${ry} 0 1 0 ${-2*rx} 0Z`;
  return `<path d="${e(cx,cy)} ${e(cx-rx*.16,cy-ry*.2)}" fill-rule="evenodd" fill="${shade(fur,-.5)}" opacity=".17"/>`;}
/* hind feet under the body, seen only in full-body mode */
function feet(a,d){
  if(a.id==='ty2'||a.stick)return ''; // the snake lies on the desk; an insect's legs are drawn with its body
  const k=shade(a.limb||a.fur,-.3);
  if(a.beak||a.noArms&&a.peck)return both(`<path d="M92 232 l-9 9 M96 232 l0 12 M100 232 l9 9" ${st(a.line,6)}/><path d="M92 232 l-9 9 M96 232 l0 12 M100 232 l9 9" ${st('#f59a2e',3.2)}/>`);
  const foot=x=>`<ellipse cx="${x}" cy="238" rx="17" ry="9.5" fill="${a.foot||a.limb||a.fur}" stroke="${a.line}" stroke-width="3"/>`+
    (a.hoof?`<path d="M${x-15} 241 Q${x} 252 ${x+15} 241 Q${x+8} 247.5 ${x} 247.5 Q${x-8} 247.5 ${x-15} 241Z" fill="${a.hoof}"/>`:
     a.nails?[-7,0,7].map(t=>`<ellipse cx="${x+t}" cy="243" rx="3" ry="2.3" fill="#fffaf0" stroke="${a.line}" stroke-width="1.2"/>`).join(''):
     S(`M${x-5} 241 l0 5 M${x+5} 241 l0 5`,k,1.8))+`<ellipse cx="${x-5}" cy="234.5" rx="6" ry="2.2" fill="#fff" opacity=".35"/>`;
  return foot(72)+foot(168);
}
/* a little tuft of fur sticking up from the top of the head (drawn behind the head) */
function tuft(a){const [hy,,hry]=a.head,t=hy-hry,c=a.tuftColor||a.fur;
  return `<path d="M108 ${t+8} C108 ${t-2} 112 ${t-8} 116 ${t-12} C116 ${t-4} 118 ${t} 121 ${t+1} C121 ${t-6} 126 ${t-12} 132 ${t-14} C129 ${t-6} 130 ${t+2} 134 ${t+9}Z" fill="${c}" stroke="${a.line}" stroke-width="3" stroke-linejoin="round"/>`;}
/* fluffy chest under the collar, and a few fur marks on the flanks */
function chestFluff(a){const c=a.chestColor||a.fur2,k=shade(a.fur,-.25);
  return `<path d="M94 172 Q100 186 108 178 Q114 192 120 180 Q126 192 132 178 Q140 186 146 172 Q120 164 94 172Z" fill="${c}"/>`+
    S('M68 182 q-3 5 0 10 M74 176 q-3 4 -1 8 M172 182 q3 5 0 10 M166 176 q3 4 1 8',k,2);}
function fluff(a,outlineOnly){
  const [hy,hrx,hry]=a.head,y=hy+14,e=120-hrx*Math.sqrt(1-(14/hry)**2);
  const p=`M${e+3} ${y-13} L${e-6} ${y-7} L${e} ${y-2} L${e-8} ${y+3} L${e+2} ${y+10}`;
  return both(outlineOnly?`<path d="${p}" ${st(a.line,3)}/>`:`<path d="${p}" fill="${a.fur}" stroke="${a.line}" stroke-width="3" stroke-linejoin="round"/>`);
}
function collar(a){
  if(a.noCollar||a.blob&&!a.tag) return ''; // a one-piece animal wears a collar only to carry a name tag
  if(a.bib) return bib(a);
  if(a.scarf) return scarf(a);
  /* collarAt = [y, half width]: for one-piece animals, whose face reaches below the "head" box (capybara's long muzzle) */
  const [hy,hrx0,hry]=a.head,[y,hrx]=a.collarAt?[a.collarAt[0],a.collarAt[1]/.6]:[hy+hry-6,hrx0];
  /* a name tag can hang off-centre (tagDX) when something covers the middle, e.g. the goat's beard; it stays on the band */
  const tx=a.tag&&a.tagDX?120+a.tagDX:120,t=(tx-120+hrx*.6)/(hrx*1.2);
  const sag=a.collarAt&&a.collarAt[2]||20;
  return collarBand(a,[120-hrx*.6,y],[120,y+sag],[120+hrx*.6,y],[tx,y+2*sag*t*(1-t)+7]);
}
/* knitted scarf (penguin): a thick band round the neck with one end hanging down, fringe at its tip; the name tag sits on the band */
function scarf(a){
  const [hy,hrx,hry]=a.head,y=hy+hry-7,L=120-hrx*.68,R=120+hrx*.68,c=a.collar||a.scarf,dk=shade(c,-.3),p=`M${L} ${y} Q120 ${y+22} ${R} ${y}`;
  return `<path d="M${R-26} ${y+8} l14 -2 l4 34 l-15 2Z" fill="${c}" stroke="${a.line}" stroke-width="2.6" stroke-linejoin="round"/>`+
    S(`M${R-22} ${y+38} l-1 6 M${R-17} ${y+37} l0 6 M${R-12} ${y+36} l1 6`,dk,2)+S(`M${R-23} ${y+20} l13 -2 M${R-22} ${y+29} l13 -2`,dk,1.6)+
    S(p,a.line,17)+S(p,c,12)+`<path d="${p}" transform="translate(0 -3)" ${st(shade(c,.35),2)} opacity=".7"/>`+
    [-.5,-.25,0,.25].map(t=>{const x=120+t*hrx,yy=y+22*(1-4*t*t)*.5+1;return `<path d="M${x-3} ${yy-4} l6 8" ${st(dk,1.5)}/>`;}).join('')+
    (a.tag?nameTag(a,[120-14,y+13],a.tag):'');
}
/* lucky-cat bib: red cloth with gold trim and flowers, a big gold bell in the middle */
function bib(a){
  const [hy,hrx,hry]=a.head,y=hy+hry-10,L=120-hrx*.66,R=120+hrx*.66,gold='#f2c14e',dk=shade(gold,-.45);
  const cloth=`M${L} ${y} Q120 ${y+16} ${R} ${y} L${R-8} ${y+14} Q120 ${y+44} ${L+8} ${y+14} Z`;
  const flower=(x,fy)=>[0,72,144,216,288].map(r=>`<ellipse cx="${x}" cy="${fy-2.6}" rx="1.8" ry="2.6" fill="${gold}" transform="rotate(${r} ${x} ${fy})"/>`).join('')+`<circle cx="${x}" cy="${fy}" r="1.2" fill="#fff6d0"/>`;
  const by=y+24;
  return `<path d="${cloth}" fill="#d63a30" stroke="${a.line}" stroke-width="3" stroke-linejoin="round"/>`+
    `<path d="M${L+6} ${y+8} Q120 ${y+30} ${R-6} ${y+8}" ${st(gold,2.4)}/>`+flower(L+22,y+14)+flower(R-22,y+14)+flower(120,y+36)+
    (a.tag?nameTag(a,[120,by+4],a.tag):
    `<circle cx="120" cy="${by}" r="11" fill="${gold}" stroke="${a.line}" stroke-width="2.6"/><path d="M109 ${by-1} H131" ${st(dk,2)}/><path d="M120 ${by+2} V${by+10}" ${st(dk,2)}/><circle cx="120" cy="${by+4}" r="2.4" fill="${dk}"/><circle cx="115" cy="${by-5}" r="2.4" fill="#fff" opacity=".8"/>`);
}
/* red band A→(ctrl C)→B with a gold coin (square hole) at K */
function collarBand(a,A,C,B,K){
  const p=`M${A[0].toFixed(1)} ${A[1].toFixed(1)} Q${C[0].toFixed(1)} ${C[1].toFixed(1)} ${B[0].toFixed(1)} ${B[1].toFixed(1)}`,[x,y]=K;
  const q=t=>[0,1].map(i=>(1-t)*(1-t)*A[i]+2*(1-t)*t*C[i]+t*t*B[i]),col=a.collar||'#d63a30';
  const studs=[.16,.32,.68,.84].map(t=>{const [sx,sy]=q(t);return `<circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="1.5" fill="#f7d46a" stroke="${shade('#f2c14e',-.4)}" stroke-width=".8"/>`;}).join('');
  return S(p,a.line,8)+S(p,col,4.5)+`<path d="${p}" transform="translate(0 -1.2)" ${st(shade(col,.45),1.2)} opacity=".7"/>`+studs+(a.tag?nameTag(a,K,a.tag):
    `<circle cx="${x}" cy="${y}" r="8" fill="#f2c14e" stroke="${a.line}" stroke-width="2.4"/><rect x="${x-2.4}" y="${y-2.4}" width="4.8" height="4.8" fill="${shade('#f2c14e',-.45)}"/><circle cx="${x-3.5}" cy="${y-3.5}" r="1.6" fill="#fff" opacity=".8"/>`);
}
const xml=t=>t.replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
/* gold name tag in place of the coin: widens with the name up to TAG_W, then the font shrinks so the text stays inside */
const TAG_W=58,TAG_FS=7.6,EM=.62; // EM: average glyph width of bold Segoe UI, in em (checked against getBBox)
function nameTag(a,[x,y],name){
  const n=[...name].length,fs=Math.min(TAG_FS,(TAG_W-10)/(n*EM)),w=Math.max(22,n*fs*EM+10);
  return `<circle cx="${x}" cy="${y-4.5}" r="2.6" fill="none" stroke="${a.line}" stroke-width="1.6"/>`+
    `<rect x="${(x-w/2).toFixed(1)}" y="${y-2.5}" width="${w.toFixed(1)}" height="13" rx="5" fill="#f2c14e" stroke="${a.line}" stroke-width="2"/>`+
    `<text class="tag" x="${x}" y="${(y+4+fs*.36).toFixed(1)}" font-size="${fs.toFixed(2)}" font-family="Segoe UI,system-ui,sans-serif" font-weight="800" fill="${a.line}" text-anchor="middle">${xml(name)}</text>`;
}
/* pose: {L:[x,y], R:[x,y], H:[x,y], T:[x,y]} in scene coords; missing = home */
function focusPose(a){
  const E=rig(a),k=KMAP.KeyG,pose={},down=[];
  for(const [n,dx] of pickOf(a)(k)){const e=E[n];pose[n]=[k.cx+dx,k.cy-1-(e.kind==='head'?0:e.lift*.7)];if(e.kind==='head')down.push(k.code);}
  return {pose,down};
}
function art(a,ex,opt={}){
  const d=mk(a),id='h'+(++uid),E=rig(a);
  const [hy,hrx,hry]=a.head;
  const fp=ex==='focus'&&!opt.anim?focusPose(a):{pose:{},down:[]};
  const pose={...fp.pose,...(opt.pose||{})},pos=n=>pose[n]||E[n].home;
  /* mochi head: an ellipse on top, cheeks pushed out below */
  const L=120-hrx,R=120+hrx,T=hy-hry,B=hy+hry,kx=hrx*.56,ky=hry*.56,cx=hrx*1.1,cy=hry*.6;
  const r=a.headR;
  const head=a.headD?`<path d="${a.headD}"`:r?`<rect x="${L}" y="${T}" width="${2*hrx}" height="${2*hry}" rx="${r}" ry="${r}"`:`<path d="M${L} ${hy} C${L} ${hy-ky} ${120-kx} ${T} 120 ${T} C${120+kx} ${T} ${R} ${hy-ky} ${R} ${hy} C${120+cx} ${hy+cy} ${120+hrx*.6} ${B} 120 ${B} C${120-hrx*.6} ${B} ${120-cx} ${hy+cy} ${L} ${hy}Z"`;
  const grad=`url(#${id}g)`;
  const [brx,bry]=a.bodyR||[66,47];
  const shape=`<ellipse cx="120" cy="${247-bry}" rx="${brx}" ry="${bry}"`;
  const body=a.body?a.body(a,d):`${shape} fill="${grad}"/>`+d.E(120,208,38,29,a.fur2,false)+
    `<g clip-path="url(#${id}b)">${a.flat?'':crescent(120,200,66,47,a.fur)}</g>${shape} fill="none" stroke="${a.line}" stroke-width="3"/>`;
  const hXf=E.H?headXf(E.H,pos('H')):'';
  return `<svg viewBox="0 0 300 ${VH}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${a.name} – ${EXPR.find(e=>e[0]===ex)[1]}">
  <defs><clipPath id="${id}">${head}/></clipPath><clipPath id="${id}b">${shape}/></clipPath>${a.bodyD?`<clipPath id="${id}c"><path d="${a.bodyD}"/></clipPath>`:''}
    <radialGradient id="${id}g" cx=".36" cy=".28" r=".85"><stop offset="0" stop-color="${shade(a.fur,a.flat?0:.35)}"/><stop offset=".55" stop-color="${a.fur}"/><stop offset="1" stop-color="${shade(a.fur,a.flat?0:-.14)}"/></radialGradient></defs>
  <g transform="translate(10 0)"><g class="${opt.anim?'breath':''}">
    ${a.tail(a,d)}${body}${a.chest?chestFluff(a):''}${a.detail?a.detail(a,d):''}${a.body2?a.body2(a,d):''}${FULL?feet(a,d):''}
    ${a.blob||a.noCollar?'':`<ellipse cx="120" cy="${hy+hry-3}" rx="${hrx*.62}" ry="9" fill="#000" opacity=".1"/>`}${a.bodyD?`<g clip-path="url(#${id}c)">${collar(a)}</g>${S(a.bodyD,a.line,3)}`:collar(a)}
  </g></g>
  ${keyboard(a,[...(opt.down||[]),...fp.down])}
  ${E.T?tailSvg(a,E.T,pos('T')):''}
  ${['L','R'].filter(s=>E[s]).map(s=>armSvg(a,s,pos(s))).join('')}
  <g transform="translate(10 0)"><g class="headG" transform="${hXf}"><g class="${opt.anim?'breath':''}">
    ${a.ears(a,d)}${a.ears2?a.ears2(a,d):''}${a.tuft?tuft(a):''}
    ${a.fluff?fluff(a):''}
    ${head} fill="${a.blob?'none':grad}"/>
    <g clip-path="url(#${id})">${a.pattern?a.pattern(a,d):''}${a.flat?'':crescent(120,hy,hrx,hry,a.fur)}<ellipse cx="${120-hrx*.42}" cy="${hy-hry*.5}" rx="${hrx*.34}" ry="${hry*.18}" transform="rotate(-28 ${120-hrx*.42} ${hy-hry*.5})" fill="#fff" opacity="${a.flat?0:a.shine??.32}"/>
      <path d="M${(120-hrx*.93).toFixed(1)} ${(hy-hry*.12).toFixed(1)} A${(hrx*.93).toFixed(1)} ${(hry*.9).toFixed(1)} 0 0 1 ${(120-hrx*.2).toFixed(1)} ${(hy-hry*.88).toFixed(1)}" ${st('#fff',2.6)} opacity="${a.flat?0:.38}"/></g>
    ${a.blob?'':`${head} fill="none" stroke="${a.line}" stroke-width="3"/>`}
    ${a.fluff?fluff(a,true):''}
    ${a.front(a,d)}${a.more?a.more(a,d):''}<g class="face">${face(a,ex,opt.anim)}</g>
  </g></g></g>
  <g class="fx"></g>
</svg>`;
}
/* the tag width above is an estimate: once drawn, shrink any name whose real width is over the tag (needs the svg in the page) */
function fitTags(root){
  for(const t of root.querySelectorAll('text.tag')){
    const r=t.previousElementSibling,max=r.getBBox().width-8,len=t.getComputedTextLength();
    if(len<=max)continue;
    const fs=+t.getAttribute('font-size')*max/len;
    t.setAttribute('font-size',fs.toFixed(2));t.setAttribute('y',(+r.getAttribute('y')+6.5+fs*.36).toFixed(1));
  }
}
/* blush + eyes + mouth + extras for one expression; swapped alone when only the expression changes */
function face(a,ex,anim){
  const d=mk(a),dx=a.eyeDX||28,ey=a.eyeY||104,[by,bdx]=a.blush||[124,46];
  const blushOp=ex==='shy'?.9:ex==='love'?.7:a.flat&&!a.blushOn?0:.42;
  const blush=`<g opacity="${blushOp}">${both(`<ellipse cx="${120-bdx}" cy="${by}" rx="12.5" ry="7.5" fill="#ff8fa3"/><circle cx="${120-bdx-4}" cy="${by-2.2}" r="1.7" fill="#fff" opacity=".75"/>`)}</g>`+(ex==='shy'?both(S(`M${120-bdx-6} ${by+1} l3 -5 M${120-bdx} ${by+1} l3 -5 M${120-bdx+6} ${by+1} l3 -5`,'#e0607a',1.6)):'');
  const eyes=e=>eye(120-dx,ey,e,a)+eye(120+dx,ey,e,a);
  return blush+`<g class="eyes">${eyes(ex)}</g>`+(anim?`<g class="blinkEyes">${eyes('blink')}</g>`:'')+(a.shades&&!['surprised','love','cry'].includes(ex)?shades(a,dx,ey):'')+(a.mouthDX?`<g transform="translate(${a.mouthDX} 0)">${mouth(a,ex,d)}</g>`:mouth(a,ex,d))+extras(ex,a);
}
/* round black sunglasses (lucky cat) */
function shades(a,dx,ey){
  const L=120-dx,R=120+dx,g=x=>`<circle cx="${x}" cy="${ey}" r="14" fill="#1b1b22" stroke="#0d0d12" stroke-width="2.4"/><path d="M${x-7} ${ey-6} q4 -4 9 -3" ${st('#ffffff',2.4)} opacity=".55"/>`;
  return g(L)+g(R)+S(`M${L+14} ${ey-2} Q120 ${ey-7} ${R-14} ${ey-2} M${L-14} ${ey-3} L${L-30} ${ey-8} M${R+14} ${ey-3} L${R+30} ${ey-8}`,'#0d0d12',2.6);
}

