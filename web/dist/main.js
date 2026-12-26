import * as T from 'three'
import {GLTFLoader} from './vendor/examples/jsm/loaders/GLTFLoader.js'
import {mergeGeometries} from './vendor/examples/jsm/utils/BufferGeometryUtils.js'
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)]
const icons={
 images:'M4 3h16v18H4z M4 16l5-5 4 4 3-3 4 4 M14 8h.5',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 2.8Q12 12 12 14M12 17v.2',
 full:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',
 x:'M5 5l14 14M5 19 19 5',sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
 star:'M12 2Q12 12 22 12Q12 12 12 22Q12 12 2 12Q12 12 12 2M19 2v5M16.5 4.5h5',
 galaxy:'M13 12c0-3-5-1-3 2 2 4 9 1 8-4C16 2 4 4 3 13m8-1c0 3 5 1 3-2-2-4-9-1-8 4 2 8 14 6 15-3',
 walk:'M13 4a1.4 1.4 0 1 1 0-.1M6 12V9l6-3 3 5 4 1M12 6l-2 8 5 3 1 5M10 14l-1 4-4 4',
 dome:'M2 20h20M4 20v-7h16v7M6 13a6 6 0 1 1 12 0M10 20v-4h4v4',
 door:'M3 21h18M5 21V4l11-2v19m0-15h3v15M12 12h.3',
 chair:'M5 12V6q0-3 3-3h8q3 0 3 3v6M5 20v2m14-2v2M3 18v-6h3v3h12v-3h3v6q0 2-2 2H5q-2 0-2-2Z',
 zeiss:'M9 9a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M22 9a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M9 8h6m-6 2h6m-7 11 4-11 4 11',
 eye:'M2 12Q12-4 22 12Q12 28 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0'
}
const views=[
 ['หน้าอาคาร','dome',1,36,.05,.166],['ทางเข้า','door',-13.4,19.4,0,.091],
 ['ประตูห้องฉาย','eye',0,14.7,0,-.055],['ห้องฉาย','chair',0,8.41,0,.129],['เครื่องฉาย','zeiss',-2.48,1.62,-.98,.39]]
