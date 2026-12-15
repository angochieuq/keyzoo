/* KeyZoo mini-game window: screens and timing only. Every number (coins, XP, odds) comes from core.js (KZG).
   State is re-read from localStorage before each change because the pet window adds keys to it while this one is open. */
const $ = id => document.getElementById(id), hub = $('hub'), SECS = 30;
const artIcon = (path, px=30) => `<img src="art/zoo/${path}.webp" width="${px}" height="${px}" alt="" draggable="false" class="icon3d">`;
let companion='mao',petStyle='ink',lakeStyle='inkMaps';
const picture = (kind,id) => 'art/zoo/'+kind+'/'+id+'.webp';
const change = fn => { const s = KZG.load(localStorage), r = fn(s); KZG.save(localStorage, s); header(); return r; };
const esc = t => t.replace(/[&<>]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;'}[c]));
let stop = null;   // ends the running game (timers, listeners)

const coin = '<i class="coin"></i>', fmt = n => n >= 1e6 ? +(n / 1e6).toFixed(1) + 'tr' : n >= 1e4 ? +(n / 1e3).toFixed(1) + 'k' : n.toLocaleString('vi-VN');
// the mystery egg, drawn (Windows shows the 🥚 emoji as a white outline); p = progress to the next egg, drawn as a ring
const egg = (px, p = null) => `<svg viewBox="0 0 40 40" width="${px}" height="${px}" aria-hidden="true">${p === null ? '' :
  `<circle cx="20" cy="20" r="18" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="3"/><circle cx="20" cy="20" r="18" fill="none" stroke="#ffd23f" stroke-width="3" stroke-linecap="round" stroke-dasharray="${(p * 113).toFixed(1)} 113" transform="rotate(-90 20 20)"/>`}
  <image href="art/zoo/play/egg.webp" x="4" y="4" width="32" height="32"/></svg>`;
function header() {
  const s = KZG.load(localStorage);
  const badge=$('lv');
  if(badge.textContent&&Number(badge.textContent)<s.level&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
    badge.animate([{transform:'scale(1)'},{transform:'scale(1.32) rotate(-15deg)',boxShadow:'0 0 0 8px #ffe47770'},{transform:'scale(1)'}],{duration:720,iterations:2});
  badge.textContent = s.level; $('xp').style.width = Math.min(100, s.xp / KZG.need(s.level) * 100) + '%';
  $('xpt').textContent = `Cấp ${s.level} · ${fmt(s.xp)}/${fmt(KZG.need(s.level))} kinh nghiệm`;
  $('coins').innerHTML = `${coin}${s.coins.toLocaleString('vi-VN')}`; const left = 500 - s.keys % 500;
  $('eggs').innerHTML = `${egg(24, 1 - left / 500)}${s.eggs}`;
  $('eggs').title = `Trứng bí ẩn: đang có ${s.eggs} quả. Gõ thêm ${left} phím nữa được 1 quả. Bấm để mở trứng.`;
  return s;
}
const RN = {common: 'Thường', rare: 'Hiếm', epic: 'Cực hiếm', legend: 'Huyền thoại'}, img = (src, cls = '') => `<img class="pic ${cls}" src="${src}" alt="">`;
// one backdrop per pond, from muddy rain puddle to the dark abyss
const SKY = ['#526fa6,#263958','#418b65,#155248','#b45782,#5a3469','#c5642d,#75302e','#46704b,#1e3936','#157f88,#124c6d','#3164a1,#133562','#4484ac,#274579','#463f83,#191c46'];
const bg = p => `background:linear-gradient(160deg,${SKY[p.tier]})`;
const TABS = [['fish','Câu cá'],['market','Chợ cá'],['shop','Cửa hàng'],['book','Sổ cá'],['play','Săn mồi']];
const openingRewards=new URLSearchParams(location.search).get('rewards')==='1';
let tab = openingRewards?'play':'fish', shopTab = 'rod';
const openP = {};   // fish-book ponds the player opened or closed, kept across redraws

const fxText = b => [b.speed && `nhanh +${Math.round((b.speed - 1) * 100)}%`, b.rare && `hiếm ×${b.rare}`, b.epic && `cực hiếm ×${b.epic}`, b.legend && `huyền thoại ×${b.legend}`].filter(Boolean).join(' · ');
// red dot on the shop tab: a new rod or tool is affordable (baits always are, so they don't count)
const canBuy = s => s.coins >= KZG.rodCost(s.rod) && s.rod < KZG.ROD.length || KZG.GEAR.some(g => !KZG.hasGear(s, g.id) && s.level >= g.lv && s.coins >= g.price);

const H = 3600e3, DOW = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'], when = t => `${DOW[new Date(t).getDay()]} ${new Date(t).getHours()}h`;
// change against the same hour yesterday, with an arrow so it does not rely on colour
const trend = now => { const d = KZG.market(now) / KZG.market(now - 24 * H) - 1, p = Math.round(d * 100);
  return p ? `<span class="${p > 0 ? 'up' : 'down'}">${p > 0 ? '▲' : '▼'}${Math.abs(p)}%</span>` : '<span>● 0%</span>'; };
let mk = null;   // the plotted points, for the hover tooltip
function chart(now) {
  const h0 = Math.floor(now / H) * H, past = [], fut = [];
  for (let i = -168; i <= 0; i++) past.push({t: h0 + i * H, v: KZG.market(h0 + i * H)});
  for (let i = 0; i <= 72; i++) { const f = KZG.forecast(h0 + i * H, now); fut.push({t: h0 + i * H, v: f.mid, lo: f.lo, hi: f.hi}); }
  const W = 456, HT = 190, L = 34, R = 8, T = 8, B = 22, ys = [...past.map(p => p.v), ...fut.flatMap(f => [f.lo, f.hi])];
  const lo = Math.min(.8, Math.floor(Math.min(...ys) * 10) / 10), hi = Math.max(1.2, Math.ceil(Math.max(...ys) * 10) / 10);
  const x = t => L + (t - past[0].t) / (fut.at(-1).t - past[0].t) * (W - L - R), y = v => T + (hi - v) / (hi - lo) * (HT - T - B), f1 = n => n.toFixed(1);
  const line = (pts, k = 'v') => pts.map((p, i) => `${i ? 'L' : 'M'}${f1(x(p.t))},${f1(y(p[k]))}`).join('');
  const band = line(fut, 'hi') + [...fut].reverse().map(p => `L${f1(x(p.t))},${f1(y(p.lo))}`).join('') + 'Z';
  let grid = '';
  for (let v = Math.ceil(lo * 5) / 5; v <= hi + 1e-9; v += .2) grid += `<line x1="${L}" x2="${W - R}" y1="${f1(y(v))}" y2="${f1(y(v))}" class="${Math.abs(v - 1) < 1e-9 ? 'base' : 'gl'}"/><text x="${L - 5}" y="${f1(y(v) + 4)}" class="ax" text-anchor="end">×${v.toFixed(1)}</text>`;
  for (let d = new Date(past[0].t).setHours(24, 0, 0, 0); d < fut.at(-1).t; d += 864e5)   // a tick at each midnight, the day's name beside it
    grid += `<line x1="${f1(x(d))}" x2="${f1(x(d))}" y1="${HT - B}" y2="${HT - B + 4}" class="gl"/><text x="${f1(x(d) + 3)}" y="${HT - 6}" class="ax">${DOW[new Date(d).getDay()]}</text>`;
  mk = {pts: [...past, ...fut.slice(1)], x, y, W, h0};
  return `<div class="chartw"><svg id="mk" viewBox="0 0 ${W} ${HT}" role="img" aria-label="Giá chợ cá 7 ngày qua và dự báo 3 ngày tới">${grid}
    <path d="${band}" class="band"/><path d="${line(past)}" class="ln"/><path d="${line(fut)}" class="ln fc"/>
    <line x1="${f1(x(h0))}" x2="${f1(x(h0))}" y1="${T}" y2="${HT - B}" class="now"/><circle cx="${f1(x(h0))}" cy="${f1(y(past.at(-1).v))}" r="4.5" class="dotn"/>
    <text x="${f1(x(h0) + 4)}" y="${T + 9}" class="ax nowt">bây giờ</text><g id="hov" visibility="hidden"><line class="hl" y1="${T}" y2="${HT - B}"/><circle r="4" class="hd"/></g></svg><div id="tip" hidden></div></div>`;
}

const pct = x => (x && x < .1 ? +(x * 100).toFixed(1) : Math.round(x * 100)) + '%', hm = ms => { const h = Math.floor(ms / H), m = Math.round(ms % H / 6e4); return (h ? h + ' giờ ' : '') + (m || !h ? m + ' phút' : ''); };
// the idle perks a rod tier carries, each with a key so the comparison can mark the new ones
const perks = r => [r.sellFee !== null && ['sell', `${KZGlyph.icon("sell")} Tự bán khi giỏ đầy, phí ${pct(r.sellFee)}`], r.rebuy && ['rebuy', '<i data-glyph="rebuy"></i> Hết mồi tự mua lại'], r.dbl && ['dbl', `<i data-glyph="dbl"></i> Câu đôi ${pct(r.dbl)} lần`]].filter(Boolean);
function rodCompare(s) {
  const R = KZG.ROD[s.rod - 1], N = KZG.ROD[s.rod], nx = N && {...s, rod: s.rod + 1};
  const rows = [['<i data-glyph="clock"></i> Thời gian câu một con', x => KZG.catchCost(x) + ' giây'], ['<i data-glyph="market"></i> Sức chứa giỏ', x => KZG.bagCap(x) + ' con'], ['<i data-glyph="power"></i> Cá khủng (nặng, bán ×2)', x => pct(KZG.ROD[x.rod - 1].big)],
    ['<i data-glyph="rare"></i> Cá hiếm', x => pct(KZG.ROD[x.rod - 1].rare)], ['<i data-glyph="epic"></i> Cực hiếm', x => pct(KZG.ROD[x.rod - 1].epic)], ['<i data-glyph="crown"></i> Huyền thoại', x => pct(KZG.ROD[x.rod - 1].legend)],
    ['<i data-glyph="moon"></i> Tắt máy vẫn câu tới', x => KZG.awayHours(x) + ' giờ']];
  const had = new Set(perks(R).map(p => p[0])), cost = KZG.rodCost(s.rod);
  return `<div class="card cmp"><div class="cmph">${img(R.img, 'rod')}<span><small>Đang dùng</small><b>${R.name}</b></span>${N ? `<span class="arr">➜</span>${img(N.img, 'rod')}<span><small>Cấp ${s.rod + 1}</small><b>${N.name}</b></span>` : '<span class="arr"><i data-glyph="crown"></i></span><span><b>Cần mạnh nhất</b></span>'}</div>
    <table>${rows.map(([k, f]) => `<tr><td>${k}</td><td>${f(s)}</td>${N ? `<td>➜</td><td class="better">${f(nx)}</td>` : ''}</tr>`).join('')}
    ${N && KZG.PONDS[s.rod] ? `<tr><td><i data-glyph="map"></i> Vùng kế tiếp</td><td></td><td>➜</td><td class="better">${KZG.PONDS[s.rod].name}<br><small>${KZHarbor.missing(nx,KZG.PONDS[s.rod])||'Đủ điều kiện sau khi nâng'}</small></td></tr>` : ''}</table>
    <div class="perks">${(N ? perks(N) : perks(R)).map(([k, t]) => `<span class="${N && !had.has(k) ? 'new' : ''}">${N && !had.has(k) ? '<i>MỚI</i>' : ''}${t}</span>`).join('') || '<span class="muted">Cấp 4 mở đặc quyền treo máy đầu tiên: tự bán khi giỏ đầy</span>'}</div>
    ${N ? `<button class="buy big" id="rod" ${s.coins >= cost ? '' : 'disabled'}>Nâng cấp ${coin}${cost.toLocaleString('vi-VN')}</button>` : ''}</div>`;
}

// weather now and the next four 3-hour slots: the same for the whole office, from core.js
function skyCard(now) {
  const S = 3 * H, w = KZG.weather(now), end = (Math.floor(now / S) + 1) * S, night = KZG.isNight(now);
  const next = [1, 2, 3, 4].map(i => { const t = end + (i - 1) * S, x = KZG.weather(t); return `<span title="${x.name}: ${x.say}"><i>${artIcon('weather/'+x.id,23)}</i>${new Date(t).getHours()}h</span>`; }).join('');
  return `<div class="card sky sky-${w.id}${night ? ' night' : ''}"><div class="now"><span class="big">${artIcon('weather/'+w.id,44)}</span><span><b>${w.name}${night ? ' · đêm <i data-glyph="moon"></i>' : ''}</b>
    <small>${w.say}${night ? ' · đêm: huyền thoại ×1.3' : ''} · còn ${hm(end - now)}</small></span></div><div class="fc">${next}</div></div>`;
}
// bait is optional: without it the pet still fishes, a bait only speeds it up or brings rarer fish. The bar shows every
// pack the player owns (uses left) and switches with one click; buying is one click away
function baitBar(s) {
  const inUse = KZG.activeBait(s), own = KZG.BAITS.filter(b => s.baits[b.id] > 0);
  const chips = own.map(b => `<button class="bchip ${inUse === b ? 'on' : ''}" data-use="${b.id}" title="${b.name}: ${fxText(b)}">${img(b.img)}<b>${s.baits[b.id]}</b></button>`).join('');
  return `<div class="baitbar"><div class="bl">${inUse ? `<img class="wi" src="${inUse.img}" alt=""> Đang gắn <b>${inUse.name}</b> · ${fxText(inUse)} · còn ${s.baits[inUse.id]} lần câu`
      : `<img class="wi" src="art/zoo/bait/giun.webp" alt=""> <b>Không mồi</b>: thú vẫn câu bình thường. Gắn mồi để câu nhanh hơn, ra cá hiếm hơn.`}</div>
    <div class="bchips">${chips}${inUse ? '<button class="bchip off" data-use="none" title="Cất mồi, câu không mồi">✕</button>' : ''}<button class="bchip add" data-tab="shop" data-shop="bait">${own.length ? '+ Mua' : '+ Mua mồi'}</button></div></div>`;
}
const GUIDE = [['<i data-glyph="bond"></i>', 'Đồng hành', 'Pet ở bàn phím, dừng câu và không dùng mồi. Mở <b>Cài đặt › Đồng hành</b> để xem độ thân thiết, nhiệm vụ hằng ngày và quà. Muốn câu ngầm khi làm việc, chọn <b>Auto</b> rồi bấm <b>Bàn phím</b> trên hồ.'],
  ['<i data-glyph="fish"></i>', 'Tự câu hay Auto?', 'Chọn <b>Tự câu</b> trên hồ, bấm <b>Thả cần</b> và đợi phao chìm rồi bấm <b>Giật cần!</b> trong 1,75 giây. Giật sớm hay trượt đều giữ lại mồi. Chọn <b>Auto</b> để pet câu ngầm cả khi về bàn phím.'],
  ['<i data-glyph="hint"></i>', 'Săn mồi', 'Chơi mini game tại hồ để kiếm mồi. Khi có thưởng, bấm <b>Gắn mồi</b> để dùng ngay hoặc cất trong túi cho lần câu sau. Mở <b>Trứng bờ sông</b> rồi vào <b>Đồ sưu tầm</b> để bán vật phẩm lấy xu. <b>Bán đồ trùng</b> sẽ giữ lại một bản mỗi loại.'],
  ['<i data-glyph="market"></i>', 'Giỏ và bán cá', 'Cá câu được nằm trong giỏ. Khi <b>giỏ đầy</b>, bấm <b>Bán</b> ngay trên hồ hoặc <b>Bán hết</b> trong giỏ. Từ cần cấp 4, pet tự bán và trả phí khi cần thêm chỗ. Xem tab <i data-glyph="market"></i> Chợ cá để canh giờ giá cao mà bán.'],
  ['<img class="wi" src="art/zoo/bait/giun.webp" alt="">', 'Mồi câu (không bắt buộc)', 'Không mồi thú vẫn câu. Mồi giúp câu nhanh hơn hoặc ra cá hiếm hơn, mỗi gói dùng 10 lần câu. Mua ở <i data-glyph="shop"></i> Cửa hàng › Mồi câu, <b>mua xong tự gắn</b>. Muốn đổi mồi thì bấm vào gói mồi trong khung Câu cá.'],
  ['<i data-glyph="upgrade"></i>', 'Nâng cần câu', 'Cần mới câu nhanh hơn, giỏ to hơn, nhiều cá khủng (bán ×2), treo máy lâu hơn và mở hồ mới. Từ cần cấp 4 thú tự bán khi giỏ đầy.'],
  ['<i data-glyph="map"></i>', 'Đổi vùng câu', 'Bấm <b>Đổi vùng</b> ngay trên hồ hoặc trong giỏ rồi chọn <b>Đến câu</b>. Mỗi vùng cần đủ cấp người chơi, cấp cần và số loài trong Sổ cá. <b>Xem thử</b> chỉ đổi cảnh trong 18 giây.'],
  ['<i data-glyph="target"></i>', 'Cá đặc trưng', 'Mỗi vùng có một loài đặc trưng. Mở Sổ cá để xem còn cần bao nhiêu lượt câu thành công ở vùng đó. Khi đạt mốc, mỗi lần câu tiếp theo sẽ tăng cơ hội gặp loài này cho đến khi bắt được. Câu thử không được tính.'],
  ['<i data-glyph="book"></i>', 'Sổ cá và thưởng', 'Mỗi loài mới được ghi vào Sổ cá, đủ mỗi 10 loài được thưởng xu. <b>Cá hôm nay</b> bán giá ×3. Cá câu được cho kinh nghiệm để lên cấp, lên cấp mở mồi và đồ nghề mới.']];
function guide() {
  const el = document.createElement('div'); el.className = 'guide';
  el.innerHTML = `<div class="gbox" role="dialog" aria-label="Cách chơi"><h2>Cách chơi</h2>${GUIDE.map(([i, h, p]) => `<div class="gi"><span>${i}</span><div><b>${h}</b><p>${p}</p></div></div>`).join('')}
    <button class="cta" id="gok">Đã hiểu, chơi thôi!</button></div>`;
  document.body.append(el);KZGlyph.paint(el);
  const close = () => { el.remove(); try { localStorage.setItem('kz.guide', '1'); } catch {} };
  el.addEventListener('click', e => { if (e.target === el || e.target.id === 'gok') close(); });
}
$('help').onclick = guide;

function signatureCard(s,p){
  const j=KZG.journal(s,p.id);
  if(!KZG.pondGate(s,p.id).open&&s.pond!==p.id)return '';
  const ready=j.landings>=j.threshold;
  const text=j.found?'Đã bắt · '+j.signature.name:ready?'Đã xuất hiện · Cơ hội tăng sau mỗi lượt':'Câu thêm '+(j.threshold-j.landings)+' lượt ở đây để cá xuất hiện';
  return `<div class="regional">${j.found?`<button data-species="${j.signature.id}" aria-label="Xem ${j.signature.name}">${img(j.signature.img)}</button>`:img(j.signature.img)}
    <div><b>Cá đặc trưng</b> · ${j.caught}/${j.total} loài trong vùng
    <small>${text}</small>
    ${j.found||ready?'':'<i><span style="width:'+100*j.landings/j.threshold+'%"></span></i>'}</div></div>`;
}
const PAGES = {
  market(s, now) {
    const m = KZG.market(now), h0 = Math.floor(now / H) * H, ahead = [...Array(72)].map((_, i) => ({t: h0 + (i + 1) * H, ...KZG.forecast(h0 + (i + 1) * H, now)}));
    const peak = ahead.reduce((a, b) => b.mid > a.mid ? b : a), low = ahead.reduce((a, b) => b.mid < a.mid ? b : a), held = KZG.held(s);
    const worth = KZG.bagWorth(s, now), atPeak = Math.round(worth * peak.mid / m);
    const tip = peak.mid > m * 1.05 ? `Dự báo giá lên <b>×${peak.mid.toFixed(2)}</b> vào <b>${when(peak.t)}</b> (khoảng ×${peak.lo.toFixed(2)} – ×${peak.hi.toFixed(2)}). Giữ cá tới lúc đó giỏ được khoảng ${coin}${atPeak.toLocaleString('vi-VN')}.`
      : low.mid < m * .95 ? `Ba ngày tới dự báo giá <b>đi xuống</b>, thấp nhất ×${low.mid.toFixed(2)} vào ${when(low.t)}. Bán bây giờ là vừa.` : 'Ba ngày tới giá đi ngang. Bán lúc nào cũng được.';
    return `<div class="card mkhead"><div><small>Giá chợ cá · cập nhật mỗi giờ</small><div class="big">×${m.toFixed(2)} ${trend(now)}</div><small>so với giờ này hôm qua · ×1.00 là giá gốc</small></div></div>
      <div class="card mkchart">${chart(now)}<div class="legend2"><span><i class="k1"></i>7 ngày qua</span><span><i class="k2"></i>dự báo 3 ngày</span><span><i class="k3"></i>có thể dao động</span></div></div>
      <div class="goal"><span><i data-glyph="hint"></i></span><span>${tip}</span></div>
      <button id="sell" class="cta solo" ${held ? '' : 'disabled'}>${held ? `Bán ${held} con ngay ${coin} +${worth.toLocaleString('vi-VN')}` : 'Giỏ trống'}</button>
      <p class="note" style="margin-top:8px">Giá như nhau với mọi người trong công ty. Cần cấp 1–3 tạm ngừng câu khi giỏ đầy. Từ cần cấp 4, pet tự bán có phí để câu tiếp.</p>`;
  },
  fish(s, now) {
    const held = KZG.held(s), cap = KZG.bagCap(s), daily = KZG.dailyFish(s, now), pond = KZG.PONDS.find(p => p.id === s.pond), rod = KZG.ROD[s.rod - 1];
    const worth = KZG.bagWorth(s, now), inUse = KZG.activeBait(s);
    const inBag = KZG.FISH.filter(f => s.fish[f.id]).sort((x, y) => y.price - x.price);
    const goal = KZG.PONDS.map(p => KZG.pondGate(s, p.id)).find(g => !g.open);
    const goalText = goal ? `Mở <b>${KZGlyph.icon("map")} ${goal.pond.name}</b> · ${[goal.okLv ? '' : `lên cấp ${goal.pond.lv}`, goal.okRod ? '' : `cần câu cấp ${goal.pond.rod}`,
      goal.okDex ? '' : `câu thêm ${goal.pond.dex - s.seen.length} loài mới`].filter(Boolean).join(', ')}`
      : s.seen.length < KZG.FISH.length ? `Điền đủ sổ cá, còn <b>${KZG.FISH.length - s.seen.length}</b> loài` : 'Đã câu đủ mọi loài. Săn kỷ lục cân nặng thôi!';
    const next=KZG.PONDS[pond.tier+1],ready=next&&KZG.pondGate(s,next.id).open;
    const companion=s.fishingMode==='companion';
    const full=!companion&&held>=cap&&rod.sellFee===null;
    const notice=companion?'Đang đồng hành · Xem nhiệm vụ của pet ›':full?'Giỏ đầy, bán cá để câu tiếp':ready?'Đã mở '+next.name+' · Đổi vùng ›':goalText;
    const action=companion?'data-buddy':full?'data-show-sell':'data-places';
    const a = s.away, best = a?.best && KZG.FISH.find(f => f.id === a.best);
    const report = !companion && a && a.n ? `<div class="card away"><button class="x" data-act="away" aria-label="Đóng">✕</button><b><i data-glyph="moon"></i> Lúc ${hm(a.ms)} vắng mặt</b>
      <div class="arow">${best ? `<button data-species="${best.id}" aria-label="Xem ${best.name}">${img(best.img)}</button>` : ''}<span>Thú câu được <b>${a.n} con</b>${a.big ? `, ${a.big} cá khủng` : ''} · +${a.xp.toLocaleString('vi-VN')} kinh nghiệm${a.sold ? ` · tự bán <b>${coin}${a.sold.toLocaleString('vi-VN')}</b>` : ''}${best ? `<br>Cá xịn nhất: <b>${best.name}</b>` : ''}</span></div>
      ${a.ms > a.hours * H ? `<small>Chỉ câu được ${a.hours} giờ đầu. Nâng cần câu hoặc mua Ghế nhựa để treo máy lâu hơn.</small>` : ''}
      ${!a.sold && KZG.held(s) >= KZG.bagCap(s) ? '<small>Giỏ đầy nên thú đã ngừng câu. Cần câu cấp 4 tự bán khi giỏ đầy.</small>' : ''}</div>` : '';
    return `${report}<section class="hero" style="${bg(pond)}">
      <div class="row1"><button class="chip places" data-places aria-haspopup="dialog">${KZGlyph.icon('map',18)} Đổi vùng</button><div class="fmode">${['companion','manual','auto'].map(m=>`<button data-mode="${m}" aria-pressed="${m===s.fishingMode}">${m==='companion'?'Đồng hành':m==='manual'?'Tự câu':'Auto'}</button>`).join('')}</div></div>
      <div class="region-title">Vùng ${KZHarbor.no(pond)} · ${pond.name}</div>
      ${TAURI ? (atPond ? `<button class="scene" data-scene="desk">${KZGlyph.icon('keyboard',20)} Đưa pet về bàn phím<small>${s.fishingMode === 'auto' ? 'Auto vẫn câu ngầm' : 'Dừng câu'}</small></button>`
        : `<button class="scene go" data-scene="pond">${KZGlyph.icon('fish',20)} Cho pet ra hồ câu<small>${companion ? 'Bắt đầu Tự câu' : s.fishingMode === 'auto' ? 'Auto đang câu ngầm' : 'Canh phao trên hồ'}</small></button>`) : ''}
      <div class="mid2"><img class="lake" src="art/zoo/${lakeStyle}/${pond.id}.webp" alt=""><div style="flex:1;min-width:0"><div class="rs">Cần cấp ${s.rod} · ${companion?'Đã dừng câu':s.fishingMode==='auto'?KZG.catchCost(s)+' giây/con':'Canh phao trên hồ'}</div><div class="rn">${img(rod.img,"icon3d")} ${rod.name}</div>
        ${Object.keys(s.wear).length ? `<div class="wearing">${Object.values(s.wear).map(id => KZG.ACCS.find(a => a.id === id)).filter(Boolean).map(a => `<img src="${a.img}" alt="" title="${a.name}">`).join('')}</div>` : ''}<div class="rs"><i data-glyph="power"></i> Cá khủng ${pct(rod.big)} · <i data-glyph="moon"></i> treo ${KZG.awayHours(s)} giờ${perks(rod).length ? ' · ' + perks(rod).map(p => KZGlyph.icon(p[0],16)).join('') : ''}</div></div></div>${baitBar(s)}
      <div class="baglbl"><span>Giỏ cá${held?' · Bấm cá để xem':''}</span><span>${held}/${cap}${full ? ' · đầy rồi!' : ''}</span></div>
      <div class="meter ${full ? 'full' : ''}"><i style="width:${Math.min(100, held / cap * 100)}%"></i></div>
      <div class="catchrow">${inBag.slice(0, 10).map(f => `<button data-species="${f.id}" class="${s.big[f.id] ? 'bigf' : ''}" title="${f.name} ×${s.fish[f.id]}${s.big[f.id] ? ` (${s.big[f.id]} cá khủng)` : ''}">${img(f.img)}${s.fish[f.id] > 1 ? `<b>${s.fish[f.id]}</b>` : ''}</button>`).join('')}${inBag.length > 10 ? `<button data-species="${inBag[10].id}" aria-label="Xem các loài còn lại">+${inBag.length - 10}</button>` : ''}</div>
      <button class="mkchip" data-tab="market">Giá chợ <b>×${KZG.market(now).toFixed(2)}</b> ${trend(now)} · xem biểu đồ ›</button>
      <button id="sell" class="cta" ${held ? '' : 'disabled'}>${held ? `Bán hết ${coin} +${worth.toLocaleString('vi-VN')}` : companion?'Giỏ trống':s.fishingMode==='manual'?'Giỏ trống · Thả cần ở hồ':'Giỏ trống · Pet đang câu…'}</button></section>
    <button class="goal taskhint" ${action}><i data-glyph="${companion?'bond':full?'market':ready?'map':'target'}"></i><span>${notice}</span></button>
    ${signatureCard(s,pond)}
    ${skyCard(now)}
    <div class="card daily"><span class="art">${s.seen.includes(daily.id)?`<button data-species="${daily.id}" aria-label="Xem ${daily.name}">${img(daily.img)}</button>`:img(daily.img,'shadow')}</span>
      <span><small>Cá hôm nay · ở ${KZG.PONDS.find(p => p.id === daily.pond).name}</small><b>${s.seen.includes(daily.id) ? daily.name : '???'}</b></span><span class="x3">giá ×3</span></div>`;
  },
  shop(s) {
    const lock = t => `<div class="state"><i data-glyph="lock"></i> ${t}</div>`, buy = (attr, price, ok) => `<button class="buy" ${attr} ${ok ? '' : 'disabled'}>${coin}${fmt(price)}</button>`;
    const card = (cls, pic, name, fx, foot, extra = '') => `<div class="item ${cls}">${extra}<div class="art">${pic}</div><b>${name}</b><div class="fx2">${fx}</div>${foot}</div>`;
    const inUse = KZG.activeBait(s), uses = KZG.BAITS[0].uses + (KZG.hasGear(s, 'hop') ? 5 : 0);
    const list = {
      rod: [rodCompare(s) + '<h3>Tất cả cần câu</h3>', KZG.ROD.map((r, i) => card(i >= s.rod + 1 ? 'lock' : '', img(r.img, 'tall'), r.name,
        `<i data-glyph="speed"></i> ×${r.speed} · <i data-glyph="market"></i> ${r.cap} · <i data-glyph="power"></i> ${pct(r.big)} · <i data-glyph="moon"></i> ${r.away}h${perks(r).length ? '<br>' + perks(r).map(p => KZGlyph.icon(p[0],16)).join(' ') : ''}`,
        i < s.rod ? `<div class="state ok">✓ Đã có</div>` : i === s.rod ? buy('data-rodbuy', r.cost, s.coins >= r.cost) : lock('Mua cần cấp ' + i + ' trước'),
        `<span class="cnt">Cấp ${i + 1}</span>` + (i === s.rod - 1 ? '<span class="tag use">Đang dùng</span>' : '')))],
      bait: [`Mồi không bắt buộc: không mồi thú vẫn câu. Mỗi gói dùng ${uses} lần câu, mua xong tự gắn nếu đang không có mồi. Bấm “Dùng” để đổi.`, KZG.BAITS.map(b => s.level < b.lv ? card('lock', img(b.img), b.name, fxText(b), lock('Cấp ' + b.lv))
        : card('', img(b.img), b.name, fxText(b), `<div class="btns">${s.baits[b.id] && inUse !== b ? `<button class="buy alt" data-use="${b.id}">Dùng</button>` : ''}${buy(`data-bait="${b.id}"`, b.price, s.coins >= b.price)}</div>`,
          (inUse === b ? '<span class="tag use">Đang dùng</span>' : '') + (s.baits[b.id] ? `<span class="cnt">còn ${s.baits[b.id]} lần</span>` : '')))],
      acc: [`Phụ kiện là đồ pet đeo: mỗi chỗ một món (đầu, mặt, cổ, lưng). Mua xong tự đeo nếu chỗ đó còn trống. Bấm “Đeo” hoặc “Tháo” ở đây, hoặc bấm <b>Tạo hình</b> trên hồ câu để xem pet đeo.`, KZG.ACCS.map(a => {
        const own = s.acc.includes(a.id), on = s.wear[a.slot] === a.id;
        return card((own || s.level >= a.lv ? '' : 'lock') + (on ? ' worn' : ''), img(a.img), a.name, a.say,
          own ? `<button class="buy ${on ? 'off' : 'alt'}" data-wear="${a.id}">${on ? 'Tháo ra' : 'Đeo'}</button>` : s.level < a.lv ? lock('Cấp ' + a.lv) : buy(`data-acc="${a.id}"`, a.price, s.coins >= a.price),
          `<span class="tag slot">${KZG.SLOTS[a.slot]}</span>${on ? '<span class="cnt">✓ Đang đeo</span>' : ''}`); })],
      gear: [`Đồ nghề không cần gắn cho pet: mua xong là có tác dụng ngay và dùng mãi. Muốn pet đeo đồ, xem tab Phụ kiện.`, KZG.GEAR.map(g => { const own = KZG.hasGear(s, g.id);
        return card(own || s.level >= g.lv ? '' : 'lock', img(g.img), g.name, g.say,
          own ? '<div class="state ok">✓ Đang có tác dụng</div>' : s.level < g.lv ? lock('Cấp ' + g.lv) : buy(`data-gear="${g.id}"`, g.price, s.coins >= g.price)); })],
    }[shopTab];
    return `<div class="seg" role="tablist">${[['rod', 'Cần câu'], ['bait', 'Mồi câu'], ['gear', 'Đồ nghề'], ['acc', 'Phụ kiện']].map(([k, t]) =>
      `<button data-shop="${k}" role="tab" aria-selected="${shopTab === k}">${t}</button>`).join('')}</div>${shopTab === 'rod' ? list[0] : `<p class="note">${list[0]}</p>`}<div class="shop">${list[1].join('')}</div>`;
  },
  book(s, now) {
    const n = s.seen.length, all = KZG.FISH.length, next = Math.ceil((n + 1) / 10) * 10;
    return `<div class="card dex"><div class="top"><span><i data-glyph="book"></i> Sổ cá</span><span>${n}/${all} loài</span></div><div class="meter"><i style="width:${n / all * 100}%"></i></div>
      <div class="note" style="margin:6px 0 0">${n < all ? `Câu đủ ${next} loài để nhận thưởng xu.` : 'Đủ cả sổ! Giờ săn kỷ lục cân nặng.'}</div></div>` +
    KZG.PONDS.map(p => {
      const fish = KZG.FISH.filter(f => f.pond === p.id), got = fish.filter(f => s.seen.includes(f.id)).length, open = openP[p.id] ?? s.pond === p.id;
      const cards = fish.map(f => s.seen.includes(f.id)
        ? `<button data-species="${f.id}" class="fx ${f.rarity}" title="${f.name} · ${RN[f.rarity]} · ${KZG.priceOf(s, f, now)} xu${s.rec[f.id] ? ' · kỷ lục ' + s.rec[f.id] + ' kg' : ''}">${img(f.img)}${f.name}<small>${s.rec[f.id] ? s.rec[f.id] + ' kg' : RN[f.rarity]}</small></button>`
        : `<span class="fx no" title="Chưa câu được · sống ở ${p.name}">${img(f.img)}???<small>${RN[f.rarity]}</small></span>`).join('');
      return `<details class="pb" data-p="${p.id}" ${open ? 'open' : ''}><summary>${KZGlyph.icon("map")} ${p.name}<span class="mini"><i style="width:${got / fish.length * 100}%"></i></span><em>${got === fish.length ? '✓ ' : ''}${got}/${fish.length}</em></summary>${signatureCard(s,p)}<div class="book">${cards}</div></details>`;
    }).join('');
  },
  play(s) {
    const {owned,duplicates,proceeds}=KZG.collection(s);
    const rows=owned.map(item=>`<div class="keepsake ${item.rarity}" id="prize-${item.id}">
        ${artIcon('prize/'+item.id,51)}
        <div><b>${item.name}</b><small>${RN[item.rarity]} · Có ${item.count}</small></div>
        <button data-sell-item="${item.id}" aria-label="Bán 1 ${item.name} lấy ${item.price} xu">Bán 1 ${coin} ${item.price}</button>
      </div>`).join('');
    return `${playMenu(s)}
      <section id="collection" aria-labelledby="prizeLabel">
        <h3 id="prizeLabel">Đồ sưu tầm <small>Đang giữ ${owned.length}/${KZG.ITEMS.length} loại</small></h3>
        ${duplicates?`<div class="tradeExtras"><span><b>${duplicates} món trùng</b><small>Giữ lại 1 mỗi loại</small></span>
          <button data-sell-item="duplicates">Bán đồ trùng ${coin} ${proceeds.toLocaleString('vi-VN')}</button></div>`:''}
        ${rows||'<div class="empty">Gõ đủ 500 phím để nhận trứng. Mở trứng để sưu tầm đồ hoặc bán lấy xu.</div>'}
      </section>`;
  },
};
function sellPrize(id){
  if(document.querySelector('.prizeSale[open]'))return;
  hub.querySelector('.prizeReceipt')?.remove();
  const {owned,duplicates,proceeds}=KZG.collection(KZG.load(localStorage));
  const all=id==='duplicates',item=owned.find(i=>i.id===id);
  if(all?!duplicates:!item)return showHub();
  const last=!all&&item.count===1,total=all?proceeds:item.price;
  const title=all?'Bán '+duplicates+' món trùng?':last?'Bán bản cuối cùng?':'Bán 1 '+item.name+'?';
  const detail=all?'Giữ lại một bản mỗi loại.':last?'Bạn sẽ không còn '+item.name+' trong bộ sưu tầm.':'Còn lại '+(item.count-1)+' '+item.name+' trong bộ sưu tầm.';
  const dialog=document.createElement('dialog');
  dialog.className='prizeSale';dialog.setAttribute('aria-labelledby','saleTitle');
  const extras=owned.filter(i=>i.count>1);
  dialog.innerHTML=`${all?'<div class="saleArt">'+extras.slice(0,3).map(i=>artIcon('prize/'+i.id,64)).join('')+'</div>':artIcon('prize/'+id,94)}
    <h2 id="saleTitle">${title}</h2><p>${detail}</p>
    ${all?`<div class="saleList">${extras.map(i=>`<div><span>${i.name} ×${i.count-1}</span><b>${((i.count-1)*i.price).toLocaleString('vi-VN')} xu</b></div>`).join('')}</div>`:''}
    <div class="saleActions"><button autofocus data-cancel>Hủy</button>
      <button data-confirm>Bán lấy ${coin} ${total.toLocaleString('vi-VN')}</button></div>`;
  document.body.append(dialog);
  dialog.addEventListener('close',()=>dialog.remove(),{once:true});
  dialog.querySelector('[data-cancel]').onclick=()=>dialog.close();
  dialog.querySelector('[data-confirm]').onclick=e=>{
    if(!dialog.open||e.currentTarget.disabled)return;
    e.currentTarget.disabled=true;
    // The pond may have earned coins while the player considered the sale.
    // Re-read storage and discard a stale quote if the item count changed.
    const sale=change(s=>{
      const now=KZG.collection(s);
      if(all){
        const fresh=now.owned.filter(i=>i.count>1);
        if(fresh.length!==extras.length||fresh.some((i,k)=>i.id!==extras[k].id||i.count!==extras[k].count))return null;
      }else if(now.owned.find(i=>i.id===id)?.count!==item.count)return null;
      return KZG.sellItems(s,id,last);
    });
    dialog.close();showHub();
    const status=document.createElement('div');
    status.className='prizeReceipt';status.setAttribute('role','status');
    status.textContent=sale?'Đã bán '+sale.count+' món · +'+sale.coins.toLocaleString('vi-VN')+' xu':'Kho đồ đã thay đổi. Hãy kiểm tra lại.';
    hub.append(status);setTimeout(()=>status.remove(),2600);
  };
  dialog.showModal();
}
function showHub() {
  // This script loads before play.js. A fast Tauri settings response or a
  // storage event can arrive before the mini-game menu is defined.
  if(typeof playMenu!=='function')return;
  stop?.(); stop = null;
  const s = header(), now = Date.now(), old = $('page'), y = old?.dataset.view === tab + shopTab ? old.scrollTop : 0, full = s.fishingMode!=='companion'&&KZG.held(s) >= KZG.bagCap(s);
  shown = sig(s);
  hub.innerHTML = `<div id="page" data-view="${tab + shopTab}">${PAGES[tab](s, now)}</div><nav class="tabs" role="tablist">${TABS.map(([k, t]) =>
    `<button data-tab="${k}" role="tab" aria-selected="${tab === k}"><span>${KZGlyph.icon(k,31)}</span>${t}${k === 'fish' && full || k === 'shop' && canBuy(s) ? '<i class="dot"></i>' : ''}</button>`).join('')}</nav>`;
  KZGlyph.paint(hub);
  $('page').scrollTop = y;
}
$('eggs').onclick = () => { tab = 'play'; GAMES.egg(); };   // the egg counter opens the egg
const TAURI=window.__TAURI__;
let atPond=false;
function applyStyle(s){
  const style=s.que_3d?'pets':'ink';
  if(companion===s.animal&&petStyle===style)return;
  companion=s.animal;petStyle=style;lakeStyle=s.que_3d?'maps':'inkMaps';
  if(!stop)showHub();
}
if(TAURI){
  TAURI.core.invoke('get_settings').then(s=>{atPond=!!s.fishing;applyStyle(s);if(!stop)showHub();});
  TAURI.event.listen('fishing-mode',e=>{atPond=!!e.payload;if(!stop)showHub();});
  TAURI.event.listen('reload',e=>applyStyle(e.payload));
  TAURI.event.listen('show-rewards',()=>{if(!stop){tab='play';showHub();}});
}
function chooseRegion(){
  KZHarbor.regions({
    maps:'art/zoo/'+lakeStyle,
    preview:p=>previewPond(p.id),
    visit:()=>{
      const mode=KZG.load(localStorage).fishingMode;
      if(TAURI)KZBuddy.choose(mode==='companion'?'manual':mode);
      tab='fish';showHub();$('page').scrollTop=0;
      TAURI?.event.emitTo('pond','zoo-preview',{pond:null}).catch(()=>{});
    }
  });
}
async function previewPond(id){
  const pond=KZG.PONDS.find(p=>p.id===id);
  if(!pond)return;
  const settings=await TAURI?.core.invoke('get_settings');
  if(settings?.fishing){
    await TAURI.event.emitTo('pond','zoo-preview',{pond:id});
  }else{
    const dialog=document.createElement('dialog');
    dialog.className='photo';
    dialog.innerHTML=`<img src="art/zoo/${lakeStyle}/${id}.webp" alt=""><b>${pond.name}</b><button>Đóng</button>`;
    document.body.append(dialog);dialog.showModal();
    dialog.addEventListener('close',()=>dialog.remove());
    dialog.onclick=()=>dialog.close();
  }
}
// chart hover: the hour under the pointer, its price, and the band for forecast hours
hub.addEventListener('pointermove', e => { const svg = e.target.closest?.('#mk'), tip = $('tip'); if (!svg || !mk) return;
  const r = svg.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * mk.W;
  const p = mk.pts.reduce((a, b) => Math.abs(mk.x(b.t) - px) < Math.abs(mk.x(a.t) - px) ? b : a), hov = $('hov');
  hov.setAttribute('visibility', 'visible'); hov.firstChild.setAttribute('x1', mk.x(p.t)); hov.firstChild.setAttribute('x2', mk.x(p.t));
  hov.lastChild.setAttribute('cx', mk.x(p.t)); hov.lastChild.setAttribute('cy', mk.y(p.v));
  tip.hidden = false; tip.innerHTML = `${when(p.t)}${p.t > mk.h0 ? ' · dự báo' : ''}<b>×${p.v.toFixed(2)}</b>${p.lo ? `<small>×${p.lo.toFixed(2)} – ×${p.hi.toFixed(2)}</small>` : ''}`;
  const left = mk.x(p.t) / mk.W * r.width; tip.style.left = Math.min(r.width - tip.offsetWidth, Math.max(0, left - tip.offsetWidth / 2)) + 'px'; });
hub.addEventListener('pointerleave', () => { $('hov')?.setAttribute('visibility', 'hidden'); if ($('tip')) $('tip').hidden = true; }, true);
hub.addEventListener('toggle', e => { if (e.target.dataset?.p) openP[e.target.dataset.p] = e.target.open; }, true);
hub.addEventListener('click', e => {
  const sale=e.target.closest('[data-sell-item]');
  if(sale)return sellPrize(sale.dataset.sellItem);
  const prize=e.target.closest('[data-collection]');
  if(prize){
    tab='play';showHub();
    const row=$('prize-'+prize.dataset.collection);
    (row||$('collection')).scrollIntoView({block:'center'});
    row?.querySelector('button').focus({preventScroll:true});
    return;
  }
  const fish=e.target.closest('[data-species]');
  if(fish)return KZFishView.open(fish.dataset.species,!!fish.closest('.catchrow'));
  const mode=e.target.closest('[data-mode]')?.dataset.mode;
  if(mode){
    if(TAURI)KZBuddy.choose(mode);else change(s=>KZG.setMode(s,mode));
    showHub();
    return;
  }
  const scene=e.target.closest('[data-scene]')?.dataset.scene;
  if(scene){
    const m=KZG.load(localStorage).fishingMode;
    if(scene==='desk')KZBuddy.choose(m==='auto'?'auto':'companion',true);
    else KZBuddy.choose(m==='companion'?'manual':m);
    return;
  }
  if(e.target.closest('[data-buddy]'))return TAURI?.core.invoke('show_buddy');
  if(e.target.closest('[data-places]'))return chooseRegion();
  if(e.target.closest('[data-show-sell]'))return $('sell').focus();
  const t = e.target.closest('[data-tab],[data-shop]');
  if (t) { if (t.dataset.tab) tab = t.dataset.tab; if (t.dataset.shop) shopTab = t.dataset.shop; return showHub(); }
  if (e.target.closest('#sell')) { change(st => KZG.sellAll(st)); return showHub(); }
  if (e.target.closest('#rod,[data-rodbuy]')) {
    const award=change(st=>{
      const before=KZG.progress(st);
      return KZG.upgradeRod(st)&&KZG.milestone(before,st);
    });
    showHub();KZHarbor.celebrate(award,'shop',chooseRegion);return;
  }
  if (e.target.closest('[data-act=away]')) { change(st => { st.away = null; }); return showHub(); }
  const d = e.target.closest('[data-bait],[data-use],[data-gear],[data-acc],[data-wear]')?.dataset;
  if (d) { change(st => d.bait ? KZG.buyBait(st, d.bait) : d.gear ? KZG.buyGear(st, d.gear)
    : d.acc ? KZG.buyAcc(st, d.acc) : d.wear ? KZG.wearAcc(st, d.wear) : KZG.useBait(st, d.use === 'none' ? null : d.use)); return showHub(); }
  const b = e.target.closest('[data-g]'); if (!b) return;
  GAMES[b.dataset.g](); });
// the pet window saves every second while fishing: redraw the hub only when something on it changed
const sig = s => [s.fishingMode, Math.floor(Date.now() / H), s.away?.at, s.acc.length, JSON.stringify(s.wear), KZG.held(s), Object.values(s.fish), s.seen.length, s.rod, s.level, s.pond, s.waters[s.pond], s.bait, Object.values(s.baits), s.gear.length, KZG.dailyFish(s, Date.now()).id,
  [...KZG.BAITS, ...KZG.GEAR].map(b => s.coins >= b.price), Object.values(s.rec), s.eggs, s.box.left, s.box.owned.length, s.items.length, s.coins >= KZG.rodCost(s.rod), Math.floor(s.keys / 50)].join();
let shown = '';
addEventListener('storage', () => { const s = header(); if (!stop && sig(s) !== shown) showHub(); });
