// run: node --test app/ui/game/core.test.js
const test = require('node:test'), assert = require('node:assert/strict'), KZG = require('./core.js');

// a sunny daytime slot: rule tests that count seconds and odds run without the weather's effect
const CALM = (() => { let t = new Date(2027, 0, 4, 9).getTime(); while (KZG.weather(t).id !== 'sun' || KZG.isNight(t)) t += 3 * 3600e3; return t; })();

test('load survives corrupt or missing state', () => {
  assert.deepEqual(KZG.load({getItem: () => '{oops'}), KZG.fresh());
  assert.deepEqual(KZG.load({getItem: () => null}), KZG.fresh());
  assert.deepEqual(KZG.load({getItem: () => '[1,2]'}), KZG.fresh());
});

test('save then load gives the same state', () => {
  const box = {}, st = {getItem: k => box[k] ?? null, setItem: (k, v) => { box[k] = v; }};
  const s = KZG.fresh(); s.coins = 7; s.items.push('cap'); KZG.save(st, s);
  assert.deepEqual(KZG.load(st), s);
});

test('work: no xp from keys, 1 coin per 50 keys, 1 egg per 500 keys', () => {
  let s = KZG.fresh(); KZG.addKeys(s, 2000);
  assert.deepEqual([s.coins, s.xp, s.level, s.keys], [40, 0, 1, 2000]);
  s = KZG.fresh(); assert.equal(KZG.addKeys(s, 500).eggs, 1); assert.equal(s.eggs, 1);
  s = KZG.fresh(); KZG.addKeys(s, 49); assert.equal(s.coins, 0); KZG.addKeys(s, 1); assert.equal(s.coins, 1);
});

test('level-up pays every level crossed, and each level costs more', () => {
  const s = KZG.fresh(); assert.equal(KZG.addXp(s, 350), 2);   // 35 for level 1, 300 for level 2, 15 left
  assert.deepEqual([s.level, s.xp, s.coins], [3, 15, 50]);     // bonuses 20 + 30
  for (let l = 1; l < 60; l++) assert.ok(KZG.need(l + 1) > KZG.need(l));
});

test('race score', () => {
  const a = KZG.raceScore('abc def', 'abc dxf', 30);
  assert.equal(a.acc, 86); assert.equal(a.wpm, 2.4);
  assert.deepEqual(KZG.raceScore('abc', '', 30), {wpm: 0, acc: 0, coins: 0});
  assert.equal(KZG.raceScore('abc', 'abcdef', 30).acc, 50);    // typing past the end counts as wrong
});

test('reward never goes negative and keeps the best score', () => {
  const s = KZG.fresh();
  assert.equal(KZG.reward(s, 'catch', -12), 0); assert.equal(s.coins, 0); assert.equal(s.best.catch, 0);
  assert.equal(KZG.reward(s, 'roach', 52), 10); assert.equal(s.best.roach, 52); assert.equal(s.coins, 10);
  KZG.reward(s, 'roach', 8); assert.equal(s.best.roach, 52);
});

test('hatch', () => {
  const s = KZG.fresh(); assert.equal(KZG.hatch(s), null);
  s.eggs = 1; const it = KZG.hatch(s, () => 0.99);
  assert.equal(it.rarity, 'epic'); assert.equal(s.eggs, 0); assert.deepEqual(s.items, [it.id]);
  s.eggs = 1; assert.equal(KZG.hatch(s, () => 0).rarity, 'common');
  assert.ok(KZG.ITEMS.length >= 12);
  for (const r of ['common', 'rare', 'epic']) assert.ok(KZG.ITEMS.some(i => i.rarity === r));
});

test('rock paper scissors', () => {
  assert.equal(KZG.rps('rock', 'scissors'), 1); assert.equal(KZG.rps('rock', 'paper'), -1); assert.equal(KZG.rps('rock', 'rock'), 0);
  assert.equal(KZG.rps('paper', 'rock'), 1); assert.equal(KZG.rps('scissors', 'paper'), 1);
});

test('sentences are plain ASCII, 40 to 90 characters', () => {
  assert.ok(KZG.SENTENCES.length >= 10);
  for (const s of KZG.SENTENCES) assert.ok(/^[\x20-\x7e]{40,90}$/.test(s), s);
});

