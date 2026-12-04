/* Office roles, gender looks and personalities for every pet (menu "Cài đặt…").
   - a role (vị trí) = a face for the resting pet + accessories + its own lines; any animal can take any role
   - a gender = a look only (brows / lashes / bow, collar colour, a brooch with the sign)
   - a personality (tính cách) = its own lines; chosen separately from the gender
   Everything is drawn here from scratch. This file keeps its names to itself and exports one global: KZX. */
const KZX=(()=>{
let seq=0;
const RAINBOW=['#e8463a','#f2a356','#f2c14e','#66c845','#5b8def','#b48cf2'];
const INK='#2b2230',st2=(c,w)=>`fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
const P=(d,c,w)=>`<path d="${d}" ${st2(c,w)}/>`;
const eyes=(a,f)=>{const dx=a.eyeDX||28,y=a.eyeY||104;return f(120-dx,y,-1)+f(120+dx,y,1);};
const white=(x,y,r=11.5)=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*1.12}" fill="#fff" stroke="${INK}" stroke-width="2.6"/>`;
/* faces */
const F={
  side:(a,k=1)=>eyes(a,(x,y)=>white(x,y)+`<circle cx="${x+5.5*k}" cy="${y+1}" r="4.6" fill="${INK}"/><circle cx="${x+7*k}" cy="${y-1}" r="1.4" fill="#fff"/>`+P(`M${x-12} ${y-9} L${x+12} ${y-9}`,INK,3.4)),
  wet:a=>eyes(a,(x,y)=>`<ellipse cx="${x}" cy="${y}" rx="13" ry="15" fill="${INK}"/><circle cx="${x-4}" cy="${y-5}" r="5.2" fill="#fff"/><circle cx="${x+4.5}" cy="${y+4}" r="2.6" fill="#fff"/><ellipse cx="${x}" cy="${y+10}" rx="8" ry="3.4" fill="#9fd8ff" opacity=".9"/>`+P(`M${x-11} ${y-17} Q${x} ${y-21} ${x+11} ${y-15}`,INK,2.6)),
  shut:a=>eyes(a,(x,y,k)=>P(`M${x-9*k} ${y-7} L${x+7*k} ${y} L${x-9*k} ${y+7}`,INK,3.8)),
  dead:a=>eyes(a,(x,y)=>white(x,y)+`<circle cx="${x}" cy="${y+3}" r="3.6" fill="${INK}"/><path d="M${x-13} ${y-14} h26 v12 q-13 5 -26 0Z" fill="${a.fur}"/>`+P(`M${x-12} ${y-2} Q${x} ${y+3} ${x+12} ${y-2}`,INK,2.8)+P(`M${x-9} ${y+14} Q${x} ${y+18} ${x+9} ${y+14}`,'#8a7a9a',2)),
  dots:a=>eyes(a,(x,y)=>`<circle cx="${x}" cy="${y}" r="3.2" fill="${INK}"/>`),
  smug:a=>eyes(a,(x,y,k)=>P(`M${x-9} ${y+2} Q${x} ${y-8} ${x+9} ${y+2}`,INK,3.6)+P(`M${x-10} ${y-13+2*k} L${x+10} ${y-13-2*k}`,INK,3)),
  huge:a=>eyes(a,(x,y)=>white(x,y,13)+`<circle cx="${x}" cy="${y}" r="2.6" fill="${INK}"/>`),
  angry:a=>eyes(a,(x,y,k)=>`<ellipse cx="${x}" cy="${y+3}" rx="8.5" ry="7.5" fill="${INK}"/><circle cx="${x+2}" cy="${y+2}" r="2" fill="#fff"/>`+P(`M${x-11*k} ${y-13} L${x+10*k} ${y-4}`,INK,4)),
  sad:a=>eyes(a,(x,y,k)=>`<ellipse cx="${x}" cy="${y+2}" rx="4.6" ry="5.6" fill="${INK}"/><circle cx="${x+1.4}" cy="${y}" r="1.5" fill="#fff"/>`+P(`M${x+9*k} ${y-9} L${x-8*k} ${y-14}`,INK,3)),
  glass:a=>eyes(a,(x,y)=>`<ellipse cx="${x}" cy="${y}" rx="14" ry="15.5" fill="${INK}"/><ellipse cx="${x}" cy="${y+6}" rx="10" ry="7" fill="#4a3a6a"/><circle cx="${x-4.5}" cy="${y-6}" r="5.6" fill="#fff"/><circle cx="${x+5}" cy="${y+3}" r="3" fill="#fff"/><circle cx="${x-5}" cy="${y+7}" r="1.6" fill="#fff"/>`+`<ellipse cx="${x}" cy="${y+13}" rx="9" ry="3" fill="#9fd8ff" opacity=".9"/>`),
  /* smiling eyes (closed arcs) with a sparkle */
  joy:a=>eyes(a,(x,y,k)=>P(`M${x-10} ${y+4} Q${x} ${y-10} ${x+10} ${y+4}`,INK,4)+P(`M${x+13*k} ${y-9} l${4*k} -4`,INK,2.2)),
  /* strict eyes glancing up at the clock, brows pulled down in the middle */
  strict:a=>eyes(a,(x,y,k)=>white(x,y)+`<circle cx="${x+4}" cy="${y-3}" r="5" fill="${INK}"/><circle cx="${x+5.6}" cy="${y-5}" r="1.5" fill="#fff"/>`+P(`M${x+11*k} ${y-18} L${x-9*k} ${y-12}`,INK,3.8)),
  /* money eyes: a gold coin with $ in each eye */
  coin:a=>eyes(a,(x,y)=>`<circle cx="${x}" cy="${y}" r="12" fill="#f2c14e" stroke="${INK}" stroke-width="2.6"/><circle cx="${x}" cy="${y}" r="8.4" fill="none" stroke="#c98a1e" stroke-width="1.4"/><text x="${x}" y="${y+5.4}" text-anchor="middle" font-size="15" font-weight="900" font-family="Segoe UI" fill="#8a5a0c">$</text>`),
  star:a=>eyes(a,(x,y)=>`<path transform="translate(${x} ${y})" d="M0 -13 L3.6 -4 L13 -4 L5.4 2 L8.4 12 L0 6 L-8.4 12 L-5.4 2 L-13 -4 L-3.6 -4Z" fill="#f2c14e" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`),
};
const M={
  scream:(a,w=15,h=21)=>{const y=(a.mouthY||130)+4;return `<ellipse cx="120" cy="${y}" rx="${w}" ry="${h}" fill="#7a1f33" stroke="${INK}" stroke-width="2.6"/><ellipse cx="120" cy="${y+h*.45}" rx="${w*.6}" ry="${h*.35}" fill="#ff7f97"/><rect x="${120-w*.5}" y="${y-h+3}" width="${w}" height="5" rx="2" fill="#fff"/>`;},
  smirk:a=>{const y=a.mouthY||130;return P(`M108 ${y+2} Q120 ${y+6} 134 ${y-5}`,INK,3)+P(`M134 ${y-9} L137 ${y-2}`,INK,2.4);},
  smile:a=>{const y=a.mouthY||130;return `<path d="M108 ${y-2} Q120 ${y+16} 132 ${y-2}Z" fill="#7a1f33" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><ellipse cx="120" cy="${y+6}" rx="5" ry="3" fill="#ff7f97"/>`;},
  flat:a=>{const y=a.mouthY||130;return P(`M110 ${y+1} L130 ${y+1}`,INK,3);},
  wob:a=>{const y=a.mouthY||130;return P(`M108 ${y+3} q4 -6 8 0 q4 6 8 0 q4 -6 8 0`,INK,2.8);},
  o:a=>{const y=a.mouthY||130;return `<ellipse cx="120" cy="${y+2}" rx="5" ry="6.5" fill="${INK}"/>`;},
  grin:a=>{const y=a.mouthY||130;return `<path d="M104 ${y-3} Q120 ${y+16} 136 ${y-3}Z" fill="#fff" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`+P(`M106 ${y+2} L134 ${y+2} M113 ${y-2} v9 M120 ${y-2} v11 M127 ${y-2} v9`,INK,1.4);},
  frown:a=>{const y=a.mouthY||130;return P(`M110 ${y+5} Q120 ${y-4} 130 ${y+5}`,INK,3);},
};
/* props (animal coordinates; head props go in the head group, body props on top of everything) */
const X={
  shades:a=>shades(a,a.eyeDX||28,a.eyeY||104),
  tear:a=>eyes(a,(x,y)=>P(`M${x} ${y+13} Q${x-3} ${y+28} ${x+1} ${y+40}`,'#7cc6ff',5)),
  sweat:a=>`<path d="M186 62 Q194 78 186 84 Q178 78 186 62Z" fill="#9fd8ff" stroke="#5aa9d6" stroke-width="1.6"/>`,
  anger:a=>P('M182 40 Q188 48 194 40 M200 46 Q192 52 200 58 M194 64 Q188 56 182 64 M176 58 Q184 52 176 46','#e8463a',3.6),
  q:a=>`<text x="186" y="58" font-size="34" font-weight="900" font-family="Segoe UI Black,Arial Black" fill="${INK}">?</text>`,
  hat:a=>{const t=a.head[0]-a.head[2];return `<path d="M72 ${t+14} Q120 ${t+30} 168 ${t+14} Q176 ${t+4} 160 ${t+4} L80 ${t+4} Q64 ${t+4} 72 ${t+14}Z" fill="#8a5a2a" stroke="${INK}" stroke-width="2.6"/><path d="M92 ${t+6} C92 ${t-24} 148 ${t-24} 148 ${t+6}Z" fill="#a8703a" stroke="${INK}" stroke-width="2.6"/><path d="M93 ${t} H147" ${st2('#e8463a',4)}/>`;},
  party:a=>{const t=a.head[0]-a.head[2];return `<path d="M104 ${t+8} L122 ${t-34} L140 ${t+8}Z" fill="#f39bb2" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><circle cx="122" cy="${t-36}" r="5" fill="#f2c14e" stroke="${INK}" stroke-width="2"/>`+P(`M110 ${t-4} l22 -8 M107 ${t+4} l28 -10`,'#fff',2.4);},
  bags:a=>eyes(a,(x,y)=>P(`M${x-9} ${y+15} Q${x} ${y+20} ${x+9} ${y+15}`,'#7a6a8a',2.4)),
  /* body props */
  tie:a=>{const y=a.head[0]+a.head[2]+6;return `<path d="M113 ${y} h14 l-3 8 l7 26 l-11 10 l-11 -10 l7 -26Z" fill="#e8463a" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`;},
  badge:a=>{const y=a.head[0]+a.head[2];return P(`M96 ${y-2} L132 ${y+26}`,'#3a5bd8',3)+`<rect x="122" y="${y+22}" width="26" height="32" rx="4" fill="#fff" stroke="${INK}" stroke-width="2.4"/><rect x="128" y="${y+27}" width="14" height="11" rx="2" fill="#9fd0f5"/>`+P(`M127 ${y+43} h16 M127 ${y+48} h11`,INK,1.6);},
  like:a=>`<g transform="translate(196 150)"><rect x="-10" y="0" width="22" height="20" rx="6" fill="${a.limb||a.fur}" stroke="${INK}" stroke-width="2.6"/><path d="M-4 2 Q-6 -16 4 -18 Q10 -16 6 2Z" fill="${a.limb||a.fur}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/></g>`,
  burger:a=>`<g transform="translate(22 150)"><path d="M2 14 Q2 0 18 0 Q34 0 34 14Z" fill="#e0a050" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="M0 16 h36" ${st2('#6fbf4a',4)}/><path d="M1 21 h34" ${st2('#7a3a1a',5)}/><path d="M2 25 h32 q0 8 -8 8 h-16 q-8 0 -8 -8Z" fill="#e0a050" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><circle cx="12" cy="6" r="1" fill="#fff"/><circle cx="20" cy="4" r="1" fill="#fff"/><circle cx="26" cy="8" r="1" fill="#fff"/></g>`,
  seed:a=>`<g transform="translate(120 172)"><path d="M0 -12 C8 -6 8 8 0 14 C-8 8 -8 -6 0 -12Z" fill="#f4ecd8" stroke="${INK}" stroke-width="2.2"/><path d="M0 -8 V10" ${st2('#3a3030',1.6)}/></g>`,
  glasses:a=>{const dx=a.eyeDX||28,y=a.eyeY||104,L=120-dx,R=120+dx;return `<circle cx="${L}" cy="${y}" r="15" fill="#fff" fill-opacity=".22" stroke="${INK}" stroke-width="3"/><circle cx="${R}" cy="${y}" r="15" fill="#fff" fill-opacity=".22" stroke="${INK}" stroke-width="3"/>`+P(`M${L+15} ${y-2} Q120 ${y-8} ${R-15} ${y-2} M${L-15} ${y-3} l-12 -5 M${R+15} ${y-3} l12 -5`,INK,3);},
  headset:a=>{const [hy,rx,ry]=a.head,t=hy-ry,my=(a.mouthY||130)+4;return P(`M${120-rx+4} ${hy-6} C${120-rx} ${t-14} ${120+rx} ${t-14} ${120+rx-4} ${hy-6}`,INK,5)+
    `<rect x="${120-rx-6}" y="${hy-14}" width="14" height="26" rx="6" fill="#3a3550" stroke="${INK}" stroke-width="2.4"/><rect x="${120+rx-8}" y="${hy-14}" width="14" height="26" rx="6" fill="#3a3550" stroke="${INK}" stroke-width="2.4"/>`+
    P(`M${120-rx+2} ${hy+10} Q${120-rx+4} ${my+8} ${104} ${my+6}`,INK,3)+`<ellipse cx="106" cy="${my+6}" rx="5" ry="3.6" fill="#3a3550" stroke="${INK}" stroke-width="2"/>`;},
  folder:a=>`<g transform="translate(18 150) rotate(-8)"><rect x="2" y="-4" width="30" height="36" rx="2" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M0 4 h14 l4 -5 h18 v36 h-36Z" fill="#f2c14e" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M6 14 h22 M6 21 h16" ${st2('#8a5a0c',2)}/></g>`,
  mega:a=>`<g transform="translate(188 138) rotate(-18)"><path d="M0 8 L24 -4 V30 L0 18Z" fill="#e8463a" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><rect x="-8" y="8" width="9" height="10" rx="2" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M30 4 l8 -5 M31 13 h10 M30 22 l8 5" ${st2(INK,2.4)}/></g>`,
  clock:a=>`<g transform="translate(200 52)"><circle r="16" fill="#fff" stroke="${INK}" stroke-width="2.8"/><path d="M0 0 V-10 M0 0 L7 4" ${st2(INK,2.6)}/><circle r="2" fill="#e8463a"/></g>`,
  calc:a=>`<g transform="translate(20 148) rotate(-10)"><rect width="30" height="38" rx="4" fill="#5e5868" stroke="${INK}" stroke-width="2.4"/><rect x="4" y="4" width="22" height="9" rx="2" fill="#c9f0dc"/>${[0,1,2].map(r=>[0,1,2].map(c=>`<rect x="${4+c*8}" y="${17+r*7}" width="6" height="5" rx="1" fill="${r==2&&c==2?'#e8463a':'#fff'}"/>`).join('')).join('')}</g>`,
  phone:a=>`<g transform="translate(192 146) rotate(14)"><rect width="18" height="32" rx="4" fill="#3a3550" stroke="${INK}" stroke-width="2.4"/><rect x="3" y="4" width="12" height="20" rx="1.5" fill="#9fd0f5"/></g>`,
  /* head top */
  crown:a=>{const t=a.head[0]-a.head[2];return `<path d="M92 ${t+12} L88 ${t-16} L104 ${t-4} L120 ${t-22} L136 ${t-4} L152 ${t-16} L148 ${t+12}Z" fill="#f2c14e" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><circle cx="120" cy="${t+2}" r="4" fill="#e8463a" stroke="${INK}" stroke-width="1.6"/><circle cx="102" cy="${t+4}" r="2.6" fill="#5b8def"/><circle cx="138" cy="${t+4}" r="2.6" fill="#5b8def"/>`;},
  cap:a=>{const t=a.head[0]-a.head[2];return `<path d="M82 ${t+14} C82 ${t-18} 158 ${t-18} 158 ${t+14}Z" fill="#2f3a5a" stroke="${INK}" stroke-width="2.6"/><path d="M78 ${t+14} H162 Q170 ${t+22} 150 ${t+22} H90 Q70 ${t+22} 78 ${t+14}Z" fill="#1f2740" stroke="${INK}" stroke-width="2.4"/><path d="M120 ${t-8} l5 6 l-5 6 l-5 -6Z" fill="#f2c14e" stroke="${INK}" stroke-width="1.6"/>`;},
  beret:a=>{const t=a.head[0]-a.head[2];return `<ellipse cx="126" cy="${t+4}" rx="40" ry="15" fill="#e8463a" stroke="${INK}" stroke-width="2.6" transform="rotate(-10 126 ${t+4})"/>`+P(`M130 ${t-10} q4 -8 10 -6`,INK,3);},
  /* pen tucked on the side of the head, above the eye: it lies fully on the head so it never hangs in the air */
  pen:a=>{const [hy,rx,ry]=a.head,x=120+rx*.5,y=hy-ry*.56;return `<g transform="translate(${x} ${y}) rotate(64)"><rect x="-2.6" y="-14" width="5.2" height="22" rx="1.3" fill="#f2c14e" stroke="${INK}" stroke-width="1.6"/><path d="M-2.6 8 L0 14 L2.6 8Z" fill="#f6e0c0" stroke="${INK}" stroke-width="1.4"/><rect x="-2.6" y="-18" width="5.2" height="4.4" rx="1.3" fill="#f39bb2" stroke="${INK}" stroke-width="1.4"/></g>`;},
  bulb:a=>`<g transform="translate(200 50)"><path d="M0 -16 C12 -16 14 -2 7 4 V10 H-7 V4 C-14 -2 -12 -16 0 -16Z" fill="#ffe14a" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M-5 14 h10" ${st2(INK,2.4)}/><path d="M-18 -18 l5 5 M18 -18 l-5 5 M0 -26 v6" ${st2('#f2a356',2.4)}/></g>`,
  /* neck */
  bowtie:a=>{const y=a.head[0]+a.head[2]+8;return `<path d="M120 ${y} L102 ${y-9} V${y+9}Z M120 ${y} L138 ${y-9} V${y+9}Z" fill="#e8463a" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><circle cx="120" cy="${y}" r="4" fill="#c2384f" stroke="${INK}" stroke-width="2"/>`;},
  whistle:a=>{const y=a.head[0]+a.head[2];return P(`M104 ${y-2} L128 ${y+22}`,'#3a3550',2.6)+`<g transform="translate(126 ${y+20})"><rect x="0" y="0" width="18" height="11" rx="5" fill="#c9d2dc" stroke="${INK}" stroke-width="2"/><rect x="14" y="2" width="9" height="6" rx="2" fill="#c9d2dc" stroke="${INK}" stroke-width="2"/><circle cx="7" cy="5.5" r="2.2" fill="${INK}"/></g>`;},
  /* top-left corner */
  notes:a=>`<g transform="translate(14 46)"><rect x="0" y="0" width="22" height="22" fill="#ffe14a" stroke="${INK}" stroke-width="2" transform="rotate(-8)"/><path d="M4 7 h13 M4 13 h9" ${st2('#8a6a10',1.8)} transform="rotate(-8)"/><rect x="14" y="26" width="22" height="22" fill="#f39bb2" stroke="${INK}" stroke-width="2" transform="rotate(7 25 37)"/><path d="M18 34 h13 M18 40 h8" ${st2('#8a2a4a',1.8)} transform="rotate(7 25 37)"/></g>`,
  chart:a=>`<g transform="translate(10 40)"><rect width="42" height="34" rx="3" fill="#fff" stroke="${INK}" stroke-width="2.4"/><rect x="6" y="20" width="6" height="9" fill="#5b8def"/><rect x="15" y="14" width="6" height="15" fill="#66c845"/><rect x="24" y="8" width="6" height="21" fill="#f2a356"/><path d="M5 18 L18 10 L28 5 L37 3" ${st2('#e8463a',2.2)}/><path d="M32 2 l6 1 l-2 6" ${st2('#e8463a',2.2)}/></g>`,
  balloon:a=>`<g transform="translate(30 56)"><path d="M0 14 q-4 22 2 46" ${st2(INK,1.6)}/><ellipse cx="0" cy="0" rx="13" ry="16" fill="#5b8def" stroke="${INK}" stroke-width="2.4"/><ellipse cx="-5" cy="-6" rx="3" ry="5" fill="#fff" opacity=".6"/><ellipse cx="20" cy="14" rx="11" ry="14" fill="#f39bb2" stroke="${INK}" stroke-width="2.4"/></g>`,
  mail:a=>`<g transform="translate(12 52)"><rect width="36" height="24" rx="3" fill="#fff" stroke="${INK}" stroke-width="2.4"/><path d="M2 3 L18 15 L34 3" ${st2(INK,2.2)}/><circle cx="34" cy="2" r="7" fill="#e8463a" stroke="${INK}" stroke-width="2"/><text x="34" y="6" text-anchor="middle" font-size="10" font-weight="900" font-family="Segoe UI" fill="#fff">9</text></g>`,
  /* lower left */
  brief:a=>`<g transform="translate(14 152)"><path d="M12 0 q0 -8 8 -8 h4 q8 0 8 8" ${st2(INK,3)}/><rect width="44" height="30" rx="4" fill="#8a5a2a" stroke="${INK}" stroke-width="2.4"/><path d="M0 12 h44" ${st2('#5a3418',2.4)}/><rect x="18" y="8" width="8" height="8" rx="1.5" fill="#f2c14e" stroke="${INK}" stroke-width="1.6"/></g>`,
  clip:a=>`<g transform="translate(16 146) rotate(-8)"><rect width="32" height="42" rx="3" fill="#c98a50" stroke="${INK}" stroke-width="2.4"/><rect x="4" y="6" width="24" height="32" fill="#fff"/><rect x="10" y="-4" width="12" height="9" rx="2" fill="#9aa7b4" stroke="${INK}" stroke-width="1.8"/><path d="M7 14 l3 3 l5 -6 M7 24 l3 3 l5 -6" ${st2('#3aa35a',2.2)}/><path d="M18 15 h8 M18 25 h8 M8 33 h18" ${st2('#9aa7b4',1.8)}/></g>`,
  bag:a=>`<g transform="translate(18 150)"><path d="M12 6 L8 -4 H30 L26 6 C42 12 44 36 19 36 C-6 36 -4 12 12 6Z" fill="#c9a96e" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M11 6 H27" ${st2('#8a5a2a',3)}/><text x="19" y="29" text-anchor="middle" font-size="16" font-weight="900" font-family="Segoe UI" fill="#6b4317">$</text></g>`,
  palette:a=>`<g transform="translate(14 152)"><path d="M22 0 C40 0 46 14 40 24 C36 30 30 24 26 28 C22 34 10 34 4 26 C-4 14 6 0 22 0Z" fill="#e8d0a8" stroke="${INK}" stroke-width="2.4"/><circle cx="12" cy="12" r="4" fill="#e8463a"/><circle cx="23" cy="8" r="4" fill="#5b8def"/><circle cx="33" cy="13" r="4" fill="#66c845"/><circle cx="12" cy="23" r="3.4" fill="#f2c14e"/></g>`,
  bell:a=>`<g transform="translate(16 164)"><path d="M4 16 C4 0 34 0 34 16Z" fill="#f2c14e" stroke="${INK}" stroke-width="2.4"/><rect x="0" y="16" width="38" height="6" rx="3" fill="#8a5a2a" stroke="${INK}" stroke-width="2"/><circle cx="19" cy="1" r="4" fill="#f2c14e" stroke="${INK}" stroke-width="2"/><path d="M-6 2 l-5 -4 M44 2 l5 -4" ${st2('#f2a356',2.4)}/></g>`,
  pillow:a=>`<g transform="translate(12 156) rotate(-10)"><rect width="46" height="28" rx="12" fill="#cfe4ff" stroke="${INK}" stroke-width="2.4"/><path d="M8 8 q15 8 30 0 M8 20 q15 -8 30 0" ${st2('#9fc0ee',1.8)}/></g>`,
  trophy:a=>`<g transform="translate(18 148)"><path d="M8 0 h24 v10 q0 14 -12 16 q-12 -2 -12 -16Z" fill="#f2c14e" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M8 4 q-10 0 -8 8 q2 6 9 6 M32 4 q10 0 8 8 q-2 6 -9 6" ${st2(INK,2.4)}/><rect x="16" y="26" width="8" height="8" fill="#f2c14e" stroke="${INK}" stroke-width="2"/><rect x="8" y="34" width="24" height="6" rx="2" fill="#8a5a2a" stroke="${INK}" stroke-width="2"/><text x="20" y="16" text-anchor="middle" font-size="11" font-weight="900" font-family="Segoe UI" fill="#8a5a0c">1</text></g>`,
  /* lower right */
  wrench:a=>`<g transform="translate(198 162) rotate(35)"><rect x="-4" y="-8" width="8" height="30" rx="3" fill="#9aa7b4" stroke="${INK}" stroke-width="2.2"/><path d="M-10 -22 a10 10 0 1 0 20 0 l-6 2 v8 h-8 v-8Z" fill="#c9d2dc" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/></g>`,
  loupe:a=>`<g transform="translate(198 152)"><path d="M8 8 L22 24" ${st2(INK,7)}/><path d="M8 8 L22 24" ${st2('#8a5a2a',3.4)}/><circle r="13" fill="#cfe9ff" fill-opacity=".7" stroke="${INK}" stroke-width="3"/><path d="M-7 -3 q3 -6 9 -6" ${st2('#fff',2.4)}/></g>`,
  box:a=>`<g transform="translate(182 152)"><path d="M0 8 L18 0 L36 8 V30 L18 38 L0 30Z" fill="#d9a86a" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M0 8 L18 16 L36 8 M18 16 V38" ${st2(INK,2.2)}/><path d="M9 4 L27 12 V20" ${st2('#f6e0c0',4)}/></g>`,
  torch:a=>`<g transform="translate(196 160) rotate(-30)"><rect x="-5" y="0" width="10" height="26" rx="3" fill="#3a3550" stroke="${INK}" stroke-width="2.2"/><path d="M-9 -10 h18 l-4 10 h-10Z" fill="#5e5868" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="M-12 -14 L-22 -40 L22 -40 L12 -14Z" fill="#ffe14a" opacity=".45"/></g>`,
  stamp:a=>`<g transform="translate(190 150) rotate(12)"><rect x="6" y="0" width="12" height="16" rx="5" fill="#8a5a2a" stroke="${INK}" stroke-width="2.2"/><rect x="0" y="14" width="24" height="9" rx="2" fill="#5a3418" stroke="${INK}" stroke-width="2.2"/><rect x="-6" y="28" width="36" height="14" rx="2" fill="none" stroke="#e8463a" stroke-width="2.4"/><text x="12" y="39" text-anchor="middle" font-size="10" font-weight="900" font-family="Segoe UI" fill="#e8463a">DUYỆT</text></g>`,
  /* ---- one-of-a-kind items: each belongs to exactly one position ---- */
  ceo:a=>`<g transform="translate(10 162)"><path d="M0 18 L8 0 H46 L54 18Z" fill="#3a3550" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><text x="27" y="14" text-anchor="middle" font-size="11" font-weight="900" font-family="Segoe UI" fill="#f2c14e">CEO</text></g>`,
  receipt:a=>`<g transform="translate(188 142) rotate(8)"><path d="M0 0 h24 v40 l-4 -3 l-4 3 l-4 -3 l-4 3 l-4 -3 l-4 3Z" fill="#fff" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="M4 8 h16 M4 14 h12 M4 20 h16 M4 26 h9" ${st2('#9aa7b4',1.8)}/><path d="M14 31 h6" ${st2('#e8463a',2.2)}/></g>`,
  scroll:a=>`<g transform="translate(186 144) rotate(-6)"><rect x="2" y="4" width="26" height="34" fill="#fff6dc" stroke="${INK}" stroke-width="2.2"/><rect x="0" y="0" width="30" height="7" rx="3.5" fill="#e8d0a0" stroke="${INK}" stroke-width="2"/><path d="M7 14 h16 M7 20 h16 M7 26 h10" ${st2('#9a8a6a',1.8)}/><circle cx="22" cy="32" r="5" fill="#e8463a" stroke="${INK}" stroke-width="1.6"/></g>`,
  hourglass:a=>`<g transform="translate(192 146)"><path d="M0 0 h22 M0 36 h22" ${st2(INK,3.4)}/><path d="M3 2 h16 q0 12 -8 16 q8 4 8 16 h-16 q0 -12 8 -16 q-8 -4 -8 -16Z" fill="#cfe9ff" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="M7 31 h8 l-4 -7Z M8 6 h6 l-3 6Z" fill="#f2a356"/></g>`,
  heart:a=>`<g transform="translate(12 44)"><path d="M0 4 q0 -6 8 -6 h24 q8 0 8 6 v16 q0 6 -8 6 h-14 l-8 8 v-8 h-2 q-8 0 -8 -6Z" fill="#fff" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="M20 22 C8 14 11 4 20 10 C29 4 32 14 20 22Z" fill="#ff4f74"/></g>`,
  finger:a=>`<g transform="translate(14 150)"><rect width="34" height="40" rx="5" fill="#5e5868" stroke="${INK}" stroke-width="2.4"/><rect x="5" y="5" width="24" height="20" rx="3" fill="#9fe0b4"/><path d="M11 20 q0 -10 6 -10 q6 0 6 10 M14 20 q0 -6 3 -6 q3 0 3 6" ${st2('#1f6a3a',1.6)}/><circle cx="17" cy="32" r="3" fill="#66c845"/></g>`,
  stapler:a=>`<g transform="translate(12 166)"><path d="M0 14 h44 v8 h-44Z" fill="#3a3550" stroke="${INK}" stroke-width="2.2"/><path d="M2 12 L40 0 q6 0 6 6 v6Z" fill="#e8463a" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/></g>`,
  plant:a=>`<g transform="translate(190 146)"><path d="M12 22 C0 16 -2 4 4 0 C8 6 12 12 12 22 C12 10 18 2 26 2 C26 12 20 20 12 22Z" fill="#66c845" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="M2 22 h20 l-3 16 h-14Z" fill="#c9764a" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/></g>`,
  camera:a=>`<g transform="translate(12 154)"><rect x="12" y="-6" width="14" height="8" rx="2" fill="#3a3550" stroke="${INK}" stroke-width="2"/><rect width="44" height="28" rx="5" fill="#5e5868" stroke="${INK}" stroke-width="2.4"/><circle cx="22" cy="14" r="9" fill="#cfe9ff" stroke="${INK}" stroke-width="2.4"/><circle cx="22" cy="14" r="4" fill="#3a3550"/><circle cx="38" cy="7" r="2.4" fill="#e8463a"/></g>`,
  book:a=>`<g transform="translate(14 150) rotate(-8)"><rect width="32" height="40" rx="3" fill="#5b8def" stroke="${INK}" stroke-width="2.4"/><rect x="5" y="0" width="4" height="40" fill="#3a5bd8"/><rect x="13" y="8" width="14" height="9" rx="1.5" fill="#fff"/><path d="M-3 6 h6 M-3 14 h6 M-3 22 h6 M-3 30 h6" ${st2(INK,2)}/></g>`,
  calendar:a=>`<g transform="translate(12 42)"><rect width="38" height="36" rx="4" fill="#fff" stroke="${INK}" stroke-width="2.4"/><path d="M0 4 q0 -4 4 -4 h30 q4 0 4 4 v8 h-38Z" fill="#e8463a" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M10 -4 v8 M28 -4 v8" ${st2(INK,3)}/><text x="19" y="31" text-anchor="middle" font-size="16" font-weight="900" font-family="Segoe UI" fill="${INK}">T4</text></g>`,
  piggy:a=>`<g transform="translate(10 156)"><ellipse cx="24" cy="16" rx="22" ry="15" fill="#f8bfcc" stroke="${INK}" stroke-width="2.4"/><path d="M8 4 l-2 -8 l8 4" fill="#f8bfcc" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><ellipse cx="42" cy="16" rx="6" ry="5" fill="#f39bb2" stroke="${INK}" stroke-width="2"/><circle cx="33" cy="11" r="1.8" fill="${INK}"/><path d="M18 1 h10" ${st2(INK,2.6)}/><path d="M12 29 v5 M34 29 v5" ${st2(INK,3)}/><circle cx="23" cy="-6" r="5" fill="#f2c14e" stroke="${INK}" stroke-width="1.8"/></g>`,
  gantt:a=>`<g transform="translate(8 40)"><rect width="46" height="36" rx="3" fill="#fff" stroke="${INK}" stroke-width="2.4"/><path d="M6 9 h18" ${st2('#5b8def',5)}/><path d="M16 18 h20" ${st2('#f2a356',5)}/><path d="M28 27 h12" ${st2('#e8463a',5)}/></g>`,
  stopwatch:a=>`<g transform="translate(202 160)"><rect x="-4" y="-22" width="8" height="6" rx="2" fill="#9aa7b4" stroke="${INK}" stroke-width="2"/><circle r="16" fill="#fff" stroke="${INK}" stroke-width="2.8"/><path d="M0 0 V-10" ${st2('#e8463a',2.8)}/><path d="M11 -15 l5 -4" ${st2(INK,3)}/><circle r="2" fill="${INK}"/></g>`,
  bug:a=>`<g transform="translate(30 60)"><path d="M-14 -8 l-8 -4 M-14 2 h-10 M-14 12 l-8 4 M14 -8 l8 -4 M14 2 h10 M14 12 l8 4 M-5 -16 l-4 -7 M5 -16 l4 -7" ${st2(INK,2.2)}/><ellipse cx="0" cy="2" rx="14" ry="17" fill="#e8463a" stroke="${INK}" stroke-width="2.4"/><path d="M0 -15 V19" ${st2(INK,2)}/><circle cx="-6" cy="-2" r="2.6" fill="${INK}"/><circle cx="6" cy="6" r="2.6" fill="${INK}"/><path d="M-13 -9 q13 -12 26 0Z" fill="${INK}"/></g>`,
  gift:a=>`<g transform="translate(186 150)"><rect x="0" y="10" width="34" height="26" rx="2" fill="#f39bb2" stroke="${INK}" stroke-width="2.4"/><rect x="-3" y="2" width="40" height="10" rx="2" fill="#f8bfcc" stroke="${INK}" stroke-width="2.4"/><path d="M17 2 V36" ${st2('#e8463a',5)}/><path d="M17 2 C6 -10 0 2 17 2 C34 2 28 -10 17 2Z" fill="#e8463a" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/></g>`,
  truck:a=>`<g transform="translate(6 46)"><rect x="0" y="0" width="30" height="22" rx="2" fill="#f2a356" stroke="${INK}" stroke-width="2.4"/><path d="M30 8 h12 l6 8 v6 h-18Z" fill="#fff" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><circle cx="10" cy="24" r="5.5" fill="#3a3550" stroke="${INK}" stroke-width="2"/><circle cx="38" cy="24" r="5.5" fill="#3a3550" stroke="${INK}" stroke-width="2"/></g>`,
  chess:a=>`<g transform="translate(22 148)"><path d="M12 -8 v-9 M7 -13 h10" ${st2(INK,3)}/><path d="M4 0 h16 l-3 22 h-10Z" fill="#f2c14e" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><ellipse cx="12" cy="-2" rx="8" ry="6" fill="#f2c14e" stroke="${INK}" stroke-width="2.4"/><rect x="-1" y="22" width="26" height="8" rx="3" fill="#c98a1e" stroke="${INK}" stroke-width="2.4"/></g>`,
  monocle:a=>{const dx=a.eyeDX||28,y=a.eyeY||104,R=120+dx;return `<circle cx="${R}" cy="${y}" r="15" fill="#fff" fill-opacity=".22" stroke="#c98a1e" stroke-width="3.4"/>`+P(`M${R+11} ${y+11} q10 16 4 34`,'#c98a1e',2);},
  tablet:a=>`<g transform="translate(14 148) rotate(-8)"><rect width="34" height="44" rx="5" fill="#3a3550" stroke="${INK}" stroke-width="2.4"/><rect x="4" y="5" width="26" height="32" rx="2" fill="#cfe9ff"/><path d="M8 12 h14 M8 19 h18 M8 26 h10" ${st2('#5b8def',2)}/></g>`,
  keys:a=>`<g transform="translate(196 148)"><circle r="9" fill="none" stroke="${INK}" stroke-width="3"/><path d="M0 9 V34 M0 26 h7 M0 32 h5" ${st2('#f2c14e',5)}/><path d="M0 9 V34 M0 26 h7 M0 32 h5" ${st2(INK,1.4)}/><path d="M6 6 L20 22 M20 22 l5 -2 M16 18 l5 -2" ${st2('#c9d2dc',4)}/></g>`,
  mic:a=>`<g transform="translate(198 150) rotate(20)"><rect x="-5" y="12" width="10" height="26" rx="4" fill="#3a3550" stroke="${INK}" stroke-width="2.2"/><ellipse cx="0" cy="2" rx="10" ry="12" fill="#9aa7b4" stroke="${INK}" stroke-width="2.4"/><path d="M-8 -2 h16 M-9 4 h18" ${st2('#5e5868',1.6)}/></g>`,
  slide:a=>`<g transform="translate(6 38)"><rect width="50" height="34" rx="2" fill="#fff" stroke="${INK}" stroke-width="2.4"/><path d="M25 34 v8 M15 44 h20" ${st2(INK,2.6)}/><circle cx="14" cy="15" r="8" fill="#5b8def"/><path d="M14 15 V7 A8 8 0 0 1 22 15Z" fill="#f2a356"/><path d="M28 10 h16 M28 17 h16 M28 24 h10" ${st2('#9aa7b4',2.2)}/></g>`,
  cup:a=>`<g transform="translate(34 150)"><path d="M0 0 h26 l-3 26 q-10 5 -20 0Z" fill="#fff" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M2 8 h22" ${st2('#c98a50',5)}/><path d="M13 0 V-14" ${st2('#e8463a',3)}/></g>`,
  coin:a=>[[30,60],[206,84],[24,120]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="9" fill="#f2c14e" stroke="${INK}" stroke-width="2.2"/><text x="${x}" y="${y+4}" text-anchor="middle" font-size="11" font-weight="900" font-family="Segoe UI" fill="#8a5a0c">$</text>`).join(''),
  zzz:a=>`<g font-family="Segoe UI Black,Arial Black" font-weight="900" fill="${INK}"><text x="180" y="62" font-size="16">z</text><text x="192" y="46" font-size="22">Z</text><text x="208" y="28" font-size="14">z</text></g>`,
};
/* Gender = a look only (personality is its own choice, see PERSONA). Things that sit on the head keep clear of the
   ears and of the role's hats: lashes at the eyes, a kerchief knot at the collar, a bow clipped low on the side of the head; the sign is a badge in
   the top-right corner of the window, clear of the animal. [label, collar colour, head overlay, body overlay] */
const lash=(x,y,k)=>P(`M${x+8*k} ${y-8} l${5*k} -5 M${x+11*k} ${y-3} l${7*k} -2 M${x+3*k} ${y-11} l${2*k} -6`,INK,2.2);
const chest=a=>[268,20];
const GENDER={
  nam:{label:'Nam',collar:'#3a6fd8',
    /* no brows here: they got mixed up with the animal's own brows. A blue kerchief knot at the side of the collar instead */
    head:a=>{const [hy,rx,ry]=a.head,y=a.collarAt?a.collarAt[0]:hy+ry-5,x=120+(a.collarAt?a.collarAt[1]:rx*.56)*.82;
      return `<path d="M${x-3} ${y+2} L${x-12} ${y+22} L${x+2} ${y+16}Z M${x+3} ${y+2} L${x+15} ${y+19} L${x+2} ${y+16}Z" fill="#3a6fd8" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><circle cx="${x}" cy="${y+3}" r="5" fill="#5b8def" stroke="${INK}" stroke-width="2.2"/>`;},
    body:a=>{const [x,y]=chest(a);return `<circle cx="${x}" cy="${y}" r="10" fill="#3a6fd8" stroke="${INK}" stroke-width="2.2"/><circle cx="${x-1.5}" cy="${y+1.5}" r="3.8" fill="none" stroke="#fff" stroke-width="2.2"/>`+P(`M${x+1.5} ${y-1.5} L${x+5.5} ${y-5.5} M${x+1.8} ${y-5.8} H${x+5.8} V${y-1.8}`,'#fff',2.2);}},
  nu:{label:'Nữ',collar:'#f06aa0',
    head:a=>{const [hy,rx,ry]=a.head,bx=120-rx*.9,by=hy-ry*.22,[bly,bdx]=a.blush||[124,46];
      return eyes(a,(ex,ey,k)=>lash(ex,ey,k))+both(`<ellipse cx="${120-bdx}" cy="${bly}" rx="13" ry="8" fill="#ff6f9c" opacity=".4"/>`)+
        `<g transform="rotate(-24 ${bx} ${by})"><path d="M${bx} ${by} L${bx-14} ${by-9} V${by+9}Z M${bx} ${by} L${bx+14} ${by-9} V${by+9}Z" fill="#f06aa0" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><circle cx="${bx}" cy="${by}" r="4" fill="#d6427c" stroke="${INK}" stroke-width="2"/></g>`;},
    body:a=>{const [x,y]=chest(a);return `<circle cx="${x}" cy="${y}" r="10" fill="#f06aa0" stroke="${INK}" stroke-width="2.2"/><circle cx="${x}" cy="${y-2.5}" r="3.8" fill="none" stroke="#fff" stroke-width="2.2"/>`+P(`M${x} ${y+1.5} V${y+7} M${x-3} ${y+4.5} H${x+3}`,'#fff',2.2);}},
  lgbt:{label:'LGBT',collar:'rainbow',
    head:a=>{const cs=['#e8463a','#f2c14e','#5b8def'],[bly,bdx]=a.blush||[124,46],dx=a.eyeDX||28,ey=a.eyeY||104;
      const star=(sx,sy,r)=>`<path transform="translate(${sx} ${sy})" d="M0 ${-r} L${r*.28} ${-r*.28} L${r} 0 L${r*.28} ${r*.28} L0 ${r} L${-r*.28} ${r*.28} L${-r} 0 L${-r*.28} ${-r*.28}Z" fill="#fff" stroke="${INK}" stroke-width="1.4"/>`;
      return both(cs.map((c,i)=>`<path d="M${120-bdx-8} ${bly-4+i*4.5} h16" ${st2(c,3.4)}/>`).join(''))+star(120+dx+18,ey-16,5)+star(120-dx-17,ey-20,3.6);},
    body:a=>{const [x,y]=chest(a),id='rb'+(++seq),cs=RAINBOW;
      return `<clipPath id="${id}"><circle cx="${x}" cy="${y}" r="10"/></clipPath><g clip-path="url(#${id})">${cs.map((c,i)=>`<rect x="${x-10}" y="${(y-10+i*20/6).toFixed(1)}" width="20" height="${(20/6+.5).toFixed(1)}" fill="${c}"/>`).join('')}</g><circle cx="${x}" cy="${y}" r="10" fill="none" stroke="${INK}" stroke-width="2.2"/>`;}},
};
/* id: [meme name, caption, face parts…, {head:[props], body:[props]}] */
const MEME={
  ty:['Bé thực tập','Meme: Chuột mắt long lanh','“Dạ, em pha cà phê ạ”',a=>F.glass(a)+M.wob(a),{head:['sweat'],body:['cup','notes']}],
  suu:['Thợ cày KPI','Meme: Làm trâu làm ngựa','“Tháng này em gánh”',a=>F.dead(a)+M.flat(a),{head:['bags'],body:['tie','chart']}],
  dan:['Sếp tổng','Meme: Hổ báo cáo chồn','“Deadline đâu?”',a=>F.angry(a)+M.frown(a),{head:['anger'],body:['ceo','mail']}],
  mao:['Kế toán khó tính','Meme: Mèo liếc','“Thiếu một tờ hoá đơn”',a=>F.side(a,-1)+M.flat(a),{head:['glasses'],body:['calc','receipt']}],
  thin:['Chủ tịch','Meme: Rồng ngơ','“Tầm nhìn 2030!”',a=>F.huge(a)+M.grin(a),{head:['crown'],body:['scroll']}],
  ty2:['Sale chốt đơn','Meme: Rắn đội mũ cao bồi','“Chốt đơn không anh ơi?”',a=>F.smug(a)+M.smirk(a),{head:['hat'],body:['trophy','like']}],
  ngo:['Dân chạy deadline','Meme: Ngựa chạy deadline','“Còn 5 phút nữa!”',a=>F.huge(a)+M.wob(a),{head:[],body:['folder','hourglass']}],
  mui:['Tổng đài viên','Meme: Dê hét','“Dạ em nghe ạ AAAA!”',a=>F.joy(a)+M.smile(a),{head:['headset'],body:['heart']}],
  than:['Dân IT','Meme: Khỉ liếc','“Khởi động lại chưa?”',a=>F.side(a,1)+M.flat(a),{head:['bulb'],body:['badge','wrench']}],
  dau:['Trùm chấm công','Meme: Gà gáy sáng','“7 giờ đã có mặt!”',a=>F.strict(a)+M.flat(a),{head:['clock'],body:['finger']}],
  tuat:['Bảo vệ','Meme: Doge liếc','“Thẻ nhân viên đâu?”',a=>F.side(a,-1)+M.smirk(a),{head:['cap'],body:['whistle','torch']}],
  hoi:['Thủ lĩnh văn phòng phẩm','Meme: Lợn chill','“Ai đặt trà sữa, em gom đơn”',a=>F.smug(a)+M.smirk(a),{head:[],body:['stapler','plant']}],
  panda:['Dân design','Meme: Gấu trúc mắt thâm','“Sửa nhẹ lần thứ 9”',a=>F.dead(a)+M.flat(a),{head:['beret','pen'],body:['palette']}],
  capy:['Sếp phòng','Meme: Capybara "Ok I pull up"','“Cứ bình tĩnh”',a=>M.flat(a),{head:['shades'],body:['brief']}],
  tho:['HR','Meme: Thỏ nghi ngờ','“Mời em lên phòng chị”',a=>F.side(a,1)+M.smirk(a),{head:['q'],body:['clip']}],
  cao:['Dân marketing','Meme: Cáo gian','“Bài này phải viral”',a=>F.smug(a)+M.smirk(a),{head:[],body:['camera','mega']}],
  canhcut:['Lễ tân','Meme: Cánh cụt hoảng','“Sếp tới kìa!”',a=>F.huge(a),{head:[],body:['bowtie','bell','phone']}],
  ech:['Thư ký họp','Meme: Ếch thứ Tư','“AAAA lại họp!”',a=>F.huge(a)+M.scream(a,20,14),{head:[],body:['book','calendar']}],
  thantai:['Thủ quỹ','Meme: Mèo thần tài cơ bắp','“Lương về!”',a=>F.coin(a)+M.grin(a),{head:[],body:['coin','bag']}],
  raica:['Người phát lương','Meme: Rái cá sốc','“Lương về rồi?!”',a=>F.huge(a)+M.o(a),{head:[],body:['piggy','stamp']}],
  hama:['PM dí deadline','Meme: Moo Deng','“Nộp chưa?!”',a=>F.angry(a)+M.scream(a,22,15),{head:[],body:['gantt','stopwatch']}],
  gautrucdo:['QC soi lỗi','Meme: Gấu trúc đỏ giơ tay dọa','“Sai chính tả kìa”',a=>F.angry(a)+M.o(a),{head:[],body:['bug','loupe']}],
  luoi:['Hỗ trợ "mai gửi"','Meme: Lười cười chậm','“Mai em gửi ạ…”',a=>F.smug(a)+M.smirk(a),{head:['zzz'],body:['pillow']}],
  voi:['Trùm team building','Meme: Voi tiệc tùng','“Cả nhà hô to nào!”',a=>F.star(a),{head:['party'],body:['balloon','gift']}],
  tuanloc:['Shipper','Meme: Tuần lộc tăng ca','“Giáng sinh vẫn giao hàng”',a=>F.dead(a)+M.wob(a),{head:[],body:['truck','box']}],
  gian:['Lão làng','Meme: Gián bất tử','“Cắt giảm đợt nào tui cũng còn”',a=>F.dots(a)+M.smirk(a),{head:['monocle'],body:['chess']}],
  thanlan:['Trợ lý sếp','Meme: Thằn lằn he he','“Tui nghe hết rồi nha”',a=>F.smug(a)+M.grin(a),{head:[],body:['tablet','keys']}],
  present:['MC thuyết trình','Meme: Pop Cat','“Slide tiếp theo ạ!”',a=>F.dots(a)+M.scream(a,17,20),{head:[],body:['slide','mic']}],
};
const ROLE_LINES={
  ty:['Dạ, {tui} pha cà phê cho {ai} liền ạ!','Việc này {tui} chưa biết, mà {tui} học lẹ lắm!','{Ai} ơi, cái máy in nó ghét {tui} hay sao á.'],
  suu:['Tháng này {tui} gánh KPI cho cả team nè.','Cày xong chỗ này {tui} cày tiếp chỗ khác.','KPI là gì mà ai cũng sợ, {tui} thì quen rồi.'],
  dan:['Deadline đâu? Đưa {tui} coi!','Việc này sáng mai {tui} cần trên bàn.','{Ai} làm tốt lắm. Làm thêm ba cái nữa nha.'],
  mao:['Thiếu một tờ hoá đơn là {tui} không duyệt đâu.','Con số không biết nói dối, {ai} thì có.','Tạm ứng nữa hả? Tờ trình đâu?'],
  thin:['Tầm nhìn 2030: công ty mình lên sàn!','{Tui} có một ý tưởng, {ai} triển khai nha.','Họp chiến lược lúc 5 giờ chiều thứ Sáu nha.'],
  ty2:['Chốt đơn không {ai} ơi? Hôm nay giá đẹp!','Khách nói để suy nghĩ là {tui} mất ngủ.','Target tháng này {tui} ăn chắc rồi!'],
  ngo:['Còn 5 phút nữa! {Ai} gõ lẹ lên!','Chạy xong deadline này là tới deadline kia.','{Tui} không chạy bộ, {tui} chạy deadline.'],
  mui:['Dạ {tui} nghe ạ, anh chị cứ bình tĩnh ạ!','Cuộc gọi thứ 99 trong ngày, {tui} vẫn ngọt ngào.','Dạ lỗi này bên {tui} ghi nhận rồi ạ!'],
  than:['{Ai} khởi động lại máy chưa?','Không phải lỗi mạng đâu, là do dây lỏng.','Mật khẩu đừng đặt 123456 nữa nha {ai}.'],
  dau:['7 giờ {tui} đã có mặt, còn {ai}?','Đi trễ một phút cũng là đi trễ nha!','Quên chấm công hả? Làm tờ giải trình đi.'],
  tuat:['Thẻ nhân viên của {ai} đâu?','Xe để đúng vạch nha {ai}.','Ai lạ vô văn phòng là {tui} biết liền.'],
  hoi:['Ai lấy bút của {tui} không trả vậy?','Giấy A4 hết rồi, {ai} in ít thôi!','Đăng ký văn phòng phẩm trước thứ Năm nha.'],
  panda:['Sửa nhẹ lần thứ 9 rồi đó {ai}.','Logo to lên nữa hả? Nó chiếm nửa trang rồi.','Font này {tui} chọn có lý do hết đó.'],
  capy:['Cứ bình tĩnh, việc đâu còn có đó.','Team mình ổn, {tui} tin {ai}.','Họp nhanh năm phút thôi… chắc vậy.'],
  tho:['Mời {ai} lên phòng {tui} một chút nha.','Đơn nghỉ phép của {ai} {tui} thấy rồi đó.','Công ty mình là một gia đình mà!'],
  cao:['Bài này phải viral, {tui} cảm nhận được!','Ngân sách ít mà muốn triệu view hả?','Trend mới kìa, {ai} bắt lẹ lên!'],
  canhcut:['Sếp tới kìa {ai} ơi!','Dạ quý khách chờ chút, {tui} báo ngay ạ.','Bưu phẩm của {ai} ở quầy {tui} nè.'],
  ech:['Lại họp nữa hả? {Tui} ghi biên bản mỏi tay rồi.','Thứ Tư rồi, họp giao ban nha cả nhà!','Ai nói gì {tui} ghi hết rồi đó nha.'],
  thantai:['Lương về! Lương về rồi cả nhà ơi!','Quỹ còn bao nhiêu chỉ mình {tui} biết.','Tạm ứng thì ký tên vô đây.'],
  raica:['{Tui} bấm lương xong rồi, {ai} hồi hộp chưa?','Thuế trừ rồi mới ra số này đó nha.','Thưởng tháng này… để {tui} coi lại.'],
  hama:['Nộp chưa?! Nộp chưa?!','Tiến độ tới đâu rồi {ai}?','Trễ một ngày là {tui} dí một tuần.'],
  gautrucdo:['Sai chính tả kìa {ai}!','Chỗ này lệch một pixel, {tui} thấy hết.','Chưa qua {tui} là chưa được gửi khách.'],
  luoi:['Mai {tui} gửi ạ… chắc vậy…','Ticket của {ai} {tui} thấy rồi… để từ từ…','Đang xử lý… đang xử lý…'],
  voi:['Cả nhà hô to nào: một, hai, ba, dô!','Team building năm nay đi biển nha!','Ai chưa đăng ký tiết mục văn nghệ?'],
  tuanloc:['Hàng của {ai} tới rồi, xuống lấy lẹ!','Giáng sinh {tui} vẫn giao hàng nha.','Kẹt xe chút xíu, {ai} chờ {tui} năm phút.'],
  gian:['Cắt giảm đợt nào {tui} cũng còn.','Hồi {tui} mới vô, công ty còn ba người.','Sếp nào {tui} cũng từng làm chung rồi.'],
  thanlan:['Chuyện đó {tui} nghe hết rồi nha.','Sếp đang họp, {ai} chờ chút.','Lịch của sếp kín tới thứ Sáu tuần sau.'],
  present:['Slide tiếp theo ạ!','Như cả nhà thấy trên màn hình…','Micro có tiếng chưa ạ? Một hai ba.'],
};
const PERSONA={
  ngau:{label:'Ngầu',lines:['Để {tui} lo, {ai} cứ gõ đi.','Deadline hả? Chuyện nhỏ.','{Tui} không nói nhiều, {tui} gõ.','Khó quá thì… vẫn làm thôi.','Bình tĩnh. Có {tui} ở đây.','Việc này {tui} xử trong một nốt nhạc.','Ai làm khó {ai}, nói {tui}.','Gõ ít thôi, gõ chất.','Áp lực tạo kim cương. Cố lên.','{Tui} canh cho, {ai} nghỉ mắt đi.','Sai thì sửa. Có gì đâu.','Xong việc rồi về. Gọn.']},
  dieu:{label:'Điệu',lines:['{Tui} gõ phụ nha, đừng la {tui}!','Ui, hôm nay {ai} xinh ghê á!','Xong việc dẫn {tui} đi trà sữa nha!','Hong chịu đâu, {ai} gõ nhanh quá à!','Thương {ai} nhất luôn đó!','{Ai} ơi, nghỉ tay xíu đi mà!','Mệt hông? {Tui} xoa lưng cho nè!','Ỏ, dễ thương dữ thần!','Khen {tui} đi, {tui} gõ hăng hơn á!','Hôm nay {tui} mặc đẹp hông?','Giận rồi nha, {ai} quên {tui} nãy giờ!','Mai nhớ mua bánh cho {tui} đó nha!']},
  thanthai:{label:'Thần thái',lines:['Slay chưa? Gõ tiếp đi {ai}!','{Tui} đẹp, {tui} có quyền gõ chậm.','Hôm nay thần thái mười điểm nha!','Deadline không làm {tui} mất dáng.','Bước vô văn phòng là phải toả sáng!','Ai nói gì kệ họ, {ai} đỉnh mà.','Mười điểm, không nhưng!','Gõ thôi mà cũng phải có khí chất.','{Tui} không trễ, {tui} xuất hiện đúng lúc.','Tự tin lên, {ai} là ngôi sao của team!','Drama để sau, deadline trước.','Nhìn {tui} nè, có chút mệt nào đâu.']},
};

/* put a role's accessories and a gender's look on a mounted pet (svg from art()); call again after every art() */
function dress(svg,a,o={}){
  svg.querySelectorAll('.kzx').forEach(e=>e.remove());
  const role=MEME[o.role],G=GENDER[o.gender];
  /* every accessory has a slot and keeps clear of the animal: the corner ones are placed (and shrunk if they must be)
     from the measured size of THIS animal's head, ears and horns included; the lower ones stand beside the body */
  const SLOT={tl:'notes chart mail balloon heart calendar gantt bug truck slide',tr:'bulb clock anger q zzz sweat',
    bl:'cup calc folder brief clip bag palette bell pillow trophy ceo finger stapler camera book piggy chess tablet',
    br:'receipt scroll hourglass wrench loupe box torch stamp plant stopwatch gift keys mic like phone mega'};
  const slotOf=k=>Object.keys(SLOT).find(s=>SLOT[s].split(' ').includes(k))||'';
  let head='';const loose=[];
  if(role)for(const k of [...(role[4].head||[]),...(role[4].body||[])]){const sl=slotOf(k);
    if(sl)loose.push([sl,X[k](a)]);else if((role[4].head||[]).includes(k))head+=X[k](a);else loose.push(['',X[k](a)]);}
  if(G)head+=G.head(a);
  if(head)svg.querySelector('.face').insertAdjacentHTML('afterend',`<g class="kzx">${head}</g>`);
  const fx=svg.querySelector('.fx'),hg=svg.querySelector('.headG');
  let hb=null;try{hb=hg&&hg.getBBox();}catch(e){}
  for(const [sl,html] of loose){
    fx.insertAdjacentHTML('beforebegin',`<g class="kzx" transform="translate(10 0)">${html}</g>`);
    const g=fx.previousElementSibling;let b=null;try{b=g.getBBox();}catch(e){}
    if(!sl||!b||!b.width||!hb||!hb.width)continue;                       // not measurable (page not laid out): keep the drawn place
    const fit=(room,x,y,right)=>{const k=Math.min(1,Math.max(.5,room/b.width)),tx=right?x-(b.x+b.width)*k:x-b.x*k;
      g.setAttribute('transform',`translate(${tx.toFixed(1)} ${(y-b.y*k).toFixed(1)}) scale(${k.toFixed(3)})`);};
    /* beside the head when there is room; a wide head (big ears) leaves none, then the corner above the ears is used */
    const above=right=>{const k=Math.min(1,Math.max(.5,(hb.y-5)/b.height));
      g.setAttribute('transform',`translate(${(right?296-(b.x+b.width)*k:4-b.x*k).toFixed(1)} ${(Math.max(2,hb.y-3-b.height*k)-b.y*k).toFixed(1)}) scale(${k.toFixed(3)})`);};
    if(sl==='tl'){if(hb.x-4>=b.width*.7)fit(hb.x-4,hb.x-3,Math.max(3,hb.y+4),true);else above(false);}
    else if(sl==='tr'){if(296-(hb.x+hb.width)-3>=b.width*.7)fit(296-(hb.x+hb.width)-3,hb.x+hb.width+3,Math.max(3,hb.y+4),false);else above(true);}
    else if(sl==='bl')fit(48,50,b.y,true);                                 // beside the body, clear of the left arm
    else fit(66,228,b.y,false);                                            // right of the body and the tail root
  }
  if(G)svg.querySelector('.fx').insertAdjacentHTML('beforebegin',`<g class="kzx" transform="translate(-124 2) scale(1.45)">${G.body(a)}</g>`);
  /* rainbow collar: the band was drawn with the placeholder colour "rainbow" */
  const band=[...svg.querySelectorAll('path')].find(p=>p.getAttribute('stroke')==='rainbow');
  if(band){const id='rc'+(++seq);
    svg.querySelector('defs').insertAdjacentHTML('beforeend',`<linearGradient id="${id}" x1="0" x2="1" y1="0" y2="0">${RAINBOW.map((c,i)=>`<stop offset="${i/5}" stop-color="${c}"/>`).join('')}</linearGradient>`);
    band.setAttribute('stroke',`url(#${id})`);}
}
/* the resting face of a role (html for the pet's .face group), or '' when there is no role.
   Beaked animals keep their beak and the capybara its nose-mouth; the role face is one fixed group (it has no blink frame, so it must not carry the "eyes" class). */
function roleFace(a,id,anim){
  const role=MEME[id];if(!role)return '';
  const box=document.createElementNS('http://www.w3.org/2000/svg','g');box.innerHTML=face(a,'idle',anim);
  const kids=[...box.children],blush=kids[0].outerHTML,keep=a.beak||a.vMouth&&!(role[4].head||[]).includes('shades');
  const old=kids.slice(1).filter(e=>!e.classList.contains('eyes')&&!e.classList.contains('blinkEyes'));
  return blush+(keep?old.map(e=>e.outerHTML).join(''):'')+`<g class="roleFace">${role[3](a)}</g>`;
}
/* the seven-colour option of the colour pickers ("rainbow"): coat, keyboard keys or both; the collar is handled in dress().
   svg = a pet drawn by art() with its normal colours; accent = the key colour it was drawn with */
const SEVEN=['#e8463a','#f2903a','#f2c94e','#5cc45a','#4aa3e8','#4a5fd0','#9a5fd6'];
function rainbow(svg,o={}){
  svg.querySelectorAll('.kz7').forEach(e=>e.remove());
  if(o.fur&&o.furColor){
    /* the coat itself becomes seven clean stripes: every shape painted with the coat colour (head, body, arms, ears, tail)
       is repainted with one striped paint that runs from the top of the head to the bottom of the body */
    const id='r7'+(++seq),vb=svg.viewBox.baseVal,fur=o.furColor.toLowerCase(),fur2=(o.fur2||'').toLowerCase(),top=o.top||20,bot=vb.height-34;
    /* lighter and darker shades of the coat (a snake's coils, a shaded ear) count as coat too: same hue, not the dark outline */
    const hsl=c=>{const m=/^#([0-9a-f]{6})$/.exec(c);if(!m)return null;const [r,g,b]=[0,2,4].map(i=>parseInt(m[1].substr(i,2),16)/255),mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn;
      if(!d)return [0,0,l];const h=mx===r?((g-b)/d+6)%6:mx===g?(b-r)/d+2:(r-g)/d+4;return [h*60,d/(1-Math.abs(2*l-1)),l];};
    const F=hsl(fur),kin=v=>{const c=hsl(v);if(!F||!c||F[1]<.2||c[1]<.2||c[2]<.28||c[2]>.92)return false;const dh=Math.abs(c[0]-F[0]);return Math.min(dh,360-dh)<14;};
    svg.querySelector('defs').insertAdjacentHTML('beforeend',`<linearGradient id="${id}" class="kz7" gradientUnits="userSpaceOnUse" x1="0" y1="${top}" x2="0" y2="${bot}">${SEVEN.map((c,i)=>`<stop offset="${(i/7).toFixed(4)}" stop-color="${c}"/><stop offset="${((i+1)/7).toFixed(4)}" stop-color="${c}"/>`).join('')}</linearGradient>`);
    for(const el of svg.querySelectorAll('*')){
      if(el.closest('.kb')||el.closest('defs')||el.closest('.face')||el.closest('.kzx'))continue;
      for(const at of ['fill','stroke']){const v=(el.getAttribute(at)||'').toLowerCase();
        if(v===fur||v===fur2||/^url\(#h\d+g\)$/.test(v)||kin(v))el.setAttribute(at,`url(#${id})`);}
    }
  }
  if(o.kb&&o.accent){
    let n=0;const acc=o.accent.toLowerCase();
    for(const k of svg.querySelectorAll('.key')){const top=k.querySelector('.top rect');
      if(top&&(top.getAttribute('fill')||'').toLowerCase()===acc){const c=SEVEN[n++%7];top.setAttribute('fill',c);const base=k.querySelector('rect');if(base&&base!==top)base.setAttribute('fill',shade(c,-.28));}}
  }
}
const roles=Object.keys(MEME).map(id=>({id,name:MEME[id][0],quote:MEME[id][2].replace(/[“”]/g,''),lines:ROLE_LINES[id]||[]}));
const genders=Object.keys(GENDER).map(id=>({id,label:GENDER[id].label,collar:GENDER[id].collar}));
const personas=Object.keys(PERSONA).map(id=>({id,...PERSONA[id]}));
return {roles,genders,personas,dress,roleFace,rainbow,
  role:id=>roles.find(r=>r.id===id),gender:id=>genders.find(g=>g.id===id),persona:id=>personas.find(p=>p.id===id)};
})();
