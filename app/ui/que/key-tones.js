// Each key has a short contour. All oscillators stop on the audio clock, so
// a burst of real keystrokes cannot leave a queue of delayed notes behind.
const KeyTones=(()=>{
  const groups=[["Giọng vui",[["oo","Ớ ớ"],["meo","Meo meo"],["quack","Cạp cạp"],["pup","Gâu gâu"],["frog","Ộp ộp"],["chick","Chíp chíp"],["owl","Cú mèo"],["squeak","Chít chít"],["bot","Rô-bốt"],["alien","Người sao Hỏa"],["boo","Ma nhí"],["haha","Hí hí"]]],["Phím và nhạc cụ",[["kb","Bàn phím cơ"],["soft","Phím êm"],["wood","Gõ gỗ"],["type","Máy đánh chữ"],["marimba","Mộc cầm"],["kalimba","Kalimba"],["harp","Đàn hạc"],["glass","Chuông pha lê"]]],["Hiệu ứng",[["pop","Bong bóng"],["whip","Quất roi"],["boing","Lò xo"],["arcade","Điện tử 8-bit"],["rain","Giọt mưa"],["coin","Xu vàng"],["off","Tắt tiếng"]]]];
  const added=new Set(groups.flatMap(([,list])=>list.map(([id])=>id)).filter(id=>!['kb','oo','meo','pop','boing','whip','off'].includes(id)));
  const scale=[0,2,4,7,9,12,14,16];
  function play(ctx,kind,code){
    if(!ctx||!added.has(kind))return;
    const enter=code.endsWith('Enter'),big=enter||['Mouse','Space','Backspace'].includes(code);
    const seed=code.charCodeAt(code.length-1)||0;
    const p=big?.79:.942+(seed%9)*.016,t=ctx.currentTime;
    const note=big?261.63:329.63*2**(scale[seed%8]/12);
    function tone(wave,from,to,seconds,level,delay=0,peak=0,filter){
      const at=t+delay,end=at+seconds,o=ctx.createOscillator(),amp=ctx.createGain();
      o.type=wave;
      o.frequency.setValueAtTime(from,at);
      if(peak)o.frequency.exponentialRampToValueAtTime(peak,at+seconds*.31);
      o.frequency.exponentialRampToValueAtTime(to,end);
      amp.gain.setValueAtTime(.0001,at);
      amp.gain.linearRampToValueAtTime(level,at+Math.min(.008,.11*seconds));
      amp.gain.exponentialRampToValueAtTime(.0001,end);
      if(filter){
        const form=ctx.createBiquadFilter();form.type='bandpass';form.Q.value=filter[2]||3;
        form.frequency.setValueAtTime(filter[0],at);
        form.frequency.exponentialRampToValueAtTime(filter[1],end);
        o.connect(form).connect(amp);
      }else o.connect(amp);
      amp.connect(ctx.destination);o.start(at);o.stop(end+.003);
    }
    const chirp=(from,to,duration,peak,delay=0,level=.19)=>tone('sine',from*p,to*p,duration,level,delay,peak*p);
    const vowel=(a,b,peak,dur,lo,hi,delay=0)=>{
      tone('sawtooth',a*p,b*p,dur,.4,delay,peak*p,[lo,hi,2.7]);
      tone('triangle',a*p,b*p,dur,.114,delay,peak*p);
    };
    const ring=(partials,dur,gain=.118)=>{
      for(const [ratio,weight] of partials)tone('sine',note*ratio,note*ratio,dur/(1+.113*ratio),gain*weight);
    };
    switch(kind){
      case 'quack':vowel(285,152,312,.158,1540,710);chirp(462,276,.069,0,.018,.063);break;
      case 'pup':vowel(176,104,315,.201,922,424);vowel(285,164,342,.079,2113,1452,.009);break;
      case 'frog':vowel(123,83,167,.22,621,293);chirp(346,134,.151,420,.009,.094);break;
      case 'chick':chirp(1350,1820,.096,2540,0,.096);chirp(1840,1430,.073,2100,.061,.067);break;
      case 'owl':chirp(466,336,.323,590);chirp(895,675,.211,1105,.003,.048);break;
      case 'squeak':vowel(735,1495,1100,.117,1523,3472);break;
      case 'bot':tone('square',246*p,246*p,.062,.073);tone('square',480*p,480*p,.083,.051,.042);break;
      case 'alien':vowel(392,710,162,.165,818,2470);chirp(765,946,.172,241,.011,.094);break;
      case 'boo':vowel(277,218,634,.315,946,644);chirp(303,212,.336,635,.012,.077);break;
      case 'haha':vowel(472,661,857,.119,1422,2090);vowel(521,342,629,.106,1967,1110,.078);break;
      case 'soft':chirp(218,114,.085,0,0,.265);chirp(1015,425,.027,0,.005,.069);break;
      case 'wood':chirp(560,364,.109,0,0,.22);chirp(1642,1477,.041,0,0,.1);break;
      case 'type':
        tone('square',1895*p,720*p,.026,.084);
        tone('triangle',461*p,157*p,.073,.211,.01);
        tone('square',810*p,470*p,.034,.057,.058);
        if(enter)tone('sine',1770,1770,.48,.118,.087);
        break;
      case 'marimba':ring([[1,1],[4.02,.28],[9.1,.066]],.235,.205);break;
      case 'kalimba':ring([[1,1],[2.99,.29],[6.05,.163]],.38,.17);chirp(211,126,.033,0,0,.18);break;
      case 'harp':ring([[.5,1],[1,.63],[1.5,.38],[2,.112],[3,.08]],.485);break;
      case 'glass':ring([[2,1],[2.003,.33],[5.41,.17],[7.81,.082]],.595,.097);break;
      case 'arcade':tone('square',note,note,.078,.081);tone('square',note*1.5,note*1.5,.091,.062,.037);break;
      case 'rain':chirp(426,1690,.106,843,0,.133);chirp(693,2510,.063,0,.017,.045);break;
      case 'coin':tone('triangle',986*p,986*p,.096,.154);tone('triangle',1317*p,1317*p,.271,.155,.048);break;
    }
    if(enter&&kind!=='type')tone('sine',note*2,note*2,.19,.087,.092);
  }
  return {groups,added,play};
})();