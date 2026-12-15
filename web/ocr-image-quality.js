(function(root){'use strict';
function assess({width,height,data}){
 if(!Number.isInteger(width)||!Number.isInteger(height)||width<3||height<3||width*height>4194304||!data||data.length!==width*height*4)throw Error('Invalid image');
 const step=Math.max(1,Math.ceil(Math.max(width,height)/512));
 const gray=(x,y)=>{const i=(y*width+x)*4;return (0.299*data[i]+0.587*data[i+1]+0.114*data[i+2])*(data[i+3]/255)+255*(1-data[i+3]/255);};
 let n=0,sum=0,sq=0,edge=0;
 for(let y=step;y<height-step;y+=step)for(let x=step;x<width-step;x+=step){const v=gray(x,y);sum+=v;sq+=v*v;edge+=Math.abs(4*v-gray(x-step,y)-gray(x+step,y)-gray(x,y-step)-gray(x,y+step));n++;}
 if(!n)throw Error('Insufficient samples');
 const contrast=Math.sqrt(Math.max(0,sq/n-(sum/n)**2)),edgeStrength=edge/n;
 return {width,height,brightness:sum/n,contrast,edgeStrength,warnings:[...(Math.min(width,height)<480?['low-resolution']:[]),...(contrast<20?['low-contrast']:[]),...(edgeStrength<3?['low-detail']:[])]};
}
root.BILVIONOCRQUALITY={assess};})(globalThis);
