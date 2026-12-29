from pathlib import Path
p=Path('docs/model_report.md')
s=p.read_text(encoding='utf-8-sig')
s=s.replace('### Interactive walkthrough\n\nOpen',"""### Windows desktop

Run [BangkokPlanetarium.exe](../output/BangkokPlanetarium/BangkokPlanetarium.exe) from its directory or extract the entire [Windows x64 package](../output/BangkokPlanetarium-Windows-x64.zip). Keep the three DLLs beside the executable. It targets Windows 10/11 x64 with .NET Framework 4.8, WebView2 Runtime and a WebGL 2 capable graphics driver. It runs in a Windows Forms window. WebView2 loads the embedded Three.js viewer and binary model in memory through a local resource handler. There is no server or browser tab. The app stores its WebView2 profile under %LOCALAPPDATA%\\BangkokPlanetarium\\WebView2.

After static shadow generation, chairs outside the viewing frustum are skipped and distant chairs use a simplified version with 966 triangles instead of 4,208 per chair beyond 5.5 m. The original Blender and GLB seats are unchanged. While the camera and lighting are still, the renderer follows new video frames on devices with video frame callbacks.

### Standalone HTML

Open""")
s=s.replace('The player switches off the house and cove lights and maps video frames directly to the inside of the curved screen.', 'The player maps frames onto the hemisphere. House and cove settings are independent of playback. Switching or closing a movie preserves the latest settings. The picture, sound level and light reflected from the movie ramp up over 1 second and out over 0.85 seconds. Light switches and colour changes take 0.85 seconds and slider adjustments take 0.23 seconds. A reversal starts from the current level.')
s=s.replace('releases the local file and restores the blank dome and the previous lighting settings.', 'releases the local file after the fade and returns to a blank screen.')
s=s.replace('& $blender -b --factory-startup --python-exit-code 1 -P scripts/web_assets.py', '& $blender -b --factory-startup output/bangkok_planetarium.blend --python-exit-code 1 -P scripts/seat_lod.py\n& $blender -b --factory-startup --python-exit-code 1 -P scripts/web_assets.py')
s=s.replace('node scripts/check_web.cjs\n'+chr(96)*3,'node scripts/check_web.cjs\n& ./desktop/build.ps1\n'+chr(96)*3)
s=s.replace('Omit the mode for a full build',"""The desktop build uses PowerShell 7 and the .NET Framework x64 C# compiler. It downloads the pinned WebView2 SDK NuGet package to work on the first build and checks its hash. Pass -QA to build the separate test executable in work/desktop-qa with a local generated movie, timing checks and captures. The release excludes the test harness.

Omit the mode for a full build""")
p.write_text(s,encoding='utf8')
