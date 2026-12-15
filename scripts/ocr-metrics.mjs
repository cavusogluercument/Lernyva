export function editDistance(a,b){
 let row=Array.from({length:b.length+1},(_,i)=>i);
 for(let i=1;i<=a.length;i++){const next=[i];for(let j=1;j<=b.length;j++)next[j]=Math.min(row[j]+1,next[j-1]+1,row[j-1]+(a[i-1]===b[j-1]?0:1));row=next;}
 return row[b.length];
}
export function measureOCR(expected,actual){
 const normalize=s=>{if(typeof s!=='string'||s.length>10000)throw new TypeError('Invalid OCR benchmark text');return s.normalize('NFC').trim().replace(/\s+/gu,' ');};
 const a=normalize(expected),b=normalize(actual);
 if(!a)throw new RangeError('Reference text is empty');
 const chars=Array.from(a),words=a.split(' ');
 return {cer:editDistance(chars,Array.from(b))/chars.length,wer:editDistance(words,b?b.split(' '):[])/words.length};
}
