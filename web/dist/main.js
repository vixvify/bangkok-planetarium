import * as T from 'three'
import {GLTFLoader} from './vendor/examples/jsm/loaders/GLTFLoader.js'
import {mergeGeometries} from './vendor/examples/jsm/utils/BufferGeometryUtils.js'
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)]
const icons={
 stars:'M10 3l2.3 6.7L19 12l-6.7 2.3L10 21l-2.3-6.7L1 12l6.7-2.3ZM19 2v6M16 5h6M20 16v5M17.5 18.5h5',
 movie:'M3 5h18v14H3zM10 9l5 3-5 3z',light:'M9 18h6M10 21h4M9 15c0-3-4-3-4-8a7 7 0 1 1 14 0c0 5-4 5-4 8Z',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 2.8Q12 12 12 14M12 17v.2',
 full:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',
 x:'M5 5l14 14M5 19 19 5',
 walk:'M13 4a1.4 1.4 0 1 1 0-.1M6 12V9l6-3 3 5 4 1M12 6l-2 8 5 3 1 5M10 14l-1 4-4 4',
 dome:'M2 20h20M4 20v-7h16v7M6 13a6 6 0 1 1 12 0M10 20v-4h4v4',
 door:'M3 21h18M5 21V4l11-2v19m0-15h3v15M12 12h.3',
 chair:'M5 12V6q0-3 3-3h8q3 0 3 3v6M5 20v2m14-2v2M3 18v-6h3v3h12v-3h3v6q0 2-2 2H5q-2 0-2-2Z',
 zeiss:'M9 9a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M22 9a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M9 8h6m-6 2h6m-7 11 4-11 4 11',
 eye:'M2 12Q12-4 22 12Q12 28 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0'
}
const views=[
 ['หน้าอาคาร','dome',1,36,.05,.144],['ทางเข้า','door',-13.4,19.4,0,.091],
 ['ประตูห้องฉาย','eye',0,14.7,0,-.055],['ห้องฉาย','chair',0,8.41,0,.129],['Zeiss','zeiss',-2.48,1.62,-.98,.39],['ดิจิทัล','movie',.876,2.92,.63,-.29],['นิทรรศการ','stars',13.89,0,Math.PI/2,-.065]]
