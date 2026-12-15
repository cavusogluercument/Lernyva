import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {inspectRelease} from '../scripts/release-preflight.mjs';

const root=mkdtempSync(join(tmpdir(),'bilvion-preflight-'));
try{
  const put=(p,s='ok')=>{
    const f=join(root,p);
    mkdirSync(join(f,'..'),{recursive:true});
    writeFileSync(f,s);
  };
  for(const p of [
    'package.json','README_TR.md','SECURITY.md','wrangler.example.jsonc',
    'worker/index.mjs','worker/access-auth.mjs','worker/backend.mjs',
    'web/index.html','web/_headers','web/tus-core.js',
    'scripts/build-device.mjs','scripts/device-ai-worker-entry.mjs',
    'scripts/test-suite.mjs','scripts/release-preflight.mjs',
    'tests/tus-core.test.mjs','tests/device-ai-study.test.mjs',
    '.github/workflows/qa.yml','docs/RELEASE_STATUS.md','docs/LOCAL_QA.txt',
    'docs/AI_STUDY_GENERATION.md','.gitignore'
  ])put(p);
  put('package.json',JSON.stringify({
    engines:{node:'>=22.13.0'},
    scripts:{test:'node test','build-device':'node build',preflight:'node scripts/release-preflight.mjs'}
  }));
  put('web/index.html','<meta name="viewport" content="width=device-width, initial-scale=1"><style>@media (max-width: 600px){body{padding:1rem}}</style><script src="/app.js"></script>');
  put('web/app.js');
  put('migrations/0000_base.sql');
  put('migrations/0001_next.sql');
  put('worker/access-auth.mjs','crypto.subtle.verify claims.aud claims.iss claims.exp allowedEmails.has(claims.email.toLowerCase())');
  put('web/_headers','X-Content-Type-Options: nosniff\nX-Robots-Tag: noindex');
  put('.gitignore','wrangler.jsonc\n.dev.vars\n.env');
  put('.github/workflows/qa.yml','npm test\nnpm run test:integration\nnpm run preflight');
  put('docs/RELEASE_STATUS.md','Actual Cloudflare account deployment\nWindows RTX 4060\nPhysical iOS\nNative mobile signed builds');
  put('web/tus-core.js','function sanitize(){} function buildPlan(){} root.BILVIONTUS=Object.freeze({sanitize,buildPlan});');
  put('tests/tus-core.test.mjs','T.sanitize T.buildPlan T.net');
  put('web/device-ai-core.js','function studyBuildPages(){}');
  put('web/v26.js',"function extractStudyPages26(){ studyBuildPages(); } const label='PDF s.';");
  put('docs/AI_STUDY_GENERATION.md','Unknown source IDs; page-aware');
  put('tests/device-ai-study.test.mjs','studyValidate pageResult');

  const ok=inspectRelease(root);
  assert.equal(ok.ok,true);
  assert.equal(ok.summary.failed,0);
  assert.equal(ok.warnings.length,4);
  assert.ok(ok.checks.some(x=>x.name==='tus:core-api'&&x.ok));

  rmSync(join(root,'web/app.js'));
  const broken=inspectRelease(root);
  assert.equal(broken.ok,false);
  assert.ok(broken.checks.some(x=>x.name==='assets:script-references'&&!x.ok));

  put('web/app.js');
  put('web/index.html','<meta name="viewport" content="width=device-width, initial-scale=1"><style>@media (max-width: 600px){body{padding:1rem}}</style><script src="/app.js"></script><script src="/missing.js"></script>');
  const missing=inspectRelease(root);
  assert.ok(missing.checks.some(x=>x.name==='assets:script-references'&&!x.ok));

  console.log('PASS release preflight: required files, script assets, migrations, auth, headers, secret ignores, CI, TUS and source-grounded AI checks');
}finally{
  rmSync(root,{recursive:true,force:true});
}
