# Optional: capture user-selected live practice states without opening or changing an exam.
$ErrorActionPreference = 'Stop'
$sdk=@($env:ANDROID_HOME,$env:ANDROID_SDK_ROOT,"$env:LOCALAPPDATA\Android\Sdk") |
 Where-Object {$_ -and (Test-Path (Join-Path $_ "platform-tools\adb.exe"))} | Select-Object -First 1
if(-not $sdk){throw "Android SDK platform-tools not found."}
$adb=Join-Path $sdk "platform-tools\adb.exe"
$serials=@(& $adb devices | ForEach-Object {if($_ -match '^(emulator-\d+)\s+device\s*$'){$Matches[1]}})
if($serials.Count -ne 1){throw "Open exactly one ready Android Studio emulator."}
$serial=$serials[0]
$version=(& $adb -s $serial shell dumpsys package com.bilvion.focus.preview) -join "`n"
if($version -notmatch '(?m)^\s*versionName=15\.0\.1\s*$'){throw "Install BILVION Focus 15.0.1 first."}
$node=Get-Command node.exe -ErrorAction SilentlyContinue
if(-not $node){throw "Node.js not found."}
$desktop=[Environment]::GetFolderPath('Desktop')
$folder=Join-Path $desktop ("BILVION_15.0.1_Canli_Salon_"+(Get-Date -Format 'yyyyMMdd_HHmmss'))
New-Item -ItemType Directory -Path $folder -Force | Out-Null
$code=@'
const {spawnSync}=require('node:child_process'),fs=require('node:fs');
const [adb,serial,path]=process.argv.slice(1);
const r=spawnSync(adb,['-s',serial,'exec-out','screencap','-p'],{maxBuffer:32*1024*1024,windowsHide:true,timeout:30000});
if(r.status!==0||!r.stdout?.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))throw Error('Screenshot failed: '+String(r.stderr||r.error||'invalid PNG'));
fs.writeFileSync(path,r.stdout);
'@
$steps=@(
 @{name='01_kitapcik.png'; prompt='Ornek sinavi kendiniz baslatin, kitapcik gorunumunu acin. Hazir olunca Enter, atlamak icin ATLA'},
 @{name='02_optik.png'; prompt='Optik formu acin ve ornek bir cevap isaretleyin. Hazir olunca Enter, atlamak icin ATLA'},
 @{name='03_sonuc.png'; prompt='Yalniz ornek sinavi kendi isteginizle teslim edin, sonuc ekranini acin. Enter veya ATLA'}
)
foreach($s in $steps){
 $reply=Read-Host $s.prompt
 if($reply -eq 'ATLA'){continue}
 $target=Join-Path $folder $s.name
 & $node.Source -e $code $adb $serial $target
 if($LASTEXITCODE -ne 0){throw "Capture failed."}
 Write-Host "Saved: $target" -ForegroundColor Green
}
$images=@(Get-ChildItem $folder -Filter '*.png' -File)
if($images.Count){
 Compress-Archive -Path ($images.FullName) -DestinationPath "$folder.zip"
 Write-Host "ZIP: $folder.zip" -ForegroundColor Green
}
