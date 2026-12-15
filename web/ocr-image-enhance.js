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
function estimateSkew({width,height,data}){
 if(!Number.isInteger(width)||!Number.isInteger(height)||width<3||height<3||width*height>4194304||!data||data.length!==width*height*4)throw Error('Invalid image');
 const step=Math.max(1,Math.ceil(Math.max(width,height)/480)),points=[];
 for(let y=0;y<height;y+=step)for(let x=0;x<width;x+=step){const i=(y*width+x)*4;if(data[i+3]>200&&(data[i]+data[i+1]+data[i+2])/3<100)points.push([x/step,y/step]);}
 if(points.length<40||points.length>width*height/(step*step)*0.4)return {angle:0,reliable:false};
 const scores=[];for(let angle=-10;angle<=10;angle+=0.5){const bins=new Map(),slope=Math.tan(angle*Math.PI/180);for(const [x,y] of points){const k=Math.round(y-x*slope);bins.set(k,(bins.get(k)||0)+1);}scores.push({angle,score:[...bins.values()].reduce((s,n)=>s+n*n,0)});}
 const zero=scores.find(s=>s.angle===0),best=scores.reduce((a,b)=>b.score>a.score?b:a,zero);
 return {angle:best.score>zero.score*1.12&&Math.abs(best.angle)<10?best.angle:0,reliable:best.score>zero.score*1.12&&Math.abs(best.angle)<10};
}
root.BILVIONOCRENHANCE={enhance,estimateSkew};})(globalThis);
