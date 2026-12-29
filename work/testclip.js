if(i==='movie'){
 await page.evaluate(async()=>{
  const canvas=document.createElement('canvas')
  canvas.width=768;canvas.height=512
  const ctx=canvas.getContext('2d'),stream=canvas.captureStream(12),chunks=[]
  const rec=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8'})
  rec.ondataavailable=e=>chunks.push(e.data)
  const done=new Promise(r=>rec.onstop=r)
  rec.start()
  for(let j=0;j<20;j++){
   ctx.fillStyle='#000';ctx.fillRect(0,0,768,512)
   for(let k=0;k<8;k++){
    ctx.beginPath();ctx.moveTo(384,256);ctx.arc(384,256,256,k*Math.PI/4,(k+1)*Math.PI/4);ctx.fillStyle='hsl('+k*45+' 90% 60%)';ctx.fill()
   }
   for(const r of [45,135,240]){
    ctx.beginPath();ctx.arc(384,256,r,0,7);ctx.lineWidth=7;ctx.strokeStyle='#fff';ctx.stroke()
   }
   ctx.fillStyle='black';ctx.fillRect(330,386,108,50);ctx.fillStyle='white';ctx.font='24px Arial';ctx.fillText('FR '+j,345,420)
   await new Promise(r=>setTimeout(r,85))
  }
  rec.stop();await done
  const transfer=new DataTransfer();transfer.items.add(new File(chunks,'dome-test.webm',{type:'video/webm'}))
  const el=document.querySelector('#movie');el.files=transfer.files;el.dispatchEvent(new Event('change'))
 })
 await page.waitForSelector('#player:not([hidden])',{timeout:12000})
 await page.waitForTimeout(600)
 await page.click('#min')
 console.log('video',await page.locator('#time').textContent())
 await shot('dome')
 await page.click('#min');await page.click('#play');await page.click('#rotate');await page.click('#mirror')
 await shot('turned')
 await page.click('#end');await shot('cleared')
 continue
}
