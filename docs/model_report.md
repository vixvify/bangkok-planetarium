# Bangkok Planetarium | Ekkamai Building 1

**ท้องฟ้าจำลองกรุงเทพ ก่อนปรับปรุงปี 2569** • The requested Mark IV era combines 2021–25 exterior evidence with 2020–21 auditorium photography. The [December refurbishment](https://sciplanet.org/content/19462/) is excluded. Its photographs were used only to identify changes.

[Scene](../output/bangkok_planetarium.blend) · [GLB](../output/bangkok_planetarium.glb) · [Renders](../output/renders/) · [Reference analysis](reference_analysis.md) · [Source records](../sources.json) · [Additional images and restrictions](additional_reference_sources.json)

## Viewing

Blender 5.3.1 with Cycles. The file opens on the front camera. Select a camera in CAMERAS and press Ctrl + Numpad 0. Use rendered shading or F12. The saved scene opens with the house lights on and the screen blank. The revision removes all three preset choices and their show previews.

### Windows desktop

Run the [latest BangkokPlanetarium.exe](../output/Windows-x64/BangkokPlanetarium/BangkokPlanetarium.exe) from its directory or extract the entire [Windows x64 package](../output/publish/BangkokPlanetarium-Windows-x64.zip). Keep the three DLLs beside the executable. It targets Windows 10/11 x64 with .NET Framework 4.8, WebView2 Runtime and a WebGL 2 capable graphics driver. It runs in a Windows Forms window. WebView2 loads the embedded Three.js viewer and binary model in memory through a local resource handler. There is no server or browser tab. The app stores its WebView2 profile under %LOCALAPPDATA%\BangkokPlanetarium\WebView2.

After static shadow generation, chairs outside the viewing frustum are skipped and distant chairs use a simplified version with 966 triangles instead of 4,208 per chair beyond 2.8 m. The original Blender and GLB seats are unchanged. While the camera and lighting are still, the renderer follows new video frames on devices with video frame callbacks.

The [Windows x64 installer](../output/publish/BangkokPlanetarium-Setup-x64.msi) installs for the current user. All nine files extracted from the MSI matched the release directory. Shortcut creation and uninstall were not tested on a live user profile. Both distributions are unsigned. The [daylight screenshot](../output/daylight.png) shows the white solar disc. Older Cycles stills predate the final frame and gallery changes.

On Intel UHD Graphics at 1280 × 800, short Windows QA runs of the auditorium pan ranged from 34 to 49 FPS. The sky pan reached 60 FPS. The QA viewer used synthetic WebM footage, checked both lens materials, daylight and night, switching at the doorway, light and movie fades, time controls, and camera persistence. Performance depends on display size, hardware and playback load.

### Sky projection

Select **ฉายดาว** then **เปิดฉายดาว**. The initial time is local noon. Presets advance through dawn in rolling 24-hour windows. **กลางวัน** returns to noon, **คืนนี้** starts at 20:00 and **เวลาจริง** follows the computer clock at 1×. Set a custom interval, scrub, pause, stop at the end or loop. Speed ranges from 1× to 3,600×. Power changes preserve the current viewpoint. Drag to look around. The optional **มองขึ้น** control is available at night.

The [Mark IV description](https://sciplanet.org/content/399/) and [historical screen description](https://www.nectec.or.th/schoolnet/library/create-web/10000/generality/10000-12176.html) inform the daylight and night presentation. Astronomy Engine computes the sky for 13.71955° N, 100.58276° E and 5 m elevation. Dates from 1900 to 2100 use UTC+7 throughout. The Sun, Moon and five planets are topocentric. The catalogue uses J2000 coordinates and first-order proper motion. We retain 779 HYG records of visual magnitude 4.35 or brighter across both hemispheres, then mask stars below the horizon or lost to daylight. Stars use soft, fixed-resolution sprites during a pan. Sky brightness, refraction and visibility approximate viewing conditions. The white projected solar disc is enlarged by 2.35× and compensated for off-centre viewing. Its centre follows the computed Sun. The faint white pattern of 96 meridians and 10 latitude bands suggests aluminium panel joints. The dimensions and spacing are visual estimates. See [data credits](../desktop/Sky-sources.txt).

### Standalone HTML

Open [walkthrough.html](../output/walkthrough.html) directly in a WebGL 2 browser. This single file embeds the GLB, Three.js r180, and the viewer. The renders are stored separately in output/renders and have been removed from both versions of the website. The separate [site source](../web/dist/) uses relative URLs and needs HTTP for module loading.

- Select **เดินเข้าชม** for the guided route or walk with WASD, arrows or the on-screen pad. Drag to look around. Shift speeds up movement and R returns to the front. Shortcuts include **Zeiss**, **ดิจิทัล** and **นิทรรศการ**.
- Walk sideways from a radial aisle into the gap in front of any row. The controller follows the curve of the row. Click or tap a visible chair to sit at a 1.14 m eye height. Select **ลุกจากที่นั่ง** or walk to stand in the gap. Starting a movie while seated preserves the seat.
- **ไฟโดม** controls the house lights and perimeter separately. The defaults are 5% and 100%. Choose a preset or a custom colour for the cove. **ปิดไฟทั้งหมด** blacks out the room with an empty screen. During a film, the screen itself still casts light.
- Select **ฉายวิดีโอ** or drop a browser-decodable file onto the page. Use a single, centred 180° equidistant fisheye domemaster with a circle spanning the shorter dimension. The centre maps to the zenith and the bottom of the circle points forward from the hall entrance. A dual-fisheye or equirectangular source needs conversion first.
- The player maps frames onto the hemisphere. House and cove settings are independent of playback. Switching or closing a movie preserves the latest settings. The picture, sound level and light reflected from the movie ramp up over 1 second and out over 0.85 seconds. Light switches and colour changes take 0.85 seconds and slider adjustments take 0.23 seconds. A reversal starts from the current level. Pause, scrub, mute, rotate by 90°, mirror horizontally or continue walking. **ปิดวิดีโอ** releases the local file after the fade and returns to a blank screen. No video is bundled or uploaded. Codec support and maximum texture size depend on the device.

The viewer estimates light from three broad areas of the dome. It downsamples video to a 48 × 48 buffer, integrates linear RGB with angular weights and the current rotation and reflection, and updates three lights and diffuse fill at about 13 Hz or less. The virtual light directions are fixed. Their relative intensities vary with the movie, changing which shadows are visible. The auditorium uses separate cached shadow maps for its static seats and equipment. The upper dome wash and bright rim follow the [Bangkok NanoDimmer photo series](https://www.megastar.jp/en/bangkok-nanodimmer/). Select **ฟ้าอมเขียว** with the house lights off to see the cyan wash. The wall gradient follows the house-light photograph. This interactive approximation does not measure venue brightness or trace individual rays from the screen.

The independent auditorium and lobby scenes share a depth buffer while the entrance is open. Inside the closed hall, the renderer skips the exterior. Two of the three lights have cached shadow maps. Only the two side projectors emit light. Both lenses sample the video texture and add a glow driven by their respective sectors. The side lenses follow the squared daylight level and fade of the dome. During twilight the glow dims to zero. At night only a running projection of video can contribute light from the lenses. The central Zeiss glass only reflects room light.

The automatic sliding doors and walking route between the entrance and the theater are navigation aids. The actual circulation plan and door mechanism are unverified. The web renderer batches geometry, animates door leaves and uses its own lighting.

The GLB has static house-mode materials and cameras. Viewer lighting will vary. Use the blend file for nodes, curves and modifiers. Cutaway and section are render-time views. Switching to these cameras alone leaves the roof intact. Recreate the temporary cuts with the render command below.

## Scale and assumptions

[Ohira Tech](https://www.megastar.jp/en/bangkok-nanodimmer/) documents a 20.6 m horizontal screen. [SchoolNet](https://www.nectec.or.th/schoolnet/library/create-web/10000/generality/10000-12176.html) also gives a historic height of 13 m with unclear datum. Only the screen diameter is used as an exact anchor. All other values below describe this model.

| Assembly | Model values |
|---|---|
| Screen | 10.30 m radius, level rim 3.38 m above grade, crown 13.08 m above theater floor |
| Roof cap | Estimated 11.20 m spherical radius, 0.075 m skin, lower edge at 5.89 m. An enclosed drum screens the projection surface below the roof. |
| Envelope | Approximate bounding rectangle 32.30 × 31.73 m, sign wall 16.50 × 6.92 m |
| Entry | Four shallow rises, 0.60 m landing, shaded glass leaves, square piers and railings |
| Seating | Six banks of six concentric rows, 4, 6, 8, 10, 12 and 14 chairs per bank by row. 324 model chairs is a fit estimate, not a verified capacity. |
| Floor | Level with radial aisles about 0.91 m wide. Row centres at radii 3.64–8.84 m. No clear evidence of a stepped rake. |
| Mechanism | Rail radius 2.56 m, axis 2.96 m above floor, level optical axis |

## Evidence and iteration

Compared three neutral massing renders against front_spaceman.jpg, exterior_2021_crop.jpg and exterior_2024.jpg. Moved the front plane forward, raised the sign field slightly and stepped the entrance fascia. Refined the left return glazing and aligned the rising diagonal cassette joints with individual recessed windows after the first detail pass. Independent plates, reveals, dividers and tinted panes create the staggered ribbons. The elevated views are interpretations. The roof junction, minimal flashing, left entrance angle, service door, side cladding and particularly the rear remain uncertain without a measured plan or an unobstructed aerial.

The raised Thai and English signs use editable outlines shaped in Windows with Leelawadee UI Bold and Arial Bold. Visually checked the Thai marks and right-aligned lettering in the facade render. The original typeface and finish are uncertain. No font binary or photograph is embedded. Keep the private reference files separate from any distribution.

[Time Out's 2020 series](https://www.timeout.com/bangkok/th/news/bangkok-planetarium-new-system-071520) shows the horizontal twin heads, open barrels, supports, central lift, guard and two inclined digital units. The [Zeiss close-up](../output/renders/optics.png) incorporates the two supplied detail photographs into the lens plates, stepped rings, offset locking bars, polar heads, cable runs, trunnions, bracing and drives. The stand heels spread an additional 95 mm per side relative to the upper pivots, an estimate from perspective views. The Zeiss heads sit level along the X axis. The two digital projectors flank the centre on the Y axis. Each pair of upper support posts narrows from 1.214 m to 0.838 m between centre lines. The top bar also sits 0.155 m closer to the Zeiss. These measurements describe the reconstruction and are estimates from oblique views. [SciMath](https://www.scimath.org/other-article/item/7427-2017-08-08-08-14-37) describes a pair of Christie units with fisheye optics. The [side projector view](../output/previews/mount.png) shows inclined bodies, pivot frames, grips, ventilation louvres, controls, wiring, long lens collars and convex tips. The exact casing, controls, optical prescriptions, fasteners, cable routing, angles and mounting dimensions are estimates. The web projection uses one texture across the hemisphere without hardware edge blending.

The model does not simulate working gears or calibrated astronomy. The muted salmon chairs, contrasting backs, wave trim, pleated liners and tied curtains follow the house-light images. The [official virtual tour](https://astro.sciplanet.org/) informed the [indoor exhibition](../output/previews/walkway.png), including the telescope, illustrated displays, astronaut suit and meteorite case. Panel illustrations were drawn for this project. Six passages connect the seating aisles to the gallery. The number, exact placement, compass alignment and automated door motion are estimates for the walkthrough. The exterior covers the main building only.

## Regeneration on Windows

These commands write to the output paths again. Preserve hand edits separately. Use PowerShell in the project root.

```powershell
$blender = 'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe'
& $blender -b --factory-startup -t 10 --python-exit-code 1 -P scripts/build_planetarium.py -- block
& $blender -b --factory-startup -t 10 --python-exit-code 1 -P scripts/build_planetarium.py -- build
& $blender -b --factory-startup -t 10 --python-exit-code 1 -P scripts/build_planetarium.py -- render
& $blender -b --factory-startup output/bangkok_planetarium.blend --python-exit-code 1 -P scripts/validate.py
& $blender -b --factory-startup output/bangkok_planetarium.blend --python-exit-code 1 -P scripts/seat_lod.py
& $blender -b --factory-startup --python-exit-code 1 -P scripts/web_assets.py
node scripts/check_web.cjs
& ./desktop/build.ps1
```

The desktop build uses PowerShell 7 and the .NET Framework x64 C# compiler. It downloads the pinned WebView2 SDK NuGet package to work on the first build and checks its hash. Pass -QA to build the separate test executable in work/desktop-qa with a local generated movie, timing checks and captures. The release excludes the test harness.

Omit the mode for a full build and render. Append camera names after render to select views. Block images go to work. The render command rebuilds from parameters. Use F12 for a hand-edited file. The included lettering.json is sufficient. Run scripts/lettering.ps1 with WPF and the named fonts only to regenerate changed inscriptions.

Edit R, RO, F, Z, H, W, plan, courses and slits for the envelope. ROWS, AISLE, PITCH and SECTORS control seating. AXIS, ARM, BALL, TILT and YAW control the instrument. Colours are sRGB hex values at named material definitions. The script uses a fixed seed. Recheck clearance after edits.

## Checks and resulting files

[Validation data](validation.json) records the reopened Blender file and the GLB round trip. The final scene has 2,249 objects in the 13 requested collections, including GROUND. There are no other campus models. The file uses metric units at 1.0, identity object scales and no external file paths. The screen normals point inward and outer surface normals point outward. The solidified inner skin stays at least 0.825 m outside the projection surface. Blender's mesh checks returned no invalid mesh datablocks or zero-area polygons. All objects and collections were enabled for rendering on reopen.

The first seat layout had 24 contacts at the tightest radius. Limiting capacity by the clear width at the armrests removed these contacts. Triangle intersection tests of the revised 720 nearby pairs found no chair-to-chair intersections. Chair geometry runs from radius 3.33 m to 9.29 m, outside the guard's 2.615 m maximum radius. The projector hardware stays within the screen. The radial and vertical envelope tests cover the principal assemblies. They are not an exhaustive test of fasteners, overlapping trims, construction tolerances or watertightness.

The reopened scene has a single static lighting setup and a blank screen. The GLB includes 1,709 meshes and 67 materials. Its buffers, indices, material references, finite coordinates and normal lengths were checked. Reimport into an empty Blender scene preserved the 20.60 × 20.60 × 10.30 m screen, Thai sign mesh and all 324 chairs using one shared mesh. The background session reported denied writes to Blender's user thumbnail and extension caches. The project saved and reopened normally without changing preferences.

The two cut views are complementary. The overhead view isolates the hall. The sectional view removes the near half of the external shell and part of the seating to show the ceiling separation. Open section edges are presentation cuts only. The close entrance and portal views document different doors. The blank rear is an uncertainty study.

The offline viewer was exercised in Edge with a generated, silent 768 × 512 VP8 WebM test pattern. Checks included walking, jumping to viewpoints, playback, pause, rotation, reflection and clearing the projection. Narrow-screen layout was checked at a simulated 390 × 844 viewport. No physical phone or venue-supplied film was available. After a final route adjustment, the Node check sampled 1,400 positions along the path, verified barriers and angular UV coordinates, and compared the bundled model and viewer code with their sources.
