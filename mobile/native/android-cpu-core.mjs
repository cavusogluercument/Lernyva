// Frozen official model metadata; both network and imported model bytes are verified.
export const CPU_MODEL=Object.freeze({
 id:'Qwen2.5-0.5B-Instruct-Q4_0-GGUF-CPU',
 url:'https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF/resolve/9217f5db79a29953eb74d5343926648285ec7e67/qwen2.5-0.5b-instruct-q4_0.gguf',
 filename:'qwen2.5-0.5b-instruct-q4_0.gguf',
 size:428730208,
 sha256:'7671c0c304e6ce5a7fc577bcb12aba01e2c155cc2efd29b2213c95b18edaf6ed'
});
export function qwenPrompt(messages){
 if(!Array.isArray(messages)||messages.length!==2||messages[0]?.role!=='system'||messages[1]?.role!=='user'||messages.some(x=>typeof x.content!=='string'||x.content.length>9500))throw Error('Yerel model girdisi geçersiz.');
 const safe=s=>s.replace(/<\|im_(?:start|end)\|>/g,'[ayraç]');
 return messages.map(x=>'<|im_start|>'+x.role+'\n'+safe(x.content)+'<|im_end|>\n').join('')+'<|im_start|>assistant\n';
}
