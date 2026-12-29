from pathlib import Path
p=Path("web/dist/main.js")
s=p.read_text(encoding='utf8')
s=s.replace("['stars','ท้องฟ้ากลางคืน'],['galaxy','กาแล็กซี'],","['digital','เครื่องฉายดิจิทัลด้านข้าง'],")
s=s.replace(" images:'"," movie:'M3 5h18v14H3zM10 9l5 3-5 3z',images:'")
s=s.replace("let screen,mode=0,field,nebula,active","let screen,active")
s=s.replace("o.material=screen","domeUV(o);o.material=screen")
s=s[:s.index('function skyImage')]+Path('work/video.js').read_text(encoding='utf8')+s[s.index('function jump'):]
s='\n'.join(x for x in s.splitlines() if not any(t in x for t in ['lighting(', "if(i===4&&mode)"]) or 'fitModel(gltf.scene)' in x)
s=s.replace('fitModel(gltf.scene);jump(0);lighting(0)','fitModel(gltf.scene);jump(0);toggleProjection(false);choose.disabled=false')
s=s.replace('if(!dirty&&!keys.size','if(!(projecting&&!clip.paused)&&!dirty&&!keys.size').replace('const dark=hall&&mode','const dark=hall&&projecting')
s=s.replace('const focal=active===0?Math.max(51,Math.atan(.918/camera.aspect)*360/pi):active===4?68:75','const focal=active===0?Math.max(53,Math.atan(.918/camera.aspect)*360/pi):active===4?71:75')
s=s.replace("const {x,z}=aim\n let k=0","const {x,z}=aim\n let k=0").replace('if(z>17.5)k=0','if(z>17.5)k=0').replace('else if(x>=-8.9&&z>11&&z<15.8)k=7','else if(x>=-8.9&&z>11&&z<15.8)k=Math.abs(x)<.77?9:7')
s=s.replace("const sky=document","const sky=document")
s=s.replace('const renderer=new T.WebGLRenderer','canvas.addEventListener("webglcontextcreationerror",()=>failed("WebGL 2 unavailable"))\nconst renderer=new T.WebGLRenderer')
s=s.replace('const r=Math.hypot(x,z)\n if(r<10.95)', 'const r=Math.hypot(x,z)\n if(r<10.95)')
p.write_text(s+'\n',encoding='utf8')
p=Path('web/dist/index.html');s=p.read_text(encoding='utf8')
s=s.replace('<div class="actions">','<div class="actions"><button title="เลือกวิดีโอ Fisheye" id="choose" data-icon="movie" disabled>ฉายวิดีโอ</button><input hidden type="file" id="movie" accept="video/*,.mp4,.webm,.mov,.m4v">')
s=s[:s.index('<aside')]+"""<div id="notice" hidden role="status"></div>
<aside id="player" hidden aria-label="ควบคุมวิดีโอ Fisheye">
<div class="row"><strong id="title"></strong><button id="watch">มองจอ</button><button id="min">ย่อ</button><button id="end">ปิดวิดีโอ</button></div>
<div class="row"><button id="play">เล่น</button><input type="range" min="0" max="1000" step="1" value="0" id="seek" aria-label="ตำแหน่งวิดีโอ"><output id="time"></output></div>
<div class="row"><button id="audio">ปิดเสียง</button><button id="rotate">หมุน <span id="rotation">0°</span></button><button id="mirror" aria-pressed="false">กลับซ้ายขวา</button></div>
</aside>
"""+s[s.index('<div id="load"'):]
s=s.replace('เลือกแสงด้านบนในห้องฉาย หรือใช้ปุ่ม 1 2 3 กด R เพื่อกลับหน้าอาคาร','เลือก “ฉายวิดีโอ” หรือลากไฟล์ลงหน้าจอ ใช้วิดีโอโดมมาสเตอร์แบบ Fisheye 180° วงกลมเดียวตรงกลางภาพ จุดกลางคือยอดโดม ขอบล่างของวงกลมอยู่ด้านหน้าผู้ชม หมุนหรือกลับภาพได้ตามต้นฉบับ กด “ปิดวิดีโอ” เพื่อกลับสู่จอเปล่า</p><p>วิดีโอเล่นจากเครื่องโดยตรง ไม่มีการส่งไฟล์ขึ้นเซิร์ฟเวอร์ กด R เพื่อกลับหน้าอาคาร')
p.write_text(s,encoding='utf8')
p=Path('web/dist/style.css');s=p.read_text(encoding='utf8').replace('body.hall aside{display:flex}','').replace('aside{position:fixed;top:98px;bottom:auto;display:none}','')
p.write_text(s+"""
[hidden]{display:none!important}
#choose{background:#152f47;color:#fff}#choose:hover{background:#245078}#choose:disabled{opacity:.55}
#notice, #player{position:fixed;top:88px;bottom:auto;border-radius:19px;background:#0d2139ed;color:white;font-size:14px;z-index:4;box-shadow:0 7px 30px #0002}
#notice{left:50%;transform:translateX(-50%);max-width:94vw;padding:10px 18px;top:26%;z-index:5}
#player{left:auto;right:2.8vw;transform:none;width:min(398px,95vw);padding:11px 14px;display:block}
.row{display:flex;align-items:center;gap:7px;justify-content:space-between}.row+.row{margin-top:8px}
.row button{font-size:13px;background:#ffffff16;height:33px;padding:0 11px}.row button:hover{background:#ffffff32}
#title{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#ffda9e}
#time{font:12px monospace;white-space:nowrap}#seek{accent-color:#ffcc7c;min-width:40px;flex:1}
#play,#mirror[aria-pressed=true]{background:#ffca75;color:#0b243c}
#player.compact .row+.row{display:none}
@media(max-width:680px){#player{top:65px;right:2.5vw;padding:8px}#choose{font-size:12px;gap:5px}.actions button{min-width:28px;padding:0 5px}#choose svg{display:none}.brand{font-size:13px}.brand small{letter-spacing:.9px}.brand svg{width:28px;height:28px}}
@media(max-width:375px){.brand svg{display:none}.row button{padding:0 6px}}
""",encoding='utf8')

