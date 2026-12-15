(function(){'use strict';
const get=id=>document.getElementById(id),status=get('guest-status'),area=get('guest-area'),start=get('guest-start');
try{const session=globalThis.BILVIONGUEST.create(localStorage),store=globalThis.BILVIONGUESTSTUDY.create(localStorage,session);
function render(){const active=!!session.current();area.hidden=!active;start.hidden=active;const list=get('guest-history');list.replaceChildren();if(!active)return;const rows=store.list();get('guest-count').textContent=rows.length+' kayıt';for(const r of rows.slice().reverse()){const li=document.createElement('li');li.textContent=r.exam+' · '+r.correct+' doğru / '+r.wrong+' yanlış / '+r.blank+' boş';list.append(li);}}
function run(fn){try{fn();render();status.textContent='';}catch{status.textContent='İşlem tamamlanamadı. Tarayıcı depolamasını kontrol edin.';}}
start.onclick=()=>run(()=>session.start());get('guest-clear').onclick=()=>{if(confirm('Misafir sınav geçmişi silinsin mi?'))run(()=>store.clear());};get('guest-end').onclick=()=>{if(confirm('Oturum ve yerel geçmiş silinsin mi?'))run(()=>{store.clear();session.end();});};render();
}catch{status.textContent='Misafir oturumu kullanılamıyor.';start.disabled=true;}
})();