from pathlib import Path
root=Path('web/dist')
def read(p):return p.read_text(encoding='utf-8-sig')
def write(p,s):p.write_text(s.rstrip()+'\n',encoding='utf8')
def cut(s,start,end,value):return s[:s.index(start)]+value+s[s.index(end,s.index(start)):]
p=root/'main.js'
s=read(p)
s=s.replace('let beforeMovie=null',"""// Independent, interruptible fades. A quick reversal starts at the visible value.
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
let closing=false,queuedMovie=null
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
}""")
s=s.replace("function refreshLights(){","""function refreshLights(duration=850){
 const now=performance.now()
 const targets=[...levels(),...new T.Color(tint.value).toArray()]
 lights.forEach((track,i)=>track.set(targets[i],now,duration))""")
s=s.replace('function setSwitch(i,on){','function setSwitch(i,on,duration){').replace('toggle.ariaPressed=String(on)\n refreshLights()','toggle.ariaPressed=String(on)\n refreshLights(duration)').replace('setSwitch(i,+level.value>0)','setSwitch(i,+level.value>0,230)')
s=s.replace(' if(open&&!player.hidden)player.hidden=true\n if(!open&&projecting)player.hidden=false',' document.body.classList.toggle("adjusting",open)')
s=s.replace(' const [house,edge]=levels()',' const house=lights[0].value(now),edge=lights[1].value(now)').replace(' domeLight.value=house;film.value=projecting?1:0\n wash.value.set(tint.value).multiplyScalar(edge)',' domeLight.value=house\n wash.value.setRGB(lights[2].value(now),lights[3].value(now),lights[4].value(now)).multiplyScalar(edge)')
s=s.replace('multiplyScalar(.73)','multiplyScalar(.73*film.value)').replace('multiplyScalar(.12)','multiplyScalar(.12*film.value)')
s=s.replace('  vec3 screenLight = film*outgoingLight + base;\n  outgoingLight = screenLight + max(vec3(0.),1.0-screenLight)*cove;',"""  vec3 litDome = base + (1.0-base)*cove;
  outgoingLight = litDome + (1.0-litDome)*(film*outgoingLight);""")
s=cut(s,"function toggleProjection(on){","function notice(msg)", """function toggleProjection(on){
 projecting=on
 screen.map=on?texture:null
 screen.color.setHex(0xffffff)
 screen.needsUpdate=true
 dirty=true
}
function releaseMovie(){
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
""")
s=s.replace(" clearMovie()\n sourceURL=URL.createObjectURL(f)",""" closeMovie(f)
}
function loadMovie(f){
 clip.volume=0
 sourceURL=URL.createObjectURL(f)""").replace(" if(!seated)watch()", " if(!seated&&!document.body.classList.contains('hall'))watch()")
s=s.replace('clearMovie();notice','releaseMovie();notice').replace(" if(!sourceURL)return\n if(Math.max"," if(!sourceURL||clip.currentSrc!==sourceURL||projecting)return\n if(Math.max")
s=s.replace(' adjust();toggleProjection(true);sync()',""" for(const part of sectors)part.colour.setRGB(0,0,0)
 adjust();toggleProjection(true);sync()
 movieFade.set(1,performance.now(),1000)""")
s=s.replace("$('#end').onclick=clearMovie","$('#end').onclick=()=>closeMovie()")
s=s.replace("file.onchange=()=>openMovie(file.files[0])","file.onchange=()=>{openMovie(file.files[0]);file.value=''}")
s=s.replace(" if(!ready||$('dialog[open]')){last=now;return}",""" if(!ready){last=now;return}
 const fading=animateControls(now)""")
s=s.replace(' if(!(projecting&&!clip.paused)&&!dirty', ' if(!fading&&!(projecting&&!clip.paused)&&!dirty')
s=s.replace(' dirty=Math.abs(g-glassOp)+Math.abs(p-portalOp)>.001',' dirty=fading||Math.abs(g-glassOp)+Math.abs(p-portalOp)>.001')
s=s.replace("$('#help').onclick=()=>$('#how').showModal()", "$('#help').onclick=()=>{keys.clear();stop();$('#how').showModal()}")
s=s.replace('ลองเปิดด้วย Chrome หรือ Edge ที่รองรับ WebGL 2','ตรวจสอบว่าเครื่องรองรับ WebGL 2').replace('ที่เบราว์เซอร์รองรับ','ที่เครื่องรองรับ')
write(p,s)
p=root/'index.html'
s=read(p).replace('เมื่อเริ่มฉาย ระบบดับไฟและใช้แสงจากวิดีโอ คุณเปิดไฟเพิ่มได้ระหว่างฉาย เมื่อปิดวิดีโอ ระบบคืนค่าไฟก่อนฉาย','เปิดวิดีโอพร้อมไฟทั้งสองชุดได้ตลอด การเปลี่ยนหรือปิดคลิปจะคงค่าไฟที่เลือกไว้ ภาพ เสียง และไฟจะค่อย ๆ เฟดเมื่อเปิดหรือปิด')
write(p,s)
p=root/'style.css'
write(p,read(p)+"""
/* Keep movie transport and lighting usable together during a show. */
@media(min-width:900px){body.adjusting #player{right:calc(2.8vw + 360px)}}
@media(max-width:899px){body.adjusting #player{top:322px}}
@media(max-width:680px){body.adjusting #player{top:299px}}
@media(max-width:899px) and (max-height:525px){body.adjusting #player{display:none}}
#end:disabled{opacity:.55;cursor:wait}
""")

