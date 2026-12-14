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
  await page.evaluate(()=>{
    change(s=>{s.eggs=1;s.coins=100;});
    GAMES.egg();
  });
  await click('#egg');await page.waitForSelector('[data-collection]',{timeout:5500});await wait(600);
  await shot('egg-sale');await click('[data-collection]');
  const first=(await state()).items[0];
  assert.equal(await page.evaluate(()=>document.activeElement.dataset.sellItem),first);
  await page.evaluate(()=>{
    change(s=>{s.items=['cap','cap','glasses','glasses','headset','headset','plant','crown','crown','crown','trophy'];
      s.coins=100;s.box.owned=['nightWhale'];s.acc=['vuongmien'];s.wear={head:'vuongmien'};});
    showHub();
    $('collection').scrollIntoView();
  });
  const startState=await state();
  await wait(450);await shot('sell-items');
  const button=id=>'[data-sell-item="'+id+'"]';
  await click(button('duplicates'));await wait(250);await shot('sell-duplicates');
  await page.keyboard.press('Escape');await wait(120);
  assert.deepEqual(await state(),startState);
  await click(button('crown'));await page.evaluate(()=>change(s=>{s.coins+=7;s.keys+=4;}));
  await spam('[data-confirm]');await wait(80);assert.equal((await state()).coins,157);
  await click(button('duplicates'));await spam('[data-confirm]');await wait(80);
  assert.deepEqual((await state()).items,['cap','glasses','headset','plant','crown','trophy']);
  assert.equal((await state()).coins,232);
  assert.equal(await page.$(button('duplicates')),null);
  await click(button('trophy'));await wait(200);await shot('sell-last');
  await click('[data-cancel]');await wait(100);assert.equal((await state()).items.length,6);
  await click(button('trophy'));await click('[data-confirm]');await wait(100);
  assert.equal((await state()).coins,282);
  assert.equal((await state()).items.length,5);
  await click(button('plant'));await page.evaluate(()=>change(s=>s.items.push('plant')));
  await click('[data-confirm]');await wait(90);assert.equal((await state()).coins,282);
  await page.reload();
  assert.equal((await state()).coins,282);
  assert.deepEqual((await state()).wear,startState.wear);
  assert.deepEqual((await state()).box,startState.box);
  assert.equal((await state()).keys,startState.keys+4);
  await page.setViewport({width:320,height:480});
  await page.evaluate(()=>{
    change(s=>s.items=KZG.ITEMS.flatMap(i=>[i.id,i.id]));
    tab='play';showHub();$('collection').scrollIntoView();
  });
  await wait(220);await shot('sell-small');
  assert.equal(await page.$eval('#page',n=>n.scrollWidth>n.clientWidth),false);
  await click(button('duplicates'));await wait(90);
  assert.equal(await page.$eval('.prizeSale',n=>n.scrollWidth>n.clientWidth||n.getBoundingClientRect().bottom>innerHeight),false);
  assert.deepEqual(errors,[]);
  console.log('OK · egg shortcut, trade, duplicates, last copy, cancel, storage races, reload and small window');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});