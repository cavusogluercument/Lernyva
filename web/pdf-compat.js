/* Narrow compatibility helpers for bundled PDF.js; native implementations are kept. */
(function(){
 'use strict';
 const define=(object,key,value)=>{if(typeof object[key]!=='function')Object.defineProperty(object,key,{value,writable:true,configurable:true})};
 define(Promise,'withResolvers',function(){let resolve,reject;const promise=new this((a,b)=>{resolve=a;reject=b});return{promise,resolve,reject}});
 for(const proto of [Map.prototype,WeakMap.prototype]){
  define(proto,'getOrInsertComputed',function(key,callback){if(this.has(key))return this.get(key);const value=callback(key);this.set(key,value);return value});
  define(proto,'getOrInsert',function(key,value){if(this.has(key))return this.get(key);this.set(key,value);return value});
 }
 define(Uint8Array.prototype,'toHex',function(){let result='';for(let i=0;i<this.length;i++)result+=this[i].toString(16).padStart(2,'0');return result});
 define(Uint8Array.prototype,'toBase64',function(){let parts=[];for(let i=0;i<this.length;i+=16384)parts.push(String.fromCharCode.apply(null,this.subarray(i,i+16384)));return btoa(parts.join(''))});
 define(Uint8Array,'fromBase64',function(value){const raw=atob(value);return Uint8Array.from(raw,c=>c.charCodeAt(0))});
})();