$('#help').onclick=()=>{keys.clear();stop();$('#how').showModal()}
$$('.close').forEach(b=>b.onclick=()=>b.parentElement.close())
if(!document.fullscreenEnabled)$('#full').hidden=true
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
$('#views').innerHTML=views.map(([n,i])=>'<button data-icon="'+i+'">'+n+'</button>').join('')
$$('[data-icon]').forEach(b=>{
 b.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[b.dataset.icon]+'"/></svg>')
 if(b.title)b.setAttribute('aria-label',b.title)
})
const scene=new T.Scene(), outside=new T.Scene(), camera=new T.PerspectiveCamera(55,1,.035,220)
const canvas=document.createElement('canvas')
canvas.addEventListener("webglcontextcreationerror",()=>failed("WebGL 2 unavailable"))
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'})
$('#world').append(canvas)
renderer.autoClear=false
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.shadowMap.autoUpdate=false
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=1.01
const sun=new T.DirectionalLight(0xffefd8,2.14)
sun.position.set(-14,22,19);sun.castShadow=true
sun.shadow.mapSize.set(2048,2048)
Object.assign(sun.shadow.camera,{left:-26,right:26,top:26,bottom:-26,near:1,far:80})
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.bias=-.00022;sun.shadow.normalBias=.019
const ambient=new T.HemisphereLight(0xe6eeff,0xe8d9c4,1.64)
// Three fixed directions sample the dome. Only their colour and strength vary.
const sectors=Array.from({length:3},(_,i)=>{
 const angle=i*2*Math.PI/3-Math.PI/2
 const lamp=new T.DirectionalLight(0xffffff,0)
 lamp.position.set(16*Math.cos(angle),19,16*Math.sin(angle))
 lamp.castShadow=i!==1
 lamp.shadow.mapSize.set(1536,1536)
 Object.assign(lamp.shadow.camera,{left:-11,right:11,top:11,bottom:-11,near:8,far:40})
 lamp.shadow.bias=-.00022;lamp.shadow.normalBias=.014;lamp.shadow.radius=3
 lamp.shadow.autoUpdate=false
 scene.add(lamp)
 return {lamp,angle,colour:new T.Color(0)}
})
sun.shadow.autoUpdate=false
const lenses=[],seatMeshes=[],lensMovie={value:null},lensTransform={value:new T.Matrix3()}
const fill=new T.PointLight(0xfff4ed,0,9)
fill.position.set(-1.9,4.8,3.9)
scene.add(fill)
const entranceLight=new T.PointLight(0xfff1d3,20,7)
entranceLight.position.set(-13.4,3.38,13.4)
const doorLight=entranceLight.clone();doorLight.position.set(0,3.7,13.03)
scene.add(ambient)
outside.add(sun,new T.HemisphereLight(0xe6eeff,0x8d9caa,1.46),entranceLight,doorLight)
// One portal at the end of each radial aisle. Share the same angular frame
// as Blender. The dark backing seals the reveals when the lobby is culled.
const portals=Array.from({length:6},(_,i)=>{
 const yaw=i*Math.PI/3,s=Math.sin(yaw),c=Math.cos(yaw)
 const cover=new T.Mesh(new T.BoxGeometry(3.15,3.25,.06),new T.MeshBasicMaterial({color:0x000000}))
 cover.position.set(s*10.9,1.81,c*10.9);cover.rotation.y=yaw;scene.add(cover)
 return {s,c,cover,op:0}
})
const ground=new T.Mesh(new T.PlaneGeometry(160,160),new T.MeshStandardMaterial({color:0xa2acb1,roughness:.93}))
ground.rotation.x=-Math.PI/2;ground.position.y=-.022;ground.receiveShadow=true;outside.add(ground)
const sky=document.createElement('canvas');sky.width=512;sky.height=256
const ctx=sky.getContext('2d')
const grad=ctx.createLinearGradient(0,0,0,256)
;[[0,'#658bbc'],[.29,'#98c6ea'],[.47,'#eef4ff'],[.5,'#cedae3'],[.62,'#8d929f'],[1,'#585e6b']].forEach(([t,c])=>grad.addColorStop(t,c))
ctx.fillStyle=grad;ctx.fillRect(0,0,512,256)
for(let j=0;j<9;j++){ctx.fillStyle=j%2?'#64748b':'#9faebb';ctx.fillRect(42*j+12,120,21,25)}
const env=new T.CanvasTexture(sky);env.mapping=T.EquirectangularReflectionMapping;env.colorSpace=T.SRGBColorSpace
outside.environment=scene.environment=env;outside.environmentIntensity=.42
outside.fog=new T.Fog(0xd9e3eb,39,85)
document.body.style.background='linear-gradient(#92bfe6,#e6eff7 60%,#dae5ed)'
const pi=Math.PI,clamp=T.MathUtils.clamp
const doors=[],chairs=new Map(),batches=new Map(),mats=new Set()
let screen,active=-1,ready=false
const aim={x:1,z:36,pitch:.16,yaw:0},keys=new Set()
let route=[],glassOp=0,dirty=true,last=0,forceFrames=5
let nativeScale=1,motionScale=1,slowFrames=0,lastDraw=-Infinity
function resize(){
 const w=innerWidth,h=innerHeight
 nativeScale=Math.min(devicePixelRatio,1.5,Math.sqrt(1650000/(w*h)))
 motionScale=nativeScale
 renderer.setPixelRatio(nativeScale)
 renderer.setSize(w,h);camera.aspect=w/h
 const focal=active===0?Math.max(53,Math.atan(.918/camera.aspect)*360/pi):active===4?71:active===5?64:75
 camera.fov=Math.min(focal,103);camera.updateProjectionMatrix();dirty=true
}
// Reduce only the 3D buffer on sustained slow frames. Keep the UI at display resolution.
function pace(now,drawing,dt){
 // A resolution change during a pan makes small stars sparkle and jump.
 if(starShow.uniforms.skyPower.value>0){
  if(motionScale!==nativeScale){motionScale=nativeScale;renderer.setPixelRatio(nativeScale);return true}
  slowFrames=0
  return drawing
 }
 const delay=now-lastDraw
 if(!drawing){
  if(delay<320||motionScale===nativeScale)return false
  motionScale=nativeScale
  renderer.setPixelRatio(nativeScale)
  slowFrames=0
  return true
 }
 lastDraw=now
 if(delay>160||dt<.025)slowFrames=0
 else if(dt>.035)slowFrames++
 if(slowFrames>=8&&motionScale===nativeScale){
  motionScale=Math.min(nativeScale,Math.max(nativeScale*.66,Math.sqrt(525000/(innerWidth*innerHeight))))
  renderer.setPixelRatio(motionScale)
 }
 return true
}
addEventListener('resize',resize)
// Keep one instance transform list for each material. Distant seats use
// the same material and transform as the originals, with fewer bevel segments.
const seatGroups=[],viewPlanes=new T.Frustum(),viewProjection=new T.Matrix4()
const bound=new T.Sphere(new T.Vector3(),.86)
const lastPose=new T.Matrix4()
function prepareSeats(geo,m,transforms){
 function instances(g){
  const o=new T.InstancedMesh(g,m,transforms.length)
  transforms.forEach((matrix,i)=>o.setMatrixAt(i,matrix))
  o.receiveShadow=true
  o.computeBoundingSphere()
  scene.add(o);seatMeshes.push(o)
  return o
 }
 const near=instances(geo)
 near.castShadow=true
 const data=window.distantSeat?.[m.name]
 let far=null
 if(data){
  const lite=new T.BufferGeometry()
  lite.setAttribute('position',new T.Float32BufferAttribute(data.position,3))
  lite.setAttribute('normal',new T.Float32BufferAttribute(data.normal,3))
  lite.setIndex(data.index)
  far=instances(lite)
  far.count=0
 }
 seatGroups.push({near,far,transforms})
}
function updateSeats(){
 camera.updateMatrixWorld()
 viewProjection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
 if(lastPose.equals(viewProjection))return
 lastPose.copy(viewProjection)
 viewPlanes.setFromProjectionMatrix(viewProjection)
 for(const {near,far,transforms} of seatGroups){
  near.count=0
  if(far)far.count=0
  for(const t of transforms){
   bound.center.setFromMatrixPosition(t)
   bound.center.y+=.6
   if(!viewPlanes.intersectsSphere(bound))continue
   const mesh=far&&camera.position.distanceToSquared(bound.center)>7.84?far:near
   mesh.setMatrixAt(mesh.count++,t)
  }
  if(near.count)near.instanceMatrix.needsUpdate=true
  if(far?.count)far.instanceMatrix.needsUpdate=true
 }
}
// Locate the actual glass on each digital optical train.
function prepareLens(o,center){
 const m=o.material.clone()
 m.side=T.DoubleSide
 const tex=o.geometry.attributes.position
 const uv=new T.BufferAttribute(new Float32Array(tex.count*2),2)
 const point=new T.Vector3()
 for(let i=0;i<tex.count;i++){
  point.fromBufferAttribute(tex,i).applyMatrix4(o.matrixWorld).sub(center)
  uv.setXY(i,.5+point.x*2.5,(center.z<0?.24:.76)+point.z*2.)
 }
 const glass=o.geometry.clone().applyMatrix4(o.matrixWorld)
 glass.setAttribute('uv',uv)
 const mesh=new T.Mesh(glass,m)
 mesh.receiveShadow=true
 scene.add(mesh)
 m.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{film,lensMovie,lensTransform})
  shader.vertexShader='varying vec2 glassUV;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nglassUV=uv;')
  shader.fragmentShader='varying vec2 glassUV; uniform sampler2D lensMovie; uniform mat3 lensTransform; uniform float film;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',[
   'if(film>0.){',
   ' vec3 c=texture2D(lensMovie,(lensTransform*vec3(glassUV,1.)).xy).rgb;',
   ' outgoingLight+=film*c*c*2.4;',
   '}','#include <opaque_fragment>'
  ].join('\n'))
 }
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=64
 const ctx=canvas.getContext('2d'),g=ctx.createRadialGradient(32,32,0,32,32,32)
 g.addColorStop(0,'white');g.addColorStop(.38,'#ffffff55');g.addColorStop(1,'#ffffff00')
 ctx.fillStyle=g;ctx.fillRect(0,0,64,64)
 const flare=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(canvas),blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}))
 flare.position.copy(center).add(new T.Vector3(center.x*.016,.05,center.z*.011))
 flare.scale.setScalar(.6);flare.visible=false;flare.raycast=()=>{}
 scene.add(flare)
 lenses.push({m,flare,front:center.z<0})
}
// Lightbox graphics use the same packed maps as Blender and the GLB.
function exhibitionArt(o){
 const map=o.material.map
 if(!map)throw Error('Missing panel '+o.userData.illustration)
 map.anisotropy=2
 const art=new T.Mesh(o.geometry,new T.MeshBasicMaterial({map,toneMapped:false}))
 art.name=o.userData.illustration;art.applyMatrix4(o.matrixWorld);outside.add(art)
}
function shadeTiles(shader){
 shader.vertexShader='varying vec2 planPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nplanPos=position.xz;')
 shader.fragmentShader='varying vec2 planPos;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
  vec2 cell=planPos/.78;
  vec2 grout=abs(fract(cell+.5)-.5)/max(fwidth(cell),vec2(.0001));
  float r=length(planPos);
  float t=atan(planPos.x,planPos.y);
  float sector=mod(t+6.283185,1.047198)-.523599;
  vec2 bay=vec2(sin(sector),cos(sector))*r;
  vec2 spot=vec2(bay.x-2.47*clamp(round(bay.x/2.47),-1.,1.),bay.y-12.1);
  vec3 tint=planPos.x<0.?vec3(.19,.33,.96):vec3(.96,.61,.28);
  outgoingLight*=.72-.29*(1.-smoothstep(.06,.68,min(grout.x,grout.y)));
  outgoingLight+=tint*.42*exp(-dot(spot,spot)*.88);
  outgoingLight+=vec3(.09,.19,.49)*exp(-abs(bay.y-11.1)*1.45);
  #include <opaque_fragment>`)
}


