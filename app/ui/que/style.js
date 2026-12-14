// A cosmetic layer for each pet. Only the game can spend coins, award gear
// and change the fishing bonuses. Both renderers use this same resolution.
const KZStyle=(()=>{
  const key=id=>'kz.style.'+id;
  const moods={happy:'Vui vẻ',wink:'Nháy mắt',heart:'Mê mẩn',cool:'Tinh nghịch',angry:'Cáu kỉnh',wet:'Mếu máo',wide:'Ngạc nhiên',star:'Mắt sao',tired:'Buồn ngủ',
    cross:'Mắt lé',dizzy:'Quay cuồng',blank:'Đơ máy',ko:'Xỉu ngang',blep:'Lè lưỡi',sparkle:'Long lanh',pixel:'Mắt pixel'};
  const traits={happy:'happy smile',wink:'wink smirk',heart:'heart smile',cool:'smug smirk',
    angry:'angry frown',wet:'wet wob',wide:'wide o',star:'star grin',tired:'tired flat',
    cross:'cross o',dizzy:'dizzy wob',blank:'blank flat',ko:'ko wob',blep:'blep smirk',sparkle:'sparkle smile',pixel:'pixel grin'};
  const reactions={surprised:'wide',cry:'wet',grumpy:'angry',angry:'angry',love:'heart',shy:'wink',
    happy:'happy',sleepy:'tired',fast:'dizzy',caught:'star'};
  const props={cup:'Cà phê',camera:'Máy ảnh',heart:'Lời yêu',plant:'Chậu cây',book:'Sổ tay',
    bulb:'Bóng đèn',trophy:'Cúp vàng',palette:'Bảng màu',gift:'Quà tặng',balloon:'Bóng bay',mic:'Micro',
    q:'Dấu hỏi',zzz:'Ngủ gật',anger:'Nổi giận',sweat:'Giọt mồ hôi',bell:'Chuông bàn',clock:'Báo thức',piggy:'Heo đất',
    loupe:'Kính lúp',chess:'Quân cờ',pillow:'Gối êm',phone:'Điện thoại',tablet:'Máy tính bảng',keys:'Chìa khóa',
    notes:'Giấy nhớ',chart:'Biểu đồ',ceo:'Bảng CEO',mail:'Thư',calc:'Máy tính',receipt:'Hóa đơn',scroll:'Chiếu chỉ',
    like:'Thích',folder:'Hồ sơ',hourglass:'Đồng hồ cát',wrench:'Cờ lê',finger:'Chấm công',torch:'Đèn pin',stapler:'Dập ghim',
    brief:'Cặp da',clip:'Bảng kẹp',mega:'Loa tay',calendar:'Lịch',bag:'Ba lô',stamp:'Con dấu',gantt:'Tiến độ',stopwatch:'Bấm giờ',
    ...Object.fromEntries(KZG.CHARMS.map(c=>[c.id,c.name])),
    bug:'Bọ máy tính',truck:'Xe tải',box:'Bưu kiện',slide:'Trình chiếu'};
  const extras={pen:'Bút chì',monocle:'Kính một mắt',badge:'Thẻ nhân viên',whistle:'Còi',sprout:'Mầm non',buddyStar:'Huy hiệu sao'};
  const pieces=[...KZG.ACCS,...Object.entries(extras).map(([id,name])=>({
    id,name,slot:['pen','sprout'].includes(id)?'head':id==='monocle'?'face':'neck'
  }))];
  const coversCrest=head=>!!head&&!['none','tainghe','vonghoadau','khanran'].includes(head);
  const slots=['head','face','neck','back','prop'];
  function clean(raw){
    const styles={};
    if(!raw||typeof raw!=='object')return styles;
    if(typeof raw.mood==='string'&&Object.hasOwn(moods,raw.mood))styles.mood=raw.mood;
    for(const slot of slots){
      const v=raw[slot];
      if(typeof v==='string'&&(v==='none'||(slot==='prop'?Object.hasOwn(props,v):pieces.some(a=>a.slot===slot&&a.id===v))))styles[slot]=v;
    }
    return styles;
  }
  function read(id,store){
    try{return clean(JSON.parse((store||localStorage).getItem(key(id))));}catch{return {};}
  }
  function save(id,style,store=localStorage){
    const data=clean(style);
    if(Object.keys(data).length)store.setItem(key(id),JSON.stringify(data));
    else store.removeItem(key(id));
    return data;
  }
  function resolve(gear={},style={}){
    const wear={};
    for(const slot of slots){
      if(slot==='prop')continue;
      const v=style[slot]||gear[slot];
      if(v==='none'||pieces.some(a=>a.slot===slot&&a.id===v))wear[slot]=v;
    }
    return {wear,mood:style.mood||'',signs:style.prop&&style.prop!=='none'?[style.prop]:[]};
  }
  return {key,pieces,extras,reactions,coversCrest,moods,traits,props,slots,read,save,resolve,clean};
})();
if(typeof module!=='undefined')module.exports=KZStyle;

// Positive angles turn the pet towards screen right. Both WebViews read
// the same preference. No changes to the fishing camera's cast clock.
const KZView=(()=>{
  const key='kz.view.yaw';
  const clamp=value=>Math.min(36,Math.max(-36,Math.round(value)));
  function read(){
    try{
      const saved=localStorage.getItem(key);
      if(saved!==null&&Number.isFinite(+saved))return clamp(+saved);
    }catch{}
    return -14;
  }
  function save(value){localStorage.setItem(key,String(clamp(value)));}
  return {key,read,save};
})();
