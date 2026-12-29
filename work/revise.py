from pathlib import Path
import re
w=Path('web/dist')
def read(p):return p.read_text(encoding='utf-8-sig')
def save(p,s):p.write_text(s.strip()+'\n',encoding='utf8')
def cut(s,a,b,repl=''):return s[:s.index(a)]+repl+s[s.index(b,s.index(a)):]
p=w/'index.html'
s=read(p)
s=cut(s,'<button id="album"','<button id="help"','<button id="lights" title="ปรับไฟโดม" data-icon="light" aria-expanded="false" aria-controls="lighting"><span>ไฟโดม</span></button>')
s=cut(s,'<dialog id="photos"','<script type="module"')
s=s.replace('<div id="notice"', '''<aside id="lighting" hidden aria-label="ปรับแสงในโดม">
<div class="row"><strong>แสงในโดม</strong><button id="master">ปิดไฟทั้งหมด</button><button id="dismiss" title="ปิดแผงไฟ" data-icon="x"></button></div>
<div class="row"><button class="switch" id="house" aria-pressed="true">ไฟห้อง</button><input type="range" id="houseLevel" aria-label="ความสว่างไฟห้อง" value="44" min="0" max="100"><output id="housePct"></output></div>
<div class="row"><button class="switch" id="edge" aria-pressed="true">ไฟขอบ</button><input type="range" id="edgeLevel" aria-label="ความสว่างไฟขอบ" value="36" min="0" max="100"><output id="edgePct"></output></div>
<div class="row" id="colors"><button data-color="#d3ddff" title="ขาวนวล"></button><button data-color="#ffaf53" title="ส้ม"></button><button data-color="#ff2643" title="แดง"></button><button data-color="#be56ff" title="ม่วง"></button><button data-color="#367aff" title="น้ำเงิน"></button><button data-color="#24ffcc" title="เขียว"></button><input type="color" id="tint" title="เลือกสีเอง" aria-label="เลือกสีไฟขอบเอง" value="#d3ddff"></div>
</aside>
<button id="stand" hidden>ลุกจากที่นั่ง</button>
<div id="notice"''')
s=s.replace('<p>เลือก “ฉายวิดีโอ”','''<p>เดินจากทางเดินหลักเข้าช่องว่างระหว่างแถว หรือแตะเก้าอี้เพื่อนั่งชม กด “ลุกจากที่นั่ง” หรือเริ่มเดินเพื่อกลับไปยืนหน้าเก้าอี้</p>
<p>กด “ไฟโดม” เพื่อปรับแสงห้องและสีไฟขอบแยกกัน ปิดไฟทั้งหมดเพื่อให้ห้องมืด เมื่อเริ่มฉาย ระบบดับไฟและใช้แสงจากวิดีโอ คุณเปิดไฟเพิ่มได้ระหว่างฉาย เมื่อปิดวิดีโอ ระบบคืนค่าไฟก่อนฉาย</p>
<p>เลือก “ฉายวิดีโอ”''')
save(p,s)
p=w/'style.css'
s=read(p).replace(',#captions button','').replace(',#captions','')
s=cut(s,'#photos{','@media')
s+="""
#lighting,#stand{position:fixed;top:88px;bottom:auto;left:auto;right:2.8vw;transform:none;padding:14px 16px;border-radius:21px;background:#0b1c31f7;color:#f5f7fa;z-index:6;width:min(345px,95vw);display:block;box-shadow:0 8px 40px #0004}
#lights[aria-expanded=true],#lighting .switch[aria-pressed=true]{background:#ffca75;color:#132940}
#lighting strong{flex:1;font-size:16px}
#lighting .row+.row{margin-top:13px}
#lighting input[type=range]{flex:1;min-width:45px;accent-color:#ffca75;cursor:pointer}
#lighting output{width:40px;text-align:right;font-size:13px;font-variant-numeric:tabular-nums}
#lighting #dismiss{width:33px;padding:0}
#lighting .switch{width:88px;gap:6px}
.switch:before{content:"";width:7px;height:7px;border-radius:50%;background:currentColor}
#lighting #colors{padding:13px 0 2px;border-top:1px solid #ffffff25}
#colors button,#tint{width:29px;height:29px;padding:0;border:0;border-radius:50%;cursor:pointer}
#colors [aria-pressed=true]{outline:2px solid white;outline-offset:3px}
#tint{border-radius:7px;background:conic-gradient(red,yellow,lime,cyan,blue,magenta,red);padding:4px}
#tint::-webkit-color-swatch-wrapper{padding:0}
#tint::-webkit-color-swatch{border:2px solid #0b1c31;border-radius:4px}
#stand{top:auto;bottom:108px;right:50%;transform:translateX(50%);width:auto;font-size:14px;padding:0 18px;height:38px;border-radius:24px}
@media(max-width:680px){#lighting{top:63px;right:2.5vw}#stand{bottom:93px;right:6vw;transform:none}}
@media(max-height:510px){#lighting{top:54px;max-height:80dvh;overflow:auto}#stand{bottom:68px;right:5vw;transform:none}}
"""
save(p,s)
p=Path('scripts/web_assets.py')
s=cut(read(p),"(web/'renders')","def data")
s=cut(s,'for f in sorted','def read').replace("window.stills='+json.dumps(images)+';","").replace('import bpy','')
save(p,s)
p=w/'main.js'
s=read(p)
s=cut(s,"images:'","help:'","light:'M9 18h6M10 21h4M9 15c0-3-4-3-4-8a7 7 0 1 1 14 0c0 5-4 5-4 8Z',\n ")
s=cut(s,'const album=',"$('#help')")
s=cut(s," if($('dialog[open]')){"," if(!ready||e.metaKey"," if($('dialog[open]'))return\n if(e.target.matches('input')&&e.key.startsWith('Arrow'))return\n")
s=s.replace('renderer.shadowMap.type=T.PCFSoftShadowMap','renderer.shadowMap.type=T.PCFShadowMap')
s=cut(s,'const key=new','const entranceLight',"""// Three fixed directions sample the dome. Only their colour and strength vary.
const sectors=Array.from({length:3},(_,i)=>{
 const angle=i*2*Math.PI/3-Math.PI/2
 const lamp=new T.DirectionalLight(0xffffff,0)
 lamp.position.set(16*Math.cos(angle),19,16*Math.sin(angle))
 lamp.castShadow=true
 lamp.shadow.mapSize.set(1536,1536)
 Object.assign(lamp.shadow.camera,{left:-11,right:11,top:11,bottom:-11,near:8,far:40})
 lamp.shadow.bias=-.00022;lamp.shadow.normalBias=.014;lamp.shadow.radius=3
 lamp.shadow.autoUpdate=false
 scene.add(lamp)
 return {lamp,angle,colour:new T.Color(0)}
})
sun.shadow.autoUpdate=false
const casters=[],seatMeshes=[]
""")
s=s.replace('scene.add(sun,ambient,key,rim,entranceLight,doorLight)','scene.add(sun,ambient,entranceLight,doorLight)')
s=s.replace('   domeUV(o);o.material=screen','   domeUV(o);o.material=screen;screen.onBeforeCompile=shadeScreen')
s=s.replace('  mats.add(m)','  mats.add(m)\n  if(m.name.startsWith("Fluting"))m.onBeforeCompile=shadeWall')
s=s.replace('  transforms.forEach','  seatMeshes.push(o);o.receiveShadow=true;casters.push([o,true])\n  transforms.forEach')
s=s.replace('  o.castShadow=o.receiveShadow=!inside;scene.add(o)','''  o.receiveShadow=true
  if(m!==screen){casters.push([o,inside]);o.castShadow=!inside}
  scene.add(o)''')
