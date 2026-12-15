import {spawnSync} from 'node:child_process';
import {readdirSync} from 'node:fs';
const excluded=new Set(['fixture-worker.mjs','startup-dom.mjs']);
const files=readdirSync('tests').filter(x=>x.endsWith('.mjs')&&!excluded.has(x)).sort();
if(!files.length)throw Error('No test files discovered');
let pass=0,skip=0;const failures=[];
for(const f of files){
 console.log('\n== '+f+' ==');
 const r=spawnSync(process.execPath,['tests/'+f],{encoding:'utf8',timeout:120000,maxBuffer:2*1024*1024});
 process.stdout.write(r.stdout||'');process.stderr.write(r.stderr||'');
 if(r.status!==0||r.error){failures.push(f+(r.error?' ('+r.error.message+')':''));continue;}
 if(/(^|\n)SKIP\b/.test(r.stdout))skip++;else pass++;
}
console.log('\nUnit/backend suite: '+pass+' passed, '+skip+' optional skip(s). Real hardware tests not implied.');

if(process.env.BILVION_STRICT_TESTS==='1'&&skip){console.error('Strict release mode: skipped tests are not permitted.');process.exitCode=1;}
if(failures.length){console.error('Failed test files: '+failures.join(', '));process.exitCode=1;}
