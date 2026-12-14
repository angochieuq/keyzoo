// Illustrated in 3D once and used both as moving catches and as inventory icons.
// Fish face left. Species rows specify dorsal colour, fin colour, length, depth
// and the marking or fin profile. The remaining catches have their own meshes.
const Aquarium=(()=>{
  const T=THREE;
  const recipes=`
ro 788353 ff9637 90 48 bar
diec acbdc4 f0844c 88 51 scale
longtong 55cdcb ffce47 110 29 streak
chep f68428 e73f29 99 46 scale whisker
tre 444464 d38472 118 34 whisker
rophi 629b9f f4955b 96 55 bar comb
me 9bcae1 608ab1 108 46 scale
sac 6aa893 ffca5e 97 51 spots ribbon
linh a8c9d3 ffbe35 108 37 streak
keo 928456 8fc458 117 31 spots sail
bong b67943 d5a05e 102 34 bar
luon 9d693a ffd677 127 25 eel
chach d6ad63 99563a 113 29 spots whisker
tram 7f9955 ffdb80 107 43 scale
dieuhong fc736c f74b43 95 56 comb
muong 6ea6cb ffc553 117 29 scale
chay 77c2cd ef6b58 111 37 streak
loc 345e59 a5ae56 117 36 spots comb
taituong 7a788e ff9c55 81 65 bar ribbon
cavang ff9815 ff5d18 76 55 fantail
koi fff3d9 ff7936 100 46 koi whisker
ngan 90e5ee 70a5dd 125 38 scale ribbon
hoarong f63b24 ffc13e 109 43 dragon scale ribbon
tra 477c96 ffbc4d 112 40 whisker
basa 4b6aba e58561 109 44 whisker streak
dua 6ac0af fcc53f 113 39 whisker spots
ngat 4a546b cd807a 116 36 whisker eel
lang e2a429 f16e19 112 42 whisker
bonglau 577aae ffbd42 115 35 scale whisker
thatlat 8674a8 fdaf64 119 38 spots ribbon
hevang f9ba2c e64524 93 49 bar
cabong 8d7460 ebad5b 95 39 spots sail
chinh 385562 53b89c 128 23 eel
rong 37b48f ffda53 120 39 dragon eel
tyba 665248 b58757 111 35 spots sail
chuot 889eb9 e58748 89 41 whisker bar
phoi 8b8c6d 94cf87 111 39 spots ribbon
thantien 67d2de ffd882 72 61 bar sail ribbon
piranha 657796 ee3c27 89 54 teeth red
dia fcd135 4b86d9 71 64 streak comb
lahan f63b53 f584bf 91 54 spots hump
xiem 2655ce fa3c67 72 45 fantail ribbon
haituong 34544a ee4d29 116 43 scale comb
chinhdien 40365e 77ebff 126 27 eel electric
he ff751b f04217 89 49 clown
buom ffe239 28344d 78 57 bar
thiaxanh 2084fc fbd442 91 44 streak
bangchai 24c79f e63d90 99 38 streak
noc ffd240 f09427 76 63 spikes
duoigai 1363ef ffee38 90 52 tang
mo 27c7cc f176ab 95 54 scale
bohom f1be29 555232 83 55 spots box
hoangde 2879de fde342 86 58 ribbon streak
maotien ef593c ffe0b4 88 48 sail spikes clown
caech e48a22 e05028 86 57 spots lure
thu 4772ab 6ea5d8 116 37 bar
nuc 4e99ac e6cb4f 110 39 streak
chim 97c4cf 51749b 80 64 sail
hong ff6b75 d51647 99 48 comb
mu ab7457 e9ad4b 108 48 spots
bop 324754 76aa94 120 37 streak
chuon 29bede 65a5f7 107 34 wing
ngu 255194 ffd832 113 45 fork
heo 49add5 3487c1 100 41 dolphin
map 566ba2 7895c9 108 45 shark teeth
kiem 3975b7 55cbff 108 35 sword
co 273c7d 2b80e8 105 39 sword sail
dauhua 687794 88aabe 108 39 shark hammer
voi 5287dd 99c8f3 104 57 whale
caong 485499 779ad3 115 52 whale spots
trich 4662a0 fdd676 107 35 scale
tuyet 89b19b f5cb6f 107 44 spots
bon bf9462 d89a38 93 47 spots flat
hoi 69919a fa735a 110 41 red
hoivan 68a8c6 f685ae 107 44 rainbow
tam 688497 9dc1c4 118 34 spikes whisker
bangu 83ddfb 8caafd 105 43 ice scale
nguyetngu aea4ff 6872fc 76 64 sail
ho a7daef bfcaf4 133 21 eel comb
longdenxanh 153c69 30fff5 92 46 spots lure
lichbien 6d5651 d2bd75 124 25 eel spots
matquy aa332a eaa14e 95 55 spikes spots
rongla 69af43 ffae20 105 30 dragon wing
mattrang 83abda 567bbb 70 63 sail spots
mapvoi 2d5c93 6e90b2 118 46 spots shark
rangnanh 443b60 dc6141 96 48 teeth comb
yeutinh f9979d 966590 105 38 shark sword
mai d9e8f9 f25256 131 29 eel ribbon
longden 4c3158 fea43b 92 61 teeth lure
hoangu e5341c ffe04d 95 48 dragon fantail
baymau 3973b6 ff893d 80 35 fantail rainbow spots
liadong 16307d f52c42 82 45 streak veil fantail
bongtuong 9b713f 86a260 107 40 spots bar
cheplua ffbe24 e55d14 94 47 scale whisker veil ribbon
thanhngoc 2ebba3 dd77af 85 48 streak spots comb
senhong f589b5 bf2166 74 58 petal ribbon fantail
chot ebba5c 776857 111 32 whisker fork
caho 324c60 f29447 96 68 scale fork comb
thoi 868a58 57dcea 111 33 spots sail highEyes
samset 456443 e5cb61 125 37 teeth snout spots
mandarin ff832c 0b9fb4 79 48 maze sail
sanho 9137b8 fca048 87 57 maze antlers
nhong 5998a5 e0cb7b 121 31 teeth bar fork
phuongbien 1cbfc9 ff7726 103 48 wing ribbon veil dragon
tuyetdo 739dbb ef492f 108 42 spots comb
cucquang 5340a7 51efeb 102 45 ice veil aurora
denlong 638ec5 7deefa 77 60 streak flat teeth
tinhvan 302768 e666fe 100 52 veil spots lure aurora`;
  const book={};
  for(const row of recipes.trim().split('\n')){
    const [id,a,b,l,h,...flags]=row.split(' ');
    book[id]={a:parseInt(a,16),b:parseInt(b,16),l:l/100,h:h/100,flags};
  }
  function make(id,inspect=false){
    const root=new T.Group();
    if(id==='duoi'||id==='manta')return {root,tick:KZFish.ray(root,id),fullTurn:false};
    if(id==='ngua')return {root,tick:KZFish.seahorse(root),fullTurn:false};
    const tick=book[id]?KZFish.make(root,id,book[id],inspect):KZCatch.make(root,id,inspect);
    return {root,tick,fullTurn:true};
  }
  const horizontal=id=>Object.hasOwn(book,id)||['tep','tom','tomcang','tomtit'].includes(id);
  return {make,horizontal};
})();
