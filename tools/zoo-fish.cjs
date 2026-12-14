// Render the actual materials from both sides using the viewer's lights.
const pp=require('puppeteer-core'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const path=require('node:path'),fs=require('node:fs');
(async()=>{
  const b=await pp.launch({headless:true,executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader']});
  try{
    const p=await b.newPage(),errors=[];
    p.on('pageerror',e=>{console.error(e.message);errors.push(e.message);});
    p.on('console',m=>{if(m.type()==='error'){if(errors.length<2)console.error(m.text().slice(-2100));errors.push(m.text());}});
    await p.goto(pathToFileURL('app/ui/game.html').href+'?rewards=1');
    const ids=process.argv.slice(2);
    const sets=ids.length?[ids]:await p.evaluate(()=>{
      const ids=KZG.FISH.map(f=>f.id),out=[];
      while(ids.length)out.push(ids.splice(0,18));
      return out;
    });
    for(const [index,fish] of sets.entries()){
      const result=await p.evaluate(ids=>{
        const w=360,h=192,row=h+32,n=3;
        const sheet=document.createElement('canvas');
        sheet.width=w*n;sheet.height=row*Math.ceil(ids.length/n);
        const c=sheet.getContext('2d');
        const grad=c.createLinearGradient(0,0,0,row);
        grad.addColorStop(0,'#427f8b');grad.addColorStop(1,'#0b3346');
        for(let y=0;y<sheet.height;y+=row){
          c.save();c.translate(0,y);c.fillStyle=grad;c.fillRect(0,0,sheet.width,row);c.restore();
        }
        const host=document.createElement('div');
        host.style.cssText='position:absolute;width:'+w+'px;height:'+h+'px';
        document.body.append(host);
        ids.forEach((id,j)=>{
          const ctrl=new AbortController();
          const tank=Tank.open(host,ctrl.signal,true),model=tank.add(id);
          const rem=ids.length%n;
          const x=j%n*w+(j>=ids.length-rem?(n-rem)*w/2:0),y=Math.floor(j/n)*row;
          model.draw(w/2,h/2,-1,Math.min(w*.91,h*.86*Math.max(1,model.aspect)),1.3,0,.12);tank.render();
          c.drawImage(host.querySelector('canvas'),x,y,w,h);
          c.fillStyle='#d3fcff';c.font='600 16px Segoe UI';c.textAlign='center';
          c.fillText(KZG.FISH.find(f=>f.id===id).name,x+w/2,y+row-13);
          ctrl.abort();
        });
        host.remove();
        return sheet.toDataURL().split(',')[1];
      },fish);
      assert.equal(errors.length,0);
      if(process.env.KZ_SHOTS)fs.writeFileSync(path.join(process.env.KZ_SHOTS,'fish-sheet-'+index+'.png'),Buffer.from(result,'base64'));
      console.log('OK',fish.join(' '));
    }
    if(process.env.KZ_SHOTS){
      await p.setViewport({width:480,height:560,deviceScaleFactor:1.5});
      await p.evaluate(()=>{
        change(s=>{
          s.pond='puddle';
          s.seen=KZG.FISH.map(f=>f.id);
          s.fish={cheplua:1};s.rec={cheplua:4.85};
        });
        tab='book';showHub();
      });
      await p.click('.fx[data-species=cheplua]');
      await p.waitForSelector('.fishPool canvas');
      await new Promise(resolve=>setTimeout(resolve,740));
      await p.screenshot({path:path.join(process.env.KZ_SHOTS,'fish-gold.png')});
      await p.mouse.move(114,200);await p.mouse.down();
      await p.mouse.move(306,211,{steps:5});await p.mouse.up();
      await p.screenshot({path:path.join(process.env.KZ_SHOTS,'fish-turn.png')});
      await p.keyboard.press('Escape');
    }
    assert.equal(errors.length,0);
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
