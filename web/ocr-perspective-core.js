(function(root){'use strict';
function rectify({width,height,data},corners){
 if(!Number.isInteger(width)||!Number.isInteger(height)||width<2||height<2||width*height>4194304||!data||data.length!==width*height*4||!Array.isArray(corners)||corners.length!==4||corners.some(p=>!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite)||p[0]<0||p[0]>=width||p[1]<0||p[1]>=height))throw Error('Invalid image or corners');
 const [a,b,c,d]=corners;
 for(let i=0;i<4;i++){const p=corners[i],q=corners[(i+1)%4],r=corners[(i+2)%4];if((q[0]-p[0])*(r[1]-q[1])-(q[1]-p[1])*(r[0]-q[0])<=1)throw Error('Corners must form a clockwise convex quadrilateral');}
 const dx1=b[0]-c[0],dx2=d[0]-c[0],dx3=a[0]-b[0]+c[0]-d[0],dy1=b[1]-c[1],dy2=d[1]-c[1],dy3=a[1]-b[1]+c[1]-d[1],det=dx1*dy2-dx2*dy1;
 if(Math.abs(det)<1e-8)throw Error('Degenerate perspective');
 const g=(dx3*dy2-dx2*dy3)/det,h=(dx1*dy3-dx3*dy1)/det;
 if(Math.min(1,1+g,1+h,1+g+h)<1e-6)throw Error('Unstable perspective');
 const dist=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]),w=Math.max(dist(a,b),dist(c,d)),t=Math.max(dist(a,d),dist(b,c)),scale=Math.min(1,2047/Math.max(w,t)),ow=Math.max(2,Math.round(w*scale)+1),oh=Math.max(2,Math.round(t*scale)+1),out=new Uint8ClampedArray(ow*oh*4);
 for(let y=0;y<oh;y++)for(let x=0;x<ow;x++){const u=x/(ow-1),v=y/(oh-1),z=1+g*u+h*v,sx=Math.max(0,Math.min(width-1,((b[0]*(1+g)-a[0])*u+(d[0]*(1+h)-a[0])*v+a[0])/z)),sy=Math.max(0,Math.min(height-1,((b[1]*(1+g)-a[1])*u+(d[1]*(1+h)-a[1])*v+a[1])/z)),ix=Math.floor(sx),iy=Math.floor(sy),jx=Math.min(width-1,ix+1),jy=Math.min(height-1,iy+1),fx=sx-ix,fy=sy-iy,k=(y*ow+x)*4;for(let ch=0;ch<4;ch++)out[k+ch]=(data[(iy*width+ix)*4+ch]*(1-fx)+data[(iy*width+jx)*4+ch]*fx)*(1-fy)+(data[(jy*width+ix)*4+ch]*(1-fx)+data[(jy*width+jx)*4+ch]*fx)*fy;}
 return {width:ow,height:oh,data:out};
}
root.BILVIONOCRPERSPECTIVE={rectify};})(globalThis);
