$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
Set-Location $Root

Write-Host "== Vynora 0.7.0 / Windows x64 ==" -ForegroundColor Magenta
npm install
if ($LASTEXITCODE -ne 0) { throw "npm install failed" }

npx tauri build --no-bundle
if ($LASTEXITCODE -ne 0) { throw "Tauri build failed" }

$ExeCandidates = @(
  (Join-Path $Root "src-tauri\target\release\vynora.exe"),
  (Join-Path $Root "src-tauri\target\release\Vynora.exe")
)
$Exe = $ExeCandidates | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $Exe) { throw "Vynora.exe was not produced by the Rust build" }

$Stage = Join-Path $Root "dist-win64"
$Zip = Join-Path $Root "vynora-win64.zip"
if (Test-Path $Stage) { Remove-Item $Stage -Recurse -Force }
if (Test-Path $Zip) { Remove-Item $Zip -Force }
New-Item -ItemType Directory -Path $Stage | Out-Null
Copy-Item $Exe (Join-Path $Stage "Vynora.exe")
Copy-Item (Join-Path $Root "README.md") $Stage
Copy-Item (Join-Path $Root "LICENSE") $Stage
@'
Vynora 0.7.0 - Windows x64

Run Vynora.exe. Microsoft Edge WebView2 Runtime is required by Tauri on Windows.
Discord Rich Presence is optional and disabled by default.
See README.md for privacy details and Discord setup.
'@ | Set-Content -Encoding UTF8 (Join-Path $Stage "READ-ME-FIRST.txt")
Compress-Archive -Path (Join-Path $Stage "*") -DestinationPath $Zip -CompressionLevel Optimal
Write-Host "Created $Zip" -ForegroundColor Green