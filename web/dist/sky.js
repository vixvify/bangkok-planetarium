// Topocentric sky over Ekkamai. All civil inputs are Thai wall time (UTC+7).
window.createSky = function({T,scene,transition,requestDraw,lookUp,openControls}){
 const A=window.Astronomy, $=id=>document.getElementById(id)
 const site=new A.Observer(13.71955,100.58276,5)
 const day=86400000,offset=7*3600000,deg=Math.PI/180
 const local=ms=>new Date(ms+offset).toISOString().slice(0,16)
 const parse=value=>Date.parse(value+':00+07:00')
 const start=$('fromTime'),end=$('toTime'),bar=$('skySeek'),speed=$('speed')
 const power=transition(0)
 let continuous=false
 let enabled=false,running=false,from,to,cursor,previous=0,lastUpdate=-Infinity
 let previousSecond=-1,prevSolar=-Infinity
 const uniforms={
  skyPower:{value:0},sunDir:{value:new T.Vector3(0,-1,0)},moonDir:{value:new T.Vector3(0,-1,0)},
  sunRadius:{value:.00465},moonRadius:{value:.0045},daylight:{value:0},
  horizontal:{value:new T.Matrix3()},epoch:{value:0},pixelScale:{value:1}
 }
 // Astronomy Engine's horizontal frame is north, west, zenith.
 // Place north on the N/S board at +X,-Z and east on +X,+Z.
 function world(n,w,u){
  return new T.Vector3((n-w)*Math.SQRT1_2,u,(-n-w)*Math.SQRT1_2)
 }
 function direction(az,alt){
  const h=Math.cos(alt*deg)
  return world(h*Math.cos(az*deg),-h*Math.sin(az*deg),Math.sin(alt*deg))
 }
 function colour(bv){
  const a=T.MathUtils.clamp(bv,-.4,2)
  return a<.45?[.74+.26*(a+.4)/.85,.84+.16*(a+.4)/.85,1]:
   [1,1-.26*(a-.45),1-.46*(a-.45)]
 }
 const data=window.starTable
 // HYG is sorted by apparent magnitude. Keep only conspicuous naked-eye stars.
 let count=0
 while(count<data.length/6&&data[count*6+2]<=4.35)count++
 const planets=['Mercury','Venus','Mars','Jupiter','Saturn']
 const vectors=new Float32Array((count+5)*3),motion=new Float32Array(vectors.length)
 const colors=new Float32Array(vectors.length),mag=new Float32Array(count+5)
 for(let i=0;i<count;i++){
  const k=i*6,a=data[k]*deg,d=data[k+1]*deg
  const ca=Math.cos(a),sa=Math.sin(a),cd=Math.cos(d),sd=Math.sin(d)
  vectors.set([ca*cd,sa*cd,sd],3*i)
  const pa=data[k+4]*deg/3600000,pd=data[k+5]*deg/3600000
  motion.set([-sa*pa-ca*sd*pd,ca*pa-sa*sd*pd,cd*pd],3*i)
  mag[i]=data[k+2];colors.set(colour(data[k+3]),3*i)
 }
 delete window.starTable
 const geometry=new T.BufferGeometry()
 const positions=new T.BufferAttribute(vectors,3),magnitudes=new T.BufferAttribute(mag,1)
 geometry.setAttribute('position',positions)
 geometry.setAttribute('motion',new T.BufferAttribute(motion,3))
 geometry.setAttribute('tint',new T.BufferAttribute(colors,3))
 geometry.setAttribute('magnitude',magnitudes)
 planets.forEach((name,i)=>colors.set(colour([.7,.58,1.45,.74,1][i]),3*(count+i)))
 const material=new T.ShaderMaterial({
  uniforms,transparent:true,blending:T.AdditiveBlending,depthTest:true,depthWrite:false,
  vertexShader:`
   attribute vec3 tint, motion;
   attribute float magnitude;
   uniform mat3 horizontal;
   uniform float epoch, skyPower, daylight, pixelScale;
   varying vec3 flux;
   void main(){
    vec3 dir=normalize(horizontal*(position+motion*epoch));
    // Near-horizon atmospheric refraction, from the standard altitude approximation.
    float a=degrees(asin(clamp(dir.y,-1.,1.)));
    if(a < -1.0){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;return;}
    float apparent=radians(a+max(0.,1.02/(60.*tan(radians(a+10.3/(a+5.11))))));
    dir=normalize(vec3(dir.x,sin(apparent),dir.z));
    vec4 eye=modelViewMatrix*vec4(10.275*dir,1.);
    gl_Position=projectionMatrix*eye;
    float brightness=clamp((6.75-magnitude)/7.5,0.,1.4);
    float size=2.6+5.4*pow(brightness,1.6);
    gl_PointSize=max(3.7,size*pixelScale*clamp(10.3/max(1.,-eye.z),.78,1.8));
    flux=tint*skyPower*(1.-daylight)*smoothstep(0.,.11,dir.y)*(.03+1.42*brightness*brightness);
   }`,
  fragmentShader:`
   varying vec3 flux;
   void main(){
    vec2 p=gl_PointCoord-.5;
    float d=dot(p,p);
    if(d>.25) discard;
    gl_FragColor=vec4(flux*(exp(-19.*d)+.06*exp(-10.*d)),1.);
   }`
 })
 const stars=new T.Points(geometry,material)
 stars.position.y=3.38;stars.frustumCulled=false;stars.visible=false
 // Points on the screen must not intercept chair selection.
 stars.raycast=()=>{}
 scene.add(stars)
 function updateCelestial(ms){
  const time=A.MakeTime(new Date(ms))
  const rot=A.Rotation_EQJ_HOR(time,site).rot
  const cols=rot.map(axis=>world(...axis))
  uniforms.horizontal.value.fromArray(cols.flatMap(v=>v.toArray()))
  uniforms.epoch.value=(ms-Date.UTC(2000,0,1,12))/(365.25*day)
  if(Math.abs(ms-prevSolar)<1500&&lastUpdate!==-Infinity)return
  prevSolar=ms
  function body(name){
   const eq=A.Equator(name,time,site,true,true)
   const h=A.Horizon(time,site,eq.ra,eq.dec,'normal')
   return {dir:direction(h.azimuth,h.altitude),alt:h.altitude,dist:eq.dist}
  }
  const sun=body('Sun'),moon=body('Moon')
  $('skyLook').hidden=sun.alt>0
  uniforms.sunDir.value.copy(sun.dir);uniforms.moonDir.value.copy(moon.dir)
  uniforms.sunRadius.value=.00465047/sun.dist
  uniforms.moonRadius.value=.000011614/moon.dist
  uniforms.daylight.value=T.MathUtils.smoothstep(sun.alt,-16,.4)
  // Planet geometry shares the stellar vertex shader, which applies refraction once.
  const localMatrix=uniforms.horizontal.value.clone().transpose()
  planets.forEach((name,i)=>{
   const eq=A.Equator(name,time,site,true,true)
   const h=A.Horizon(time,site,eq.ra,eq.dec)
   const v=direction(h.azimuth,h.altitude).applyMatrix3(localMatrix)
   positions.setXYZ(count+i,v.x,v.y,v.z)
   magnitudes.setX(count+i,A.Illumination(name,time).mag)
  })
  positions.clearUpdateRanges();positions.addUpdateRange(3*count,15);positions.needsUpdate=true
  magnitudes.clearUpdateRanges();magnitudes.addUpdateRange(count,5);magnitudes.needsUpdate=true
 }
 function decorate(shader){
  Object.assign(shader.uniforms,uniforms)
  shader.vertexShader='varying vec3 skyRay;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\nskyRay=position;')
  shader.fragmentShader=`
   varying vec3 skyRay;
   uniform vec3 sunDir,moonDir;
   uniform float skyPower, daylight, sunRadius, moonRadius;
  `+shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 ray=normalize(skyRay);
   if(skyPower>0.0){
    float horizon=exp(-ray.y*4.6);
    float glow=pow(max(dot(ray,sunDir),0.),6.);
    // Keep the projected centre on the real solar direction. Correct the disc
    // for foreshortening as viewed from seats away from the dome centre.
    vec3 observer=(cameraPosition-vec3(0.,3.38,0.))/10.3;
    vec3 toSun=sunDir-observer;
    float sunDist=length(normalize(ray-observer)-normalize(toSun))*length(toSun);
    vec3 skyColor=vec3(.00042,.001,.0029)*(1.+horizon);
    skyColor+=daylight*daylight*mix(vec3(.038,.19,.55),vec3(.48,.72,.98),horizon);
    skyColor+=vec3(1.,.24,.053)*glow*horizon*exp(-8.*abs(sunDir.y+.04));
    // The small projected solar disc is enlarged for viewing from the back row.
    float aa=max(.0001,.6*fwidth(sunDist));
    float disc=1.-smoothstep(2.35*sunRadius-aa,2.35*sunRadius+aa,sunDist);
    skyColor+=vec3(.44)*exp(-sunDist*31.);
    vec3 lunar=(ray-moonDir)/moonRadius;
    float r=length(lunar);
    if(r<1.2){
     vec3 surface=lunar-moonDir*sqrt(max(0.,1.-r*r));
     float phase=smoothstep(-.08,.08,dot(surface,sunDir));
     skyColor+=vec3(1.,.94,.78)*(.021+.95*phase)*(1.-smoothstep(.9,1.1,r));
    }
    outgoingLight+=max(vec3(0.),1.-outgoingLight)*skyPower*min(vec3(1.),skyColor);
    outgoingLight=mix(outgoingLight,vec3(1.),disc*skyPower*smoothstep(-.012,0.,sunDir.y));
   }
   // Faint sheet joints, with screen-space filtering at the crown and azimuth wrap.
   vec2 uv=vec2(atan(ray.z,ray.x)*15.2788745,asin(clamp(ray.y,0.,1.))*6.3661977);
   vec2 width=max(fwidth(uv),vec2(.0001));
   vec2 line=1.-smoothstep(vec2(.0),vec2(.89),abs(fract(uv+.5)-.5)/width);
   line*=1.-smoothstep(vec2(.08),vec2(.33),width);
   // Reflect a trace of white only where the screen is illuminated.
   float reflectance=dot(outgoingLight,vec3(.2126,.7152,.0722));
   float seam=max(line.x,line.y)*(1.-smoothstep(.988,1.,ray.y));
   outgoingLight=mix(outgoingLight,vec3(1.),.013*seam*smoothstep(.0,.28,reflectance));
   #include <opaque_fragment>`)
 }
 function controls(open){
  $('skyControls').hidden=!open
  $('skyBtn').ariaExpanded=String(open)
  document.body.classList.toggle('sky-open',open)
  if(open)openControls()
 }
 $('skyBtn').onclick=()=>controls($('skyControls').hidden)
 $('skyHide').onclick=()=>controls(false)
 function clock(){
  const sec=Math.floor(cursor/1000)
  if(sec===previousSecond)return
  previousSecond=sec
  const iso=new Date(cursor+offset).toISOString()
  $('skyTime').textContent=iso.slice(8,10)+'/'+iso.slice(5,7)+'/'+iso.slice(0,4)+'  '+iso.slice(11,19)
  bar.value=10000*(cursor-from)/(to-from)
 }
 function play(value){
  running=value;previous=performance.now()
  $('skyPlay').textContent=running?'หยุดเวลา':'เดินเวลา'
  $('skyPlay').classList.toggle('on',running)
 }
 function applyRange(rolling=false){
  continuous=rolling
  $('skyLoop').checked=rolling
  $('loopText').textContent=rolling?'ต่อเนื่อง':'วนซ้ำ'
  const a=parse(start.value),b=parse(end.value)
  const valid=start.validity.valid&&end.validity.valid&&b>a
  $('rangeError').hidden=valid
  bar.disabled=$('skyPlay').disabled=!valid
  $('skyToggle').disabled=!valid&&!enabled
  play(false)
  if(!valid)return false
  from=a;to=b;cursor=a;lastUpdate=-Infinity;clock();requestDraw()
  return true
 }
 function preset(live,hour=12){
  const now=Date.now(),midnight=Math.floor((now+offset)/day)*day-offset
  const base=live?now:midnight+hour*3600000
  start.value=local(base);end.value=local(base+day)
  applyRange(true)
  if(live){cursor=now;speed.value='1';clock()}
  if(enabled)play(true)
 }
 function powerOn(on){
  enabled=on
  power.set(on?1:0,performance.now(),850)
  $('skyToggle').ariaPressed=String(on)
  $('skyToggle').textContent=on?'ปิดฉายดาว':'เปิดฉายดาว'
  $('skyToggle').disabled=!on&&!$('rangeError').hidden
  $('skyBtn').classList.toggle('on',on)
  if(!on)$('skyLook').hidden=true
  play(on);lastUpdate=-Infinity;requestDraw()
 }
 $('skyToggle').onclick=()=>powerOn(!enabled)
 $('skyNow').onclick=()=>{preset(true);if(!enabled)powerOn(true)}
 $('skyDay').onclick=()=>{preset(false);if(!enabled)powerOn(true)}
 $('skyTonight').onclick=()=>{preset(false,20);if(!enabled)powerOn(true)}
 $('skyLook').onclick=lookUp
 start.onchange=end.onchange=()=>applyRange()
 bar.oninput=()=>{play(false);cursor=from+(to-from)*bar.value/10000;lastUpdate=-Infinity;clock();requestDraw()}
 $('skyPlay').onclick=()=>{
  if(cursor>=to&&!(continuous&&$('skyLoop').checked)){cursor=from;lastUpdate=-Infinity}
  if(!enabled)powerOn(true)
  else play(!running)
 }
 speed.onchange=()=>{previous=performance.now();if(enabled&&!running&&cursor<to&&$('rangeError').hidden)play(true)}
 preset(false)
 function advance(now,scale){
  const alpha=power.value(now)
  const changed=alpha!==uniforms.skyPower.value
  uniforms.skyPower.value=alpha
  stars.visible=alpha>0&&uniforms.daylight.value<1
  uniforms.pixelScale.value=scale
  if(!enabled&&!alpha)return changed||power.active(now)
  if(running){
   cursor+=Math.max(0,now-previous)*Number(speed.value)
   previous=now
   if(cursor>=to){
    if(continuous&&$('skyLoop').checked){
     // Slide the window by complete civil days. Never rewind the sky clock.
     from+=Math.floor((cursor-from)/day)*day
     to=from+day
     const limit=parse(end.max)
     if(to>=limit){to=limit;from=limit-day;cursor=Math.min(cursor,to);$('skyLoop').checked=false}
     start.value=local(from);end.value=local(to)
    }else if($('skyLoop').checked)cursor=from+(cursor-from)%(to-from)
    else{cursor=to;play(false);lastUpdate=-Infinity}
   }
   clock()
  }
  if(lastUpdate===-Infinity||running&&now-lastUpdate>=Math.max(16,700/Number(speed.value))){
   updateCelestial(cursor);stars.visible=alpha>0&&uniforms.daylight.value<1;lastUpdate=now;return true
  }
  return changed||power.active(now)
 }
 return {advance,decorate,controls,uniforms}
}