test('fishing: cost, cap and catch', () => {
  const s = KZG.fresh(); assert.equal(KZG.catchCost(s, CALM), 60); assert.equal(KZG.bagCap(s), 40);
  s.rod = 5; assert.equal(KZG.catchCost(s, CALM), 45); assert.equal(KZG.bagCap(s), 80);
  s.gear = ['gio', 'phao']; assert.equal(KZG.bagCap(s), 105); assert.equal(KZG.catchCost(s, CALM), 41);
  const t = KZG.fresh(); t.fishAt = CALM;
  assert.deepEqual(KZG.fishTick(t, CALM + 59000, () => 0), []);            // 59 s: not yet
  const got = KZG.fishTick(t, CALM + 61000, () => 0);                      // 61 s in total: one fish
  assert.equal(got.length, 1); assert.equal(got[0].rarity, 'common'); assert.equal(got[0].pond, 'rain');
  assert.equal(KZG.held(t), 1); assert.deepEqual(t.seen, [got[0].id]); assert.equal(t.bite, 1);
});

test('fishing: keys speed it up by half at most, the first tick only starts the clock', () => {
  const s = KZG.fresh(); s.fishAt = CALM; assert.deepEqual(KZG.fishTick(s, CALM, () => 0), []);
  KZG.addKeys(s, 1000); assert.equal(s.kb, 60);                           // typing fills a small pool, it does not bank
  KZG.fishTick(s, CALM + 30e3, () => 0); assert.equal(s.bite, 30 + 15);     // 30 s of time plus at most half of that from typing
  assert.equal(KZG.fishTick(s, CALM + 41e3, () => 0).length, 1);           // 11 s more: 45 + 16.5 points, one fish
  const idle = KZG.fresh(); idle.fishAt = CALM; KZG.fishTick(idle, CALM + 30e3, () => 0); assert.equal(idle.bite, 30);
});

test('fishing: time away counts up to 8 hours and the bag has a limit', () => {
  const s = KZG.fresh(); s.fishAt = CALM;   // 0 means "never started"
  KZG.fishTick(s, CALM + 48 * 3600e3, () => 0.5);                          // two days away
  assert.equal(KZG.held(s), KZG.bagCap(s));                                // 8 h = 480 fish, bag holds 40
  assert.ok(s.bite <= KZG.catchCost(s, CALM + 48 * 3600e3));               // a full bag does not bank points
  assert.deepEqual(KZG.fishTick(s, CALM + 49 * 3600e3, () => 0.5), []);
});

test('fishing: a clock that went backwards does not break it', () => {
  const s = KZG.fresh(); s.fishAt = 9e9; assert.deepEqual(KZG.fishTick(s, 1e9, () => 0), []); assert.equal(s.fishAt, 1e9);
});

test('fish table: 140 species, nine ponds, pictures named by id', () => {
  assert.equal(KZG.FISH.length, 140); assert.equal(new Set(KZG.FISH.map(f => f.id)).size, 140);
  assert.equal(KZG.PONDS.length, 9); assert.equal(KZG.ROD.length, 10);
  for (const f of KZG.FISH) {
    assert.ok(KZG.PONDS.some(p => p.id === f.pond), f.id); assert.ok(KZG.RARITY.includes(f.rarity), f.id);
    assert.equal(f.img, `art/zoo/catch/${f.id}.webp`); assert.ok(f.kg[0] < f.kg[1], f.id);
  }
  for (const p of KZG.PONDS) assert.ok(KZG.FISH.some(f => f.pond === p.id && f.rarity === 'common'), p.id);
  for (const r of KZG.RARITY) assert.ok(KZG.FISH.some(f => f.rarity === r));
  KZG.PONDS.slice(1).forEach((p, i) => {                                   // each pond pays more than the one before
    const c = q => KZG.FISH.find(f => f.pond === q.id && f.rarity === 'common');
    assert.ok(c(p).price > c(KZG.PONDS[i]).price && c(p).exp >= c(KZG.PONDS[i]).exp, p.id);
    assert.ok(p.lv > KZG.PONDS[i].lv && p.dex > KZG.PONDS[i].dex, p.id);
  });
});

