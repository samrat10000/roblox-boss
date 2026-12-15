import * as T from 'three'
// Orthographic triangle fallback for devices without hardware acceleration.
export function fallback(canvas){
 const ctx=canvas.getContext('2d'),cache=new Map(),m=new T.Matrix4(),vp=new T.Matrix4()
 return (scene,cam)=>{
 const w=canvas.width=canvas.clientWidth,h=canvas.height=canvas.clientHeight
 const image=ctx.createImageData(w,h),buf=image.data,z=new Float32Array(w*h).fill(99)
 scene.updateMatrixWorld();cam.updateMatrixWorld();vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
 scene.traverseVisible(o=>{
 if(!o.isMesh)return
 const g=o.geometry,mat=o.material,P=g.attributes.position,uv=g.attributes.uv,I=g.index
 const a=m.multiplyMatrices(vp,o.matrixWorld).elements,pts=new Float32Array(P.count*3)
 for(let i=0;i<P.count;i++){
 const x=P.getX(i),y=P.getY(i),v=P.getZ(i)
 pts[3*i]=(1+a[0]*x+a[4]*y+a[8]*v+a[12])*w/2
 pts[3*i+1]=(1-a[1]*x-a[5]*y-a[9]*v-a[13])*h/2
 pts[3*i+2]=a[2]*x+a[6]*y+a[10]*v+a[14]
 }
 let tex=mat.map?.image
 if(tex&&!cache.has(tex)){let c=document.createElement('canvas');c.width=tex.width;c.height=tex.height;let q=c.getContext('2d');q.drawImage(tex,0,0);cache.set(tex,q.getImageData(0,0,c.width,c.height).data)}
 const pix=cache.get(tex),rgb=mat.color.clone().convertLinearToSRGB().toArray().map(x=>x*255),em=mat.emissive?.getHex()>0
 for(let i=0;i<(I?I.count:P.count);i+=3){
 let A=I?I.getX(i):i,B=I?I.getX(i+1):i+1,C=I?I.getX(i+2):i+2
 let x=pts[A*3],y=pts[A*3+1],d=pts[A*3+2],u=pts[B*3]-x,v=pts[B*3+1]-y,l=pts[B*3+2]-d,r=pts[C*3]-x,s=pts[C*3+1]-y,t=pts[C*3+2]-d,D=u*s-v*r
 if(Math.abs(D)<.0001)continue
 let low=Math.max(0,Math.ceil(y+Math.min(0,v,s))),high=Math.min(h-1,y+Math.max(0,v,s))
 let left=Math.max(0,Math.ceil(x+Math.min(0,u,r))),right=Math.min(w-1,x+Math.max(0,u,r))
 let cx=(v*t-l*s)*w*12/cam.right,cy=(l*r-u*t)*w*12/cam.right
 let light=em?1.17:.69+.37*Math.max(0,Math.sign(D)*(-cx*.36-cy*.5+D*.72)/Math.hypot(cx,cy,D))
 for(let Y=low;Y<=high;Y++)for(let X=left;X<=right;X++){
 let b=((X-x)*s-(Y-y)*r)/D,c=((Y-y)*u-(X-x)*v)/D,f=1-b-c
 if(b<0||c<0||f<0)continue
 let p=Y*w+X,q=d+b*l+c*t
 if(z[p]<=q)continue
 let idx=0
 if(tex){
 let U=uv.getX(A)*f+uv.getX(B)*b+uv.getX(C)*c,V=uv.getY(A)*f+uv.getY(B)*b+uv.getY(C)*c
 idx=4*(Math.min(tex.width-1,Math.max(0,U*tex.width|0))+Math.min(tex.height-1,Math.max(0,V*tex.height|0))*tex.width)
 if(pix[idx+3]<64)continue
 }
 z[p]=q
 for(let k=0;k<3;k++)buf[4*p+k]=light*(tex?pix[idx+k]:rgb[k])
 buf[4*p+3]=255
 }
 }
 })
 ctx.putImageData(image,0,0)
 }
}
