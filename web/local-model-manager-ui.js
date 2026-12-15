(function(){
'use strict';
document.addEventListener('DOMContentLoaded',()=>{
 const panel=document.createElement('section'),h=document.createElement('h2');h.textContent='Yerel yapay zekâ modelleri';
 const status=document.createElement('p'),resources=document.createElement('p'),host=document.createElement('div'),output=document.createElement('pre');output.style.whiteSpace='pre-wrap';output.setAttribute('aria-live','polite');status.setAttribute('role','status');
 function field(label){const e=document.createElement('input');e.placeholder=label;e.setAttribute('aria-label',label);return e;}
 function button(label){const b=document.createElement('button');b.type='button';b.textContent=label;return b;}
 const id=field('Model kimliği'),size=field('Dosya boyutu (bayt)'),hash=field('Güvenilir SHA-256 değeri'),refresh=button('Modelleri yenile'),install=button('GGUF dosyası seç');
 const prompt=document.createElement('textarea');prompt.placeholder='Yerel motor test sorusu';prompt.setAttribute('aria-label','Yerel motor test sorusu');prompt.maxLength=12000;panel.append(h,resources,id,size,hash,install,refresh,status,prompt,host,output);document.body.prepend(panel);
 let busy=false;
 const plugin=()=>{const c=globalThis.Capacitor;if(c?.getPlatform?.()!=='android'||!c.isPluginAvailable?.('LocalInference'))throw Error('Native model yönetimi mevcut değil');return c.Plugins.LocalInference;};
 const gib=n=>Number.isFinite(n)?(n/1073741824).toFixed(2)+' GiB':'—';
 async function load(p){const c=await p.capabilities();resources.textContent='RAM: '+gib(c.ramBytes)+' | Kullanılabilir: '+gib(c.availableBytes)+' | Depolama: '+gib(c.storageBytes)+' | Motor: '+(c.ready?'Test için uygun (model yükleme bekliyor)':c.runtimeInstalled?'Model veya RAM gerekli':'Kurulu değil');const result=await p.listModels();if(!Array.isArray(result.models))throw Error('Geçersiz model listesi');host.replaceChildren();for(const name of result.models){const row=document.createElement('div'),text=document.createElement('span'),remove=button('Kaldır'),tryModel=button('Yerel test');tryModel.disabled=!c.ready;text.textContent=name+' ';row.append(text,tryModel,remove);tryModel.onclick=()=>void run(async()=>{output.textContent='';const engine=globalThis.BILVIONLocalInference.androidEngine();if(!engine)throw Error('Yerel motor mevcut değil');const r=await engine.generate(prompt.value,{modelId:name,maxTokens:256});output.textContent='Yapay zekâ çıktısı — doğrulayın:\n'+(r.text||'Model metin üretmedi.');});host.append(row);remove.onclick=()=>{if(confirm(name+' modeli kaldırılsın mı?'))void run(async p=>{await p.removeModel({id:name});await load(p);});};}}
 async function run(fn){if(busy)return;busy=true;install.disabled=refresh.disabled=true;status.textContent='İşlem sürüyor…';try{await fn(plugin());status.textContent='İşlem tamamlandı.';}catch(e){status.textContent='İşlem başarısız: '+String(e.message||e);}finally{busy=false;install.disabled=refresh.disabled=false;}}
 refresh.onclick=()=>void run(load);
 install.onclick=()=>void run(async p=>{const manifest={id:id.value.trim(),expectedBytes:size.value.trim(),sha256:hash.value.trim()};if(!/^[a-zA-Z0-9_-]{1,80}$/.test(manifest.id)||!/^[0-9]{1,12}$/.test(manifest.expectedBytes)||Number(manifest.expectedBytes)<24||!/^[a-fA-F0-9]{64}$/.test(manifest.sha256))throw Error('Model kimliği, bayt boyutu ve SHA-256 değerini kontrol edin');await p.importModel(manifest);await load(p);});
 void run(load);
});
})();
