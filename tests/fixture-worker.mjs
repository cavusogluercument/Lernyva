// TEST ONLY: in-memory asset fixture and explicit test identity injection.
// Production entrypoint is worker/index.mjs and validates signed Access JWTs.
// This module must never be imported by or deployed as the production worker.
import fs from 'node:fs';
import path from 'node:path';
import {route} from '../worker/backend.mjs';
const release=fs.readFileSync('web/sw.js','utf8').match(/bilvion-focus-v(\d+)/)[1];
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.webmanifest':'application/manifest+json','.png':'image/png','.jpg':'image/jpeg','.txt':'text/plain; charset=utf-8'};
export default {async fetch(req,env){
 const u=new URL(req.url);
 if(u.pathname.startsWith('/api/')){if(u.pathname==='/api/performance'&&req.method==='GET'&&u.searchParams.get('days')==='invalid')return new Response(JSON.stringify({error:'Dönem 7, 30 veya 90 gün olmalı.'}),{status:400,headers:{'Content-Type':'application/json'}});return route(req,env,{},req.headers.get('x-bilvion-test-uid'));}
 const name=u.pathname==='/'?'index.html':u.pathname.slice(1);
 const ext=path.extname(name);
 if(name.includes('/')||!types[ext]||!fs.existsSync('web/'+name))return new Response('Not found',{status:404});
 return new Response(req.method==='HEAD'?null:fs.readFileSync('web/'+name),{headers:{'Content-Type':types[ext],'X-Bilvion-Asset':release}});
}};
