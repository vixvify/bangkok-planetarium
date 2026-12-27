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
  check(renderer.info.render.triangles<1100000,'Seat culling')
  check(seatGroups.some(group=>group.near.count&&group.far?.count),'Distance meshes')
  selectSeat(innerWidth*.25,innerHeight*.734)
  check(seated,'Select seat')
  standUp()
  check(allowed(aim.x,aim.z),'Exit seat')
  jump(3)
  const source=document.createElement('canvas')
  source.width=768;source.height=512
  const ctx=source.getContext('2d'),stream=source.captureStream(24),chunks=[]
  const rec=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8'})
  rec.ondataavailable=e=>chunks.push(e.data)
  const done=new Promise(resolve=>rec.onstop=resolve)
  rec.start()
  for(let i=0;i<30;i++){
   ctx.fillStyle='#002349';ctx.fillRect(0,0,768,512)
   for(let k=0;k<12;k++){
    ctx.beginPath();ctx.moveTo(384,256);ctx.arc(384,256,256,k*Math.PI/6,(k+1)*Math.PI/6)
    ctx.fillStyle='hsl('+(k*30+i*2)+' 95% 42%)';ctx.fill()
   }
   ctx.strokeStyle='white';ctx.lineWidth=3
   for(const r of [75,145,212]){ctx.beginPath();ctx.arc(384,256,r,0,7);ctx.stroke()}
   await wait(44)
  }
  rec.stop();await done;stream.getTracks().forEach(track=>track.stop())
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
  $('#master').click()
  await wait(1050)
  capture=[]
  const end=performance.now()+2200
  while(performance.now()<end){
   aim.yaw+=.009;dirty=true
   await new Promise(requestAnimationFrame)
  }
  const seconds=(capture.at(-1)[0]-capture[0][0])/1000
  log('Pan '+innerWidth+'x'+innerHeight+' CSS pixels, '+renderer.domElement.width+'x'+renderer.domElement.height+' render pixels, '+((capture.length-1)/seconds).toFixed(1)+' FPS')
  log('PASS')
 }catch(e){log('FAIL '+e.message+' '+e.stack?.slice(0,300))}
})()