test('fishing: rarity follows the roll, a pond without that rarity gives the next one down', () => {
  let s = KZG.fresh(); s.bite = 60; s.fishAt = 1;
  assert.equal(KZG.fishTick(s, 1, () => 0.9999)[0].rarity, 'rare');         // the rain puddle has no epic or legend
  s = KZG.fresh(); s.rod = 10; s.pond = 'deep'; s.bite = 60; s.fishAt = 1;
  assert.equal(KZG.fishTick(s, 1, () => 0.9999)[0].rarity, 'legend');
  s = KZG.fresh(); s.rod = 10; s.pond = 'deep'; s.level = 99; s.coins = 1e9; s.gear = ['luoi', 'vot']; s.bite = 600; s.fishAt = 1;
  KZG.buyBait(s, 'vang');                                                  // every booster at once: a common fish stays possible
  assert.equal(KZG.fishTick(s, 1, () => 0.099)[0].rarity, 'common');
});

test('the fish book pays a bonus every 10 species', () => {
  const s = KZG.fresh(); s.fishAt = 1; s.seen = KZG.FISH.slice(0, 9).map(f => f.id).filter(id => id !== 'tep'); s.seen.push('x');
  s.bite = 60; const [f] = KZG.fishTick(s, 1, () => 0);                    // tep: the 10th species
  assert.equal(f.id, 'tep'); assert.equal(f.bonus, 25); assert.equal(s.coins, 25);
  s.bite = 60; assert.equal(KZG.fishTick(s, 1, () => 0)[0].bonus, 0);       // the same species again pays nothing
});

test('fish of the day: one species from the open ponds, the same all day, x3 when sold', () => {
  const s = KZG.fresh(), day = new Date(2027, 0, 4, 9).getTime(), f = KZG.dailyFish(s, day);
  assert.equal(f.pond, 'rain'); assert.notEqual(f.rarity, 'legend');
  assert.equal(KZG.dailyFish(s, day + 10 * 3600e3), f);                    // 19:00, same day
  const week = new Set([...Array(7)].map((_, i) => KZG.dailyFish(s, day + i * 864e5).id)); assert.ok(week.size > 1);
  const m = KZG.market(day);
  s.fish = {[f.id]: 2}; assert.equal(KZG.sellAll(s, day), 2 * Math.round(3 * f.price * m));
  s.gear = ['xo']; s.fish = {[f.id]: 1}; assert.equal(KZG.sellAll(s, day), Math.round(3 * f.price * 1.1 * m));
});

test('selling and the rod', () => {
  const now = new Date(2027, 0, 4, 9).getTime(), s = KZG.fresh(), d = KZG.dailyFish(s, now);
  const [a, b] = KZG.FISH.filter(f => f !== d); s.fish = {[a.id]: 2, [b.id]: 1, ghost: 3};
  const pa = Math.round(a.price * KZG.market(now)), pb = Math.round(b.price * KZG.market(now));
  assert.equal(KZG.sellAll(s, now), 2 * pa + pb); assert.equal(KZG.held(s), 0); assert.equal(s.coins, 2 * pa + pb);
  assert.equal(KZG.rodCost(1), 720); assert.equal(KZG.rodCost(10), Infinity);
  s.coins = 719; assert.equal(KZG.upgradeRod(s), false); assert.equal(s.rod, 1);
  s.coins = 730; assert.equal(KZG.upgradeRod(s), true); assert.deepEqual([s.rod, s.coins], [2, 10]);
  s.rod = 10; s.coins = 1e9; assert.equal(KZG.upgradeRod(s), false); assert.equal(s.rod, 10);   // ten tiers, no more
});

test('load repairs a save from the older rules', () => {
  const s = KZG.load({getItem: () => JSON.stringify({coins: 3, rod: 99, pond: 'moon', rec: [1], fish: {ro: 2}, gear: 'x'})});
  assert.deepEqual([s.coins, s.rod, s.pond, s.rec, s.baits, s.bait, s.fish, s.gear], [3, 10, 'rain', {}, {}, null, {ro: 2}, []]);
  const old = KZG.load({getItem: () => JSON.stringify({rod: 5, pond: 'onsen', bait: 'vang', baits: {vang: 4}})});   // a 5-tier-rod save keeps its place
  assert.deepEqual([old.rod, old.pond, KZG.activeBait(old).id], [5, 'onsen', 'vang']);
});

