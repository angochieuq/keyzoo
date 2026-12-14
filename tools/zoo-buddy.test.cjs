const test=require('node:test'),assert=require('node:assert/strict');
const game=require('../app/ui/game/core.js'),buddy=require('../app/ui/game/companion.js');
const start=new Date(2026,11,13,9).getTime(), day=86400000;
const saved=s=>game.load({getItem:()=>JSON.stringify(s)});

test('companion stops both clocks and never banks keyboard or offline catch credit',()=>{
  let s=game.fresh();
  Object.assign(s,{rod:3,bite:7,fishAt:start,fish:{ro:3},baits:{giun:8},bait:'giun',kb:16});
  const previous=game.progress(s);
  game.setMode(s,'companion',start+1000);
  assert.equal(game.manualStatus(s),'companion');
  assert.ok(!game.castLine(s,start+1020));
  game.addKeys(s,700);
  assert.equal(s.kb,0);
  s=saved(s);
  assert.equal(s.fishingMode,'companion');
  assert.deepEqual(game.fishTick(s,start+5*day),[]);
  assert.deepEqual(game.progress(s),previous);
  assert.deepEqual(s.fish,{ro:3});assert.equal(s.bite,7);assert.equal(s.baits.giun,8);assert.equal(s.away,null);
  game.setMode(s,'auto',start+7*day);
  assert.deepEqual(game.fishTick(s,start+7*day+100),[]);
  assert.equal(s.bite,7);
  assert.ok(game.fishTick(s,start+7*day+120000).length);
});

test('switching from a cast to companion cancels it with no cost',()=>{
  const s=game.fresh();
  game.setMode(s,'manual',start);game.castLine(s,start);
  const hook=s.cast.hook;
  game.setMode(s,'companion',hook);assert.equal(s.cast,null);
  assert.equal(game.reel(s,hook),null);assert.deepEqual(s.fish,{});
  assert.ok(!game.setMode(s,'bad',start));assert.equal(s.fishingMode,'companion');
});

test('missions pay once for the profile, cooldown and unlocks survive pet changes',()=>{
  let s=game.fresh();const now=start;
  for(let i=0;i<199;i++)assert.equal(buddy.record(s,'panda','keys',now),null);
  const both=buddy.record(s,'panda','keys',now);
  assert.equal(both.goal.coins,20);assert.equal(both.gift.mood,'sparkle');
  assert.equal(buddy.awarded(s,'vit').level,1);
  for(let i=0;i<210;i++)buddy.record(s,'vit','keys',now);
  assert.equal(s.coins,20);
  for(const t of [1000,2000,6000,11000,17000])buddy.record(s,'vit','pats',now+t);
  s=saved(s);
  assert.equal(buddy.info(s,'vit',now).today.pats,4);
  assert.equal(s.eggs,1);
  for(let i=0;i<1000;i++)buddy.record(s,'panda','seconds',now+1000*i);
  assert.equal(s.coins,70);
  assert.equal(buddy.info(s,'vit',now).seconds,1000);
  assert.equal(buddy.info(s,'panda',now).points,36);
  assert.equal(s.xp,0);assert.equal(s.level,1);
});

test('midnight renews goals, a missed day breaks the streak and going back never double-pays',()=>{
  const s=game.fresh(),wed=new Date(2026,11,16,23,59,57).getTime();
  const keys=(at)=>{for(let i=0;i<200;i++)buddy.record(s,'vit','keys',at);};
  keys(wed);
  assert.equal(buddy.info(s,'vit',wed+5000).today.keys,0);
  keys(wed+5000);assert.equal(s.coins,40);
  assert.equal(buddy.info(s,'vit',wed+5000).streak,2);
  keys(wed);assert.equal(s.coins,40);
  assert.equal(buddy.info(s,'vit',wed+3*day).streak,0);
  keys(wed+3*day);assert.equal(buddy.info(s,'vit',wed+3*day).streak,1);
  assert.equal(buddy.info(s,'vit',wed+3*day).pet.keys,800);
});

test('key, time and play stats are per pet. All six gifts have a working threshold.',()=>{
  const s=game.fresh();
  for(const [i,g] of buddy.gifts.entries()){
    if(!i)continue;
    s.buddy={pets:{aq:{keys:10*g.at-1}}};
    assert.equal(buddy.awarded(s,'aq').level,i);
    assert.equal(buddy.record(s,'aq','keys',start).gift.title,g.title);
    assert.equal(buddy.requirement(g.act||g.head||g.neck||g.mood),i+1);
    assert.equal(buddy.awarded(s,'panda').points,0);
  }
  assert.equal(buddy.requirement('blep'),0);
});