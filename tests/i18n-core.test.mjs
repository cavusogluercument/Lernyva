import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../web/i18n-core.js',import.meta.url),'utf8');
function setup(lang='',saved=null){const data=new Map();if(saved)data.set('bilvion-ui-language',saved);const ctx={document:{documentElement:{lang}},navigator:{language:'en-US'},localStorage:{getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}};vm.runInNewContext(source,ctx);return {api:ctx.BILVIONI18N,data};}
test('locale normalization and fallback',()=>{const {api}=setup();assert.equal(api.normalize('EN-US'),'en');assert.equal(api.normalize('tr-TR'),'tr');assert.equal(api.normalize('de'),'tr');assert.equal(api.normalize(null),'tr');});
test('profile document locale takes precedence',()=>{assert.equal(setup('tr','en').api.language(),'tr');assert.equal(setup('en','tr').api.language(),'en');assert.equal(setup('','en').api.language(),'en');assert.equal(setup().api.language(),'en');});
test('vision and study controls translate without changing unknown content',()=>{const {api}=setup('en');assert.equal(api.translate('Görseli kaldır'),'Remove image');assert.equal(api.translate('Kart kaydet'),'Save card');assert.equal(api.translate('Kart kaydet','tr'),'Kart kaydet');assert.equal(api.translate('unknown'),'unknown');assert.equal(api.translate('constructor'),'constructor');});
test('language preference validates before writing',()=>{const {api,data}=setup();api.setLanguage('tr');assert.equal(data.get('bilvion-ui-language'),'tr');assert.throws(()=>api.setLanguage('de'),/Unsupported language/);assert.equal(data.get('bilvion-ui-language'),'tr');});
