const {chromium}=require('C:/Users/vixvifyv/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright')
;(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const page=await b.newPage({offline:true,viewport:{width:1280,height:800}})
 page.on('pageerror',e=>console.log('ERROR',e.message.slice(0,600)))
 page.on('console',m=>{if(m.type()!=='warning'||!m.text().includes('GPU stall'))console.log(m.type(),m.text().slice(0,650))})
 await page.goto(process.argv.includes('offline')?require('url').pathToFileURL(process.cwd()+'/output/walkthrough.html').href:'http://127.0.0.1:8736/')
 await page.waitForSelector('body.ready',{state:'attached',timeout:35000})
 const shot=async n=>{await page.waitForTimeout(650);await page.screenshot({path:'work/www-'+n+'.jpg',quality:88});console.log(n)}
 await shot('start')
 for(let i of process.argv.slice(2)){
 if(i==='offline'||i==='keep')continue
if(i==='lights'){
 await page.click('#lights');await shot('panel')
 await page.click('#master');await shot('off')
 await page.click('#colors button:nth-child(5)');await shot('edge')
 await page.click('#colors button:first-child');await page.click('#house')
 await page.click('#dismiss')
 continue
}
if(i==='sit'){
 await page.mouse.click(324,587)
 await page.waitForSelector('#stand:not([hidden])',{timeout:6000})
 await shot('seated')
 if(process.argv.includes('keep'))continue
 await page.click('#stand')
 await shot('stand')
 continue
}
if(i==='movie'){
 await page.evaluate(async()=>{
  const canvas=document.createElement('canvas')
  canvas.width=768;canvas.height=512
  const ctx=canvas.getContext('2d'),stream=canvas.captureStream(12),chunks=[]
  const rec=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8'})
  rec.ondataavailable=e=>chunks.push(e.data)
  const done=new Promise(r=>rec.onstop=r)
  rec.start()
  for(let j=0;j<36;j++){
   ctx.fillStyle='#000';ctx.fillRect(0,0,768,512)
   for(let k=0;k<8;k++){
    ctx.beginPath();ctx.moveTo(384,256);ctx.arc(384,256,256,k*Math.PI/4,(k+1)*Math.PI/4);ctx.fillStyle='hsl('+k*45+' 90% 60%)';ctx.fill()
   }
   for(const r of [45,135,240]){
    ctx.beginPath();ctx.arc(384,256,r,0,7);ctx.lineWidth=7;ctx.strokeStyle='#fff';ctx.stroke()
   }
   ctx.fillStyle='black';ctx.fillRect(330,386,108,50);ctx.fillStyle='white';ctx.font='24px Arial';ctx.fillText('FR '+j,345,420)
   ctx.fillStyle=j<12?'#ff2510':j<24?'#102bff':'#000000'
   ctx.fillRect(0,0,768,512)
   await new Promise(r=>setTimeout(r,85))
  }
  rec.stop();await done
  const transfer=new DataTransfer();transfer.items.add(new File(chunks,'dome-test.webm',{type:'video/webm'}))
  const el=document.querySelector('#movie');el.files=transfer.files;el.dispatchEvent(new Event('change'))
 })
 await page.waitForSelector('#player:not([hidden])',{timeout:12000})
 await page.click('#play')
 await page.waitForSelector('#stand:not([hidden])',{timeout:4000})
 for(const [fraction,colour] of [[150,'red'],[490,'blue'],[885,'black']]){
  await page.locator('#seek').evaluate((el,f)=>{el.value=f;el.dispatchEvent(new Event('input'))},fraction)
  await shot('test-'+colour)
 }
 await page.click('#lights')
 await page.click('#colors button:nth-child(2)')
 await page.click('#dismiss')
 await page.click('#end')
 await page.click('#lights')
 console.log(await page.locator('#housePct').textContent(),await page.locator('#edgePct').textContent(),await page.locator('#tint').inputValue())
 await shot('restored')
 continue
}

 if(i==='mobile'){await page.setViewportSize({width:390,height:844});await page.click('#views button:nth-child(1)')}
 else if(i==='tour'){await page.click('#walk');await page.waitForSelector('body.hall:not(.guiding)',{state:'attached',timeout:110000})}
 else if(i==='move'){await page.keyboard.down('w');await page.waitForTimeout(1100);await page.keyboard.up('w')}
 else if(i==='panel'){await page.click('#lights')}
 else if(i==='stars'||i==='galaxy')await page.click('#mode button:nth-child('+(i==='stars'?2:3)+')')
 else await page.click('#views button:nth-child('+i+')')
 await shot(i)
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,3000));process.exitCode=1})


