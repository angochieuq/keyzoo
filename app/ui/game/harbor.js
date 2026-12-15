// Shared by the actual pond, the game panel and the pet at the keyboard.
const KZHarbor=(()=>{
  const byId=id=>KZG.PONDS.find(p=>p.id===id);
  const no=p=>String(p.tier+1).padStart(2,'0');
  function missing(s,p){
    const g=KZG.pondGate(s,p.id);
    return [g.okLv?'':'Cần cấp người chơi '+p.lv+' (đang '+s.level+')',g.okRod?'':'Cần câu cấp '+p.rod+' (đang '+s.rod+')',
      g.okDex?'':s.seen.length+'/'+p.dex+' loài'].filter(Boolean).join(' · ');
  }
  function regions({maps,visit,preview}){
    const el=document.createElement('dialog');
    el.className='destinations';el.setAttribute('aria-label','Đổi vùng câu');
    el.innerHTML='<div class="maphead">'+KZGlyph.icon('map',25)+'<strong>Đổi vùng</strong><span></span><button aria-label="Đóng" autofocus>×</button></div><div class="ports"></div>';
    const list=el.lastChild;
    let current='';
    function refresh(){
      const s=KZG.load(localStorage);
      const key=[s.level,s.rod,s.pond,s.seen.length].join('.');
      if(key===current)return;
      current=key;
      const focus=document.activeElement?.dataset?.destination;
      const y=list.scrollTop;
      el.querySelector('.maphead span').textContent='Cấp '+s.level+' · Cần câu cấp '+s.rod+' · '+s.seen.length+' loài';
      list.innerHTML=KZG.PONDS.map(p=>{
        const here=p.id===s.pond, req=missing(s,p),j=KZG.journal(s,p.id);
        return `<button data-destination="${p.id}" data-access="${here?'here':req?'locked':'open'}" aria-pressed="${here}">
          <img src="${maps}/${p.id}.webp" alt=""><span><b><em>${no(p)}</em> ${p.name}</b>
          <small>${req?KZGlyph.icon('lock',14)+' '+req:'Sổ vùng · '+j.caught+'/'+j.total+' loài'}</small></span>
          <strong>${here?'Đang câu':req?'Xem thử':'Đến câu'}</strong></button>`;
      }).join('');
      list.scrollTop=y;
      if(focus)list.querySelector('[data-destination="'+focus+'"]')?.focus({preventScroll:true});
    }
    el.querySelector('.maphead button').onclick=()=>el.close();
    el.onclick=e=>{
      if(e.target===el)return el.close();
      const id=e.target.closest('[data-destination]')?.dataset.destination;
      if(!id)return;
      const s=KZG.load(localStorage);
      el.close();
      if(!KZG.pondGate(s,id)?.open)return preview(byId(id));
      if(id!==s.pond&&KZG.setPond(s,id))KZG.save(localStorage,s);
      visit(byId(id));
    };
    addEventListener('storage',refresh);
    el.onclose=()=>{removeEventListener('storage',refresh);el.remove();};
    document.body.append(el);refresh();el.showModal();
    const here=list.querySelector('[aria-pressed=true]');
    if(here)list.scrollTop=Math.max(0,here.offsetTop-4);
  }

  // The rules have already paid these rewards. This effect never writes a save.
  const medal=`<svg viewBox="0 0 68 74" aria-hidden="true" stroke="#70431f" stroke-width="2.5" stroke-linejoin="round">
    <path d="M16 40 5 69l14-4 7 7 8-29 9 29 7-7 13 4-12-30" fill="#f46e4a"/>
    <circle cx="34" cy="33" r="30" fill="#e29524"/><circle cx="34" cy="30" r="28" fill="#ffda61"/>
    <path d="M12 27Q17 8 38 9" stroke="#fff6c4" stroke-linecap="round" stroke-width="4" fill="none"/>
    <path d="M34 10 40 23 55 25 44 36 47 50 34 43 21 50 24 36 13 25 28 23Z" fill="#fff6c5"/>
    <path d="M29 28v3m10-3v3m-8 4q3 4 6 0" stroke-linecap="round" fill="none"/></svg>`;
  let timer;
  function celebrate(award,where,go){
    if(!award)return;
    const {level,rod,coins,opened}=award;
    const region=byId(opened.at(-1)), tool=KZG.ROD[rod-1];
    const title=award.buddy?award.title:level?'Lên cấp '+level+'!':tool?'Cần cấp '+rod+'!':'Mở vùng '+no(region)+'!';
    const caption=award.buddy?award.detail:[level?'+'+coins.toLocaleString('vi-VN')+' xu':tool?.name,
      region?(opened.length>1?'Mở '+opened.length+' vùng':region.name):tool?'Giỏ '+tool.cap+' con':''].filter(Boolean).join(' · ');
    clearTimeout(timer);document.querySelector('.kz-award')?.remove();
    const el=document.createElement('div');el.className='kz-award '+where;el.setAttribute('role','status');
    const art=tool?'<img src="'+tool.img+'" alt="">':medal;
    el.innerHTML=`<div class="kz-medal">${art}</div><div class="kz-ribbon"><strong>${title}</strong><small>${caption}</small></div>`;
    if(region&&go){
      const b=document.createElement('button');b.textContent='Đổi vùng ›';b.onclick=()=>{el.remove();go();};
      el.append(b);
    }
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
      for(let i=0;i<28;i++){
        const chip=document.createElement('i'),angle=i*2.4,r=52+(i%7)*13;
        chip.style.cssText='--x:'+Math.cos(angle)*r+'px;--y:'+Math.sin(angle)*r*.62+'px;--delay:'+(i%6)*58+'ms';
        el.append(chip);
      }
    }
    document.body.append(el);
    timer=setTimeout(()=>el.remove(),4300);
  }
  return {regions,celebrate,missing,no};
})();
