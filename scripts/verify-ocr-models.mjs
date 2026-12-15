import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
export function verifyModel(bytes,expected,name='model'){
 if(typeof expected!=='string'||!/^[a-f0-9]{64}$/.test(expected))throw Error('Missing trusted SHA-256: '+name);
 if(bytes.length<2||bytes[0]!==31||bytes[1]!==139)throw Error('Invalid gzip: '+name);
 if(createHash('sha256').update(bytes).digest('hex')!==expected)throw Error('OCR model hash mismatch: '+name);
}
export async function verifyModels(dir){
 const manifest=JSON.parse(await readFile(dir+'/sha256.json','utf8'));
 for(const lang of ['tur','eng']){
  const name=lang+'.traineddata.gz';
  verifyModel(await readFile(dir+'/'+name),manifest[name],name);
 }
}
