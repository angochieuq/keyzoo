// End-to-end settings check in an isolated browser profile (no Tauri writes).
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const pp=require('puppeteer-core');
(async()=>{
  const browser=await pp.launch({headless:true,executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader','--allow-file-access-from-files']});
  try{
    const p=await browser.newPage(),errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.evaluateOnNewDocument(()=>{
      const settings={animal:'vit',que_3d:true,role:'capy',gender:'',furs:{},name:'',pets:{},call:'bạn',
        selfcall:'',sound_kind:'off',remind:{text:'',work_end:'',more:[]},kb_layout:'65'};
      window.__TAURI__={app:{getVersion:async()=>'3.0.0'},core:{invoke:async key=>key==='get_settings'?settings:false},
        event:{listen:()=>{},emitTo:()=>{}}};
    });
    await p.setViewport({width:680,height:480});
    await p.goto(pathToFileURL('app/ui/settings.html').href);
    await p.waitForSelector('#pv canvas',{timeout:3500});
    const fs=require('node:fs'),path=require('node:path');
    await p.waitForFunction(()=>!!document.querySelector('#pv canvas')?.getContext('webgl2'));
    const shots=await p.evaluate(async()=>{
      const button=(key,v)=>document.querySelector('[data-'+key+'="'+v+'"]').click();
      const pause=ms=>new Promise(r=>setTimeout(r,ms));
      const player=KZG.fresh();player.buddy={pets:Object.fromEntries(ZooSpecies.ids.map(id=>[id,{keys:20000}]))};
      player.box.owned=KZG.CHARMS.map(a=>a.id);
      KZG.save(localStorage,player);window.dispatchEvent(new StorageEvent('storage',{key:KZG.KEY}));
      const sheet=(w,h)=>{
        const a=document.createElement('canvas');a.width=w;a.height=h;
        const c=a.getContext('2d');c.fillStyle='#f6f3ed';c.fillRect(0,0,w,h);
        c.font='600 14px Segoe UI';c.fillStyle='#284053';c.textAlign='center';return c;
      };
      // Verify both renderers carry every item through a real wardrobe change.
      let active;
      const wear=Wardrobe.wear;
      Wardrobe.wear=(model,worn)=>{wear(model,worn);active=model;};
      const tiles=sheet(6*204,Math.ceil(KZStyle.pieces.length/6)*126);
      button('panel','style');
      for(const [i,m] of ['2','3'].entries()){
        button('look',m);
        for(const slot of KZStyle.slots.filter(x=>x!=='prop')){
          button('slot',slot);
          for(const node of document.querySelectorAll('#pieces [data-piece]')){
            const j=KZStyle.pieces.findIndex(x=>x.id===node.dataset.piece);
            if(j<0)continue;
            const source=node.querySelector('canvas,img');
            if(source.decode)await source.decode();
            const x=j%6*204,y=Math.floor(j/6)*126;
            tiles.drawImage(source,x+5+96*i,y+3,96,96);
            if(!i)tiles.fillText(KZStyle.pieces[j].name,x+102,y+114);
            const data=tiles.getImageData(x+5+96*i,y+3,96,96).data;
            if(!data.some((v,k)=>k%4===0&&v<210))throw Error('Empty '+node.dataset.piece);
            node.click();
            const id=node.dataset.piece;
            if(KZStyle.read('vit')[slot]!==id)throw Error('Selection was lost '+id);
            for(let attempt=0;i&&active?.outfitSlots[slot]!==id&&attempt<15;attempt++)await pause(30);
            KZQue.frame(performance.now(),null,'idle',true);
            if(i&&active?.outfitSlots[slot]!==id)throw Error('Not equipped in 3D '+id);
            if(!i){
              const flat=source.getContext('2d').getImageData(0,0,144,144).data;
              for(let edge=0;edge<144;edge++){
                const border=[edge,143*144+edge,edge*144,edge*144+143];
                if(border.some(k=>flat[4*k+3]>160))throw Error('Clipped ink thumbnail '+id);
              }
            }
          }
        }
      }
      document.getElementById('resetStyle').click();
      const props=sheet(8*146,Math.ceil(Object.keys(KZStyle.props).length/8)*128);
      button('slot','prop');
      for(const [j,[id,name]] of Object.entries(KZStyle.props).entries()){
        const source=document.querySelector('#pieces [data-piece="'+id+'"] canvas');
        if(!source)throw Error('Missing prop '+id);
        const data=source.getContext('2d').getImageData(0,0,144,144).data;
        const pixels=data.filter((v,i)=>i%4===3&&v>120);
        if(pixels.length<160)throw Error('Empty prop '+id);
        const x=j%8*146,y=Math.floor(j/8)*128;
        props.drawImage(source,x+23,y+3,100,100);
        props.fillText(name,x+73,y+116);
      }
      const looks=[
        ['vit','thuyentruong','kinhtron','no','none','nightWhale'],
        ['gautrucdo','vuongmien','none','ngoctrai','aochoang'],
        ['panda','phuthuy','kinhtim','chuong','canhthien'],
        ['mao','caoboi','none','khanquang','balo'],
        ['tho','tainghe','kinhram','huychuong','none'],
        ['rua','cua','matna','none','binhoxy'],
        ['canhcut','cuopbien','bitmat','cavat','none'],
        ['cao','vonghoadau','none','vonghoa','canhthien']
      ];
      const poses=sheet(1040,Math.ceil(looks.length/2)*264);
      for(const [j,[id,head,face,neck,back,prop]] of looks.entries()){
        button('a',id);
        KZStyle.save(id,{head,face,neck,back,prop});
        window.dispatchEvent(new StorageEvent('storage',{key:KZStyle.key(id)}));
        for(const [i,m] of ['2','3'].entries()){
          button('look',m);await pause(160);
          if(i)KZQue.setAngle(-21);
          KZQue.frame(5742,null,'idle',true);
          const pic=document.querySelector('#pv canvas');
          const x=(j%2*2+i)*260,y=Math.floor(j/2)*264;
          const factor=Math.min(256/pic.width,240/pic.height);
          poses.drawImage(pic,x+130-pic.width*factor/2,y+120-pic.height*factor/2,pic.width*factor,pic.height*factor);
          poses.fillText(document.querySelector('#pvname').textContent+' · '+m+'D',x+130,y+249);
        }
      }
      return [poses,tiles,props].map(c=>c.canvas.toDataURL().split(',')[1]);
    });
    assert.deepEqual(errors,[]);
    if(process.env.KZ_SHOTS)for(const [i,name] of ['outfits','accessories','props'].entries())
      fs.writeFileSync(path.join(process.env.KZ_SHOTS,name+'.png'),Buffer.from(shots[i],'base64'));
    console.log('OK · equipped every accessory in both modes, checked thumbnails, props and eight outfits');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
