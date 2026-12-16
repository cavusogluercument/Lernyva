# BILVION Focus Preview - clean Android Studio emulator screenshot inventory.
# Run from PowerShell with Node 24 and Android SDK installed.
param(
  [string]$OutputPath = (Join-Path (Get-Location) ("BILVION_Emulator_" + (Get-Date -Format "yyyyMMdd_HHmmss"))),
  [string]$EmulatorSerial = "",
  [string]$AdbPath = ""
)
$ErrorActionPreference = "Stop"
$node = Get-Command node -ErrorAction SilentlyContinue
if (-not $node) { throw "Node.js 24+ is required." }
$major = [int]((& $node.Source -p "Number(process.versions.node.split('.')[0])").Trim())
if ($major -lt 24) { throw "Node.js 24+ is required." }
if (-not $AdbPath) {
  $candidate = Join-Path $env:LOCALAPPDATA "Android\Sdk\platform-tools\adb.exe"
  if (Test-Path $candidate) { $AdbPath = $candidate }
  elseif ($env:ANDROID_HOME -and (Test-Path (Join-Path $env:ANDROID_HOME "platform-tools\adb.exe"))) {
    $AdbPath = Join-Path $env:ANDROID_HOME "platform-tools\adb.exe"
  } else {
    $adbCommand = Get-Command adb -ErrorAction SilentlyContinue
    if (-not $adbCommand) { throw "ADB not found. Install Android SDK Platform-Tools in Android Studio." }
    $AdbPath = $adbCommand.Source
  }
}
if (-not (Test-Path $AdbPath)) { throw "ADB executable not found: $AdbPath" }
if (Test-Path $OutputPath) { throw "Choose a new output directory to avoid mixing screenshots." }
$oldAdb = $env:BILVION_ADB
$oldSerial = $env:BILVION_EMULATOR
try {
  $env:BILVION_ADB = $AdbPath
  if ($EmulatorSerial) { $env:BILVION_EMULATOR = $EmulatorSerial }
  & $node.Source (Join-Path $PSScriptRoot "capture-emulator.mjs") $OutputPath
  $status = $LASTEXITCODE
  if (Test-Path (Join-Path $OutputPath "inventory.json")) {
    $zip = $OutputPath.TrimEnd('\','/') + ".zip"
    if (Test-Path $zip) { throw "Destination ZIP already exists: $zip" }
    Compress-Archive -Path (Join-Path $OutputPath "*") -DestinationPath $zip -CompressionLevel Optimal
    Write-Host "Screenshot archive: $zip"
  }
  if ($status -ne 0) { throw "Capture reported errors. Review inventory.json or console output." }
} finally {
  $env:BILVION_ADB = $oldAdb
  $env:BILVION_EMULATOR = $oldSerial
}
