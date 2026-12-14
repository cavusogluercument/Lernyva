import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {inspectRelease} from '../scripts/release-preflight.mjs';
const root=mkdtempSync(join(tmpdir(),'bilvion-preflight-'));
try{
 const put=(p,s='ok')=>{const f=join(root,p);mkdirSync(join(f,'..'),{recursive:true});writeFileSync(f,s)};
 for(const p of ['package.json','README_TR.md','SECURITY.md','wrangler.example.jsonc','worker/index.mjs','worker/access-auth.mjs','worker/backend.mjs','web/index.html','web/_headers','scripts/build-device.mjs','scripts/device-ai-worker-entry.mjs','.github/workflows/qa.yml','docs/RELEASE_STATUS.md','docs/LOCAL_QA.txt','docs/LEARNING_INSIGHTS.md','web/learning-insights-core.js','tests/learning-insights.test.mjs','tests/device-ai-study.test.mjs','docs/AI_STUDY_GENERATION.md','tests/booklet-outline.test.mjs','web/tus-core.js','web/tus.js','tests/tus-core.test.mjs','web/tus-question-bank.js','web/tus-question-practice.js','tests/tus-question-bank.test.mjs','.gitignore'])put(p);
 put('package.json',JSON.stringify({engines:{node:'>=22.13.0'},scripts:{test:'node test','build-device':'node build',preflight:'node scripts/release-preflight.mjs'}}));
 put('web/index.html','<script src="/app.js"></script><script src="/learning-insights-core.js"></script><div id="learningInsightsPanel33"></div> deviceStudyExam26 bookletLocalAI26 data-view="tus" id="tus" tus-core.js tus.js tusAddCalendar32 tusAttemptForm32 tus-basic tus-clinical TUS hazırlık merkezi tus-question-bank.js tus-question-practice.js tusQuestionCard33 Yanlış yaptıklarım');put('web/app.js');put('web/learning-insights-core.js','wilsonLowerBound');put('tests/learning-insights.test.mjs','wilsonLowerBound objectiveAccuracy');put('web/v27.js','function renderLearningInsights33(){ renderLearningInsights33() }');put('docs/LEARNING_INSIGHTS.md','Evidence rules\nKnown limitations');put('tests/device-ai-study.test.mjs','studyValidate pageResult studyToBookletSections');put('docs/AI_STUDY_GENERATION.md','Unknown source IDs\npage-aware');put('web/booklet-engine.mjs','buildBookletContents');put('web/pdf-export.mjs','İçindekiler');put('web/v8.js','moduleContents8');put('scripts/test-suite.mjs',"readdirSync('tests') booklet-outline.test.mjs");put('web/device-ai-core.js','studyBuildPages studyBuildExam studyValidateExam studyChunkPages studyToBookletSections');put('web/v26.js',`extractStudyPages26 studyBuildPages PDF s. generateStudyExam26 studyBuildExam(value,studyTitle26,pages) addQuestion4 generateBookletLocalAI26 studyChunkPages(pages.map`);
 put('migrations/0000_base.sql');put('migrations/0001_next.sql');
 put('worker/access-auth.mjs','crypto.subtle.verify claims.aud claims.iss claims.exp claims.email.toLowerCase()!==owner');
 put('web/_headers',['X-Content-Type-Options: nosniff','X-Robots-Tag: noindex'].join('\n'));
 put('.gitignore',['wrangler.jsonc','.dev.vars','.env'].join('\n'));
 put('.github/workflows/qa.yml',['npm test','npm run test:integration','npm run preflight'].join('\n'));
 put('docs/RELEASE_STATUS.md',['Actual Cloudflare account deployment','Windows RTX 4060','Physical iOS','Native mobile signed builds'].join('\n'));
 const ok=inspectRelease(root);assert.equal(ok.ok,true);assert.equal(ok.summary.failed,0);assert.equal(ok.warnings.length,4);assert.ok(ok.checks.some(x=>x.name==='learning-insights:panel'&&x.ok));
 rmSync(join(root,'web/app.js'));const broken=inspectRelease(root);assert.equal(broken.ok,false);assert.ok(broken.checks.some(x=>x.name==='assets:script-references'&&!x.ok));
 put('web/tus-core.js','BILVIONTUS');put('web/tus.js','syncSynapseStore27 tusOpenBasicHall32 tusOpenClinicalHall32');put('web/tus-question-bank.js','BILVIONTUSQUESTIONS');put('web/tus-question-practice.js','tusQuestionCard33');put('tests/tus-question-bank.test.mjs','TUS');put('tests/tus-core.test.mjs','TUS');put('web/app.js');put('web/index.html','<script src="/app.js"></script> deviceStudyExam26');const missingPanel=inspectRelease(root);assert.ok(missingPanel.checks.some(x=>x.name==='learning-insights:loaded'&&!x.ok));
 console.log('PASS release preflight: required files, scripts, assets, migrations, security guards, CI wiring, external-gate warnings and missing-asset failure');
}finally{rmSync(root,{recursive:true,force:true})}
