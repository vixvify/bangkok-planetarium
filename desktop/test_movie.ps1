param([Parameter(Mandatory)][string]$FFmpeg)
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
$movie=Join-Path $PSScriptRoot '..\work\check.webm'
$bitmap=[Drawing.Bitmap]::new(512,384)
$g=[Drawing.Graphics]::FromImage($bitmap)
$g.SmoothingMode='AntiAlias'
$info=[Diagnostics.ProcessStartInfo]::new($FFmpeg,('-loglevel error -f image2pipe -framerate 24 -vcodec mjpeg -i pipe:0 -pix_fmt yuv420p -c:v libvpx-vp9 -y "'+$movie+'"'))
$info.UseShellExecute=$false
$info.CreateNoWindow=$true
$info.RedirectStandardInput=$true
$encoder=[Diagnostics.Process]::Start($info)
$colors=@('143360','345884','188895','2279a5','21506c','e8783d','ffb661','994151','722048','522a71','22375c','233765')
for($i=0;$i -lt 36;$i++){
 $g.Clear([Drawing.Color]::Black)
 for($k=0;$k -lt 12;$k++){
  $brush=[Drawing.SolidBrush]::new([Drawing.ColorTranslator]::FromHtml('#'+$colors[$k]))
  $g.FillPie($brush,64,0,384,384,($k*30+$i*10),30)
  $brush.Dispose()
 }
 foreach($r in 50,100,150){$g.DrawEllipse([Drawing.Pens]::White,(256-$r),(192-$r),(2*$r),(2*$r))}
 $bytes=[IO.MemoryStream]::new()
 $bitmap.Save($bytes,[Drawing.Imaging.ImageFormat]::Jpeg)
 $bytes.WriteTo($encoder.StandardInput.BaseStream)
 $bytes.Dispose()
}
$g.Dispose();$bitmap.Dispose()
$encoder.StandardInput.Close()
$encoder.WaitForExit()
if($encoder.ExitCode){throw 'Failed to generate sample'}
Get-Item -LiteralPath $movie | Select-Object Name,Length
