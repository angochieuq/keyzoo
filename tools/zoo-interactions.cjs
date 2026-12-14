// Exercise the desktop pet with simulated Tauri window events in a disposable browser profile.
const pp=require('puppeteer-core'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
(async()=>{
 const b=await pp.launch({headless:true,executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader','--allow-file-access-from-files']});
 try{
   const p=await b.newPage(),errors=[];
   p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,100))});
   await p.setViewport({width:300,height:360});
   await p.evaluateOnNewDocument(()=>{
     const s=window.game={animal:'aq',role:'thin',que_3d:false,flip:true,sound_kind:'off',voice:'off',kb_layout:'65',furs:{},pets:{},remind:{more:[]},fishing:false};
     window.events={};
     const w={onMoved:async fn=>events.move=fn,setIgnoreCursorEvents:async()=>{},startDragging:async()=>events.move()};
     window.__TAURI__={event:{listen:async(key,fn)=>events[key]=fn},core:{invoke:async cmd=>cmd==='get_settings'?s:false},window:{getCurrentWindow:()=>w}};
     localStorage.setItem('kz.style.aq',JSON.stringify({mood:'blep'}));
   });
   await p.goto(pathToFileURL('app/ui/index.html').href);
   await p.waitForSelector('#pet canvas',{timeout:5700});
   const screenshot=async name=>{
     if(process.env.KZ_SCREENSHOTS)await p.screenshot({path:require('node:path').join(process.env.KZ_SCREENSHOTS,name+'.png')});
   };
   const delay=ms=>new Promise(r=>setTimeout(r,ms));
   for(const solid of [false,true]){
     if(solid){await p.evaluate(()=>{game.que_3d=true;events.reload({payload:game})});await delay(700);}
     for(const mood of ['', 'blep']){
       await p.evaluate(mood=>{
         lastKey=Date.now()-4000;KZStyle.save('aq',{mood});events.reload({payload:game});
         events.try({payload:'eyes'});document.getElementById('asnooze').click();
       },mood);
       await delay(850);
       assert.deepEqual(await p.evaluate(()=>[alertKey,ex,$alert.hidden]),[null,'idle',true]);
       await p.evaluate(()=>events.try({payload:'water'}));
       await delay(850);
       assert.deepEqual(await p.evaluate(()=>[alertKey,ex,$alert.hidden]),['water','idle',false]);
       await p.evaluate(()=>document.getElementById('adone').click());
       assert.deepEqual(await p.evaluate(()=>[alertKey,ex,KZStyle.read('aq').mood||'']),[null,'idle',mood]);
     }
     await p.evaluate(()=>{document.getElementById('pet').dispatchEvent(new MouseEvent('mousedown',{button:0,screenX:10,screenY:10,bubbles:true}));window.dispatchEvent(new MouseEvent('mousemove',{screenX:40,screenY:10}));});
     const face=async()=>p.evaluate(()=>ex);
     assert.equal(await face(),'surprised');
     await p.waitForFunction(()=>ex==='grumpy',{timeout:2400});
     await p.evaluate(()=>events.move());
     await delay(100);
     assert.equal(await face(),'grumpy');
     await screenshot('drag-angry-'+Number(solid));
     await p.evaluate(()=>window.dispatchEvent(new MouseEvent('mouseup')));
     await delay(200);assert.equal(await face(),'cry');
     await screenshot('drag-cry-'+Number(solid));
     await p.waitForFunction(()=>ex==='idle',{timeout:3200});
     assert.equal(await p.evaluate(()=>KZStyle.read('aq').mood),'blep');
     assert.equal(await face(),'idle');
   }
   console.log('Drag, hold and release passed',errors);assert.deepEqual(errors,[]);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
