// Same-origin OCR adapter. Assets must be deployed before enabling this engine.
export async function createLocalOCRWorker(language,{logger}={}){
 if(!['tur','eng','tur+eng'].includes(language))throw Error('Unsupported OCR language');
 const base=new URL('/ocr-assets/',location.origin);
 const {createWorker}=await import(new URL('engine.mjs',base).href);
 return createWorker(language.split('+'),1,{
  workerPath:new URL('worker.min.js',base).href,
  corePath:base.href,
  langPath:new URL('lang/',base).href,
  workerBlobURL:false,
  gzip:true,
  logger
 });
}