test('ponds: level, rod and fish book must all pass', () => {
  const s = KZG.fresh(); assert.equal(KZG.pondGate(s, 'rain').open, true); assert.equal(KZG.pondGate(s, 'nope'), null);
  s.level = 3; s.rod = 2; s.seen = ['ro', 'diec', 'tep', 'oc', 'lon'];
  assert.deepEqual((({okLv, okRod, okDex, open}) => [okLv, okRod, okDex, open])(KZG.pondGate(s, 'puddle')), [true, true, false, false]);
  assert.equal(KZG.setPond(s, 'puddle'), false); assert.equal(s.pond, 'rain');
  s.seen.push('giay'); assert.equal(KZG.setPond(s, 'puddle'), true); assert.equal(s.pond, 'puddle');
  s.level = 99; s.seen = KZG.FISH.map(f => f.id); assert.equal(KZG.pondGate(s, 'lotus').open, false);   // rod 2 is not enough
});

test('ponds: every book gate can be reached from the ponds before it', () => {
  KZG.PONDS.forEach((p, i) => {
    const before = KZG.PONDS.slice(0, i).map(q => q.id);
    const sure = KZG.FISH.filter(f => before.includes(f.pond) && ['common', 'rare'].includes(f.rarity));
    assert.ok(sure.length >= p.dex, p.id);                                 // without counting on an epic or legend
  });
});

test('fishing: the catch comes from the pond, with a weight and a record', () => {
  const s = KZG.fresh(); s.fishAt = 1; s.rod = 5; s.pond = 'croc'; s.bite = 90;
  const [a, b] = KZG.fishTick(s, 1, () => 0);
  const ty = KZG.FISH.find(f => f.id === 'tyba'), bigKg = +(ty.kg[0] + .8 * (ty.kg[1] - ty.kg[0])).toFixed(2);
  assert.equal(a.id, 'tyba'); assert.ok(a.big); assert.equal(a.kg, bigKg);   // the first common fish of that pond; rnd 0 makes it a big one
  assert.equal(a.record, true); assert.equal(b.record, false); assert.deepEqual(s.rec, {tyba: bigKg}); assert.deepEqual(s.big, {tyba: 2});
  assert.deepEqual([s.level, s.xp], [1, 2 * a.exp]);                       // a catch pays its xp
  const t = KZG.fresh(); t.fishAt = 1; t.bite = 60; const [c] = KZG.fishTick(t, 1, () => 0.5);
  assert.ok(c.kg > KZG.FISH.find(f => f.id === c.id).kg[0] && c.kg < KZG.FISH.find(f => f.id === c.id).kg[1], c.kg);
});

test('bait: level, buying, using up, speed and odds', () => {
  const s = KZG.fresh(); assert.equal(KZG.buyBait(s, 'giun'), false); assert.equal(KZG.buyBait(s, 'nope'), false);
  s.coins = 100; assert.equal(KZG.buyBait(s, 'tom'), false);               // tôm tươi opens at level 6
  assert.equal(KZG.buyBait(s, 'giun'), true); assert.deepEqual([s.coins, s.baits.giun, s.bait], [95, 10, 'giun']);
  s.level = 6; assert.equal(KZG.buyBait(s, 'tom'), true); assert.equal(s.bait, 'giun');   // the bait in use stays
  assert.equal(KZG.useBait(s, 'vang'), false); assert.equal(KZG.useBait(s, 'tom'), true); assert.equal(KZG.useBait(s, 'giun'), true);
  assert.equal(KZG.catchCost(s, CALM), 48);
  s.fishAt = CALM; s.bite = 48 * 10 + 60;
  assert.equal(KZG.fishTick(s, CALM, () => 0).length, 11);                     // ten at 48 with bait, then one at 60 without
  assert.deepEqual([s.baits.giun, s.bait, s.bite], [undefined, null, 0]);
  assert.equal(KZG.useBait(s, null), true);
  s.gear = ['hop']; s.coins = 5; KZG.buyBait(s, 'giun'); assert.equal(s.baits.giun, 15);   // the tackle box adds 5 uses
  for (const [a, b] of KZG.BAITS.slice(1).map((b, i) => [KZG.BAITS[i], b])) assert.ok(b.lv >= a.lv && b.price > a.price, b.id);
});

