from pathlib import Path
p=Path('web/dist/main.js')
s=p.read_text(encoding='utf8').replace("const icons={","""const icons={
 stars:'M10 3l2.3 6.7L19 12l-6.7 2.3L10 21l-2.3-6.7L1 12l6.7-2.3ZM19 2v6M16 5h6M20 16v5M17.5 18.5h5',""")
s=s.replace("function showPanel(open){","function showPanel(open){\n if(open)starShow.controls(false)")
s=s.replace('function shadeScreen(shader){',"""const starShow=window.createSky({
 T,scene,transition,requestDraw:()=>{dirty=true},
 lookUp:()=>{
  if(!seated&&!document.body.classList.contains('hall'))jump(3)
  aim.pitch=.82;dirty=true
 },
 openControls:()=>showPanel(false)
})
function shadeScreen(shader){""")
s=s.replace('function shadeWall(shader){','function shadeWall(shader){')
s=s.replace('  #include <opaque_fragment>' + chr(96) + ')\n}\nfunction shadeWall', '  #include <opaque_fragment>'+chr(96)+')\n starShow.decorate(shader)\n}\nfunction shadeWall')
s=s.replace(" $('#play').textContent=clip.paused?'เล่น':'หยุดชั่วคราว'",""" $('#play').textContent=clip.paused?'▶':'Ⅱ'
 $('#play').title=clip.paused?'เล่น':'หยุดชั่วคราว'
 $('#play').ariaLabel=$('#play').title""")
s=s.replace(" $('#min').textContent=player.classList.contains('compact')?'ขยาย':'ย่อ'",""" const expanded=!player.classList.contains('compact')
 $('#min').textContent=expanded?'−':'•••'
 $('#min').ariaExpanded=String(expanded)
 $('#min').title=expanded?'ย่อ':'ตัวเลือกวิดีโอ'""")
s=s.replace(" if(e.target.matches?.('input')&&e.key.startsWith('Arrow'))return"," if(e.target.matches?.('input,select')&&e.key!=='Escape')return")
s=s.replace("stop();showPanel(false);standUp()","stop();showPanel(false);starShow.controls(false);standUp()")
s=s.replace(" const fading=animateControls(now)"," const skyChanged=starShow.advance(now,renderer.getPixelRatio())\n const fading=animateControls(now)")
s=s.replace(" if(!fading&&!(projecting"," if(!skyChanged&&!fading&&!(projecting")
s=s.replace("toggleProjection(false);choose.disabled=false","toggleProjection(false);choose.disabled=false;$('#skyBtn').disabled=false")
s=s.replace('renderer.shadowMap.type=T.PCFShadowMap','renderer.shadowMap.type=T.PCFSoftShadowMap')
p.write_text(s,encoding='utf8')
p=Path('desktop/Planetarium.cs')
s=p.read_text(encoding='utf-8-sig').replace('msg=="closed")','msg=="closed" || msg=="night" || msg=="day")')
p.write_text(s,encoding='utf-8-sig')
p=Path('desktop/verify.js')
s=p.read_text(encoding='utf8')
s=s.replace("  $('#master').click()\n  await wait(1050)\n  capture=[]","""  $('#dismiss').click()
  $('#skyBtn').click()
  $('#fromTime').value='2026-12-27T20:00'
  $('#toTime').value='2026-12-28T06:00'
  $('#fromTime').dispatchEvent(new Event('change'))
  $('#skyToggle').click()
  await wait(1250)
  check(starShow.uniforms.sunDir.value.y<-.42,'Sun altitude')
  check(starShow.uniforms.daylight.value===0,'Night')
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
  capture=[]""")
p.write_text(s,encoding='utf8')
