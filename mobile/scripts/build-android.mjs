import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = new URL('.', import.meta.url);
const mobileRoot = fileURLToPath(new URL('..', here));
const target = process.argv[2];

if (!['apk', 'aab'].includes(target)) {
  throw new Error('Usage: npm run android:apk | npm run android:aab');
}

const run = (command, args, cwd) => {
  const result = spawnSync(command, args, {
    cwd,
    stdio: 'inherit',
    shell: process.platform === 'win32'
  });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
};

run('npm', ['run', 'android:sync'], mobileRoot);

const androidRoot = resolve(mobileRoot, 'android');
const gradle = process.platform === 'win32' ? 'gradlew.bat' : './gradlew';
const task = target === 'apk' ? 'assembleDebug' : 'bundleRelease';
run(gradle, [task], androidRoot);

console.log(target === 'apk'
  ? 'Debug APK build completed. See android/app/build/outputs/apk/debug/.'
  : 'Unsigned release AAB build completed. See android/app/build/outputs/bundle/release/.');
