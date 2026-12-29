from pathlib import Path
p=Path('docs/model_report.md')
s=p.read_text(encoding='utf-8-sig')
s=s[:s.index(' Set a labelled frame')]+""" The saved scene opens with the house lights on and the screen blank. The revision removes all three preset choices and their show previews.

### Interactive walkthrough

Open [walkthrough.html](../output/walkthrough.html) directly in a WebGL 2 browser. This single file embeds the GLB, Three.js r180, the viewer and 14 render previews. The separate [site source](../web/dist/) uses relative URLs and needs HTTP for module loading.

- Select **เดินเข้าชม** for the guided route or walk with WASD, arrows or the on-screen pad. Drag to look around. Shift speeds up movement and R returns to the front. The six shortcuts include **Zeiss** and **ดิจิทัล**.
- Select **ฉายวิดีโอ** or drop a browser-decodable file onto the page. Use a single, centred 180° equidistant fisheye domemaster with a circle spanning the shorter dimension. The centre maps to the zenith and the bottom of the circle points forward from the hall entrance. A dual-fisheye or equirectangular source needs conversion first.
- The player dims the hall and maps video frames directly to the inside of the curved screen. Pause, scrub, mute, rotate by 90°, mirror horizontally or continue walking. **ปิดวิดีโอ** releases the local file and restores the blank dome. No video is bundled or uploaded. Codec support and maximum texture size depend on the device.

The automatic sliding doors and walking route between the entrance and the theater are navigation aids. The actual circulation plan and door mechanism are unverified. The web renderer batches geometry, animates door leaves and uses its own lighting.

"""+s[s.index('The GLB has static'):]
s=s.replace('for light cues, nodes','for nodes').replace('1,648','1,310').replace('tilted 6°','tilted 5°').replace('1,275 meshes and 40 materials','937 meshes and 43 materials')
s=s[:s.index('The light and screen shader keys')]+"""The reopened scene has a single static lighting setup and a blank screen. """+s[s.index('The GLB includes'):]
s=s.replace('Angular positions and optical details are estimates.',"""The [Zeiss close-up](../output/renders/optics.png) incorporates the two supplied detail photographs into the lens plates, stepped rings, offset locking bars, polar heads, cable runs, trunnions, bracing and drives. The near-horizontal pose follows the Bangkok installation. [SciMath](https://www.scimath.org/other-article/item/7427-2017-08-08-08-14-37) describes a pair of Christie units with fisheye optics. The [side projector view](../output/renders/digital.png) shows inclined bodies, pivot frames, grips, ventilation louvres, controls, wiring, long lens collars and convex tips. The exact casing, controls, optical prescriptions, fasteners, cable routing, angles and mounting dimensions are estimates. The web projection uses one texture across the hemisphere without hardware edge blending.

""").replace('\n The model does','\nThe model does')
s=s.replace('-P scripts/validate.py\n','-P scripts/validate.py\n& $blender -b --factory-startup --python-exit-code 1 -P scripts/web_assets.py\nnode scripts/check_web.cjs\n')
s=s.strip()+"""

The offline viewer was exercised in Edge with a generated, silent 768 × 512 VP8 WebM test pattern. Checks included walking, jumping to viewpoints, playback, pause, rotation, reflection and clearing the projection. Narrow-screen layout was checked at a simulated 390 × 844 viewport. No physical phone or venue-supplied film was available. After a final route adjustment, the Node check sampled 1,400 positions along the path, verified barriers and angular UV coordinates, and compared the bundled model and viewer code with their sources.
"""
p.write_text(s,encoding='utf8')
p=Path('docs/reference_analysis.md')
s=p.read_text(encoding='utf-8-sig').rstrip()+"""

## Projector revision

- The supplied monochrome photo (codex-clipboard-1ae009e9-efcb-4e64-b469-3220b044439e.png) shows the drive ring, transverse caps, auxiliary heads, braces and wiring at a steep tilt. The low-angle colour photo (codex-clipboard-c5181afa-0ba4-4152-8c7f-7c245985d47b.png) clarifies the recessed apertures, locking bars, head proportions, open cages and strut profiles. These photos informed the mechanical details only. Their locations and dates are unverified.
- Rechecked interior_second_angle_timeout.webp and additional/projector/105669973.webp for the Bangkok pose, stands, digital cabinets and lens direction. [SciMath’s 2017 account](https://www.scimath.org/other-article/item/7427-2017-08-08-08-14-37) describes two Christie projectors and special fisheye lenses. Small hardware, panel layouts, cabling and exact tilt are interpretations. No projector calibration or measured drawings were available.
"""
p.write_text(s,encoding='utf8')
