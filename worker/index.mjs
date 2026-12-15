import {verifyAccess} from './access-auth.mjs';
import {verifiedPrincipal,allows} from './auth-policy.mjs';
import {route} from './backend.mjs';
const deny=()=>Response.json({error:'Bağımsız BILVION hesabı ile giriş gerekli.'},{status:403,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
export default {
 async fetch(request,env){
  const url=new URL(request.url);
  if(!url.pathname.startsWith('/api/'))return new Response('Not found',{status:404});
  const user=await verifyAccess(request,env);
  if(!user)return deny();
  const principal=verifiedPrincipal(user.id,user.role);
  if(!allows(principal,'study:sync'))return deny();
  if(url.pathname==='/api/auth/session'){
   if(request.method!=='GET')return new Response(null,{status:405,headers:{Allow:'GET','Cache-Control':'private, no-store'}});
   return Response.json({authenticated:true,role:principal.role,mode:'access'},{headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
  }
  return route(request,env,{},principal.id);
 }
};