test('gear: bought once, needs the level and the coins', () => {
  const s = KZG.fresh(); s.coins = 1e6;
  assert.equal(KZG.buyGear(s, 'phao'), false);                             // level 3
  s.level = 3; assert.equal(KZG.buyGear(s, 'phao'), true); assert.equal(s.coins, 1e6 - 40);
  assert.equal(KZG.buyGear(s, 'phao'), false); assert.deepEqual(s.gear, ['phao']); assert.equal(KZG.buyGear(s, 'nope'), false);
  s.coins = 0; s.level = 99; assert.equal(KZG.buyGear(s, 'luoi'), false);
  for (const g of KZG.GEAR) assert.ok(g.say && g.img === `art/zoo/gear/${g.id}.webp`, g.id);
});

test('fish market: same for everyone, moves every hour, averages about x1, forecast blurs with distance', () => {
  const t0 = new Date(2027, 0, 4, 9).getTime(), H = 3600e3, all = [...Array(24 * 90)].map((_, i) => KZG.market(t0 + i * H));
  assert.equal(KZG.market(t0), KZG.market(t0 + 59 * 60e3));                // one price per hour
  assert.ok(new Set(all.slice(0, 24)).size > 5, 'moves within a day');
  assert.ok(Math.min(...all) >= .6 && Math.max(...all) <= 1.6, Math.min(...all) + '..' + Math.max(...all));
  const avg = all.reduce((a, b) => a + b) / all.length; assert.ok(avg > .95 && avg < 1.08, 'average ' + avg);
  assert.ok(Math.max(...all) - Math.min(...all) > .5, 'worth waiting for');
  const now = KZG.forecast(t0, t0); assert.deepEqual([now.mid, now.lo, now.hi], [KZG.market(t0), KZG.market(t0), KZG.market(t0)]);
  const d1 = KZG.forecast(t0 + 24 * H, t0), d3 = KZG.forecast(t0 + 72 * H, t0);
  assert.ok(d3.hi - d3.lo > d1.hi - d1.lo && d1.lo <= d1.mid && d1.mid <= d1.hi);
  assert.deepEqual(KZG.forecast(t0 + 72 * H, t0), KZG.forecast(t0 + 72 * H, t0 + 30 * 60e3));   // steady within the hour
});

test('rod perks: each tier is better at everything, idle perks open on the way', () => {
  for (let i = 1; i < KZG.ROD.length; i++) { const a = KZG.ROD[i - 1], b = KZG.ROD[i];
    for (const k of ['cap', 'speed', 'rare', 'epic', 'big', 'away']) assert.ok(b[k] > a[k], k + ' at tier ' + (i + 1)); }
  assert.deepEqual(KZG.ROD.map(r => r.sellFee !== null), [0, 0, 0, 1, 1, 1, 1, 1, 1, 1].map(Boolean));
  assert.deepEqual(KZG.ROD.map(r => r.rebuy), [0, 0, 0, 0, 0, 1, 1, 1, 1, 1].map(Boolean));
  assert.deepEqual(KZG.ROD.map(r => r.dbl > 0), [0, 0, 0, 0, 0, 0, 1, 1, 1, 1].map(Boolean));
  const s = KZG.fresh(); assert.equal(KZG.awayHours(s), 8); s.rod = 4; s.gear = ['ghenhua']; assert.equal(KZG.awayHours(s), 15);
});

test('a big fish sells twice; a full bag auto-sells from rod 4, minus the fee', () => {
  const now = new Date(2027, 0, 4, 9).getTime(), s = KZG.fresh(), d = KZG.dailyFish(s, now), f = KZG.FISH.find(x => x.pond === 'rain' && x !== d);
  s.fish = {[f.id]: 3}; s.big = {[f.id]: 1}; assert.equal(KZG.bagWorth(s, now), 4 * KZG.priceOf(s, f, now));
  const t = KZG.fresh(); t.fishAt = 1; t.bite = 10 * 3600; t.fish = {[f.id]: KZG.bagCap(t)};
  assert.deepEqual(KZG.fishTick(t, 1, () => .5), []); assert.equal(t.coins, 0);   // rod 1: a full bag just stops
  t.rod = 4; t.bite = 60; t.fish = {[f.id]: KZG.bagCap(t)}; const worth = KZG.bagWorth(t, 1);
  assert.equal(KZG.fishTick(t, 1, () => .5).length, 1); assert.equal(t.coins, Math.round(worth * .8)); assert.equal(KZG.held(t), 1);
});

