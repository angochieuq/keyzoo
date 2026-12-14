const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
global.KZG=require('../app/ui/game/core.js');
global.KZX=vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../app/ui/roles.js'),'utf8')+';KZX');
const style=require('../app/ui/que/style.js');
function storage(){
  const data=new Map();
  return {setItem:(k,v)=>data.set(k,v),getItem:k=>data.get(k)??null,removeItem:k=>data.delete(k)};
}
test('Each fishing accessory round-trips through its own slot only',()=>{
  const db=storage();
  assert.equal(KZG.ACCS.length,40);
  for(const {slot,id} of KZG.ACCS){
    const values=Object.fromEntries(style.slots.map(k=>[k,id]));
    assert.deepEqual(style.save('vit',values,db),{[slot]:id});
    const saved=style.read('vit',db);
    assert.deepEqual(style.resolve({},saved).wear,{[slot]:id});
  }
});
test('Overrides are per pet and reset without changing tackle or bonus-bearing items',()=>{
  const db=storage(),game=KZG.load(db);
  KZG.save(db,game);
  const before=db.getItem('kz.game');
  const outfit={head:'beret',face:'kinhtron',neck:'no',back:'canhthien',prop:'camera',mood:'heart'};
  style.save('vit',outfit,db);
  style.save('tho',{mood:'star'},db);
  assert.deepEqual(style.read('vit',db),outfit);
  assert.deepEqual(style.read('tho',db),{mood:'star'});
  style.save('vit',{},db);
  assert.equal(db.getItem(style.key('vit')),null);
  assert.deepEqual(style.read('tho',db),{mood:'star'});
  assert.equal(db.getItem('kz.game'),before);
});
test('Pet choice takes priority over gear. Clearing it restores gear without any costume.',()=>{
  const gear=Object.freeze({head:'capdo',neck:'chuong'});
  const look=style.resolve(gear,{head:'beret',neck:'none',mood:'wink',prop:'camera'});
  assert.deepEqual(look.wear,{head:'beret',neck:'none'});
  assert.equal(look.mood,'wink');assert.deepEqual(look.signs,['camera']);
  assert.deepEqual(style.resolve(gear,{prop:'none'}).signs,[]);
  const reset=style.resolve(gear,style.clean({head:'',prop:''}));
  assert.deepEqual(reset.wear,gear);assert.deepEqual(reset.signs,[]);
  assert.deepEqual(style.resolve().wear,{});
  for(const id of Object.keys(style.extras)){
    const {slot}=style.pieces.find(a=>a.id===id);
    assert.equal(style.resolve({},style.clean({[slot]:id})).wear[slot],id);
  }
});
test('Missing or corrupt cosmetics fall back safely',()=>{
  const db=storage();
  db.setItem(style.key('vit'),'{oops');
  assert.deepEqual(style.read('vit',db),{});
  for(const value of [null,42,{mood:['happy'],face:'__proto__',prop:'toString',head:'removed'}])
    assert.deepEqual(style.clean(value),{});
  for(const mood of Object.keys(style.moods))assert.ok(style.traits[mood]);
  assert.equal(Object.keys(style.props).length,50+KZG.CHARMS.length);
  for(const {id} of KZG.CHARMS)assert.deepEqual(style.clean({prop:id}),{prop:id});
});
