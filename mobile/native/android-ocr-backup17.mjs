import {dbAll} from './android-workspace-core.mjs';
import {saveWorkspaceBlob} from './android-workspace-export.mjs';
import {OCR_BACKUP_LIMITS,exportOcrBackup,prepareOcrImport,applyOcrImport} from './android-ocr-backup.mjs';
const $=id=>document.getElementById(id),tr=(a,b)=>document.documentElement.lang==='en'?b:a;
const el=(tag,cls='',text='')=>{const n=document.createElement(tag);n.className=cls;n.textContent=text;return n;};
const button=(text,fn,cls='btn')=>{const n=el('button',cls,text);n.type='button';n.onclick=fn;return n;};
const panel=el('details','card vision-panel');panel.id='androidOcrBackup17';panel.append(el('summary','',tr('Taranmış sayfa metinlerini yedekle','Back up scanned page text')),el('p','muted',tr('PDF dosyaları yedeklenmez. Metinleri geri yüklemeden önce aynı özgün PDF’leri kütüphaneye ekle. Dosya içerikleri SHA-256 ile eşleştirilir; mevcut OCR kaydı değiştirilmez.','PDF files are not in this backup. Add the exact original PDFs to your library before restoring. File contents are matched using SHA-256; existing OCR entries are not overwritten.')));
const select=el('select','field');select.setAttribute('aria-label',tr('Yedeklenecek belge','Document to back up'));
select.append(new Option(tr('Tüm taranan belgeler','All scanned documents'),''));
const msg=el('p','muted workspace-status');msg.setAttribute('role','status');
const input=el('input');input.type='file';input.accept='.json,application/json';input.hidden=true;
let busy=false;
function setBusy(value){busy=value;select.disabled=value;exportBtn.disabled=value;importBtn.disabled=value;refreshBtn.disabled=value;}
async function refresh(){try{const [resources,rows]=await Promise.all([libRequest('getAll'),dbAll('ocr')]);const ids=new Set(rows.map(r=>r.resourceId)),previous=select.value;select.replaceChildren(new Option(tr('Tüm taranan belgeler','All scanned documents'),''),...resources.filter(r=>ids.has(String(r.id))).map(r=>new Option(r.title,String(r.id))));if([...select.options].some(o=>o.value===previous))select.value=previous;}catch{msg.textContent=tr('OCR kayıtları listelenemedi.','Could not list OCR entries.');}}
const err=e=>{const m=String(e?.message||e);return /budget|limit|size exceeded/i.test(m)?tr('Yedek sınırı aşıldı. Dışa aktarırken tek belge seç; geri yüklerken daha küçük bir yedek kullan.','Backup limit exceeded. Export one document at a time or use a smaller restore file.'):tr('İşlem tamamlanamadı: ','Could not complete: ')+m.slice(0,150);};
const exportBtn=button(tr('OCR yedeğini dışa aktar','Export OCR backup'),async()=>{
 if(busy)return;setBusy(true);msg.textContent=tr('Belge içerikleri doğrulanıyor…','Verifying document contents…');
 try{
  const result=await exportOcrBackup(await libRequest('getAll'),select.value,(done,total)=>msg.textContent=tr('PDF doğrulama: ','PDF verification: ')+done+'/'+total);
  if(!result.blob){msg.textContent=tr('Doğrulanabilir PDF metni bulunamadı.','No OCR entries with verifiable PDFs.');return;}
  const saved=await saveWorkspaceBlob(result.blob,'BILVION-OCR-'+day()+'.json');msg.textContent=saved?tr(result.count+' sayfa yedeklendi; '+result.skipped+' sayfa atlandı.',result.count+' pages backed up; '+result.skipped+' pages skipped.'):tr('Yedek kaydetme iptal edildi.','Backup save cancelled.');
 }catch(e){msg.textContent=err(e)}finally{setBusy(false);}
},'btn primary');
const importBtn=button(tr('OCR yedeğini geri yükle','Restore OCR backup'),()=>{if(!busy)input.click();});
const refreshBtn=button(tr('Belge listesini yenile','Refresh document list'),refresh);
input.onchange=async()=>{
 const f=input.files?.[0];input.value='';if(!f||busy)return;setBusy(true);
 try{
  if(f.size<1||f.size>OCR_BACKUP_LIMITS.file)throw Error('Backup size exceeded');
  msg.textContent=tr('Yedek ve kaynak PDF’ler doğrulanıyor…','Verifying backup and source PDFs…');
  const raw=JSON.parse(await f.text()),plan=await prepareOcrImport(raw,await libRequest('getAll'),(n,total)=>msg.textContent=tr('PDF doğrulama: ','PDF verification: ')+n+'/'+total);
  const skipped=plan.unmatched+plan.invalid+plan.duplicate;
  if(!plan.items.length){msg.textContent=tr('Eşleşen geçerli sayfa yok. '+skipped+' sayfa atlandı. Aynı PDF’leri ekleyip yeniden dene.','No valid matching pages. '+skipped+' skipped. Add the exact PDFs and retry.');return;}
  if(!confirm(tr(plan.items.length+' doğrulanmış sayfa geri yüklensin mi? '+skipped+' sayfa eşleşmedi veya geçersiz/çakışmalı. Mevcut OCR korunur.', 'Restore '+plan.items.length+' verified page references? '+skipped+' unmatched, invalid or conflicting pages skipped. Existing OCR is preserved.'))){msg.textContent=tr('Geri yükleme iptal edildi.','Restore cancelled.');return;}
  const result=await applyOcrImport(plan,await libRequest('getAll'),(n,total)=>msg.textContent=tr('Geri yükleme öncesi doğrulama: ','Pre-restore verification: ')+n+'/'+total);msg.textContent=tr(result.added+' yeni sayfa eklendi; '+(result.skipped+skipped)+' sayfa atlandı veya zaten vardı.',result.added+' new pages restored; '+(result.skipped+skipped)+' skipped or already present.');await refresh();
 }catch(e){msg.textContent=err(e)}finally{setBusy(false);}
};
panel.append(select,refreshBtn,exportBtn,importBtn,input,msg);
$('backup').querySelector('.pagehead').after(panel);panel.ontoggle=()=>{if(panel.open&&!busy)refresh();};