test('rod 6 rebuys the bait in use, rod 7 sometimes catches two', () => {
  const s = KZG.fresh(); s.fishAt = 1; s.rod = 6; s.level = 9; s.coins = 100; KZG.buyBait(s, 'giun'); s.baits.giun = 1; s.bite = 60;
  KZG.fishTick(s, 1, () => .5); assert.equal(s.bait, 'giun'); assert.equal(s.baits.giun, 10); assert.equal(s.coins, 95 - 5);
  const t = KZG.fresh(); t.fishAt = 1; t.rod = 7; t.bite = 60; const [c] = KZG.fishTick(t, 1, () => .05);
  assert.equal(c.n, 2); assert.equal(KZG.held(t), 2); assert.equal(t.xp, 2 * c.exp);
});

test('after 10 minutes away the catch is summed up in a report', () => {
  const s = KZG.fresh(); KZG.fishTick(s, 1e9, () => .5); assert.equal(s.away, null);
  KZG.fishTick(s, 1e9 + 5 * 60e3, () => .5); assert.equal(s.away, null);   // five minutes: not "away"
  const got = KZG.fishTick(s, 1e9 + 5 * 60e3 + 3 * 3600e3, () => .5);
  assert.equal(s.away.ms, 3 * 3600e3); assert.equal(s.away.n, got.reduce((a, f) => a + f.n, 0)); assert.ok(s.away.n > 10 && s.away.best);
});

test('weather: the same for everyone, every 3 hours, a mix of all kinds, night helps legends', () => {
  const t0 = new Date(2027, 0, 4, 9).getTime(), H = 3600e3, seen = {};
  assert.equal(KZG.weather(t0).id, KZG.weather(t0 + 2 * H + 59 * 60e3 - (t0 % (3 * H))).id);   // one weather per 3-hour slot
  for (let i = 0; i < 8 * 365; i++) { const w = KZG.weather(t0 + i * 3 * H).id; seen[w] = (seen[w] || 0) + 1; }
  for (const w of KZG.SKY) assert.ok(seen[w.id] / (8 * 365) > w.w / 100 * .7 && seen[w.id] / (8 * 365) < w.w / 100 * 1.3, w.id + ' ' + seen[w.id]);
  let rain = t0; while (KZG.weather(rain).id !== 'rain') rain += 3 * H;
  const s = KZG.fresh(); assert.ok(KZG.catchCost(s, rain) < KZG.catchCost(s, CALM));
  const night = new Date(2027, 0, 4, 22).getTime(); assert.ok(KZG.isNight(night) && !KZG.isNight(CALM));
  assert.ok((KZG.skyFx(night).legend || 1) >= 1.3);
});

test('accessories: level and coins to buy, one per slot, effects only in their weather or pond', () => {
  const s = KZG.fresh(); s.coins = 1e6;
  assert.equal(KZG.buyAcc(s, 'aomua'), false);                              // level 10 needed
  s.level = 50; assert.equal(KZG.buyAcc(s, 'capdo'), true); assert.equal(s.wear.head, 'capdo'); assert.equal(s.coins, 1e6 - 150);
  assert.equal(KZG.buyAcc(s, 'capdo'), false);                              // owned already
  KZG.buyAcc(s, 'len'); assert.equal(s.wear.head, 'capdo');                 // the slot was taken: bought, not worn
  KZG.wearAcc(s, 'len'); assert.equal(s.wear.head, 'len'); KZG.wearAcc(s, 'len'); assert.equal(s.wear.head, undefined);
  assert.equal(KZG.wearAcc(s, 'cua'), false);                               // not owned
  const cap = KZG.bagCap(s); KZG.buyAcc(s, 'balo'); assert.equal(KZG.bagCap(s), cap + 10);
  let rain = CALM; while (KZG.weather(rain).id !== 'rain') rain += 3 * 3600e3;
  KZG.buyAcc(s, 'aomua'); assert.equal(s.wear.back, 'balo'); KZG.wearAcc(s, 'aomua');
  assert.equal(KZG.accMul(s, 'speed', rain), 1.15); assert.equal(KZG.accMul(s, 'speed', CALM), 1);
  KZG.buyAcc(s, 'thuyentruong'); assert.equal(s.wear.head, 'thuyentruong'); s.pond = 'sea';   // the head was free: on at once
  assert.ok(Math.abs(KZG.accMul(s, 'speed', rain) - 1.15 * 1.15) < 1e-9); s.pond = 'rain'; assert.equal(KZG.accMul(s, 'speed', CALM), 1);
  for (const a of KZG.ACCS) assert.ok(a.slot in KZG.SLOTS && a.img === `art/zoo/acc/${a.id}.webp`, a.id);
  assert.equal(new Set(KZG.ACCS.map(a => a.id)).size, KZG.ACCS.length); assert.ok(KZG.ACCS.length >= 40);
  const w = KZG.fresh(); w.level = 99; w.coins = 1e9; KZG.buyAcc(w, 'phuthuy');                 // night-only pieces
  const night = new Date(2027, 0, 4, 22).getTime(); assert.equal(KZG.accMul(w, 'legend', night), 1.2); assert.equal(KZG.accMul(w, 'legend', CALM), 1);
});

