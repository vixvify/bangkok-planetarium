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

// Appended to the module in the QA build only. Synthetic local media, no external inputs.
;(async()=>{
 const host=window.chrome.webview,log=s=>host.postMessage(String(s))
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
 const check=(condition,msg)=>{if(!condition)throw Error(msg)}
 const until=async(predicate,msg)=>{
  for(let i=0;i<180;i++){if(predicate())return;await wait(65)}
  throw Error(msg+' '+$('#notice').textContent+' '+$('#load').textContent)
 }
 async function shot(name){
  await new Promise(resolve=>{
   host.addEventListener('message',resolve,{once:true})
   log(name)
  })
 }
 // Frame a known test target for a screenshot without changing the app controls.
 function frameNoon(){
  check($('#skyLook').hidden,'Unexpected daytime view button')
  const ray=starShow.uniforms.sunDir.value.clone().multiplyScalar(10.3)
  ray.y+=3.38;ray.sub(camera.position)
  aim.pitch=Math.atan2(ray.y,Math.hypot(ray.x,ray.z));aim.yaw=Math.atan2(-ray.x,-ray.z)
  dirty=true
 }
 const render=renderer.render.bind(renderer)
 let capture=[]
 renderer.render=(a,b)=>{
  render(a,b)
  if(a!==scene)return
  capture.push([performance.now(),film.value,domeLight.value,wash.value.r,wash.value.g,wash.value.b,clip.volume,renderer.info.render.triangles])
 }
 try{
  await until(()=>ready,'Scene startup')
  check(outside.children.filter(o=>o.material?.map?.isTexture&&o.name).length>=35,'Exhibit artwork')
  await wait(800)
  const gl=renderer.getContext(),info=gl.getExtension('WEBGL_debug_renderer_info')
  log('Renderer '+(info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):'unavailable'))
  log('Outside '+renderer.info.render.triangles+' triangles')
  check(lenses.length===2&&lenses.every(l=>Math.abs(l.flare.position.x)<.01&&Math.abs(l.flare.position.z)>2)&&lenses[0].front!==lenses[1].front,'Side mount alignment')
  jump(6);await wait(700);await shot('gallery')
  for(let i=0;i<6;i++){
   const port=portals[i]
   check(doors.filter(d=>d.kind==='portal'&&d.portal===port&&d.mesh.material.color.getHex()===0x403330).length===2,'Door count '+i)
   Object.assign(aim,{x:port.s*9.63,z:port.c*9.63,yaw:Math.PI+i*Math.PI/3,pitch:-.19});dirty=true
   await wait(960);check(port.op>.97,'Exit opening '+i)
   if(i===2)await shot('exit')
  }
  for(const [i,name] of [[5,'suit'],[2,'galaxy']]){
   const a=(i+.5)*Math.PI/3
   Object.assign(aim,{x:14.51*Math.sin(a),z:14.51*Math.cos(a),yaw:a,pitch:-.035});dirty=true
   await wait(500);await shot(name)
  }
  Object.assign(aim,{x:-12.9,z:8.6,yaw:-.22,pitch:0});dirty=true;await wait(500);await shot('walkway')
  jump(2);await wait(1250);await shot('lobby')
  aim.z=11.5;dirty=true;await wait(1300);await shot('threshold')
  const doorColor=ambient.color.clone()
  jump(3)
  await wait(1500)
  check(doorColor.equals(ambient.color),'Threshold lighting')
  check(portals.every(p=>p.cover.visible),'Lobby culling')
  aim.yaw=Math.PI;dirty=true;await wait(450);await shot('reverse')
  aim.yaw=0;dirty=true;await wait(500);await shot('hall');jump(4);await wait(450);await shot('sideView');jump(3);await wait(450)
  log('Inside '+renderer.info.render.triangles+' triangles')
  check(renderer.domElement.width===Math.floor(innerWidth*nativeScale),'Static resolution')
  check(renderer.info.render.triangles<1100000,'Seat culling')
  check(seatGroups.some(group=>group.near.count&&group.far?.count),'Distance meshes')
  selectSeat(innerWidth*.25,innerHeight*.734)
  check(seated,'Select seat')
  standUp()
  check(allowed(aim.x,aim.z),'Exit seat')
  jump(3)
  const chunks=[Uint8Array.from(atob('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'),c=>c.charCodeAt(0))]
  const movie=name=>new File(chunks,name,{type:'video/webm'})
  const playClip=clip.play.bind(clip)
  clip.play=()=>playClip().catch(e=>{log('Playback '+e.name+' '+e.message);throw e})
  for(const ev of ['loadeddata','playing','error','stalled','pause'])
   clip.addEventListener(ev,()=>log(ev+' state '+clip.readyState+' muted '+clip.muted+' source '+(clip.currentSrc===sourceURL)+' '+(clip.error?.message||'')))
  log('Test size '+movie('test').size)
  capture=[]
  openMovie(movie('Test.webm'))
  await until(()=>projecting&&film.value===1,'Open movie')
  check(capture.some(f=>f[1]>.01&&f[1]<.99),'Fade in')
  check(capture.every(f=>Math.abs(f[1]-f[6])<.001),'Audio ramp')
  check(levels().join()==='0.05,1','Lights changed on open')
  log('Opening samples '+capture.map(f=>f[1].toFixed(2)).join(' ').slice(0,340))
  $('#lights').click()
  check(!player.hidden&&!panel.hidden,'Parallel controls')
  await shot('playing')
  $('#min').click();await wait(190);await shot('options')
  check(player.scrollWidth<=player.clientWidth,'Player width')
  $('#min').click()
  jump(5);await wait(450);await shot('lens')
  check(lenses.length===2&&lenses.every(l=>l.m.emissive.getHex()>0&&l.flare.visible),'Lens light')
  const centralGlass=scene.children.filter(o=>o.material?.name==='Coated optics'&&!lenses.some(l=>l.m===o.material))
  const passiveZeiss=()=>centralGlass.length>0&&centralGlass.every(o=>o.material.emissive.getHex()===0)
  check(passiveZeiss(),'Passive Zeiss optics')
  $('#skyBtn').click();$('#skyToggle').click()
  await wait(1100)
  check(passiveZeiss()&&lenses.every(l=>l.flare.visible)&&film.value===1,'Mixed projection')
  await shot('both')
  $('#skyTonight').click();await wait(400)
  check(starShow.uniforms.daylight.value===0&&film.value===1&&lenses.every(l=>l.flare.visible&&l.m.emissive.getHex()>0),'Movie light at night')
  $('#skyDay').click();await wait(350)
  $('#skyToggle').click();await wait(1100)
  check(passiveZeiss()&&lenses.every(l=>l.flare.visible)&&film.value===1,'Video remains active')
  $('#skyHide').click();$('#lights').click()
  jump(3)
  capture=[]
  $('#colors button:nth-child(3)').click()
  $('#house').click()
  await until(()=>domeLight.value===0&&!lights.some(track=>track.active(performance.now())),'Light fade')
  check(capture.some(f=>f[2]>.001&&f[2]<.049&&f[4]>0&&f[4]<.76),'Colour transition')
  check(!clip.paused&&film.value===1,'Light interrupted screening')
  $('#house').click();await wait(225)
  const middle=domeLight.value
  $('#house').click()
  check(Math.abs(lights[0].value(performance.now())-middle)<.2,'Reverse fade')
  await wait(1050)
  await shot('changed')
  $('#house').click();await wait(1000)
  $('#play').click()
  check(clip.paused,'Pause')
  capture=[]
  openMovie(movie('Second.webm'))
  await until(()=>$('#title').textContent==='Second.webm'&&film.value===1,'Replace movie')
  check(capture.some(f=>f[1]===0)&&capture.some(f=>f[1]>.1&&f[1]<.9),'Replace ramp')
  $('#houseLevel').value='26';$('#houseLevel').dispatchEvent(new Event('input'))
  await wait(400)
  capture=[]
  $('#end').click()
  await until(()=>!projecting&&!sourceURL,'Close movie')
  check(capture.some(f=>f[1]>.01&&f[1]<.99),'Fade out')
  check(tint.value==='#ff002a'&&levels().join()==='0.26,1','Keep latest light settings')
  await shot('closed')
  check(lenses.every(l=>!l.flare.visible),'Lens blackout')
  $('#colors button:first-child').click()
  $('#houseLevel').value='5';$('#houseLevel').dispatchEvent(new Event('input'))
  $('#skyBtn').click();$('#skyToggle').click();await wait(1100)
  check(passiveZeiss()&&lenses.every(l=>l.flare.visible&&l.m.emissive.b>.8)&&!film.value,'Only side projectors emit daylight')
  jump(5);await wait(500);await shot('sideDay')
  jump(3);await wait(350)
  frameNoon();await wait(450);await shot('noon')
  check($('#skyControls').scrollWidth<=$('#skyControls').clientWidth,'Sky controls width')
  $('#skyToggle').click();$('#skyHide').click();jump(3)
  $('#master').click()
  await wait(1050)
  check(wash.value.getHex()===0&&domeLight.value===0,'Blackout')
  $('#dismiss').click()
  $('#skyBtn').click()
  const prior=JSON.stringify(aim)
  $('#skyToggle').click();await wait(1150)
  check(JSON.stringify(aim)===prior,'Camera moved on power')
  check($('#fromTime').value.endsWith('T12:00')&&starShow.uniforms.daylight.value===1,'Day preset')
  frameNoon();await wait(650);await shot('sun')
  const tomorrow=$('#toTime').value
  $('#speed').value='3600';$('#skySeek').value=7480;$('#skySeek').dispatchEvent(new Event('input'));$('#skyPlay').click()
  await wait(610)
  check($('#skyTime').textContent.includes('  06:'),'Skip from dawn to noon')
  $('#skySeek').value=9990;$('#skySeek').dispatchEvent(new Event('input'));$('#skyPlay').click()
  await wait(400)
  check($('#fromTime').value===tomorrow&&Number($('#skySeek').value)<800,'Continuous rollover')
  log('Dawn and next-day rollover OK')
  $('#speed').value='1'
  $('#skyToggle').click();jump(3)
  $('#fromTime').value='2026-12-27T20:00'
  $('#toTime').value='2026-12-28T06:00'
  $('#fromTime').dispatchEvent(new Event('change'))
  $('#skyToggle').click()
  await wait(1250)
  check(starShow.uniforms.sunDir.value.y<-.42,'Sun altitude')
  check(starShow.uniforms.daylight.value===0,'Night')
  const northPole=new T.Vector3(0,0,1).applyMatrix3(starShow.uniforms.horizontal.value)
  check(Math.abs(Math.asin(northPole.y)*180/Math.PI-13.72)<.2,'Bangkok pole altitude')
  const north=new T.Vector3(1,0,-1).normalize(),east=new T.Vector3(1,0,1).normalize()
  check(northPole.dot(north)>.96,'North direction')
  const sun=starShow.uniforms.sunDir.value
  const az=(Math.atan2(sun.dot(east),sun.dot(north))*180/Math.PI+360)%360
  check(Math.abs(az-250.66)<.2,'Sun azimuth')
  check(scene.children.some(o=>o.isPoints&&o.geometry.attributes.position.count===784),'Sky catalogue')
  check(!$('#skyLook').hidden,'Night view button')
  check(passiveZeiss()&&!film.value&&lenses.length===2&&lenses.every(l=>!l.flare.visible&&l.m.emissive.getHex()===0),'No light in night sky mode')
  await shot('skyHall')
  jump(5);await wait(500);await shot('sideNight')
  jump(3)
  $('#skyLook').click();await wait(520);await shot('night')
  capture=[]
  for(let i=0;i<52;i++){
   aim.yaw+=.008;dirty=true;await new Promise(requestAnimationFrame)
   check(renderer.getPixelRatio()===nativeScale,'Star pixel ratio')
  }
  log('Sky pan '+(1000*(capture.length-1)/(capture.at(-1)[0]-capture[0][0])).toFixed(1)+' FPS')
  $('#speed').value='200';$('#speed').dispatchEvent(new Event('change'))
  check($('#speed').value==='200','200x option')
  const start200=performance.now(),pos200=Number($('#skySeek').value)
  await wait(1100)
  const factor=(Number($('#skySeek').value)-pos200)*3600/(performance.now()-start200)
  log('200x measured '+factor.toFixed(1))
  check(Math.abs(factor-200)<25,'200x acceleration')
  $('#speed').value='3600';$('#speed').dispatchEvent(new Event('change'))
  await wait(750)
  check(Number($('#skySeek').value)>400,'Acceleration')
  $('#skyPlay').click()
  const paused=$('#skyTime').textContent
  await wait(330)
  check($('#skyTime').textContent===paused,'Pause sky')
  $('#skyLoop').checked=true;$('#skySeek').value=9950;$('#skySeek').dispatchEvent(new Event('input'));$('#skyPlay').click()
  await wait(650)
  check(Number($('#skySeek').value)<2000,'Loop')
  $('#skyLoop').checked=false;$('#skySeek').value=9950;$('#skySeek').dispatchEvent(new Event('input'));$('#skyPlay').click()
  await wait(650)
  check($('#skySeek').value==='10000','Stop at end')
  $('#fromTime').value='2026-12-27T12:00';$('#fromTime').dispatchEvent(new Event('change'))
  await wait(400)
  check(starShow.uniforms.daylight.value===1,'Noon')
  check(lenses.every(l=>l.flare.visible&&l.m.emissive.b>.8)&&passiveZeiss(),'Daylight restored')
  frameNoon();await wait(500);await shot('day')
  $('#fromTime').value='2026-12-27T18:25';$('#fromTime').dispatchEvent(new Event('change'));await wait(400)
  const daylight=starShow.uniforms.daylight.value
  check(daylight>0&&daylight<1&&lenses.every(l=>l.m.emissive.b>0&&l.m.emissive.b<.8),'Twilight')
  log('Day, twilight, full night and concurrent film checks OK')
  $('#skyToggle').click();$('#skyHide').click()
  $('#master').click()
  jump(3)
  await wait(1050)
  check(passiveZeiss()&&lenses.every(l=>!l.flare.visible&&l.m.emissive.getHex()===0),'Projection off')
  jump(5)
  Object.assign(aim,{x:1.09,z:4.1,yaw:.42,pitch:-.23})
  $('#houseLevel').value='95';$('#houseLevel').dispatchEvent(new Event('input'));dirty=true
  await wait(600);await shot('mount')
  jump(3);await wait(650)
  capture=[]
  const end=performance.now()+2900
  while(performance.now()<end){
   aim.yaw+=.009;dirty=true
   await new Promise(requestAnimationFrame)
  }
  const seconds=(capture.at(-1)[0]-capture[0][0])/1000
  log('Pan '+innerWidth+'x'+innerHeight+' CSS pixels, '+renderer.domElement.width+'x'+renderer.domElement.height+' render pixels, '+((capture.length-1)/seconds).toFixed(1)+' FPS')
  await wait(750)
  check(renderer.domElement.width===Math.floor(innerWidth*nativeScale),'Restore resolution')
  log('PASS')
 }catch(e){log('FAIL '+e.message+' '+e.stack?.slice(0,300))}
})()


