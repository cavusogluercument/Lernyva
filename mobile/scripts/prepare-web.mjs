import { cp, mkdir, mkdtemp, readFile, readdir, rename, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const mobile = path.dirname(here);
const source = path.join(mobile, '..', 'web');
const target = path.join(mobile, 'dist');
const CSP = "default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self' blob: data:; worker-src 'self' blob:; media-src 'self' blob: data:; object-src 'none'; frame-src 'none'; base-uri 'none'; form-action 'self'";
const banner = '<div role="status" style="background:#101D35;color:#fff;padding:8px 16px;font:600 13px/1.5 system-ui;text-align:center">Android önizleme · Cihazda çalışma · Bulut ve model indirmeleri kapalı</div>';
const swRegistration = "if('serviceWorker'in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});";
const aiCapability = "function deviceSupported26(){return !!(navigator.gpu?.requestAdapter&&typeof Worker==='function')}";

function replaceOnce(text, needle, replacement, label) {
  if (text.split(needle).length !== 2) throw Error('Android staging expected exactly one ' + label + '; review upstream changes.');
  return text.replace(needle, replacement);
}

// Check every root-relative HTML script, stylesheet and image reference before publishing.
export function localAssetPaths(html) {
  return [...new Set([...html.matchAll(/<(?:script|link|img)\b[^>]*?\b(?:src|href)=["'](\/[^"'?#\s]+)["']/gi)]
    .map(match => match[1].slice(1)).filter(name => !name.startsWith('/')))];
}
async function requireAssets(root, html) {
  for (const name of localAssetPaths(html)) {
    const resolved = path.resolve(root, name);
    if (!resolved.startsWith(root + path.sep) || !(await stat(resolved).catch(() => null))?.isFile()) {
      throw Error('Missing packaged asset: ' + name);
    }
  }
}

export async function prepareWeb({ webRoot = source, outDir = target,
  runtimePath = path.join(here, 'offline-runtime.js') } = {}) {
  webRoot = path.resolve(webRoot);
  outDir = path.resolve(outDir);
  if (webRoot === outDir || outDir.startsWith(webRoot + path.sep) || webRoot.startsWith(outDir + path.sep)) {
    throw Error('Source and staged output must be separate directories');
  }
  const index = await readFile(path.join(webRoot, 'index.html'), 'utf8');
  await requireAssets(webRoot, index);
  const v2 = await readFile(path.join(webRoot, 'v2.js'), 'utf8');
  const v26 = await readFile(path.join(webRoot, 'v26.js'), 'utf8');
  const localIndex = replaceOnce(
    replaceOnce(index, '<head>', '<head><meta http-equiv="Content-Security-Policy" content="' + CSP + '"><script src="/android-offline-runtime.js"></script><script src="/local-study-repository.js"></script><script src="/offline-notes.js"></script><script src="/offline-exam-store.js"></script><script src="/offline-review-store.js"></script><script src="/offline-daily-review.js"></script><script src="/offline-daily-review-ui.js"></script><script src="/offline-learning-analytics.js"></script><script src="/offline-learning-analytics-ui.js"></script><script src="/offline-adaptive-learning.js"></script><script src="/offline-adaptive-learning-ui.js"></script><script src="/offline-study-calendar.js"></script><script src="/offline-study-calendar-ui.js"></script><script src="/offline-personal-tutor.js"></script><script src="/offline-personal-tutor-ui.js"></script><script src="/local-inference-engine.js"></script><script src="/local-model-manager-ui.js"></script><script src="/offline-question-bank.js"></script><script src="/offline-question-bank-ui.js"></script><script src="/offline-mock-store.js"></script><script src="/offline-mock-ui.js"></script><script src="/offline-notes-backup.js"></script><script src="/offline-notes-ui.js"></script>', 'head'),
    '<body>', '<body>' + banner, 'body'
  );
  const localV2 = replaceOnce(v2, swRegistration, "/* Android: assets are bundled, no PWA service worker. */", 'PWA registration');
  const localV26 = replaceOnce(v26, aiCapability, "function deviceSupported26(){return false /* Android preview: no model downloads */}", 'AI capability gate');
  const runtime = await readFile(runtimePath, 'utf8');
  await mkdir(path.dirname(outDir), { recursive: true });
  const stage = await mkdtemp(path.join(path.dirname(outDir), '.android-stage-'));
  try {
    // The web root is the app's public static directory, not the repository root.
    for (const entry of await readdir(webRoot, { withFileTypes: true })) {
      if (entry.name.startsWith('.') || ['_headers', '_redirects', 'sw.js'].includes(entry.name)) continue;
      if (!entry.isFile() && !entry.isDirectory()) throw Error('Unsupported asset type: ' + entry.name);
      await cp(path.join(webRoot, entry.name), path.join(stage, entry.name), { recursive: true });
    }
    await writeFile(path.join(stage, 'index.html'), localIndex);
    await writeFile(path.join(stage, 'v2.js'), localV2);
    await writeFile(path.join(stage, 'v26.js'), localV26);
    await writeFile(path.join(stage, 'android-offline-runtime.js'), runtime);
    await requireAssets(stage, localIndex);
    // Replace prior build only after staging and validation succeed.
    await rm(outDir, { recursive: true, force: true });
    await rename(stage, outDir);
    return outDir;
  } finally {
    await rm(stage, { recursive: true, force: true });
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  console.log('Android packaged web assets: ' + await prepareWeb());
}
