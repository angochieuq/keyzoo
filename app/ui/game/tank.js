// The fishing book and the live aquarium use the same species. Their noses
// point along local -X. Flip only the model, never the labels or the rope.
const Tank=(()=>{
  const catchArt=new URL('../art/zoo/catch/',document.currentScript.src);
  let renderer,unavailable=false;
  function open(host,signal,inspect=false){
    const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(0,1,0,-1,.1,600);
    camera.position.z=300;
    const sun=new THREE.DirectionalLight(0xfff5de,2.1);sun.position.set(-3,6,5);
    scene.add(sun,new THREE.HemisphereLight(0xfffcf2,0xb5e7ef,1.6));
    if(!renderer&&!unavailable){
      try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:true});}
      catch{unavailable=true;}
    }
    const layer=renderer?.domElement||document.createElement('div');
    layer.className='tank';host.append(layer);
    let width,height;
    function fit(){
      const w=host.clientWidth,h=host.clientHeight;
      if(w===width&&h===height)return;
      width=w;height=h;
      if(renderer){
        renderer.setPixelRatio(inspect?Math.min(2,Math.max(1.5,devicePixelRatio)):Math.min(1.6,devicePixelRatio*1.2));
        renderer.setSize(w,h,false);
        camera.right=w;camera.bottom=-h;camera.updateProjectionMatrix();
      }
    }
    fit();
    function add(id){
      if(!renderer){
        const img=new Image();img.src=new URL(id+'.webp',catchArt);layer.append(img);
        return {draw(x,y,d,size,t,tilt=0){
          img.style.cssText='width:'+size+'px;left:'+x+'px;top:'+y+'px;transform:translate(-50%,-50%) rotate('+tilt+'rad) scaleX('+(-d)+')';
        }};
      }
      const {root,tick,fullTurn}=Aquarium.make(id,inspect);
      const node=Plush.group(scene);node.add(root);
      const bounds=new THREE.Box3().setFromObject(root,true),dim=bounds.getSize(new THREE.Vector3());
      root.position.sub(bounds.getCenter(new THREE.Vector3()));
      const diameter=Math.max(dim.x,dim.y);
      return {fullTurn,aspect:dim.x/dim.y,draw(x,y,d,size,t,tilt=0,yaw=.121*Math.sin(t*3.3)){
        tick(t);
        const k=size/diameter;
        node.scale.set(-d*k,k,k);
        node.position.set(x,-y,0);
        node.rotation.set(.12,yaw,-tilt,'ZXY');
      }};
    }
    signal.addEventListener('abort',()=>{
      layer.remove();Plush.removeTree(scene);renderer?.renderLists.dispose();
    },{once:true});
    return {add,render(){fit();renderer?.render(scene,camera);}};
  }
  return {open};
})();