/* an office worker: 8 hours a day, ~10 000 keys, opens the game every 2 hours to sell and shop */
function officeDays(days, seed) {
  let x = seed; const rnd = () => ((x = Math.imul(x, 1664525) + 1013904223 >>> 0) / 4294967296);
  const s = KZG.fresh(), at = {}; let t = new Date(2027, 0, 4, 9).getTime();
  const mark = (k, d) => { if (!(k in at)) at[k] = d; };
  const shop = d => {
    KZG.sellAll(s, t);
    for (;;) {
      const g = KZG.GEAR.find(g => !KZG.hasGear(s, g.id) && s.level >= g.lv && g.price <= s.coins * .5);
      if (g) { KZG.buyGear(s, g.id); continue; }
      if (!KZG.upgradeRod(s)) break;
    }
    const b = [...KZG.BAITS].reverse().find(b => s.level >= b.lv && b.price * 6 <= s.coins);
    if (b && !KZG.activeBait(s)) KZG.buyBait(s, b.id);
    const open = [...KZG.PONDS].reverse().filter(p => KZG.pondGate(s, p.id).open);
    const missing = p => KZG.FISH.some(f => f.pond === p.id && !s.seen.includes(f.id));
    KZG.setPond(s, (missing(open[0]) ? open[0] : open.find(missing) || open[0]).id);
    for (const p of open) mark(p.id, d); mark('rod' + s.rod, d); if (s.seen.length === KZG.FISH.length) mark('book', d);
  };
  KZG.fishTick(s, t, rnd);
  for (let d = 1; d <= days; d++) {
    for (let h = 1; h <= 8; h++) {
      for (let m = 0; m < 60; m++) { t += 60e3; KZG.addKeys(s, 20); KZG.fishTick(s, t, rnd); }   // ~10 000 keys a day
      if (h % 2 === 0) shop(d);
    }
    t += 16 * 3600e3; KZG.fishTick(s, t, rnd); shop(d);
  }
  return at;
}

test('pacing: new ponds on the first days, the last ones take weeks', () => {
  const at = officeDays(120, 7);   // about three months of office days to the bottom of the abyss
  assert.ok(at.lotus <= 5, 'three ponds in the first week');
  assert.ok(at.river <= 10 && at.croc <= 16, JSON.stringify(at));
  assert.ok(at.sea >= 25 && at.sea <= 40, 'sea ' + at.sea);
  assert.ok(at.deep >= 75 && at.deep <= 110, 'deep ' + at.deep);
  assert.ok(!(at.rod10 < 80), 'the last rod is a long goal: ' + at.rod10);
});
test('manual fishing respects timing, water, bait and a single landing per cast', () => {
  const s=KZG.fresh(),clock=CALM;
  assert.equal(KZG.castLine(s,clock),false);
  assert.equal(KZG.setMode(s,'manual',clock),true);
  s.baits.giun=3;KZG.useBait(s,'giun');
  assert.ok(KZG.castLine(s,clock));
  assert.equal(KZG.castLine(s,clock),false);
  assert.equal(KZG.reel(s,s.cast.hook-1),null);
  KZG.castLine(s,clock);
  assert.equal(KZG.manualStatus(s,s.cast.end),'miss');
  assert.equal(KZG.reel(s,s.cast.end),null);
  assert.equal(s.baits.giun,3);
  KZG.castLine(s,clock);
  const hook=s.cast.hook;
  assert.equal(KZG.manualStatus(s,hook),'hook');
  const reward=KZG.reel(s,hook,()=>.5);
  assert.equal(reward.pond,s.pond);
  assert.equal(KZG.reel(s,hook),null);
  assert.equal(KZG.held(s),1);
  assert.equal(s.baits.giun,2);
  assert.equal(s.xp,reward.exp);
  assert.ok(s.seen.includes(reward.id));
  assert.equal(s.rec[reward.id],reward.kg);
  KZG.castLine(s,clock);
  s.pond='puddle';
  assert.equal(KZG.reel(s,s.cast.hook),null);
  s.fish[reward.id]=KZG.bagCap(s);
  assert.equal(KZG.manualStatus(s,hook),'full');
  assert.equal(KZG.castLine(s,hook),false);
  assert.equal(s.baits.giun,2);
});

