// House lights and cove have independent controls. Preserve them across a screening.
const lightControls=['house','edge'].map(id=>({
 toggle:$('#'+id),level:$('#'+id+'Level'),pct:$('#'+id+'Pct')
}))
const tint=$('#tint'), panel=$('#lighting'), master=$('#master')
const domeLight={value:0},wash={value:new T.Color(0)},film={value:0}
let beforeMovie=null
function levels(){
 return lightControls.map(({toggle,level})=>toggle.ariaPressed==='true'?Number(level.value)/100:0)
}
function refreshLights(){
 for(const {toggle,level,pct} of lightControls){
  pct.textContent=toggle.ariaPressed==='true'?level.value+'%':'ปิด'
 }
 master.textContent=levels().some(Boolean)?'ปิดไฟทั้งหมด':'เปิดไฟทั้งหมด'
 for(const b of $$('#colors button'))b.ariaPressed=String(b.dataset.color===tint.value)
 dirty=true
}
function setSwitch(i,on){
 const {toggle,level}=lightControls[i]
 if(on&&+level.value===0)level.value=level.defaultValue
 toggle.ariaPressed=String(on)
 refreshLights()
}
for(const [i,{toggle,level}] of lightControls.entries()){
 toggle.onclick=()=>setSwitch(i,toggle.ariaPressed!=='true')
 level.oninput=()=>setSwitch(i,+level.value>0)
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
 panel.hidden=!open
 $('#lights').ariaExpanded=String(open)
 if(open&&!player.hidden)player.hidden=true
 if(!open&&projecting)player.hidden=false
}
$('#lights').onclick=()=>showPanel(panel.hidden)
$('#dismiss').onclick=()=>showPanel(false)
document.addEventListener('pointerdown',e=>{
 if(!panel.hidden&&!e.target.closest('#lighting,#lights'))showPanel(false)
})
refreshLights()

// Add grazing light along the physical horizon, in linear RGB before output conversion.
function shadeScreen(shader){
 Object.assign(shader.uniforms,{domeLight,wash,film})
 shader.vertexShader='varying float elevation;\n'+shader.vertexShader.replace('#include <begin_vertex>',
  '#include <begin_vertex>\nelevation=max(position.y-3.38,0.0);')
 shader.fragmentShader='varying float elevation; uniform vec3 wash; uniform float domeLight,film;\n'+shader.fragmentShader.replace('#include <opaque_fragment>', `
  vec3 base = vec3(.49,.535,.64) * domeLight * (.72+.28*exp(-elevation*.38));
  float throwLight = 1.62*exp(-elevation*3.35)+.34*exp(-elevation*.93);
  outgoingLight = film*outgoingLight + base + wash*throwLight;
  #include <opaque_fragment>`)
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
let lastSample=-1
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
 if(!texture||clip.readyState<2||lastSample===clip.currentTime||now-sampleDome.time<75&&!clip.paused)return
 sampleDome.time=now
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
   for(let c=0;c<3;c++)sum[c]+=w*T.ColorManagement.toWorkingColorSpace /*linear*/ (pixels[i+c])
   sum[3]+=w
  }
 }
 sums.forEach(([r,g,b,w],i)=>sectors[i].colour.setRGB(r/w,g/w,b/w))
}
function illuminate(hall,inside,now){
 const [house,edge]=levels()
 if(projecting)sampleDome(now)
 domeLight.value=house;film.value=projecting?1:0
 wash.value.set(tint.value).multiplyScalar(edge)
 sun.intensity=inside?0:2.14
 entranceLight.intensity=doorLight.intensity=hall?0:20
 const bounce=new T.Color(0)
 sectors.forEach(({lamp,colour},i)=>{
  lamp.intensity=hall?1:0
  lamp.color.set([0xf0f4ff,0xffe9d9,0xbcd4ff][i]).multiplyScalar(house*[1.38,.67,.9][i])
  lamp.color.addScaledVector(wash.value,.15)
  if(projecting){
   lamp.color.addScaledVector(colour,.73)
   bounce.addScaledVector(colour,.12)
  }
 })
 ambient.intensity=hall?1:inside?1.09:1.64
 ambient.color.set(0xe6eeff);ambient.groundColor.set(0x8d9caa)
 if(hall){
  ambient.color.multiplyScalar(house*.54).addScaledVector(wash.value,.22).add(bounce)
  ambient.groundColor.copy(ambient.color).multiplyScalar(.31)
 }
 scene.environmentIntensity=hall?house*.24+edge*.033:.42
 for(const m of mats){
  if(m.name.startsWith('Horizon')){
   m.emissive.copy(wash.value);m.emissiveIntensity=2.8
  }else if(m.name.startsWith('Floor strip'))m.emissiveIntensity=house*.82
  else if(m.emissiveIntensity&&m.userData.savedGlow===undefined)m.userData.savedGlow=m.emissiveIntensity
  if(m.userData.savedGlow!==undefined)m.emissiveIntensity=m.userData.savedGlow*(hall?house:1)
 }
}
