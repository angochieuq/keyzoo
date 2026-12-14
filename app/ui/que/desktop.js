// Adapter for KeyZoo's main and settings windows. Load WebGL on demand.
const KZQue=(()=>{
  let ready,view,solid,flat,revision=0;
  const actor=KZAct.director();
  function frame(ms,mouse,face,force=false){
    const act=actor.frame(ms,face);
    if(act?.key)view.press(act.key);
    view.frame(ms,mouse,face,force,act);
  }
  function script(src){
    return new Promise((resolve,reject)=>{
      const el=document.createElement('script');
      el.async=false; // Evaluate Three.js before the surface helpers, even from cache.
      el.src=src;el.onload=resolve;el.onerror=reject;
      document.head.appendChild(el);
    });
  }
  async function mount(host,enabled,flip,id,settings){
    const request=++revision;
    actor.select(id,performance.now());
    host.classList.add('que3d');
    function draw(next){
      if(request!==revision)return;
      if(view!==next)view?.canvas.remove();
      view=next;
      host.prepend(view.canvas);
      view.select(id,settings);
      view.desk.flip(flip);
      frame(performance.now(),null,'idle',true);
    }
    if(enabled){
      try{
        ready??=Promise.all(['vendor/three.min.js','que/plush.js','que/face.js','que/red-panda.js','que/details.js','que/species.js','que/wardrobe.js','que/desk.js'].map(script));
        await ready;
        if(request===revision)draw(solid??=create());
        return;
      }catch(error){console.warn('KeyZoo 3D',error);}
    }
    draw(flat??=InkZoo.desk());
  }
  function create(){
    const T=THREE, V=T.Vector3,{smooth}=Plush;
    const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
    const canvas=renderer.domElement;
    const scene=new T.Scene(),camera=new T.OrthographicCamera(-2.56,2.56,2.32,-2.32,.1,30);
    const sun=new T.DirectionalLight(0xfff3df,1.94);
    sun.position.set(-4,6,4);
    scene.add(sun,new T.HemisphereLight(0xfff9ee,0xf0b7a9,1.45));
    const desk=makeDesk(scene),shadows=makeShadows(scene,desk);
    let model,signature;
    function dress(){
      if(!model)return;
      const {wear}=KZG.load(localStorage);
      Wardrobe.wear(model,wear);
      camera.zoom=(model.outfitSlots?.head||model.tall) ? .886 : .97;
      camera.updateProjectionMatrix();
    }
    function select(id,settings){
      const palette=ZooSpecies.palette(id,settings);
      const key=JSON.stringify([id,palette]);
      if(key!==signature){
        const next=ZooSpecies.customize(id,palette);
        Plush.removeTree(model?.root);
        model=next;scene.add(model.root);signature=key;
      }
      setAngle(KZView.read());
      desk.paint(settings.kb);
      dress();
    }
    function setAngle(degrees){
      const yaw=-degrees*Math.PI/180;
      camera.position.set(9.76*Math.sin(yaw),4.58,.53+9.76*Math.cos(yaw));
      camera.lookAt(0,1.404,.53);
    }
    window.addEventListener('storage',e=>{
      if(e.key===KZView.key)setAngle(KZView.read());
      else if(canvas.isConnected)dress();
    });
    const gaze=new T.Vector2(),hands=[-1,1].map(s=>new V(s*.56,.49,1.24));
    const strokes=hands.map(()=>({from:new V(),to:new V(),at:-3}));
    let keyAt=-3,clickAt=-3,happyAt=-3,last=-1;
    function press(code){
      const now=performance.now()/1000;
      if(code==='Mouse'){clickAt=now;return;}
      const target=desk.press(code,now);
      keyAt=now;
      if(code.endsWith('Enter'))happyAt=now+.09;
      if(!target)return;
      const i=model.trunk?0:target.x<0?0:1;
      if(code==='Space')target.x=-.28;
      strokes[i].from.copy(hands[i]);
      strokes[i].to.copy(target);
      strokes[i].at=now;
    }
    function frame(ms,mouse,face,force=false,act){
      const t=ms/1000,dt=t-last;
      const active=!!act||t-keyAt<.65||t-clickAt<.32||t-happyAt<1.3;
      if(!force&&dt<(active?.026:.064))return;
      last=t;
      const ratio=Math.min(devicePixelRatio*1.65,2);
      const w=Math.round(canvas.clientWidth*ratio),h=Math.round(canvas.clientHeight*ratio);
      if(w&&h&&(canvas.width!==w||canvas.height!==h))renderer.setSize(w,h,false);
      const b=canvas.getBoundingClientRect();
      const x=mouse?(mouse[0]-b.x-b.width*.43)/b.width:0;
      const y=mouse?(b.y+b.height*.37-mouse[1])/b.height:0;
      gaze.x+=(Math.tanh(x)-gaze.x)*.35;
      gaze.y+=(Math.tanh(y)-gaze.y)*.35;
      const age=t-happyAt;
      const joy=Math.max(smooth(0,.15,age)*smooth(1.21,.76,age),['happy','love','shy'].includes(face)?1:0);
      const sleep=face==='sleepy'?1:0;
      const blink=smooth(.112,.03,Math.abs(t%3.73-.16));
      const typing=smooth(.74,.145,t-keyAt)*(1-joy);
      let tap=0;
      for(let i=0;i<2;i++){
        const {at,from,to}=strokes[i],u=t-at;
        const reach=smooth(0,.104,u),back=smooth(.129,.363,u);
        const rest=new V((i*2-1)*(.56+.109*joy),.478+.15*joy+.011*Math.sin(2*t+i),1.242);
        hands[i].copy(from).lerp(to,reach).lerp(rest,back);
        hands[i].y=Math.min(.67,hands[i].y+.081*(Math.sin(Math.PI*reach)+Math.sin(Math.PI*back)));
        tap=Math.max(tap,reach*(1-back));
      }
      if(!model.trunk&&hands[0].distanceTo(hands[1])<.45){
        const i=strokes[0].at<strokes[1].at?0:1;
        hands[i].x=hands[1-i].x+(i*2-1)*.45;
      }
      Wardrobe.react(model,face);
      KZAct.hands3D(hands,act);
      const acting=act?.goals.some(Boolean);
      model.pose({time:t,hands,hand:acting?act.hand:strokes[0].at>=strokes[1].at?0:1,joy,sleep,blink:Math.max(blink,act?act.w*act.eyes:0),typing,tap,lookX:gaze.x*(1-typing),
        lookY:gaze.y*(1-typing),surprise:['surprised','cry'].includes(face)?1:0});
      KZAct.pose3D(model,act);
      desk.moveMouse(gaze.x,gaze.y);
      desk.mouse.scale.y=1-.24*smooth(.193,.024,t-clickAt);
      desk.update(t);
      shadows(model.trunk?[model.trunk.tip.position]:hands,model.tail);
      renderer.render(scene,camera);
    }
    const pixel=new Uint8Array(4);
    function hit(x,y){
      const b=canvas.getBoundingClientRect();
      if(x<b.left||x>=b.right||y<b.top||y>=b.bottom)return false;
      const gl=renderer.getContext();
      gl.readPixels(Math.floor((x-b.x)*canvas.width/b.width),canvas.height-1-Math.floor((y-b.y)*canvas.height/b.height),
        1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
      return pixel[3]>118;
    }
    return {canvas,desk,select,press,frame,hit,setAngle};
  }
  return {mount,setAngle:degrees=>solid?.setAngle(degrees),get active(){return !!view?.canvas.isConnected;},
    perform:(event='pet')=>actor.play(event,performance.now()),
    press:code=>{if(code!=='Mouse')actor.key(performance.now());view?.press(code);},frame,hit:(x,y)=>view.hit(x,y)};
})();
