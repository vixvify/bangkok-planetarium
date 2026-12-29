from pathlib import Path
import json
p=Path('docs/additional_reference_sources.json')
refs=json.loads(p.read_text(encoding='utf-8-sig'))
for f,note in zip(["2016/05/MG_8617-1-1024x683.jpg","2016/05/MG_8621-1-1024x683.jpg","2017/04/MG_8624-1024x597.jpg","2016/05/MG_8627-1-1024x683.jpg","2017/04/Bangkok-planetariumu6-1024x597.jpg"],[
'Bright cyan wash across the visible upper screen, very bright near-white horizon and dark projector silhouette.',
'Lower teal wash and a narrower bright cyan rim, with almost unlit chairs.',
'Dark screen with residual teal on upper surface and a saturated narrow strip near the horizon.',
'Very dim green-blue light. Discrete horizon glow remains while the projector reads in outline.',
'Near-black room. Faint teal arc at the base of the screen.']):
 name='references/additional/theater/'+Path(f).name
 if any(r['filename']==name for r in refs):continue
 refs.append(dict(filename=name,source_page='https://www.megastar.jp/en/bangkok-nanodimmer/',direct_image='https://www.megastar.jp/en/wp-content/uploads/'+f,author='Ohira Tech / MEGASTAR, photographer uncredited',date='Bangkok installation completed December 2016 per supplier. Photo date unknown.',subject='Bangkok Planetarium NanoDimmer perimeter LEDs',observed_features=note,use='One series demonstrating cove illumination at different brightness levels. Visual comparison only.',rights='Copyright retained by the source. Private reference only. No redistribution.'))
p.write_text(json.dumps(refs,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
p=Path('docs/reference_analysis.md')
s=p.read_text(encoding='utf8')
if '## Cove lighting' not in s:
 s+="""
## Cove lighting

The [NanoDimmer installation page](https://www.megastar.jp/en/bangkok-nanodimmer/) documents the LED ring in Bangkok. The five photos under references/additional/theater form a single series. MG_8617 and MG_8621 show a bright, narrow rim and a broadly tinted upper dome over a dark audience area. MG_8624, MG_8627 and Bangkok-planetariumu6 show the rim persisting in low light. The viewer approximates the upper wash and the very bright horizon separately in linear RGB. Colours, slider positions and falloff are visual estimates. Exposure, actual dimmer values and zenith readings are unknown.
"""
p.write_text(s,encoding='utf8')
p=Path('docs/model_report.md')
s=p.read_text(encoding='utf8').replace('The cove and pleated wall gradients approximate light falloff based on the normal-light photograph.', 'The upper dome wash and bright rim follow the [Bangkok NanoDimmer photo series](https://www.megastar.jp/en/bangkok-nanodimmer/). Select **ฟ้าอมเขียว** with the house lights off to see the cyan wash. The wall gradient follows the house-light photograph.')
p.write_text(s,encoding='utf8')
