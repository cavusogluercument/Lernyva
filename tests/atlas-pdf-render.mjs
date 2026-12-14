import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
// This QA-only test uses an optional Node canvas; no new browser runtime dependency.
const req=createRequire(import.meta.url);
let c;try{c=req('@napi-rs/canvas')}catch{console.log('SKIP real PDF rendering: optional Node canvas unavailable');process.exit(0)}
for(const k of ['DOMMatrix','Path2D','ImageData'])globalThis[k]??=c[k];
await import('../web/pdf-compat.js');await import('../web/apex-core.js');
const lib=await import('../web/pdf.min.mjs');
lib.GlobalWorkerOptions.workerSrc=fileURLToPath(new URL('../web/pdf-worker-compat.mjs',import.meta.url));
const stream=s=>'<< /Length '+Buffer.byteLength(s)+' >>\nstream\n'+s+'\nendstream';
const a='0.2 0.4 0.8 rg 25 25 140 40 re f\n0 0 0 rg BT /F1 18 Tf 30 170 Td (Atlas first page) Tj ET';
const b='0.1 0.6 0.4 rg 25 25 140 40 re f\n0 0 0 rg BT /F1 18 Tf 30 170 Td (Hemoglobin page two) Tj ET';
const objects=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R 5 0 R] /Count 2 >>','<< /Type /Page /Parent 2 0 R /MediaBox [0 0 240 240] /Resources << /Font << /F1 7 0 R >> >> /Contents 4 0 R >>',stream(a),'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 240 240] /Resources << /Font << /F1 7 0 R >> >> /Contents 6 0 R >>',stream(b),'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'];
let raw='%PDF-1.4\n',offsets=[0];for(let i=0;i<objects.length;i++){offsets.push(Buffer.byteLength(raw));raw+=(i+1)+' 0 obj\n'+objects[i]+'\nendobj\n'}let xref=Buffer.byteLength(raw);raw+='xref\n0 '+offsets.length+'\n0000000000 65535 f \n'+offsets.slice(1).map(p=>String(p).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n';
let fontPath;try{fontPath=path.join(path.dirname(req.resolve('pdfjs-dist/package.json')),'standard_fonts')+path.sep}catch{}
class NodeCanvasFactory{create(w,h){const canvas=c.createCanvas(w,h);return{canvas,context:canvas.getContext('2d')}}reset(pair,w,h){pair.canvas.width=w;pair.canvas.height=h}destroy(pair){pair.canvas.width=0;pair.canvas.height=0;pair.canvas=null;pair.context=null}}
const doc=await lib.getDocument({data:new Uint8Array(Buffer.from(raw)),isEvalSupported:false,disableFontFace:true,standardFontDataUrl:fontPath,CanvasFactory:NodeCanvasFactory}).promise;
try{assert.equal(doc.numPages,2);for(let i=1;i<=2;i++){const p=await doc.getPage(i),txt=(await p.getTextContent()).items.map(x=>x.str).join(' ');assert.match(txt,i===1?/Atlas first page/:/Hemoglobin page two/);const hits=globalThis.BILVIONApex.searchDocument({id:'real:'+i,sourceId:'real',kind:'pdf',title:'Real PDF QA',page:i,text:txt},'Hemoglobin');if(i===2){assert.equal(hits[0].page,2);assert.equal(hits[0].quote,txt)}else assert.equal(hits.length,0);const v=p.getViewport({scale:1.5}),canvas=c.createCanvas(Math.ceil(v.width),Math.ceil(v.height)),ctx=canvas.getContext('2d');await p.render({canvasContext:ctx,viewport:v}).promise;const rgb=ctx.getImageData(0,0,canvas.width,canvas.height).data;let colored=0;for(let j=0;j<rgb.length;j+=4)if(Math.abs(rgb[j]-rgb[j+1])>20||Math.abs(rgb[j+1]-rgb[j+2])>20)colored++;assert.ok(colored>1000,'Actual vector content rendered into canvas');p.cleanup()}console.log('PASS actual two-page PDF parsing, page-level text extraction, exact APEX evidence and raster rendering with bundled PDF.js '+lib.version)}finally{await doc.destroy()}
