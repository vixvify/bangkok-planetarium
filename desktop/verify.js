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
  const chunks=[Uint8Array.from(atob('__QA_WEBM__'),c=>c.charCodeAt(0))]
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

