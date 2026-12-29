from pathlib import Path
w=Path('web/dist')
p=w/'index.html'
s=p.read_text(encoding='utf8').replace('<script type="module" src="main.js">','<script src="seat-lod.js"></script>\n<script type="module" src="main.js">')
p.write_text(s,encoding='utf8')
p=Path('scripts/web_assets.py')
s=p.read_text(encoding='utf8').replace("payload=base64", """html=html.replace('<script src="seat-lod.js"></script>', '<script>'+read('seat-lod.js')+'</script>')
payload=base64""")
p.write_text(s,encoding='utf8')
p=w/'main.js'
s=p.read_text(encoding='utf8')
s=s.replace("function fitModel(model){","""// Keep one instance transform list for each material. Distant seats use
// the same material and transform as the originals, with fewer bevel segments.
const seatGroups=[],viewPlanes=new T.Frustum(),viewProjection=new T.Matrix4()
const bound=new T.Sphere(new T.Vector3(),.86)
const lastPose=new T.Matrix4()
function prepareSeats(geo,m,transforms){
 function instances(g){
  const o=new T.InstancedMesh(g,m,transforms.length)
  transforms.forEach((matrix,i)=>o.setMatrixAt(i,matrix))
  o.receiveShadow=true
  o.computeBoundingSphere()
  scene.add(o);seatMeshes.push(o)
  return o
 }
 const near=instances(geo)
 casters.push([near,true])
 const data=window.distantSeat?.[m.name]
 let far=null
 if(data){
  const lite=new T.BufferGeometry()
  lite.setAttribute('position',new T.Float32BufferAttribute(data.position,3))
  lite.setAttribute('normal',new T.Float32BufferAttribute(data.normal,3))
  lite.setIndex(data.index)
  far=instances(lite)
  far.count=0
 }
 seatGroups.push({near,far,transforms})
}
function updateSeats(inside){
 camera.updateMatrixWorld()
 viewProjection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
 if(lastPose.equals(viewProjection))return
 lastPose.copy(viewProjection)
 viewPlanes.setFromProjectionMatrix(viewProjection)
 for(const {near,far,transforms} of seatGroups){
  near.count=0
  if(far)far.count=0
  if(!inside)continue
  for(const t of transforms){
   bound.center.setFromMatrixPosition(t)
   bound.center.y+=.6
   if(!viewPlanes.intersectsSphere(bound))continue
   const mesh=far&&camera.position.distanceToSquared(bound.center)>30.25?far:near
   mesh.setMatrixAt(mesh.count++,t)
  }
  if(near.count)near.instanceMatrix.needsUpdate=true
  if(far?.count)far.instanceMatrix.needsUpdate=true
 }
}
function fitModel(model){""")
start=s.index(' for(const [geo,{m,transforms}]')
s=s[:start]+""" for(const [geo,{m,transforms}] of chairs)prepareSeats(geo,m,transforms)
 delete window.distantSeat
"""+s[s.index(' for(const {m,inside,geos}',start):]
s=s.replace(" renderer.shadowMap.needsUpdate=true\n}",""" renderer.shadowMap.needsUpdate=true
 // Cache shadows before culling so chairs outside the current view still cast shadows.
 renderer.render(scene,camera)
}""")
s=s.replace(" camera.rotation.set(a.pitch,a.yaw,0,'YXZ')"," camera.rotation.set(a.pitch,a.yaw,0,'YXZ')\n updateSeats(inside)")
s=s.replace('let closing=false,queuedMovie=null',"""let closing=false,queuedMovie=null,videoCallback=null
function videoFrame(){
 dirty=true
 if(projecting)videoCallback=clip.requestVideoFrameCallback(videoFrame)
}""")
s=s.replace('function releaseMovie(){\n clip.pause()',"""function releaseMovie(){
 if(videoCallback!==null)clip.cancelVideoFrameCallback(videoCallback)
 videoCallback=null
 clip.pause()""")
s=s.replace(' movieFade.set(1,performance.now(),1000)',' if(clip.requestVideoFrameCallback)videoFrame()\n movieFade.set(1,performance.now(),1000)')
s=s.replace('!(projecting&&!clip.paused)','!(projecting&&!clip.paused&&videoCallback===null)')
s=s.replace("if(window.modelBytes)loader.parse(window.modelBytes,'',start,failed)","if(window.modelBytes){loader.parse(window.modelBytes,'',start,failed);delete window.modelBytes}")
p.write_text(s,encoding='utf8')

