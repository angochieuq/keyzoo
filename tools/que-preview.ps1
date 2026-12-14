# Build a portable KeyZoo trial, with its own settings and game save.
param([switch]$Staged, [switch]$TestProfile)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$config = $env:TAURI_CONFIG
$preview = $env:KEYZOO_PREVIEW
Push-Location $root
try {
    $env:TAURI_CONFIG = '{"identifier":"vn.congiap.desktoppet.zoo3d","productName":"KeyZoo 3D"}'
    if ($TestProfile) { $env:TAURI_CONFIG = $env:TAURI_CONFIG.Replace('zoo3d','zoo3dqa') }
    $env:KEYZOO_PREVIEW = '1'
    cargo build --manifest-path app/src-tauri/Cargo.toml --release --features tauri/custom-protocol --locked
    if ($LASTEXITCODE -ne 0) { throw 'KeyZoo build failed' }
    New-Item -ItemType Directory -Force -Path dist | Out-Null
    $out = if ($TestProfile -and $Staged) { 'dist/KeyZoo-3D-qa-next.exe' } elseif ($TestProfile) { 'dist/KeyZoo-3D-qa.exe' } elseif ($Staged) { 'dist/KeyZoo-3D-next.exe' } else { 'dist/KeyZoo-3D.exe' }
    Copy-Item -LiteralPath app/src-tauri/target/release/keyzoo.exe -Destination $out
} finally {
    Pop-Location
    $env:TAURI_CONFIG = $config
    $env:KEYZOO_PREVIEW = $preview
}