function fitModel(model){
 model.updateMatrixWorld(true)
 model.traverse(o=>{
  if(!o.isMesh)return
  const name=o.userData.name||o.name.replaceAll('_',' ')
  let m=o.material
  const inside=!!(o.userData.auditorium||o.parent.userData.auditorium)
  const center=new T.Box3().setFromObject(o).getCenter(new T.Vector3())
  const {x,z}=center
  if(m.name.includes('Studio matte'))return
  if(o.userData.illustration)return exhibitionArt(o)
  if(name==='Gallery tiles'){
   m.onBeforeCompile=shadeTiles
   m.envMapIntensity=.33
  }
  if(m.name==='Coated optics'&&(o.parent.userData.name||o.parent.name).startsWith('Christie'))return prepareLens(o,center)
  m.side=T.DoubleSide
  if(m.name.includes('projection surface')){
   screen=new T.MeshBasicMaterial({color:0xe4e8f2,side:T.DoubleSide,toneMapped:false})
   domeUV(o);o.material=screen;screen.onBeforeCompile=shadeScreen
  }
  if(m.name.includes('Recliner')||m.name.includes('Salmon')||m.name.includes('Seat |'))m.roughness=.65
  if(m.name.includes('bronze | letters')){m.color.setHex(0xc67522);m.metalness=.46}
  if(m.name.includes('glass')||m.name.includes('Low-E')){m.metalness=.57;m.envMapIntensity=.23}
  if(inside&&m.name==='Warm white'){m=o.material=m.clone();m.name='Exit lettering'}
  if(m.emissive?.getHex())m.userData.savedGlow=m.emissiveIntensity
  if(inside)mats.add(m)
  if(m.name.startsWith("Fluting"))m.onBeforeCompile=shadeWall
  if((o.parent.userData.name||o.parent.name).startsWith('Bank')||name.startsWith('Bank ')&&name.includes('row')){
   if(!chairs.has(o.geometry))chairs.set(o.geometry,{m,transforms:[]})
   chairs.get(o.geometry).transforms.push(o.matrixWorld.clone());return
  }
  let moving=null
  if(/^(Smoked entrance leaf|Stile|Fixing|Pull)/.test(name)&&Math.abs(x+13.4)<.94) moving=['glass',x< -13.41?-1:1]
  if(/^(Leaf|Red laminate|Blue inset|Door handle|Bracket|Inlay)/.test(name)&&Math.abs(x)<1.2&&z>10.6) moving=['portal',x<0?-1:1]
  const portal=portals[o.userData.exitIndex||0]
  if(o.userData.exitIndex) moving=['portal',o.userData.exitSign]
  if(name.startsWith('Radius surround')){
   const frame=o.material=m.clone()
   frame.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 framePos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nframePos=position;')
    shader.fragmentShader='varying vec3 framePos;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(abs(framePos.x)<1.08 && framePos.y<2.604) discard;')
   }
  }
  if(moving||o.material!==m){
   const mesh=new T.Mesh(o.geometry,o.material);mesh.applyMatrix4(o.matrixWorld)
   if(moving)doors.push({mesh,base:mesh.position.clone(),portal,kind:moving[0],sign:moving[1]})
   if(moving?.[0]==='portal'&&name.startsWith('Leaf')){
    const back=mesh.clone()
    back.material=new T.MeshStandardMaterial({color:0x403330})
    back.position.z-=.002*portal.c;back.position.x-=.002*portal.s
    scene.add(back);doors.push({mesh:back,base:back.position.clone(),portal,kind:'portal',sign:moving[1]})
   }
   const zone=inside?scene:outside
   zone.add(mesh);return
  }
  // Keep the central mechanism in separate batches so a view of the screen or
  // side rows can cull it, even where a small trim shares its material.
  const mechanism=inside&&x*x+z*z<8.5&&!/^(Level auditorium|Aisle finish|Horizon drum|Continuous cove|NanoDimmer|Lower shadow line)/.test(name)
  const id=m.uuid+inside+mechanism
  if(!batches.has(id))batches.set(id,{m,inside,geos:[]})
  const g=o.geometry.clone().applyMatrix4(o.matrixWorld)
  for(const a in g.attributes)if(!['normal','position'].includes(a))g.deleteAttribute(a)
  if(!g.index)g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i))
  batches.get(id).geos.push(g)
 })
 for(const [geo,{m,transforms}] of chairs)prepareSeats(geo,m,transforms)
 delete window.distantSeat
 for(const {m,inside,geos} of batches.values()){
  const o=new T.Mesh(mergeGeometries(geos),m)
  o.receiveShadow=true
  o.castShadow=true
  const zone=inside?scene:outside
  zone.add(o)
 }
 if(!screen||!chairs.size)throw Error('Missing dome or seating')
 batches.clear()
 // Bake static shadow maps independently so the outer shell never blocks the dome lights.
 sun.shadow.needsUpdate=renderer.shadowMap.needsUpdate=true
 renderer.render(outside,camera)
 for(const {lamp} of sectors)lamp.shadow.needsUpdate=true
 renderer.shadowMap.needsUpdate=true
 // Cache shadows before culling so chairs outside the current view still cast shadows.
 renderer.render(scene,camera)
}

