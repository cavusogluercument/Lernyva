import test from 'node:test';
import assert from 'node:assert/strict';
import '../web/ocr-image-quality.js';
const {assess}=globalThis.BILVIONOCRQUALITY;
function fixture(width,height,pixel){const data=new Uint8ClampedArray(width*height*4);for(let y=0;y<height;y++)for(let x=0;x<width;x++)data.set(pixel(x,y),(y*width+x)*4);return {width,height,data};}
test('uniform white image warns about contrast and detail',()=>{const q=assess(fixture(500,500,()=>[255,255,255,255]));assert.equal(q.brightness,255);assert.equal(q.contrast,0);assert.deepEqual(q.warnings,['low-contrast','low-detail']);});
test('small image warns about resolution',()=>assert.ok(assess(fixture(100,100,()=>[0,0,0,255])).warnings.includes('low-resolution')));
test('alternating high contrast pattern has strong edges',()=>{const q=assess(fixture(500,500,(x,y)=>{const v=(x+y)%2?255:0;return [v,v,v,255];}));assert.ok(q.contrast>100);assert.ok(q.edgeStrength>100);assert.deepEqual(q.warnings,[]);});
test('transparent pixels composite onto white',()=>assert.equal(assess(fixture(10,10,()=>[0,0,0,0])).brightness,255));
test('reject malformed and oversized input',()=>{assert.throws(()=>assess({width:3,height:3,data:[]}));assert.throws(()=>assess({width:3000,height:3000,data:[]}));});
