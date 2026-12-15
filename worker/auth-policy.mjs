// Explicit authorization policy. Identity must come from a verified server-side provider.
const permissions=Object.freeze({
 guest:Object.freeze(['study:local']),
 student:Object.freeze(['study:local','study:sync','profile:self']),
 instructor:Object.freeze(['study:local','study:sync','profile:self','groups:manage']),
 admin:Object.freeze(['study:local','study:sync','profile:self','groups:manage','users:manage'])
});
export function guestPrincipal(){return Object.freeze({kind:'guest',role:'guest',id:null});}
export function verifiedPrincipal(id,role='student'){
 if(typeof id!=='string'||!id.startsWith('access:')||id.length<=7||id.length>167||!['student','instructor','admin'].includes(role))throw Error('Invalid verified principal');
 return Object.freeze({kind:'account',id,role});
}
export function allows(principal,permission){
 if(!principal||!Object.hasOwn(permissions,principal.role))return false;
 if(principal.role==='guest')return principal.kind==='guest'&&principal.id===null&&permission==='study:local';
 return principal.kind==='account'&&typeof principal.id==='string'&&principal.id.startsWith('access:')&&principal.id.length>7&&permissions[principal.role].includes(permission);
}
// This module does not authenticate requests. Never construct account principals from client input.