const album=[['front','ด้านหน้า'],['front-left','เฉียงซ้าย'],['front-right','เฉียงขวา'],['facade','ป้ายและผนัง'],['entrance','ทางเข้า'],['aerial','มุมสูง · แนวหลังคาโดยประมาณ'],['rear','ด้านหลัง · รูปทรงโดยประมาณ'],['portal','ประตูห้องฉาย'],['auditorium','ห้องฉายดาว'],['projector','เครื่องฉายดาว'],['optics','Carl Zeiss Mark IV'],['stars','ท้องฟ้ากลางคืน'],['galaxy','กาแล็กซี'],['cutaway','ผังที่นั่งโดยประมาณ'],['section','ภาพตัดอาคาร']]
let photo=0
function showPhoto(i){
 photo=(i+album.length)%album.length
 const [file,caption]=album[photo]
 $('#still').src=window.stills?.[file]||'renders/'+file+'.jpg'
 $('#still').alt=caption
 $('#captions span').textContent=caption+'   ·   '+(photo+1)+' / '+album.length
}
$('#album').onclick=()=>{showPhoto(photo);$('#photos').showModal()}
$('#prev').onclick=()=>showPhoto(photo-1)
$('#next').onclick=()=>showPhoto(photo+1)
$('#help').onclick=()=>$('#how').showModal()
$$('.close').forEach(b=>b.onclick=()=>b.parentElement.close())
if(!document.fullscreenEnabled)$('#full').hidden=true
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
$('#views').innerHTML=views.map(([n,i])=>'<button data-icon="'+i+'">'+n+'</button>').join('')
$$('[data-icon]').forEach(b=>{
 b.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[b.dataset.icon]+'"/></svg>')
 if(b.title)b.setAttribute('aria-label',b.title)
})
const scene=new T.Scene(), camera=new T.PerspectiveCamera(55,1,.035,220)
const canvas=document.createElement('canvas')
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'})
$('#world').append(canvas)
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
const key=new T.PointLight(0xfff6ea,88,17)
key.position.set(-1,6.9,1)
const rim=new T.PointLight(0xbcd4ff,66,14)
rim.position.set(3.5,4.6,-3)
const entranceLight=new T.PointLight(0xfff1d3,20,7)
entranceLight.position.set(-13.4,3.38,13.4)
const doorLight=entranceLight.clone();doorLight.position.set(0,3.7,13.03)
scene.add(sun,ambient,key,rim,entranceLight,doorLight)
const ground=new T.Mesh(new T.PlaneGeometry(160,160),new T.MeshStandardMaterial({color:0xa2acb1,roughness:.93}))
ground.rotation.x=-Math.PI/2;ground.position.y=-.022;ground.receiveShadow=true;scene.add(ground)
const sky=document.createElement('canvas');sky.width=512;sky.height=256
const ctx=sky.getContext('2d')
const grad=ctx.createLinearGradient(0,0,0,256)
;[[0,'#658bbc'],[.29,'#98c6ea'],[.47,'#eef4ff'],[.5,'#cedae3'],[.62,'#8d929f'],[1,'#585e6b']].forEach(([t,c])=>grad.addColorStop(t,c))
ctx.fillStyle=grad;ctx.fillRect(0,0,512,256)
for(let j=0;j<9;j++){ctx.fillStyle=j%2?'#64748b':'#9faebb';ctx.fillRect(42*j+12,120,21,25)}
const env=new T.CanvasTexture(sky);env.mapping=T.EquirectangularReflectionMapping;env.colorSpace=T.SRGBColorSpace
scene.environment=env;scene.environmentIntensity=.42
scene.fog=new T.Fog(0xd9e3eb,39,85)
document.body.style.background='linear-gradient(#92bfe6,#e6eff7 60%,#dae5ed)'
const pi=Math.PI,clamp=T.MathUtils.clamp
const doors=[],chairs=new Map(),batches=new Map(),mats=new Set()
let screen,mode=0,field,nebula,active=-1,ready=false
const aim={x:1,z:36,pitch:.16,yaw:0},keys=new Set()
let route=[],glassOp=0,portalOp=0,dirty=true,last=0,forceFrames=5
function resize(){
 const w=innerWidth,h=innerHeight
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5,Math.sqrt(2350000/(w*h))))
 renderer.setSize(w,h);camera.aspect=w/h
 const focal=active===0?Math.max(51,Math.atan(.918/camera.aspect)*360/pi):active===4?68:75
 camera.fov=Math.min(focal,103);camera.updateProjectionMatrix();dirty=true
}
addEventListener('resize',resize)
function fitModel(model){
 model.updateMatrixWorld(true)
 model.traverse(o=>{
  if(!o.isMesh)return
  const name=o.userData.name||o.name.replaceAll('_',' '), m=o.material
  const center=new T.Box3().setFromObject(o).getCenter(new T.Vector3())
  const {x,y,z}=center
  if(m.name.includes('Studio matte'))return
  m.side=T.DoubleSide
  if(m.name.includes('projection surface')){
   screen=new T.MeshBasicMaterial({color:0xe4e8f2,side:T.DoubleSide,toneMapped:false})
   o.material=screen
  }
  if(m.name.includes('Recliner')||m.name.includes('Salmon')||m.name.includes('Seat |'))m.roughness=.65
  if(m.name.includes('bronze | letters')){m.color.setHex(0xc67522);m.metalness=.46}
  if(m.name.includes('glass')||m.name.includes('Low-E')){m.metalness=.57;m.envMapIntensity=.23}
  mats.add(m)
  if((o.parent.userData.name||o.parent.name).startsWith('Bank')||name.startsWith('Bank ')&&name.includes('row')){
   if(!chairs.has(o.geometry))chairs.set(o.geometry,{m,transforms:[]})
   chairs.get(o.geometry).transforms.push(o.matrixWorld.clone());return
  }
  let moving=null
  if(/^(Smoked entrance leaf|Stile|Fixing|Pull)/.test(name)&&Math.abs(x+13.4)<.94) moving=['glass',x< -13.41?-1:1]
  if(/^(Leaf|Red laminate|Blue inset|Door handle|Bracket|Inlay)/.test(name)&&Math.abs(x)<1.2&&z>10.6) moving=['portal',x<0?-1:1]
  if(name.startsWith('Radius surround')){
   const frame=o.material=m.clone()
   frame.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 framePos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nframePos=position;')
    shader.fragmentShader='varying vec3 framePos;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(abs(framePos.x)<1.08 && framePos.y<2.604) discard;')
   }
  }
  if(moving||o.material!==m){
   const mesh=new T.Mesh(o.geometry,o.material);mesh.applyMatrix4(o.matrixWorld)
   if(moving)doors.push({mesh,base:mesh.position.x,kind:moving[0],sign:moving[1]})
   scene.add(mesh);return
  }
  const inside=Math.hypot(x,z)<10.65&&y<5.35&&!name.includes('foundation')
  const id=m.uuid+inside
  if(!batches.has(id))batches.set(id,{m,inside,geos:[]})
  const g=o.geometry.clone().applyMatrix4(o.matrixWorld)
  for(const a in g.attributes)if(!['normal','position'].includes(a))g.deleteAttribute(a)
  if(!g.index)g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i))
  batches.get(id).geos.push(g)
 })
 for(const [geo,{m,transforms}] of chairs){
  const o=new T.InstancedMesh(geo,m,transforms.length)
  transforms.forEach((t,i)=>o.setMatrixAt(i,t));scene.add(o)
 }
 for(const {m,inside,geos} of batches.values()){
  const o=new T.Mesh(mergeGeometries(geos),m)
  o.castShadow=o.receiveShadow=!inside;scene.add(o)
 }
 if(!screen||!chairs.size)throw Error('Missing dome or seating')
 batches.clear();renderer.shadowMap.needsUpdate=true
}

