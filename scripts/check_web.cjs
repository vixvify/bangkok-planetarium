// Run with Node. Exercise the actual movement predicate and angular dome mapping.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const read=name=>fs.readFileSync(require('node:path').resolve(__dirname,'..',name),'utf8')
const js=read('web/dist/main.js')
const ctx={pi:Math.PI, T:{BufferAttribute:class{constructor(arr){this.array=arr}setXY(i,u,v){this.array.set([u,v],2*i)}}}}
vm.createContext(ctx)
vm.runInContext(js.slice(js.indexOf('function passage'),js.indexOf('function frame('))+
 js.slice(js.indexOf('function domeUV'),js.indexOf('function adjust'))+
 js.match(/const path=\[.+/)[0]+';this.waypoints=path',ctx)
const route=[[1,36],...ctx.waypoints]
let count=0
for(let j=1;j<route.length;j++){
 const [a,b]=route[j-1],[u,v]=route[j]
 for(let t=0;t<=1;t+=.01){
  const x=a+(u-a)*t,z=b+(v-b)*t
  assert(ctx.allowed(x,z),'blocked at '+[x,z]);count++
 }
}
for(const point of [[0,0],[1.65,0],[0,16],[-12,11.8],[3.9,5.5]])assert(!ctx.allowed(...point))
for(let i=0;i<6;i++)for(let j=0;j<6;j++){
 const r=ctx.passage(i),t=j*Math.PI/3
 const aim={x:r*Math.sin(t),z:r*Math.cos(t)}
 for(let k=0;k<100;k++){
  const a=Math.atan2(aim.x,aim.z)
  ctx.walkStep(aim,.012*r*Math.cos(a),-.012*r*Math.sin(a))
  assert(ctx.allowed(aim.x,aim.z))
 }
 assert(Math.abs(Math.hypot(aim.x,aim.z)-r)<.1)
 assert(Math.hypot(aim.x-r*Math.sin(t),aim.z-r*Math.cos(t))>r*.93)
 const seat=r+.46
 assert(!ctx.allowed(seat*Math.sin(t+.46),seat*Math.cos(t+.46)))
}
for(let i=0;i<6;i++){
 const t=i*Math.PI/3
 for(let r=3;r<=13;r+=.04)assert(ctx.allowed(r*Math.sin(t),r*Math.cos(t)),'exit '+i+' radius '+r)
}
for(let i=0;i<720;i++){
 const a=i*Math.PI/360
 assert(ctx.allowed(12.77*Math.sin(a),12.77*Math.cos(a)),'gallery '+i)
}
let uv
const pts=[[0,1,0],[1,0,0],[0,0,-1],[-1,0,0],[0,0,1],[0,1,-1]]
const mesh={geometry:{attributes:{position:{count:pts.length,getX:i=>pts[i][0],getY:i=>pts[i][1],getZ:i=>pts[i][2]}},setAttribute:(_,data)=>uv=data.array}}
ctx.domeUV(mesh)
assert.deepEqual([...uv],[.5,.5,1,.5,.5,0,0,.5,.5,1,.5,.25])
const html=read('output/walkthrough.html').replaceAll('\r','')
for(const token of ['id="mode"','id="album"','window.stills','renders/','data:image/jpeg'])assert(!html.includes(token),token)
assert(html.includes(js.trim().replaceAll('\r','').replace('./vendor/examples/jsm/loaders/GLTFLoader.js','loader').replace('./vendor/examples/jsm/utils/BufferGeometryUtils.js','utils')))
const binary=Buffer.from(html.match(/atob\("([^"]+)"\)/)[1],'base64')
assert(binary.equals(fs.readFileSync(require('node:path').resolve(__dirname,'../output/bangkok_planetarium.glb'))))
console.log(count+' route positions, barriers, dome UVs, model and offline bundle OK')
