// Tide Pool keepsakes. The same enamel artwork is used for the inventory,
// the animated opening and the companion on either desk.
const KZCharms=(()=>{
  const {sin,cos}=Math,moon='nightWhale',tau=Math.PI*2;
  function draw(c,id,t=0){
    c.save();c.scale(.237,.237);c.lineCap=c.lineJoin='round';
    const ink='#241633',white='#fffbea',pale='#fff5c4';
    const shade=(g,colors)=>{
      colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a));return g;
    };
    const grad=(...a)=>shade(c.createLinearGradient(-24,-58,19,64),a);
    const radial=(x,y,r,...a)=>shade(c.createRadialGradient(x,y,0,x,y,r),a);
    const foil=grad('#fff7c7','#ffd060','#b46219','#ffdc6d','#fff9bb','#e58b2e');
    const stone=grad('#ddffff','#30e5ee','#1752af','#6136a2');
    function paint(p,f,l=null,w=1){
      if(f){c.fillStyle=f;c.fill(p);}
      if(l){c.strokeStyle=l;c.lineWidth=w;c.stroke(p);}
      return p;
    }
    const path=(d,...a)=>paint(new Path2D(d),...a);
    const stroke=(d,l,w)=>path(d,null,l,w);
    function pin(d,f,w=4){
      const p=new Path2D(d);paint(p,ink,ink,w+4.5);paint(p,f,foil,w);return p;
    }
    function dot(x,y,r,f,l,w,vertical=r){
      const p=new Path2D();p.ellipse(x,y,r,vertical,0,0,tau);return paint(p,f,l,w);
    }
    function at(x,y,rot,sx,sy,fn){
      c.save();c.translate(x,y);c.rotate(rot);c.scale(sx,sy);fn();c.restore();
    }
    function twin(fn){for(const s of [-1,1])at(0,0,0,s,1,()=>fn(s));}
    function star(x,y,r,angle=0,fill=pale){
      at(x,y,angle,r,r,()=>path('M0-1Q.13-.12 .81 0Q.13 .14 0 1Q-.14 .14-.81 0Q-.14-.12 0-1',fill));
    }
    function gem(x,y,r,fill=stone){
      dot(x,y,r+2,ink);dot(x,y,r,fill,foil,2.6);
      star(x-r*.22,y-r*.29,r*.48,.09,white);
    }
    function eye(x,y,r){
      dot(x,y,r,ink,white,1.9,r*1.12);
      dot(x-r*.22,y-r*.35,r*.34,white);dot(x+r*.32,y+r*.4,r*.177,'#90ffff');
    }
    function smile(y,gap,r){
      twin(()=>{
        eye(gap,y,r);
        dot(gap+6,y+r*1.21,8,'#f578889e',null,0,3.7);
      });
      stroke('M-7 '+(y+5)+'q7 9 14 0',ink,3.5);
    }
    const wave=Math.sin(t*2.7);
    if(id==='peachCrab'){
      const amber=grad('#ffd39b','#ff7853','#ef3542','#9c173d');
      twin(s=>{
        for(let i=0;i<3;i++){
          const d='M30 '+(9+i*7)+'Q'+(93-i*9)+' '+(15+i*5)+' '+(84-i*10)+' '+(37+i*10);
          stroke(d,ink,10);stroke(d,foil,6);
        }
        at(51,3,-.14-.06*wave,1,1,()=>{
          pin('M-10 4Q-29-13-15-43Q-7-53 3-25L23-47C45-26 26 5 6 9Z',amber);
          stroke('M-14-32Q-19-21-14-14',pale,4);gem(0,4,6);
        });
      });
      pin('M0-21C-65-27-79 51-12 58Q0 63 12 58C79 51 65-27 0-21',amber);
      path('M-40 36Q0 61 40 36Q10 72-29 48Z','#fff0b8');
      smile(17,24,8);
      pin('M-4-40Q-12-78-55-75Q-48-36-4-40M0-41Q12-85 51-70Q42-37 0-41',grad('#adff90','#117363'));
      pin('M0-46C-27-76-57-27 0-11C57-27 27-76 0-46',grad('#fff4c2','#fa5591','#f14634'));
      stroke('M0-45Q-7-36-1-23',pale,2);star(-17,-35,7);
    }else if(id==='mintTurtle'){
      twin(()=>{
        at(53,23,.08*wave,1,1,()=>pin('M-16 19Q16 48 38 22Q35-7 3-15Z',grad('#c5fff0','#0bbfc3','#1b5a9b')));
        pin('M6 43Q22 51 17 73Q-12 73-21 46Z',stone);
      });
      pin('M0 77C-70 70-85-43 0-44C85-43 70 70 0 77',grad('#60f6d4','#0e937e','#114860'));
      for(let i=0;i<6;i++)at(0,15,i*tau/6,1,1,()=>stroke('M0 26L0 53',foil,3));
      pin('M0-9L25 3V31L0 48L-25 31V3Z',grad('#39ffb4','#17b492','#004b4b'),3);
      star(0,23,15);
      const mint=radial(-11,-57,68,'#ecffdf','#6ef4c9','#149898');
      pin('M0-76C-60-79-63 4 0-1C63 4 60-79 0-76',mint);
      smile(-35,20,7.6);
      pin('M-14-65Q-19-92-44-86Q-43-63-14-65M-12-65Q-9-97 17-93Q10-62-12-65',grad('#93fd7e','#07946d'),2.7);
      gem(-13,-64,5);
    }else if(id==='honeyStar'){
      const honey=radial(-25,-51,142,'#fff8bd','#ffb126','#bc4511');
      pin('M-24-27Q0-132 24-27Q137-30 50 15Q83 114 0 52Q-83 114-50 15Q-137-30-24-27Z',honey,6);
      path('M-63-11Q-19-27-12-45Q-3-57 2-34Q-8-4-57 1Z','#fffcbb87');
      for(let i=0;i<5;i++)at(0,0,i*tau/5,1,1,()=>{
        gem(0,-56,7,grad('#fff6b5','#f0780a'));dot(0,-40,2.4,pale);
      });
      smile(2,23,8);
      star(-39,-23,12,.23);
      at(0,54,.064*wave,1,1,()=>{stroke('M0-8V11',foil,4);pin('M0 4Q-23 32 0 33Q23 32 0 4',honey,3);star(-3,20,7);});
    }else if(id==='jellyPop'){
      for(let i=-2;i<=2;i++){
        const y=65+12*Math.cos(i*2.2);
        at(i*22,0,.085*Math.sin(t*3+i),1,1,()=>{
          const d='M0 0C-21 29 21 40 0 '+y;
          stroke(d,ink,12);stroke(d,foil,9);stroke(d,i%2?'#9f80ff':'#f6a5fa',4.7);
          gem(0,y,7.2,i%2?stone:grad('#ffedff','#f790d1'));
        });
      }
      const jelly=radial(-21,-60,123,'#fff3e8','#fca7ff','#8350d9','#3946a8');
      pin('M-72 0C-67-101 67-101 72 0Q61 29 38 11Q19 29 0 12Q-19 29-38 11Q-61 29-72 0',jelly);
      stroke('M-54-26Q-43-53-28-54',white,6);
      smile(-14,24,8);
      for(let i=0;i<6;i++)dot(8+i*7,-46+Math.cos(i)*6,2.3,pale);
      star(41,-29,11);star(0,-72,15);
    }else if(id==='puffBall'){
      const shell=radial(-34,-59,134,'#fff9ce','#ffad44','#d24a25');
      at(53,3,wave*.16,1,1,()=>pin('M-12-9Q34-71 39-18Q53 47 28 40Q3 39-12 9Z',shell));
      for(let i=0;i<13;i++)at(-9,0,tau*i/13,1,1,()=>pin('M-12-54L0-81L13-56Z',foil,2.6));
      dot(-9,0,68,ink,ink,3);dot(-9,0,65,shell,foil,5);
      const belly=grad('#ffda88','#fff2bd','#ffe1a1');
      path('M-70 16Q-33-6 50 14Q39 62-8 62Q-52 62-70 16',belly);
      for(let j=0;j<7;j++)dot(-42+j*11,-33+Math.sin(j*1.8)*7,4,'#8d3934');
      eye(-44,-6,9);eye(6,-6,9);gem(-21,11,7.2,grad('#ff9494','#ef4254'));
      pin('M21 2Q45-20 50 3Q55 27 21 13Z',shell,2.8);star(-31,-48,9);
    }else if(id===moon){
      // A star map inside the enamel, with a moving orbit and separate fins.
      const nebula=radial(-42,-13,128,'#1592ca','#3c338d','#160f40','#070f29');
      const aurora=grad('#fcfcdf','#74ffff','#397ce3','#683ac7','#ff9efc');
      const glow=radial(0,0,103,'#2fb8ff99','#6488ff61','#401abe00');
      dot(0,0,104,glow);
      at(0,-1,t*.27,1,1,()=>{
        dot(0,0,84,null,'#ffd88fbb',1.8);
        for(let i=0;i<8;i++){
          const a=i*tau/8;
          star(84*cos(a),84*sin(a),i%2?5:10,a+.2);
        }
      });
      at(0,1,-.326,1,1,()=>{
        dot(0,0,98,null,'#94faff',1.5,41);
        dot(0,0,91,null,'#f9e69a',1,39);
      });
      at(49,-16,wave*.133,1,1,()=>{
        pin('M-4 22Q8-28-30-43Q0-61 17-29Q33-57 53-43Q22-24 19 8L5 35Z',aurora,3.5);
        stroke('M14-11Q7-36-16-41M17-8Q22-34 43-42',pale,1.8);
      });
      const whale=pin('M-79 12C-73-41-20-43 8-20C27-5 47 13 61-22Q74 24 37 43C-7 73-92 65-79 12Z',nebula,4.5);
      c.save();c.clip(whale);
      for(let i=0;i<58;i++){
        const x=-74+(i*113)%134,y=-32+(i*29)%77;
        dot(x,y,.73+i%3*.28,'#d2f5ff');
      }
      stroke('M-30-15L-13-5L0-12L18 9L31 5L38 18','#96e6ffb0',1.6);
      for(const [x,y] of [[-30,-15],[-13,-5],[0,-12],[18,9],[31,5],[38,18]])star(x,y,4.8+sin(t*3+x)*1.6);
      path('M-80 25Q-37 56 51 29Q-11 93-80 48Z',aurora,foil,2.6);
      for(let i=0;i<6;i++)stroke('M'+(-64+9*i)+' '+(33+i)+'q3 13 18 23',pale,1.5);
      c.restore();
      eye(-50,10,8);star(-25,11,6);
      at(-8,32,.124*wave,1,1,()=>{
        pin('M-8-3C12-10 39 17 47 36Q19 33-6 12Z',aurora,3.3);
        stroke('M-3 4Q24 16 38 29',pale,1.6);
      });
      at(-34,-33,-.263,1,1,()=>{
        pin('M-24-2L-30-34L-12-23L0-48L12-23L29-34L23-2Q0 6-24-2Z',foil,2.4);
        path('M-21-7L-24-24L-12-17L0-36L12-17L22-24L19-7Z','#382680');
        gem(0,-15,9);
        star(0,-48,11+3*wave,t*.51);
      });
      const a=t*1.67;
      at(0,1,-.326,1,1,()=>{
        for(let i=0;i<21;i++){
          const b=a-i*.031;
          dot(98*cos(b),41*sin(b),3.7-i*.16,'#e4ffff');
        }
        star(98*cos(a),41*sin(a),10,.41,white);
      });
    }
    c.restore();
  }
  function render(canvas,id,t=0){
    if(canvas.width!==480||canvas.height!==480)canvas.width=canvas.height=480;
    const c=canvas.getContext('2d');
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,480,480);c.translate(240,240);c.scale(9,9);draw(c,id,t);
  }
  return {moon,draw,render};
})();
