import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../web/i18n-core.js',import.meta.url),'utf8');
function setup({lang='',saved=null,device='tr-TR'}={}){const data=new Map(saved===null?[]:[['bilvion-ui-language',saved]]);const context=vm.createContext({document:{documentElement:{lang}},navigator:{language:device},localStorage:{getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}});vm.runInContext(source,context);return {i:context.BILVIONI18N,data};}
test('locale normalization and Turkish fallback',()=>{const {i}=setup();assert.equal(i.normalize('EN-us'),'en');assert.equal(i.normalize('tr-TR'),'tr');assert.equal(i.normalize('de-DE'),'tr');assert.equal(i.normalize(null),'tr');});
test('profile document language takes precedence',()=>{assert.equal(setup({lang:'en',saved:'tr'}).i.language(),'en');assert.equal(setup({saved:'en'}).i.language(),'en');assert.equal(setup({device:'en-GB'}).i.language(),'en');});
test('vision and study translations preserve Turkish and unknown keys',()=>{const {i}=setup();assert.equal(i.translate('Görseli kaldır','en'),'Remove image');assert.equal(i.translate('Kart kaydet','en'),'Save card');assert.equal(i.translate('Kart kaydet','tr'),'Kart kaydet');assert.equal(i.translate('unknown','en'),'unknown');assert.equal(i.translate('constructor','en'),'constructor');});
test('language preference validates and persists',()=>{const {i,data}=setup();i.setLanguage('en');assert.equal(data.get('bilvion-ui-language'),'en');assert.throws(()=>i.setLanguage('de'));assert.equal(data.get('bilvion-ui-language'),'en');});
