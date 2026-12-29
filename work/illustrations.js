// Original bilingual wall graphics. No tour photos or external resources.
function exhibitionArt(o){
 const theme=o.userData.illustration
 const subjects={
  mirror:['กระจกเว้า','REFLECTOR','กระจกรวมแสงดาวเข้าสู่จุดโฟกัส','กระจกบานใหญ่ช่วยรับแสงได้มากขึ้น'],
  optics:['เลนส์ใกล้วัตถุ','REFRACTOR','เลนส์หักเหแสงให้เกิดภาพจริง','เลนส์ใกล้ตาช่วยขยายภาพให้เห็นชัด'],
  saturn:['ดาวเสาร์','SATURN','วงแหวนประกอบด้วยเศษน้ำแข็ง','และฝุ่นจำนวนมากที่โคจรรอบดาว'],
  jupiter:['ดาวพฤหัสบดี','JUPITER','ดาวเคราะห์ใหญ่ที่สุดในระบบสุริยะ','แถบสีเกิดจากเมฆในชั้นบรรยากาศ'],
  andromeda:['แอนดรอเมดา','ANDROMEDA','แสงจากกาแล็กซีเพื่อนบ้านแห่งนี้','ใช้เวลาราว 2.5 ล้านปีมาถึงโลก'],
  universe:['เอกภพ','UNIVERSE','มองไกลออกไปในอวกาศ','เรายิ่งเห็นอดีตที่ไกลขึ้น'],
  showers:['ฝนดาวตก','METEOR SHOWER','เมื่อโลกผ่านธารฝุ่นของดาวหาง','เราอาจเห็นดาวตกหลายดวงในคืนเดียว'],
  impact:['หินจากอวกาศ','METEORITES','ชิ้นส่วนที่ผ่านชั้นบรรยากาศ','และตกถึงพื้นโลกเรียกว่าอุกกาบาต'],
  history:['เอกมัย ๒๕๐๗','BANGKOK PLANETARIUM','ท้องฟ้าจำลองกรุงเทพเปิดเมื่อ','18 สิงหาคม พ.ศ. 2507'],
  stars:['ท้องฟ้าประดิษฐ์','ZEISS MARK IV','แสงจากเครื่องฉายกลางห้อง','สร้างภาพดาวบนจอรูปครึ่งทรงกลม'],
  station:['สถานีอวกาศ','SPACE STATION','สถานีและนักบินตกอย่างอิสระ','รอบโลกไปพร้อมกัน จึงดูลอยได้'],
  earth:['โลกของเรา','EARTH','โลกหมุนรอบแกนจากตะวันตกไปตะวันออก','จึงเห็นดวงอาทิตย์ขึ้นทางทิศตะวันออก']
 }
 const panel=document.createElement('canvas')
 panel.width=640;panel.height=768
 const c=panel.getContext('2d'),tau=Math.PI*2
 let seed=theme.charCodeAt(0)*501+theme.length
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const disk=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
 function glow(x,y,r,col){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');disk(x,y,r,g)
 }
 function stroke(x,y,a,b,col,w=2){
  c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()
 }
 const bg=c.createLinearGradient(0,0,420,720)
 bg.addColorStop(0,'#071025');bg.addColorStop(.58,'#113d68');bg.addColorStop(1,'#04091a')
 c.fillStyle=bg;c.fillRect(0,0,640,768)
 glow(130,372,386,'#553ba870')
 for(let i=0;i<780;i++)disk(rnd()*640,rnd()*768,.2+rnd()**4*1.68,'#d0efffbb')
 c.save();c.translate(320,370)
 if(['galaxy','andromeda','nebula','universe'].includes(theme)){
  c.rotate(-.54)
  if(theme==='andromeda')c.scale(1,.49)
  if(theme==='galaxy')c.scale(1,1.17)
  const neb=theme==='nebula'
  c.globalCompositeOperation='lighter'
  for(let i=0;i<7100;i++){
   const r=rnd()**.74*(neb?484:305),t=i%3*tau/3+Math.sqrt(r)*.53+(rnd()-.5)*1.18
   const x=r*Math.cos(t),y=r*Math.sin(t)
   if(i%29===0)glow(x,y,22+rnd()*50,neb?'#99337725':'#447dea19')
   disk(x,y,rnd()*1.94,i%8===0?'#ffb581b0':'#96dfff6a')
  }
  glow(0,0,157,'#ffce92');glow(0,0,76,'#fffbe9')
 }else if(['jupiter','saturn','earth','impact'].includes(theme)){
  const ring=theme==='saturn',earth=theme==='earth',rock=theme==='impact'
  c.rotate(-.27)
  glow(0,0,241,earth?'#32c8ff':'#efb47d')
  const radius=ring?123:158
  c.save();disk(0,0,radius,earth?'#1378b8':rock?'#8b7f70':'#ebca8b');c.clip()
  if(earth||rock){
   for(let i=0;i<400;i++){
    const x=rnd()*320-160,y=rnd()*320-160
    if(rock||Math.cos(x*.05)+Math.sin(y*.04)+Math.sin((x+y)*.03)>.6)disk(x,y,3+rnd()*18,rock?'#291d204d':'#9bc784aa')
   }
  }else{
   for(let i=-160;i<160;i+=6){
    c.fillStyle=['#f4dfa85e','#a265456e','#fff9e7ab','#87442830'][Math.floor(rnd()*4)]
    c.fillRect(-170,i,340,6)
   }
  }
  const shade=c.createRadialGradient(-89,-81,25,-89,-81,249)
  shade.addColorStop(0,'#ffffea40');shade.addColorStop(.55,'#36223540');shade.addColorStop(1,'#010922fd')
  disk(0,0,radius,shade);c.restore()
  if(ring)for(let i=170;i<267;i+=3){
   c.beginPath();c.ellipse(0,0,i,i*.226,0,-.74,Math.PI+.74);c.strokeStyle=i%5?'#efd49ed9':'#89644fa8';c.lineWidth=2;c.stroke()
  }
 }else if(theme==='mirror'||theme==='optics'){
  for(let i=-3;i<=3;i++){
   stroke(-257,i*37,0,i*37,'#77d8ff',2)
   stroke(0,i*37,theme==='mirror'?-166:204,0,'#ffcd6c',2)
  }
  c.beginPath();c.ellipse(0,0,25,164,0,0,tau);c.fillStyle='#aadaffaa';c.fill()
 }else if(theme==='showers'){
  for(let i=0;i<22;i++){
   const x=rnd()*640-320,y=rnd()*360-180
   stroke(x,y,x+105,y-89,'#bfedff99',1.6);glow(x,y,14,'#ffe9b8');disk(x,y,2,'white')
  }
 }else if(theme==='station'){
  c.rotate(.39)
  stroke(-250,0,250,0,'#cfdfec',12);stroke(0,-70,0,70,'#fffdeb',36)
  for(const s of [-1,1])for(let i=0;i<4;i++)for(let k=-11;k<=11;k++){
   c.fillStyle=k%2?'#7093c4':'#56709e';c.fillRect(s*(93+43*i)-19,k*10,38,9)
  }
 }else if(theme==='history'){
  c.fillStyle='#d8b68e';c.beginPath();c.arc(0,27,152,Math.PI,tau);c.fill()
  c.fillRect(-241,22,482,128);c.fillStyle='#443532';c.fillRect(-221,49,224,101)
  for(let x=-216;x<0;x+=28)stroke(x,51,x,149,'#f9d6a6',4)
 }else{
  for(let i=1;i<=9;i++){
   c.beginPath();c.ellipse(0,0,52*i,38*i,-.43,0,tau);c.strokeStyle='#afdfff83';c.lineWidth=1.5;c.stroke()
   if(theme==='stars')disk(52*i*Math.sin(i),38*i*Math.cos(i),6,'white')
  }
  glow(0,0,130,'#ffb15c')
 }
 c.restore()
 if(subjects[theme]){
  const [th,en,a,b]=subjects[theme]
  c.fillStyle='#041128ce';c.fillRect(0,0,640,152);c.fillRect(0,584,640,184)
  c.fillStyle='#ffce5d';c.font='bold 51px Tahoma';c.fillText(th,33,74,575)
  c.fillStyle='#d2e8ff';c.font='bold 23px Arial';c.fillText(en,36,117)
  stroke(35,616,134,616,'#ffbe56',5)
  c.fillStyle='#eff7ff';c.font='29px Tahoma';c.fillText(a,35,671,566);c.fillText(b,35,717,566)
 }
 const map=new T.CanvasTexture(panel);map.colorSpace=T.SRGBColorSpace;map.anisotropy=2
 const g=o.geometry.clone(),p=g.attributes.position
 g.computeBoundingBox()
 const size=g.boundingBox.getSize(new T.Vector3()),uv=[]
 for(let i=0;i<p.count;i++)uv.push(.5+p.getX(i)/size.x,.5+p.getY(i)/size.y)
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const art=new T.Mesh(g,new T.MeshBasicMaterial({map,toneMapped:false,side:T.DoubleSide}))
 art.applyMatrix4(o.matrixWorld);outside.add(art)
}
function shadeTiles(shader){
 shader.vertexShader='varying vec2 planPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nplanPos=position.xz;')
 shader.fragmentShader='varying vec2 planPos;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
  vec2 cell=planPos/.78;
  vec2 grout=abs(fract(cell+.5)-.5)/max(fwidth(cell),vec2(.0001));
  float r=length(planPos);
  float t=atan(planPos.x,planPos.y);
  float sector=mod(t+6.283185,1.047198)-.523599;
  vec2 bay=vec2(sin(sector),cos(sector))*r;
  vec2 spot=vec2(bay.x-2.47*clamp(round(bay.x/2.47),-1.,1.),bay.y-12.1);
  vec3 tint=planPos.x<0.?vec3(.19,.33,.96):vec3(.96,.61,.28);
  outgoingLight*=.72-.29*(1.-smoothstep(.06,.68,min(grout.x,grout.y)));
  outgoingLight+=tint*.42*exp(-dot(spot,spot)*.88);
  outgoingLight+=vec3(.09,.19,.49)*exp(-abs(bay.y-11.1)*1.45);
  #include <opaque_fragment>`)
}

