// Painted enamel signs. The cream cut-outs and heavy brown line match the pets.
const KZGlyph=(()=>{
  const rim='#402c35',gold='#ffbd43',red='#fc7151',mint='#5acdad',cream='#fff3cf',sky='#71c2fb';
  const p=(d,color='none')=>'<path d="'+d+'" fill="'+color+'"/>';
  const dot=(cx,cy,r,color)=>'<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="'+color+'"/>';
  const star=(x,y)=>p('M'+x+' '+y+'l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z',gold);
  const wave=p('M2 25q4 5 9 0q5 5 10 0q5 5 9 0');
  const eye=dot(19,14,1,rim);
  const fish=p('M2 10l6 3Q18-1 30 15Q19 30 8 19L2 22l1-6Z',gold)+p('M19 8q-6 8 0 15')+dot(23,14,1,rim);
  const shapes={
    bond:p('M16 28Q0 17 3 9Q7 0 16 9Q25 0 29 9Q32 17 16 28Z','#ff897e')+dot(12,14,1,rim)+dot(20,14,1,rim)+p('M13 18q3 4 6 0'),
    streak:p('M15 2Q26 6 23 15L28 12Q33 30 16 30Q1 30 4 14L10 18Q9 9 15 2Z',red)+p('M16 15Q28 28 16 30Q6 28 16 15Z',gold),
    fish:p('M18 2l-4 9m-2 9-2 6')+p('M15 6C27 12 19 25 9 23Q2 14 15 6Z',cream)+p('M15 6q9 4 4 12L7 13Z',red)+wave,
    market:p('M8 10l4-7m11 7-4-7')+p('M4 12h24l-3 15H7Z',gold)+p('M3 10Q2 9 4 9h24q2 0 1 4l-1 1H4Z',cream)+p('M9 19l3 1q6-6 11 1-5 6-11 1l-3 1Z',mint),
    shop:p('M5 12h22v16H5Z',cream)+p('M10 28v-9h6v9m4-8h3')+p('M6 4h20l4 9q-3 7-9 1-5 6-10 0-6 6-9-1Z',red)+p('M13 4l-2 10q5 6 10 0L19 4Z',gold),
    book:p('M5 7Q5 3 9 3h17v25H8q-3 0-3-4Z',mint)+p('M6 25q0-3 3-3h18v6H9Z',cream)+p('M3 8h5m-5 5h5m-5 5h5')+p('M12 9l3 2q5-5 9 1-4 6-9 1l-3 2Z',gold),
    play:p('M16 11Q20-1 27 6M4 13Q9 6 16 10Q26 6 28 14L30 24Q27 31 21 23H11Q4 31 2 24Z',mint)+p('M7 17h6m-3-3v6')+dot(20,18,2,gold)+dot(25,14,2,red),
    map:p('M2 7l9-4 10 4 9-3v21l-9 4-10-4-9 4Z',cream)+p('M11 3v22m10-18v22')+p('M3 15l8-2 10 6 8-5v6l-8 5-10-6-8 2Z',sky)+p('M15 9l5 6m0-6-5 6'),
    clock:dot(16,17,12,cream)+p('M16 10v7l6 3M13 2h6m-3 0v3m9 3 2-2')+dot(16,17,2,red),
    moon:p('M20 3C-6-1-1 36 24 28Q29 25 29 20C17 26 8 8 20 3Z',gold)+star(24,4),
    target:dot(15,17,12,red)+dot(15,17,8,cream)+dot(15,17,3,red)+p('M15 17L28 4m-6 6V4l4-2v4h4l-3 4Z',mint),
    lock:p('M9 15V9C9 0 23 0 23 9V15',cream)+p('M5 12h22v15H5Z',gold)+dot(16,18,2,rim)+p('M16 19v4'),
    speed:p('M18 2L5 19h9l-1 11 15-18h-9l3-10Z',gold),
    power:fish+star(8,1),
    crown:p('M6 22L3 8l8 5 5-10 5 10 8-5-3 14Z',gold)+p('M6 22h20v5H6Z',red)+dot(16,17,2,cream),
    rare:p('M2 12L9 5h14l7 7-14 16Z',sky)+p('M2 12h28M9 5l7 23 7-23M10 12l6-7 6 7'),
    epic:dot(15,18,11,'#c794ee')+star(23,1)+p('M7 13l5-3'),
    upgrade:p('M3 17L16 3l13 14h-7v11H10V17Z',mint)+p('M15 21h8m-4-4v8'),
    sell:dot(16,16,11,gold)+p('M16 10l6 6-6 6-6-6Z',cream),
    rebuy:p('M4 14A12 12 0 0 1 25 8l3-3v10H18l3-3Q14 5 4 14Z',mint)+p('M28 18A12 12 0 0 1 7 24l-3 3V17h10l-3 3q7 7 17-2Z',gold),
    dbl:p('M2 10l5 2q8-9 15 1-7 8-15 1l-5 2Z',gold)+p('M10 20l5 2q8-9 15 1-7 8-15 1l-5 2Z',red),
    paw:dot(5,13,3,gold)+dot(12,7,3,gold)+dot(21,7,3,gold)+dot(27,14,3,gold)+p('M6 23Q16 6 26 23Q27 30 16 27Q4 30 6 23Z',red),
    water:p('M16 2Q1 20 8 26C18 35 35 24 16 2Z',sky)+p('M11 19q0 5 5 5'),
    eyes:p('M2 16Q16-5 30 16Q16 37 2 16Z',cream)+dot(16,16,7,mint)+dot(16,16,3,rim)+dot(18,13,1,cream),
    stand:dot(16,6,4,gold)+p('M3 8q13 12 26 0l-9 10 3 11-7-5-7 5 3-11Z',mint),
    hint:p('M11 23C11 17 5 18 6 11C7 0 25 0 26 11C27 18 21 17 21 23Z',gold)+p('M11 23h10v4H11Zm5 0v-9m-3-2 3 3 3-3',cream),
    try:p('M8 4l20 12L8 28Z',mint),
    keyboard:p('M5 6h22q3 0 3 4v15H2V10Q2 6 5 6Z',gold)+p('M7 11h2m4 0h2m4 0h2m4 0h.1M7 16h2m4 0h2m4 0h2m4 0h.1M11 21h10'),
    resize:p('M6 17V6h11M6 6l20 20m0-11v11H15',cream),
    dress:p('M9 4l-7 6 4 7 4-2v13h13V15l4 2 3-7-7-6Q16 12 9 4Z',mint)+star(16,10),
    sliders:p('M4 8h24M4 16h24M4 24h24')+dot(11,8,4,gold)+dot(22,16,4,mint)+dot(13,24,4,red),
    portrait:p('M4 13Q-1-2 11 6Q16 4 21 6Q34-2 28 13C37 33-4 32 4 13Z',gold)+dot(11,15,1.35,rim)+dot(21,15,1.35,rim)+p('M13 19q3 4 6 0',cream),
    reset:p('M6 10A12 12 0 1 1 5 21l5-1A7 7 0 1 0 11 12l4 3H3V4Z',mint),
    bare:dot(16,16,12,cream)+p('M8 24L24 8'),
    help:dot(16,16,13,cream)+p('M11 12c0-7 11-7 10 0q0 3-5 5v2m0 4v.6')
  };
  function icon(name,px=19){
    return '<svg style="vertical-align:middle;flex:none;pointer-events:none;width:'+px+'px;height:'+px+'px" aria-hidden="true" viewBox="0 0 32 32" stroke="'+rim+'" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">'+shapes[name]+'</svg>';
  }
  function paint(root=document){
    for(const el of root.querySelectorAll('[data-glyph]'))el.innerHTML=icon(el.dataset.glyph,Number(el.dataset.px)||19);
  }
  return {icon,paint};
})();