// A centred, equidistant 180-degree dome master. The UV centre is the zenith.
// The lower edge of the source points forward from the auditorium entry (-Z).
const clip=document.createElement('video')
clip.playsInline=true
clip.loop=true
clip.preload='auto'
let sourceURL='',projecting=false,texture=null,angle=0,mirrored=false
const player=$('#player'), choose=$('#choose'), file=$('#movie')
// House lights and cove have independent controls. Preserve them across a screening.
const lightControls=['house','edge'].map(id=>({
 toggle:$('#'+id),level:$('#'+id+'Level'),pct:$('#'+id+'Pct')
}))
const tint=$('#tint'), panel=$('#lighting'), master=$('#master')
const domeLight={value:0},wash={value:new T.Color(0)},film={value:0}
// Independent, interruptible fades. A quick reversal starts at the visible value.
function transition(initial){
 let from=initial,to=initial,start=0,duration=0
 function value(now){
  if(!duration)return to
  const t=clamp((now-start)/duration,0,1)
  return from+(to-from)*t*t*(3-2*t)
 }
 return {
  value,
  active:now=>now<start+duration,
  set(next,now,ms){
   if(next===to)return
   from=value(now);to=next;start=now;duration=ms
  }
 }
}
const initialColour=new T.Color(tint.value)
const lights=[...levels(),...initialColour.toArray()].map(transition)
const movieFade=transition(0)
let closing=false,queuedMovie=null,videoCallback=null
function videoFrame(){
 dirty=true
 if(projecting)videoCallback=clip.requestVideoFrameCallback(videoFrame)
}
function animateControls(now){
 const lightMoving=lights.some(track=>track.active(now))
 film.value=movieFade.value(now)
 if(projecting){
  if(clip.volume!==film.value)clip.volume=film.value
  if(closing&&!movieFade.active(now)){
   const next=queuedMovie
   releaseMovie()
   if(next)loadMovie(next)
   return true
  }
 }
 return lightMoving||movieFade.active(now)
}
function levels(){
 return lightControls.map(({toggle,level})=>toggle.ariaPressed==='true'?Number(level.value)/100:0)
}
function refreshLights(duration=850){
 const now=performance.now()
 const targets=[...levels(),...new T.Color(tint.value).toArray()]
 lights.forEach((track,i)=>track.set(targets[i],now,duration))
 for(const {toggle,level,pct} of lightControls){
  pct.textContent=toggle.ariaPressed==='true'?level.value+'%':'ปิด'
 }
 master.textContent=levels().some(Boolean)?'ปิดไฟทั้งหมด':'เปิดไฟทั้งหมด'
 for(const b of $$('#colors button'))b.ariaPressed=String(b.dataset.color===tint.value)
 dirty=true
}
function setSwitch(i,on,duration){
 const {toggle,level}=lightControls[i]
 if(on&&+level.value===0)level.value=level.defaultValue
 toggle.ariaPressed=String(on)
 refreshLights(duration)
}
for(const [i,{toggle,level}] of lightControls.entries()){
 toggle.onclick=()=>setSwitch(i,toggle.ariaPressed!=='true')
 level.oninput=()=>setSwitch(i,+level.value>0,230)
}
master.onclick=()=>{
 const on=!levels().some(Boolean)
 setSwitch(0,on);setSwitch(1,on)
}
tint.oninput=()=>setSwitch(1,true)
for(const b of $$('#colors button')){
 b.style.background=b.dataset.color;b.ariaLabel=b.title
 b.onclick=()=>{tint.value=b.dataset.color;setSwitch(1,true)}
}
function showPanel(open){
 if(open)starShow.controls(false)
 panel.hidden=!open
 $('#lights').ariaExpanded=String(open)
 document.body.classList.toggle("adjusting",open)
}
$('#lights').onclick=()=>showPanel(panel.hidden)
$('#dismiss').onclick=()=>showPanel(false)
document.addEventListener('pointerdown',e=>{
 if(!panel.hidden&&!e.target.closest('#lighting,#lights'))showPanel(false)
})
refreshLights()

