const test=require('node:test'),assert=require('node:assert/strict'),KZG=require('../app/ui/game/core.js');
test('existing profiles receive a starter box and only new typing counts toward more boxes',()=>{
  const old=KZG.fresh();delete old.box;
  old.keys=120550;old.fishingMode='companion';old.eggs=2;old.coins=58;old.seen=['koi'];
  const store={getItem:()=>JSON.stringify(old)},s=KZG.load(store);
  assert.deepEqual(s.box,{left:1,owned:[],streak:0,progress:0});
  assert.equal(KZG.addKeys(s,999).boxes,0);assert.equal(KZG.addKeys(s,2003).boxes,3);
  assert.equal(s.box.left,4);assert.equal(s.box.progress,2);
  assert.equal(s.eggs,8);assert.deepEqual(s.seen,['koi']);assert.equal(s.xp,0);
});
test('box cannot be redeemed twice, survives reload, only repeats after completing a tier',()=>{
  const s=KZG.fresh();
  const rng=()=>.5;
  assert.ok(!KZG.openBox(s,rng).duplicate);
  assert.equal(KZG.openBox(s,rng),null);
  const next=KZG.load({getItem:()=>JSON.stringify(s)});
  assert.equal(KZG.openBox(next,rng),null);
  next.box.left=9;
  for(let i=1;i<5;i++)assert.equal(KZG.openBox(next,rng).duplicate,false);
  assert.equal(next.box.owned.length,5);
  for(let i=5;i<9;i++)assert.equal(KZG.openBox(next,rng).duplicate,true);
  assert.equal(next.coins,4*KZG.BOX.duplicate);
  assert.equal(KZG.openBox(next,rng).prize.secret,true);
  assert.equal(next.box.owned.length,6);assert.equal(next.box.streak,0);assert.equal(next.box.left,0);
});
test('Secret chance boundary and streak reset',()=>{
  const s=KZG.fresh();s.box.left=3;
  assert.ok(!KZG.openBox(s,()=>.05).prize.secret);
  assert.equal(KZG.openBox(s,()=>.0499).prize.secret,true);assert.equal(s.box.streak,0);
  assert.ok(!KZG.openBox(s,()=>.6).prize.secret);assert.equal(s.box.streak,1);
});
