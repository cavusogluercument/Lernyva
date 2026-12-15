import test from 'node:test';
import assert from 'node:assert/strict';
import '../web/ocr-document-corners.js';
import '../web/ocr-perspective-core.js';
const {detect}=globalThis.BILVIONOCRDOCUMENT;
function fixture(predicate){const width=100,height=100,data=new Uint8ClampedArray(width*height*4);for(let y=0;y<height;y++)for(let x=0;x<width;x++){const v=predicate(x,y)?255:20;data.set([v,v,v,255],(y*width+x)*4);}return {width,height,data};}
test('detect isolated rectangular document and rectify it',()=>{const image=fixture((x,y)=>x>=15&&x<=84&&y>=10&&y<=89);const r=detect(image);assert.equal(r.ok,true);assert.deepEqual(r.corners,[[15,10],[84,10],[84,89],[15,89]]);const output=globalThis.BILVIONOCRPERSPECTIVE.rectify(image,r.corners);assert.equal(output.width,70);assert.equal(output.height,80);assert.ok(output.data.every(v=>v===255));});
test('detect trapezoid on dark background',()=>{const r=detect(fixture((x,y)=>y>=10&&y<=89&&x>=25-(y-10)*0.12&&x<=74+(y-10)*0.12));assert.equal(r.ok,true);assert.equal(r.corners[0][1],10);assert.equal(r.corners[2][1],89);});
test('reject blank and full-frame bright images',()=>{assert.equal(detect(fixture(()=>false)).ok,false);assert.equal(detect(fixture(()=>true)).ok,false);});
test('reject clipped document',()=>assert.equal(detect(fixture((x,y)=>x<=70&&y>=10&&y<=89)).ok,false));
test('reject invalid input',()=>assert.throws(()=>detect({width:100,height:100,data:[]})));
