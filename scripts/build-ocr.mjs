import {build} from 'esbuild';
import {mkdir,copyFile,readdir,readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const out='web/ocr-assets';
await mkdir(out,{recursive:true});
await build({stdin:{contents:"export {createWorker} from 'tesseract.js';",resolveDir:process.cwd(),sourcefile:'ocr-entry.js'},outfile:out+'/engine.mjs',bundle:true,minify:true,format:'esm',platform:'browser',target:'es2022',legalComments:'inline'});
await copyFile('node_modules/tesseract.js/dist/worker.min.js',out+'/worker.min.js');
const files=(await readdir('node_modules/tesseract.js-core')).filter(n=>/^tesseract-core.*\.(?:wasm|js)$/.test(n));
if(!files.some(n=>n.endsWith('.wasm')))throw Error('OCR WASM assets missing');
for(const file of files)await copyFile('node_modules/tesseract.js-core/'+file,out+'/'+file);
console.log('OCR engine and '+files.length+' core assets prepared');

if(process.argv.includes('--require-models')){
 const manifest=JSON.parse(await readFile(out+'/lang/sha256.json','utf8'));
 for(const lang of ['tur','eng']){
  const name=lang+'.traineddata.gz',expected=manifest[name];
  if(typeof expected!=='string'||!/^[a-f0-9]{64}$/.test(expected))throw Error('Missing trusted SHA-256: '+name);
  const bytes=await readFile(out+'/lang/'+name);
  if(bytes.length<2||bytes[0]!==31||bytes[1]!==139)throw Error('Invalid gzip: '+name);
  if(createHash('sha256').update(bytes).digest('hex')!==expected)throw Error('OCR model hash mismatch: '+name);
 }
 console.log('Required OCR language assets match manifest');
}