test('a manual session never pays idle or offline earnings on return to Auto', () => {
  const s=KZG.load({getItem:()=>'{"fishAt":1000,"bite":8}'});
  assert.equal(s.fishingMode,'auto');
  KZG.setMode(s,'manual',CALM);
  assert.deepEqual(KZG.fishTick(s,CALM+86400000),[]);
  assert.equal(s.bite,8);
  assert.equal(s.away,null);
  KZG.castLine(s,CALM+86400001);
  KZG.setMode(s,'auto',CALM+86400010);
  assert.equal(s.cast,null);
  assert.deepEqual(KZG.fishTick(s,CALM+86400011),[]);
  assert.equal(s.bite,8);
  assert.ok(KZG.fishTick(s,CALM+86520000).length>0);
});

test('game rewards supply usable bait, respect unlocks and never replace existing tackle', () => {
  const s=KZG.fresh();
  assert.equal(KZG.gameBait(s,0),null);
  assert.equal(KZG.gameBait(s,-1),null);
  const result=KZG.gameBait(s,12345);
  assert.equal(result.uses,5);
  assert.equal(s.baits.giun,5);
  assert.ok(KZG.useBait(s,result.bait.id));
  s.level=6;
  assert.equal(KZG.gameBait(s,32).bait.id,'tom');
  assert.equal(s.bait,'giun');
  assert.ok(KZG.useBait(s,'tom'));
  assert.equal(KZG.activeBait(s).id,'tom');
});

test('Selling egg duplicates keeps a complete collection, including older saves',()=>{
  const s=KZG.fresh();
  s.coins=18;
  s.items=['bow','unknown','bow','headset','crown','headset','crown','crown','unknown'];
  s.box.owned=['nightWhale'];s.acc=['vuongmien'];s.wear={head:'vuongmien'};
  const before=structuredClone(s);
  const inventory=KZG.collection(s);
  assert.equal(inventory.owned.length,3);
  assert.equal(inventory.duplicates,4);
  assert.equal(inventory.proceeds,120);
  assert.deepEqual(KZG.sellItems(s,'duplicates'),{coins:120,count:4});
  assert.equal(KZG.sellItems(s,'duplicates'),null);
  assert.deepEqual(s,{...before,coins:138,items:['bow','unknown','headset','crown','unknown']});
});
test('Sale of one egg reward requires confirmation before taking the last copy',()=>{
  const s=KZG.fresh();
  for(const item of KZG.ITEMS){
    s.items.push(item.id,item.id);
    const price={common:5,rare:15,epic:50}[item.rarity],before=s.coins;
    assert.deepEqual(KZG.sellItems(s,item.id),{coins:price,count:1});
    assert.equal(KZG.sellItems(s,item.id),null);
    assert.deepEqual(s.items,[item.id]);
    assert.deepEqual(KZG.sellItems(s,item.id,true),{coins:price,count:1});
    assert.equal(KZG.sellItems(s,item.id,true),null);
    assert.equal(s.coins,before+2*price);
    assert.deepEqual(s.items,[]);
  }
});
test('Blind Box, shop inventory and unknown item IDs cannot be cashed out as egg prizes',()=>{
  const s=KZG.fresh();s.box.owned=['nightWhale'];s.acc=['kinhtron'];
  s.items=['unknown','unknown','constructor','__proto__'];
  const before=structuredClone(s);
  for(const id of ['nightWhale','kinhtron','unknown','constructor','__proto__','duplicates'])assert.equal(KZG.sellItems(s,id,true),null);
  assert.deepEqual(s,before);
});