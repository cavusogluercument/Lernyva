# BILVION Focus local Android debug build
param([string]$LlamaDir)
$ErrorActionPreference = 'Stop'
function Invoke-Checked {
    param([string]$Command, [string[]]$Arguments)
    & $Command @Arguments
    if ($LASTEXITCODE -ne 0) { throw "$Command failed (exit $LASTEXITCODE)" }
}
$gradleArgs = @('testDebugUnitTest','assembleDebug','--no-daemon')
if ($LlamaDir) {
    $LlamaDir = (Resolve-Path -LiteralPath $LlamaDir).Path
    $gradleArgs += "-PbilvionLlamaDir=$LlamaDir"
}
Push-Location $PSScriptRoot
try {
    $sdk = $env:ANDROID_HOME
    if (-not $sdk) { $sdk = $env:ANDROID_SDK_ROOT }
    if (-not $sdk) { $sdk = Join-Path $env:LOCALAPPDATA 'Android\Sdk' }
    if (-not (Test-Path (Join-Path $sdk 'platforms\android-36\android.jar'))) {
        throw 'Install Android SDK Platform 36 in Android Studio SDK Manager.'
    }
    if ($LlamaDir) {
        if (-not (Test-Path (Join-Path $sdk 'ndk\28.2.13676358\source.properties'))) {
            throw 'Install Android NDK (Side by side) 28.2.13676358 in SDK Manager.'
        }
        if (-not (Test-Path (Join-Path $sdk 'cmake\3.22.1\bin\cmake.exe'))) {
            throw 'Install CMake 3.22.1 in SDK Manager.'
        }
    }
    $env:ANDROID_HOME = $sdk
    if (-not $env:JAVA_HOME) {
        $jbr = Join-Path $env:ProgramFiles 'Android\Android Studio\jbr'
        if (Test-Path (Join-Path $jbr 'bin\java.exe')) { $env:JAVA_HOME = $jbr }
    }
    if (-not $env:JAVA_HOME -or -not (Test-Path (Join-Path $env:JAVA_HOME 'bin\java.exe'))) {
        throw 'Set JAVA_HOME to Android Studio JDK 21.'
    }
    Invoke-Checked 'node.exe' @('--version')
    Invoke-Checked 'npm.cmd' @('ci')
    Invoke-Checked 'npm.cmd' @('test')
    Invoke-Checked 'npm.cmd' @('run','android:sync')
    Push-Location android
    try {
        Invoke-Checked '.\gradlew.bat' $gradleArgs
        $apk = Get-Item 'app\build\outputs\apk\debug\app-debug.apk'
        $tools = Get-ChildItem (Join-Path $sdk 'build-tools') -Directory | Where-Object { (Test-Path (Join-Path $_.FullName 'zipalign.exe')) -and (Test-Path (Join-Path $_.FullName 'apksigner.bat')) -and (Test-Path (Join-Path $_.FullName 'aapt.exe')) } | Sort-Object Name -Descending
        $bt = $tools | Select-Object -First 1
        if (-not $bt) { throw 'Install Android SDK Build Tools.' }
        Invoke-Checked (Join-Path $bt.FullName 'apksigner.bat') @('verify','--verbose',$apk.FullName)
        Invoke-Checked (Join-Path $bt.FullName 'zipalign.exe') @('-c','-P','16','-v','4',$apk.FullName)
        $permissions = & (Join-Path $bt.FullName 'aapt.exe') dump permissions $apk.FullName
        if ($LASTEXITCODE -ne 0) { throw 'APK permission inspection failed' }
        if (($permissions -join "`n") -match 'android\.permission\.INTERNET') { throw 'Offline APK unexpectedly requests INTERNET' }
        Get-FileHash $apk.FullName -Algorithm SHA256
        Write-Host "Debug APK: $($apk.FullName)"
    } finally { Pop-Location }
} finally { Pop-Location }