function skyImage(galaxy){
 const cn=document.createElement('canvas');cn.width=2048;cn.height=1024
 const c=cn.getContext('2d')
 c.fillStyle='#020719';c.fillRect(0,0,2048,1024)
 let seed=285
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 if(galaxy){
  c.globalCompositeOperation='lighter'
  for(let i=0;i<1450;i++){
   let x=rand()*2048,y=293+114*Math.sin(x*pi/1024+.48)+(rand()+rand()+rand()-1.5)*113,r=rand()*104+7
   const color=['#32175213','#02327515','#ea567415','#14b9ff11'][i%4]
   for(const u of [x,x-2048,x+2048]){
    if(u< -r||u>2048+r)continue
    const p=c.createRadialGradient(u,y,0,u,y,r);p.addColorStop(0,color);p.addColorStop(1,'#00000000')
    c.fillStyle=p;c.fillRect(u-r,y-r,2*r,2*r)
   }
  }
 }
 for(let i=0;i<9300;i++){
  const u=rand()*2048,v=rand()*512
  c.fillStyle='rgba(208,229,255,'+(.33+rand()*.67)+')'
  c.beginPath();c.arc(u,v,rand()**6*1.33+.46,0,pi*2);c.fill()
 }
 const map=new T.CanvasTexture(cn);map.mapping=T.EquirectangularReflectionMapping
 map.colorSpace=T.SRGBColorSpace
 return map
}
function lighting(state){
 mode=state
 $$('#mode button').forEach((b,i)=>{b.classList.toggle('on',i===state);b.setAttribute('aria-pressed',i===state)})
 if(!screen)return
 screen.color.setHex(state?0xffffff:0xdde4ef)
 if(state){
  const texture=state===1?(field??=skyImage(false)):(nebula??=skyImage(true))
  screen.onBeforeCompile=s=>{
   s.uniforms.showMap={value:texture}
   s.vertexShader='varying vec3 ray;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nray=position;')
   s.fragmentShader='uniform sampler2D showMap; varying vec3 ray;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nvec3 d=normalize(ray); diffuseColor.rgb=texture2D(showMap, vec2(.5+atan(d.x,d.z)/6.2831853,.5+asin(d.y)/3.1415926)).rgb;')
  }
 }else screen.onBeforeCompile=()=>{}
 screen.customProgramCacheKey=()=>String(state)
 screen.needsUpdate=true
 for(const m of mats){
  if(m.name.startsWith('Horizon'))m.emissiveIntensity=state?.27:1.4
  if(m.name.startsWith('Floor strip'))m.emissiveIntensity=state?3:.16
 }
 dirty=true
}
function jump(i){
 const [,,x,z,yaw,pitch]=views[i]
 Object.assign(aim,{x,z,yaw,pitch});stop();keys.clear();active=i;resize()
 if(i<3)lighting(0)
 if(i===4&&mode)lighting(0)
 dirty=true
}
function stop(){
 route=[];document.body.classList.remove('guiding')
 $('#walk span').textContent='เดินเข้าชม'
 dirty=true
}
const path=[[-13.4,18.3],[-13.4,13.9],[-13.4,10.45],[-11.4,10.45],[-10.5,10.7],[-9,11.94],[-7,13.52],[-3,13.52],[0,13.52],[0,11.9],[0,8.55],[0,4.25],[0,2.94]]
$('#walk').onclick=()=>{
 if(route.length)return stop()
 const {x,z}=aim
 let k=0
 if(z>17.5)k=0
 else if(x< -9.6&&z>12)k=z>14.5?1:2
 else if(x>=-8.9&&z>11&&z<15.8)k=7
 else if(x< -9.6&&z<12&&z>7)k=3
 else {jump(0);k=0}
 route=path.slice(k);document.body.classList.add('guiding');$('#walk span').textContent='หยุดเดิน'
}
$$('#views button').forEach((b,i)=>b.onclick=()=>jump(i))
$$('#mode button').forEach((b,i)=>b.onclick=()=>{lighting(i);aim.pitch=i?.56:.14})
const direction={KeyW:'w',ArrowUp:'w',KeyA:'a',ArrowLeft:'a',KeyD:'d',ArrowRight:'d',KeyS:'s',ArrowDown:'s',ShiftLeft:'shift',ShiftRight:'shift'}
addEventListener('keydown',e=>{
 if($('dialog[open]')){
  if($('#photos').open&&e.key.startsWith('Arrow'))showPhoto(photo+(e.key==='ArrowLeft'?-1:1))
  return
 }
 if(!ready||e.metaKey||e.ctrlKey||e.altKey)return
 if(e.code==='KeyR')jump(0)
 if(e.key==='Escape')stop()
 if(['1','2','3'].includes(e.key)){if(active<3)jump(3);lighting(+e.key-1);aim.pitch=mode?.56:.15}
 if(direction[e.code]){stop();keys.add(direction[e.code]);e.preventDefault()}
})
addEventListener('keyup',e=>keys.delete(direction[e.code]))
addEventListener('blur',()=>keys.clear())
$$('#pad button').forEach(b=>{
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);stop();keys.add(b.dataset.dir)}
 b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>keys.delete(b.dataset.dir)
})
let drag=null
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY];stop()}
canvas.onpointermove=e=>{
 if(!drag)return
 const speed=(e.pointerType==='touch'? .005:.0035)
 aim.yaw-=(e.clientX-drag[0])*speed
 aim.pitch=clamp(aim.pitch-(e.clientY-drag[1])*speed,-1.37,1.55)
 drag=[e.clientX,e.clientY];dirty=true
}
canvas.onlostpointercapture=canvas.onpointerup=()=>drag=null
function allowed(x,z){
 if(Math.abs(x)>24||z< -22||z>51)return false
 const r=Math.hypot(x,z)
 if(r<10.95){
  if(r<2.83)return false
  if(r>9.94)return z>0&&Math.abs(x)<.76
  if(r<3.16||r>9.48)return true
  return Math.abs(Math.sin(Math.round(Math.atan2(x,z)/(pi/3))*(pi/3)-Math.atan2(x,z))*r)<.336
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
 if(x< -16.8||x>14.7||z< -14.3)return false
 if(x< -7.48&&z>13.1+(x+9.5)*1.04)return false
 if(z>15.4||z< -14)return false
 if(z>10.44&&z<11.37&&Math.abs(x)<1.64)return Math.abs(x)<.76
 return true
}
function frame(now){
 requestAnimationFrame(frame)
 if(!ready||$('dialog[open]')){last=now;return}
 const dt=clamp((now-last)/1000,0,.085);last=now
 if(!dirty&&!keys.size&&!route.length&&forceFrames--<0)return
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
  const f=+keys.has('w')-keys.has('s'),s=+keys.has('d')-keys.has('a'),k=speed/Math.max(1,Math.hypot(f,s))
  const dx=k*(s*Math.cos(a.yaw)-f*Math.sin(a.yaw)),dz=k*(-s*Math.sin(a.yaw)-f*Math.cos(a.yaw))
  if(allowed(a.x+dx,a.z))a.x+=dx
  if(allowed(a.x,a.z+dz))a.z+=dz
 }
 const {x,z}=a,r=Math.hypot(x,z)
 const inside=x> -17.25&&x<15.1&&z> -14.7&&z<(x< -9.6?11.84:15.85)
 const hall=r<10.57
 let index=hall?(r<3.35?4:3):inside?2:x< -8&&z<24?1:0
 const aspect=innerWidth/innerHeight
 if(active!==index){active=index;resize()}
 $$('#views button').forEach((b,i)=>b.classList.toggle('on',i===index))
 document.body.classList.toggle('in',inside);document.body.classList.toggle('hall',hall)
 const dark=hall&&mode
 sun.intensity=inside?0:2.14;ambient.intensity=dark?.115:inside?1.09:1.64
 key.intensity=dark?1.4:88;rim.intensity=dark?7:66
 scene.environmentIntensity=dark?.035:.42
 const g=Math.abs(x+13.4)<1.89&&Math.abs(z-11.85)<2.39?1:0
 const p=Math.abs(x)<1.78&&Math.abs(z-10.7)<2.36?1:0
 glassOp+=(g-glassOp)*Math.min(1,dt*7)
 portalOp+=(p-portalOp)*Math.min(1,dt*7)
 for(const d of doors)d.mesh.position.x=d.base+d.sign*(d.kind==='glass'?glassOp*.935:portalOp*1.098)
 dirty=Math.abs(g-glassOp)+Math.abs(p-portalOp)>.001
 const steps=x< -9.65&&x> -17.2?clamp((13.8-z)*.46875,0,.6):0
 camera.position.set(x,1.62+(inside?.60:steps),z)
 camera.rotation.set(a.pitch,a.yaw,0,'YXZ')
 renderer.render(scene,camera)
}
function failed(e){
 console.error(e)
 $('#load').innerHTML='เปิดโมเดลไม่ได้ ลองเปิดด้วย Chrome หรือ Edge ที่รองรับ WebGL 2'
}
function start(gltf){
 try{
  fitModel(gltf.scene);jump(0);lighting(0)
  ready=true;document.body.classList.add('ready');$('#load').hidden=true;requestAnimationFrame(frame)
 }catch(e){failed(e)}
}
const loader=new GLTFLoader()
if(window.modelBytes)loader.parse(window.modelBytes,'',start,failed)
else loader.load('building.glb',start,e=>{$('progress').value=e.total?Math.min(99,e.loaded/e.total*100):50},failed)
