from pathlib import Path
w=Path('web/dist')
p=w/'index.html'
s=p.read_text(encoding='utf8')
s=s.replace('<button id="lights"', '<button id="skyBtn" title="ฉายดาว" aria-expanded="false" aria-controls="skyControls" data-icon="stars" disabled><span>ฉายดาว</span></button><button id="lights"')
s=s.replace('<aside id="lighting"', '''<aside id="skyControls" hidden aria-label="เวลาฉายดาว">
<div class="row"><strong>ท้องฟ้าเอกมัย</strong><button id="skyToggle" aria-pressed="false">เปิดฉายดาว</button><button id="skyHide" data-icon="x" title="ซ่อนแผงดาว"></button></div>
<div class="row clock"><time id="skyTime"></time><span>UTC+7</span></div>
<div class="row"><button id="skyNow">เวลาจริง</button><button id="skyTonight">คืนนี้</button><button id="skyLook">มองขึ้น</button></div>
<label>เริ่ม<input type="datetime-local" min="1900-01-01T00:00" max="2100-12-31T23:58" id="fromTime"></label>
<label>สิ้นสุด<input type="datetime-local" min="1900-01-01T00:01" max="2100-12-31T23:59" id="toTime"></label>
<div id="rangeError" role="alert" hidden>กรุณาตั้งเวลาสิ้นสุดหลังเวลาเริ่ม (ค.ศ. 1900–2100)</div>
<input id="skySeek" type="range" min="0" max="10000" value="0" aria-label="เลื่อนเวลาดาว">
<div class="row"><button id="skyPlay">เดินเวลา</button><select id="speed" aria-label="ความเร็วเวลา"><option value="1">1×</option><option value="10">10×</option><option value="60">60×</option><option value="300">300×</option><option value="600">600×</option><option value="1800">1,800×</option><option value="3600">3,600×</option></select><label><input type="checkbox" id="skyLoop"> วนซ้ำ</label></div>
<div id="skyHint">เวลาไทย · ปิดไฟห้องและไฟขอบเพื่อเห็นดาวจาง</div>
</aside>
<aside id="lighting"''')
start=s.index('<aside id="player"')
end=s.index('<div id="load"')
s=s[:start]+'''<aside id="player" hidden class="compact" aria-label="ควบคุมวิดีโอ Fisheye">
<div class="row transport"><button id="play" title="เล่น">▶</button><input type="range" min="0" max="1000" step="1" value="0" id="seek" aria-label="ตำแหน่งวิดีโอ"><output id="time"></output><button id="min" title="ตัวเลือกวิดีโอ" aria-expanded="false">•••</button><button id="end" data-icon="x" title="ปิดวิดีโอ"></button></div>
<div class="row"><strong id="title"></strong><button id="watch">มองจอ</button></div>
<div class="row"><button id="audio">ปิดเสียง</button><button id="rotate">หมุน <span id="rotation">0°</span></button><button id="mirror" aria-pressed="false">กลับซ้ายขวา</button></div>
</aside>
'''+s[end:]
s=s.replace('<p>เลือก “ฉายวิดีโอ”','''<p>กด “ฉายดาว” แล้ว “เปิดฉายดาว” เพื่อจำลองท้องฟ้าเหนือเอกมัยตามเวลาไทย เลือกเวลาจริง คืนนี้ หรือช่วงวันและเวลาเอง เลื่อนแถบเพื่อข้ามเวลา และตั้งความเร็วได้ถึง 3,600 เท่า กด “มองขึ้น” เพื่อดูท้องฟ้า ปิดไฟทั้งสองชุดเพื่อดูดาวจางในเวลากลางคืน</p>
<p>กด ••• บนแถบคลิปเพื่อดูตัวเลือกวิดีโอ กด × เพื่อเฟดออก แสงจากไฟห้องและไฟขอบยังคงอยู่ตามที่ตั้งไว้</p>
<p>เลือก “ฉายวิดีโอ”''')
s=s.replace('</p></dialog>','''</p><p class="sub">ดาวฤกษ์ 9,000 รายการจาก HYG v4.1 โดย David Nash / Astronexus (คัดเลือกและแปลงหน่วยตาม CC BY-SA 4.0) · Astronomy Engine 2.1.19 โดย Don Cross (MIT) · ขนาดจุดดาวและแสงสนธยาจำลองเพื่อการชม</p></dialog>''')
s=s.replace('<script src="seat-lod.js">','''<script src="vendor/astronomy.js"></script>
<script src="vendor/stars.js"></script>
<script src="sky.js"></script>
<script src="seat-lod.js">''')
p.write_text(s,encoding='utf8')
p=w/'style.css'
s=p.read_text(encoding='utf8').split('/* Keep movie transport')[0]
s+="""
#player{width:min(292px,94vw);padding:7px 9px;border-radius:17px}
#player .row{gap:5px}
#player .row button{height:28px;font-size:12px;padding:0 9px}
#player .transport button{padding:0;width:27px;height:27px;flex:none}
#player .transport svg,#skyHide svg{width:16px;height:16px}
#player #time{font-size:11px}
#player #min{letter-spacing:0;font:12px Arial}
#end:disabled{opacity:.55}
#player #title{font-size:12px}
#skyBtn.on,#skyToggle[aria-pressed=true],#skyPlay.on{background:#ffca75;color:#102940}
#skyControls{display:block;position:fixed;top:88px;right:2.8vw;bottom:auto;left:auto;transform:none;z-index:6;width:min(314px,95vw);max-height:calc(100dvh - 104px);overflow:auto;border-radius:20px;padding:14px 15px;background:#0b1c31f7;color:#f5f7fa;box-shadow:0 8px 40px #0004;font-size:13px}
#skyControls strong{flex:1;font-size:15px}
#skyControls button{height:30px;padding:0 10px;font-size:12px}
#skyControls #skyHide{width:29px;padding:0}
#skyControls .clock{border-block:1px solid #ffffff21;padding:10px 0;color:#ffcf89}
#skyTime{font-size:16px;font-variant-numeric:tabular-nums}
#skyControls>label{margin-top:9px;display:flex;align-items:center;justify-content:space-between}
#skyControls input,#skyControls select{accent-color:#ffca75;color-scheme:dark}
#skyControls input[type=datetime-local],#speed{color:white;background:#1d3450;border:1px solid #ffffff20;border-radius:8px;padding:5px;font:13px Tahoma}
#skyControls input[type=datetime-local]{width:222px}
#skySeek{width:100%;margin:13px 0}
#skyHint,#rangeError{font-size:12px;margin-top:12px;color:#bfd6ec}
#rangeError{color:#ffb184}
#skyControls label{white-space:nowrap}
body:is(.adjusting,.sky-open) #player{right:calc(2.8vw + 355px)}
body.sky-open #player{right:calc(2.8vw + 325px)}
@media(max-width:775px){.brand small{display:none}.actions span{display:none}#choose{font-size:12px;padding-inline:8px}#choose svg{display:none}}
@media(max-width:710px){body:is(.adjusting,.sky-open) #player{right:2.5vw;top:auto;bottom:166px}#skyControls{top:63px;right:2.5vw;max-height:calc(100dvh - 240px)}}
@media(max-width:490px){.brand{font-size:12px}.brand svg{display:none}#skyControls input[type=datetime-local]{width:205px}}
@media(max-width:390px){.brand{font-size:11px;max-width:95px}#choose{font-size:11px;padding:0 6px}}
"""
p.write_text(s,encoding='utf8')
p=Path('scripts/web_assets.py')
s=p.read_text(encoding='utf8')
s=s.replace('payload=base64',"""for asset in ('vendor/astronomy.js','vendor/stars.js','sky.js'):
 html=html.replace('<script src="'+asset+'"></script>','<script>'+read(asset)+'</script>')
payload=base64""")
p.write_text(s,encoding='utf8')
p=Path('desktop/build.ps1')
s=p.read_text(encoding='utf-8-sig').replace("'seat-lod.js','vendor/build","'seat-lod.js','sky.js','vendor/stars.js','vendor/astronomy.js','vendor/build")
s=s.replace(" $assets=@(", """ Copy-Item -LiteralPath 'desktop/Sky-sources.txt' -Destination $out -Force
 $assets=@(""")
p.write_text(s,encoding='utf-8-sig')

