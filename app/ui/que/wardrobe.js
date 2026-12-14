// Headwear rests on the plane y=0. Glasses are centred on the eye line.
const Wardrobe=(()=>{
  const T=THREE,{group,ball,line,mesh,rounded,removeTree}=Plush;
  const ink=0x242035,navy=0x274469,red=0xe73737,green=0x458753,gold=0xffb633,
    pink=0xff6998,blue=0x41bde2,cream=0xfff2cf,white=0xfff9ef,brown=0x9d5231,teal=0x00958f;
  const rods=[[0xe69a37,teal],[0x492b37,0xe46d39],[0x23263e,0x57b7cb],[gold,0xb12346],
    [0x0eaf86,gold],[0xfe6645,0xfbb261],[0x72cefc,0xe3fbff],[0xb62523,0xfb9226],[0x4824bb,0x43dbfc],[0xe73915,0xffdb34]];
  const prizes={cap:'capdo',bow:'no',scarf:'khanquang',glasses:'kinhtron',flower:'flower',tie:'cavat',
    shades:'kinhram',headset:'tainghe',crown:'vuongmien'};
  function prop(kind,id,fit){
    const root=new T.Group();
    const b=(c,x,y,z,r,h=r,d=r,a=0)=>{const o=ball(root,c,[x,y,z],[r,h,d]);o.rotation.z=a;return o;};
    const rod=(c,r,h,x,y,z,top=r)=>mesh(root,new T.CylinderGeometry(top,r,h,40),c,x,y,z);
    const box=(c,w,h,d,x,y,z,r=.064)=>mesh(root,rounded(w,h,d,r),c,x,y,z);
    const rim=(c,r,w,x,y,z,flat=true)=>{
      const o=mesh(root,new T.TorusGeometry(r,w,10,46),c,x,y,z);
      if(flat)o.rotation.x=Math.PI/2;return o;
    };
    const string=(c,w,...p)=>line(root,c,p,w);
    const pair=[-1,1],pi=Math.PI;
    const round=(n,r,cb)=>{for(let i=0;i<n;i++){const a=i*pi*2/n;cb(r*Math.sin(a),r*Math.cos(a),i,a);}};
    // Sewn borders, polished fittings and cut silhouettes shared by the
    // wardrobe thumbnails and the fitted version on the pet.
    const alloy=new T.MeshStandardMaterial({color:0xeaa337,metalness:.29,roughness:.27});
    function pin(x,y,z,r,c,point=5){
      const shape=new T.Shape();
      for(let i=0;i<point*2;i++){
        const a=i*pi/point,k=i%2?.49*r:r;
        shape[i?'lineTo':'moveTo'](k*Math.sin(a),k*Math.cos(a));
      }
      shape.closePath();
      return plate(shape,c,x,y,z,.017,.01);
    }
    function plate(shape,c,x,y,z,d=.034,e=.012){
      return mesh(root,new T.ExtrudeGeometry(shape,{depth:d,bevelThickness:e,bevelSize:e,bevelSegments:3,curveSegments:15}),c,x,y,z);
    }
    function gem(x,y,z,r,c){
      rim(alloy,r,.017,x,y,z,false);
      mesh(root,new T.OctahedronGeometry(r*.966),new T.MeshStandardMaterial({color:c,roughness:.12,flatShading:true}),x,y,z+.011).scale.z=.532;
      b(cream,x-.24*r,y+.382*r,z+.486*r,.104*r);
    }
    function flower(x,y,z,r,c){
      round(5,r*.622,(u,v,i,a)=>b(c,x+u,y+v,z,r*.399,r*.556,r*.316,-a));
      b(gold,x,y,z+r*.311,r*.367);
      b(cream,x-r*.084,y+r*.086,z+r*.635,r*.091);
    }
    const medal=(x,y,z,c=gold)=>{
      b(c,x,y,z,.171,.171,.054);b(navy,x,y,z+.044,.139,.139,.028);
      rim(alloy,.142,.015,x,y,z+.056,false);
      if(id==='thuyentruong'){
        rim(cream,.035,.013,x,y+.071,z+.087,false);
        string(cream,.015,[x,y+.048,z+.08],[x,y-.089,z+.08]);
        string(cream,.015,[x-.084,y-.023,z+.08],[x,y-.081,z+.08],[x+.084,y-.023,z+.08]);
      }else pin(x,y,z+.076,.098,cream);
    };
    if(kind==='prize')id=prizes[id]||id;
    if(kind==='rods'){
      const [c,g]=rods[Number(id.slice(3))-1];
      rod(c,.046,2.39,0,.193,0,.018);
      for(let i=0;i<5;i++)rod(g,.056-.005*i,.069,0,-.334+.371*i,0);
      rod(ink,.066,.686,0,-.94,0);rod(g,.071,.068,0,-1.286,0);
      rim(g,.077,.022,.057,1.352,0,false);
      b(g,.179,-.669,0,.229,.226,.121);b(ink,.179,-.669,.093,.151,.151,.065);
      b(cream,.254,-.699,.17,.054);
      string(navy,.009,[.167,-.465,-.053],[.111,.43,0],[.11,1.316,0],[.631,.671,0]);
      b(g,.632,.665,0,.089,.151,.094);root.rotation.z=.762;
      return root;
    }
    switch(id){
      case 'sinhnhat':case 'phuthuy':case 'nonla': {
        const w=id==='phuthuy',n=id==='nonla',c=w?0x543582:n?0xf4bd62:blue;
        if(w)b(ink,0,0,0,.904,.086,.89);
        rod(c,n?.94:.491,n?.633:.942,0,n?.314:.455,0,.022);
        rim(n?brown:w?gold:pink,n?.899:.453,.043,0,.038,0);
        if(!n)b(w?gold:pink,0,.934,0,.113);
        if(w){
          rim(alloy,.86,.022,0,.022,0);
          rod(0x2f214d,.456,.119,0,.157,0,.397);
          gem(0,.167,.432,.084,0x73efea);
          pin(-.094,.475,.236,.072,gold);pin(.118,.336,.294,.044,cream,4);
        }
        if(!w&&!n)for(let i=0;i<4;i++)rim(i%2?cream:gold,.442-i*.091,.031,0,.112+i*.182,0);
        if(!n&&!w){
          for(let i=0;i<7;i++){
            const y=.177+i*.091;
            b(i%2?pink:cream,(i%2?.5:-.5)*(.45-y*.473),y,(.484-y*.487)*.91,.029);
          }
        }
        break;
      }
      case 'capdo':case 'mucoi':case 'taibeo':case 'baohiem':case 'len':case 'beret':case 'longtai':case 'thuyentruong':case 'noel':case 'cua':{
        const c=({mucoi:0x6e823e,taibeo:0x60a595,baohiem:gold,len:0xd85867,beret:0x913054,longtai:brown,thuyentruong:white})[id]||red;
        const cap=mesh(root,new T.SphereGeometry(1,48,24,0,2*pi,0,1.744),c,0,.092,0);
        cap.scale.set(.724,.486,.68);
        if(id==='cua')cap.scale.y=.46;
        const lining=rod(c,.709,.029,0,.011,0);
        lining.scale.z=.94;
        if(['capdo','taibeo','baohiem','mucoi','len','longtai'].includes(id)){
          round(id==='len'?16:6,1,(x,z)=>{
            const p=Array.from({length:9},(_,i)=>{
              const a=i*pi/18;
              return [.729*x*Math.sin(a),.093+.488*Math.cos(a),.688*z*Math.sin(a)];
            });
            const hard=id==='baohiem';
            string(hard?0xffda62:id==='len'?0xa72c51:id==='capdo'?0xb73133:0x45382b,hard?.032:id==='len'?.015:.009,...p);
          });
        }
        if(id==='beret'){cap.scale.set(.815,.294,.684);cap.rotation.z=.188;cap.position.y=.151;lining.visible=false;b(c,-.079,.396,0,.069);}
        if(id==='beret'){
          rim(navy,.652,.048,0,.024,0);
          string(gold,.021,[-.349,.063,.584],[-.427,.198,.596],[-.326,.287,.583]);
          pin(.279,.167,.662,.085,gold);
        }
        if(['mucoi','taibeo'].includes(id)){
          rod(c,1.025,.189,0,.004,0,.678);rim(brown,.674,.057,0,.176,0);
          rim(id==='mucoi'?0x415c38:0xbbe7d1,1.018,.027,0,-.083,0);
          round(13,.705,(x,z)=>b(alloy,x,.183,z,.023));
          if(id==='taibeo'){box(brown,.243,.143,.067,0,.217,.697,.024);pin(0,.217,.735,.049,cream,4);}
        }
        if(['capdo','thuyentruong','baohiem'].includes(id)){
          b(id==='thuyentruong'?navy:c,0,0,.611,.718,.072,.432);
          b(c,0,.573,0,.078,.049,.082);
          const bill=Array.from({length:17},(_,i)=>{
            const a=(i/16-.5)*2.48;
            return [.682*Math.sin(a),.033,.61+.412*Math.cos(a)];
          });
          string(id==='capdo'?0xffab92:alloy,.013,...bill);
          if(id==='thuyentruong'){
            rod(white,.708,.142,0,.235,0,.79);
            rim(alloy,.766,.016,0,.296,0);
            string(alloy,.028,[-.513,.101,.464],[0,.072,.719],[.513,.101,.464]);
          }
          if(id==='thuyentruong')rim(navy,.683,.084,0,.153,0);
        }
        if(['capdo','mucoi','thuyentruong','baohiem'].includes(id))medal(0,.262,id==='thuyentruong'?.741:.643,id==='baohiem'?blue:gold);
        if(['len','longtai','noel'].includes(id)){
          rim(cream,.681,.117,0,.117,0);
          round(28,.691,(x,z)=>b(id==='len'?0xfed6a2:white,x,.121,z,.091,.127,.091));
          if(id==='len'){
            b(cream,0,.64,0,.148);
            box(brown,.209,.135,.068,.216,.122,.719,.019);
            pin(.215,.12,.759,.046,gold);
          }
          if(id==='longtai')for(const s of pair)b(cream,s*.694,-.197,.044,.184,.34,.27);
          if(id==='noel')for(const s of pair)pin(s*.159,.367,.537,.063,cream,4);
          if(id==='longtai')for(const s of pair)b(brown,s*.69,-.165,0,.171,.358,.294);
          if(id==='noel'){
            string(red,.197,[0,.285,0],[.284,.53,0],[.559,.472,0],[.721,.236,.091]);
            b(cream,.776,.219,.121,.193);
          }
        }
        if(id==='cua'){
          string(ink,.022,[-.102,.209,.659],[0,.15,.689],[.102,.209,.659]);
          for(const s of pair){
            b(0xffaa87,.245*s,.171,.628,.096,.04,.019);
            b(cream,.155*s,.289,.566,.022);
          }
        }
        if(id==='cua')for(const s of pair){
          b(white,s*.257,.47,.288,.19);b(ink,s*.257,.47,.448,.1);
          b(cream,s*.22,.535,.535,.027);
          for(let i=0;i<3;i++)string(red,.047,[s*.47,.225-i*.057,.21],[s*.734,.212-i*.06,.261],[s*(.789-i*.033),.143-i*.085,.31]);
          b(red,s*.653,.371,.09,.151,.264,.174,-s*.456);b(red,s*.809,.349,.089,.107,.206,.129,-s*.899);
        }
        break;
      }
      case 'vonghoadau':case 'vonghoa':
        rim(green,.766,.052,0,0,0);
        round(13,.766,(x,z,i,a)=>{
          const leaf=b(0x659a3d,x*1.034,.009,z*1.01,.125,.057,.068,.54);
          leaf.rotation.y=a;
          flower(x,.102,z,.193,[white,red,pink][i%3]);
        });break;
      case 'flower':flower(0,0,0,.451,pink);break;
      case 'khanran':{
        // Wrap a woven check around a single band, including its side edges.
        const weave=document.createElement('canvas');weave.width=1024;weave.height=64;
        const ctx=weave.getContext('2d');
        ctx.fillStyle='#243655';ctx.fillRect(0,0,1024,64);
        ctx.fillStyle='#fff6dc8c';
        for(let i=0;i<32;i+=2)ctx.fillRect(i*32,0,32,64);
        ctx.fillRect(0,4,1024,28);
        ctx.fillStyle='#fff6dc';
        for(let i=0;i<32;i+=2)ctx.fillRect(i*32,4,32,28);
        ctx.fillStyle='#ce3845';ctx.fillRect(0,53,1024,6);
        const map=new T.CanvasTexture(weave);map.colorSpace=T.SRGBColorSpace;
        const cotton=new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.9});
        cotton.addEventListener('dispose',()=>map.dispose());
        mesh(root,new T.CylinderGeometry(.896,.943,.256,64,1,true),cotton,0,.066,0);
        rim(navy,.939,.025,0,-.062,0);rim(navy,.887,.027,0,.193,0);
        for(const s of pair)box(navy,.143,.361,.104,.713+s*.088,-.06,.507,.024).rotation.z=.365*s;
        break;
      }
      case 'tainghe':
        string(ink,.082,[-1,-.862,0],[-.901,-.184,0],[0,.18,0],[.901,-.184,0],[1,-.862,0]);
        string(blue,.025,[-1,-.82,.083],[-.894,-.194,.082],[0,.178,.082],[.894,-.194,.082],[1,-.82,.083]);
        for(const s of pair){
          const band=rim(0x91ffe1,.231,.023,s*1.267,-.819,.03,false);
          band.rotation.y=pi/2;
          b(navy,s*1.289,-.82,.025,.041,.192,.189);
          for(let i=-2;i<=2;i++)box(blue,.056,.155-.046*Math.abs(i),.023,s*1.322,-.821,.023+i*.047,.009);
          b(navy,s,-.832,0,.246,.341,.377);b(blue,s*1.065,-.818,.039,.245,.272,.326);}
        break;
      case 'daubep':
        rod(cream,.532,.38,0,.203,0);
        rim(red,.532,.028,0,.104,0);
        rim(cream,.545,.027,0,.033,0);
        for(let i=-3;i<=3;i++)string(0xf2dfc6,.017,[i*.129,.143,Math.sqrt(.289-(i*.129)**2)],[i*.145,.426,Math.sqrt(.289-(i*.145)**2)]);
        for(let i=-2;i<=2;i++)b(white,i*.234,.642-.054*i*i,0,.335,.35,.498);
        break;
      case 'caoboi':case 'cuopbien':case 'tophat':{
        const c=id==='caoboi'?brown:ink;
        b(c,0,0,0,1.019,.092,.762);
        rod(c,.636,id==='tophat'?.841:.479,0,id==='tophat'?.401:.234,0,id==='tophat'?.68:.539);
        rim(id==='cuopbien'?red:gold,.607,.061,0,.139,0);
        if(id!=='tophat')for(const s of pair)b(c,s*.682,.117,.044,.352,.094,.625,s*.672);
        if(id==='caoboi'){
          b(navy,0,.24,.624,.174,.174,.04);
          rim(alloy,.157,.016,0,.24,.656,false);
          pin(0,.243,.669,.126,alloy,6);
          for(const s of pair)for(let i=0;i<3;i++)b(cream,s*(.192+i*.09),.139,.61-i*.058,.022);
        }
        if(id==='cuopbien'){
          string(alloy,.031,[-.886,.212,.336],[-.474,.071,.641],[0,.041,.77],[.474,.071,.641],[.886,.212,.336]);
          for(const s of pair)string(cream,.021,[-.221,.289+s*.114,.62],[.221,.289-s*.114,.62]);
          b(white,0,.293,.648,.162,.147,.077);
          for(const s of pair)b(ink,s*.071,.292,.721,.037);
        }
        break;
      }
      case 'vuongmien':
        rod(alloy,.554,.209,0,.103,0,.626);
        rim(gold,.573,.034,0,.022,0);rim(0xffed9f,.609,.026,0,.194,0);
        round(8,.563,(x,z,i,a)=>{
          const shape=new T.Shape();
          shape.moveTo(-.246,.153);shape.quadraticCurveTo(-.08,.226,0,.568);shape.quadraticCurveTo(.08,.226,.246,.153);
          const tooth=plate(shape,alloy,x,0,z,.043,.016);
          tooth.rotation.y=a;
          b(cream,x,.597,z,.059);
          const stone=mesh(root,new T.OctahedronGeometry(.106),i%2?blue:red,x*1.173,.182,z*1.173);
          stone.scale.y=1.38;stone.rotation.y=a;
          b(white,x*1.222-.017,.23,z*1.222,.016);
        });break;
      case 'kinhram':case 'kinhtron':case 'kinhboi':case 'kinhtim':case 'matna':case 'bitmat':{
        const c=({kinhboi:blue,matna:teal,kinhtim:0xe72650})[id]||ink;
        const opaque=id==='kinhram'||id==='kinhtim';
        const lens=new T.MeshStandardMaterial({color:id==='kinhtim'?0xd71d65:opaque?0x2b375c:0x69dced,transparent:true,
          depthWrite:false,opacity:opaque?.918:id==='kinhtron'?.127:.256,roughness:.1});
        for(const s of pair){
          const x=s*.45;
          if(id==='bitmat'){
            if(s<0)continue;
            const patch=new T.Shape();
            patch.moveTo(-.31,.142);patch.quadraticCurveTo(0,.303,.313,.159);
            patch.bezierCurveTo(.356,-.429,-.362,-.438,-.31,.142);
            plate(patch,navy,x,0,0,.06,.026);
            pin(x,-.022,.101,.133,alloy);
            for(let i=-2;i<=2;i++)b(cream,x+i*.093,.171-.013*i*i,.085,.02,.008,.009);
          }else{
            const shape=new T.Shape();
            if(id==='kinhtim'){
              shape.moveTo(0,-.308);
              shape.bezierCurveTo(-.749,.096,-.209,.456,0,.152);
              shape.bezierCurveTo(.209,.456,.749,.096,0,-.308);
            }else if(id==='kinhtron')shape.absarc(0,0,.306,0,2*pi);
            else{
              const rx=id==='matna'?.387:.351,ry=id==='kinhboi'?.209:.25;
              shape.moveTo(-rx,.09);
              shape.quadraticCurveTo(-rx,ry,-.21,ry);
              shape.quadraticCurveTo(0,ry+.026,rx-.059,ry);
              shape.quadraticCurveTo(rx+.022,ry,rx,.073);
              shape.bezierCurveTo(rx-.017,-ry-.022,.201,-ry,-.056,-ry);
              shape.quadraticCurveTo(-rx,-ry,-rx,.09);
            }
            const curve=shape.getPoints(16).map(p=>[x+p.x*s,p.y,.014]);
            string(c,id==='kinhtron'?.028:.045,...curve);
            if(id==='kinhboi'||id==='matna')string(cream,.021,...curve.map(([x,y,z])=>[x,y,z+.037]));
            const glass=plate(shape,lens,x,0,0,.02,.002);glass.scale.x=s;
            b(white,x-.131,.102,.044,.022,.079,.012,-.59);
            b(white,x-.068,.151,.044,.014,.039,.009,-.59);
            b(alloy,s*.795,.059,.071,.033);
            string(c,.034,[s*.771,.057,.015],[s*.936,.029,-.248],[s,-.051,-1.14]);
          }
        }
        if(id==='bitmat')string(ink,.044,[-.931,.382,-.61],[-.44,.338,-.033],[.488,.025,0],[.977,-.076,-.59]);
        else string(id==='kinhtron'?alloy:c,.033,[-.134,.016,.04],[0,.063,.071],[.134,.016,.04]);
        if(id==='matna'){
          string(gold,.062,[.717,.021,-.123],[.884,.252,-.199],[.895,.756,-.175]);
          rod(0xff563e,.081,.142,.895,.768,-.175);rim(ink,.066,.015,.895,.83,-.175);
          box(teal,.228,.161,.084,0,-.186,.022,.036);
        }
        break;
      }
      case 'monocle':
        rim(alloy,.285,.036,.45,0,0,false);
        b(new T.MeshStandardMaterial({color:0x45dfec,opacity:.171,transparent:true,roughness:.121}),.45,0,0,.279,.279,.036);
        b(white,.339,.094,.045,.022,.089,.008,-.59);
        for(let i=0;i<8;i++)rim(alloy,.036,.009,.712+.151*Math.sin(i*.28),-.101-i*.055,-i*.016,false).scale.x=i%2?.56:1;
        gem(.852,-.536,-.1,.047,teal);break;
      case 'sprout':
        string(0x417744,.044,[0,-.12,0],[.048,.16,0],[0,.34,0]);
        for(const side of pair){
          b(side>0?0xa7da41:0x62c944,side*.202,.39,.016,.275,.127,.076,side*.52);
          string(green,.019,[0,.288,.064],[side*.22,.406,.085]);
          for(let j=0;j<3;j++)string(0x558d49,.008,[side*(.095+j*.056),.337+j*.027,.089],[side*(.123+j*.057),.421+j*.033,.087]);
        }
        break;
      case 'buddyStar':
        for(const side of pair)box(teal,.161,.293,.068,.113*side,.125,0,.026).rotation.z=-side*.53;
        b(cream,0,-.073,.041,.23,.23,.058);
        for(const s of pair)b(gold,s*.097,.173,.042,.033);
        rim(gold,.211,.029,0,-.073,.084,false);
        b(navy,0,-.073,.093,.197,.197,.031);
        pin(0,-.073,.128,.151,gold);
        break;
      case 'pen':
        rod(gold,.061,.786,0,.243,0);
        rod(cream,.061,.17,0,.718,0,.006);rim(ink,.065,.015,0,.616,0);
        rod(pink,.063,.118,0,-.124,0);
        rod(alloy,.068,.097,0,-.038,0);rod(ink,.019,.048,0,.792,0,.003);
        string(cream,.009,[-.033,.011,.054],[-.033,.573,.054]);
        root.rotation.z=-.39;break;
      case 'badge':
        string(navy,.027,[-.426,.146,-.251],[0,.125,0],[.426,.146,-.251]);
        box(white,.48,.32,.065,0,0,0,.026);
        box(teal,.477,.059,.022,0,.113,.04,.009);
        box(alloy,.089,.109,.028,0,.186,.014,.011);
        b(cream,0,.174,.033,.019);
        b(blue,-.12,.021,.046,.067,.067,.024);
        for(const s of pair)box(navy,.158,.027,.024,.084,.045*s,.037,.009);break;
      case 'whistle':
        b(blue,-.096,0,0,.116);box(blue,.31,.092,.109,.075,.02,0,.027);
        b(navy,-.096,0,.101,.04,.04,.018);
        rim(alloy,.081,.012,-.096,0,.082,false);
        rim(alloy,.057,.014,-.243,.014,0,false);box(navy,.057,.035,.083,.187,.052,0,.009);break;
      case 'khautrang':{
        // Anchor the pleats, piping and elastic to the same curved panel.
        const {surface=(x,y)=>-.23*x*x-.19*y*y,w=1,h=1,mouthY=-.32,eyeY=0}=fit||{};
        const y0=Math.max(-.451,Math.min(eyeY-.392,mouthY)),width=w*.452;
        const panel=(u,v,lift=0)=>{
          const x=width*u*(1-.046*v*v);
          const y=y0+.056*u*u+.206*h*v*(1-.081*u*u);
          return [x,y,surface(x,y)+.049+.009*Math.cos(v*3*pi)+lift];
        };
        const fabric=mesh(root,new T.PlaneGeometry(1,1,36,32),0x89dafa);
        const pos=fabric.geometry.attributes.position;
        for(let i=0;i<pos.count;i++)pos.setXYZ(i,...panel(pos.getX(i)*2,pos.getY(i)*2));
        fabric.geometry.computeVertexNormals();
        const row=fn=>Array.from({length:23},(_,i)=>fn(i/11-1));
        for(const v of [-.66,0,.66])string(0x388fbd,.009,...row(u=>panel(.935*u,v,.003)));
        for(const s of pair){
          string(white,.019,...row(u=>panel(u,s)));
          string(white,.015,...row(v=>panel(s,v)));
          for(const v of [-.72,.72]){
            const cord=Array.from({length:14},(_,i)=>{
              const t=i/13,[x0,y1]=panel(s,v),x=x0*(1-t)+s*w*.933*t,y=y1*(1-t)+(eyeY-.157+v*.102)*t;
              return [x,y,surface(x,y)+.035*(1-t)+.016-.057*t**12];
            });
            string(navy,.014,...cord);
          }
        }
        break;
      }
      case 'rau':{
        const {surface=(x,y)=>-.24*x*x,mouthY=-.32,w=1}=fit||{};
        for(const s of pair){
          const guide=[[0,.047],[.128,.066],[.276,.028],[.378,.041],[.45,.128]].map(([u,v])=>{
            const x=u*w*s,y=mouthY+v;
            return [x,y,surface(x,y)+.023];
          });
          Plush.coat(root,Plush.sweep(guide,v=>[.016+.053*Math.sin(pi*(v**.58)),.012+.033*Math.sin(pi*v)]),
            ()=>Plush.color(ink),{cols:16,rows:26});
        }
        break;
      }
      case 'khanquang':case 'chuong':case 'no':case 'cavat':case 'ngoctrai':case 'huychuong':case 'gem':{
        if(id==='ngoctrai')round(21,.778,(x,z,i)=>b(i%2?cream:white,x,.02,z,.131));
        else rim(id==='gem'?gold:id==='huychuong'?navy:red,.735,id==='khanquang'?.161:.073,0,0,0);
        if(id==='ngoctrai'){
          for(let i=0;i<7;i++)b(alloy,(i-3)*.118,-.036,.791-.016*(i-3)**2,.036);
          gem(0,-.138,.872,.119,0x40aabb);
        }
        if(id==='khanquang')for(const s of pair){
          const scarf=group(root,s*.323,-.296,.776);
          scarf.rotation.z=.391*s;
          mesh(scarf,rounded(.271,.601,.12,.052),red);
          for(let i=0;i<2;i++)mesh(scarf,rounded(.277,.033,.128,.012),cream,0,-.13-i*.074,0);
          for(let i=-2;i<=2;i++)ball(scarf,gold,[.048*i,-.316,0],[.017,.06,.017]);
        }
        if(id==='chuong'){b(alloy,0,-.136,.819,.213);string(ink,.014,[0,-.194,1.032],[0,-.291,.976],[0,-.336,.892]);b(ink,0,-.211,1.012,.046);rim(gold,.21,.025,0,-.126,.82);}
        if(id==='no'){
          for(const s of pair)b(red,.247*s,-.051,.814,.215,.19,.117,.227*s);
          b(0xbf1930,0,-.052,.923,.137);
          for(const s of pair)string(0xb11c3c,.014,[s*.127,-.05,.926],[s*.291,-.029,.941],[s*.373,.006,.899]);
          gem(0,-.046,1.047,.073,0xeb5366);
        }
        if(id==='cavat'){
          const tie=new T.Shape();
          tie.moveTo(-.066,0);tie.lineTo(-.138,-.42);tie.lineTo(0,-.573);tie.lineTo(.138,-.42);tie.lineTo(.066,0);
          plate(tie,red,0,-.05,.812);box(0xad1d3c,.224,.163,.144,0,-.053,.852,.047);
          for(let i=0;i<3;i++)box(i===1?gold:cream,.17+i*.029,.038,.019,0,-.19-i*.103,.866,.007).rotation.z=.42;
        }
        if(id==='gem')mesh(root,new T.OctahedronGeometry(.262),blue,0,-.179,.843);
        if(id==='huychuong'){
          for(const s of pair)box(red,.073,.186,.043,s*.062,-.012,.841,.016).rotation.z=.46*s;
          medal(0,-.16,.828);
        }
        break;
      }
      case 'aochoang':case 'aomua':{
        const rain=id==='aomua',trim=rain?0xed8720:alloy;
        const fabric=new T.MeshStandardMaterial({color:rain?gold:0x9b1546,side:T.DoubleSide,roughness:rain?.323:.826});
        const drape=(u,v)=>{
          const a=(u-.5)*4.54,w=.688+v*.731+.064*v*Math.cos(a*12);
          return [w*Math.sin(a),.501-v*(1.123+.068*Math.cos(a*6)),.107-w*.625*Math.cos(a)];
        };
        const cloth=mesh(root,new T.PlaneGeometry(1,1,64,12),fabric);
        const pos=cloth.geometry.attributes.position;
        for(let i=0;i<pos.count;i++)pos.setXYZ(i,...drape(pos.getX(i)+.5,.5-pos.getY(i)));
        cloth.geometry.computeVertexNormals();cloth.geometry.computeBoundingSphere();
        for(const v of [.896,.996])string(trim,.022,...Array.from({length:63},(_,i)=>drape(i/62,v)));
        for(const u of [0,1])string(trim,.029,...Array.from({length:12},(_,i)=>drape(u,i/11)));
        rim(cream,.649,.079,0,.512,0);
        for(const s of pair)b(trim,s*.183,.478,.654,.063);
        break;
      }
      case 'balo':
        box(0x7d4329,1.42,1.389,.704,0,0,0,.186);
        box(brown,1.337,1.269,.39,0,.026,.256,.174);
        box(0xd6924f,1.397,.522,.258,0,.376,.391,.115);
        box(0xaf6238,1.094,.456,.26,0,-.284,.45,.077);
        string(brown,.061,[-.221,.626,0],[-.184,.843,0],[.184,.843,0],[.221,.626,0]);
        for(const s of pair){
          box(0x613a31,.132,.621,.092,s*.411,.19,.55,.033);
          box(alloy,.198,.191,.094,s*.411,.093,.621,.027);
          box(brown,.112,.093,.026,s*.411,.094,.679,.01);
          box(brown,.226,.581,.47,s*.734,-.264,.046,.083);
          box(0xd6924f,.251,.107,.501,s*.742,-.036,.046,.043);
          string(0x80442c,.056,[.488*s,.558,-.284],[.568*s,.22,-.589],[.486*s,-.5,-.344]);
        }
        box(gold,.954,.033,.025,0,-.183,.58,.011);
        gem(0,.394,.526,.082,teal);break;
      case 'binhoxy':
        for(const s of pair){
          const x=.276*s;
          rod(blue,.247,1.12,x,0,0);
          for(const k of pair)b(blue,x,k*.556,0,.246,.193,.247);
          rod(ink,.131,.139,x,.736,0);
          rod(alloy,.097,.081,x,.832,0);
          for(const k of pair)rim(navy,.241,.037,x,.315*k,0);
          box(cream,.244,.372,.063,x,0,.222,.029);
          pin(x,0,.256,.091,teal,4);
        }
        string(ink,.043,[.269,.803,0],[.649,.693,.105],[.649,.063,.32],[.563,-.445,.334]);
        rim(alloy,.113,.016,.563,-.468,.33,false);
        string(ink,.012,[.563,-.468,.371],[.601,-.401,.371]);
        b(white,.563,-.468,.336,.102,.102,.028);break;
      case 'mairua':{
        b(0x1c5438,0,0,0,1.03,.87,.426);
        const edge=rim(0xd4aa55,1.009,.054,0,0,0,false);edge.scale.y=.833;
        for(let i=-1;i<6;i++){
          const a=i*pi/3,x=i<0?0:.59*Math.sin(a),y=i<0?0:.489*Math.cos(a);
          const tile=mesh(root,new T.CylinderGeometry(.296,.347,.148,6),i<0?0x549b50:i%2?0x3d8742:0x39724f,x,y,i<0?.396:.317);
          tile.rotation.x=pi/2;
          if(i>=0)tile.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(-Math.cos(a),Math.sin(a),0),.331));
        }
        break;
      }
      case 'canhthien':
        for(const s of pair){
          for(let i=0;i<6;i++){
            const feather=new T.Shape();
            feather.moveTo(0,0);feather.bezierCurveTo(.125,.234,.47,.472,1.38,.624);
            feather.bezierCurveTo(1.149,.179,.724,-.233,.026,-.067);
            const item=plate(feather,i%2?0xf9e4bb:cream,s*.491,.019-.097*i,.079*i,.071,.026);
            item.scale.x=s*(1.12-.083*i);item.rotation.z=s*(.34-.175*i);
          }
          for(let i=0;i<4;i++)b(white,s*(.629+i*.111),.082-i*.138,.492,.284,.113,.064,.36*s);
          gem(s*.62,-.103,.568,.124,0x74ceff);
        }
        break;
      case 'phao':
        rod(ink,.036,1.82,0,0,0);b(red,0,.15,0,.273,.461,.273);b(cream,0,-.162,0,.271,.298,.274);break;
      case 'luoi':case 'thia':
        rim(navy,.093,.034,0,.643,0,false);
        string(navy,.056,[0,.589,0],[0,-.386,0],[.27,-.493,0],[.387,-.203,0]);rod(navy,.088,.271,.379,-.145,0,.003);
        if(id==='thia')b(gold,0,.279,0,.212,.386,.098,.282);break;
      case 'gio':case 'xo':case 'plant':
        rod(id==='xo'?blue:brown,.464,.917,0,0,0,.654);
        rim(cream,.634,.039,0,.469,0);b(id==='xo'?teal:ink,0,.461,0,.624,.023,.624);
        if(id==='gio')for(let i=0;i<7;i++)rim(0xe6a85a,.478+.023*i,.052,0,-.388+.126*i,0);
        if(id==='plant')for(let i=-2;i<=2;i++)b(i%2?green:teal,i*.208,.89-.057*i*i,0,.156,.533,.152,-i*.563);
        else string(id==='xo'?navy:brown,.052,[-.61,.329,0],[-.482,.912,0],[0,1.101,0],[.489,.912,0],[.61,.329,0]);break;
      case 'ghenhua':
        box(red,1.2,.188,1.017,0,.386,0);
        for(const s of pair)for(const d of pair)box(red,.168,.982,.193,.511*s,-.123,.414*d).rotation.z=.092*s;
        break;
      case 'hop':case 'thung':
        box(id==='hop'?teal:blue,1.58,1.07,1,0,0,0,.138);box(white,1.66,.285,1.043,0,.42,0);
        box(gold,.225,.237,.114,0,.302,.554);
        string(navy,.076,[-.292,.54,0],[-.232,.771,0],[.242,.771,0],[.292,.54,0]);break;
      case 'vot':
        rim(teal,.473,.06,0,.33,0,false);rod(brown,.057,.947,0,-.57,0);
        for(let i=-2;i<=2;i++)for(const a of [0,pi*.5]){
          const d=.144*i;box(blue,.023,2*Math.sqrt(.22-d*d),.033,d*Math.cos(a),.33+d*Math.sin(a),0,.009).rotation.z=a;
        }
        root.rotation.z=.532;break;
      case 'giun':
        string(pink,.138,[-.673,.19,0],[-.478,-.26,0],[0,.274,0],[.378,-.197,0],[.713,.044,0]);
        b(red,-.65,.196,0,.156);b(ink,-.708,.251,.122,.036);break;
      case 'cam':case 'banhmi':
        for(let i=0;i<8;i++){
          const x=.516*Math.cos(i*2.39),y=.371*Math.sin(i*3.69),z=i*.021;
          if(id==='cam')b(i%2?brown:0xe0993c,x,y,z,.187);
          else box(i%2?0xe5a252:cream,.317,.309,.286,x,y,z).rotation.z=i*.714;
        }break;
      case 'tom':case 'cacon':case 'nhai':case 'mino':case 'vang':{
        const bait=Aquarium.make(({tom:'tep',cacon:'longtong',nhai:'ech',mino:'he',vang:'cavang'})[id],true);
        if(['mino','vang','cacon'].includes(id)){
          bait.root.scale.setScalar(1.78);
          bait.root.position.x=-.82;
        }
        root.add(bait.root);
        if(id==='mino'||id==='vang')rim(gold,.124,.036,-.881,.047,0,false);
        break;
      }
      case 'chauchau':case 'de':{
        const c=id==='de'?brown:green;
        b(c,0,0,0,.624,.24,.23);b(c,-.483,.167,0,.226);b(ink,-.536,.236,.172,.061);
        for(const s of pair){
          string(c,.054,[-.226,-.073,.169*s],[.294,.247,.212*s],[.386,-.397,.243*s],[.671,-.414,.31*s]);
          string(ink,.021,[-.514,.28,0],[-.629,.471,.085*s],[-.928,.532+.1*s,.224*s]);
        }break;
      }
      case 'trophy':
        b(gold,0,.299,0,.454,.524,.465);rim(gold,.419,.064,0,.543,0);
        for(const s of pair)rim(gold,.215,.054,.448*s,.241,0,false);
        rod(gold,.115,.594,0,-.359,0);box(brown,.846,.208,.629,0,-.641,0);break;
      case 'sun':
        b(gold,0,0,0,.397);round(9,.607,(x,y,i,a)=>b(gold,x,y,0,.064,.141,.054,-a));break;
      case 'cloud':case 'fog':case 'rain':case 'storm':
        for(let i=-1;i<=1;i++)b(id==='storm'?navy:0x8fb7d3,i*.426,.24-.14*i*i,.051*i,.412);
        if(id==='fog')for(const s of pair)box(blue,1.378,.097,.11,.113*s,-.466+.121*s,0,.046);
        if(id==='rain')for(let i=-2;i<=2;i++)b(blue,i*.284,-.538+.113*(i%2),0,.071,.155,.073,-.316);
        if(id==='storm')string(gold,.099,[.136,.072,.418],[-.131,-.293,.391],[.158,-.317,.391],[-.133,-.759,.38]);
        break;
      case 'egg':
        b(0xffdc8e,0,-.044,0,.553,.69,.536);
        b(0xffda88,0,.233,0,.477,.536,.454);
        for(let i=-1;i<=1;i++){
          b(teal,i*.296,.156-.111*i,.502-.058*i*i,.088,.092,.049);
          b(red,i*.339,-.273-.129*i,.497-.091*i*i,.084,.092,.051);
        }break;
      case 'apple':
        for(const s of pair)b(red,s*.155,0,0,.381,.477,.462,-s*.196);
        string(brown,.047,[0,.376,0],[.03,.546,0],[.123,.738,0]);
        b(green,-.17,.574,0,.246,.111,.132,-.402);break;
      case 'carrot':
        rod(0xff7316,.043,1.143,0,0,0,.294);
        for(let i=-1;i<=1;i++)b(green,.146*i,.742,0,.093,.286,.139,-i*.63);
        for(let i=0;i<3;i++)b(gold,-.089,.426-i*.186,.207-i*.026,.092,.026,.026);
        root.rotation.z=-.579;break;
      case 'cookie':
        b(0xe9a15d,0,0,0,.569,.576,.166);
        for(let i=0;i<12;i++)b(brown,.4*Math.sin(i*2.37),.377*Math.cos(i*3.62),.13,.071,.064,.044);
        break;
      case 'market':
        for(let i=-1;i<=1;i++){
          const h=.747+.343*i;
          box(i===1?teal:blue,.34,h,.341,i*.416,h/2,0);
        }
        string(gold,.066,[-.671,.721,0],[-.349,.967,0],[.049,.96,0],[.587,1.476,0]);
        box(gold,.395,.115,.121,.453,1.461,0,.045);box(gold,.115,.383,.121,.585,1.313,0,.045);
        break;
      case 'shop':
        box(cream,1.221,1.114,.722,0,0,0);
        box(brown,.456,.637,.111,.154,-.212,.357);
        for(let i=-2;i<=2;i++){
          const c=i%2?white:red;
          box(c,.311,.178,1.006,.302*i,.474,0).rotation.x=.271;
          b(c,.302*i,.31,.451,.161,.149,.101);
        }break;
      case 'book':
        for(const s of pair){
          box(teal,.827,1.181,.17,s*.414,0,0).rotation.y=-s*.139;
          box(cream,.753,1.063,.131,s*.395,0,.096).rotation.y=-s*.139;
          for(let i=-1;i<=1;i++)box(brown,.485,.046,.06,.395*s,.224*i,.173,.022).rotation.y=-s*.139;
        }break;
      case 'pad':
        box(navy,1.671,.791,.47,0,0,0,.224);
        for(const s of pair)b(navy,s*.626,-.111,0,.268,.513,.24,s*.43);
        box(cream,.412,.135,.103,-.432,0,.264,.042);box(cream,.135,.412,.103,-.432,0,.264,.042);
        b(red,.326,-.078,.247,.104);b(gold,.554,.034,.247,.108);
        break;
      case 'keyboard':
        box(teal,1.72,.861,.231,0,0,0,.103);
        for(let i=0;i<6;i++)for(let j=0;j<3;j++)box(i===5?gold:white,.217,.2,.131,(i-2.5)*.261,(j-1)*.249,.152,.044);
        break;
      default:throw Error('Unknown item '+kind+' '+id);
    }
    return root;
  }
  // The same resolved outfit is used for the canvas and WebGL views.
  // Nothing here mutates the tackle or the player's inventory.
  function expressions(model,mood){
    if(model.mood===mood)return;
    model.mood=mood;
    const upset=mood==='angry'||mood==='wet';
    if(model.builtIn.expression)model.builtIn.expression.visible=!upset;
    model.emotes?.forEach(removeTree);
    const emotes=model.emotes=[];
    const pose=model.basePose??=model.pose;
    if(!mood){
      model.pose=p=>pose({...p,covered:model.outfitSlots?.face==='khautrang'});
      return;
    }
    const replace=upset||['heart','star','wide','cross','blank','ko','blep','dizzy','sparkle','pixel'].includes(mood);
    for(const [index,eye] of model.eyes.entries()){
      const s=index?1:-1,detail=group(eye.closed.parent);
      emotes.push(detail);
      if(replace)eye.paint(detail,c=>{
        c.scale(s,1);
        InkIdentity.draw(c,model.office.id,{mood}).eye(s,0,0);
      });
    }
    model.pose=p=>{
      const rest=p.joy<.45||!p.joy||!!model.reaction&&(replace||upset);
      const reacting=rest&&upset;
      pose({...p,faceMood:rest?mood:'',covered:model.outfitSlots?.face==='khautrang',
        blink:reacting?0:p.blink,joy:reacting?0:rest&&mood==='happy'?.71:p.joy,
        sleep:reacting?0:rest&&mood==='tired'?1:p.sleep,surprise:reacting?0:rest&&mood==='wide'?.73:p.surprise});
      model.eyes.forEach((obj,i)=>{
        const open=obj.open||obj.eye;
        if(mood==='dizzy')emotes[i].children[0].material.map.rotation=p.time*2.8;
        if(model.reaction&&replace){obj.closed.visible=false;open.visible=true;}
        emotes[i].visible=rest&&open.visible;
        if(!rest)return;
        if(mood==='happy'||mood==='wink'&&!i||mood==='cool'){
          open.visible=false;obj.closed.visible=true;
          obj.lid.material.map.rotation=mood==='cool'?(i?-.24:.24):0;
        }else if(replace)open.visible=false;
      });
    };
  }
  function officeLook(model,signs){
    model.signs?.forEach(removeTree);
    model.signs=[];
    const {id,gender}=model.office;
    for(const [i,name] of signs.entries()){
      const plate=document.createElement('canvas');plate.width=plate.height=160;
      const c=plate.getContext('2d');c.translate(80,80);c.scale(3,3);
      const stamp=InkIdentity.draw(c,id,{gender}).tools[name];
      if(!stamp)continue;
      stamp();
      const tex=new T.CanvasTexture(plate);tex.colorSpace=T.SRGBColorSpace;
      const mat=new T.SpriteMaterial({map:tex,transparent:true,depthWrite:false});
      mat.addEventListener('dispose',()=>tex.dispose());
      const sign=new T.Sprite(mat);
      sign.position.set(model.fit.w+.49,model.head.position.y+.24-i*.88,.36);
      const charm=KZG.CHARMS.find(a=>a.id===name);
      sign.scale.setScalar(charm?.secret?1.16:charm?.98:.86);
      if(charm){
        sign.position.x+=charm.secret?.217:.095;
        const y=sign.position.y;
        let last=-1;
        sign.userData.update=now=>{
          if(now-last<.066)return;
          last=now;
          sign.position.y=y+(charm.secret?.104:.047)*Math.sin(2*now);
          c.clearRect(-28,-28,56,56);
          KZCharms.draw(c,name,now);
          tex.needsUpdate=true;
        };
      }
      model.torso.add(sign);model.signs.push(sign);
    }
  }
  function react(model,face){
    model.signs?.forEach(o=>o.userData.update?.(performance.now()*.001));
    const mood=KZStyle.reactions[face]||'';
    if(mood===model.reaction)return;
    model.reaction=mood;
    expressions(model,mood||model.restMood);
    if(model.office?.id==='aq')model.builtIn.face.visible=!mood&&model.allowShades;
  }
  function wear(model,worn={}){
    const look=model.office?KZStyle.resolve(worn,KZStyle.read(model.office.id)):{wear:worn,mood:'',signs:[]};
    const key=JSON.stringify(look);
    if(model.outfit===key)return;
    model.outfit=key;
    if(model.office)officeLook(model,look.signs);
    model.restMood=look.mood||'';
    expressions(model,model.reaction||model.restMood);
    worn=look.wear;
    model.outfitSlots=worn;
    if(model.ribbon)model.ribbon.visible=worn.head!=='none';
    if(model.knot)model.knot.visible=!worn.neck;
    for(const [slot,detail] of Object.entries(model.builtIn||{})){
      if(slot==='expression')continue;
      if(slot==='crest')detail.visible=!KZStyle.coversCrest(worn.head);
      else detail.visible=!worn[slot]&&!(slot==='face'&&look.mood&&model.office?.id==='aq');
    }
    if(model.office?.id==='aq'){
      model.allowShades=model.builtIn.face.visible;
      if(model.reaction)model.builtIn.face.visible=false;
    }
    model.parts?.forEach(removeTree);model.parts=[];
    const {w,h,d,eyeX,eyeY}=model.fit;
    for(const token of Object.values(worn)){
      if(!Object.hasOwn(KZStyle.extras,token))continue;
      const detail=prop('acc',token);
      model.parts.push(detail);
      if(token==='sprout'){
        model.head.add(detail);detail.position.set(.076,h*.956,.243);
      }else if(token==='pen'){
        model.head.add(detail);detail.position.set(w*.96,.024,.24);
      }else if(token==='monocle'){
        model.head.add(detail);
        detail.position.set(eyeX-.45,eyeY,d+.084);
      }else{
        model.torso.add(detail);detail.position.set(.138,model.head.position.y-h-.035,.976);
      }
    }
    for(const [slot,id] of Object.entries(worn)){
      if(!KZG.ACCS.some(a=>a.slot===slot&&a.id===id))continue;
      const item=prop('acc',id,model.fit);
      model.parts.push(item);
      if(slot==='head'){
        model.head.add(item);
        const species=model.office?.id;
        const band=['tainghe','khanran','vonghoadau'].includes(id);
        const narrow=['tho','suu','tuanloc','thin','mui'].includes(species)&&!band;
        const height=species==='aq'&&!band?1.034:id==='khanran'?.614:id==='vonghoadau'?.61:.839;
        item.position.set(0,h*height,narrow||species==='aq'?.218:.036);
        item.scale.set(w*(narrow?.818:1),id==='tainghe'?h*1.09:narrow?.812:.886,d);
        if(narrow)item.rotation.z=-.088;
      }else if(slot==='face'){
        model.head.add(item);
        if(id!=='rau'&&id!=='khautrang'){
          item.position.set(0,eyeY,d+.084);
          item.scale.set(eyeX/.45,h,d);
        }
      }else if(slot==='neck'){
        model.torso.add(item);item.position.set(0,model.head.position.y-h*.799,.068);
      }else{
        model.torso.add(item);
        const cape=id==='aochoang'||id==='aomua';
        const pack=['balo','binhoxy'].includes(id);
        item.position.set(pack?.726:0,cape?.68:1.058,cape?-.212:pack?-.394:-.665);
        if(pack)item.rotation.y=.395;
        if(!cape)item.scale.setScalar(id==='canhthien'?1.092:1.184);
      }
    }
  }
  return {prop,wear,react,rods};
})();
