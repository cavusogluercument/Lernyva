(function(root){'use strict';
function enhance({width,height,data},{sharpen=0.35}={}){
 if(!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1||width*height>4194304||!data||data.length!==width*height*4||!Number.isFinite(sharpen)||sharpen<0||sharpen>1)throw Error('Invalid image or strength');
 const n=width*height,g=new Uint8ClampedArray(n),hist=new Uint32Array(256);
 for(let i=0;i<n;i++){const j=i*4,a=data[j+3]/255;g[i]=(0.299*data[j]+0.587*data[j+1]+0.114*data[j+2])*a+255*(1-a);hist[g[i]]++;}
 function percentile(p){let sum=0;for(let i=0;i<256;i++){sum+=hist[i];if(sum>=Math.ceil(n*p))return i;}return 255;}
 const lo=percentile(.02),hi=percentile(.98),gain=hi-lo>=20?Math.min(3,255/(hi-lo)):1;
 if(gain>1)for(let i=0;i<n;i++)g[i]=(g[i]-lo)*gain;
 const out=new Uint8ClampedArray(n*4);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){const i=y*width+x;let v=g[i];if(x>0&&x<width-1&&y>0&&y<height-1)v+=sharpen*(v-(g[i-1]+g[i+1]+g[i-width]+g[i+width])/4);out.set([v,v,v,255],i*4);}
 return {width,height,data:out,gain};
}
root.BILVIONOCRENHANCE={enhance};})(globalThis);