// Bangkok NanoDimmer reference series. Height is metres above the screen rim.
// Keep the narrow LED highlight separate from the broad wash reaching the crown.
const starShow=window.createSky({
 T,scene,transition,requestDraw:()=>{dirty=true},
 lookUp:()=>{
  if(!seated&&!document.body.classList.contains('hall'))jump(3)
  aim.pitch=.82;dirty=true
 },
 openControls:()=>showPanel(false)
})
function shadeScreen(shader){
 Object.assign(shader.uniforms,{domeLight,wash,film})
 shader.vertexShader='varying float elevation;\n'+shader.vertexShader.replace('#include <begin_vertex>',
  '#include <begin_vertex>\nelevation=max(position.y,0.0);')
 shader.fragmentShader='varying float elevation; uniform vec3 wash; uniform float domeLight,film;\n'+shader.fragmentShader.replace('#include <opaque_fragment>', `
  vec3 base = vec3(.49,.535,.64) * domeLight * (.72+.28*exp(-elevation*.38));
  float broad = 1.12 + .42*exp(-elevation*.46);
  float rim = 2.8*exp(-elevation*2.15) + 47.0*exp(-elevation*6.9);
  // Compress brightness once for the whole colour so the rim keeps its hue.
  float peak = max(wash.r,max(wash.g,wash.b));
  vec3 hue = wash/max(peak,1e-6);
  float chroma = 1.0-min(hue.r,min(hue.g,hue.b));
  float strength = smoothstep(.38,.92,chroma)*smoothstep(0.,.26,peak);
  float brightness = 1.0-exp(-peak*(broad+rim));
  vec3 core = mix(hue,vec3(1.),.42*exp(-elevation*9.0));
  vec3 cove = mix(1.0-exp(-wash*(broad+rim)),core*brightness,strength);
  // Tint the diffuse screen reflection without recolouring the film.
  base *= mix(vec3(1.),hue,.86*strength);
  // Preserve highlight headroom when two light sources share the screen.
  float exposure=1.-max(.92*skyPower,.76*film)*(1.-exp(-elevation*1.42));
  vec3 litDome = base + (1.0-base)*cove*exposure;
  outgoingLight = litDome + (1.0-litDome)*(film*outgoingLight);
  #include <opaque_fragment>`)
 starShow.decorate(shader)
}
function shadeWall(shader){
 shader.uniforms.wash=wash
 shader.vertexShader='varying float dropFromCove;\n'+shader.vertexShader.replace('#include <begin_vertex>',
  '#include <begin_vertex>\ndropFromCove=max(2.72-position.y,0.0);')
 shader.fragmentShader='varying float dropFromCove; uniform vec3 wash;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
  outgoingLight += wash * (diffuseColor.rgb+.045) * (3.5*exp(-dropFromCove*7.)+.7*exp(-dropFromCove*1.5));
  #include <opaque_fragment>`)
}

// Sample a small copy of the current frame. Weight each ray by the spherical area
// it represents, then map it through the same texture transform used by the screen.
const probe=document.createElement('canvas')
probe.width=probe.height=48
const probeCtx=probe.getContext('2d',{willReadFrequently:true})
let lastSample=-1,lastProbeAt=-Infinity
const srgb=Array.from({length:256},(_,v)=>new T.Color().setRGB(v/255,0,0,T.SRGBColorSpace).r)
const rays=[]
for(let y=0;y<32;y++)for(let x=0;x<32;x++){
 const dx=(x+.5)/16-1,dz=(y+.5)/16-1,r=Math.hypot(dx,dz)
 if(r>1)continue
 const theta=r*pi/2
 const weights=sectors.map(({angle})=>{
  const dot=(dx*Math.cos(angle)+dz*Math.sin(angle))*Math.sin(theta)/r
  return Math.sin(theta)/theta*Math.pow(Math.max(0,.55+.7*dot),2)
 })
 rays.push({uv:new T.Vector2(.5+dx/2,.5+dz/2),weights})
}
function sampleDome(now){
 if(!texture||clip.readyState<2||lastSample===clip.currentTime||(now-lastProbeAt<75&&!clip.paused))return
 lastProbeAt=now
 lastSample=clip.currentTime
 probeCtx.drawImage(clip,0,0,48,48)
 const pixels=probeCtx.getImageData(0,0,48,48).data
 const sums=sectors.map(()=>[0,0,0,0])
 const mapped=new T.Vector2()
 texture.updateMatrix()
 for(const {uv,weights} of rays){
  mapped.copy(uv).applyMatrix3(texture.matrix)
  const i=4*(Math.floor(48*(1-mapped.y))*48+Math.floor(48*mapped.x))
  for(let j=0;j<3;j++){
   const sum=sums[j],w=weights[j]
   for(let c=0;c<3;c++)sum[c]+=w*srgb[pixels[i+c]]
   sum[3]+=w
  }
 }
 sums.forEach(([r,g,b,w],i)=>sectors[i].colour.setRGB(r/w,g/w,b/w))
}
function illuminate(now){
 const house=lights[0].value(now),edge=lights[1].value(now)
 if(projecting)sampleDome(now)
 domeLight.value=house
 wash.value.setRGB(lights[2].value(now),lights[3].value(now),lights[4].value(now)).multiplyScalar(edge)
 fill.intensity=house*32
 const {skyPower,daylight,sunDir}=starShow.uniforms
 const skyLight=skyPower.value*daylight.value
 // Match the dome's daylight curve, including the warm horizon at twilight.
 // Stars alone never power the digital lenses. A movie is a separate source.
 const skyFlux=skyLight*daylight.value
 const dusk=Math.exp(-8*Math.abs(sunDir.value.y+.04))
 const skyFill=new T.Color(.274+.52*dusk,.5+.11*dusk,.885-.16*dusk).multiplyScalar(skyFlux)
 for(const {m,flare,front} of lenses){
  const c=m.emissive.copy(sectors[front?0:1].colour)
  if(!front)c.lerp(sectors[2].colour,.5)
  c.multiplyScalar(film.value).add(skyFill)
  m.emissiveIntensity=1.95
  flare.visible=film.value>0||skyFlux>0
  flare.material.color.copy(c).multiplyScalar(.72)
 }
 const bounce=new T.Color(.04,.1,.25).multiplyScalar(skyLight)
 sectors.forEach(({lamp,colour},i)=>{
  lamp.intensity=1
  lamp.color.set([0xf0f4ff,0xffe9d9,0xbcd4ff][i]).multiplyScalar(house*[1.53,.85,1.08][i])
  lamp.color.add(wash.value.clone().multiplyScalar(.15))
  lamp.color.add(new T.Color(.09,.2,.39).multiplyScalar(skyLight))
  if(projecting){
   lamp.color.add(colour.clone().multiplyScalar(.73*film.value))
   bounce.add(colour.clone().multiplyScalar(.12*film.value))
  }
 })
 ambient.intensity=1
 ambient.color.set(0xe6eeff).multiplyScalar(house*.8).add(wash.value.clone().multiplyScalar(.22)).add(bounce)
 ambient.groundColor.copy(ambient.color).multiplyScalar(.31)
 scene.environmentIntensity=house*.54+edge*.055
 for(const m of mats){
  if(m.name.startsWith('Horizon')){
   m.emissive.copy(wash.value);m.emissiveIntensity=2.8
  }else if(m.name.startsWith('Floor strip'))m.emissiveIntensity=house*.82
  else if(m.userData.savedGlow!==undefined)m.emissiveIntensity=m.userData.savedGlow*(house+edge*.13)
 }
}

