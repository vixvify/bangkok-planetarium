# Generates release artifacts locally. No network publishing.
$ErrorActionPreference='Stop'
$root=Split-Path -Parent $PSScriptRoot
Push-Location $root
try {
 $env:DOTNET_CLI_HOME="$root/work/dotnet-home"
 $env:NUGET_PACKAGES="$root/work/nuget"
 $env:DOTNET_NOLOGO='1'
 $env:DOTNET_CLI_TELEMETRY_OPTOUT='1'
 $env:DOTNET_ROLL_FORWARD='Major'
 if(!(Test-Path -LiteralPath 'work/tools/wix.exe')){
  dotnet tool install wix --version 4.0.6 --tool-path "$root/work/tools" --add-source https://api.nuget.org/v3/index.json --ignore-failed-sources
  if($LASTEXITCODE){throw 'WiX install failed'}
 }
 & "$PSScriptRoot/build.ps1"
 $dir='output/Windows-x64/BangkokPlanetarium'
 $dist='output/publish'
 $msi="$dist/BangkokPlanetarium-Setup-x64.msi"
 $zip="$dist/BangkokPlanetarium-Windows-x64.zip"
 & ./work/tools/wix.exe build -arch x64 -bindpath $dir -pdbtype none -o $msi desktop/Setup.wxs
 if($LASTEXITCODE){throw 'MSI build failed'}
 & "$PSScriptRoot/verify-release.ps1"
 $hashes=foreach($item in $msi,$zip){
  $hash=(Get-FileHash -LiteralPath $item -Algorithm SHA256).Hash.ToLowerInvariant()
  "$hash  $(Split-Path -Leaf $item)"
 }
 $hashes | Set-Content -LiteralPath "$dist/SHA256SUMS.txt" -Encoding ascii
 Get-ChildItem $dist | Select-Object Name,Length
}finally{Pop-Location}
