// UI and clock integration with scratch storage, no access to the user's game.
const pp=require('puppeteer-core'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const delay=n=>new Promise(r=>setTimeout(r,n));
(async()=>{
 const browser=await pp.launch({executablePath:process.env.CHROME,headless:true,args:['--enable-unsafe-swiftshader','--allow-file-access-from-files','--mute-audio']});
 try{
  const p=await browser.newPage(),errors=[];
  p.on('pageerror',e=>{console.log(e.message);errors.push(e.message);});
  await p.evaluateOnNewDocument(()=>{
    const s=window.fixture={animal:'panda',gender:'',voice:'off',que_3d:false,flip:true,kb_layout:'65',pets:{},furs:{},sound_kind:'off',fishing:false,remind:{more:[]}};
    window.events={};window.commands=[];
    window.__TAURI__={app:{getVersion:async()=>'3.0.0'},window:{getCurrentWindow:()=>({onMoved:async()=>{},setIgnoreCursorEvents:async()=>{}})},
     event:{listen:(name,fn)=>events[name]=fn,emitTo:async(_,name,data)=>events[name]?.({payload:data})},
     core:{invoke:async(cmd,args)=>{commands.push([cmd,args]);if(cmd==='get_settings')return s;
       if(cmd==='set_fishing'){s.fishing=args.on;events['fishing-mode']?.({payload:args.on});}return false;}}};
  });
  const go=async(file,width,height)=>{
    await p.setViewport({width,height});
    await p.goto(pathToFileURL('app/ui/'+file.split('?')[0]+'.html').href+(file.includes('?')?'?'+file.split('?')[1]:''));
  };
  const read=()=>p.evaluate(()=>KZG.load(localStorage));
  const shot=async name=>{await delay(210);if(process.env.KZ_SHOTS)await p.screenshot({path:process.env.KZ_SHOTS+'buddy-'+name+'.png'});};
  await go('index',300,360);
  await p.waitForFunction(()=>events.key&&document.querySelector('#pet canvas'));
  assert.equal((await read()).fishingMode,'companion');
  await p.evaluate(()=>{
    const s=KZG.load(localStorage);s.bite=200;s.fishAt=Date.now()-3600000;s.baits.giun=5;s.bait='giun';s.fish.diec=40;KZG.save(localStorage,s);
    for(let i=0;i<200;i++)events.key({payload:'KeyA'});
  });
  await delay(1210);
  const stat=await read();
  assert.equal(stat.coins,24);assert.equal(stat.buddy.today.keys,200);
  assert.equal(stat.xp,0);assert.equal(stat.kb,0);assert.equal(stat.baits.giun,5);assert.equal(stat.bite,200);
  assert.ok(await p.$eval('#bagHelp',e=>e.hidden));
  await shot('level');
  await p.evaluate(()=>events['buddy-pat']({payload:{id:'panda'}}));
  assert.equal((await read()).buddy.today.pats,1);
  await go('settings?panel=buddy',880,640);
  await p.waitForSelector('#pv canvas');await shot('first');
  assert.equal(await p.$eval('#buddy',el=>el.hidden),false);
  assert.ok(await p.$eval('[data-gift="2"]',e=>e.disabled));
  await p.click('[data-gift="1"]');
  assert.equal(await p.evaluate(()=>KZStyle.read('panda').mood),'sparkle');
  await p.click('[data-activity=auto]');assert.equal((await read()).fishingMode,'auto');
  await p.click('#background');assert.equal((await read()).fishingMode,'auto');
  assert.equal(await p.evaluate(()=>fixture.fishing),false);
  await p.click('[data-activity=manual]');assert.equal((await read()).fishingMode,'manual');
  assert.equal(await p.evaluate(()=>fixture.fishing),true);
  await p.click('[data-activity=companion]');assert.equal((await read()).fishingMode,'companion');
  assert.equal(await p.evaluate(()=>fixture.fishing),false);
  await p.evaluate(()=>{
    const s=KZG.load(localStorage);s.keys=18560;s.buddy.pets.panda.keys=18560;s.buddy.today={keys:138,pats:3,seconds:652};
    s.coins=576;s.eggs=5;s.buddy.streak=7;s.buddy.seconds=68992;
    KZG.save(localStorage,s);dispatchEvent(new StorageEvent('storage',{key:KZG.KEY}));
  });
  await p.click('[data-gift="2"]');await p.click('[data-gift="5"]');
  await p.evaluate(()=>document.querySelector('#scroll').scrollTop=0);await shot('earned');
  await p.click('[data-look="3"]');await p.waitForFunction(()=>!!document.querySelector('#pv canvas')?.getContext('webgl2'));
  await delay(500);await shot('3d');
  await p.click('[data-gift="4"]');await p.click('[data-gift="3"]');await delay(630);await shot('wave');
  await p.setViewport({width:680,height:480});await shot('compact');
  assert.ok(await p.$eval('#scroll',e=>e.scrollWidth<=e.clientWidth+1));
  await p.click('nav [data-panel=pets]');await p.click('[data-a=vit]');await p.click('nav [data-panel=buddy]');
  assert.match(await p.$eval('#petTitle',e=>e.textContent),/Cấp pet 1/);
  assert.equal(await p.$eval('#dailyKeys',e=>e.textContent),'138');
  await go('game?rewards=1',480,700);
  await p.waitForSelector('[data-g=egg]');
  assert.equal((await read()).fishingMode,'companion');
  assert.equal(await p.$('.guide'),null);
  await p.click('[data-g=egg]');await p.click('#egg');
  await p.waitForSelector('#again',{timeout:6000});
  assert.equal((await read()).eggs,4);
  assert.equal((await read()).fishingMode,'companion');
  assert.equal(await p.evaluate(()=>commands.some(([n])=>n==='set_fishing')),false);
  await p.click('#back');await p.click('nav [data-tab=fish]');await shot('bag');
  await p.click('[data-mode=manual]');
  assert.equal((await read()).fishingMode,'manual');
  await go('que/pond',496,292);await p.waitForSelector('#cast:not([hidden])');await p.mouse.move(170,94);
  await shot('pond');await p.click('#toBuddy');assert.equal((await read()).fishingMode,'companion');
  assert.deepEqual(errors,[]);
  console.log('OK · mode switches, rewards, binding, paused fishing, 2D and 3D, independent pets');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
