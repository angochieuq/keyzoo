// Companion progress lives alongside the bag, never in the fishing XP table.
// Only aggregate counts reach the save. No text, key codes or mouse positions.
const KZBuddy=(()=>{
  const modes={companion:'Đồng hành',manual:'Tự câu',auto:'Auto câu cá'};
  const gifts=[
    {at:0,title:'Mới quen'},
    {at:20,title:'Mắt long lanh',mood:'sparkle'},
    {at:70,title:'Mầm non',head:'sprout'},
    {at:170,title:'Vẫy tay',act:'wave'},
    {at:360,title:'Mắt pixel',mood:'pixel'},
    {at:720,title:'Huy hiệu sao',neck:'buddyStar'},
    {at:1400,title:'Nhảy ăn mừng',act:'dance'}
  ];
  const goals=[
    {key:'keys',name:'Gõ 200 phím',target:200,icon:'keyboard',coins:20},
    {key:'pats',name:'Chơi với pet 3 lần',target:3,icon:'portrait',eggs:1},
    {key:'seconds',name:'Đồng hành 15 phút',target:900,icon:'clock',coins:50}
  ];
  const valid=n=>Number.isSafeInteger(n)&&n>0?n:0;
  const counters=o=>({keys:valid(o?.keys),pats:valid(o?.pats),seconds:valid(o?.seconds)});
  function day(now){
    const d=new Date(now);
    return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5;
  }
  function rank(pet){
    const points=Math.floor(pet.keys/10)+pet.pats*3+Math.floor(pet.seconds/60);
    const level=gifts.filter(g=>points>=g.at).length;
    return {points,level,previous:gifts[level-1],next:gifts[level]};
  }
  const awarded=(s,id)=>rank(counters(s.buddy?.pets?.[id]));
  function info(s,id,now=Date.now()){
    const data=s.buddy, last=data?.date, d=day(now);
    const pet=counters(data?.pets?.[id]);
    return {...rank(pet),pet,today:counters(last>=d?data?.today:null),
      streak:last>=d-1?valid(data?.streak):0,seconds:valid(data?.seconds),keys:valid(s.keys)};
  }
  function record(s,id,event,now=Date.now()){
    if(!['keys','pats','seconds'].includes(event)||!id)return null;
    const d=day(now);
    if(!s.buddy||typeof s.buddy!=='object'||Array.isArray(s.buddy))s.buddy={};
    const b=s.buddy;
    if(event==='pats'&&now>=b.lastPat&&now-b.lastPat<5000)return null;
    if(event==='pats')b.lastPat=now;
    if(!Number.isInteger(b.date)||d>b.date){
      b.streak=d===b.date+1?valid(b.streak)+1:1;
      b.date=d;b.today=counters();
    }
    b.today=counters(b.today);
    if(!b.pets||typeof b.pets!=='object'||Array.isArray(b.pets))b.pets={};
    const pet=b.pets[id]=counters(b.pets[id]);
    const was=rank(pet).level;
    pet[event]++;b.today[event]++;
    if(event==='seconds')b.seconds=valid(b.seconds)+1;
    // Only the increment that reaches a goal pays it, even across pet changes.
    const goal=goals.find(g=>g.key===event&&g.target===b.today[event]);
    if(goal){s.coins+=goal.coins||0;s.eggs+=goal.eggs||0;}
    const result=rank(pet);
    return goal||result.level>was?{goal,gift:result.level>was?result.previous:null,level:result.level}:null;
  }
  function requirement(token){
    const i=gifts.findIndex(g=>[g.mood,g.head,g.neck,g.act].includes(token));
    return token&&i>0?i+1:0;
  }
  // A scene change and an activity change are distinct. Auto can stay active
  // in the keyboard scene, but companion mode can never run a fishing clock.
  async function choose(mode,desk=false){
    if(!Object.hasOwn(modes,mode))return;
    const s=KZG.load(localStorage);
    if(KZG.setMode(s,mode))KZG.save(localStorage,s);
    const on=mode==='manual'||(mode==='auto'&&!desk);
    await window.__TAURI__.core.invoke('set_fishing',{on});
  }
  return {gifts,goals,modes,info,record,awarded,requirement,choose};
})();
if(typeof module!=='undefined')module.exports=KZBuddy;