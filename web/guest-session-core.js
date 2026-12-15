(function(root){'use strict';
const KEY='bilvion.guest.session.v1',valid=id=>typeof id==='string'&&/^guest:[a-f0-9]{32}$/.test(id);
function create(storage,random=root.crypto){
 if(!storage||typeof storage.getItem!=='function'||typeof storage.setItem!=='function'||typeof storage.removeItem!=='function')throw Error('Storage required');
 function current(){const id=storage.getItem(KEY);return valid(id)?Object.freeze({id,mode:'guest',localOnly:true}):null;}
 function start(){const existing=current();if(existing)return existing;const bytes=random.getRandomValues(new Uint8Array(16));const id='guest:'+Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');storage.setItem(KEY,id);if(storage.getItem(KEY)!==id)throw Error('Guest session could not be saved');return current();}
 function end(){storage.removeItem(KEY);}
 return Object.freeze({current,start,end});
}
root.BILVIONGUEST={create};})(globalThis);
