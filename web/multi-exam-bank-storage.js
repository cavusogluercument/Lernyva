(function(root){'use strict';
const PREFIX='bilvion.bank34.local.v2:';
function key(scope){if(typeof scope!=='string'||!/^[a-f0-9]{64}$/.test(scope))throw Error('Verified account scope required');return PREFIX+scope;}
function load(storage,scope){const raw=storage.getItem(key(scope));if(raw===null)return [];if(typeof raw!=='string'||raw.length>2000000)throw Error('Storage size limit');const data=JSON.parse(raw);if(!data||data.version!==2||!Array.isArray(data.rows))throw Error('Invalid stored bank');const result=root.BILVIONBANK34.merge([],data.rows);if(result.rejected.length)throw Error('Stored bank contains invalid records');return result.rows;}
function save(storage,rows,scope){const result=root.BILVIONBANK34.merge([],rows);if(result.rejected.length)throw Error('Invalid bank');const raw=JSON.stringify({version:2,rows:result.rows});if(raw.length>2000000)throw Error('Storage size limit');storage.setItem(key(scope),raw);}
function clear(storage,scope){storage.removeItem(key(scope));}
root.BILVIONBANKSTORAGE34=Object.freeze({load,save,clear});
})(globalThis);
