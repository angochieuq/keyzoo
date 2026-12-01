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
  T:(d,f,w)=>S(d,a.line,w+5)+S(d,f,w),
});
const mirror=g=>`<g transform="translate(240 0) scale(-1 1)">${g}</g>`;
const both=g=>g+mirror(g);
const BIG=['Enter','Space','Backspace'];

/* ---- keyboards: 65% compact or 108-key full size (like KuroCat), + a mouse on the right; drawn foreshortened, scene coords ---- */
const KY=200,YS=.62;let U=16,KX=14,KW=16,KR=5;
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
const MOUSE={code:'Mouse',label:'',t:'x',cx:287,cy:222};
const KEYS=[],KMAP={},LETTERS=[],HOME={};let KIND='65',FLIP=false;
/* kind = '65' | '108'; flip = turned 180° to face the animal (KuroCat's "facing the cat" view): the row nearest the
   animal is Space and labels read upside down for the viewer; a key mirrors to column W-c-u and row R-r-tall */
function layoutKeys(kind=KIND,flip=FLIP){
  KIND=KBS[kind]?kind:'65';FLIP=!!flip;const L=KBS[KIND];U=L.U;KR=L.rows.length;
  KEYS.length=0;for(const c in KMAP)delete KMAP[c];KW=0;
  L.rows.forEach((row,r)=>{let c=0;row.forEach(([code,label,u,t,tall=1])=>{if(code)KEYS.push({code,label,t,r,c,u,tall});c+=u;});KW=Math.max(KW,c);});
  /* turned around: the board is mirrored across the scene (x → 300-x) and the mouse goes to the left */
  KX=FLIP?300-L.KX-KW*U:L.KX;MOUSE.cx=FLIP?13:287;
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
  const m=MOUSE;
  /* cable leaves the button end: top when the desk faces the viewer, bottom when it is turned toward the animal */
  s+=S(FLIP?`M${m.cx} ${m.cy+12} C${m.cx} ${KY+h+10} ${KX+4} ${KY+h+12} ${KX+12} ${KY+h}`:`M${KX+w-12} ${KY-6} C${KX+w-8} ${KY-18} ${m.cx} ${KY-14} ${m.cx} ${m.cy-12}`,'#24202f',1.6)+
    `<ellipse cx="${m.cx}" cy="${m.cy+12}" rx="11" ry="3" fill="#000" opacity=".15"/>`+
    `<g class="key" data-code="Mouse"><g class="top"${FLIP?` transform="rotate(180 ${m.cx} ${m.cy})"`:''}><ellipse cx="${m.cx}" cy="${m.cy}" rx="10" ry="13" fill="#ece5d8" stroke="#24202f" stroke-width="2"/>`+
    `<path d="M${m.cx-9.6} ${m.cy-3} Q${m.cx} ${m.cy-1} ${m.cx+9.6} ${m.cy-3} M${m.cx} ${m.cy-12.8} L${m.cx} ${m.cy-2}" ${st('#5e5868',1.2)}/>`+
    `<rect x="${m.cx-1.6}" y="${m.cy-10}" width="3.2" height="5" rx="1.6" fill="${acc}"/></g></g>`;
  return s+'</g>';
}

/* ---- typing rig: effectors that reach keys (scene coords; animal art sits at x+10) ---- */
const SH={L:[96,190],R:[164,190]};
/* left or right paw: split at the middle of the resting keys F and J (not the animal), so it works on every layout */
const side=k=>k.cx<(HOME.L[0]+HOME.R[0])/2?'L':'R';
const armD=(s,[px,py])=>{const[sx,sy]=SH[s];return `M${sx} ${sy} Q${(sx+(px-sx)*.3).toFixed(1)} ${(Math.min(sy,py)-4).toFixed(1)} ${px.toFixed(1)} ${py.toFixed(1)}`;};
const bez=(p0,p1,p2,p3,t)=>{const u=1-t;return [0,1].map(i=>u*u*u*p0[i]+3*u*u*t*p1[i]+3*u*t*t*p2[i]+t*t*t*p3[i]);};
/* variable-width tube along [x,y,w] points → {fill: closed outline, edge: open outline without the start cap} */
function tube(pts){
  const L=[],R=[],f=q=>q[0].toFixed(1)+' '+q[1].toFixed(1);
  pts.forEach((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)];let dx=b[0]-a[0],dy=b[1]-a[1];const n=Math.hypot(dx,dy)||1,h=p[2]/2;dx/=n;dy/=n;L.push([p[0]-dy*h,p[1]+dx*h]);R.push([p[0]+dy*h,p[1]-dx*h]);});
  const sides='M'+L.map(f).join(' L')+' M'+R.map(f).join(' L');
  const edge='M'+L.map(f).join(' L')+' L'+R.reverse().map(f).join(' L');
  return {fill:edge+'Z',edge,sides};
}
/* snake tail: leaves the body horizontally, arcs up and over, tapers to a point on the key */
const taperPts=(e,[px,py])=>{const b=e.base,c1=[b[0]+20,b[1]-20],c2=[px+(b[0]-px)*.15,py-52];return Array.from({length:29},(_,i)=>{const t=i/28,q=bez(b,c1,c2,[px,py],t);return [q[0],q[1],e.w*Math.pow(1-t,.8)+1.2];});};
const headXf=(e,[x,y])=>{const dx=x-e.home[0],dy=y-e.home[1];
  if(!e.peck)return `translate(${dx.toFixed(1)} ${dy.toFixed(1)})`;
  const r=Math.max(-28,Math.min(28,dx*.25));
  return `translate(${(dx*.4).toFixed(1)} ${Math.min(dy*.62,62).toFixed(1)}) rotate(${r.toFixed(1)} 120 ${e.pivot})`;};
