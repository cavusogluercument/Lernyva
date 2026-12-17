# Optional PC-based download and transfer to exactly one running emulator.
param([string]$EmulatorSerial="")
$ErrorActionPreference="Stop"
try {
  $sdk=@($env:ANDROID_HOME,$env:ANDROID_SDK_ROOT,"$env:LOCALAPPDATA\Android\Sdk") |
    Where-Object {$_ -and (Test-Path (Join-Path $_ "platform-tools\adb.exe"))} | Select-Object -First 1
  if(-not $sdk){throw "Android SDK not found."}
  $adb=Join-Path $sdk "platform-tools\adb.exe"
  $rows=@(& $adb devices | ForEach-Object {if($_ -match '^(emulator-\d+)\s+device\s*$'){$Matches[1]}})
  if(-not $EmulatorSerial -and $rows.Count -eq 1){$EmulatorSerial=$rows[0]}
  if($EmulatorSerial -notmatch '^emulator-\d+$' -or $rows -notcontains $EmulatorSerial){throw "Select one running emulator. Physical devices are not selected."}
  $name="qwen2.5-0.5b-instruct-q4_0.gguf"
  $file=Join-Path "$HOME\Downloads" $name
  $sha="7671c0c304e6ce5a7fc577bcb12aba01e2c155cc2efd29b2213c95b18edaf6ed"
  function Confirm-Model([string]$p){
    return ((Test-Path -LiteralPath $p -PathType Leaf) -and (Get-Item -LiteralPath $p).Length -eq 428730208 -and (Get-FileHash -LiteralPath $p -Algorithm SHA256).Hash -eq $sha)
  }
  if(-not (Confirm-Model $file)){
    Write-Host "Downloading official Qwen CPU model: 409 MiB..." -ForegroundColor Cyan
    [Net.ServicePointManager]::SecurityProtocol=[Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
    $url="https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF/resolve/9217f5db79a29953eb74d5343926648285ec7e67/$name"
    $tmp=$file+".partial"
    $ProgressPreference="SilentlyContinue"
    Invoke-WebRequest -Uri $url -OutFile $tmp -UseBasicParsing -TimeoutSec 1800
    if(-not (Confirm-Model $tmp)){throw "Model length or SHA-256 mismatch. No file transferred."}
    Move-Item -LiteralPath $tmp -Destination $file -Force
  }
  Write-Host "Verified model. Transferring to emulator..." -ForegroundColor Green
  & $adb -s $EmulatorSerial shell mkdir -p /sdcard/Download
  if($LASTEXITCODE -ne 0){throw "Download directory inaccessible."}
  & $adb -s $EmulatorSerial push $file "/sdcard/Download/$name"
  if($LASTEXITCODE -ne 0){throw "Model transfer failed."}
  & $adb -s $EmulatorSerial shell am start -n "com.bilvion.focus.preview/com.bilvion.focus.MainActivity"
  Write-Host "Ready: AI > AI ile sohbet > Modeli hazirla > GGUF dosyasi sec > Downloads > $name" -ForegroundColor Cyan
  Write-Host "Select the file, approve and install. No GPU test needed."
} catch { Write-Host ("ERROR: "+$_.Exception.Message) -ForegroundColor Red; exit 1 }
