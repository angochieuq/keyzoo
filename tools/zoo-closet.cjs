// End-to-end settings check in an isolated browser profile (no Tauri writes).
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const pp=require('puppeteer-core');
(async()=>{
  const browser=await pp.launch({headless:true,executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader']});
  try{
    const p=await browser.newPage(),errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.evaluateOnNewDocument(()=>{
      const settings={animal:'vit',que_3d:false,role:'capy',gender:'',furs:{},name:'',pets:{},call:'bạn',
        selfcall:'',sound_kind:'off',remind:{text:'',work_end:'',more:[]},kb_layout:'65'};
      window.__TAURI__={app:{getVersion:async()=>'test'},core:{invoke:async key=>key==='get_settings'?settings:false},
        event:{listen:()=>{},emitTo:()=>{}}};
    });
    await p.setViewport({width:680,height:480});
    await p.goto(pathToFileURL('app/ui/settings.html').href);
    await p.waitForSelector('#pv canvas',{timeout:3500});
    assert.deepEqual(await p.evaluate(()=>Array.from(document.querySelectorAll('nav button'),b=>b.dataset.panel)),['pets','style','profile','buddy','prefs']);
    assert.equal(await p.$eval('nav [aria-pressed=true]',b=>b.dataset.panel),'pets');
    assert.equal(await p.$('#role,#perform'),null);
    await p.click('[data-look="3"]');
    await p.waitForFunction(()=>!!document.querySelector('#pv canvas')?.getContext('webgl2'),{timeout:6500});
    const state=await p.evaluate(async()=>{
      const button=(key,v)=>document.querySelector('[data-'+key+'="'+v+'"]').click();
      const pause=async()=>new Promise(r=>setTimeout(r,42));
      const $=id=>document.getElementById(id);
      const roll=Wardrobe.wear;
      let current;
      Wardrobe.wear=(model,gear)=>{roll(model,gear);current=model;};
      for(const section of ['profile','prefs','style','pets']){
        button('panel',section);
        if($('scroll').scrollWidth>$('scroll').clientWidth)throw Error('Overflow '+section);
      }
      const player=KZG.fresh();player.buddy={pets:Object.fromEntries(ZooSpecies.ids.map(id=>[id,{keys:20000}]))};
      KZG.save(localStorage,player);window.dispatchEvent(new StorageEvent('storage',{key:KZG.KEY}));
      for(const [id] of Object.entries(KZStyle.extras)){
        button('slot',KZStyle.pieces.find(a=>a.id===id).slot);button('piece',id);await pause();
        if(!Object.values(current.outfitSlots).includes(id))throw Error('Missing '+id);
      }
      $('resetStyle').click();
      for(const [i,id] of ZooSpecies.ids.entries()){
        button('a',id);
        const mood=Object.keys(KZStyle.moods)[i%16];
        button('mood',mood);
        await pause();
        if(current.office.id!==id||current.mood!==mood)throw Error('Pet '+id);
        for(const face of ['surprised','grumpy','cry','love','fast','idle']){
          KZQue.frame(performance.now(),null,face,true);
          if(current.mood!==(KZStyle.reactions[face]||mood))throw Error(face+' '+id);
          if(face==='grumpy'||face==='cry'){
            if(current.eyes.some((eye,i)=>eye.closed.visible||!current.emotes[i].visible))throw Error('Hidden reaction '+face+' '+id);
            if(id==='aq'&&current.builtIn.expression.visible)throw Error('AQ grin during '+face);
          }
        }
        button('look','2');KZQue.frame(performance.now(),null,'grumpy',true);
        if(!document.querySelector('#pv canvas').getContext('2d'))throw Error('ink');
        button('look','3');await pause();
        if(current.mood!==mood||KZStyle.read(id).mood!==mood)throw Error('lost mood '+id);
      }
      button('slot','prop');
      if(document.querySelector('[data-piece=nightWhale]'))throw Error('Unowned Secret');
      player.box.owned=KZG.CHARMS.map(a=>a.id);
      KZG.save(localStorage,player);window.dispatchEvent(new StorageEvent('storage',{key:KZG.KEY}));
      for(const item of KZG.CHARMS){
        button('piece',item.id);await pause();
        if(current.signs.length!==1||!current.signs[0].material.map)throw Error('Missing '+item.id);
        button('look','2');KZQue.frame(performance.now(),null,'idle',true);
        if(KZStyle.read(current.office.id).prop!==item.id)throw Error('Lost 2D charm');
        button('look','3');await pause();
        if(current.signs.length!==1)throw Error('Lost 3D charm');
      }
      $('turnRight').click();
      if(KZView.read()!==-8)throw Error('angle');
      $('centerView').click();
      if(KZView.read()!==0)throw Error('center');
      const desk=makeDesk(new THREE.Scene());
      desk.flip(false);const x=desk.mouse.position.x,y=desk.mouse.rotation.y;
      desk.flip(true);desk.moveMouse(0,0);
      if(desk.mouse.position.x!==-x||desk.mouse.rotation.y-y!==Math.PI)throw Error('mouse orientation');
      const levels=[];
      for(const kind of KeyTones.added){
        const ctx=new OfflineAudioContext(1,48000,48000);
        for(const key of ['KeyE','Space','Enter'])KeyTones.play(ctx,kind,key);
        const pcm=(await ctx.startRendering()).getChannelData(0);
        const peak=pcm.reduce((max,v)=>Math.max(max,Math.abs(v)),0);
        if(!Number.isFinite(peak)||peak<.008||peak>1)throw Error('peak '+kind+' '+peak);
        levels.push(peak);
      }
      return [ZooSpecies.ids.length,KZStyle.pieces.length,$('moods').children.length,levels.length,Math.max(...levels)];
    });
    assert.deepEqual(state.slice(0,4),[29,46,17,20]);
    assert.deepEqual(errors,[]);
    console.log('OK · outfits, reactions, yaw, mouse and offline audio · max three-note peak',state[4].toFixed(3));
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