function domeUV(mesh){
 const g=mesh.geometry,positions=g.attributes.position
 const uv=new T.BufferAttribute(new Float32Array(positions.count*2),2)
 for(let i=0;i<positions.count;i++){
  const x=positions.getX(i),z=positions.getZ(i),r=Math.hypot(x,z)
  const scale=r>1e-7?Math.atan2(r,positions.getY(i))/(Math.PI*r):0
  uv.setXY(i,.5+x*scale,.5+z*scale)
 }
 g.setAttribute('uv',uv)
}
function adjust(){
 lastSample=-1;lastProbeAt=-Infinity
 if(!texture)return
 const w=clip.videoWidth,h=clip.videoHeight
 const size=Math.min(w,h)
 texture.center.set(.5,.5)
 texture.rotation=angle*Math.PI/180
 texture.repeat.set((mirrored?-1:1)*size/w,size/h)
 $('#rotation').textContent=angle+'°'
 $('#mirror').setAttribute('aria-pressed',mirrored)
 dirty=true
}
function toggleProjection(on){
 projecting=on
 lensMovie.value=screen.map=on?texture:null
 if(on)lensTransform.value=texture.matrix
 screen.color.setHex(0xffffff)
 screen.needsUpdate=true
 dirty=true
}
function releaseMovie(){
 if(videoCallback!==null)clip.cancelVideoFrameCallback(videoCallback)
 videoCallback=null
 clip.pause()
 sourceURL&&URL.revokeObjectURL(sourceURL)
 sourceURL=''
 clip.removeAttribute('src');clip.load()
 texture?.dispose();texture=null
 movieFade.set(0,performance.now(),0)
 film.value=clip.volume=0
 if(screen)toggleProjection(false)
 closing=false;queuedMovie=null
 player.hidden=true;$('#end').disabled=false
 $('#notice').hidden=true
 file.value=''
}
function closeMovie(next=null){
 queuedMovie=next
 if(closing)return
 if(!projecting){
  releaseMovie()
  if(next)loadMovie(next)
  return
 }
 closing=true
 $('#end').disabled=true
 movieFade.set(0,performance.now(),850)
 dirty=true
}
function notice(msg){
 $('#notice').textContent=msg
 $('#notice').hidden=!msg
}
function watch(){
 if(seated)aim.yaw=Math.atan2(aim.x,aim.z)
 else jump(3)
 aim.pitch=.62;dirty=true
}
function play(){
 const src=sourceURL
 clip.play().then(()=>notice('')).catch(e=>{
  if(e.name==='AbortError'||!src||sourceURL!==src)return
  if(e.name==='NotAllowedError'&&!clip.muted){
   clip.muted=true
   play()
   return
  }
  player.hidden=false
  sync()
  notice('กดเล่นเพื่อเริ่มฉาย หากไฟล์เล่นไม่ได้ ลอง MP4 หรือ WebM ที่เครื่องรองรับ')
 })
}
function openMovie(f){
 if(!f||!ready)return
 closeMovie(f)
}
function loadMovie(f){
 clip.volume=0
 sourceURL=URL.createObjectURL(f)
 clip.src=sourceURL
 notice('กำลังเปิดวิดีโอ…')
 angle=0;mirrored=false
 $('#title').textContent=f.name
 $('#title').title=f.name
 if(!seated&&!document.body.classList.contains('hall'))watch()
 play()
}
clip.onloadeddata=()=>{
 if(!sourceURL||clip.currentSrc!==sourceURL||projecting)return
 if(Math.max(clip.videoWidth,clip.videoHeight)>renderer.capabilities.maxTextureSize){
  releaseMovie();notice('ความละเอียดเกินขนาดที่อุปกรณ์รองรับ');return
 }
 texture=new T.VideoTexture(clip)
 texture.colorSpace=T.SRGBColorSpace
 texture.minFilter=texture.magFilter=T.LinearFilter
 player.hidden=false
 for(const part of sectors)part.colour.setRGB(0,0,0)
 adjust();toggleProjection(true);sync()
 if(clip.requestVideoFrameCallback)videoFrame()
 movieFade.set(1,performance.now(),1000)
 notice(clip.paused?'กดเล่นเพื่อเริ่มฉาย':'')
}
clip.onerror=()=>{
 if(!sourceURL)return
 releaseMovie();notice('เปิดวิดีโอไม่ได้ กรุณาใช้ไฟล์ที่เครื่องรองรับ เช่น MP4 (H.264) หรือ WebM')
}
function stamp(n){return Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0')}
function sync(){
 const dur=Number.isFinite(clip.duration)?clip.duration:0
 $('#seek').value=dur?clip.currentTime/dur*1000:0
 $('#time').textContent=stamp(clip.currentTime)+' / '+stamp(dur)
 $('#play').textContent=clip.paused?'▶':'Ⅱ'
 $('#play').title=clip.paused?'เล่น':'หยุดชั่วคราว'
 $('#play').ariaLabel=$('#play').title
 $('#audio').textContent=clip.muted?'เปิดเสียง':'ปิดเสียง'
 dirty=true
}
for(const ev of ['play','pause','volumechange','timeupdate','seeked','durationchange'])clip.addEventListener(ev,sync)
$('#seek').oninput=e=>{if(Number.isFinite(clip.duration))clip.currentTime=e.target.value*clip.duration/1000}
$('#play').onclick=()=>clip.paused?play():clip.pause()
$('#audio').onclick=()=>{clip.muted=!clip.muted}
$('#rotate').onclick=()=>{angle=(angle+90)%360;adjust()}
$('#mirror').onclick=()=>{mirrored=!mirrored;adjust()}
$('#end').onclick=()=>closeMovie()
$('#watch').onclick=watch
$('#min').onclick=()=>{
 player.classList.toggle('compact')
 const expanded=!player.classList.contains('compact')
 $('#min').textContent=expanded?'−':'•••'
 $('#min').ariaExpanded=String(expanded)
 $('#min').title=expanded?'ย่อ':'ตัวเลือกวิดีโอ'
}
choose.onclick=()=>file.click()
file.onchange=()=>{openMovie(file.files[0]);file.value=''}
window.ondragover=e=>e.preventDefault()
window.ondrop=e=>{e.preventDefault();openMovie(e.dataTransfer.files[0])}

function jump(i){
 leaveSeat()
 const [,,x,z,yaw,pitch]=views[i]
 Object.assign(aim,{x,z:i===0&&innerWidth/innerHeight<.68?46:z,yaw,pitch});stop();keys.clear();active=i;resize()
 dirty=true
}
function stop(){
 route=[];document.body.classList.remove('guiding')
 $('#walk span').textContent='เดินเข้าชม'
 dirty=true
}
const path=[[-13.4,18.3],[-13.4,13.9],[-13.4,10.45],[-11.4,10.45],[-10.5,10.7],[-9,10.95],[-8.2,12.61],[-7,13.52],[-3,13.52],[0,13.52],[0,11.9],[0,8.55],[0,4.25],[0,2.94]]
$('#walk').onclick=()=>{
 if(route.length)return stop()
 const {x,z}=aim
 let k=0
 if(z>17.5)k=0
 else if(x< -9.6&&z>12)k=z>14.5?1:Math.abs(x+13.4)<.69?2:1
 else if(x>=-8.9&&z>11&&z<15.8)k=Math.abs(x)<.77?9:7
 else if(x< -9.6&&z<12&&z>7)k=3
 else {jump(0);k=0}
 route=path.slice(k);document.body.classList.add('guiding');$('#walk span').textContent='หยุดเดิน'
}
$$('#views button').forEach((b,i)=>b.onclick=()=>jump(i))
const direction={KeyW:'w',ArrowUp:'w',KeyA:'a',ArrowLeft:'a',KeyD:'d',ArrowRight:'d',KeyS:'s',ArrowDown:'s',ShiftLeft:'shift',ShiftRight:'shift'}
addEventListener('keydown',e=>{
 if($('dialog[open]'))return
 if(e.target.matches?.('input,select')&&(e.key.startsWith('Arrow')||e.target.type==='datetime-local')&&e.key!=='Escape')return
 if(!ready||e.metaKey||e.ctrlKey||e.altKey)return
 if(e.code==='KeyR')jump(0)
 if(e.key==='Escape'){stop();showPanel(false);starShow.controls(false);standUp()}
 if(direction[e.code]){stop();keys.add(direction[e.code]);e.preventDefault()}
})
addEventListener('keyup',e=>keys.delete(direction[e.code]))
addEventListener('blur',()=>keys.clear())
$$('#pad button').forEach(b=>{
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);stop();keys.add(b.dataset.dir)}
 b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>keys.delete(b.dataset.dir)
})
let seated=false
function leaveSeat(){
 seated=false;$('#stand').hidden=true;dirty=true
}
function standUp(){
 if(!seated)return
 const r=Math.hypot(aim.x,aim.z),scale=passage(Math.round((r-3.64)/1.04))/r
 aim.x*=scale;aim.z*=scale
 leaveSeat()
}
$('#stand').onclick=standUp
function selectSeat(x,y){
 if(!document.body.classList.contains('hall'))return
 const ray=new T.Raycaster()
 ray.setFromCamera({x:2*x/innerWidth-1,y:1-2*y/innerHeight},camera)
 const [hit]=ray.intersectObjects(scene.children,false)
 if(!hit||!seatMeshes.includes(hit.object))return
 const m=new T.Matrix4()
 hit.object.getMatrixAt(hit.instanceId,m)
 const p=new T.Vector3().setFromMatrixPosition(m)
 Object.assign(aim,{x:p.x,z:p.z,yaw:Math.atan2(p.x,p.z),pitch:.42})
 seated=true;$('#stand').hidden=false;dirty=true
}
let drag=null,tap=null
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);tap=drag=[e.clientX,e.clientY];stop()}
canvas.onpointermove=e=>{
 if(!drag)return
 if(tap&&Math.hypot(tap[0]-e.clientX,tap[1]-e.clientY)>5)tap=null
 const speed=(e.pointerType==='touch'? .005:.0035)
 aim.yaw-=(e.clientX-drag[0])*speed
 aim.pitch=clamp(aim.pitch-(e.clientY-drag[1])*speed,-1.37,1.55)
 drag=[e.clientX,e.clientY];dirty=true
}
canvas.onpointerup=e=>{
 if(tap)selectSeat(e.clientX,e.clientY)
 drag=tap=null
}
canvas.onlostpointercapture=canvas.onpointercancel=()=>drag=tap=null
// Centre lines in front of the six rows, accounting for the reclined backrests.
function passage(row){return 3.18+row*1.04}
function inRow(r){
 const row=Math.round((r-3.18)/1.04)
 return row>=0&&row<6&&Math.abs(r-passage(row))<.105
}
function aisleOffset(x,z){
 const a=Math.atan2(x,z)
 return Math.abs(Math.sin(Math.round(a/(pi/3))*(pi/3)-a)*Math.hypot(x,z))
}
function walkStep(a,dx,dz){
 const x=a.x+dx,z=a.z+dz,r=Math.hypot(x,z),old=Math.hypot(a.x,a.z)
 if(old>2.82&&old<9.91&&r>2.82&&r<9.91){
  const across=aisleOffset(x,z)
  if(across>.336&&r>3.21&&r<9.48){
   const row=Math.round((old-3.18)/1.04)
   const gap=passage(row)
   if(row>=0&&row<6&&(inRow(old)||Math.abs(old-gap)<.305&&aisleOffset(a.x,a.z)<=.336)){
    // Follow a curved gap instead of colliding with the seat behind it.
    a.x=x*gap/r;a.z=z*gap/r;return
   }
  }
  if(allowed(x,z)){a.x=x;a.z=z;return}
 }
 if(allowed(x,a.z))a.x=x
 if(allowed(a.x,z))a.z=z
}
function allowed(x,z){
 if(Math.abs(x)>24||z< -22||z>51)return false
 const r=Math.hypot(x,z)
 if(r<10.95){
  if(r<2.83)return false
  if(r>9.94)return aisleOffset(x,z)<.68
  return r<=3.21||r>9.48||inRow(r)||aisleOffset(x,z)<=.336
 }
 // Leave a continuous path behind the six faceted exhibits.
 if(r<12.5){
  const t=Math.atan2(x,z)
  const j=Math.floor(t/(pi/3)+6)%6
  const theta=(j+.5)*pi/3
  const lateral=Math.abs(x*Math.cos(theta)-z*Math.sin(theta))
  const normal=x*Math.sin(theta)+z*Math.cos(theta)
  if(lateral<3.99&&normal<11.22)return false
  if(j===0&&lateral<1.02&&normal<12.44)return false
  if(j===5&&lateral<.86&&normal<12.18)return false
  if((j===1||j===3)&&lateral<1.57&&normal<11.62)return false
  if(aisleOffset(x,z)>.68&&aisleOffset(x,z)<1.47&&r<11.15)return false
 }
 if(z>16.32||x>15.51||x< -17.57||z< -15.1){
  if(x>9.48&&x<15.4&&z>15.9&&z<17.38)return false
  return true
 }
 if(x< -9.85&&z>12.08){
  if(z<14.6&&z>13.55&&(Math.abs(x+16.97)<.43||Math.abs(x+9.86)<.43))return false
  if(z<13.9&&z>12.05&&(Math.abs(x+16.46)<.22||Math.abs(x+10.34)<.22))return false
  return true
 }
 if(x< -9.16&&z>11.5)return Math.abs(x+13.4)<.69
 if(x< -16.18||x>14.12||z< -13.69)return false
 if(x>=-9.6&&x< -7.48&&z>13.1+(x+9.5)*1.04)return false
 if(z>14.88||z< -13.69)return false
 if(z>10.44&&z<11.37&&Math.abs(x)<1.64)return Math.abs(x)<.76
 return true
}
function frame(now){
 requestAnimationFrame(frame)
 if(!ready){last=now;return}
 const skyChanged=starShow.advance(now,renderer.getPixelRatio())
 const fading=animateControls(now)
 const dt=clamp((now-last)/1000,0,.085);last=now
 const drawing=skyChanged||fading||(projecting&&!clip.paused&&videoCallback===null)||dirty||keys.size||route.length||forceFrames>0
 if(forceFrames>0)forceFrames--
 if(!pace(now,drawing,dt))return
 starShow.uniforms.pixelScale.value=renderer.getPixelRatio()
 const a=aim, speed=dt*(keys.has('shift')?5.4:2.72)
 if(route.length){
  const [x,z]=route[0],dx=x-a.x,dz=z-a.z,d=Math.hypot(dx,dz)
  const turn=Math.atan2(-dx,-dz)-a.yaw
  a.yaw+=Math.atan2(Math.sin(turn),Math.cos(turn))*Math.min(1,dt*6)
  a.pitch+=((z<8?.33:0)-a.pitch)*Math.min(1,dt*4)
  const step=Math.min(d,dt*(d>7?5.8:2.9))
  if(d>.001){a.x+=dx/d*step;a.z+=dz/d*step}
  if(d<=step+.002)route.shift()
  if(!route.length)stop()
 }else if(keys.size){
  if(seated&&[...keys].some(k=>k!=='shift'))standUp()
  const f=+keys.has('w')-keys.has('s'),s=+keys.has('d')-keys.has('a'),k=speed/Math.max(1,Math.hypot(f,s))
  const dx=k*(s*Math.cos(a.yaw)-f*Math.sin(a.yaw)),dz=k*(-s*Math.sin(a.yaw)-f*Math.cos(a.yaw))
  walkStep(a,dx,dz)
 }
 const {x,z}=a,r=Math.hypot(x,z)
 const inside=x> -17.25&&x<15.1&&z> -14.7&&z<(x< -9.6?11.84:15.85)
 const hall=r<10.57
 let index=hall?(r<3.35?(active===5?5:4):3):inside?(Math.abs(x)<2.1&&z>10.5?2:6):x< -8&&z<24?1:0
 
 if(active!==index){active=index;resize()}
 $$('#views button').forEach((b,i)=>b.classList.toggle('on',i===index))
 document.body.classList.toggle('in',inside);document.body.classList.toggle('hall',hall);document.body.classList.toggle('exhibition',index===6)
 illuminate(now)
 const g=Math.abs(x+13.4)<1.89&&Math.abs(z-11.85)<2.39?1:0
 const blend=Math.min(1,dt*7)
 glassOp+=(g-glassOp)*blend
 dirty=fading||Math.abs(g-glassOp)>.001
 let doorway=false
 for(const port of portals){
  const across=Math.abs(x*port.c-z*port.s),along=x*port.s+z*port.c
  const near=across<1.58&&Math.abs(along-10.7)<(hall?1.88:2.36)
  const target=Number(near)
  port.op+=(target-port.op)*blend
  if(Math.abs(target-port.op)<.001)port.op=target
  else dirty=true
  if(port.op>0||near)doorway=true
  port.cover.visible=hall&&!near&&!port.op
 }
 for(const {mesh,base,portal,kind,sign} of doors){
  if(kind==='glass')mesh.position.x=base.x+sign*glassOp*.935
  else{
   mesh.position.x=base.x+sign*portal.op*1.098*portal.c
   mesh.position.z=base.z-sign*portal.op*1.098*portal.s
  }
 }
 const steps=x< -9.65&&x> -17.2?clamp((13.8-z)*.46875,0,.6):0
 camera.position.set(x,(seated?1.14:1.62)+(inside?.60:steps),z)
 camera.rotation.set(a.pitch,a.yaw,0,'YXZ')
 // Share depth across both light rigs. Never switch the auditorium lights at the threshold.
 renderer.clear()
 if(!hall||doorway)renderer.render(outside,camera)
 if(hall||doorway){
  updateSeats()
  renderer.render(scene,camera)
 }
}
function failed(e){
 console.error(e)
 $('#load').innerHTML='เปิดโมเดลไม่ได้ ตรวจสอบว่าเครื่องรองรับ WebGL 2'
}
function start(gltf){
 try{
  fitModel(gltf.scene);jump(0);toggleProjection(false);choose.disabled=false;$('#skyBtn').disabled=false
  ready=true;document.body.classList.add('ready');$('#load').hidden=true;requestAnimationFrame(frame)
 }catch(e){failed(e)}
}
const loader=new GLTFLoader()
if(window.modelBytes){loader.parse(window.modelBytes,'',start,failed);delete window.modelBytes}
else loader.load('building.glb',start,e=>{$('progress').value=e.total?Math.min(99,e.loaded/e.total*100):50},failed)