s=s.replace(' batches.clear();renderer.shadowMap.needsUpdate=true',''' batches.clear()
 // Bake static shadow maps independently so the outer shell never blocks the dome lights.
 sun.shadow.needsUpdate=renderer.shadowMap.needsUpdate=true
 renderer.render(scene,camera)
 for(const [o,inside] of casters)o.castShadow=inside
 for(const {lamp} of sectors)lamp.shadow.needsUpdate=true
 renderer.shadowMap.needsUpdate=true''')

lighting=read(Path('work/lighting.js')).replace('const rays=[]',"""const srgb=Array.from({length:256},(_,v)=>new T.Color().setRGB(v/255,0,0,T.SRGBColorSpace).r)
const rays=[]""").replace('T.ColorManagement.toWorkingColorSpace /*linear*/ (pixels[i+c])','srgb[pixels[i+c]]')
lighting=re.sub(r'\.addScaledVector\(([^,]+),([^)]+)\)',r'.add(\1.clone().multiplyScalar(\2))',lighting)
s=s.replace('function domeUV(mesh)',lighting+'\nfunction domeUV(mesh)')
s=s.replace('function adjust(){','function adjust(){\n lastSample=-1;sampleDome.time=-Infinity')
s=cut(s,' projecting=on','function clearMovie',""" if(on&&!projecting){
  beforeMovie={tint:tint.value,levels:lightControls.map(({toggle,level})=>[toggle.ariaPressed,level.value])}
  setSwitch(0,false);setSwitch(1,false)
  showPanel(false)
 }else if(!on&&beforeMovie){
  tint.value=beforeMovie.tint
  beforeMovie.levels.forEach(([pressed,value],i)=>{
   lightControls[i].toggle.ariaPressed=pressed
   lightControls[i].level.value=value
  })
  beforeMovie=null;refreshLights()
 }
 projecting=on
 screen.map=on?texture:null
 screen.color.setHex(0xffffff)
 screen.needsUpdate=true
 dirty=true
}
""")
s=cut(s,' const dark=hall&&projecting',' const g=Math.abs(x+13.4)',' illuminate(hall,inside,now)\n')
s=s.replace(" if(e.key==='Escape')stop()"," if(e.key==='Escape'){stop();showPanel(false);standUp()}")
s=s.replace(" const [,,x,z,yaw,pitch]=views[i]"," leaveSeat()\n const [,,x,z,yaw,pitch]=views[i]")
s=s.replace('let drag=null',"""let seated=false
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
 const [hit]=ray.intersectObjects(seatMeshes,false)
 if(!hit)return
 const m=new T.Matrix4()
 hit.object.getMatrixAt(hit.instanceId,m)
 const p=new T.Vector3().setFromMatrixPosition(m)
 Object.assign(aim,{x:p.x,z:p.z,yaw:Math.atan2(p.x,p.z),pitch:.42})
 seated=true;$('#stand').hidden=false;dirty=true
}
let drag=null,tap=null""")
s=s.replace('drag=[e.clientX,e.clientY];stop()', 'tap=drag=[e.clientX,e.clientY];stop()')
s=s.replace(' if(!drag)return',' if(!drag)return\n if(tap&&Math.hypot(tap[0]-e.clientX,tap[1]-e.clientY)>5)tap=null')
s=s.replace('canvas.onlostpointercapture=canvas.onpointerup=()=>drag=null',"""canvas.onpointerup=e=>{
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
}""")
s=cut(s,'  if(r<3.16','\n }\n if(z>16.32',"""  return r<=3.21||r>9.48||inRow(r)||aisleOffset(x,z)<=.336""")
s=s.replace(' }else if(keys.size){',' }else if(keys.size){\n  if(seated&&[...keys].some(k=>k!==\'shift\'))standUp()')
s=cut(s,'  if(allowed(a.x+dx','\n }\n const {x,z}=a','  walkStep(a,dx,dz)')
s=s.replace('camera.position.set(x,1.62+', 'camera.position.set(x,(seated?1.14:1.62)+')
save(p,s)
p=Path('scripts/check_web.cjs')
s=read(p).replace("js.indexOf('function allowed')","js.indexOf('function passage')").replace('[4,5]','[3.9,5.5]')
s=s.replace("let uv","""for(let i=0;i<6;i++)for(let j=0;j<6;j++){
 const r=ctx.passage(i),t=j*Math.PI/3
 const aim={x:r*Math.sin(t),z:r*Math.cos(t)}
 for(let k=0;k<100;k++){
  const a=Math.atan2(aim.x,aim.z)
  ctx.walkStep(aim,.012*r*Math.cos(a),-.012*r*Math.sin(a))
  assert(ctx.allowed(aim.x,aim.z))
 }
 assert(Math.abs(Math.hypot(aim.x,aim.z)-r)<.1)
 assert(Math.hypot(aim.x-r*Math.sin(t),aim.z-r*Math.cos(t))>r*.93)
 const seat=r+.46
 assert(!ctx.allowed(seat*Math.sin(t+.46),seat*Math.cos(t+.46)))
}
let uv""").replace('assert(!html.includes(\'id="mode"\'))', '''for(const token of ['id="mode"','id="album"','window.stills','renders/','data:image/jpeg'])assert(!html.includes(token),token)''')
save(p,s)

