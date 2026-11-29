// Three.js MIT: https://threejs.org/ — pinned release, fixed cameras only.
// Real buttons and text stay in HTML; these canvases are decorative.
let library;
const loadThree=()=>library??=import('https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js');

function rendererFor(T,host){
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.75));
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.setClearColor(0x000000,0);
  renderer.domElement.className='three-canvas';
  renderer.domElement.setAttribute('aria-hidden','true');
  host.append(renderer.domElement);
  return renderer;
}

function cleanup(scene,renderer,observer,host,readyClass){
  observer.disconnect();host.classList.remove(readyClass);
  const geometries=new Set(),materials=new Set();
  scene.traverse(object=>{if(object.geometry)geometries.add(object.geometry);if(object.material)(Array.isArray(object.material)?object.material:[object.material]).forEach(m=>materials.add(m));});
  geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());
  renderer.domElement.remove();renderer.dispose();renderer.forceContextLoss();
}

export async function mountHomeScene(host){
  if(!host)return ()=>{};
  let renderer;
  try{
    const T=await loadThree();if(!host.isConnected)return ()=>{};
    renderer=rendererFor(T,host);
    const scene=new T.Scene(),camera=new T.OrthographicCamera(-3,3,2,-2,.1,40);
    camera.position.set(-5,3.1,6);camera.lookAt(0,.7,0);
    scene.add(new T.HemisphereLight(0xfff9df,0x82985f,2.7));
    const sun=new T.DirectionalLight(0xffedc1,3);sun.position.set(-3,6,5);scene.add(sun);
    const material=color=>new T.MeshStandardMaterial({color,roughness:.8});
    const cream=material('#fff1cd'),green=material('#4f7856'),dark=material('#304b3f'),rubber=material('#333a32'),glass=material('#739c95'),wood=material('#b47b3e'),white=material('#faf3d8');
    const add=(geometry,mat,x,y,z,parent=scene)=>{const mesh=new T.Mesh(geometry,mat);mesh.position.set(x,y,z);parent.add(mesh);return mesh;};
    const box=(w,h,d,mat,x,y,z,parent)=>add(new T.BoxGeometry(w,h,d),mat,x,y,z,parent);
    const island=add(new T.CylinderGeometry(2.25,2.05,.16,48),material('#a8b876'),0,.02,0);island.scale.z=.7;
    const shade=add(new T.CircleGeometry(1.65,40),new T.MeshBasicMaterial({color:0x34452b,transparent:true,opacity:.14,depthWrite:false}),0,.115,0);shade.rotation.x=-Math.PI/2;shade.scale.y=.46;
    const truck=new T.Group();truck.rotation.y=.08;scene.add(truck);
    box(3.35,.75,1.22,green,0,.76,0,truck);
    box(2.12,.95,1.2,cream,.58,1.49,0,truck);
    box(1.15,.88,1.17,cream,-1.06,1.38,0,truck);
    box(3.38,.14,1.28,green,0,2,0,truck);
    box(.64,.5,.03,glass,-1.12,1.52,.6,truck);
    box(.035,.52,.96,glass,-1.65,1.5,0,truck);
    box(1.55,.62,.035,dark,.55,1.55,.614,truck);
    box(1.75,.12,.39,wood,.55,1.2,.79,truck);
    for(let i=0;i<7;i++)box(.25,.065,.62,i%2?cream:green,-.2+i*.25,1.94,.83,truck);
    for(const x of [-1.08,1.06])for(const z of [-.66,.66]){
      const wheel=add(new T.CylinderGeometry(.36,.36,.18,28),rubber,x,.43,z,truck);wheel.rotation.x=Math.PI/2;
      const hub=add(new T.CylinderGeometry(.19,.19,.19,24),white,x,.43,z*1.015,truck);hub.rotation.x=Math.PI/2;
    }
    box(.1,.23,.23,white,-1.72,.88,.4,truck);box(.1,.23,.23,white,-1.72,.88,-.4,truck);
    box(.09,.13,1.19,wood,-1.74,.56,0,truck);
    for(const [i,color]of ['#c95338','#e7b647','#708e47'].entries()){
      add(new T.CylinderGeometry(.055,.065,.24,12),material(color),.7+i*.2,1.38,.85,truck);
    }
    for(let i=0;i<10;i++){
      const angle=i*2.4,x=Math.cos(angle)*(1.65+(i%2)*.2),z=Math.sin(angle)*.9;
      add(new T.ConeGeometry(.12,.3,5),material(i%2?'#7f9c60':'#c6cd8b'),x,.25,z);
    }
    const resize=()=>{
      const {width,height}=host.getBoundingClientRect();if(!width||!height)return;
      const aspect=width/height,half=Math.max(1.65,2.7/aspect);
      camera.left=-half*aspect;camera.right=half*aspect;camera.top=half;camera.bottom=-half;camera.updateProjectionMatrix();
      renderer.setSize(width,height,false);renderer.render(scene,camera);
    };
    const observer=new ResizeObserver(resize);observer.observe(host);resize();host.classList.add('three-ready');
    return ()=>cleanup(scene,renderer,observer,host,'three-ready');
  }catch{renderer?.domElement.remove();renderer?.dispose();return ()=>{};}
}

