import test from 'node:test';
import assert from 'node:assert/strict';
import '../native/android-routes-core.js';
const r=globalThis.BilvionRoutesCore;
test('24 unique canonical pages, five primary navigation destinations',()=>{
 assert.equal(r.all.length,24);assert.equal(new Set(r.all).size,24);assert.deepEqual(r.groups.primary,['home','planner','coach','library','synapse']);
});
test('obsolete and unknown routes cannot resolve to obsolete views',()=>{
 for(const [old,target] of [['ultra','home'],['apex','simulator'],['voyager','planner'],['deviceLab','coach'],['membersHipp',null],['immersiveLibrary','library']]){assert.equal(r.isPublic(old),false);assert.equal(r.resolve(old),target)}
 assert.equal(r.resolve('viva',['viva']),'viva');
});
