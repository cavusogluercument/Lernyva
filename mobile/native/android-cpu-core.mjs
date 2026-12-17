// Frozen official model metadata; both network and imported model bytes are verified.
export const CPU_MODEL=Object.freeze({
 id:'Qwen2.5-0.5B-Instruct-Q4_0-GGUF-CPU',
 url:'https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF/resolve/9217f5db79a29953eb74d5343926648285ec7e67/qwen2.5-0.5b-instruct-q4_0.gguf',
 filename:'qwen2.5-0.5b-instruct-q4_0.gguf',
 size:428730208,
 sha256:'7671c0c304e6ce5a7fc577bcb12aba01e2c155cc2efd29b2213c95b18edaf6ed'
});
export function qwenPrompt(messages,model=CPU_MODEL){
 if(!Array.isArray(messages)||messages.length!==2||messages[0]?.role!=='system'||messages[1]?.role!=='user'||messages.some(x=>typeof x.content!=='string'||x.content.length>9500))throw Error('Yerel model girdisi geçersiz.');
 const safe=s=>s.replace(/<\|im_(?:start|end)\|>/g,'[ayraç]');
 const q3=model.id.startsWith('Qwen3-');
 return messages.map(x=>'<|im_start|>'+x.role+'\n'+safe(x.content)+(q3&&x.role==='user'?' /no_think':'')+'<|im_end|>\n').join('')+'<|im_start|>assistant\n'+(q3?'<think>\n\n</think>\n\n':'');
}

export const CPU_BALANCED=Object.freeze({
 id:'Qwen2.5-1.5B-Instruct-Q4_K_M-GGUF-CPU',
 url:'https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF/resolve/91cad51170dc346986eccefdc2dd33a9da36ead9/qwen2.5-1.5b-instruct-q4_k_m.gguf',
 filename:'qwen2.5-1.5b-instruct-q4_k_m.gguf',
 size:1117320736,
 sha256:'6a1a2eb6d15622bf3c96857206351ba97e1af16c30d7a74ee38970e434e9407e'
});
// Experimental larger model; original models remain available if runtime or memory cannot load it.
export const CPU_ADVANCED=Object.freeze({
 id:'Qwen3-1.7B-Q4_K_M-GGUF-CPU',
 url:'https://huggingface.co/ggml-org/Qwen3-1.7B-GGUF/resolve/daeb8e2/Qwen3-1.7B-Q4_K_M.gguf',
 filename:'Qwen3-1.7B-Q4_K_M.gguf',
 size:1282439264,
 sha256:'d2387ca2dbfee2ffabce7120d3770dadca0b293052bc2f0e138fdc940d9bc7b5'
});
export const CPU_MODELS=Object.freeze([CPU_MODEL,CPU_BALANCED,CPU_ADVANCED]);
export function cpuModel(id){const m=CPU_MODELS.find(x=>x.id===id);if(!m)throw Error('Bilinmeyen CPU modeli.');return m;}
