import {existsSync,readFileSync,readdirSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

const REQUIRED=[
  'package.json','README_TR.md','SECURITY.md','wrangler.example.jsonc',
  'worker/index.mjs','worker/access-auth.mjs','worker/backend.mjs',
  'web/index.html','web/_headers','web/tus-core.js',
  'scripts/build-device.mjs','scripts/device-ai-worker-entry.mjs',
  'scripts/test-suite.mjs','scripts/release-preflight.mjs',
  'tests/tus-core.test.mjs','tests/device-ai-study.test.mjs',
  '.github/workflows/qa.yml','docs/RELEASE_STATUS.md','docs/LOCAL_QA.txt',
  'docs/AI_STUDY_GENERATION.md'
];

export function inspectRelease(root=process.cwd()){
  root=resolve(root);
  const checks=[],warnings=[];
  const check=(name,ok,detail)=>checks.push({name,ok:Boolean(ok),detail});
  const read=path=>existsSync(join(root,path))?readFileSync(join(root,path),'utf8'):'';

  for(const file of REQUIRED){
    const present=existsSync(join(root,file));
    check('required:'+file,present,present?'present':'missing');
  }

  let pkg={};
  try{pkg=JSON.parse(read('package.json'))}catch{}
  check('package:node-engine',Boolean(pkg.engines?.node&&pkg.engines.node.includes('22')),pkg.engines?.node||'missing Node engine');
  check('package:test-script',typeof pkg.scripts?.test==='string',pkg.scripts?.test||'missing');
  check('package:device-build',typeof pkg.scripts?.['build-device']==='string',pkg.scripts?.['build-device']||'missing');
  check('package:preflight-script',typeof pkg.scripts?.preflight==='string',pkg.scripts?.preflight||'missing');

  const html=read('web/index.html');
  const refs=[...html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi)]
    .map(m=>m[1]).filter(x=>x.startsWith('/')&&!x.startsWith('//'));
  const missingAssets=refs.filter(src=>!existsSync(join(root,'web',src.replace(/^\//,''))));
  check('assets:script-references',refs.length>0&&missingAssets.length===0,
    missingAssets.length?'missing: '+missingAssets.join(', '):refs.length+' local script references resolved');
  check('mobile:responsive-layout',/name=["']viewport["']/i.test(html)&&/@media\s*\(max-width:/i.test(html),
    'viewport metadata and mobile breakpoints are present');

  const migrationDir=join(root,'migrations');
  const migrations=existsSync(migrationDir)?readdirSync(migrationDir).filter(x=>/^\d{4}_.+\.sql$/.test(x)).sort():[];
  const nums=migrations.map(x=>Number(x.slice(0,4)));
  const contiguous=nums.every((n,i)=>n===i);
  check('database:migration-sequence',migrations.length>0&&contiguous,
    migrations.length?migrations.join(', '):'no migrations found');

  const calendarMigration=migrations.some(file=>/CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?study_calendars\b/i.test(read('migrations/'+file)));
  check('database:study-calendar-migration',calendarMigration,
    calendarMigration?'calendar table migration present':'calendar table missing from numbered migrations');
  let lock={};
  try{lock=JSON.parse(read('package-lock.json'))}catch{}
  check('package:lock-version',Boolean(pkg.version&&pkg.version===lock.version&&pkg.version===lock.packages?.['']?.version),'package and lockfile root versions must match');

  const auth=read('worker/access-auth.mjs');
  for(const [name,pattern] of [
    ['signature verification',/crypto\.subtle\.verify/],
    ['audience validation',/claims\.aud/],
    ['issuer validation',/claims\.iss/],
    ['expiry validation',/claims\.exp/],
    ['multi-user allowlist',/allowedEmails\.has\(claims\.email\.toLowerCase\(\)\)/]
  ])check('security:'+name,pattern.test(auth),pattern.test(auth)?'source guard present':'guard missing');

  const headers=read('web/_headers');
  check('headers:nosniff',/X-Content-Type-Options:\s*nosniff/i.test(headers),'static asset response hardening');
  check('headers:noindex',/X-Robots-Tag:\s*noindex/i.test(headers),'private application indexing disabled');
  const ignore=read('.gitignore');
  check('secrets:wrangler-config-ignored',/^wrangler\.jsonc$/m.test(ignore),'account-specific config ignored');
  check('secrets:env-files-ignored',/^\.dev\.vars$/m.test(ignore)&&/^\.env$/m.test(ignore),'local environment files ignored');

  const workflow=read('.github/workflows/qa.yml');
  check('ci:unit-tests',/npm test/.test(workflow),'unit/backend suite is in CI');
  check('ci:integration-tests',/npm run test:integration/.test(workflow),'synthetic DOM suite is in CI');
  check('ci:release-preflight',/npm run preflight/.test(workflow),'release preflight is in CI');

  const tus=read('web/tus-core.js'),tusTest=read('tests/tus-core.test.mjs');
  check('tus:core-api',/BILVIONTUS=Object\.freeze/.test(tus)&&/function sanitize\(/.test(tus)&&/function buildPlan\(/.test(tus),
    'curriculum, validation and study-plan API are present');
  check('tus:core-tests',/T\.sanitize/.test(tusTest)&&/T\.buildPlan/.test(tusTest)&&/T\.net/.test(tusTest),
    'TUS data validation, planner and practice-net behavior are covered');

  const studyTest=read('tests/device-ai-study.test.mjs'),studyDoc=read('docs/AI_STUDY_GENERATION.md');
  check('ai-study:source-validation',/studyValidate/.test(studyTest)&&/Unknown IDs|Unknown source IDs/.test(studyDoc),
    'source mapping and rejection behavior are tested and documented');
  check('ai-study:page-citations',/studyBuildPages/.test(read('web/device-ai-core.js'))&&/page-aware/.test(studyDoc.toLowerCase())&&/pageResult/.test(studyTest),
    'PDF page references survive source validation');
  check('ai-study:pdf-ui-integration',/extractStudyPages26/.test(read('web/v26.js'))&&/studyBuildPages/.test(read('web/v26.js'))&&/PDF s\./.test(read('web/v26.js')),
    'library PDF and Atlas page flow preserve page labels in local AI workshop');

  const status=read('docs/RELEASE_STATUS.md');
  for(const phrase of ['Actual Cloudflare account deployment','Windows RTX 4060','Physical iOS','Native mobile signed builds'])
    if(status.includes(phrase))warnings.push({gate:phrase,status:'external verification still required'});

  const failed=checks.filter(x=>!x.ok);
  return {ok:failed.length===0,checks,warnings,summary:{
    passed:checks.length-failed.length,failed:failed.length,warnings:warnings.length,
    scriptReferences:refs.length,migrations:migrations.length
  }};
}

if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
  const result=inspectRelease(process.cwd());
  if(process.argv.includes('--json'))console.log(JSON.stringify(result,null,2));
  else{
    console.log('BILVION Focus — Release preflight');
    for(const c of result.checks)console.log((c.ok?'PASS ':'FAIL ')+c.name+' — '+c.detail);
    for(const w of result.warnings)console.log('PENDING '+w.gate+' — '+w.status);
    console.log('\n'+result.summary.passed+'/'+result.checks.length+' source checks passed; '+result.warnings.length+' external gate(s) pending.');
  }
  if(!result.ok)process.exitCode=1;
}
