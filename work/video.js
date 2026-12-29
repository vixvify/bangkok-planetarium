// A centred, equidistant 180-degree dome master. The UV centre is the zenith.
// The lower edge of the source points forward from the auditorium entry (-Z).
const clip=document.createElement('video')
clip.playsInline=true
clip.loop=true
clip.preload='auto'
let sourceURL='',projecting=false,texture=null,angle=0,mirrored=false,domeMesh
const player=$('#player'), choose=$('#choose'), file=$('#movie')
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
 screen.map=on?texture:null
 screen.color.setHex(on?0xffffff:0xe1e6f0)
 screen.needsUpdate=true
 for(const m of mats){
  if(m.name.startsWith('Horizon'))m.emissiveIntensity=on?.08:1.4
  if(m.name.startsWith('Floor strip'))m.emissiveIntensity=on?2.6:.16
 }
 dirty=true
}
function clearMovie(){
 clip.pause()
 clip.removeAttribute('src');clip.load()
 if(sourceURL)URL.revokeObjectURL(sourceURL)
 sourceURL=''
 texture?.dispose();texture=null
 if(screen)toggleProjection(false)
 player.hidden=true
 $('#notice').hidden=true
 file.value=''
}
function notice(msg){
 $('#notice').textContent=msg
 $('#notice').hidden=!msg
}
function watch(){
 jump(3);aim.pitch=.62;dirty=true
}
function play(){
 clip.play().then(()=>notice('')).catch(e=>{
  if(e.name!=='AbortError')notice('แตะเล่นเพื่อเริ่มฉาย หากไฟล์เล่นไม่ได้ ลอง MP4 หรือ WebM ที่เบราว์เซอร์รองรับ')
 })
}
function openMovie(f){
 if(!f||!ready)return
 clearMovie()
 sourceURL=URL.createObjectURL(f)
 clip.src=sourceURL
 notice('กำลังเปิดวิดีโอ…')
 angle=0;mirrored=false
 $('#title').textContent=f.name
 $('#title').title=f.name
 watch()
 play()
}
clip.onloadeddata=()=>{
 if(!sourceURL)return
 if(Math.max(clip.videoWidth,clip.videoHeight)>renderer.capabilities.maxTextureSize){
  clearMovie();notice('ความละเอียดเกินขนาดที่อุปกรณ์รองรับ');return
 }
 texture=new T.VideoTexture(clip)
 texture.colorSpace=T.SRGBColorSpace
 texture.minFilter=texture.magFilter=T.LinearFilter
 player.hidden=false
 adjust();toggleProjection(true);sync()
 notice(clip.paused?'กดเล่นเพื่อเริ่มฉาย':'')
}
clip.onerror=()=>{
 if(!sourceURL)return
 clearMovie();notice('เปิดวิดีโอไม่ได้ กรุณาใช้ไฟล์ที่เบราว์เซอร์รองรับ เช่น MP4 (H.264) หรือ WebM')
}
function stamp(n){return Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0')}
function sync(){
 const dur=Number.isFinite(clip.duration)?clip.duration:0
 $('#seek').value=dur?clip.currentTime/dur*1000:0
 $('#time').textContent=stamp(clip.currentTime)+' / '+stamp(dur)
 $('#play').textContent=clip.paused?'เล่น':'หยุดชั่วคราว'
 $('#audio').textContent=clip.muted?'เปิดเสียง':'ปิดเสียง'
 dirty=true
}
for(const ev of ['play','pause','volumechange','timeupdate','seeked','durationchange'])clip.addEventListener(ev,sync)
$('#seek').oninput=e=>{if(Number.isFinite(clip.duration))clip.currentTime=e.target.value*clip.duration/1000}
$('#play').onclick=()=>clip.paused?play():clip.pause()
$('#audio').onclick=()=>{clip.muted=!clip.muted}
$('#rotate').onclick=()=>{angle=(angle+90)%360;adjust()}
$('#mirror').onclick=()=>{mirrored=!mirrored;adjust()}
$('#end').onclick=clearMovie
$('#watch').onclick=watch
$('#min').onclick=()=>{
 player.classList.toggle('compact')
 $('#min').textContent=player.classList.contains('compact')?'ขยาย':'ย่อ'
}
choose.onclick=()=>file.click()
file.onchange=()=>openMovie(file.files[0])
window.ondragover=e=>e.preventDefault()
window.ondrop=e=>{e.preventDefault();openMovie(e.dataTransfer.files[0])}

