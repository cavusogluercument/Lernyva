import {existsSync,readFileSync,readdirSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const REQUIRED=['package.json','README_TR.md','SECURITY.md','wrangler.example.jsonc','worker/index.mjs','worker/access-auth.mjs','worker/backend.mjs','web/index.html','web/_headers','scripts/build-device.mjs','scripts/device-ai-worker-entry.mjs','.github/workflows/qa.yml','docs/RELEASE_STATUS.md','docs/LOCAL_QA.txt','docs/LEARNING_INSIGHTS.md','web/learning-insights-core.js','tests/learning-insights.test.mjs','tests/device-ai-study.test.mjs','docs/AI_STUDY_GENERATION.md','web/tus-core.js','web/tus.js','tests/tus-core.test.mjs','web/tus-question-bank.js','web/tus-question-practice.js','tests/tus-question-bank.test.mjs','web/tus-review-core.js','tests/tus-review-core.test.mjs','web/tus-mock-exam.js','tests/tus-mock-exam.test.mjs'];
export function inspectRelease(root=process.cwd()){
 root=resolve(root);const checks=[],warnings=[];const check=(name,ok,detail)=>checks.push({name,ok:Boolean(ok),detail});
 for(const file of REQUIRED){const present=existsSync(join(root,file));check('required:'+file,present,present?'present':'missing')}
 const read=path=>existsSync(join(root,path))?readFileSync(join(root,path),'utf8'):'';
 let pkg={};try{pkg=JSON.parse(read('package.json'))}catch{}
 check('package:node-engine',Boolean(pkg.engines?.node&&pkg.engines.node.includes('22')),pkg.engines?.node||'missing Node engine');
 check('package:test-script',typeof pkg.scripts?.test==='string',pkg.scripts?.test||'missing');
 check('package:device-build',typeof pkg.scripts?.['build-device']==='string',pkg.scripts?.['build-device']||'missing');
 check('package:preflight-script',typeof pkg.scripts?.preflight==='string',pkg.scripts?.preflight||'missing');
 const html=read('web/index.html');
 const refs=[...html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi)].map(m=>m[1]).filter(x=>x.startsWith('/')&&!x.startsWith('//'));
 const missingAssets=refs.filter(src=>!existsSync(join(root,'web',src.replace(/^\//,''))));
 check('assets:script-references',refs.length>0&&missingAssets.length===0,missingAssets.length?'missing: '+missingAssets.join(', '):refs.length+' local script references resolved');
 const migrationDir=join(root,'migrations');let migrations=[];
 if(existsSync(migrationDir))migrations=readdirSync(migrationDir).filter(x=>/^\d{4}_.+\.sql$/.test(x)).sort();
 const nums=migrations.map(x=>Number(x.slice(0,4))),contiguous=nums.every((n,i)=>n===i);
 check('database:migration-sequence',migrations.length>0&&contiguous,migrations.length?migrations.join(', '):'no migrations found');
 const auth=read('worker/access-auth.mjs');
 for(const [name,pattern] of [['signature verification',/crypto\.subtle\.verify/],['audience validation',/claims\.aud/],['issuer validation',/claims\.iss/],['expiry validation',/claims\.exp/],['owner email validation',/claims\.email\.toLowerCase\(\)!==owner/]])check('security:'+name,pattern.test(auth),pattern.test(auth)?'source guard present':'guard missing');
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
 const status=read('docs/RELEASE_STATUS.md');
 for(const phrase of ['Actual Cloudflare account deployment','Windows RTX 4060','Physical iOS','Native mobile signed builds'])if(status.includes(phrase))warnings.push({gate:phrase,status:'external verification still required'});
 const analyticsTest=read('tests/learning-insights.test.mjs'),synapse=read('web/v27.js');
 check('learning-insights:loaded',/src=["']\/learning-insights-core\.js["']/.test(html),'analytics engine is loaded by the application');
 check('learning-insights:panel',/id=["']learningInsightsPanel33["']/.test(html)&&/function renderLearningInsights33/.test(synapse)&&/renderLearningInsights33\(\)/.test(synapse),'Synapse renders the learning-insights panel');
 check('learning-insights:tested',/wilsonLowerBound/.test(analyticsTest)&&/objectiveAccuracy/.test(analyticsTest),'statistical and evidence-separation tests are present');
 check('learning-insights:documented',/Evidence rules/.test(read('docs/LEARNING_INSIGHTS.md'))&&/Known limitations/.test(read('docs/LEARNING_INSIGHTS.md')),'evidence rules and limitations documented');
 const studyTest=read('tests/device-ai-study.test.mjs'),studyDoc=read('docs/AI_STUDY_GENERATION.md');
 check('ai-study:source-validation',/studyValidate/.test(studyTest)&&/Unknown source IDs/.test(studyDoc),'source mapping and rejection behavior are tested and documented');
 check('ai-study:page-citations',/studyBuildPages/.test(read('web/device-ai-core.js'))&&/page-aware/.test(studyDoc.toLowerCase())&&/pageResult/.test(studyTest),'PDF page references survive source validation');
 check('ai-study:pdf-ui-integration',/extractStudyPages26/.test(read('web/v26.js'))&&/studyBuildPages/.test(read('web/v26.js'))&&/PDF s\\./.test(read('web/v26.js')),'library PDF and Atlas page flow preserve page labels in local AI workshop');
 check('ai-study:clinical-question',/studyBuildExam/.test(read('web/device-ai-core.js'))&&/studyValidateExam/.test(read('web/device-ai-core.js'))&&/studyBuildExam\(value,studyTitle26,pages\)/.test(read('web/v26.js'))&&/generateStudyExam26/.test(read('web/v26.js'))&&/addQuestion4/.test(read('web/v26.js'))&&/deviceStudyExam26/.test(read('web/index.html')),'source-grounded five-option clinical question flow is wired and validated');
 check('ai-study:local-booklet',/studyToBookletSections/.test(read('web/device-ai-core.js'))&&/studyChunkPages/.test(read('web/device-ai-core.js'))&&/bookletLocalAI26/.test(read('web/index.html'))&&/generateBookletLocalAI26/.test(read('web/v26.js'))&&/studyChunkPages\(pages.map/.test(read('web/v26.js'))&&/Cihaz içi AI/.test(read('web/index.html'))&&/studyToBookletSections/.test(studyTest),'on-device multi-section booklet builder preserves source evidence and page citations');
 check('booklet:academic-toc',/buildBookletContents/.test(read('web/booklet-engine.mjs'))&&/İçindekiler/.test(read('web/pdf-export.mjs'))&&/moduleContents8/.test(read('web/v8.js'))&&/booklet-outline.test.mjs/.test(read('scripts/test-suite.mjs')),'academic booklet table of contents and source chapters are included in HTML, PDF and Markdown');
 check('tus:preparation-center',/id="tus"/.test(html)&&/data-view="tus"/.test(html)&&/tus-core.js/.test(html)&&/tus.js/.test(html)&&/BILVIONTUS/.test(read('web/tus-core.js'))&&/TUS hazırlık merkezi/.test(html)&&/tusAddCalendar32/.test(html)&&/tusAttemptForm32/.test(html)&&/tus-basic/.test(html)&&/tus-clinical/.test(html)&&/tusOpenBasicHall32/.test(read('web/tus.js'))&&/tusOpenClinicalHall32/.test(read('web/tus.js'))&&/syncSynapseStore27/.test(read('web/tus.js'))&&/readdirSync\('tests'\)/.test(read('scripts/test-suite.mjs')),'TUS preparation center, curriculum, planner and progress tracker are wired');
 check('tus:question-practice',/tus-question-bank.js/.test(html)&&/tus-question-practice.js/.test(html)&&/tusQuestionCard33/.test(html)&&/BILVIONTUSQUESTIONS/.test(read('web/tus-question-bank.js'))&&/Yanlış yaptıklarım/.test(html)&&/tus-review-core.js/.test(html)&&/BILVIONTUSREVIEW/.test(read('web/tus-review-core.js'))&&/tqFilter33==='due'/.test(read('web/tus-question-practice.js'))&&/tus-q030/.test(read('web/tus-question-bank.js'))&&/questions.length,30/.test(read('tests/tus-question-bank.test.mjs'))&&/tusQuestionBackup33/.test(html)&&/bilvion-tus-study-backup.json/.test(read('web/tus-question-practice.js'))&&/tus-mock-exam.js/.test(html)&&/tusMockFinish34/.test(read('web/tus-mock-exam.js'))&&/tusMockGrid34/.test(html)&&/tusMockResult34/.test(html)&&/tus-mock-exam.test.mjs/.test(read('scripts/test-suite.mjs'))&&/readdirSync\\('tests'\\)/.test(read('scripts/test-suite.mjs')),'original TUS questions, explanations, wrong answers and spaced review are wired');
 const failed=checks.filter(x=>!x.ok);
 return {ok:failed.length===0,checks,warnings,summary:{passed:checks.length-failed.length,failed:failed.length,warnings:warnings.length,scriptReferences:refs.length,migrations:migrations.length}};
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