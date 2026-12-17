import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {brandIcon512} from '../native/android-brand.mjs';

const mobileRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export async function configureAndroid(androidRoot = resolve(mobileRoot, 'android'), logo = null) {
  const main = resolve(androidRoot, 'app', 'src', 'main');
  const res = resolve(main, 'res');
  const manifest = resolve(main, 'AndroidManifest.xml');
  let xml = await readFile(manifest, 'utf8');
  if (!/android:allowBackup="(?:true|false)"/.test(xml)) throw new Error('Review Android manifest template: allowBackup missing');
  // Study documents and notes stay local; users can make explicit exports within BILVION.
  xml = xml.replace(/android:allowBackup="(?:true|false)"/, 'android:allowBackup="false"');
  if (!xml.includes('android:usesCleartextTraffic=')) {
    xml = xml.replace('<application', '<application\n        android:usesCleartextTraffic="false"');
  }
  for (const permission of ['RECORD_AUDIO', 'MODIFY_AUDIO_SETTINGS']) {
    const entry = `<uses-permission android:name="android.permission.${permission}" />`;
    if (!xml.includes('android.permission.' + permission)) xml = xml.replace('</manifest>', `    ${entry}\n</manifest>`);
  }
  // Android package visibility for user-triggered speech and TTS services.
  if (!xml.includes('android.intent.action.TTS_SERVICE')) xml = xml.replace('</manifest>', '    <queries><intent><action android:name="android.intent.action.TTS_SERVICE"/></intent><intent><action android:name="android.speech.action.RECOGNIZE_SPEECH"/></intent></queries>\n</manifest>');
  // The receiver is private to the application/system app-widget service.
  if (!xml.includes('android:name=".FocusWidgetProvider"')) {
    const anchor = '</application>';
    if (!xml.includes(anchor)) throw new Error('Android manifest application missing');
    xml = xml.replace(anchor, `    <receiver android:name=".FocusWidgetProvider" android:exported="false"
            android:label="@string/app_name">
            <intent-filter>
                <action android:name="android.appwidget.action.APPWIDGET_UPDATE"/>
                <action android:name="android.intent.action.DATE_CHANGED"/>
                <action android:name="android.intent.action.TIME_SET"/>
                <action android:name="android.intent.action.TIMEZONE_CHANGED"/>
            </intent-filter>
            <meta-data android:name="android.appwidget.provider" android:resource="@xml/bilvion_focus_widget_info"/>
        </receiver>
    ` + anchor);
  }
  await writeFile(manifest, xml);
  // Owned native sources are regenerated alongside the Capacitor project.
  await cp(resolve(mobileRoot,'native','android'),main,{recursive:true,force:true});

  await mkdir(resolve(res, 'drawable-nodpi'), { recursive: true });
  if(logo)await cp(logo, resolve(res, 'drawable-nodpi', 'bilvion_logo.png'));
  else await writeFile(resolve(res, 'drawable-nodpi', 'bilvion_logo.png'),brandIcon512);
  const adaptive = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background"/>
    <foreground android:drawable="@drawable/bilvion_logo_foreground"/>
</adaptive-icon>
`;
  const foreground = `<?xml version="1.0" encoding="utf-8"?>
<inset xmlns:android="http://schemas.android.com/apk/res/android"
    android:drawable="@drawable/bilvion_logo" android:inset="13%"/>
`;
  await writeFile(resolve(res, 'drawable', 'bilvion_logo_foreground.xml'), foreground);
  for (const name of ['ic_launcher.xml', 'ic_launcher_round.xml']) {
    await writeFile(resolve(res, 'mipmap-anydpi-v26', name), adaptive);
  }
  await writeFile(resolve(res, 'values', 'ic_launcher_background.xml'), `<?xml version="1.0" encoding="utf-8"?>
<resources><color name="ic_launcher_background">#222946</color></resources>
`);
  const styles = resolve(res, 'values', 'styles.xml');
  let theme = await readFile(styles, 'utf8');
  const launch = '<style name="AppTheme.NoActionBarLaunch" parent="Theme.SplashScreen">';
  if (!theme.includes(launch)) throw new Error('Review Android splash theme template');
  if (!theme.includes('windowSplashScreenAnimatedIcon')) {
    theme = theme.replace(launch, launch + `
        <item name="windowSplashScreenBackground">#222946</item>
        <item name="windowSplashScreenAnimatedIcon">@drawable/bilvion_logo_foreground</item>
        <item name="postSplashScreenTheme">@style/AppTheme.NoActionBar</item>`);
    theme = theme.replace('<item name="android:background">@drawable/splash</item>', '<item name="android:windowBackground">#222946</item>');
  }
  theme=theme.replace(/#111629/g,'#222946');
  await writeFile(styles, theme);

  await writeFile(resolve(res,'drawable','ic_stat_focus.xml'), `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="24dp" android:height="24dp" android:viewportWidth="24" android:viewportHeight="24">
    <path android:fillColor="#FFFFFFFF" android:pathData="M12,2A10,10 0,1 0,12 22A10,10 0,1 0,12 2M12,4A8,8 0,1 1,12 20A8,8 0,1 1,12 4M11,6L13,6L13,11L17,14L15.8,15.6L11,12Z" android:fillType="evenOdd"/>
</vector>
`);
  const gradle = resolve(androidRoot, 'app', 'build.gradle');
  let build = await readFile(gradle, 'utf8');
  if (!/\btargetSdk(?:Version)?\s*[= ]/.test(build)) {
    const anchor = 'minSdkVersion rootProject.ext.minSdkVersion';
    if (!build.includes(anchor)) throw new Error('Review Android Gradle SDK template');
    build = build.replace(anchor, anchor + '\n        targetSdkVersion rootProject.ext.targetSdkVersion');
  }
  if (!/\bversionCode \d+/.test(build) || !/\bversionName "[^"]+"/.test(build)) throw new Error('Review Android version template');
  build = build.replace(/\bversionCode \d+/, 'versionCode 33').replace(/\bversionName "[^"]+"/, 'versionName "17.0.0-dev.5"');
  // A separate debug application ID keeps an existing signed installation safe.
  if (!build.includes('applicationIdSuffix ".preview"')) {
    const anchor = '    buildTypes {';
    if (!build.includes(anchor)) throw new Error('Review Android buildTypes template');
    build = build.replace(anchor, anchor + '\n        debug {\n            applicationIdSuffix ".preview"\n        }');
  }
  const debugValues = resolve(androidRoot,'app','src','debug','res','values');
  await mkdir(debugValues,{recursive:true});
  await writeFile(resolve(debugValues,'preview_strings.xml'), `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">BILVION Focus Preview</string>
    <string name="title_activity_main">BILVION Focus Preview</string>
    <string name="package_name">com.bilvion.focus.preview</string>
    <string name="custom_url_scheme">com.bilvion.focus.preview</string>
</resources>
`);
  for (const dependency of ['com.google.mlkit:text-recognition:16.0.1','com.google.mlkit:digital-ink-recognition:19.0.0']) {
    if (!build.includes(dependency)) {
      if (!build.includes('dependencies {')) throw new Error('Review Android dependencies template');
      build = build.replace('dependencies {', "dependencies {\n    implementation '" + dependency + "'");
    }
  }
  await writeFile(gradle, build);
  return { version: '17.0.0-dev.5', logo: true, microphone: true, widget: true, cleartext: false, automaticBackup: false };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  await configureAndroid();
  console.log('Configured BILVION launcher, splash, local-data policy and microphone permission.');
}
