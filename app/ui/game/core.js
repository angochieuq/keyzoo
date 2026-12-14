/* KeyZoo game rules: coins, levels, mini-game scoring. No DOM here; pages load it as a plain script (global KZG),
   tests require() it. State holds counts and scores only, never what was typed. */
const KZG = (() => {
  const KEY = 'kz.game';
  const CHARMS = [
    {id:'peachCrab',name:'Cua Đào'}, {id:'mintTurtle',name:'Rùa Bạc Hà'},
    {id:'honeyStar',name:'Sao Mật Ong'}, {id:'jellyPop',name:'Sứa Nho'},
    {id:'puffBall',name:'Cá Nóc Bông'}, {id:'nightWhale',name:'Kình Ngư Sao Băng',secret:true}
  ];
  const BOX={keys:1000,chance:.05,limit:10,duplicate:15};
  const boxState = () => ({left:1,progress:0,streak:0,owned:[]});
  const fresh = () => ({box:boxState(),xp: 0, level: 1, coins: 0, keys: 0, eggs: 0, best: {race: 0, roach: 0, catch: 0}, items: [],
    rod: 1, bite: 0, kb: 0, fishAt: 0, fishingMode: 'auto', cast: null, waters: {}, fish: {}, big: {}, seen: [], pond: 'rain', rec: {}, baits: {}, bait: null, gear: [], acc: [], wear: {}, away: null});
  const plain = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  function load(storage) {
    try {
      const o = JSON.parse(storage.getItem(KEY));
      if (!o || typeof o !== 'object' || Array.isArray(o)) return fresh();
      const f = fresh();
      const s = {...f, ...o, best: {...f.best, ...(o.best || {})}, items: Array.isArray(o.items) ? o.items : [],
        waters: plain(o.waters), fish: plain(o.fish), big: plain(o.big), seen: Array.isArray(o.seen) ? o.seen : [], rec: plain(o.rec), baits: plain(o.baits),
        gear: Array.isArray(o.gear) ? o.gear : [], acc: Array.isArray(o.acc) ? o.acc : [], wear: plain(o.wear)};
      const box=plain(o.box);
      s.box={
        left:Number.isSafeInteger(box.left)&&box.left>=0?box.left:1,
        progress:Math.max(0,(box.progress|0)%BOX.keys),
        streak:Math.min(BOX.limit-1,Math.max(0,box.streak|0)),
        owned:CHARMS.filter(a=>Array.isArray(box.owned)&&box.owned.includes(a.id)).map(a=>a.id)
      };
      s.rod = Math.min(ROD.length, Math.max(1, s.rod | 0));   // saves from before the 5-tier rod table could go higher
      if(!['companion','manual','auto'].includes(s.fishingMode))s.fishingMode='auto';
      if (!PONDS.some(p => p.id === s.pond)) s.pond = 'rain';
      return s;
    } catch { return fresh(); }
  }
  const save = (storage, s) => storage.setItem(KEY, JSON.stringify(s));
  /* xp from one level to the next grows with the level, so ponds and rods spread over months of office days
     (the simulated player in core.test.js checks the pacing) */
  const need = level => Math.round(LV_A * level ** LV_B);
  const levelCoins = level => 10 * level;
  function addXp(s, n) {
    let up = 0; s.xp += n;
    while (s.xp >= need(s.level)) { s.xp -= need(s.level); s.level++; s.coins += levelCoins(s.level); up++; }
    return up;
  }
  function addKeys(s, n) {
    const before = s.keys; s.keys += n;
    const crossed = d => Math.floor(s.keys / d) - Math.floor(before / d);
    s.coins += crossed(50); const eggs = crossed(500); s.eggs += eggs;
    if(s.fishingMode==='auto')s.kb = Math.min(60, (s.kb || 0) + 2 * n);   // typing makes the pet fish faster: a small pool fishTick spends at most +50%
    const boxes=Math.floor((s.box.progress+n)/BOX.keys);
    s.box.progress=(s.box.progress+n)%BOX.keys;
    s.box.left+=boxes;
    return {eggs,boxes};
  }
  function openBox(s,rnd=Math.random){
    const box=s.box;
    if(!box.left)return null;
    const secret=box.streak+1>=BOX.limit||rnd()<BOX.chance;
    const pool=CHARMS.filter(c=>!!c.secret===secret);
    const missing=pool.filter(c=>!box.owned.includes(c.id));
    const choices=missing.length?missing:pool;
    const prize=choices[Math.floor(rnd()*choices.length)];
    const duplicate=!missing.length;
    box.left--;
    box.streak=secret?0:box.streak+1;
    if(duplicate)s.coins+=BOX.duplicate;
    else box.owned.push(prize.id);
    return {prize,duplicate};
  }
  function raceScore(target, typed, seconds) {
    let ok = 0; for (let i = 0; i < typed.length; i++) if (typed[i] === target[i]) ok++;
    const acc = typed.length ? Math.round(ok / typed.length * 100) : 0;
    const wpm = Math.round(ok / 5 / (seconds / 60) * 10) / 10;
    return {wpm, acc, coins: Math.round(wpm * acc / 100 / 2)};
  }
  function reward(s, game, score) {
    const coins = Math.max(0, Math.floor(score / 5));
    s.best[game] = Math.max(s.best[game] || 0, score); s.coins += coins;
    return coins;
  }
  const ITEMS = [
    {id: 'cap', name: 'Mũ lưỡi trai', icon: '🧢', rarity: 'common'}, {id: 'bow', name: 'Nơ đỏ', icon: '🎀', rarity: 'common'},
    {id: 'scarf', name: 'Khăn len', icon: '🧣', rarity: 'common'}, {id: 'glasses', name: 'Kính cận', icon: '👓', rarity: 'common'},
    {id: 'flower', name: 'Hoa cài đầu', icon: '🌼', rarity: 'common'}, {id: 'tie', name: 'Cà vạt công sở', icon: '👔', rarity: 'common'},
    {id: 'shades', name: 'Kính râm', icon: '🕶️', rarity: 'rare'}, {id: 'tophat', name: 'Mũ chóp cao', icon: '🎩', rarity: 'rare'},
    {id: 'headset', name: 'Tai nghe', icon: '🎧', rarity: 'rare'}, {id: 'plant', name: 'Chậu cây để bàn', icon: '🪴', rarity: 'rare'},
    {id: 'crown', name: 'Vương miện', icon: '👑', rarity: 'epic'}, {id: 'trophy', name: 'Cúp nhân viên của năm', icon: '🏆', rarity: 'epic'},
    {id: 'gem', name: 'Vòng cổ kim cương', icon: '💎', rarity: 'epic'},
  ];
  function hatch(s, rnd = Math.random) {
    if (s.eggs < 1) return null;
    const r = rnd(), rarity = r < .70 ? 'common' : r < .95 ? 'rare' : 'epic', pool = ITEMS.filter(i => i.rarity === rarity);
    const item = pool[Math.min(pool.length - 1, Math.floor(rnd() * pool.length))];
    s.eggs--; s.items.push(item.id);
    return item;
  }
  // Only eggs feed this collection. A prize and a wearable may look alike,
  // but the shop, pet wardrobe and Blind Box have separate ownership.
  const prizePrices={common:5,rare:15,epic:50};
  function collection(s){
    const counts=new Map();
    for(const id of s.items)counts.set(id,(counts.get(id)||0)+1);
    const owned=ITEMS.filter(i=>counts.has(i.id)).map(item=>({
      ...item,count:counts.get(item.id),price:prizePrices[item.rarity]
    }));
    const duplicates=owned.reduce((n,i)=>n+i.count-1,0);
    const proceeds=owned.reduce((n,i)=>n+(i.count-1)*i.price,0);
    return {owned,duplicates,proceeds};
  }
  function sellItems(s,id,allowLast=false){
    const {owned,duplicates,proceeds}=collection(s);
    if(id==='duplicates'){
      if(!duplicates)return null;
      const keep=new Set(owned.map(item=>item.id));
      const known=new Set(keep);
      s.items=s.items.filter(item=>!known.has(item)||keep.delete(item));
      s.coins+=proceeds;
      return {count:duplicates,coins:proceeds};
    }
    const item=owned.find(i=>i.id===id);
    if(!item||(item.count===1&&!allowLast))return null;
    s.items.splice(s.items.indexOf(id),1);
    s.coins+=item.price;
    return {count:1,coins:item.price};
  }
  const BEATS = {rock: 'scissors', paper: 'rock', scissors: 'paper'};
  const rps = (me, pet) => me === pet ? 0 : BEATS[me] === pet ? 1 : -1;
  const SENTENCES = [
    'hom nay troi dep qua nen minh quyet dinh go phim that nhanh',
    'sep vua di ngang qua ban lam viec va toi gia vo dang ban',
    'uong nuoc di ban oi ngoi lau qua la dau lung day nhe',
    'con meo nay go phim con nhanh hon ca nhan vien moi',
    'chi con nam phut nua la toi gio tan lam roi moi nguoi oi',
    'bao cao thang nay phai nop truoc thu sau khong duoc tre',
    'ca phe sua da la nguon song cua dan van phong chung ta',
    'hop xong roi ma van chua biet minh phai lam gi tiep theo',
    'luong ve la vui nhat con deadline ve thi buon nhat',
    'go sai mot chu thoi la con thu cung khoc cho ban coi',
    'thu hai la ngay dai nhat trong tuan cua moi nhan vien',
    'an trua xong buon ngu qua nhung van phai mo mat lam viec',
  ];
  /* ---- idle fishing: the pet banks "bite" points (1 per second, 2 per key) and turns them into fish of the pond it sits at ----
     Nine ponds open one after another (level, rod and fish book together), each a step up in price and xp.
     Pictures live in art/zoo/<kind>/<id>.webp, rendered by tools/zoo-assets.cjs. */
  const LV_A = 35, LV_B = 3.1;   // need(level) = LV_A * level^LV_B
  const RARITY = ['common', 'rare', 'epic', 'legend'];
  const PRICE = {common: 2, rare: 8, epic: 40, legend: 220}, EXP = {common: 6, rare: 14, epic: 36, legend: 90};
  const P = (id, name, icon, lv, dex) => ({id, name, icon, lv, dex});
  const PONDS = [P('rain', 'Vũng nước mưa', '🌧️', 1, 0), P('puddle', 'Bến gỗ quê', '🏞️', 3, 6), P('lotus', 'Ao sen thuyền thúng', '🌸', 6, 16),
    P('river', 'Sông Mê Kông', '🛶', 10, 24), P('croc', 'Đầm cá sấu', '🐊', 14, 32), P('onsen', 'Vịnh san hô', '🏝️', 18, 40),
    P('sea', 'Biển khơi', '⛵', 23, 50), P('cold', 'Biển băng', '🧊', 29, 60), P('deep', 'Vực thẳm', '🌑', 36, 68)]
    .map((p, i) => ({...p, rod: i + 1, tier: i}));   // pond n needs rod n
  /* one home pond per species; price and xp grow with the pond: x1.4 and x1.12 per step */
  const FISH = [];
  const F = (pond, rarity, list) => list.split(';').forEach(e => {
    const [id, name, kg] = e.split('|').map(x => x.trim()), [lo, hi] = kg.split('-').map(Number), t = PONDS.find(p => p.id === pond).tier;
    FISH.push({id, name, rarity, pond, img: `art/zoo/catch/${id}.webp`, kg: [lo, hi],
      price: Math.round(PRICE[rarity] * 1.4 ** t), exp: Math.round(EXP[rarity] * 1.12 ** t)});
  });
  F('rain', 'common', 'tep|Tép riu|.05-.2; oc|Ốc bươu|.1-.4; lon|Vỏ lon|.1-.3; giay|Chiếc giày cũ|.4-1.1; ro|Cá rô đồng|.2-.8; diec|Cá diếc|.15-.7; longtong|Cá lòng tong|.02-.08; ech|Ếch xanh|.25-.9');
  F('rain', 'rare', 'vit|Vịt lạc đàn|1.1-2.4; chai|Lá thư trong chai|.5-1.2');
  F('puddle', 'common', 'chep|Cá chép|.8-3.2; tre|Cá trê|.7-2.8; cua|Cua đồng|.2-.6; rophi|Cá rô phi|.3-1.5; me|Cá mè|1-6; sac|Cá sặc|.1-.4; linh|Cá linh|.03-.12; keo|Cá kèo|.05-.15; bong|Cá bống|.05-.3');
  F('puddle', 'rare', 'rua|Rùa con|.9-2.6; luon|Lươn|.2-1.2; chach|Cá chạch|.1-.5');
  F('puddle', 'epic', 'ruong|Rương kho báu|5-14');
  F('lotus', 'common', 'tram|Cá trắm|2-12; dieuhong|Cá diêu hồng|.4-1.5; muong|Cá mương|.05-.2; chay|Cá chày|.2-1');
  F('lotus', 'rare', 'loc|Cá lóc|.5-3; taituong|Cá tai tượng|1-5; cavang|Cá vàng|.1-.4; koi|Cá koi|1-8');
  F('lotus', 'epic', 'ngan|Cá ngân long|1-4.5');
  F('lotus', 'legend', 'hoarong|Cá chép hóa rồng|8-25; kimquy|Rùa Kim Quy|50-200');
  F('river', 'common', 'tra|Cá tra|2-12; basa|Cá ba sa|1.5-8; dua|Cá dứa|1-6; ngat|Cá ngát|.5-3; lang|Cá lăng|2-15');
  F('river', 'rare', 'bonglau|Cá bông lau|3-18; thatlat|Cá thát lát|.5-3; hevang|Cá he vàng|.3-1.5; tomcang|Tôm càng xanh|.1-.4; cabong|Cá bông|3-15');
  F('river', 'epic', 'chinh|Cá chình|2-12');
  F('river', 'legend', 'rong|Rồng nước|18-52');
  F('croc', 'common', 'tyba|Cá tỳ bà|.2-1.2; chuot|Cá chuột|.02-.08; phoi|Cá phổi|2-10; thantien|Cá thần tiên|.05-.2');
  F('croc', 'rare', 'piranha|Cá răng đỏ|.5-3; dia|Cá dĩa|.1-.4; lahan|Cá la hán|.3-1.2; kygiong|Kỳ giông|.05-.3; xiem|Cá xiêm|.01-.04');
  F('croc', 'epic', 'haituong|Cá hải tượng|50-200; chinhdien|Cá chình điện|5-20');
  F('onsen', 'common', 'he|Cá hề|.05-.25; buom|Cá bướm|.1-.4; thiaxanh|Cá thia xanh|.02-.08; saobien|Sao biển|.1-.6; bangchai|Cá bàng chài|.2-1');
  F('onsen', 'rare', 'noc|Cá nóc|.5-1.9; duoigai|Cá đuôi gai|.3-1; mo|Cá mó|1-6; bohom|Cá bò hòm|.1-.5; ngua|Cá ngựa|.01-.05; tomtit|Tôm tít|.1-.4');
  F('onsen', 'epic', 'hoangde|Cá hoàng đế|.5-2; maotien|Cá mao tiên|.3-1.2; caech|Cá ếch|.5-3; ngoctrai|Ngọc trai|.2-.8');
  F('onsen', 'legend', 'vuong|Vương miện thủy tề|3.2-7.5');
  F('sea', 'common', 'thu|Cá thu|2-10; nuc|Cá nục|.1-.4; chim|Cá chim|.5-3; ghe|Ghẹ|.2-.8; muc|Mực ống|.8-3');
  F('sea', 'rare', 'hong|Cá hồng|1-8; mu|Cá mú|2-20; bop|Cá bớp|5-30; tom|Tôm hùm|1-3.8; sua|Sứa|.5-5; chuon|Cá chuồn|.2-.6');
  F('sea', 'epic', 'ngu|Cá ngừ|20-120; heo|Cá heo|50-150; map|Cá mập con|6-18.5; batuoc|Bạch tuộc|2.2-6.8; kiem|Cá kiếm|50-300; co|Cá cờ|30-90; dauhua|Cá mập đầu búa|80-300');
  F('sea', 'legend', 'voi|Cá voi xanh|30000-150000; caong|Cá Ông|20000-60000');
  F('cold', 'common', 'trich|Cá trích|.1-.5; tuyet|Cá tuyết|2-25; bon|Cá bơn|.5-4');
  F('cold', 'rare', 'hoi|Cá hồi|2-15; hoivan|Cá hồi vân|1-6; caugai|Cầu gai|.1-.5; cuatuyet|Cua tuyết|.5-1.5');
  F('cold', 'epic', 'tam|Cá tầm|20-150');
  F('cold', 'legend', 'bangu|Băng ngư|5-15; nguyetngu|Nguyệt ngư|3-12');
  F('deep', 'common', 'ho|Cá hố|.5-4; longdenxanh|Cá đèn lồng|.01-.05; lichbien|Lịch biển|2-15');
  F('deep', 'rare', 'matquy|Cá mặt quỷ|.5-3; rongla|Rồng biển lá|.05-.2; anhvu|Ốc anh vũ|.5-1.5; duoi|Cá đuối|5-40; dumbo|Bạch tuộc dumbo|.3-1.5');
  F('deep', 'epic', 'mattrang|Cá mặt trăng|200-1000; manta|Cá đuối manta|300-1400; cuahd|Cua hoàng đế|2-8; mapvoi|Cá mập voi|2000-9000; rangnanh|Cá răng nanh|.05-.12; yeutinh|Cá mập yêu tinh|100-200; mai|Cá mái chèo|50-250; longden|Cá lồng đèn|.5-5');
  F('deep', 'legend', 'muckhong|Mực khổng lồ|150-500; suaanh|Sứa ánh sáng|1-5; hoangu|Hỏa ngư|5-20');
  // One local species and a signature fish per region. Count successful
  // landings, not elapsed time, missed casts, two fish on one hook or previews.
  const additions = [
    ['baymau|Cá bảy màu|.01-.06', 'liadong|Lia thia lửa|.02-.15'],
    ['bongtuong|Cá bống tượng|.3-2', 'cheplua|Chép lụa vàng|1-9'],
    ['thanhngoc|Cá thanh ngọc|.03-.12', 'senhong|Cá sen hồng|.6-4'],
    ['chot|Cá chốt|.2-1.2', 'caho|Cá hô khổng lồ|40-180'],
    ['thoi|Cá thòi lòi|.04-.3', 'samset|Cá sấu hỏa tiễn|20-85'],
    ['mandarin|Cá trạng nguyên|.02-.12', 'sanho|Cá đuôi san hô|.4-3'],
    ['nhong|Cá nhồng|2-12', 'phuongbien|Phượng biển|5-32'],
    ['tuyetdo|Cá tuyết vây đỏ|1-7', 'cucquang|Cá cực quang|3-16'],
    ['denlong|Cá rìu bạc|.1-.7', 'tinhvan|Cá tinh vân|2-19']
  ];
  const pools = {};
  PONDS.forEach((p,i)=>{
    const [resident,signature] = additions[i];
    F(p.id, i%2 ? 'common' : 'rare', resident);
    F(p.id, i<2 ? 'epic' : 'legend', signature);
    const fish = FISH[FISH.length-1];
    fish.signature = true;
    const all = FISH.filter(f=>f.pond===p.id);
    pools[p.id] = {all, signature:fish, threshold:40+10*i,
      tiers:RARITY.map(r=>all.filter(f=>f.rarity===r&&!f.signature))};
  });
  const totalAt = (s,id) => Math.max(0,s.waters?.[id] | 0);
  function journal(s,id=s.pond){
    const {all,signature,threshold}=pools[id], landings=totalAt(s,id);
    return {caught:all.filter(f=>s.seen.includes(f.id)).length,total:all.length,signature,threshold,landings,
      found:s.seen.includes(signature.id)};
  }

  /* rod tiers: cost buys that tier. Every tier: faster, a bigger bag, better odds, more big fish (heavy, sell ×2) and longer
     fishing while the computer is off. Idle perks open on the way: auto-sell when the bag is full (tier 4, the fee shrinks
     with the tier), auto-rebuy of the bait in use (tier 6), double catches (tier 7 up). */
  const ROD = [['rod1', 'Tre quê', 0], ['rod2', 'Gỗ mun', 720], ['rod3', 'Carbon đen', 4800], ['rod6', 'San hô', 30000], ['rod7', 'Băng tinh', 120000],
    ['rod4', 'Hoàng kim', 480000], ['rod8', 'Hỏa diệm', 1800000], ['rod9', 'Lôi thần', 6000000], ['rod10', 'Phượng hoàng', 24000000], ['rod5', 'Thần long', 96000000]]
    .map(([pic, name, cost], i) => ({name, cost, img: `art/zoo/rods/${pic}.webp`, cap: 40 + 10 * i, speed: +(1 + .08 * i).toFixed(2),
      rare: +(.14 + .03 * i).toFixed(3), epic: +(.02 + .022 * i).toFixed(3), legend: i ? +(.004 + .006 * (i - 1)).toFixed(3) : 0,
      big: +(.05 + .03 * i).toFixed(2), away: 8 + i, sellFee: i >= 3 ? +(.2 - .025 * (i - 3)).toFixed(3) : null, rebuy: i >= 5,
      dbl: i >= 6 ? +(.1 + .05 * (i - 6)).toFixed(2) : 0}));
  const rodOf = rod => ROD[Math.min(ROD.length, Math.max(1, rod)) - 1];
  function pondGate(s, id) {
    const pond = PONDS.find(p => p.id === id); if (!pond) return null;
    const okLv = s.level >= pond.lv, okRod = s.rod >= pond.rod, okDex = s.seen.length >= pond.dex;
    return {pond, okLv, okRod, okDex, open: okLv && okRod && okDex};
  }
  function setPond(s, id) { if (!pondGate(s, id)?.open) return false; if (s.pond !== id) s.cast = null; s.pond = id; return true; }
  function progress(s){
    return {level:s.level,rod:s.rod,open:PONDS.filter(p=>pondGate(s,p.id).open).length};
  }
  function milestone(previous,s){
    const next=progress(s), level=next.level>previous.level, rod=next.rod>previous.rod;
    const opened=PONDS.slice(previous.open,next.open).map(p=>p.id);
    if(!level&&!rod&&!opened.length)return null;
    let coins=0;
    for(let n=previous.level+1;n<=next.level;n++)coins+=levelCoins(n);
    return {level:level?next.level:0,rod:rod?next.rod:0,coins,opened};
  }

  /* bait: one catch uses one piece; speed and the odds multiply the rod's numbers. Better baits open at higher levels */
  const B = (id, name, lv, price, fx) => ({id, name, lv, price, uses: 10, img: `art/zoo/bait/${id}.webp`, ...fx});
  const BAITS = [B('giun', 'Giun đất', 1, 5, {speed: 1.25}), B('banhmi', 'Vụn bánh mì', 2, 8, {speed: 1.15, rare: 1.3}),
    B('cam', 'Cám viên', 4, 15, {speed: 1.45}), B('tom', 'Tôm tươi', 6, 25, {rare: 1.5, epic: 1.5}),
    B('chauchau', 'Châu chấu', 9, 60, {speed: 1.2, rare: 1.8}), B('de', 'Dế mèn', 12, 110, {speed: 1.5, rare: 1.4}),
    B('cacon', 'Cá con', 16, 220, {epic: 2}), B('thia', 'Thìa xoay', 20, 420, {speed: 1.5, epic: 1.6}),
    B('nhai', 'Mồi mềm', 25, 800, {speed: 1.3, rare: 1.8, epic: 1.8}), B('mino', 'Mồi cá giả', 30, 1500, {epic: 2.2, legend: 1.8}),
    B('vang', 'Mồi vàng', 35, 3000, {speed: 1.3, epic: 2, legend: 3})];
  const activeBait = s => s.baits[s.bait] > 0 ? BAITS.find(b => b.id === s.bait) : undefined;
  /* gear: bought once, kept for good */
  const G = (id, name, lv, price, say, fx) => ({id, name, lv, price, say, img: `art/zoo/gear/${id}.webp`, ...fx});
  const GEAR = [G('phao', 'Phao nhạy', 3, 40, 'Câu nhanh hơn 10%', {speed: 1.1}), G('luoi', 'Lưỡi câu thép', 5, 120, 'Cá hiếm, cực hiếm, huyền thoại nhiều hơn 10%', {luck: 1.1}),
    G('gio', 'Giỏ tre', 7, 300, 'Giỏ chứa thêm 25 con', {cap: 25}), G('ghenhua', 'Ghế nhựa', 9, 600, 'Tắt máy vẫn câu thêm 4 giờ', {away: 4}),
    G('hop', 'Hộp đồ câu', 12, 1200, 'Mỗi gói mồi dùng được 15 lần', {uses: 5}), G('nonla', 'Nón lá', 16, 2500, 'Câu nhanh hơn 10%', {speed: 1.1}),
    G('thung', 'Thùng đá', 20, 20000, 'Giỏ chứa thêm 50 con', {cap: 50}), G('vot', 'Vợt bắt cá', 25, 80000, 'Cá hiếm trở lên nhiều hơn 15%', {luck: 1.15}),
    G('xo', 'Xô nước', 31, 400000, 'Bán cá được thêm 10% xu', {sell: 1.1})];
  const hasGear = (s, id) => s.gear.includes(id);
  /* accessories (phụ kiện): the pet wears one per slot. Most are for looks; some help in their weather or pond */
  const SLOTS = {head: 'Đầu', face: 'Mặt', neck: 'Cổ', back: 'Lưng'};
  const A = (id, name, slot, lv, price, say, fx = {}) => ({id, name, slot, lv, price, say, fx, img: `art/zoo/acc/${id}.webp`});
  const LOOKS = 'Chỉ để đẹp';
  const ACCS = [A('capdo', 'Mũ lưỡi trai đỏ', 'head', 3, 150, LOOKS), A('khanquang', 'Khăn quàng', 'neck', 4, 200, LOOKS),
    A('khanran', 'Khăn rằn', 'head', 5, 300, LOOKS), A('kinhram', 'Kính râm', 'face', 6, 400, 'Trời nắng bán cá thêm 10%', {sky: ['sun'], sell: 1.1}),
    A('balo', 'Balo', 'back', 7, 500, 'Giỏ chứa thêm 10 con', {cap: 10}), A('taibeo', 'Mũ tai bèo', 'head', 8, 700, LOOKS),
    A('no', 'Nơ cổ', 'neck', 9, 900, LOOKS), A('aomua', 'Áo mưa', 'back', 10, 1200, 'Trời mưa, giông câu nhanh hơn 15%', {sky: ['rain', 'storm'], speed: 1.15}),
    A('len', 'Mũ len', 'head', 11, 1500, LOOKS), A('kinhtron', 'Kính tròn', 'face', 13, 2500, 'Cá hiếm nhiều hơn 5%', {rare: 1.05}),
    A('thuyentruong', 'Mũ thuyền trưởng', 'head', 15, 4000, 'Ở Biển khơi câu nhanh hơn 15%', {pond: 'sea', speed: 1.15}),
    A('vonghoa', 'Vòng hoa', 'neck', 17, 6000, 'Ở Vịnh san hô câu nhanh hơn 15%', {pond: 'onsen', speed: 1.15}),
    A('caoboi', 'Mũ cao bồi', 'head', 19, 9000, LOOKS), A('longtai', 'Mũ lông', 'head', 24, 20000, 'Ở Biển băng câu nhanh hơn 15%', {pond: 'cold', speed: 1.15}),
    A('cua', 'Mũ con cua', 'head', 28, 40000, 'Ở Đầm cá sấu cực hiếm ×1.2', {pond: 'croc', epic: 1.2}),
    A('vuongmien', 'Vương miện', 'head', 40, 500000, 'Huyền thoại nhiều hơn 15%', {legend: 1.15}),
    A('sinhnhat', 'Mũ sinh nhật', 'head', 2, 100, LOOKS), A('khautrang', 'Khẩu trang', 'face', 3, 120, 'Sương mù câu nhanh hơn 10%', {sky: ['fog'], speed: 1.1}),
    A('vonghoadau', 'Vòng hoa cài đầu', 'head', 4, 250, LOOKS), A('rau', 'Râu giả', 'face', 5, 350, LOOKS),
    A('mucoi', 'Mũ cối', 'head', 6, 450, LOOKS), A('kinhtim', 'Kính trái tim', 'face', 7, 600, LOOKS),
    A('chuong', 'Chuông vàng', 'neck', 8, 800, LOOKS), A('beret', 'Mũ nồi', 'head', 9, 900, LOOKS),
    A('baohiem', 'Mũ bảo hiểm', 'head', 10, 1100, LOOKS), A('mairua', 'Mai rùa', 'back', 11, 1500, 'Ở Sông Mê Kông câu nhanh hơn 15%', {pond: 'river', speed: 1.15}),
    A('tainghe', 'Tai nghe', 'head', 12, 2000, LOOKS), A('cavat', 'Cà vạt', 'neck', 13, 2200, 'Bán cá thêm 3%', {sell: 1.03}),
    A('noel', 'Mũ Noel', 'head', 14, 2800, 'Ở Biển băng cá hiếm ×1.2', {pond: 'cold', rare: 1.2}),
    A('kinhboi', 'Kính bơi', 'face', 16, 4500, 'Ở Vực thẳm câu nhanh hơn 15%', {pond: 'deep', speed: 1.15}),
    A('daubep', 'Mũ đầu bếp', 'head', 18, 7000, 'Bán cá thêm 5%', {sell: 1.05}), A('aochoang', 'Áo choàng', 'back', 20, 9000, 'Câu nhanh hơn 5%', {speed: 1.05}),
    A('bitmat', 'Bịt mắt cướp biển', 'face', 21, 11000, 'Ban đêm cực hiếm ×1.2', {night: true, epic: 1.2}),
    A('cuopbien', 'Mũ cướp biển', 'head', 22, 12000, 'Cực hiếm nhiều hơn 10%', {epic: 1.1}),
    A('matna', 'Mặt nạ lặn', 'face', 26, 25000, 'Ở Biển khơi cá hiếm ×1.2', {pond: 'sea', rare: 1.2}),
    A('ngoctrai', 'Vòng ngọc trai', 'neck', 27, 30000, 'Ở Vịnh san hô cực hiếm ×1.2', {pond: 'onsen', epic: 1.2}),
    A('phuthuy', 'Mũ phù thủy', 'head', 30, 60000, 'Ban đêm huyền thoại ×1.2', {night: true, legend: 1.2}),
    A('binhoxy', 'Bình oxy', 'back', 33, 100000, 'Ở Vực thẳm cực hiếm ×1.2', {pond: 'deep', epic: 1.2}),
    A('huychuong', 'Huy chương', 'neck', 35, 150000, 'Cá hiếm nhiều hơn 10%', {rare: 1.1}),
    A('canhthien', 'Cánh thiên thần', 'back', 38, 250000, 'Huyền thoại nhiều hơn 10%', {legend: 1.1})].sort((a, b) => a.lv - b.lv);
  const worn = s => Object.values(s.wear).map(id => ACCS.find(a => a.id === id)).filter(Boolean);
  /* product of one effect over what the pet wears, counting an item only in its weather and pond */
  const accMul = (s, k, now = Date.now()) => worn(s).reduce((m, a) =>
    a.fx[k] && (!a.fx.sky || a.fx.sky.includes(weather(now).id)) && (!a.fx.pond || a.fx.pond === s.pond) && (!a.fx.night || isNight(now)) ? m * a.fx[k] : m, 1);
  function buyAcc(s, id) {
    const a = ACCS.find(x => x.id === id); if (!a || s.acc.includes(id) || s.level < a.lv || s.coins < a.price) return false;
    s.coins -= a.price; s.acc.push(id); if (!s.wear[a.slot]) s.wear[a.slot] = id;   // a new piece goes on if the slot is free
    return true;
  }
  /* put an owned piece on, or take it off when it is already on */
  function wearAcc(s, id) {
    const a = ACCS.find(x => x.id === id); if (!a || !s.acc.includes(id)) return false;
    if (s.wear[a.slot] === id) delete s.wear[a.slot]; else s.wear[a.slot] = id;
    return true;
  }
  const owned = s => GEAR.filter(g => s.gear.includes(g.id));
  const gearMul = (s, k) => owned(s).reduce((a, g) => a * (g[k] || 1), 1), gearAdd = (s, k) => owned(s).reduce((a, g) => a + (g[k] || 0), 0);
  // Short games supply individual casts, never whole shop packs.
  function gameBait(s, points) {
    if (!Number.isFinite(points) || points <= 0) return null;
    const uses = Math.min(5, Math.ceil(points / 10));
    const choices = BAITS.filter(b => b.lv <= s.level && b.lv <= 6);
    const bait = choices[Math.min(choices.length, uses) - 1];
    s.baits[bait.id] = (s.baits[bait.id] || 0) + uses;
    return {bait, uses};
  }
  function buyBait(s, id) {
    const b = BAITS.find(x => x.id === id); if (!b || s.level < b.lv || s.coins < b.price) return false;
    s.coins -= b.price; s.baits[id] = (s.baits[id] || 0) + b.uses + gearAdd(s, 'uses'); if (!activeBait(s)) s.bait = id;
    return true;
  }
  function useBait(s, id) { if (id !== null && !(s.baits[id] > 0)) return false; s.bait = id; return true; }
  function buyGear(s, id) {
    const g = GEAR.find(x => x.id === id); if (!g || hasGear(s, id) || s.level < g.lv || s.coins < g.price) return false;
    s.coins -= g.price; s.gear.push(id); return true;
  }
  const catchCost = (s, now = Date.now()) => Math.round(60 / (rodOf(s.rod).speed * (activeBait(s)?.speed || 1) * gearMul(s, 'speed') * (skyFx(now).speed || 1) * accMul(s, 'speed', now)));
  const bagCap = s => rodOf(s.rod).cap + gearAdd(s, 'cap') + worn(s).reduce((a, x) => a + (x.fx.cap || 0), 0);
  const held = s => Object.values(s.fish).reduce((a, n) => a + n, 0);
  function rarityFor(s, r, now = Date.now()) {
    const t = rodOf(s.rod), b = activeBait(s) || {}, luck = gearMul(s, 'luck'), w = skyFx(now), am = k => accMul(s, k, now);
    let lg = t.legend * (b.legend || 1) * luck * (w.legend || 1) * am('legend'), ep = t.epic * (b.epic || 1) * luck * (w.epic || 1) * am('epic'), ra = t.rare * (b.rare || 1) * luck * (w.rare || 1) * am('rare');
    const sum = lg + ep + ra; if (sum > .9) { lg *= .9 / sum; ep *= .9 / sum; ra *= .9 / sum; }   // a common fish stays possible
    return r >= 1 - lg ? 'legend' : r >= 1 - lg - ep ? 'epic' : r >= 1 - lg - ep - ra ? 'rare' : 'common';
  }
  /* every 10th species in the fish book pays a bonus that grows with the book */
  const dexBonus = n => n % 10 ? 0 : 25 * (n / 10) ** 2;
  const awayHours = s => rodOf(s.rod).away + gearAdd(s, 'away');
  /* what the bag sells for now: a big fish counts twice */
  const bagWorth = (s, now) => FISH.reduce((a, f) => a + ((s.fish[f.id] || 0) + (s.big[f.id] || 0)) * priceOf(s, f, now), 0);
  /* call often (every second) and once on start: time since the last call (capped by the rod and the chair) becomes
     bite points. Returns the catches, each a fish with its weight (kg), whether it is big or a record, and the fish-book
     bonus it paid. After 10 minutes or more without a call (computer off, app closed) it leaves a report in s.away. */
  function fishTick(s, now, rnd = Math.random) {
    if (s.fishingMode !== 'auto' || !s.fishAt || now < s.fishAt) { s.fishAt = now; return []; }
    const gone = Math.min(now - s.fishAt, awayHours(s) * 3600e3);
    const away = now - s.fishAt >= 600e3 ? (s.away = {at: now, ms: now - s.fishAt, hours: awayHours(s), n: 0, big: 0, xp: 0, sold: 0, best: null}) : null;
    const secs = Math.floor(gone / 1000), push = Math.min(s.kb || 0, secs * 0.5);   // typing adds at most half a point a second
    s.bite += secs + push; s.kb = (s.kb || 0) - push;
    s.fishAt += Math.floor((now - s.fishAt) / 1000) * 1000;   // keep the unused part of a second
    const got = [];
    for (;;) {
      const cost = catchCost(s, now);
      if (s.bite < cost) break;
      const fish = landFish(s, now, rnd, away);
      if (!fish) break;
      s.bite -= cost;
      got.push(fish);
    }
    if (held(s) >= bagCap(s)) s.bite = Math.min(s.bite, catchCost(s, now));
    return got;
  }
  function chooseFish(s, now, rnd) {
    const {tiers,all,signature,threshold}=pools[s.pond];
    const count=totalAt(s,s.pond);
    s.waters[s.pond]=count+1;
    // A first sighting gets progressively likelier once the habitat opens.
    // Misses cannot lock out the final entry indefinitely.
    if(count>=threshold){
      const odds=s.seen.includes(signature.id) ? .006 :
        Math.min(1,.02+.002*(count-threshold)+Math.max(0,count-threshold-35)*.046);
      if(rnd()<odds)return signature;
    }
    let r=RARITY.indexOf(rarityFor(s,rnd(),now));
    while(!tiers[r].length)r--;
    const here=tiers[r], roll=rnd();
    if(here.length===1)return here[0];
    // Retain the rod, bait and weather rarity roll. Within that rarity,
    // the last species become scarcer as the local book fills up.
    const known=here.filter(f=>s.seen.includes(f.id)).length;
    if(known===0||known===here.length)return here[Math.min(here.length-1,Math.floor(roll*here.length))];
    const logged=all.filter(f=>s.seen.includes(f.id)).length;
    // Legend bites are already scarce. Favour an undiscovered legend
    // over repeats, while keeping ordinary and rare catches varied.
    const weight=r===3?3:Math.max(r===2?.55:.18,1-1.12*logged/all.length);
    let pick=roll*(known+(here.length-known)*weight);
    for(const f of here){
      pick-=s.seen.includes(f.id)?1:weight;
      if(pick<0)return f;
    }
    return here[here.length-1];
  }
  function landFish(s, now, rnd, away) {
    const rod = rodOf(s.rod), bait = activeBait(s);
    if (held(s) >= bagCap(s)) {   // full: a rod with the auto-sell perk sells at today's market price, minus its fee
      if (rod.sellFee === null) return null;
      const c = Math.round(bagWorth(s, now) * (1 - rod.sellFee)); s.coins += c; s.fish = {}; s.big = {}; if (away) away.sold += c;
    }
    const f = chooseFish(s, now, rnd), big = rnd() < rod.big, kg = +(f.kg[0] + (big ? .8 + .2 * rnd() : .8 * rnd()) * (f.kg[1] - f.kg[0])).toFixed(2), record = !(s.rec[f.id] >= kg);
    if (record) s.rec[f.id] = kg;
    if (big) s.big[f.id] = (s.big[f.id] || 0) + 1;
    if (bait && --s.baits[bait.id] <= 0) { delete s.baits[bait.id]; s.bait = null; if (rod.rebuy) buyBait(s, bait.id); }
    let bonus = 0;
    const isNew = !s.seen.includes(f.id);
    if (isNew) { s.seen.push(f.id); bonus = dexBonus(s.seen.length); s.coins += bonus; }
    const n = held(s) + 1 < bagCap(s) && rnd() < rod.dbl ? 2 : 1;   // double catch: two of the same kind on one bite
    s.fish[f.id] = (s.fish[f.id] || 0) + n;
    addXp(s, f.exp * n);
    if (away) { away.n += n; away.big += big; away.xp += f.exp * n; if (!away.best || f.price > FISH.find(x => x.id === away.best).price) away.best = f.id; }
    return {...f, kg, big, record, bonus, n, isNew};
  }
  function setMode(s, mode, now = Date.now()) {
    if (!['companion', 'manual', 'auto'].includes(mode) || s.fishingMode === mode) return false;
    s.fishingMode = mode;
    s.kb = 0;
    s.cast = null;
    s.fishAt = now;
    return true;
  }
  function manualStatus(s, now = Date.now()) {
    if (s.fishingMode !== 'manual') return s.fishingMode;
    if (held(s) >= bagCap(s) && rodOf(s.rod).sellFee === null) return 'full';
    const a = s.cast;
    if (!a || a.pond !== s.pond || !(a.at <= now && a.at < a.hook && a.hook < a.end)) return 'idle';
    return now < a.hook ? 'wait' : now < a.end ? 'hook' : 'miss';
  }
  function castLine(s, now = Date.now(), rnd = Math.random) {
    if (!['idle', 'miss'].includes(manualStatus(s, now))) return false;
    const hook = now + 2600 + Math.round(Math.min(75, catchCost(s, now)) * (14 + rnd() * 40));
    s.cast = {at: now, hook, end: hook + 1750, pond: s.pond};
    return true;
  }
  function reel(s, now = Date.now(), rnd = Math.random) {
    const status = manualStatus(s, now);
    s.cast = null;
    if (status !== 'hook') return null;
    return landFish(s, now, rnd, null);
  }
  /* "fish of the day": one species from the ponds the player has opened (no legends) sells for three times its price.
     The day is the player's local calendar day, so it changes at midnight. */
  function dailyFish(s, now) {
    const day = Math.floor((now - new Date(now).getTimezoneOffset() * 60e3) / 864e5);
    const pool = FISH.filter(f => !f.signature && f.rarity !== 'legend' && pondGate(s, f.pond).open);
    return pool[(Math.imul(day, 2654435761) >>> 0) % pool.length];
  }
  /* Fish market: one price index for every player, worked out from the clock, so it needs no server and the whole office sees
     the same number. It changes every hour: a slow swell (a random level every 2 days, smoothed), a ~6-day wave and a small
     hourly jitter. Range about ×0.66 to ×1.52, average about ×1, so pacing is unchanged for a player who sells at random times. */
  const HOUR = 3600e3, r2 = x => Math.round(x * 100) / 100;
  const rnd = n => { let x = Math.imul(n ^ 0x27d4eb2d, 0x165667b1); x ^= x >>> 15; x = Math.imul(x, 0x85ebca6b); x ^= x >>> 13; return (x >>> 0) / 2 ** 32 * 2 - 1; };
  const smooth = (k, seed = 0) => { const i = Math.floor(k), w = (1 - Math.cos(Math.PI * (k - i))) / 2; return rnd(i + seed) * (1 - w) + rnd(i + 1 + seed) * w; };
  function market(t) {
    const h = Math.floor(t / HOUR);
    return r2(Math.exp(.28 * smooth(h / 48) + .1 * Math.sin(h / 144 * 2 * Math.PI) + .04 * rnd(h + 777777)));
  }
  // what the market board predicts for a later hour: the true value blurred more the further ahead, redrawn once an hour
  function forecast(t, now) {
    const h = Math.floor(now / HOUR), sd = .09 * Math.sqrt(Math.max(0, t - h * HOUR) / 864e5), mid = market(t) * Math.exp(sd * smooth(t / (12 * HOUR), h * 7919));
    return {mid: r2(mid), lo: r2(mid * Math.exp(-1.3 * sd)), hi: r2(mid * Math.exp(1.3 * sd))};
  }
  /* Weather: the same for the whole office, worked out from the clock like the market. It changes every 3 hours;
     the night (18:00–06:00, local time) adds its own bonus on top. Average effect stays close to none, so pacing holds. */
  const SKY = [{id: 'sun', name: 'Nắng đẹp', icon: '☀️', w: 35, fx: {}, say: 'câu bình thường'},
    {id: 'cloud', name: 'Nhiều mây', icon: '⛅', w: 25, fx: {rare: 1.2}, say: 'cá hiếm ×1.2'},
    {id: 'rain', name: 'Mưa rào', icon: '🌧️', w: 22, fx: {speed: 1.25, rare: 1.2}, say: 'cá ăn mồi nhanh hơn 25%, cá hiếm ×1.2'},
    {id: 'fog', name: 'Sương mù', icon: '🌫️', w: 10, fx: {epic: 1.5}, say: 'cực hiếm ×1.5'},
    {id: 'storm', name: 'Giông bão', icon: '⛈️', w: 8, fx: {speed: .85, epic: 1.5, legend: 2}, say: 'câu chậm hơn nhưng huyền thoại ×2, cực hiếm ×1.5'}];
  const SKY_H = 3 * HOUR;
  function weather(t) {
    let x = (rnd(Math.floor(t / SKY_H) * 31 + 5) + 1) / 2 * 100;   // 0..100, one draw per 3-hour slot
    for (const w of SKY) if ((x -= w.w) < 0) return w;
    return SKY[0];
  }
  const isNight = t => { const h = new Date(t).getHours(); return h >= 18 || h < 6; };
  /* the weather's multipliers, with the night's legend bonus folded in */
  const skyFx = t => { const f = weather(t).fx; return isNight(t) ? {...f, legend: (f.legend || 1) * 1.3} : f; };
  const priceOf = (s, f, now) => Math.max(1, Math.round(f.price * (f === dailyFish(s, now) ? 3 : 1) * gearMul(s, 'sell') * accMul(s, 'sell', now) * market(now)));
  function sellAll(s, now = Date.now()) {
    const coins = bagWorth(s, now); s.fish = {}; s.big = {}; s.coins += coins; return coins;
  }
  const rodCost = rod => rod < ROD.length ? ROD[rod].cost : Infinity;   // price of the next tier; the last tier has none
  function upgradeRod(s) { const c = rodCost(s.rod); if (s.coins < c) return false; s.coins -= c; s.rod++; return true; }

  return {KEY, fresh, CHARMS, BOX, openBox, FISH, ROD, PONDS, BAITS, GEAR, RARITY, need, journal, progress, milestone, pondGate, setPond, buyBait, useBait, activeBait, buyGear, hasGear,
    catchCost, bagCap, held, awayHours, bagWorth, fishTick, setMode, manualStatus, castLine, reel, dailyFish, market, forecast, SKY, weather, SLOTS, ACCS, buyAcc, wearAcc, accMul, isNight, skyFx, priceOf, sellAll, rodCost, upgradeRod, load, save, addXp, addKeys, raceScore, reward, gameBait, ITEMS, hatch, collection, sellItems, rps, SENTENCES};
})();
if (typeof module !== 'undefined') module.exports = KZG;
