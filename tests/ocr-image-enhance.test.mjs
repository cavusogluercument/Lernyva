import test from 'node:test';
import assert from 'node:assert/strict';
import '../web/ocr-image-enhance.js';
const {enhance}=globalThis.BILVIONOCRENHANCE;
test('contrast stretch preserves input and increases separation',()=>{const data=new Uint8ClampedArray([100,100,100,255,150,150,150,255]);const r=enhance({width:2,height:1,data});assert.equal(r.gain,3);assert.equal(r.data[0],0);assert.equal(r.data[4],150);assert.equal(data[0],100);});
test('uniform transparent image becomes white',()=>{const r=enhance({width:1,height:1,data:new Uint8ClampedArray([0,0,0,0])});assert.deepEqual([...r.data],[255,255,255,255]);assert.equal(r.gain,1);});
test('invalid dimensions and sharpening rejected',()=>{assert.throws(()=>enhance({width:3000,height:3000,data:[]}));assert.throws(()=>enhance({width:1,height:1,data:[0,0,0,255]},{sharpen:2}));});
