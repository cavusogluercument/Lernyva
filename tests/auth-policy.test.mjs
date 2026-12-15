import test from 'node:test';
import assert from 'node:assert/strict';
import {guestPrincipal,verifiedPrincipal,allows} from '../worker/auth-policy.mjs';
test('guest local only',()=>{const p=guestPrincipal();assert.equal(allows(p,'study:local'),true);for(const x of ['study:sync','profile:self','groups:manage','users:manage'])assert.equal(allows(p,x),false);});
test('student default and role boundaries',()=>{const p=verifiedPrincipal('access:abc');assert.equal(p.role,'student');assert.equal(allows(p,'study:sync'),true);assert.equal(allows(p,'users:manage'),false);assert.equal(allows(verifiedPrincipal('access:abc','instructor'),'users:manage'),false);assert.equal(allows(verifiedPrincipal('access:abc','admin'),'users:manage'),true);});
test('invalid identity and unknown permission denied',()=>{assert.throws(()=>verifiedPrincipal('guest'));assert.throws(()=>verifiedPrincipal('access:abc','owner'));assert.equal(allows(null,'study:local'),false);assert.equal(allows({kind:'guest',role:'admin',id:null},'users:manage'),false);assert.equal(allows(verifiedPrincipal('access:abc'),'unknown'),false);});
