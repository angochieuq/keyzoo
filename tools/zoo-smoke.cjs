// Exercise the real pond page without touching the player's profile.
// Set CHROME to a Chromium executable and make puppeteer-core available.
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const pp=require('puppeteer-core');
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
(async()=>{
  const browser=await pp.launch({headless:true,executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader']});
  try{
    const p=await browser.newPage(),errors=[];
    p.on('pageerror',err=>errors.push(err.message));
    await p.setViewport({width:496,height:292});
    await p.evaluateOnNewDocument(()=>{
      const settings={animal:'vit',role:'thin',gender:'nu',fishing:true,que_3d:false};
      const events=new Map();
      window.__TAURI__={
        core:{invoke:async(cmd,args)=>{
          if(cmd==='get_settings')return {...settings};
          if(cmd==='set_option'&&args.key==='que_3d'){
            settings.que_3d=args.value==='1';
            events.get('reload')?.({payload:{...settings}});
          }
        }},
        event:{listen:(name,fn)=>events.set(name,fn),emitTo:(_,name,payload)=>events.get(name)?.({payload})},
        window:{getCurrentWindow:()=>({})}
      };
    });
    await p.goto(pathToFileURL('app/ui/que/pond.html').href);
    await p.waitForFunction(()=>document.querySelector('#count').textContent,{timeout:4300});
    const state=()=>p.evaluate(()=>KZG.load(localStorage));
    const flip=async mode=>{
      await p.click('#looks [data-look="'+mode+'"]');
      await p.waitForFunction(mode=>document.querySelector('#looks [aria-pressed=true]').dataset.look===String(mode),{timeout:3600},mode);
      assert.equal(await p.evaluate(()=>!!document.querySelector('#pond').getContext('2d')),!mode);
      assert.equal(await p.evaluate(()=>document.querySelectorAll('canvas').length),1);
    };
    // Reuse the same two canvases. A wardrobe update in another window must
    // also reach the renderer which was detached during the edit.
    const edit=async outfit=>p.evaluate(outfit=>{
      KZStyle.save('vit',outfit);
      window.dispatchEvent(new StorageEvent('storage',{key:KZStyle.key('vit')}));
    },outfit);
    await p.evaluate(()=>{
      const resolve=KZStyle.resolve,dress=Wardrobe.wear;
      KZStyle.resolve=(...args)=>window.lastLook=resolve(...args);
      Wardrobe.wear=(model,gear)=>{dress(model,gear);window.wearing=model;};
    });
    const outfit={head:'beret',face:'kinhtron',neck:'no',back:'canhthien',prop:'camera',mood:'heart'};
    await edit(outfit);
    const initial=await p.evaluate(()=>lastLook);
    await flip(1);
    assert.deepEqual(await p.evaluate(()=>JSON.parse(wearing.outfit)),initial);
    assert.deepEqual(await p.evaluate(()=>[wearing.parts.length,wearing.signs.length,wearing.mood]),[4,1,'heart']);
    await edit({...outfit,head:'none',prop:'none',mood:'star'});
    const updated=await p.evaluate(()=>JSON.parse(wearing.outfit));
    assert.equal(updated.wear.head,'none');
    assert.deepEqual(await p.evaluate(()=>[wearing.parts.length,wearing.signs.length,wearing.mood]),[3,0,'star']);
    await flip(0);
    assert.deepEqual(await p.evaluate(()=>lastLook),updated);
    await p.click('[data-mode=manual]');await p.click('#cast');
    const cast=(await state()).cast;assert(cast);
    await edit({});
    await flip(1);assert.deepEqual((await state()).cast,cast);
    assert.deepEqual(await p.evaluate(()=>[wearing.outfitSlots.head||'',wearing.restMood]),['','']);
    await flip(0);
    await p.waitForSelector('#cast[data-state=hook]',{timeout:9000});
    await flip(1);await p.click('#cast');
    const win=await state();assert.equal(Object.values(win.fish).reduce((a,b)=>a+b,0),1);
    await flip(0);
    await p.waitForSelector('#prize:not([hidden])',{timeout:8500});
    const result=await p.$eval('#prize',e=>e.textContent);
    await flip(1);await flip(0);assert.equal(await p.$eval('#prize',e=>e.textContent),result);
    await p.click('#prize');
    await p.waitForSelector('.specimen[open] .fishPool canvas',{timeout:2000});
    assert.equal(await p.$eval('#fishTitle',e=>e.textContent),await p.evaluate(()=>KZG.FISH.find(f=>KZG.load(localStorage).seen.includes(f.id)).name));
    await p.keyboard.press('Escape');
    await p.waitForSelector('.specimen',{hidden:true});
    assert.deepEqual((await state()).fish,win.fish);
    await p.evaluate(()=>window.__TAURI__.event.emitTo('pond','zoo-preview',{pond:'river'}));
    await flip(1);await flip(0);
    assert.ok(await p.evaluate(()=>!ui('tour').hidden&&ui('tour').textContent.includes('Mê Kông')));
    assert.equal((await state()).pond,'rain');
    await p.click('[data-mode=auto]');assert.equal((await state()).fishingMode,'auto');
    for(const width of [496,396,320]){
      await p.setViewport({width,height:Math.round(width*.59)});
      await p.click('[data-mode=manual]');await delay(120);
      const boxes=await p.evaluate(()=>['looks','cast','modes'].map(id=>{
        const r=ui(id).getBoundingClientRect();return [r.left,r.right];
      }));
      if(boxes[1][1])assert.ok(boxes[0][1]<boxes[1][0]&&boxes[1][1]<boxes[2][0],String(boxes));
    }
    await p.setViewport({width:496,height:292});
    for(const mode of [0,1]){
      await flip(mode);
      await p.waitForSelector('#practice:not([disabled])',{timeout:6000});
      await p.evaluate(()=>ui('practice').click());
      await p.waitForSelector('#prize:not([hidden])',{timeout:9500});
      if(process.env.KZ_SHOTS)await p.screenshot({path:require('node:path').join(process.env.KZ_SHOTS,'pond-'+mode+'.png')});
      await p.click('#inspectFish');
      await p.waitForSelector('.specimen[open]',{timeout:2400});
      if(process.env.KZ_SHOTS){
        await delay(560);
        await p.screenshot({path:require('node:path').join(process.env.KZ_SHOTS,'inspect-'+mode+'.png')});
      }
      await p.keyboard.press('Escape');await p.waitForSelector('.specimen',{hidden:true});
      await p.waitForSelector('#prize[hidden]',{timeout:5000});
      assert.deepEqual((await state()).fish,win.fish);
    }
    const count=await p.evaluate(()=>{
      const c=document.createElement('canvas');c.width=c.height=256;
      const ctx=c.getContext('2d');ctx.translate(128,112);
      let n=0;
      for(const id of InkZoo.ids)for(const mood of ['',...Object.keys(KZStyle.moods)])for(const gender of ['',...KZX.genders.map(g=>g.id)]){
        ctx.clearRect(-128,-112,256,256);
        InkZoo.pet(ctx,id,{look:KZStyle.resolve({},{mood}),gender,fishing:true,t:.3,hands:[[-68,62],[-24,85]]});
        n++;
      }
      return n;
    });
    assert.equal(count,29*17*4);
    assert.deepEqual(errors,[]);
    console.log('OK · accessory changes and resets · 2D/3D while waiting, biting, landing and touring · '+count+' pet, mood and gender combinations');
  }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
