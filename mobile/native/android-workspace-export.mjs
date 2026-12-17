// Local, bounded PDF generation and explicit native Android document export.
// No third-party upload, account, arbitrary file path or storage permission.
const enc=s=>new TextEncoder().encode(s);
export const MAX_EXPORT_BYTES=96*1024*1024;
export const MAX_PDF_PAGES=150;
const num=x=>Number(x.toFixed(3)).toString();
const imageType='image/jpeg';
function jpeg(canvas,quality=.92){return new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('Cannot encode page')),imageType,quality));}
export class RasterPdf {
 #parts=[enc('%PDF-1.4\n'),new Uint8Array([37,226,227,207,211,10])];
 #offset=15; #offsets=[0,0,0]; #kids=[]; #finished=false;
 #push(data){this.#parts.push(data);this.#offset+=data instanceof Blob?data.size:data.byteLength;if(this.#offset>MAX_EXPORT_BYTES-65536)throw Error('PDF exceeds 96 MiB export limit');}
 #object(id,parts){this.#offsets[id]=this.#offset;this.#push(enc(id+' 0 obj\n'));for(const x of parts)this.#push(x);this.#push(enc('\nendobj\n'));}
 async addCanvas(canvas,{width=595.28,height=841.89,quality=.92}={}){
  if(this.#finished||this.#kids.length>=MAX_PDF_PAGES||!Number.isFinite(width)||!Number.isFinite(height)||width<=0||height<=0||width>14400||height>14400||canvas.width<1||canvas.height<1)throw Error('Invalid PDF page');
  const blob=await jpeg(canvas,quality);const image=this.#offsets.length,content=image+1,page=image+2;
  this.#object(image,[enc('<< /Type /XObject /Subtype /Image /Width '+canvas.width+' /Height '+canvas.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+blob.size+' >>\nstream\n'),blob,enc('\nendstream')]);
  const commands=enc('q '+num(width)+' 0 0 '+num(height)+' 0 0 cm /Im0 Do Q\n');
  this.#object(content,[enc('<< /Length '+commands.byteLength+' >>\nstream\n'),commands,enc('endstream')]);
  this.#object(page,[enc('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+num(width)+' '+num(height)+'] /Resources << /XObject << /Im0 '+image+' 0 R >> >> /Contents '+content+' 0 R >>')]);
  this.#kids.push(page);
 }
 finish(){
  if(this.#finished||!this.#kids.length)throw Error('No pages to export');this.#finished=true;
  this.#object(1,[enc('<< /Type /Catalog /Pages 2 0 R >>')]);
  this.#object(2,[enc('<< /Type /Pages /Count '+this.#kids.length+' /Kids ['+this.#kids.map(id=>id+' 0 R').join(' ')+'] >>')]);
  const start=this.#offset;
  this.#push(enc('xref\n0 '+this.#offsets.length+'\n0000000000 65535 f \n'+this.#offsets.slice(1).map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+this.#offsets.length+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n'));
  return new Blob(this.#parts,{type:'application/pdf'});
 }
}
const chunkSize=192*1024;
let busy=false;
export async function saveWorkspaceBlob(blob,name,{onProgress=()=>{}}={}){
 if(!(blob instanceof Blob)||blob.size<1||blob.size>MAX_EXPORT_BYTES)throw Error('Export size limit');
 if(busy)throw Error('Another export is already active');busy=true;let token;
 const cap=globalThis.Capacitor,plugin=cap?.Plugins?.WorkspaceExport;
 try{
  if(cap?.isNativePlatform?.()){
   if(!plugin)throw Error('Native export service unavailable');
   const mime=(blob.type||'text/plain').split(';')[0];
   const job=await plugin.begin({name,mime,size:blob.size});token=job.token;
   if(typeof token!=='string')throw Error('Export session unavailable');
   for(let i=0;i<blob.size;i+=chunkSize){
    const bytes=new Uint8Array(await blob.slice(i,i+chunkSize).arrayBuffer());let str='';
    for(let j=0;j<bytes.length;j+=8192)str+=String.fromCharCode(...bytes.subarray(j,j+8192));
    const result=await plugin.append({token,offset:i,data:btoa(str)});
    if(result.offset!==i+bytes.length)throw Error('Export chunk lost');
    onProgress(result.offset/blob.size);
   }
   const result=await plugin.save({token});return result?.saved===true;
  }
  // Desktop browser preview continues to use its normal download flow.
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);return true;
 }catch(e){if(token)try{await plugin.abort({token})}catch{}throw e;}finally{busy=false;}
}
