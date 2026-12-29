param([switch]$QA)
$ErrorActionPreference='Stop'
$root=Split-Path -Parent $PSScriptRoot
Push-Location $root
try {
 $sdk='work/webview2-sdk'
 $package='work/webview2-sdk.zip'
 $nuget='https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/1.0.2903.40/microsoft.web.webview2.1.0.2903.40.nupkg'
 New-Item -ItemType Directory -Path 'work' -Force | Out-Null
 if(!(Test-Path -LiteralPath $package)){Invoke-WebRequest -UseBasicParsing -Uri $nuget -OutFile $package}
 if((Get-FileHash -LiteralPath $package -Algorithm SHA256).Hash -ne 'EF128016DD1E51C59178C827ED5B8AA3322C57AFA8675D930F8109505542AD74'){throw 'Unexpected SDK package'}
 if(!(Test-Path -LiteralPath "$sdk/lib/net462/Microsoft.Web.WebView2.WinForms.dll")){
  Expand-Archive -LiteralPath $package -DestinationPath $sdk -Force
 }
 $out=if($QA){'work/desktop-qa'}else{'output/Windows-x64/BangkokPlanetarium'}
 New-Item -ItemType Directory -Force -Path $out | Out-Null
 Add-Type -AssemblyName System.Drawing
 $bitmap=New-Object System.Drawing.Bitmap 256,256
 $g=[System.Drawing.Graphics]::FromImage($bitmap)
 $g.SmoothingMode='AntiAlias'
 $gold=[System.Drawing.Color]::FromArgb(255,196,96)
 $g.FillEllipse([System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(16,39,68)),4,4,248,248)
 $pen=[System.Drawing.Pen]::new($gold,9)
 $g.DrawArc($pen,48,84,160,160,180,180)
 $g.DrawLine($pen,33,169,223,169)
 $g.DrawArc([System.Drawing.Pen]::new([System.Drawing.Color]::White,5),100,84,56,160,180,180)
 $g.TranslateTransform(128,128);$g.RotateTransform(-26)
 $g.DrawEllipse([System.Drawing.Pen]::new([System.Drawing.Color]::White,6),-122,-33,244,66)
 $g.ResetTransform()
 $g.FillPolygon([System.Drawing.SolidBrush]::new($gold),[System.Drawing.Point[]]@(
  [System.Drawing.Point]::new(178,23),[System.Drawing.Point]::new(186,47),[System.Drawing.Point]::new(210,55),[System.Drawing.Point]::new(186,63),
  [System.Drawing.Point]::new(178,87),[System.Drawing.Point]::new(170,63),[System.Drawing.Point]::new(146,55),[System.Drawing.Point]::new(170,47)))
 $icon=[System.Drawing.Icon]::FromHandle($bitmap.GetHicon())
 $stream=[IO.File]::Create("$root/work\planetarium.ico")
 $icon.Save($stream);$stream.Dispose();$g.Dispose();$bitmap.Dispose()
 $refs=@()
 foreach($name in 'Core','WinForms'){
  $file="$sdk/lib/net462/Microsoft.Web.WebView2.$name.dll"
  Copy-Item -LiteralPath $file -Destination $out -Force
  $refs+="/reference:$($file.Replace('/','\'))"
 }
 Copy-Item -LiteralPath "$sdk/build/native/x64/WebView2Loader.dll" -Destination $out -Force
 Copy-Item -LiteralPath "$sdk/LICENSE.txt" -Destination "$out/WebView2-LICENSE.txt" -Force
 Copy-Item -LiteralPath "$sdk/NOTICE.txt" -Destination "$out/WebView2-NOTICE.txt" -Force
 Copy-Item -LiteralPath 'web/dist/vendor/LICENSE' -Destination "$out/Three-LICENSE.txt" -Force
 Copy-Item -LiteralPath 'desktop/Sky-sources.txt' -Destination $out -Force
 $assets=@('building.glb','index.html','style.css','main.js','seat-lod.js','sky.js','vendor/stars.js','vendor/astronomy.js','vendor/build/three.core.min.js','vendor/build/three.module.min.js','vendor/examples/jsm/loaders/GLTFLoader.js','vendor/examples/jsm/utils/BufferGeometryUtils.js')
 foreach($name in $assets){
  $file="web/dist/$name"
  if($QA -and $name -eq 'main.js'){
   $file='work/desktop-test.js'
   $test=Get-Content -LiteralPath 'desktop/verify.js' -Raw -Encoding utf8
   $test=$test.Replace('__QA_WEBM__',[Convert]::ToBase64String([IO.File]::ReadAllBytes("$root/work/check.webm")))
   @((Get-Content 'web/dist/main.js' -Raw -Encoding utf8),$test) | Set-Content -LiteralPath $file -Encoding utf8
   $refs+='/define:QA'
  }
  $refs+="/resource:$($file.Replace('/','\')),site/$name"
 }
 $exe="$out/BangkokPlanetarium.exe"
 & "$env:SystemRoot\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /optimize+ /target:winexe /platform:x64 /win32manifest:desktop\app.manifest /win32icon:work\planetarium.ico "/out:$($exe.Replace('/','\'))" @refs desktop\Planetarium.cs
 if($LASTEXITCODE){throw 'Desktop compilation failed'}
 if(!$QA){
  Copy-Item -LiteralPath 'desktop/อ่านก่อนใช้.txt' -Destination $out -Force
  New-Item -ItemType Directory -Path 'output/publish' -Force | Out-Null
  Compress-Archive -LiteralPath $out -DestinationPath 'output/publish/BangkokPlanetarium-Windows-x64.zip' -Force
 }
 Get-Item -LiteralPath $exe | Select-Object FullName,Length
}finally{Pop-Location}

