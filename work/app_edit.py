from pathlib import Path
def read(f): return Path(f).read_text(encoding='utf-8-sig')
def save(f,s): Path(f).write_text(s,encoding='utf8')
import re,json
f='docs/model_report.md'
s=read(f).replace('../output/BangkokPlanetarium-Windows-x64.zip','../output/publish/BangkokPlanetarium-Windows-x64.zip')
s=re.sub(r'^The latest \[daylight screenshot\].*$', 'The [Windows x64 installer](../output/publish/BangkokPlanetarium-Setup-x64.msi) installs for the current user. All nine files extracted from the MSI matched the release directory. Shortcut creation and uninstall were not tested on a live user profile. Both distributions are unsigned. The [daylight screenshot](../output/daylight.png) shows the white solar disc. Older Cycles stills predate the final frame and gallery changes.',s,flags=re.M)
s=s.replace('The initial interval is local noon to 06:00 the next day.', 'The initial time is local noon. Presets advance through dawn in rolling 24-hour windows.').replace('The six shortcuts include **Zeiss** and **ดิจิทัล**.', 'Shortcuts include **Zeiss**, **ดิจิทัล** and **นิทรรศการ**.').replace('1,311 objects','2,249 objects').replace('938 meshes and 43 materials','1,709 meshes and 67 materials').replace('optical axis tilted 5°','level optical axis').replace('../output/renders/digital.png','../output/previews/mount.png').replace('The near-horizontal pose follows the Bangkok installation.', 'The Zeiss heads sit level along the X axis. The two digital projectors flank the centre on the Y axis. Each pair of upper support posts narrows from 1.214 m to 0.838 m between centre lines. The top bar also sits 0.155 m closer to the Zeiss. These measurements describe the reconstruction and are estimates from oblique views.')
s=re.sub(r'Repeated openings, compass alignment.*$', 'The [official virtual tour](https://astro.sciplanet.org/) informed the [indoor exhibition](../output/previews/walkway.png), including the telescope, illustrated displays, astronaut suit and meteorite case. Panel illustrations were drawn for this project. Six passages connect the seating aisles to the gallery. The number, exact placement, compass alignment and automated door motion are estimates for the walkthrough. The exterior covers the main building only.',s,flags=re.M)
s=s.replace('The final test ran alongside another instance. ','')
save(f,s)
f='docs/additional_reference_sources.json'
data=json.loads(read(f))
if not any(x['source_page']=='https://astro.sciplanet.org/' for x in data):
 data.append(dict(filename='work/gallery-study/',source_page='https://astro.sciplanet.org/',author='Science Centre for Education, Bangkok',date='Pre-renovation panorama, capture date unconfirmed',subject='Bangkok Planetarium interior',observed_features='Curved exhibition hall, red double doors, illustrated astronomy boards, telescope, astronaut suit, meteorite display, curtained exits, digital projector supports.',use='Visual reference for the gallery and auditorium. Dimensions and placements estimated.',rights='Private visual reference only. Panorama photographs are excluded from the application.'))
 save(f,json.dumps(data,ensure_ascii=False,indent=2)+'\n')
