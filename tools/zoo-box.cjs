// Test the actual unboxing and live fish cards, isolated from native saves.
const assert=require('node:assert/strict'),pp=require('puppeteer-core'),{pathToFileURL}=require('node:url');
const delay=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const b=await pp.launch({headless:true,executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader']});
  try{
    const p=await b.newPage(),errors=[];
    p.on('pageerror',e=>{console.error(e.message);errors.push(e.message);});
    await p.setViewport({width:480,height:560});
    await p.goto(pathToFileURL('app/ui/game.html').href+'?rewards=1');
    const snap=async name=>{if(process.env.KZ_SHOTS)await p.screenshot({path:require('node:path').join(process.env.KZ_SHOTS,name+'.png')});};
    const state=()=>p.evaluate(()=>KZG.load(localStorage));
    await snap('box-menu');
    await p.click('[data-g=blind]');await delay(250);await snap('box-start');
    await p.click('.unseal');await delay(330);await p.click('#back');await delay(1800);
    assert.equal((await state()).box.left,1);
    await p.click('[data-g=blind]');
    await p.evaluate(()=>{
      const rng=Math.random;
      window.restore=()=>Math.random=rng;
      Math.random=()=>0;
      KZStyle.save(companion,{mood:'heart',neck:'none'});
      for(let i=0;i<4;i++)document.querySelector('.tear').click();
    });
    await delay(750);assert.equal((await state()).box.left,1);
    await p.waitForSelector('.secret[data-step=shown]',{timeout:3800});
    await delay(735);await snap('box-secret');
    await p.evaluate(()=>restore());
    assert.deepEqual((await state()).box.owned,['nightWhale']);assert.equal((await state()).box.left,0);
    await p.click('.putOn');
    assert.deepEqual(await p.evaluate(()=>KZStyle.read(companion)),{mood:'heart',neck:'none',prop:'nightWhale'});
    await p.reload();await p.click('[data-g=blind]');
    await p.click('.hiddenGem');assert.ok(await p.$('.putOn:disabled'));
    await p.setViewport({width:352,height:480});
    await p.evaluate(()=>{
      change(s=>KZG.addKeys(s,5000));window.dispatchEvent(new StorageEvent('storage',{key:KZG.KEY}));
      Math.random=()=>.46;
    });
    await p.click('.tear');await p.waitForSelector('[data-step=shown]');
    await delay(800);await snap('box-normal');
    assert.equal((await state()).box.left,4);
    assert.ok(await p.evaluate(()=>document.querySelector('.shelf').getBoundingClientRect().bottom<=document.querySelector('#stage').getBoundingClientRect().bottom));
    await p.click('#back');
    await p.setViewport({width:480,height:560});
    await p.evaluate(()=>change(s=>{
      s.pond='lotus';s.seen=KZG.FISH.filter(f=>f.id!=='senhong').map(f=>f.id);
      s.fish={koi:3,tep:1};s.rec={koi:5.26};
    }));
    await p.click('[data-tab=book]');
    assert.equal(await p.$('.fx.no[data-species]'),null);
    const original=await state();
    await p.click('button.fx[data-species=koi]');await delay(640);await snap('fish-view');
    const name=await p.$eval('#fishTitle',b=>b.textContent);
    await p.mouse.move(125,180);await p.mouse.down();await p.mouse.move(346,192,{steps:5});await p.mouse.up();
    await delay(200);await snap('fish-back');
    await p.keyboard.press('ArrowRight');assert.notEqual(name,await p.$eval('#fishTitle',b=>b.textContent));
    await p.keyboard.press('Escape');await p.waitForSelector('.specimen',{hidden:true});
    await p.click('[data-tab=fish]');await p.click('.catchrow [data-species=koi]');
    await p.click('[data-step="1"]');assert.equal(await p.$eval('#fishTitle',b=>b.textContent),'Tép riu');
    await p.click('.fishClose');await p.waitForSelector('.specimen',{hidden:true});
    assert.deepEqual(await state(),original);
    const count=await p.evaluate(()=>{
      for(const f of KZG.FISH){
        const {root,tick,fullTurn}=Aquarium.make(f.id,true);tick(1.5);
        const bounds=new THREE.Box3().setFromObject(root,true);
        if(!Number.isFinite(bounds.getSize(new THREE.Vector3()).length())||bounds.isEmpty())throw Error(f.id);
        if(fullTurn&&root.children.some(o=>o.isMesh&&o.material.uniforms?.scales)&&!root.children.some(o=>o.scale.z<0))throw Error('missing reverse '+f.id);
        Plush.removeTree(root);
      }
      return KZG.FISH.length;
    });
    console.log('Verified all '+count+' models');
    assert.deepEqual(errors,[]);
    console.log('OK · cancel, double click, reveal, equip and reload · fish book, rotation, basket, locked entries');
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
