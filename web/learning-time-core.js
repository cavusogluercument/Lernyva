(function(root){
'use strict';
function create(clock=()=>performance.now()){
 let state='idle',started=0,elapsed=0,last=-Infinity;
 function read(){const n=clock();if(!Number.isFinite(n)||n<last)throw Error('Invalid monotonic clock');last=n;return n;}
 function start(){if(state!=='idle')throw Error('Timer already started');started=read();state='running';}
 function pause(){if(state!=='running')return;elapsed+=read()-started;state='paused';}
 function resume(){if(state!=='paused')return;started=read();state='running';}
 function snapshot(){return {state,activeMs:Math.floor(elapsed+(state==='running'?read()-started:0))};}
 function finish(){if(state==='idle')throw Error('Timer not started');if(state==='running')pause();state='finished';return snapshot();}
 return {start,pause,resume,snapshot,finish};
}
root.BILVIONLEARNINGTIME={create};
})(globalThis);
