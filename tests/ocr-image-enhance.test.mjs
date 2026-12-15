import test from 'node:test';
import assert from 'node:assert/strict';
import '../web/ocr-image-enhance.js';
const {enhance}=globalThis.BILVIONOCRENHANCE;
test('contrast stretch preserves input and increases separation',()=>{const data=new Uint8ClampedArray([100,100,100,255,150,150,150,255]);const r=enhance({width:2,height:1,data});assert.equal(r.gain,3);assert.equal(r.data[0],0);assert.equal(r.data[4],150);assert.equal(data[0],100);});
test('uniform transparent image becomes white',()=>{const r=enhance({width:1,height:1,data:new Uint8ClampedArray([0,0,0,0])});assert.deepEqual([...r.data],[255,255,255,255]);assert.equal(r.gain,1);});
test('invalid dimensions and sharpening rejected',()=>{assert.throws(()=>enhance({width:3000,height:3000,data:[]}));assert.throws(()=>enhance({width:1,height:1,data:[0,0,0,255]},{sharpen:2}));});

const {estimateSkew}=globalThis.BILVIONOCRENHANCE;
function lines(angle){const width=320,height=240,data=new Uint8ClampedArray(width*height*4).fill(255);for(let x=20;x<300;x++)for(let y0=40;y0<=180;y0+=28){const y=Math.round(y0+(x-160)*Math.tan(angle*Math.PI/180));for(let d=0;d<2;d++){const i=((y+d)*width+x)*4;data[i]=data[i+1]=data[i+2]=0;}}return {width,height,data};}
test('detect positive and negative small skew',()=>{for(const angle of [-5,5]){const r=estimateSkew(lines(angle));assert.equal(r.reliable,true);assert.ok(Math.abs(r.angle-angle)<=0.5,JSON.stringify(r));}});
test('horizontal lines need no correction',()=>assert.equal(estimateSkew(lines(0)).angle,0));
test('blank image has insufficient evidence',()=>assert.deepEqual(estimateSkew({width:100,height:100,data:new Uint8ClampedArray(40000).fill(255)}),{angle:0,reliable:false}));