function roundedPlate(T,width,height){
  const x=-width/2,y=-height/2,r=Math.min(14,width*.12),s=new T.Shape();
  s.moveTo(x+r,y);s.lineTo(x+width-r,y);s.quadraticCurveTo(x+width,y,x+width,y+r);
  s.lineTo(x+width,y+height-r);s.quadraticCurveTo(x+width,y+height,x+width-r,y+height);
  s.lineTo(x+r,y+height);s.quadraticCurveTo(x,y+height,x,y+height-r);
  s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);
  return new T.ExtrudeGeometry(s,{depth:5,steps:1,bevelEnabled:true,bevelSegments:3,bevelSize:1.7,bevelThickness:2,curveSegments:6});
}

export async function mountBingoScene(host){
  if(!host)return ()=>{};
  let renderer;
  try{
    const T=await loadThree();if(!host.isConnected)return ()=>{};
    const tiles=Array.from(host.children).filter(e=>e.matches('button'));if(tiles.length!==9)return ()=>{};
    renderer=rendererFor(T,host);
    const scene=new T.Scene(),camera=new T.OrthographicCamera(0,1,1,0,.1,2000);
    scene.add(new T.AmbientLight(0xfffcf3,2.4));
    const light=new T.DirectionalLight(0xffffff,2.2);light.position.set(-300,700,900);scene.add(light);
    const shadowMaterial=new T.MeshBasicMaterial({color:'#667456',transparent:true,opacity:.18});
    const meshes=tiles.map((tile,index)=>{
      const done=tile.classList.contains('completed')||tile.classList.contains('agreed')||tile.classList.contains('arrived');
      const color=done?'#d6e6bd':tile.classList.contains('empty')?'#f1efe4':['#fffbed','#f4edcd','#eaf0de'][index%3];
      const mesh=new T.Mesh(new T.BufferGeometry(),new T.MeshStandardMaterial({color,roughness:.65,metalness:.03}));
      const shadow=new T.Mesh(new T.BufferGeometry(),shadowMaterial);scene.add(shadow,mesh);return {mesh,shadow};
    });
    const resize=()=>{
      const rect=host.getBoundingClientRect();if(!rect.width||!rect.height)return;
      camera.left=-rect.width/2;camera.right=rect.width/2;camera.top=rect.height/2;camera.bottom=-rect.height/2;camera.position.set(rect.width/2,rect.height/2,1000);camera.lookAt(rect.width/2,rect.height/2,0);camera.updateProjectionMatrix();
      tiles.forEach((tile,i)=>{
        const r=tile.getBoundingClientRect(),{mesh,shadow}=meshes[i];
        mesh.geometry.dispose();shadow.geometry.dispose();mesh.geometry=roundedPlate(T,r.width-5,r.height-8);shadow.geometry=roundedPlate(T,r.width-5,r.height-8);
        mesh.position.set(r.x-rect.x+r.width/2,rect.height-(r.y-rect.y+r.height/2)+1,2);
        shadow.position.copy(mesh.position);shadow.position.y-=3;shadow.position.z=-10;
      });
      renderer.setSize(rect.width,rect.height,false);renderer.render(scene,camera);
    };
    const observer=new ResizeObserver(resize);observer.observe(host);resize();host.classList.add('three-grid-ready');
    return ()=>cleanup(scene,renderer,observer,host,'three-grid-ready');
  }catch{renderer?.domElement.remove();renderer?.dispose();return ()=>{};}
}
