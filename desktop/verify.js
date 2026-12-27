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
 const render=renderer.render.bind(renderer)
 let capture=[]
 renderer.render=(a,b)=>{
  render(a,b)
  capture.push([performance.now(),film.value,domeLight.value,wash.value.r,wash.value.g,wash.value.b,clip.volume,renderer.info.render.triangles])
 }
 try{
  await until(()=>ready,'Scene startup')
  await wait(800)
  const gl=renderer.getContext(),info=gl.getExtension('WEBGL_debug_renderer_info')
  log('Renderer '+(info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):'unavailable'))
  log('Outside '+renderer.info.render.triangles+' triangles')
  jump(3)
  await wait(900)
  await shot('hall')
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
  check(levels().join()==='0.44,0.36','Lights changed on open')
  log('Opening samples '+capture.map(f=>f[1].toFixed(2)).join(' ').slice(0,340))
  $('#lights').click()
  check(!player.hidden&&!panel.hidden,'Parallel controls')
  await shot('playing')
  capture=[]
  $('#colors button:nth-child(3)').click()
  $('#house').click()
  await until(()=>domeLight.value===0&&!lights.some(track=>track.active(performance.now())),'Light fade')
  check(capture.some(f=>f[2]>.005&&f[2]<.435&&f[4]>0&&f[4]<.25),'Colour transition')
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
  check(tint.value==='#ff002a'&&levels().join()==='0.26,0.36','Keep latest light settings')
  await shot('closed')
  $('#master').click()
  await wait(1050)
  check(wash.value.getHex()===0&&domeLight.value===0,'Blackout')
  $('#dismiss').click()
  $('#skyBtn').click()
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
  check(scene.children.some(o=>o.isPoints&&o.geometry.attributes.position.count===9005),'Sky catalogue')
  await shot('night')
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
  await shot('day')
  $('#skyToggle').click();$('#skyHide').click()
  $('#master').click()
  jump(3)
  await wait(1050)
  capture=[]
  const end=performance.now()+2200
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

