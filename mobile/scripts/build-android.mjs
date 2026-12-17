import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const mobileRoot = fileURLToPath(new URL('..', import.meta.url));
const target = process.argv[2];
const tasks = {
  apk: ['assembleDebug'],
  aab: ['bundleRelease'],
  both: ['assembleDebug','bundleRelease']
};
if (!tasks[target]) throw new Error('Usage: npm run android:apk | android:aab | android:both');

const run = (command,args,cwd) => {
  const result = spawnSync(command,args,{cwd,stdio:'inherit',shell:process.platform==='win32'});
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
};
const androidRoot = resolve(mobileRoot,'android');
const gradle = process.platform === 'win32' ? 'gradlew.bat' : './gradlew';
if (!existsSync(resolve(androidRoot,gradle))) {
  run('npm',['run','android:add'],mobileRoot);
}
run('npm',['run','android:sync'],mobileRoot);
run(gradle,['--no-daemon','--stacktrace',...tasks[target]],androidRoot);
if (target !== 'aab') {
  const apk=resolve(androidRoot,'app/build/outputs/apk/debug/app-debug.apk');
  if(!existsSync(apk)) throw new Error('Expected APK was not produced: '+apk);
  console.log('Debug APK: '+apk);
}
if (target !== 'apk') {
  const aab=resolve(androidRoot,'app/build/outputs/bundle/release/app-release.aab');
  if(!existsSync(aab)) throw new Error('Expected release AAB was not produced: '+aab);
  console.log('Unsigned release AAB: '+aab);
}
