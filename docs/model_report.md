# Bangkok Planetarium | Ekkamai Building 1

**ท้องฟ้าจำลองกรุงเทพ ก่อนปรับปรุงปี 2569** • The requested Mark IV era combines 2021–25 exterior evidence with 2020–21 auditorium photography. The [December refurbishment](https://sciplanet.org/content/19462/) is excluded. Its photographs were used only to identify changes.

[Scene](../output/bangkok_planetarium.blend) · [GLB](../output/bangkok_planetarium.glb) · [Renders](../output/renders/) · [Reference analysis](reference_analysis.md) · [Source records](../sources.json) · [Additional images and restrictions](additional_reference_sources.json)

## Viewing

Blender 5.3.1 with Cycles. The file opens on the front camera. Select a camera in CAMERAS and press Ctrl + Numpad 0. Use rendered shading or F12. Set a labelled frame in the timeline to change lighting.

| Frame | Suggested camera | State |
|---|---|---|
| 1 | auditorium, projector | House lights and white screen |
| 2 | stars | Dark hall and red aisle lights |
| 3 | galaxy | Procedural nebula |

The GLB has static house-mode materials and cameras. Viewer lighting will vary. Use the blend file for light cues, nodes, curves and modifiers. Cutaway and section are render-time views. Switching to these cameras alone leaves the roof intact. Recreate the temporary cuts with the render command below.

## Scale and assumptions

[Ohira Tech](https://www.megastar.jp/en/bangkok-nanodimmer/) documents a 20.6 m horizontal screen. [SchoolNet](https://www.nectec.or.th/schoolnet/library/create-web/10000/generality/10000-12176.html) also gives a historic height of 13 m with unclear datum. Only the screen diameter is used as an exact anchor. All other values below describe this model.

| Assembly | Model values |
|---|---|
| Screen | 10.30 m radius, level rim 3.38 m above grade, crown 13.08 m above theater floor |
| Structural hemisphere | Estimated 11.20 m outer radius and 0.075 m skin |
| Envelope | Approximate bounding rectangle 32.30 × 31.73 m, sign wall 16.50 × 6.92 m |
| Entry | Four shallow rises, 0.60 m landing, shaded glass leaves, square piers and railings |
| Seating | Six banks of six concentric rows, 4, 6, 8, 10, 12 and 14 chairs per bank by row. 324 model chairs is a fit estimate, not a verified capacity. |
| Floor | Level with radial aisles about 0.91 m wide. Row centres at radii 3.64–8.84 m. No clear evidence of a stepped rake. |
| Mechanism | Rail radius 2.56 m, axis 2.96 m above floor, optical axis tilted 6° |

## Evidence and iteration

Compared three neutral massing renders against front_spaceman.jpg, exterior_2021_crop.jpg and exterior_2024.jpg. Moved the front plane forward, raised the sign field slightly and stepped the entrance fascia. Refined the left return glazing and aligned the rising diagonal cassette joints with individual recessed windows after the first detail pass. Independent plates, reveals, dividers and tinted panes create the staggered ribbons. The elevated views are interpretations. The roof junction, minimal flashing, left entrance angle, service door, side cladding and particularly the rear remain uncertain without a measured plan or an unobstructed aerial.

The raised Thai and English signs use editable outlines shaped in Windows with Leelawadee UI Bold and Arial Bold. Visually checked the Thai marks and right-aligned lettering in the facade render. The original typeface and finish are uncertain. No font binary or photograph is embedded. Keep the private reference files separate from any distribution.

[Time Out's 2020 series](https://www.timeout.com/bangkok/th/news/bangkok-planetarium-new-system-071520) shows the horizontal twin heads, open barrels, supports, central lift, guard and two inclined digital units. Angular positions and optical details are estimates. The model does not simulate working gears or calibrated astronomy. The muted salmon chairs, contrasting backs, wave trim, pleated liners and tied curtains follow the house-light images. Repeated openings, compass alignment and position of the red and navy door are inferred. Only the photographed face and short apron were reconstructed. Areas between the drum and envelope are empty. There are no exhibitions, invented corridors, neighbouring structures, detached arcade, landscape or outdoor exhibits.

## Regeneration on Windows

These commands write to the output paths again. Preserve hand edits separately. Use PowerShell in the project root.

```powershell
$blender = 'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe'
& $blender -b --factory-startup -t 10 --python-exit-code 1 -P scripts/build_planetarium.py -- block
& $blender -b --factory-startup -t 10 --python-exit-code 1 -P scripts/build_planetarium.py -- build
& $blender -b --factory-startup -t 10 --python-exit-code 1 -P scripts/build_planetarium.py -- render
& $blender -b --factory-startup output/bangkok_planetarium.blend --python-exit-code 1 -P scripts/validate.py
```

Omit the mode for a full build and render. Append camera names after render to select views. Block images go to work. The render command rebuilds from parameters. Use F12 for a hand-edited file. The included lettering.json is sufficient. Run scripts/lettering.ps1 with WPF and the named fonts only to regenerate changed inscriptions.

Edit R, RO, F, Z, H, W, plan, courses and slits for the envelope. ROWS, AISLE, PITCH and SECTORS control seating. AXIS, ARM, BALL, TILT and YAW control the instrument. Colours are sRGB hex values at named material definitions. The script uses a fixed seed. Recheck clearance after edits.

## Checks and resulting files

[Validation data](validation.json) records the reopened Blender file and the GLB round trip. The final scene has 1,648 objects in the 13 requested collections, including GROUND. There are no other campus models. The file uses metric units at 1.0, identity object scales and no external file paths. The screen normals point inward and outer surface normals point outward. The solidified inner skin stays at least 0.825 m outside the projection surface. Blender's mesh checks returned no invalid mesh datablocks or zero-area polygons. All objects and collections were enabled for rendering on reopen.

The first seat layout had 24 contacts at the tightest radius. Limiting capacity by the clear width at the armrests removed these contacts. Triangle intersection tests of the revised 720 nearby pairs found no chair-to-chair intersections. Chair geometry runs from radius 3.33 m to 9.29 m, outside the guard's 2.615 m maximum radius. The projector hardware stays within the screen. The radial and vertical envelope tests cover the principal assemblies. They are not an exhaustive test of fasteners, overlapping trims, construction tolerances or watertightness.

The light and screen shader keys were evaluated at frames 1, 2 and 3 after opening the saved blend. The initial star test showed oversized dots, so the final procedural field uses smaller cores. The GLB includes 1,275 meshes and 40 materials. Its buffers, indices, material references, finite coordinates and normal lengths were checked. Reimport into an empty Blender scene preserved the 20.60 × 20.60 × 10.30 m screen, Thai sign mesh and all 324 chairs using one shared mesh. The background session reported denied writes to Blender's user thumbnail and extension caches. The project saved and reopened normally without changing preferences.

The two cut views are complementary. The overhead view isolates the hall. The sectional view removes the near half of the external shell and part of the seating to show the ceiling separation. Open section edges are presentation cuts only. The close entrance and portal views document different doors. The blank rear is an uncertainty study.


