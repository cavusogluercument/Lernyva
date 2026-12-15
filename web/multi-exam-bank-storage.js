(function(root){'use strict';
const KEY='bilvion.bank34.local.v1';
function load(storage){const raw=storage.getItem(KEY);if(raw===null)return [];if(typeof raw!=='string'||raw.length>2000000)throw Error('Storage size limit');const data=JSON.parse(raw);if(!data||data.version!==1||!Array.isArray(data.rows))throw Error('Invalid stored bank');const result=root.BILVIONBANK34.merge([],data.rows);if(result.rejected.length)throw Error('Stored bank contains invalid records');return result.rows;}
function save(storage,rows){const result=root.BILVIONBANK34.merge([],rows);if(result.rejected.length)throw Error('Invalid bank');const raw=JSON.stringify({version:1,rows:result.rows});if(raw.length>2000000)throw Error('Storage size limit');storage.setItem(KEY,raw);}
function clear(storage){storage.removeItem(KEY);}
root.BILVIONBANKSTORAGE34=Object.freeze({load,save,clear});
})(globalThis);
