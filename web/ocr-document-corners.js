(function(root){'use strict';
function detect({width,height,data}){
 if(!Number.isInteger(width)||!Number.isInteger(height)||width<16||height<16||width*height>4194304||!data||data.length!==width*height*4)throw Error('Invalid image');
 const step=Math.max(1,Math.ceil(Math.max(width,height)/320)),w=Math.ceil(width/step),h=Math.ceil(height/step),mask=new Uint8Array(w*h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*step*width+x*step)*4;mask[y*w+x]=data[i+3]>200&&(data[i]+data[i+1]+data[i+2])/3>=200?1:0;}
 let best=[];const queue=new Int32Array(w*h);
 for(let i=0;i<mask.length;i++){if(!mask[i])continue;let head=0,tail=1;queue[0]=i;mask[i]=0;while(head<tail){const k=queue[head++],x=k%w,y=Math.floor(k/w);for(const j of [x>0?k-1:-1,x<w-1?k+1:-1,y>0?k-w:-1,y<h-1?k+w:-1])if(j>=0&&mask[j]){mask[j]=0;queue[tail++]=j;}}if(tail>best.length)best=Array.from(queue.subarray(0,tail));}
 const coverage=best.length/(w*h);if(coverage<0.2||coverage>0.92)return {ok:false,reason:'ambiguous-document'};
 const points=best.map(i=>[i%w,Math.floor(i/w)]),extreme=(score)=>points.reduce((a,b)=>score(b)>score(a)?b:a),corners=[extreme(p=>-p[0]-p[1]),extreme(p=>p[0]-p[1]),extreme(p=>p[0]+p[1]),extreme(p=>p[1]-p[0])];
 let area=0;for(let i=0;i<4;i++){const p=corners[i],q=corners[(i+1)%4],r=corners[(i+2)%4];if((q[0]-p[0])*(r[1]-q[1])-(q[1]-p[1])*(r[0]-q[0])<=1)return {ok:false,reason:'invalid-boundary'};area+=p[0]*q[1]-q[0]*p[1];}
 if(area/2<0.2*w*h||best.length/(area/2)<0.65||best.length/(area/2)>1.2||corners.some(([x,y])=>x===0||y===0||x===w-1||y===h-1))return {ok:false,reason:'ambiguous-boundary'};
 return {ok:true,corners:corners.map(([x,y])=>[x*step,y*step]),coverage};
}
root.BILVIONOCRDOCUMENT={detect};})(globalThis);
