// node --test tools/zoo-assets.test.cjs
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const ui=path.resolve(__dirname,'../app/ui');
const KZG=require(path.join(ui,'game/core.js'));
global.KZG=KZG;
const KZStyle=require(path.join(ui,'que/style.js'));
const art=path.join(ui,'art/zoo');
const content=file=>fs.readFileSync(path.join(ui,file),'utf8');
const sorted=a=>Array.from(a).sort();
function check(folder,ids){
  const files=fs.readdirSync(path.join(art,folder)).filter(f=>f.endsWith('.webp'));
  assert.deepEqual(sorted(files),sorted(ids.map(id=>id+'.webp')),folder);
  for(const file of files){
    const bin=fs.readFileSync(path.join(art,folder,file));
    assert.equal(bin.toString('ascii',8,12),'WEBP',file);
    assert.ok(bin.length>128,file);
  }
}
test('Pet thumbnails, the native roster and both pickers agree',()=>{
  const rust=content('../src-tauri/src/main.rs').split('const ANIMALS:')[1].split('];')[0];
  const ids=Array.from(rust.matchAll(/\("([a-z0-9]+)",/g),m=>m[1]);
  assert.equal(ids.length,29);
  assert.ok(ids.includes('rua'));
  const picker=content('que/live.js').split('const names={')[1].split('};')[0];
  const models=content('que/species.js').split('const shapes={')[1].split('};')[0];
  assert.deepEqual(sorted(Array.from(picker.matchAll(/(\w+):'/g),m=>m[1])),sorted(ids));
  assert.deepEqual(sorted(['gautrucdo',...Array.from(models.matchAll(/(\w+):\s*\[/g),m=>m[1])]),sorted(ids));
  const zodiac=content('zodiac.js');
  for(const id of ids)assert.ok(zodiac.includes("id:'"+id+"'"),id);
  check('pets',ids);
  check('ink',ids);
});
test('Game records point at complete, local WebP sets',()=>{
  for(const [folder,rows] of Object.entries({maps:KZG.PONDS,inkMaps:KZG.PONDS,acc:KZStyle.pieces,bait:KZG.BAITS,gear:KZG.GEAR,catch:KZG.FISH,
    weather:KZG.SKY,prize:KZG.ITEMS,rods:KZG.ROD})){
    check(folder,rows.map(o=>o.id||path.parse(o.img).name));
    for(const o of rows)if(o.img)assert.ok(fs.existsSync(path.join(ui,o.img)),o.img);
  }
  for(const map of KZG.PONDS)assert.ok(KZG.FISH.some(f=>f.pond===map.id),map.id);
});
