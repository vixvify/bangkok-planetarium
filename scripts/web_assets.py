"""Update the local site and build a portable file:// walkthrough with Blender Python."""
from pathlib import Path
import base64, json, shutil
import bpy
root=Path(__file__).resolve().parents[1]
web=root/'web/dist'
out=root/'output'
shutil.copyfile(out/'bangkok_planetarium.glb',web/'building.glb')
(web/'renders').mkdir(exist_ok=True)
images={}
def data(mime,b):
 return 'data:'+mime+';base64,'+base64.b64encode(b).decode()
for f in sorted((out/'renders').glob('*.png')):
 target=web/'renders'/(f.stem+'.jpg')
 if not target.exists() or f.stat().st_mtime>target.stat().st_mtime:
  img=bpy.data.images.load(str(f))
  img.scale(1050,630);img.file_format='JPEG';img.filepath_raw=str(target);img.save()
  bpy.data.images.remove(img)
 images[f.stem]=data('image/jpeg',target.read_bytes())
def read(p):return (web/p).read_text(encoding='utf-8-sig')
def module(path,old='',new=''):
 return data('text/javascript',read(path).replace(old,new).encode())
imports={'three':module('vendor/build/three.module.min.js','./three.core.min.js','three-core'),'three-core':module('vendor/build/three.core.min.js'),'loader':module('vendor/examples/jsm/loaders/GLTFLoader.js','../utils/BufferGeometryUtils.js','utils'),'utils':module('vendor/examples/jsm/utils/BufferGeometryUtils.js')}
code=read('main.js').replace('./vendor/examples/jsm/loaders/GLTFLoader.js','loader').replace('./vendor/examples/jsm/utils/BufferGeometryUtils.js','utils')
html=read('index.html').replace('<link rel="stylesheet" href="style.css">','<style>'+read('style.css')+'</style>').replace('{"imports":{"three":"./vendor/build/three.module.min.js"}}',json.dumps({'imports':imports}))
payload=base64.b64encode((web/'building.glb').read_bytes()).decode()
html=html.replace('<script type="module" src="main.js"></script>','<script type="module">\n/* '+read('vendor/LICENSE')+' */\nwindow.stills='+json.dumps(images)+';\nwindow.modelBytes=Uint8Array.from(atob("'+payload+'"),c=>c.charCodeAt(0)).buffer;\n'+code+'</script>')
(out/'walkthrough.html').write_text(html,encoding='utf8')
