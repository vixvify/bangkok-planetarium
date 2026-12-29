$ErrorActionPreference='Stop'
$dir=Resolve-Path 'output/Windows-x64/BangkokPlanetarium'
$asm=[Reflection.Assembly]::LoadFile((Join-Path $dir 'BangkokPlanetarium.exe'))
$files=$asm.GetManifestResourceNames()
if($files.Count -ne 12){throw "Unexpected resource count $($files.Count)"}
foreach($file in $files) {
 $stream=$asm.GetManifestResourceStream($file)
 $source=Get-FileHash -LiteralPath (Join-Path 'web/dist' $file.Substring(5))
 if($source.Hash -ne (Get-FileHash -InputStream $stream).Hash){throw "Mismatch $file"}
 $stream.Dispose()
}
$zip=[IO.Compression.ZipFile]::OpenRead((Resolve-Path 'output/publish/BangkokPlanetarium-Windows-x64.zip'))
try{
 $entries=$zip.Entries
 if($entries.Count -ne 9){throw "Unexpected file count $($entries.Count)"}
 foreach($entry in $entries){
  $stream=$entry.Open()
  if((Get-FileHash -InputStream $stream).Hash -ne (Get-FileHash -LiteralPath (Join-Path $dir $entry.Name)).Hash){throw "Mismatch $($entry.Name)"}
  $stream.Dispose()
 }
 "Verified $($files.Count) embedded resources and $($entries.Count) zipped files"
}finally{$zip.Dispose()}
