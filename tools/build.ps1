# Builds the loadable extension folder (output/) and a Web Store zip (dist/) from src/.
#   Chrome: chrome://extensions -> Developer mode -> Load unpacked -> select the `output` folder
$root = Split-Path $PSScriptRoot -Parent
$out  = Join-Path $root "output"
if (Test-Path $out) { Remove-Item $out -Recurse -Force }
Copy-Item (Join-Path $root "src") $out -Recurse
$ver = (Get-Content "$out\manifest.json" -Raw | ConvertFrom-Json).version
New-Item -ItemType Directory -Force "$root\dist" | Out-Null
$zip = "$root\dist\two-strangers-themes-$ver.zip"
if (Test-Path $zip) { Remove-Item $zip }
Compress-Archive -Path "$out\*" -DestinationPath $zip
Write-Host "Load unpacked from: $out"
Write-Host "Web Store zip:      $zip"
