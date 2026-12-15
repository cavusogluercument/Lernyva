import {build} from 'esbuild';
import {mkdir,copyFile,readdir,access} from 'node:fs/promises';
const out='web/ocr-assets';
await mkdir(out,{recursive:true});
await build({stdin:{contents:"export {createWorker} from 'tesseract.js';",resolveDir:process.cwd(),sourcefile:'ocr-entry.js'},outfile:out+'/engine.mjs',bundle:true,minify:true,format:'esm',platform:'browser',target:'es2022',legalComments:'inline'});
await copyFile('node_modules/tesseract.js/dist/worker.min.js',out+'/worker.min.js');
const files=(await readdir('node_modules/tesseract.js-core')).filter(n=>/^tesseract-core.*\.(?:wasm|js)$/.test(n));
if(!files.some(n=>n.endsWith('.wasm')))throw Error('OCR WASM assets missing');
for(const file of files)await copyFile('node_modules/tesseract.js-core/'+file,out+'/'+file);
console.log('OCR engine and '+files.length+' core assets prepared');

if(process.argv.includes('--require-models')){for(const lang of ['tur','eng'])await access(out+'/lang/'+lang+'.traineddata.gz');console.log('Required OCR language assets present');}
