const test=require('node:test'),assert=require('node:assert/strict');
const g=require('../app/ui/game/core.js');
function catchOne(s,rng){
  const now=new Date(2027,0,4,9).getTime();
  if(g.held(s)===g.bagCap(s))g.sellAll(s,now);
  g.setMode(s,'manual',now);
  assert.ok(g.castLine(s,now,rng));
  return g.reel(s,s.cast.hook,rng);
}

test('old saves keep their species, equipment, spending balance and XP',()=>{
  const old={level:6,xp:12,rod:3,pond:'lotus',coins:4800,fish:{diec:7,tre:2},rec:{diec:1.25},seen:g.FISH.slice(0,19).map(f=>f.id),
    gear:['vot'],bait:'giun',baits:{giun:7},acc:['capdo'],wear:{head:'capdo'}};
  const s=g.load({getItem:()=>JSON.stringify(old)});
  for(const key of Object.keys(old))assert.deepEqual(s[key],old[key],key);
  assert.equal(g.journal(s,'rain').landings,0);
  assert.ok(g.pondGate(s,'lotus').open);
  assert.equal(g.milestone(g.progress(s),s),null);
});

test('unlock on level, last species or rod without paying a second reward',()=>{
  const s=g.fresh(),before=g.progress(s);
  g.addXp(s,g.need(1)+g.need(2));
  assert.deepEqual(g.milestone(before,s),{level:3,rod:0,opened:[],coins:50});
  assert.equal(s.coins,50);
  s.rod=2;s.seen=g.FISH.slice(0,5).map(f=>f.id);
  const last=g.progress(s);s.seen.push(g.FISH[5].id);
  assert.deepEqual(g.milestone(last,s).opened,['puddle']);
  s.level=6;s.seen=g.FISH.slice(0,16).map(f=>f.id);s.coins=4800;
  const upgrade=g.progress(s);assert.ok(g.upgradeRod(s));
  assert.deepEqual(g.milestone(upgrade,s),{rod:3,level:0,coins:0,opened:['lotus']});
  assert.equal(s.coins,0);
  assert.equal(s.pond,'rain');
});

test('the local signature fish is protected, then guaranteed within 56 more landings',()=>{
  for(const p of g.PONDS){
    const s=g.fresh();s.pond=p.id;s.rod=p.rod;
    const j=g.journal(s);assert.ok(j.threshold>=40);
    for(let i=0;i<j.threshold;i++)assert.ok(!catchOne(s,()=>0).signature);
    assert.equal(g.journal(s).landings,j.threshold);
    const copy=g.load({getItem:()=>JSON.stringify(s)});
    for(let i=0;i<56&&!g.journal(copy).found;i++)catchOne(copy,()=>.99999999);
    assert.ok(g.journal(copy).found,p.id);
    assert.equal(g.journal(s).found,false);
    const result=catchOne(s,()=>0);
    assert.equal(result.id,j.signature.id);
    assert.equal(result.isNew,true);
    assert.equal(catchOne(s,()=>0).isNew,false);
  }
});

test('auto, manual, double and missed catches count successful landings per pond only',()=>{
  const s=g.fresh();s.rod=8;s.level=8;s.seen=g.FISH.slice(0,10).map(f=>f.id);
  s.fishAt=1;s.bite=g.catchCost(s,1);
  assert.equal(g.fishTick(s,1,()=>0)[0].n,2);
  assert.equal(g.journal(s).landings,1);
  assert.ok(g.setPond(s,'puddle'));g.setMode(s,'manual',2);
  g.castLine(s,3);assert.equal(g.reel(s,4),null);assert.equal(g.journal(s).landings,0);
  catchOne(s,()=>.26);
  assert.equal(g.journal(s).landings,1);assert.equal(g.journal(s,'rain').landings,1);
  assert.equal(g.journal(s,'lotus').landings,0);
});