const pp=require('puppeteer-core'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await pp.launch({headless:true,executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader']});
 try{
  const page=await browser.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,100))});
  await page.setViewport({width:480,height:644});
  await page.evaluateOnNewDocument(()=>localStorage.setItem('kz.guide','1'));
  await page.goto(pathToFileURL('app/ui/game.html').href);
  const shot=async name=>{if(process.env.KZ_SHOTS)await page.screenshot({path:process.env.KZ_SHOTS+name+'.png'})};
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  const click=q=>page.click(q);
  const start=id=>page.evaluate(k=>GAMES[k](),id);
  const state=()=>page.evaluate(()=>KZG.load(localStorage));
  const spam=q=>page.evaluate(q=>{const b=document.querySelector(q);for(let i=0;i<6;i++)b.click()},q);
  await page.evaluate(()=>change(s=>s.eggs=2));
  await start('egg');await shot('nest');await spam('#egg');await wait(820);
  await shot('crack');assert.equal((await state()).eggs,2);
  await click('#back');await wait(1550);assert.equal((await state()).eggs,2);
  await start('egg');await spam('#egg');await wait(1670);await shot('open');
  await page.waitForSelector('#again',{timeout:3000});await wait(500);
  const gift=await state();assert.equal(gift.eggs,1);assert.equal(gift.items.length,1);await shot('prize');
  await start('rps');
  for(let i=0;i<3;i++){
    await spam('[data-move=rock]');await wait(550);if(!i)await shot('duel');
    await wait(930);if(!i)await shot('clash');
    if(i===2)await page.waitForSelector('#again',{timeout:3500});
    else await page.waitForSelector('[data-move=rock]:enabled',{timeout:3500});
  }
  assert.equal((await state()).eggs,1);
  const beforeHook=await state();
  const coverage=await page.evaluate(()=>KZG.PONDS.map(p=>poolAt(p.id).length));
  assert.ok(coverage.every(n=>n>1),coverage);
  await start('shoal');await wait(1050);await shot('hook');
  await page.keyboard.press('Space');await wait(385);await shot('hookcast');
  const score=await page.$eval('#score',el=>el.textContent);assert.ok(score.includes('đ'));
  if(process.env.KZ_FULL_ROUND){
    await page.evaluate(()=>{
      const timer=setInterval(()=>{
        const b=document.getElementById('launch');
        if(!b)return clearInterval(timer);
        if(b.textContent.includes('Thả móc'))b.click();
      },370);
    });
    await page.waitForSelector('#again',{timeout:39000});
    const now=await state();
    console.log('full hook run',now.best.shoal,'points,',coverage,'swimmers');
    assert.ok(Number.isInteger(now.best.shoal));
    assert.equal(now.coins-beforeHook.coins,Math.floor(now.best.shoal/5));
    await shot('hookresult');
  }
  await click('#back');await wait(120);assert.ok(await page.$('[data-g=shoal]'));
  await page.setViewport({width:400,height:480});
  for(const k of ['rps','egg','shoal']){await start(k);await wait(280);await shot('small-'+k);}
  await click('#back');
  assert.deepEqual(errors,[]);console.log('PASS · egg cancellation, one hatch, three duels, hook launch, resize and cleanup');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
