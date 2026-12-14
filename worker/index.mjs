import {verifyAccess} from './access-auth.mjs';
import {route} from './backend.mjs';
const deny=()=>Response.json({error:'Bağımsız BILVION hesabı ile giriş gerekli.'},{status:403,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
export default {
 async fetch(request,env){
  const url=new URL(request.url);
  if(!url.pathname.startsWith('/api/'))return new Response('Not found',{status:404});
  const user=await verifyAccess(request,env);
  if(!user)return deny();
  return route(request,env,{},user);
 }
};
