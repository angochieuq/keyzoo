// Real pages in a disposable profile. No reads or writes to the installed game.
const pp=require('puppeteer-core'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const delay=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await pp.launch({headless:true,executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader','--allow-file-access-from-files','--mute-audio']});
 try{
  const p=await b.newPage(),errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
  const go=async(file,width,height)=>{
    await p.setViewport({width,height});
    await p.goto(pathToFileURL('app/ui/'+file+'.html').href);
  };
  const screen=async name=>{await delay(160);if(process.env.KZ_SHOTS)await p.screenshot({path:process.env.KZ_SHOTS+name+'.png'});};
  const read=()=>p.evaluate(()=>KZG.load(localStorage));
  const click=selector=>p.click(selector);
  const shown=selector=>p.waitForSelector(selector,{visible:true,timeout:9000});
  await p.evaluateOnNewDocument(()=>{
    const s=window.fixture={animal:'panda',que_3d:false,voice:'sass',gender:'',flip:true,sound_kind:'pop',kb_layout:'65',furs:{},pets:{},remind:{more:[]},tour_v3:localStorage.getItem('tour')==='done',fishing:false};
    window.events={};window.commands=[];
    const w={onMoved:async()=>{},setIgnoreCursorEvents:async()=>{}};
    window.__TAURI__={app:{getVersion:async()=>'3.0.0'},event:{listen:(k,f)=>events[k]=f,emitTo:async(_,k,payload)=>events[k]?.({payload})},window:{getCurrentWindow:()=>w},core:{invoke:async(cmd,args)=>{
      commands.push([cmd,args]);if(cmd==='get_settings')return s;
      if(args?.key==='tour_v3')localStorage.setItem('tour','done');
      return false;
    }}};
    localStorage.setItem('kz.guide','1');
    if(!localStorage.getItem('kz.game'))localStorage.setItem('kz.game',JSON.stringify({level:5,rod:3,coins:1234,fish:{diec:6},seen:['ro','diec','giay','ech','longtong','oc','vit','lon','tep','chai'],pond:'rain',cast:null}));
  });
  await go('settings',880,640);
  await shown('#welcomeV3[open]');await delay(440);await screen('welcome');
  await click('[data-tour=next]');await delay(440);await screen('tourmap');
  assert.match(await p.$eval('.tourNote',e=>e.textContent),/Bến gỗ/);
  await click('[data-tour=next]');await delay(440);await screen('tourfish');
  await click('[data-tour=next]');await delay(440);await screen('tourbuddy');
  await click('[data-tour=next]');await p.reload();
  await shown('#pv canvas');assert.equal(await p.$('#welcomeV3'),null);
  assert.equal((await read()).coins,1234);
  await click('#tourV3');await click('[data-tour=try]');
  assert.equal(await p.$eval('nav [aria-pressed=true]',e=>e.dataset.panel),'style');
  await go('game',480,720);
  await shown('.places');await screen('hub');await click('.places');await screen('mapbig');
  await click('[data-destination=puddle]');assert.equal((await read()).pond,'puddle');
  await p.evaluate(()=>{let s=KZG.load(localStorage);s.coins=30001;KZG.save(localStorage,s);});
  await click('nav [data-tab=shop]');await click('#rod');await delay(520);await screen('rod');
  assert.equal((await read()).rod,4);assert.equal((await read()).coins,1);
  assert.match(await p.$eval('.kz-award',e=>e.textContent),/Cần cấp 4/);
  await p.evaluate(()=>{const s=KZG.load(localStorage);s.rod=3;s.pond='rain';s.level=2;s.fishingMode='manual';s.xp=KZG.need(2)-1;
    s.bait='giun';s.baits={giun:1};s.cast={pond:'rain',at:Date.now()-5300,hook:Date.now()-40,end:Date.now()+30000};KZG.save(localStorage,s);});
  await go('que/pond',496,292);await shown('#cast[data-state=hook]');await click('#cast');
  assert.equal((await read()).level,3);
  await shown('#advice');await screen('bait');await shown('.kz-award');await delay(520);await screen('level');
  assert.match(await p.$eval('.kz-award',e=>e.textContent),/30 xu/);
  await click('.kz-award button');await screen('map');await click('[data-destination=puddle]');
  assert.equal((await read()).pond,'puddle');
  await click('#regions');await click('[data-destination=lotus]');
  assert.equal((await read()).pond,'puddle');await shown('#tour');await click('#tour');
  await p.evaluate(()=>{const s=KZG.load(localStorage);s.fishingMode='auto';s.fish={diec:60};KZG.save(localStorage,s);});
  await shown('#cast[data-state=full]');await delay(2100);await screen('full');
  for(const [width,height] of [[320,189],[240,150]]){
    await p.setViewport({width,height});await screen('full'+width);await click('#regions');
    await screen('map'+width);
    assert.ok(await p.$eval('.ports',e=>e.scrollWidth<=e.clientWidth+1));
    await p.keyboard.press('Escape');
  }
  const before=(await read()).coins;
  await click('#cast');assert.deepEqual((await read()).fish,{});assert.ok((await read()).coins>before);
  await p.setViewport({width:496,height:292});await screen('sold');
  await go('index',300,360);await shown('#pet canvas');
  assert.equal(await p.$eval('#bubble',e=>e.classList.contains('show')),false);
  await p.evaluate(()=>{
    window.voices=0;callOut=()=>{voices++;};
    const pet=document.getElementById('pet');
    pet.dispatchEvent(new MouseEvent('mousedown',{button:0,bubbles:true}));
    window.dispatchEvent(new MouseEvent('mouseup',{button:0}));
  });
  assert.deepEqual(await p.evaluate(()=>[voices,document.getElementById('bubble').textContent]),[0,'']);
  assert.equal(await p.evaluate(()=>{for(const animal of ['panda','vit','vit','panda'])events.reload({payload:{...fixture,animal}});return voices;}),2);
  await p.evaluate(()=>{const s=KZG.fresh();s.bite=60;s.fishAt=Date.now();s.xp=34;KZG.save(localStorage,s);});
  await shown('.kz-award');await delay(490);await screen('desk');
  assert.equal((await read()).level,2);
  // An offline payout may arrive before the native pond exists. Consuming
  // its notification once must not award a second catch or change the bag.
  await p.evaluate(()=>{
    const s=KZG.fresh();s.fish={ro:1};s.level=3;s.coins=30;KZG.save(localStorage,s);
    localStorage.setItem('kz.landing',JSON.stringify({at:Date.now(),id:'ro',count:1,kg:.7,award:{level:3,coins:30,opened:[]}}));
  });
  await go('que/pond',522,339);
  await p.evaluate(()=>events.reload({payload:{...fixture,que_3d:true}}));
  await shown('.kz-award');await delay(520);await screen('level3d');
  assert.deepEqual((await read()).fish,{ro:1});assert.equal((await read()).coins,30);
  assert.equal(await p.evaluate(()=>localStorage.getItem('kz.landing')),null);
  assert.deepEqual(errors,[]);
  console.log('OK · upgrade guide and replay, zones, rod, manual and auto levels, full bag, single voice on switch');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
