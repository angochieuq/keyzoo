// Local units match the skull. Deform the head itself for the soft volume
// of the muzzle, then put the finer animated markings in the coat material.
const ZooFace=(()=>{
  const ink='#381e29';
  const broad={
    // Width, height, centre, rise and coat colour.
    hama:[.84,.422,-.273,.18,0xb498bc],
    suu:[.613,.346,-.304,.132,0xadc2c5],
    ngo:[.544,.399,-.32,.173,0xffdcac],
    hoi:[.323,.206,-.215,.091,0xfb8092],
    thin:[.513,.307,-.291,.139,0x84db8a],
    capy:[.603,.407,-.295,.132,0x8d5534]
  };
  function create(id){
    const is=(...ids)=>ids.includes(id);
    const wide=broad[id],pig=id==='hoi',duck=id==='vit',snake=id==='ty2';
    const bird=is('vit','dau','canhcut'),small=is('ech','rua','ty2','thanlan');
    const animal=!wide&&!bird&&!small&&!is('gian','aq','voi');
    const long=is('ty','tuanloc','cao','tuat','mui','raica');
    const [rx,ry,cy,rise,fur]=wide||(bird?[duck?.332:.225,.152,duck?-.266:-.239,duck?.16:.124]:
      animal?[long?.41:.361,.263,-.268,long?.085:.051]:[1,1,0,0]);
    const pale=long||is('dan','gautrucdo');
    const tint=wide?Plush.color(fur):pale?Plush.color(0xffefd2):null;
    function radius(x,y){return (x/rx)**2+((y-cy)/ry)**2;}
    function relief(x,y){
      if(!rise)return 0;
      const a=radius(x,y);
      return rise*Math.exp(-a*(wide?.84:1.03));
    }
    function dye(p,c){
      if(!tint||p.z<.05)return c;
      const x=Math.abs(p.x),y=p.y;
      const a=wide?radius(x,y):((x-.081)/(.82*rx))**2+((y+.284)/.235)**2;
      const edge=wide?.198:.36;
      return c.lerp(tint,Plush.smooth(1+edge,1-edge,a)*Plush.smooth(.07,.47,p.z));
    }

    // Map a one-unit square around the mouth. Draw only on state changes,
    // with a few extra steps for a bill opening or a tongue flick.
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=256;
    const ctx=canvas.getContext('2d');
    ctx.scale(2.56,2.56);ctx.translate(50,16);
    ctx.lineJoin=ctx.lineCap='round';
    const print=new THREE.CanvasTexture(canvas);
    print.colorSpace=THREE.SRGBColorSpace;
    function paint(p,fill,stroke,width){
      if(fill){ctx.fillStyle=fill;ctx.fill(p);}
      if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke(p);}
    }
    function path(d,fill,stroke,width=2){paint(new Path2D(d),fill,stroke,width);}
    function line(d,color=ink,width=3.15){path(d,null,color,width);}
    function oval(x,y,w,h,color,tilt=0){
      const p=new Path2D();p.ellipse(x,y,w,h,tilt,0,Math.PI*2);paint(p,color);
    }
    function shade(y,h,...colors){
      const g=ctx.createLinearGradient(0,y,0,y+h);
      colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g;
    }
    function at(x,y,w,h,fn){
      ctx.save();ctx.translate(x,y);ctx.scale(w,h);fn();ctx.restore();
    }
    function pair(fn){for(const s of [-1,1])at(0,0,s,1,fn);}
    const mouthY=pig?-.50:wide?cy-ry*.36:small?-.18:is('aq','gautrucdo')?-.36:id==='voi'?-.38:bird?cy-.075:-.32;
    const pink=is('ty','tho','mao'),deer=id==='tuanloc';
    const noseY=id==='gautrucdo'?20:is('tho','mao')?18.5:18;
    function nose(){
      const w=deer?15.6:pink?(id==='ty'?9:7.2):is('panda','gautrucdo')?12.8:11.3;
      const h=deer?10.9:Math.min(w*.72,8);
      at(0,noseY,w/10,h/7,()=>{
        const tone=deer?['#ff6350','#df2834','#ab1733']:pink?['#ffabab','#ef7780','#ba4761']:['#634041','#3c222c','#241626'];
        path('M-10-2 C-10-8 9-9 10-2 C10 1 4 7 0 7 C-4 7-10 1-10-2Z',shade(-7,14,...tone),pink?'#ae4661':tone[2],1);
        oval(-3.5,-3,3,1.33,'#ffede1c9',-.21);
      });
    }
    function tongue(x,y,sway,scale=1){
      at(x,y,scale,scale,()=>{
        ctx.rotate(sway);
        path('M-7 0Q0 2 7 0L7.6 6C8 17-7.5 17-7.5 6Z',shade(0,14,'#bd3455','#ff6c88','#ff98a1'),'#98334b',1.6);
        line('M0 1L.2 7','#bf3c5c',1.36);
        oval(-3,9,1.4,.85,'#ffdbd7');
      });
    }
    function fork(y,amount){
      if(!amount)return;
      at(0,y,.85,amount,()=>{
        path('M-2 0Q-2 12 2 18L-4 24L4 20L13 22L6 17Q2 11 2 0Z','#ed405d','#962d45',1.25);
      });
    }
    function beak(state,open,sway){
      const frown=state==='frown'||state==='wob';
      const gap=open*6;
      at(0,duck?27:24,duck?1.02:id==='dau'?.64:.7,duck?1:.94,()=>{
        const edge=frown?'M-28 4Q0-5 28 4':'M-28 0Q0 10 28 0';
        path(edge+'Q19 '+(19+gap)+' 0 '+(16+gap)+'Q-19 '+(19+gap)+'-28 '+(frown?4:0)+'Z',
          shade(1,17+gap,'#ff8c22','#e95c17'),'#af4715',1.7);
        if(open){
          path(edge+'Q0 '+(11+gap*1.6)+'-28 0Z','#812732');
          oval(0,6+gap*.41,10,gap*.36,'#f96569');
        }
        path(edge+'C35-1 27-6 19-7Q0-18-19-7C-27-6-35-1-28 '+(frown?4:0)+'Z',
          shade(-13,19,'#ffe172','#ffb320','#ff941c'),'#ce631a',1.6);
        line(edge,'#8e3b1b',2.1);
        if(duck)pair(()=>oval(8.6,-5,1.7,1.35,'#994122',-.2));
        if(state==='blep')tongue(3,4,sway,.95);
      });
    }
    function draw(state,open,sway,flick){
      if(bird){beak(state,open,sway);return;}
      const hasNose=animal&&id!=='than';
      const y=-mouthY*100;
      if(hasNose)nose();
      if(wide){
        const x=pig?12.6:rx*44,ny=pig?21.5:-cy*100-ry*22;
        if(pig){
          oval(0,21.5,32,20,shade(2,40,'#ffafad','#fa8595','#e8617d'));
          line('M-17 9Q-9 6 2 6','#ffcdc2',2.1);
        }
        pair(()=>{
          oval(x,ny,pig?4.1:3.8,pig?7:5.4,pig?'#ab3956':ink,.24);
          oval(x,ny+1.1,2.7,3.9,pig?'#862c50':'#261426',.24);
        });
        if(id==='capy')line('M0 27V41',ink,2.65);
        if(id==='hama')pair(()=>path('M12 42Q15 54 21 43Q17 43 12 42Z','#fff4ce','#956982',1.35));
      }
      if(small||id==='than')pair(()=>oval(8.4,small?6.8:19,1.67,2.7,small?'#365836':'#76422d',.28));
      if(id==='voi'&&state!=='blep')return;
      at(id==='voi'?20:0,y,small||id==='hama'?1.28:1,1,()=>{
        if(state==='blep'){
          line('M-14-3Q-9 3 0 0Q8 4 14-3');
          tongue(2,1,sway);
          return;
        }
        if(state==='open'||state==='grin'){
          path('M-12-4Q0-2 12-4C12 15-12 15-12-4Z',shade(-4,14,'#321522','#812a40'),ink,2.5);
          path('M-7 5Q0 0 7 5C5 10-5 10-7 5Z','#fb8390');
          if(state==='grin')path('M-10-3Q0-1 10-3L8 0Q0 2-8 0Z','#fff8dc');
          return;
        }
        if(state==='wob'){line('M-14 2Q-8-4-2 1T13 0');return;}
        if(state==='frown'){line('M-12 4Q0-6 12 4');return;}
        if(state==='flat'){line('M-8 0H8');return;}
        if(state==='o'){oval(0,1,5.9,6.6,ink);return;}
        if(id==='aq'){
          path('M-15 1Q6 0 23-8C20 8-10 11-15 1Z',ink,ink,2.1);
          path('M-10 2Q4 1 18-5Q7 4-10 4Z','#fff1d0');
          line('M20-6Q25-7 26-10',ink,2.4);return;
        }
        if(state==='smirk'){line('M-10 0Q3 6 16-5');return;}
        if(hasNose){
          if(!deer)line('M0 '+(noseY+4-y)+'V-1',ink,2.36);
          if(is('ty','tho')){
            path('M-7 0H7V8Q6 12 0 11Q-6 12-7 8Z','#fff8d7','#976b59',1.1);
            line('M0 2V11','#976b59',1);
          }
          pair(()=>line(deer?'M0 1Q8 7 15-2':'M0-1Q7 6 15-3',ink,2.95));
        }else line('M-14-3Q0 8 14-3');
        if(snake)fork(2,flick);
      });
      if(id==='suu'){
        const ring=new Path2D();ring.ellipse(0,31,7,6,0,.18,Math.PI-.18);
        paint(ring,null,'#82411a',4.7);paint(ring,null,'#ffbc39',3.1);
      }
    }
    let last;
    function update(t,joy,tap,surprise,mood,covered){
      const traits=mood&&KZStyle.traits[mood];
      const state=covered?'covered':joy>.42?'open':surprise>.49?'o':traits?traits.split(' ')[1]:'idle';
      const mouth=!covered&&mood==='blep'&&joy<=.42?'blep':state;
      const open=bird&&!covered?Math.round(6*Math.max(joy,tap*.66,mouth==='o'||mouth==='grin'?1:0))/6:0;
      const sway=mouth==='blep'?Math.round(Math.sin(t*4)*5)*.025:0;
      const flick=snake&&!covered?Math.round(9*Math.max(tap,Math.max(0,Math.sin(1.82*t))**10))/9:0;
      const key=mouth+':'+open+':'+sway+':'+flick;
      if(key===last)return;
      last=key;ctx.clearRect(-51,-17,102,102);
      if(!covered)draw(mouth,open,.08+sway,flick);
      print.needsUpdate=true;
    }
    return {relief,dye,print,update,mouthY};
  }
  return {create};
})();
