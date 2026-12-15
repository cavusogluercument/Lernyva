# BILVION Focus local Android debug build
$ErrorActionPreference = 'Stop'
function Invoke-Checked {
    param([string]$Command, [string[]]$Arguments)
    & $Command @Arguments
    if ($LASTEXITCODE -ne 0) { throw "$Command failed (exit $LASTEXITCODE)" }
}
Push-Location $PSScriptRoot
try {
    $sdk = $env:ANDROID_HOME
    if (-not $sdk) { $sdk = $env:ANDROID_SDK_ROOT }
    if (-not $sdk) { $sdk = Join-Path $env:LOCALAPPDATA 'Android\Sdk' }
    if (-not (Test-Path (Join-Path $sdk 'platforms\android-36\android.jar'))) {
        throw 'Install Android SDK Platform 36 in Android Studio SDK Manager.'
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
        Invoke-Checked '.\gradlew.bat' @('assembleDebug','--no-daemon')
        $apk = Get-Item 'app\build\outputs\apk\debug\app-debug.apk'
        Get-FileHash $apk.FullName -Algorithm SHA256
        Write-Host "Debug APK: $($apk.FullName)"
    } finally { Pop-Location }
} finally { Pop-Location }
