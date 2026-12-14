// Inspect the real desktop faces at the ends of the orbit, independently of profile data.
const pp=require('puppeteer-core'),path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
  const b=await pp.launch({headless:true,executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader']});
  try{
    const p=await b.newPage(),errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-400));});
    await p.goto('about:blank');
    for(const file of ['vendor/three.min','game/core','roles',...['style','identity','ink','plush','face','red-panda','details','species','wardrobe'].map(s=>'que/'+s)])
      await p.addScriptTag({path:path.resolve('app/ui/'+file+'.js')});
    const result=await p.evaluate(()=>{
      const T=THREE,r=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
      const scene=new T.Scene(),camera=new T.OrthographicCamera(-1.41,1.41,1.08,-1.08,.01,60);
      const sun=new T.DirectionalLight(0xfff2dc,2.05);sun.position.set(-4,6,4);
      scene.add(sun,new T.HemisphereLight(0xfff9ee,0xe2bdca,1.64));
      r.setSize(564,432,false);
      const make=(w,h)=>{
        const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
        const c=canvas.getContext('2d');c.fillStyle='#e2eceb';c.fillRect(0,0,w,h);
        return c;
      };
      const list=[['panda',''],['gautrucdo','blep'],['tho',''],['tuanloc',''],['mao','happy'],['cao','blep'],
        ['ty2',''],['hoi',''],['hama','happy'],['vit','blep'],['canhcut',''],['aq','']];
      const main=make(4*282,3*216),all=make(6*216,5*166),expressions=make(5*226,4*174);
      const examples=['panda','vit','hama','ech','gautrucdo'];
      let count=0;
      for(const id of ZooSpecies.ids){
        const model=ZooSpecies.customize(id);scene.add(model.root);
        const index=list.findIndex(e=>e[0]===id);
        const equip=(mood,face)=>{
          model.outfit=undefined;
          const saved=KZStyle.read;KZStyle.read=()=>({mood,face});
          try{Wardrobe.wear(model,{});}finally{KZStyle.read=saved;}
          model.pose({time:.86,tap:0});
        };
        const show=(mood,yaw,face)=>{
          equip(mood,face);
          model.head.rotation.set(0,0,0);model.head.updateWorldMatrix(true,false);
          const aim=model.head.localToWorld(new T.Vector3(0,.02,.32));
          camera.position.set(0,0,10).applyEuler(new T.Euler(-.1,yaw,0,'YXZ')).add(aim);
          camera.lookAt(aim);r.render(scene,camera);
        };
        show('',count%2?.62:-.62);all.drawImage(r.domElement,count%6*216,Math.floor(count/6)*166,216,166);count++;
        if(index>=0){
          show(list[index][1],(index%2?1:-1)*.62);
          main.drawImage(r.domElement,index%4*282,Math.floor(index/4)*216,282,216);
        }
        const col=examples.indexOf(id);
        if(col>=0)for(const [row,[mood,face]] of [['angry'],['wet'],['blep','khautrang'],['','rau']].entries()){
          show(mood,.53,face);
          expressions.drawImage(r.domElement,col*226,row*174,226,174);
        }
        const skin=model.head.children.find(o=>o.material?.uniforms?.faceInk);
        const map=skin.material.uniforms.faceInk.value;
        for(const mood of ['',...Object.keys(KZStyle.moods)]){
          equip(mood);
          const version=map.version;
          model.pose({time:.86,tap:0});
          if(map.version!==version)throw Error('Duplicate upload '+id+' '+mood);
        }
        equip('blep');
        const view=map.image.getContext('2d');
        const visible=()=>view.getImageData(0,0,256,256).data.some((v,i)=>i%4===3&&v>128);
        if(!visible())throw Error('Missing tongue '+id);
        const before=map.version;
        model.pose({time:1.23});
        if(map.version===before)throw Error('Frozen tongue '+id);
        Wardrobe.react(model,'grumpy');
        model.pose({time:1.24});
        Wardrobe.react(model,'idle');
        model.pose({time:1.25});
        if(model.mood!=='blep'||map.version<before+3)throw Error('Stale reaction '+id);
        equip('blep','khautrang');
        if(visible())throw Error('Feature through mask '+id);
        let freed=0;
        map.addEventListener('dispose',()=>freed++);
        Plush.removeTree(model.root);
        if(freed!==1)throw Error('Face texture disposal '+id);
      }
      r.dispose();
      return [main,all,expressions].map(c=>c.canvas.toDataURL().split(',')[1]);
    });
    assert.deepEqual(errors,[]);
    const suffix=process.argv[2]||'after';
    if(process.env.KZ_SHOTS)result.forEach((img,i)=>fs.writeFileSync(path.join(process.env.KZ_SHOTS,['faces-','roster-','expressions-'][i]+suffix+'.png'),Buffer.from(img,'base64')));
    if(process.env.KZ_SHOTS&&suffix==='after'){
      const file=key=>path.join(process.env.KZ_SHOTS,'faces-'+key+'.png');
      if(fs.existsSync(file('before'))){
        const images=['before','after'].map(key=>'data:image/png;base64,'+fs.readFileSync(file(key)).toString('base64'));
        const output=await p.evaluate(async images=>{
          const sheet=document.createElement('canvas');sheet.width=1128;sheet.height=690;
          const c=sheet.getContext('2d');c.fillStyle='#163d3a';c.fillRect(0,0,1128,690);
          c.font='bold 17px Segoe UI';c.textAlign='center';
          for(const [side,data] of images.entries()){
            const img=new Image();img.src=data;await img.decode();
            for(let k=0;k<2;k++){
              const x=(k*2+side)*282;
              c.fillStyle=side?'#a3f6d6':'#fff7de';
              c.fillText(side?'Sau khi sửa':'Trước',x+141,27);
              for(const [j,i] of [0,1,3,5,8,9].entries()){
                if(j%2!==k)continue;
                c.drawImage(img,i%4*282,Math.floor(i/4)*216,282,216,x,42+Math.floor(j/2)*216,282,216);
              }
            }
          }
          return sheet.toDataURL().split(',')[1];
        },images);
        fs.writeFileSync(file('comparison'),Buffer.from(output,'base64'));
      }
    }
    console.log('OK · 29 heads at ±36°, 493 moods, masks and texture cleanup');
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