const tailD=([bx,by],[px,py])=>`M${bx} ${by} C${bx+22} ${by-36} ${(px+(bx-px)*.25).toFixed(1)} ${(py-40).toFixed(1)} ${px.toFixed(1)} ${py.toFixed(1)}`;

/* Animals are drawn in a 240×240 space centred on x=120.
   tail = body layer (behind keyboard); ears = moves with the head; how = typing style shown on the page. */
const A=[
 {id:'ty',chi:'Tý',name:'Chuột',fur:'#cbc5d8',fur2:'#efebf4',line:'#55506a',accent:'#f2a9bd',head:[106,64,56],eyeY:102,mouthY:129,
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
 {id:'dan',chi:'Dần',name:'Hổ',fur:'#f5a442',fur2:'#fff4e4',line:'#6e3810',accent:'#f08a24',fluff:true,head:[104,68,58],eyeY:102,mouthY:133,iris:'#7a5a10',
  lift:13,
  how:'Vồ bằng cả bàn chân',howLong:'Vỗ phím bằng cả bàn chân. Gặp Space hay Enter thì vồ cả hai chân, bàn phím rung.',
  pick:k=>k.code==='Space'||k.code==='Enter'?[['L',-9],['R',9]]:[[side(k),0]],fx:k=>k.code==='Space'||k.code==='Enter'?['shake','star']:[],
  note:'Hổ con vằn đen, má trắng xù, vằn trên trán và trên mình.',
  tail:(a,d)=>d.T('M166 200 C204 208 224 186 216 158',a.fur,9)+S('M210 194 L218 186 M219 176 L227 178',a.line,3),
  ears:(a,d)=>both(d.C(70,58,19,a.fur)+d.C(70,60,10,a.fur2,false)),
  detail:(a,d)=>both(S('M64 182 L78 186 M62 196 L76 198',a.line,4))+S('M120 166 L120 176',a.line,4),
  front:(a,d)=>d.E(104,128,20,14,a.fur2,false)+d.E(136,128,20,14,a.fur2,false)+d.E(120,140,16,10,a.fur2,false)+S('M120 50 L120 64 M106 54 L110 64 M134 54 L130 64','#4a2a14',4.5)+both(S('M53 96 L68 99 M54 110 L68 110','#4a2a14',4.5)+d.C(106,130,1.3,a.line,false)+d.C(101,126,1.3,a.line,false))+d.P('M113 118 Q120 114 127 118 Q122 126 120 126 Q118 126 113 118Z','#e8826e')},
 {id:'mao',chi:'Mão',name:'Mèo',fur:'#fffaf3',fur2:'#fffaf3',line:'#5b4a45',accent:'#f2a356',fluff:true,head:[106,66,56],eyeY:106,mouthY:130,iris:'#6a5a2a',
  how:'Vỗ bằng đệm thịt',howLong:'Vỗ nhẹ từng phím bằng đệm thịt hồng, đúng kiểu mèo.',
  note:'Mèo tam thể (người Việt tính tuổi Mão là mèo, không phải thỏ). Tam thể được coi là mèo may mắn.',
  tail:(a,d)=>d.T('M166 200 C206 206 226 180 214 154','#f2a356',10),
  ears:(a,d)=>d.P('M64 84 L68 34 L106 58 Z','#f2a356')+d.P('M73 72 L75 47 L95 60Z','#f7b7c5',false)+S('M76 66 L84 58 M74 60 L82 54','#fff',1.4)+mirror(d.P('M64 84 L68 34 L106 58 Z','#3b3236')+d.P('M73 72 L75 47 L95 60Z','#f7b7c5',false)),
  detail:(a,d)=>d.E(150,192,20,16,'#3b3236',false)+d.E(90,200,16,12,'#f2a356',false),
  pattern:(a,d)=>d.E(80,80,40,30,'#f2a356',false)+d.E(174,68,28,22,'#3b3236',false)+S('M104 52 L106 62 M112 50 L112 60','#e08a3c',2.5),
  front:(a,d)=>d.P('M114 118 L126 118 L120 125Z','#f08aa6')+both(S('M96 124 L68 117 M96 130 L66 133',a.line,2))},
 {id:'thin',chi:'Thìn',name:'Rồng',fur:'#67c9a0',fur2:'#c9f0dc',line:'#22604a',accent:'#ec6a4f',claw:true,head:[106,68,56],eyeY:100,mouthY:141,blush:[118,50],iris:'#1f6b52',
  how:'Gõ bằng vuốt',howLong:'Gõ bằng móng vuốt. Gặp Enter thì phun một đốm lửa nhỏ.',
  fx:k=>k.code==='Enter'?['flame']:[],nostrils:[[108,124],[132,124]],
  note:'Rồng xanh ngọc, sừng vàng, bờm đỏ, râu dài, bụng vảy kem. Dáng tròn cho dễ thương.',
  tail:(a,d)=>d.T('M166 200 C206 206 226 178 210 154',a.fur,10)+d.P('M204 158 L212 136 L222 156Z','#ec6a4f')+d.P('M198 176 L212 168 L208 184Z','#ec6a4f'),
  ears:(a,d)=>d.P('M66 78 L56 56 L78 62 L76 40 L96 52 L104 30 L118 48 L134 30 L142 52 L162 40 L162 62 L184 56 L174 78 Z','#ec6a4f')+both(S('M88 58 C84 40 78 30 66 20 M80 38 C72 38 66 34 62 28',a.line,11)+S('M88 58 C84 40 78 30 66 20 M80 38 C72 38 66 34 62 28','#f2c14e',6)+d.P('M56 102 C36 94 30 82 34 72 C46 78 54 84 62 92Z',a.fur2)),
  detail:(a,d)=>d.E(120,204,30,26,'#fdf0c8',false)+S('M98 190 Q120 198 142 190 M96 202 Q120 210 144 202',shade('#fdf0c8',-.2),2),
  pattern:(a,d)=>[[78,80],[86,92],[160,78],[154,92],[70,120],[170,120]].map(([x,y])=>`<path d="M${x-5} ${y} Q${x} ${y+5} ${x+5} ${y}" ${st(shade(a.fur,-.18),1.8)}/>`).join(''),
  front:(a,d)=>d.C(120,66,5,'#f2c14e')+`<circle cx="118.5" cy="64.5" r="1.6" fill="#fff"/>`+d.E(120,130,32,19,a.fur2)+d.C(108,124,2.8,a.line,false)+d.C(132,124,2.8,a.line,false)+both(S('M90 128 C70 130 58 142 46 136',a.line,6)+S('M90 128 C70 130 58 142 46 136','#f2c14e',3))},
 {id:'ty2',chi:'Tỵ',name:'Rắn',fur:'#a6dc74',fur2:'#f6f0b4',line:'#3d7a2b',accent:'#79bb50',head:[115,66,50],eyeY:109,eyeDX:30,mouthY:135,tongue:true,noArms:true,iris:'#3d6a1a',
  tailFx:{base:[214,163],home:[266,150],w:26,taper:true},lift:10,hold:700,
  how:'Chọt bằng đuôi',howLong:'Không có tay. Mình dài nằm vắt ngang mép bàn phím, cái đuôi thon nhọn vươn lên chọt từng phím, vừa gõ vừa thè lưỡi.',
  pick:k=>[['T',0]],
  note:'Rắn xanh non, mình dài nằm ngang có đốm, đuôi thon nhọn.',
  /* neck drops out of the head, runs left, U-turns behind the keyboard edge, runs back right and rises into the tail */
  body:(a,d)=>{
    const seg=(p,n,w)=>Array.from({length:n+1},(_,i)=>[...bez(...p,i/n),typeof w==='function'?w(i/n):w]);
    const upper=[...seg([[120,140],[120,180],[108,186],[72,182]],14,t=>32-6*t),...seg([[72,182],[32,180],[24,198],[50,198]],12,26).slice(1)];
    const lower=seg([[50,198],[110,200],[188,190],[204,163]],22,26);
    const draw=pts=>{const t=tube(pts);return `<path d="${t.fill}" fill="${a.fur}"/><path d="${t.sides}" ${st(a.line,3)}/>`;};
    /* collar wraps the neck where it leaves the head: across the tube's width, bulging along the neck direction */
    const n=upper.reduce((b,p,i)=>Math.abs(p[1]-171)<Math.abs(upper[b][1]-171)?i:b,1),p=upper[n],q=upper[n+1],r=upper[n-1];
    let tx=q[0]-r[0],ty=q[1]-r[1];const m=Math.hypot(tx,ty);tx/=m;ty/=m;const h=p[2]/2-2;
    const band=collarBand(a,[p[0]+ty*h,p[1]-tx*h],[p[0]+tx*9,p[1]+ty*9],[p[0]-ty*h,p[1]+tx*h],[p[0]+tx*9,p[1]+ty*9]);
    return draw(lower)+[[150,190],[186,178]].map(([x,y])=>d.C(x,y,4.5,'#79bb50',false)).join('')+
      draw(upper)+S('M104 182 Q88 188 66 188',a.fur2,4)+[[86,178],[46,186]].map(([x,y])=>d.C(x,y,4.5,'#79bb50',false)).join('')+band;},
  noCollar:true,
  tail:()=>'',ears:()=>'',
  pattern:(a,d)=>d.C(84,84,8,'#79bb50',false)+d.C(152,76,10,'#79bb50',false)+d.C(118,66,6,'#79bb50',false)+d.C(172,106,7,'#79bb50',false)+d.C(66,112,6,'#79bb50',false)+d.C(136,62,3.5,'#79bb50',false),
  front:(a,d)=>d.C(112,124,2.6,a.line,false)+d.C(128,124,2.6,a.line,false)},
 {id:'ngo',chi:'Ngọ',name:'Ngựa',fur:'#c98b58',fur2:'#f0cda4',line:'#5c3418',accent:'#c98b58',hoof:'#4a2c18',head:[104,62,58],eyeY:100,mouthY:150,blush:[120,46],
  speed:.45,lift:22,
  how:'Dậm móng như phi ngựa',howLong:'Nhấc móng thật cao rồi dậm, nhanh như phi nước đại.',
  note:'Ngựa hồng, bờm nâu sẫm có sợi, mõm sáng, tai dựng, chân móng guốc.',
  tail:(a,d)=>d.T('M166 200 C200 200 222 186 222 162','#5a3420',12)+S('M204 196 Q214 186 216 172','#7a4a30',2),
  ears:(a,d)=>d.P('M150 60 C176 62 196 92 192 130 C184 150 176 160 168 166 C176 140 176 110 160 84Z','#5a3420')+S('M166 80 Q180 100 180 130 M160 92 Q172 112 172 140','#7a4a30',2)+both(d.P('M76 66 C64 44 66 28 76 18 C90 32 98 46 98 60Z',a.fur)+d.P('M80 58 C73 44 74 34 78 28 C86 38 90 46 91 56Z','#f2b9a8',false)),
  front:(a,d)=>d.P('M98 52 C104 68 114 74 118 86 C124 72 136 66 146 56 C130 44 110 44 98 52Z','#5a3420')+S('M110 54 Q114 64 118 76 M128 52 Q130 62 126 72','#7a4a30',2)+d.E(120,136,34,24,a.fur2)+d.E(108,133,3.5,5,a.line,false)+d.E(132,133,3.5,5,a.line,false)+d.C(120,72,4,'#fff6ea',false)},
 {id:'mui',chi:'Mùi',name:'Dê',tagDX:26,fur:'#f7f0e2',fur2:'#ffffff',line:'#75664f',accent:'#c8ad80',hoof:'#8f7c5e',head:[106,64,56],eyeY:104,mouthY:132,iris:'#6a5a3a',
  lift:14,speed:.4,
  how:'Gõ bằng móng guốc',howLong:'Gõ bằng hai móng guốc nhỏ, lanh lẹ. Gặp Enter hay Space thì gõ mạnh một cái, hiện ngôi sao.',
  fx:k=>k.code==='Enter'||k.code==='Space'?['star']:[],
  note:'Dê trắng, sừng nhỏ cong có vân, tai cụp ngang, lông xoăn trên trán, chòm râu dưới cằm.',
  tail:(a,d)=>d.P('M168 190 C182 178 192 184 186 196Z',a.fur),
  ears:(a,d)=>both(S('M92 60 C86 36 98 22 112 28',a.line,13)+S('M92 60 C86 36 98 22 112 28','#c8ad80',8)+S('M90 46 l6 -2 M92 36 l6 1',a.line,1.6)+d.P('M60 96 C38 94 26 106 32 116 C46 116 58 110 64 104Z',a.fur)+d.P('M54 101 C42 101 36 106 38 110 C46 110 52 107 56 104Z','#f3c3c3',false)),
  front:(a,d)=>d.P('M112 158 C112 172 118 182 122 190 C124 178 128 170 128 158Z','#e7dcc6')+[[108,54],[118,48],[128,50],[136,56],[114,60]].map(([x,y])=>d.C(x,y,6,'#efe4cf')).join('')+d.P('M114 120 L126 120 L120 126Z','#c98f8f')},
 {id:'than',chi:'Thân',name:'Khỉ',fur:'#a96e46',fur2:'#f7d2b2',line:'#4c2a16',accent:'#e3a06b',head:[106,64,56],eyeY:104,mouthY:138,blush:[128,40],iris:'#6a3a1a',
  speed:.45,tailFx:{base:[180,186],home:[238,150],w:7},
  how:'Hai tay và cái đuôi',howLong:'Hai tay gõ thoăn thoắt. Phím xa bên phải (Del, PgUp, PgDn, End, mũi tên) thì quơ đuôi bấm.',
  pick:k=>k.cx>236?[['T',0]]:[[side(k),0]],
  note:'Khỉ nâu, mặt hồng đào hình trái tim, chỏm tóc xoăn, đuôi dài.',
  tail:()=>'',
  ears:(a,d)=>d.P('M104 56 C106 40 118 40 120 50 C124 38 138 40 136 56 Z',a.fur)+both(d.C(54,106,20,a.fur)+d.C(54,106,12,a.fur2,false)+S('M50 102 Q56 106 52 112',shade(a.fur2,-.15),2)),
  detail:(a,d)=>d.E(120,204,30,24,a.fur2,false),
  front:(a,d)=>d.C(100,104,25,a.fur2,false)+d.C(140,104,25,a.fur2,false)+d.E(120,132,34,24,a.fur2,false)+S('M112 82 Q120 78 128 82',shade(a.fur2,-.15),2)+d.C(114,124,2.4,a.line,false)+d.C(126,124,2.4,a.line,false)},
 {id:'dau',chi:'Dậu',name:'Gà',fur:'#fff2c8',fur2:'#fff2c8',line:'#8a5a1e',accent:'#e8463a',head:[108,62,56],eyeY:100,beak:true,noArms:true,blush:[120,44],iris:'#6a4a1a',
  cp:[120,136],peck:true,pivot:150,headLift:10,headHold:160,headSpeed:.6,
  how:'Mổ bằng mỏ',howLong:'Không có tay. Chúi đầu mổ từng phím như mổ thóc, kêu "cốc!", vừa mổ vừa vỗ cánh.',
  pick:k=>[['H',0]],fx:()=>['flap','peck'],
  note:'Gà trống mào đỏ, đuôi ba màu xanh cam đỏ, đôi cánh có lớp lông.',
  tail:(a,d)=>d.P('M160 170 C170 126 194 106 210 110 C196 124 184 146 174 182Z','#f59a2e')+d.P('M160 176 C180 136 210 126 222 136 C206 146 190 166 176 190Z','#2f8f6a')+d.P('M164 182 C190 156 220 156 228 168 C210 172 194 182 180 196Z','#e8463a')+S('M170 168 Q190 140 214 132 M172 180 Q196 162 222 162','#fff',1.5),
  ears:(a,d)=>d.C(102,60,13,'#e8463a')+d.C(138,60,13,'#e8463a')+d.C(120,50,15,'#e8463a'),
  detail:(a,d)=>both(`<g class="wing">${d.P('M70 166 C46 172 38 200 52 214 C62 210 74 196 80 178Z',shade(a.fur,-.06))}${S('M52 198 Q60 196 66 188 M56 208 Q64 204 70 196',shade(a.fur,-.3),2)}</g>`),
  front:()=>''},
 {id:'tuat',chi:'Tuất',name:'Chó',fur:'#e3b26c',fur2:'#fff0d8',line:'#6b4317',accent:'#e3b26c',fluff:true,head:[106,66,56],eyeY:104,mouthY:139,tongueHappy:true,iris:'#6a4316',
  how:'Gõ chân, vẫy đuôi',howLong:'Gõ bằng chân trước. Càng gõ đuôi càng vẫy tít.',
  fx:()=>['wag'],
  note:'Chó vàng Việt Nam, tai dựng, đuôi cong, hai chấm mày, ngực trắng.',
  tail:(a,d)=>`<g class="wag">${d.T('M166 192 C196 182 206 156 192 146 C182 140 176 152 186 156',a.fur,9)}</g>`,
  ears:(a,d)=>both(d.P('M64 82 C56 56 60 36 70 26 C86 38 100 52 102 62Z',a.fur)+d.P('M71 70 C67 54 69 43 73 37 C82 46 89 54 91 60Z','#c88a45',false)),
  front:(a,d)=>d.E(120,132,30,21,a.fur2)+both(d.E(92,86,5.5,3.5,a.fur2,false)+d.C(106,134,1.3,a.line,false)+d.C(102,130,1.3,a.line,false))+d.P('M110 120 Q120 114 130 120 Q126 130 120 130 Q114 130 110 120Z','#3a2a22')+`<ellipse cx="117" cy="119.5" rx="3" ry="1.6" fill="#fff" opacity=".7"/>`},
 {id:'hoi',chi:'Hợi',name:'Lợn',fur:'#f8bfcc',fur2:'#f39bb2',line:'#a0526a',accent:'#f39bb2',hoof:'#d07a92',head:[106,68,58],eyeY:100,mouthY:150,blush:[126,48],iris:'#6a2a3a',
  speed:.28,lift:12,hold:1100,
  how:'Gõ bằng móng, thong thả',howLong:'Gõ bằng hai móng guốc nhỏ, chậm rãi thong thả, không vội.',
  note:'Lợn hồng, mũi to, tai cụp, đuôi xoắn, móng guốc nhỏ.',
  tail:(a,d)=>d.T('M168 192 C186 186 194 196 186 202 C178 208 172 196 184 190 C192 186 200 190 202 196',a.fur,5),
  ears:(a,d)=>both(d.P('M66 74 L64 38 L102 58 Z',a.fur)+d.P('M72 65 L71 47 L92 59Z',a.fur2,false)),
  front:(a,d)=>d.E(120,128,22,15,a.fur2)+d.E(120,122,13,4,shade(a.fur2,.3),false)+d.E(113,128,3.5,5.5,a.line,false)+d.E(127,128,3.5,5.5,a.line,false)+S('M100 58 Q104 52 108 56 M112 54 Q116 48 120 52',shade(a.fur,-.2),2)},
 /* ---- extra pets (not zodiac) ---- */
 {id:'panda',chi:'Gấu trúc',name:'Gấu trúc',fur:'#ffffff',fur2:'#ffffff',line:'#1b1a6b',accent:'#66c845',limb:'#5f6082',head:[106,72,56],eyeY:106,eyeDX:30,mouthY:132,blush:[128,50],iris:'#8a8ac0',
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
 {id:'capy',chi:'Capybara',name:'Capybara',fur:'#b98552',fur2:'#d9ae7e',line:'#5a3a1e',accent:'#f29a2e',head:[106,76,50],eyeY:96,eyeDX:34,mouthY:146,blush:[124,54],iris:'#6a4316',
  speed:.22,lift:8,hold:1300,
  how:'Gõ chill chill',howLong:'Gõ chậm rãi, mặt tỉnh bơ, trên đầu đội trái quýt. Deadline tới cũng chill.',
  note:'Chuột lang nước, mõm to vuông, tai nhỏ tròn, đội trái quýt trên đầu.',
  tail:()=>'',
  ears:(a,d)=>both(d.E(66,66,9,8,shade(a.fur,-.25))+d.E(66,67,4.5,4,'#7a4a2a',false)),
  pattern:(a,d)=>S('M84 66 l4 6 M96 58 l3 6 M146 58 l-3 6 M158 66 l-4 6 M60 112 l6 2 M180 112 l-6 2',shade(a.fur,-.18),2),
  front:(a,d)=>d.P('M80 128 C80 110 98 106 120 106 C142 106 160 110 160 128 C160 150 144 160 120 160 C96 160 80 150 80 128Z',a.fur2)+d.E(106,121,5,3,a.line,false)+d.E(134,121,5,3,a.line,false)+
    d.C(120,44,15,'#f29a2e')+`<circle cx="114" cy="39" r="4" fill="#fff" opacity=".55"/>`+S('M120 30 L119 35',a.line,2.4)+d.P('M120 31 C124 21 136 19 141 23 C135 31 127 33 120 31Z','#6fb34f')},
 {id:'tho',chi:'Thỏ',name:'Thỏ',fur:'#f6f2ef',fur2:'#ffffff',line:'#6b5a60',accent:'#f2a9bd',fluff:true,head:[110,64,54],eyeY:108,mouthY:134,blush:[126,46],iris:'#7a4a5a',
  speed:.55,lift:16,hold:600,
  how:'Gõ nhún nhảy',howLong:'Hai chân trước gõ nhún nhảy như đang chạy. Gặp Space thì nhảy cẫng lên, hiện ngôi sao.',
  fx:k=>k.code==='Space'?['star']:[],
  note:'Thỏ trắng tai dài hồng, mũi hồng, răng thỏ, đuôi bông.',
  tail:(a,d)=>d.C(176,200,11,'#ffffff'),
  ears:(a,d)=>both(`<g transform="rotate(-12 92 46)">${d.E(92,46,13,36,a.fur)}${d.E(92,50,6.5,25,'#f7b7c5',false)}</g>`),
  front:(a,d)=>S('M112 58 Q116 50 120 58 Q124 50 128 58',a.line,2.2)+d.P('M114 121 Q120 116 126 121 Q120 128 114 121Z','#f08aa6')+both(S('M98 126 L74 120 M98 132 L72 134',a.line,1.8))+`<path d="M116 137 h8 v6 q-4 2 -8 0z" fill="#fff" stroke="${a.line}" stroke-width="1.6"/>`+S('M120 137 L120 143',a.line,1.2)},
 {id:'cao',chi:'Cáo',name:'Cáo',fur:'#f08a3e',fur2:'#fff4e8',line:'#6b3410',accent:'#f08a3e',limb:'#5a3422',fluff:true,head:[106,68,56],eyeY:104,mouthY:138,blush:[126,48],iris:'#7a4a10',
  speed:.5,
  how:'Gõ lanh lẹ, tinh ranh',howLong:'Gõ nhanh nhẹn, tinh ranh. Gặp Enter thì vẫy cái đuôi bông to.',
  fx:k=>k.code==='Enter'?['wag']:[],
  note:'Cáo cam tai nhọn chóp đen, mặt trắng, đuôi bông to chóp trắng.',
  tail:(a,d)=>`<g class="wag">${d.T('M166 198 C204 204 230 178 214 146',a.fur,16)}${d.C(214,146,10,a.fur2)}</g>`,
  detail:(a,d)=>d.P('M100 168 L108 182 L114 170 L120 186 L126 170 L132 182 L140 168 Q120 160 100 168Z',a.fur2),
  ears:(a,d)=>both(d.P('M62 86 L60 24 L106 58 Z',a.fur)+d.P('M69 74 L67 40 L92 58Z',a.fur2,false)+d.P('M60 24 L62 42 L74 34Z','#3b2a22',false)),
  front:(a,d)=>both(d.E(98,86,6,3.6,a.fur2,false))+d.P('M62 114 Q92 112 120 126 Q148 112 178 114 Q170 154 120 162 Q70 154 62 114Z',a.fur2,false)+d.E(120,126,7,5,'#3b2a22')+`<ellipse cx="118" cy="124.5" rx="2.4" ry="1.3" fill="#fff" opacity=".7"/>`},
 {id:'canhcut',chi:'Cánh cụt',name:'Chim cánh cụt',fur:'#2c3247',fur2:'#ffffff',line:'#161a26',accent:'#f2b632',head:[110,62,52],eyeY:108,eyeDX:24,beak:'small',noArms:true,blush:[126,40],iris:'#3a4a6a',
  cp:[120,134],peck:true,pivot:152,headLift:10,headHold:170,headSpeed:.55,
  how:'Mổ bằng mỏ',howLong:'Không có tay, chỉ có vây. Chúi đầu mổ từng phím như gà, vừa mổ vừa vỗ vây lạch bạch.',
  pick:k=>[['H',0]],fx:()=>['flap'],
  note:'Chim cánh cụt lưng xanh đen, mặt trắng hình trái tim, bụng trắng to, mỏ cam nhỏ, hai vây vỗ.',
  body:(a,d)=>`<ellipse cx="120" cy="200" rx="56" ry="46" fill="${a.fur}" stroke="${a.line}" stroke-width="3"/>`+d.E(120,208,40,36,'#ffffff',false)+
    [[106,184],[126,182],[114,196],[134,196]].map(([x,y])=>`<path d="M${x-4} ${y} l4 4 l4 -4" ${st('#d6dbe6',1.6)}/>`).join(''),
  tail:(a,d)=>d.P('M164 214 L188 222 L166 228Z',a.fur),
  ears:()=>'',
  detail:(a,d)=>both(`<g class="wing">${d.P('M82 162 C60 170 44 190 48 210 C62 206 78 190 86 174Z',a.fur)}</g>`),
  front:(a,d)=>d.P('M120 92 C108 70 72 72 72 106 C72 134 96 152 120 152 C144 152 168 134 168 106 C168 72 132 70 120 92Z',a.fur2,false)},
 {id:'ech',chi:'Ếch',name:'Ếch',fur:'#7cc86a',fur2:'#eaf6c8',line:'#2f6a2a',accent:'#7cc86a',toes:true,head:[116,72,46],eyeY:72,eyeDX:36,mouthY:134,blush:[130,50],iris:'#3a6a1a',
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
  /* the flexing arm: forearm up, fist on top, upper arm with a big bicep out to the side, shoulder joining the body.
     Gold gradient + dark muscle lines + white shine; pumps a little (class "beckon") */
  detail:(a,d)=>{const dk=shade(a.fur,-.32),g='url(#ttGold)',P=(path)=>`<path d="${path}" fill="${g}" stroke="${a.line}" stroke-width="3" stroke-linejoin="round"/>`;
    return `<defs><linearGradient id="ttGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1b8"/><stop offset=".45" stop-color="${a.fur}"/><stop offset="1" stop-color="#cf8f16"/></linearGradient></defs><g class="beckon"><g transform="translate(-2 -16)">`+
    P('M16 172 C8 138 12 106 20 86 C28 80 46 80 54 86 C58 106 56 138 50 170 Z')+
    S('M26 100 Q32 124 28 152 M46 98 Q42 120 44 144',dk,2.2)+S('M17 112 Q15 132 19 154','#fff',2.6)+
    P('M10 88 C4 68 14 50 32 48 C52 46 62 60 60 82 C50 92 22 94 10 88Z')+
    [[18,54],[29,48],[41,48],[52,54]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="7.5" fill="${g}" stroke="${a.line}" stroke-width="2.6"/>`).join('')+
    S('M23 62 L23 76 M34 58 L34 75 M46 60 L46 76',dk,1.8)+S('M12 80 C22 74 42 76 50 84',a.line,2.4)+`<path d="M22 52 q4 -4 9 -3" ${st('#fff',2)} opacity=".8"/>`+
    P('M14 188 C6 160 18 130 46 124 C70 120 86 134 92 154 C96 172 86 190 64 194 L32 196 C22 196 16 194 14 188Z')+
    S('M38 140 Q58 128 80 142',dk,2.6)+S('M26 186 Q48 192 72 188',dk,2.2)+S('M30 134 Q46 124 62 128','#fff',3.2)+
    `<ellipse cx="88" cy="166" rx="16" ry="22" fill="${g}" stroke="${a.line}" stroke-width="3"/>`+S('M82 150 Q90 162 86 178',dk,2)+`</g></g>`;},
  front:(a,d)=>d.E(120,128,24,15,a.fur2,false)+d.P('M115 119 Q120 116 125 119 L120 125Z','#e03a2e')+both(S('M98 126 L72 120 M98 132 L70 136',a.line,1.8))},
];

function rig(a){
  const E={};
  if(!a.noArms) for(const s of a.oneArm?[a.oneArm]:['L','R']) E[s]={kind:'arm',home:HOME[s],lift:a.lift||(a.hoof?18:9),speed:a.speed||.35,hold:a.hold||900};
  if(a.cp) E.H={kind:'head',home:[a.cp[0]+10,a.cp[1]],lift:a.headLift||10,speed:a.headSpeed||.45,hold:a.headHold||250,peck:a.peck,pivot:a.pivot};
  if(a.tailFx) E.T={kind:'tail',...a.tailFx,lift:a.lift||8,speed:.4,hold:a.hold||650};
  return E;
}
const pickOf=a=>a.pick||(k=>[[side(k),0]]);

function pawShape(a){
  if(a.wings) return `<ellipse rx="15" ry="9.5" fill="${a.fur}" stroke="${a.line}" stroke-width="3"/>`+S('M-9 -2 L-4 6 M-2 -4 L3 6 M5 -3 L9 4',shade(a.fur,-.3),1.8);
  let s=`<ellipse rx="13" ry="9.5" fill="${a.limb||a.fur}" stroke="${a.line}" stroke-width="3"/>`;
  if(a.hoof) return s+`<path d="M-12 1 Q0 14 12 1 Q6 8 0 8 Q-6 8 -12 1Z" fill="${a.hoof}"/>`+S('M0 3 L0 9',a.line,1.8);
  /* frog: three round sticky finger pads on the front edge */
  if(a.toes) return s+[-7,0,7].map(x=>`<circle cx="${x}" cy="6.5" r="3.4" fill="${shade(a.fur,.25)}" stroke="${a.line}" stroke-width="1.6"/>`).join('');
  if(a.claw) return s+[-6,0,6].map(x=>`<path d="M${x-2} 6 L${x} 11 L${x+2} 6Z" fill="#fff" stroke="${a.line}" stroke-width="1.2"/>`).join('');
  return s+[[-6,-1.5],[0,-3.4],[6,-1.5]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.2" fill="#f4a6b8"/>`).join('')+`<ellipse cx="0" cy="3.2" rx="4.6" ry="3" fill="#f4a6b8"/>`;
}
function armSvg(a,s,p){const d=armD(s,p);return `<g class="eff" data-e="${s}"><path class="ao" d="${d}" ${st(a.line,23)}/><path class="af" d="${d}" ${st(a.limb||a.fur,17)}/><g class="pw" transform="translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})">${pawShape(a)}</g></g>`;}
function tailSvg(a,e,p){
  if(e.taper){const t=tube(taperPts(e,p));return `<g class="eff" data-e="T"><path class="tf" d="${t.fill}" fill="${a.fur}"/><path class="te" d="${t.edge}" ${st(a.line,3)}/></g>`;}
  const d=tailD(e.base,p);return `<g class="eff" data-e="T"><path class="ao" d="${d}" ${st(a.line,e.w+5)}/><path class="af" d="${d}" ${st(a.fur,e.w)}/></g>`;}

function eye(x,y,ex,a){
  const s=w=>st(EYE,w),ir=a.iris||'#5b4a6e';
  const base=`<ellipse cx="${x}" cy="${y}" rx="9" ry="11" fill="${EYE}"/><ellipse cx="${x}" cy="${y+5}" rx="6.2" ry="4.6" fill="${ir}" opacity=".85"/><circle cx="${x+3}" cy="${y-4}" r="3.6" fill="#fff"/><circle cx="${x-3.2}" cy="${y+4.5}" r="1.6" fill="#fff"/><circle cx="${x+4.5}" cy="${y+3}" r=".9" fill="#fff"/>`;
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
    case 'focus': return `<ellipse cx="${x}" cy="${y+3}" rx="8" ry="9" fill="${EYE}"/><ellipse cx="${x}" cy="${y+7}" rx="5.4" ry="3.6" fill="${ir}" opacity=".85"/><circle cx="${x+2.5}" cy="${y+1}" r="2.6" fill="#fff"/>`;
    default: return base;
  }
}
function mouth(a,ex,d){
  const x=120,y=a.mouthY||130,l=a.line;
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
    case 'focus': return S(w,l,2.6)+(a.tongue?tongue:`<ellipse cx="${x+4}" cy="${y+5}" rx="3.6" ry="4.4" fill="#ff8da0"/>`);
    default: return S(w,l,2.6)+(ex==='idle'&&a.tongue?tongue:'');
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
function fluff(a,outlineOnly){
  const [hy,hrx,hry]=a.head,y=hy+14,e=120-hrx*Math.sqrt(1-(14/hry)**2);
  const p=`M${e+3} ${y-13} L${e-6} ${y-7} L${e} ${y-2} L${e-8} ${y+3} L${e+2} ${y+10}`;
  return both(outlineOnly?`<path d="${p}" ${st(a.line,3)}/>`:`<path d="${p}" fill="${a.fur}" stroke="${a.line}" stroke-width="3" stroke-linejoin="round"/>`);
}
function collar(a){
  if(a.noCollar) return '';
  if(a.bib) return bib(a);
  const [hy,hrx,hry]=a.head,y=hy+hry-6;
  /* a name tag can hang off-centre (tagDX) when something covers the middle, e.g. the goat's beard; it stays on the band */
  const tx=a.tag&&a.tagDX?120+a.tagDX:120,t=(tx-120+hrx*.6)/(hrx*1.2);
  return collarBand(a,[120-hrx*.6,y],[120,y+20],[120+hrx*.6,y],[tx,y+40*t*(1-t)+7]);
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
  return S(p,a.line,8)+S(p,a.collar||'#d63a30',4.5)+(a.tag?nameTag(a,K,a.tag):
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
  const head=`<ellipse cx="120" cy="${hy}" rx="${hrx}" ry="${hry}"`;
  const grad=`url(#${id}g)`;
  const body=a.body?a.body(a,d):`<ellipse cx="120" cy="198" rx="60" ry="44" fill="${grad}" stroke="${a.line}" stroke-width="3"/>`+d.E(120,206,34,26,a.fur2,false);
  const hXf=E.H?headXf(E.H,pos('H')):'';
  return `<svg viewBox="0 0 300 272" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${a.name} – ${EXPR.find(e=>e[0]===ex)[1]}">
  <defs><clipPath id="${id}">${head}/></clipPath>
    <radialGradient id="${id}g" cx=".36" cy=".28" r=".85"><stop offset="0" stop-color="${shade(a.fur,.35)}"/><stop offset=".55" stop-color="${a.fur}"/><stop offset="1" stop-color="${shade(a.fur,-.14)}"/></radialGradient></defs>
  <g transform="translate(10 0)"><g class="${opt.anim?'breath':''}">
    ${a.tail(a,d)}${body}${a.detail?a.detail(a,d):''}
    <ellipse cx="120" cy="${hy+hry-3}" rx="${hrx*.62}" ry="9" fill="#000" opacity=".1"/>${collar(a)}
  </g></g>
  ${keyboard(a,[...(opt.down||[]),...fp.down])}
  ${E.T?tailSvg(a,E.T,pos('T')):''}
  ${['L','R'].filter(s=>E[s]).map(s=>armSvg(a,s,pos(s))).join('')}
  <g transform="translate(10 0)"><g class="headG" transform="${hXf}"><g class="${opt.anim?'breath':''}">
    ${a.ears(a,d)}
    ${a.fluff?fluff(a):''}
    ${head} fill="${grad}" stroke="${a.line}" stroke-width="3"/>
    ${a.pattern?`<g clip-path="url(#${id})">${a.pattern(a,d)}</g>${head} fill="none" stroke="${a.line}" stroke-width="3"/>`:''}
    <g clip-path="url(#${id})"><ellipse cx="${120-hrx*.42}" cy="${hy-hry*.5}" rx="${hrx*.34}" ry="${hry*.18}" transform="rotate(-28 ${120-hrx*.42} ${hy-hry*.5})" fill="#fff" opacity="${a.shine??.32}"/></g>
    ${a.fluff?fluff(a,true):''}
    ${a.front(a,d)}<g class="face">${face(a,ex,opt.anim)}</g>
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
  const blushOp=ex==='shy'?.9:ex==='love'?.7:.42;
  const blush=`<g opacity="${blushOp}">${both(`<ellipse cx="${120-bdx}" cy="${by}" rx="11" ry="6.5" fill="#ff8fa3"/>`)}</g>`+(ex==='shy'?both(S(`M${120-bdx-6} ${by+1} l3 -5 M${120-bdx} ${by+1} l3 -5 M${120-bdx+6} ${by+1} l3 -5`,'#e0607a',1.6)):'');
  const eyes=e=>eye(120-dx,ey,e,a)+eye(120+dx,ey,e,a);
  return blush+`<g class="eyes">${eyes(ex)}</g>`+(anim?`<g class="blinkEyes">${eyes('blink')}</g>`:'')+(a.shades&&!['surprised','love','cry'].includes(ex)?shades(a,dx,ey):'')+mouth(a,ex,d)+extras(ex,a);
}
/* round black sunglasses (lucky cat) */
function shades(a,dx,ey){
  const L=120-dx,R=120+dx,g=x=>`<circle cx="${x}" cy="${ey}" r="14" fill="#1b1b22" stroke="#0d0d12" stroke-width="2.4"/><path d="M${x-7} ${ey-6} q4 -4 9 -3" ${st('#ffffff',2.4)} opacity=".55"/>`;
  return g(L)+g(R)+S(`M${L+14} ${ey-2} Q120 ${ey-7} ${R-14} ${ey-2} M${L-14} ${ey-3} L${L-30} ${ey-8} M${R+14} ${ey-3} L${R+30} ${ey-8}`,'#0d0d12',2.6);
}

