// Regenerate the in-app WebPs directly from the 3D meshes.
// With puppeteer-core installed and CHROME pointing to Chrome, run
// node tools/zoo-assets.cjs [pets|ink|items|maps|inkMaps|check] from the repository root.
const fs=require('node:fs'),path=require('node:path'),pp=require('puppeteer-core');
const run=process.argv[2]||'all';
const output='app/ui/art/zoo';
const game=require('../app/ui/game/core.js');
const dir='app/ui/que/';
const plan={
  play:['egg','apple','carrot','cookie','market','shop','book','pad','keyboard'],
  pets:[],ink:[],inkMaps:game.PONDS.map(p=>p.id),maps:game.PONDS.map(p=>p.id),
  acc:[],gear:game.GEAR.map(a=>a.id),bait:game.BAITS.map(a=>a.id),
  rods:game.ROD.map(r=>path.parse(r.img).name),catch:game.FISH.map(f=>f.id),
  prize:game.ITEMS.map(a=>a.id),weather:game.SKY.map(s=>s.id)
};
async function render(){
  const browser=await pp.launch({headless:true,executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader']});
  const errors=[];
  try{
    const page=await browser.newPage();
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,450))});
    page.on('pageerror',e=>errors.push(e.message));
    for(const file of ['app/ui/vendor/three.min.js','app/ui/game/core.js','app/ui/roles.js',...['style','acting','accessories','identity','ink','flat-pond','plush','face','red-panda','details','species','wardrobe','fish','catches','aquarium','desk','pond','worlds','angling'].map(n=>dir+n+'.js')]){
      if(fs.existsSync(file))await page.addScriptTag({path:path.resolve(file)});
    }
    plan.pets=await page.evaluate(()=>{
      const T=THREE;
      const renderer=new T.WebGLRenderer({antialias:true,alpha:true});
      window.T=T;window.V=T.Vector3;window.smooth=Plush.smooth;window.clamp=Plush.clamp;
      window.makeImage=(kind,id,check)=>{
        if(kind==='inkMaps'){
          const sheet=document.createElement('canvas');
          sheet.width=900;sheet.height=526;
          const pond=makeInkPond(sheet,'dan',{});
          pond.sync({wear:{},rod:KZG.PONDS.find(p=>p.id===id).rod},{id},'sun',false);
          pond.draw(3,0,1840);
          return sheet.toDataURL('image/webp',.96).split(',')[1];
        }
        if(kind==='ink'){
          const sheet=document.createElement('canvas');
          sheet.width=sheet.height=512;
          const c=sheet.getContext('2d');c.scale(2,2);
          InkZoo.portrait(c,id);
          return sheet.toDataURL('image/webp',.97).split(',')[1];
        }
        const scene=new T.Scene(),camera=new T.OrthographicCamera(-2,2,2,-2,.01,80);
        const key=new T.DirectionalLight(0xfff2dc,2.05);
        key.position.set(-4,6,4);
        scene.add(key,new T.HemisphereLight(0xfff9ee,0xe2bdca,1.64));
        let reflect,subject,aspect=1,size=384,cam=[-.236,.229],target=null,span=0;
        if(kind==='pets'){
          subject=ZooSpecies.create(id).root;cam=[.244,.229];
          if(check){
            const desk=makeDesk(scene);
            makeShadows(scene,desk)([new V(-.55,.46,1.203),new V(.55,.46,1.203)]);
            target=new V(.204,1.39,.178);span=5.06;cam=[.244,.304];
          }
        }else if(kind==='maps'){
          const pond=makePond(scene,renderer,true);
          const world=makeWorld(scene,pond);
          world.set(id);world.tick(1.22,'sun');
          target=new V(-.18,1.49,.7);span=5.86;cam=[.052,.36];aspect=1.7;size=680;
          const ids=['dan','tuat','gautrucdo','thin','ech','mao','raica','canhcut','panda'];
          const pet=ZooSpecies.customize(ids[KZG.PONDS.findIndex(p=>p.id===id)]);
          pond.tailShade.visible=pet.tail;
          if(pet.tall){target.y+=.182;span=6.248;}
          pet.root.position.set(1.09,pond.deck,0);pet.root.rotation.y=-.44;
          scene.add(pet.root);
          const rig=makeAngling(scene,pet,true);
          reflect=()=>{
            const {center,amount}=rig.pose(2.83,1.41,camera);
            pond.reflect(camera,1.41,center,amount);return pond.dispose;
          };
        }else {
          subject=kind==='catch'?Aquarium.make(id,true).root:Wardrobe.prop(kind,id);
          cam=kind==='catch'?[.127,.093]:[-.401,.29];
          if(kind==='rods')cam=[-.059,.054];
        }
        if(subject)scene.add(subject);
        renderer.setSize(size,Math.round(size/aspect),false);
        camera.rotation.set(-cam[1],cam[0],0,'YXZ');
        const q=camera.quaternion;
        if(!target){
          const inv=q.clone().invert(),box=new T.Box3(),pt=new V();
          scene.updateMatrixWorld(true);
          subject.traverseVisible(o=>{
            if(!o.isMesh)return;
            const pos=o.geometry.attributes.position;
            const matrix=new T.Matrix4();
            for(let j=0;j<(o.isInstancedMesh?o.count:1);j++){
              if(o.isInstancedMesh)o.getMatrixAt(j,matrix);
              for(let i=0;i<pos.count;i++)box.expandByPoint(pt.fromBufferAttribute(pos,i).applyMatrix4(matrix).applyMatrix4(o.matrixWorld).applyQuaternion(inv));
            }
          });
          const dims=box.getSize(new V());
          span=Math.max(dims.x,dims.y)*1.11;
          target=box.getCenter(new V()).applyQuaternion(q);
        }
        if(!(span>.01&&isFinite(span)))throw Error('Invalid subject '+id);
        camera.position.set(0,0,14).applyQuaternion(q).add(target);
        camera.left=-span*aspect/2;camera.right=-camera.left;
        camera.top=span/2;camera.bottom=-camera.top;
        camera.updateProjectionMatrix();
        const free=reflect?.();
        renderer.render(scene,camera);
        free?.();
        const result=renderer.domElement.toDataURL('image/webp',.95).split(',')[1];
        const dispose=new Set();
        scene.traverse(o=>{
          if(o.geometry)dispose.add(o.geometry);
          if(o.material){dispose.add(o.material);if(o.material.map)dispose.add(o.material.map);}
        });
        dispose.forEach(x=>x.dispose());
        return result;
      };
      return ZooSpecies.ids;
    });
    plan.ink=await page.evaluate(()=>InkZoo.ids);
    plan.acc=await page.evaluate(()=>KZStyle.pieces.map(a=>a.id));
    for(const [kind,ids] of Object.entries(plan)){
      if(run!=='all' && !(run==='items'&&!['pets','ink','maps','inkMaps'].includes(kind)) && !(run==='check'&&kind==='pets') && run!==kind)continue;
      const folder=run==='check'?'.playwright-mcp/roster':path.join(output,kind);
      fs.mkdirSync(folder,{recursive:true});
      for(const id of ids){
        try{
          const img=await page.evaluate((k,i,check)=>window.makeImage(k,i,check),kind,id,run==='check');
          fs.writeFileSync(path.join(folder,id+'.webp'),Buffer.from(img,'base64'));
        }catch(e){console.error(id);throw e}
      }
      console.log(kind,ids.length);
    }
    if(errors.length)throw Error(errors.join('\n'));
  }finally{await browser.close()}
}
render().catch(e=>{console.error(e);process.exitCode=1});
