import { build } from 'esbuild';
await build({entryPoints:['scripts/device-ai-worker-entry.mjs'],outfile:'web/device-ai-worker.mjs',bundle:true,minify:true,format:'esm',platform:'browser',target:'es2022',legalComments:'inline'});
