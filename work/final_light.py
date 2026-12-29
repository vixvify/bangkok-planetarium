from pathlib import Path
p=Path('web/dist/main.js')
s=p.read_text(encoding='utf8').replace(' watch()\n play()', ' if(!seated)watch()\n play()')
s=s.replace(' const bounce=new T.Color(0)',' const bounce=new T.Color(0)')
s=s.replace('let seated=false','let seated=false')
s=s.replace('function watch(){\n jump(3);aim.pitch=.62;dirty=true',"""function watch(){
 if(seated)aim.yaw=Math.atan2(aim.x,aim.z)
 else jump(3)
 aim.pitch=.62;dirty=true""")
p.write_text(s,encoding='utf8')
p=Path('docs/model_report.md')
s=p.read_text(encoding='utf8').replace('the viewer and 14 render previews.', 'and the viewer. The renders are stored separately in output/renders and have been removed from both versions of the website.').replace('The player dims the hall','The player switches off the house and cove lights').replace('restores the blank dome.','restores the blank dome and the previous lighting settings.')
s=s.replace('- Select **ฉายวิดีโอ**',"""- Walk sideways from a radial aisle into the gap in front of any row. The controller follows the curve of the row. Click or tap a visible chair to sit at a 1.14 m eye height. Select **ลุกจากที่นั่ง** or walk to stand in the gap. Starting a movie while seated preserves the seat.
- **ไฟโดม** controls the house lights and perimeter separately. The defaults are 44% and 36%. Choose a preset or a custom colour for the cove. **ปิดไฟทั้งหมด** blacks out the room with an empty screen. During a film, the screen itself still casts light.
- Select **ฉายวิดีโอ**""")
s=s.replace('The automatic sliding doors',"""The viewer estimates light from three broad areas of the dome. It downsamples video to a 48 × 48 buffer, integrates linear RGB with angular weights and the current rotation and reflection, and updates three lights and diffuse fill at about 13 Hz or less. The virtual light directions are fixed. Their relative intensities vary with the movie, changing which shadows are visible. The auditorium uses separate cached shadow maps for its static seats and equipment. The cove and pleated wall gradients approximate light falloff based on the normal-light photograph. This interactive approximation does not measure venue brightness or trace individual rays from the screen.

The automatic sliding doors""")
p.write_text(s,encoding='utf8')
p=Path("work/lightqa.cjs")
s=p.read_text(encoding='utf8').replace("await page.click('#stand')","if(process.argv.includes('keep'))continue\n await page.click('#stand')").replace("if(i==='offline')continue","if(i==='offline'||i==='keep')continue")
s=s.replace('for(let j=0;j<20;j++){','for(let j=0;j<36;j++){').replace('   await new Promise(r=>setTimeout(r,85))',"""   ctx.fillStyle=j<12?'#ff2510':j<24?'#102bff':'#000000'
   ctx.fillRect(0,0,768,512)
   await new Promise(r=>setTimeout(r,85))""")
a=s.index(" await page.waitForTimeout(600)")
b=s.index(" continue",a)
s=s[:a]+""" await page.click('#play')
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
""" +s[b:]
Path('work/colourqa.cjs').write_text(s,encoding='utf8')
