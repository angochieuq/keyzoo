const pp=require('puppeteer-core'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
(async()=>{
  const b=await pp.launch({headless:true,executablePath:process.env.CHROME});
  try{
    const p=await b.newPage();
    const errors=[];p.on('pageerror',e=>errors.push(e.message));
    await p.goto(pathToFileURL('app/ui/game.html').href+'?rewards=1');
    const result=await p.evaluate(()=>{
      const sheet=document.createElement('canvas'),tile=document.createElement('canvas');
      sheet.width=840;sheet.height=612;
      const c=sheet.getContext('2d');
      const bg=c.createLinearGradient(0,0,0,612);
      bg.addColorStop(0,'#203858');bg.addColorStop(1,'#171339');c.fillStyle=bg;c.fillRect(0,0,840,612);
      KZG.CHARMS.forEach(({id,name,secret},i)=>{
        const x=i%3*280,y=Math.floor(i/3)*306;
        KZCharms.render(tile,id,.43);
        const before=tile.toDataURL();
        KZCharms.render(tile,id,1.88);
        if(tile.toDataURL()===before&&secret)throw Error('Static secret');
        c.drawImage(tile,x+10,y+4,260,260);c.textAlign='center';c.font='700 20px Segoe UI';
        c.fillStyle=secret?'#ffdb8c':'#fff6d3';c.fillText(name,x+140,y+282);
      });
      return sheet.toDataURL().split(',')[1];
    });
    assert.deepEqual(errors,[]);
    if(process.env.KZ_SHOTS)require('node:fs').writeFileSync(require('node:path').join(process.env.KZ_SHOTS,'charms.png'),Buffer.from(result,'base64'));
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});