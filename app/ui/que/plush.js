// Small parametric surfaces for the plush toy. All dimensions are in model units.
const Plush = (() => {
  const T = THREE, V = T.Vector3, tau = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(v, b));
  const pow = (x, p) => Math.sign(x) * Math.pow(Math.abs(x), p);
  const smooth = (a, b, x) => {
    const t = clamp((x-a)/(b-a));
    return t*t*(3-2*t);
  };
  const color = hex => new T.Color(hex);
  const group = (parent, x=0, y=0, z=0) => {
    const obj = new T.Group();
    obj.position.set(x,y,z);
    parent.add(obj);
    return obj;
  };
  function mesh(parent, geo, mat, x=0, y=0, z=0) {
    const obj = new T.Mesh(geo, mat.isMaterial ? mat : new T.MeshStandardMaterial({
      color:mat, roughness:.77
    }));
    obj.position.set(x,y,z);
    parent.add(obj);
    return obj;
  }
  const ballGeo = new T.SphereGeometry(1,36,24);
  function ball(parent, mat, pos, size) {
    const obj = mesh(parent,ballGeo,mat,...pos);
    obj.scale.set(...size);
    return obj;
  }
  // A rounded rectangular solid, with planar faces and a constant bevel radius.
  function rounded(w,h,d,r,segments=5) {
    const geo = new T.BoxGeometry(w,h,d,segments*2+1,segments*2+1,segments*2+1);
    const {position, normal} = geo.attributes;
    const half = new V(w,h,d).multiplyScalar(.5).addScalar(-r);
    const p = new V(), n = new V(), size = new V(w,h,d);
    for (let i=0; i<position.count; ++i) {
      p.fromBufferAttribute(position,i);
      n.copy(p).divide(size);
      for (const a of ['x','y','z']) {
        p[a] = Math.sign(n[a])*half[a];
        n[a] -= Math.sign(n[a])*.5/(2*segments+1);
      }
      n.normalize();
      p.addScaledVector(n,r);
      position.setXYZ(i,p.x,p.y,p.z);
      normal.setXYZ(i,n.x,n.y,n.z);
    }
    return geo;
  }
  function line(parent, mat, pts, r) {
    const path = new T.CatmullRomCurve3(pts.map(p=>new V(...p)));
    return mesh(parent,new T.TubeGeometry(path,24,r,8,false),mat);
  }
  // Cross sections are in planes perpendicular to the centreline.
  function sweep(pts, radius, ref = new V(0,0,1)) {
    const curve = new T.CatmullRomCurve3(pts.map(p=>new V(...p)));
    const a = new V(), b = new V(), p = new V();
    let prev;
    return (u,v) => {
      if (prev !== v) {
        const t = curve.getTangentAt(v);
        a.crossVectors(t,ref).normalize();
        b.crossVectors(a,t);
        curve.getPointAt(v,p);
        prev = v;
      }
      const r = radius(v);
      return p.clone().addScaledVector(a, Math.sin(u)*r[0]).addScaledVector(b, Math.cos(u)*r[1]);
    };
  }
  function oval(rx,ry,rz,e=1) {
    return (u,v)=>{
      const lat = Math.PI*(v-.5), r = pow(Math.cos(lat),e);
      return new V(rx*r*pow(Math.sin(u),e), ry*pow(Math.sin(lat),e), rz*r*pow(Math.cos(u),e));
    };
  }

  function fabric(wag,print) {
    // The same bend is applied to both the tail skin and the fibres.
    return new T.ShaderMaterial({
      defines:print?{FACE_PRINT:1}:{},
      uniforms: {wag: {value:wag || new V()},...(print?{faceInk:{value:print}}:{})},
      vertexColors:true, side:T.DoubleSide,
      vertexShader: `
        varying vec3 dye;
        #ifdef FACE_PRINT
          varying vec3 facePos;
          varying vec3 faceLight;
        #endif
        attribute float along;
        uniform vec3 wag;
        void main() {
          vec3 p = position + wag * (along*along);
          vec3 n = normalize(normalMatrix*normal);
          float key = dot(n,vec3(-.57,.675,.45))*.5+.5;
          float velvet = pow(1.-abs(n.z),3.);
          float rim = max(dot(n,vec3(.68,.68,-.27)),0.);
          vec3 light = mix(vec3(.325,.245,.311),vec3(1.29,1.245,1.14),key*key);
          dye = color * (light + rim*rim*.44);
          #ifdef FACE_PRINT
            facePos=position;
            faceLight=.69+.31*light;
          #endif
          dye += (color+.14)*velvet*(.057+rim*.55);
          gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.);
        }
      `,
      fragmentShader: `
        varying vec3 dye;
        #ifdef FACE_PRINT
          varying vec3 facePos;
          varying vec3 faceLight;
          uniform sampler2D faceInk;
        #endif
        void main() {
          vec3 shaded=dye;
          #ifdef FACE_PRINT
            // Face features live on the same triangles as the fur. The UVs are
            // head-local and follow the skull even in profile and during nods.
            vec4 markings=texture2D(faceInk,facePos.xy+vec2(.5,.84));
            shaded=mix(shaded,markings.rgb*faceLight,markings.a*smoothstep(.03,.24,facePos.z));
          #endif
          gl_FragColor = vec4(shaded,1.);
          #include <colorspace_fragment>
        }
      `
    });
  }
  const fabricMat = fabric();
  // Area-weighted, deterministically combed, tapered fibres. The root takes
  // its colour from the same triangle as the coat, including shaded patches.
  function coat(parent, shape, dye, options={}) {
    const {cols=80, rows=48, groom, wag} = options;
    // At desk and pond scale, long high-contrast fibres shimmer across the face.
    // Keep the silhouette soft, with most of the shading on the velvet shell.
    const density=(options.density||0)*.245;
    const length=(options.length??.046)*.42;
    const pos=[], rgb=[], index=[], along=[];
    for (let j=0; j<=rows; j++) {
      const v = j / rows;
      for (let i=0; i<cols; i++) {
        const u = tau*i/cols;
        const p = shape(u,v);
        pos.push(p.x,p.y,p.z);
        const c = dye(p,u,v);
        rgb.push(c.r,c.g,c.b);
        along.push(v);
        if (j<rows) {
          const a=j*cols+i, b=j*cols+(i+1)%cols;
          index.push(a,b,a+cols, b,b+cols,a+cols);
        }
      }
    }
    function geometry(vertices, colors, weights) {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(vertices,3));
      g.setAttribute('color', new T.Float32BufferAttribute(colors,3));
      g.setAttribute('along', new T.Float32BufferAttribute(weights,1));
      return g;
    }
    const geo = geometry(pos,rgb,along);
    geo.setIndex(index);
    geo.computeVertexNormals();
    const print=options.print;
    const mat = wag||print ? fabric(wag,print) : fabricMat;
    if(print)mat.addEventListener('dispose',()=>print.dispose());
    const shell = mesh(parent,geo,mat);
    if (!density) return shell;
    let seed=341;
    function random() {
      seed = (Math.imul(1664525,seed)+1013904223)>>>0;
      return seed/4294967296;
    }
    const verts=[], normals=[], colors=[], weights=[];
    const ns=geo.attributes.normal.array;
    const a=new V(), b=new V(), c=new V(), n=new V(), p=new V(), d=new V(), w=new V();
    for (let i=0; i<index.length; i+=3) {
      const ia=index[i]*3, ib=index[i+1]*3, ic=index[i+2]*3;
      a.fromArray(pos,ia);
      b.fromArray(pos,ib).sub(a);
      c.fromArray(pos,ic).sub(a);
      const count = Math.floor(d.crossVectors(b,c).length()*.5*density+random());
      for (let k=0; k<count; k++) {
        let s=random(), t=random();
        if (s+t>1) {s=1-s; t=1-t;}
        const mix = (ar,j)=>ar[ia+j]*(1-s-t)+ar[ib+j]*s+ar[ic+j]*t;
        n.set(mix(ns,0),mix(ns,1),mix(ns,2)).normalize();
        p.copy(a).addScaledVector(b,s).addScaledVector(c,t);
        const v=along[ia/3]*(1-s-t)+along[ib/3]*s+along[ic/3]*t;
        if (groom) groom(d,p,v);
        else d.set(p.x*.5,-1,.08);
        d.addScaledVector(n,-d.dot(n)).addScaledVector(n,.45+random()*.52);
        d.x+=(random()-.5)*.42;
        d.y+=(random()-.5)*.42;
        d.z+=(random()-.5)*.42;
        d.normalize().multiplyScalar(length*(.48+.74*random()));
        w.set(random()-.5,random()-.5,random()-.5).cross(d).normalize().multiplyScalar(.003+random()*.004);
        p.addScaledVector(n,-.002);
        verts.push(p.x-w.x,p.y-w.y,p.z-w.z, p.x+w.x,p.y+w.y,p.z+w.z, p.x+d.x,p.y+d.y,p.z+d.z);
        const tint = .954+random()*.094;
        const r=mix(rgb,0)*tint, g=mix(rgb,1)*tint, bl=mix(rgb,2)*tint;
        colors.push(r*.96,g*.96,bl*.96, r*.96,g*.96,bl*.96, r*1.11,g*1.11,bl*1.11);
        for (let m=0;m<3;m++) normals.push(n.x,n.y,n.z);
        weights.push(v,v,v);
      }
    }
    const fuzz=geometry(verts,colors,weights);
    fuzz.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
    mesh(shell,fuzz,mat);
    return shell;
  }
  function surfacePatch(parent,rx,ry,material,depth){
    const geo=new T.PlaneGeometry(rx*2,ry*2,16,16),p=geo.attributes.position;
    for(let i=0;i<p.count;i++)p.setZ(i,depth(p.getX(i),p.getY(i)));
    geo.computeVertexNormals();
    return mesh(parent,geo,material);
  }
  // All eye states follow the same head surface. Rotate artwork in UV space
  // so that even a tilted lid or a spinning spiral stays against the cheek.
  function eyeSocket(head,x,y,surface){
    const base=surface(x,y),root=group(head,x,y,base);
    function patch(parent,rx,ry,material,rise=.017){
      return surfacePatch(parent,rx,ry,material,(u,v)=>surface(x+u,y+v)-base+rise);
    }
    function paint(parent,draw,rise){
      const canvas=document.createElement('canvas');
      canvas.width=canvas.height=128;
      const c=canvas.getContext('2d');
      c.translate(64,64);c.scale(3.2,3.2);
      c.lineCap=c.lineJoin='round';
      draw(c);
      const map=new T.CanvasTexture(canvas);
      map.center.set(.5,.5);map.colorSpace=T.SRGBColorSpace;
      const mat=new T.MeshBasicMaterial({map,transparent:true,alphaTest:.12,toneMapped:false});
      mat.addEventListener('dispose',()=>map.dispose());
      return patch(parent,.30,.30,mat,rise);
    }
    const open=group(root),closed=group(root);
    const lid=paint(closed,c=>{
      c.beginPath();c.moveTo(-9,2);c.quadraticCurveTo(0,-7,9,2);
      c.lineWidth=3.2;c.strokeStyle='#35202b';c.stroke();
    });
    return {open,closed,lid,patch,paint};
  }
  function removeTree(root){
    if(!root)return;
    root.removeFromParent();
    const used=new Set();
    root.traverse(o=>{
      if(o.isInstancedMesh)used.add(o);
      if(o.geometry&&o.geometry!==ballGeo)used.add(o.geometry);
      if(o.material&&o.material!==fabricMat)used.add(o.material);
    });
    used.forEach(item=>item.dispose());
  }
  return {surfacePatch,eyeSocket,removeTree,group,mesh,ball,line,rounded,coat,oval,sweep,color,smooth,clamp,pow};
})();
