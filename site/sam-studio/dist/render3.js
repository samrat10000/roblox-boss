// Orthographic software rasterizer. Shared by live preview and downloadable plates.
function raster(mesh,w,h,yaw=0,pitch=0,zoom=false){
 const rgba=new Uint8ClampedArray(w*h*4),depth=new Float32Array(w*h).fill(-1e5)
 const detail=mesh.some(p=>p.detailed),grain=detail?new Uint8Array(w*h):null
 const spread=mesh.some(p=>p.slot==='hands'&&p.pts.some(v=>Math.abs(v[0])>32))
 const portrait=mesh[0]?.portrait,redlineFit=mesh[0]?.uv&&mesh[0].slot==='torso',scale=Math.min(h/(zoom?(portrait?34:55):redlineFit?108.5:portrait?107:116),w/(zoom?(portrait?34:55):spread?105:portrait?49:86)),cx=Math.cos(yaw),sx=Math.sin(yaw),cy=Math.cos(pitch),sy=Math.sin(pitch)
 const project=([x,y,z])=>{
  y-=zoom?(portrait?84:75):redlineFit?48.45:49
  let X=cx*x+sx*z,Z=cx*z-sx*x
  return [w*.5+scale*X,h*.5-scale*(cy*y-sy*Z),sy*y+cy*Z]
 }
 for(let part of mesh){
  const tex=part.atlas?portraitAtlases[part.atlas].rgb:part.haze?hazeRGB:redlineRGB
  const strength=part.detailed?({bottoms:23,outer:10,hair:19,headwear:13,top:10}[part.slot]||0):0
  const pts=part.pts.map(project),r=part.rgb>>16,g=part.rgb>>8&255,b=part.rgb&255
  for(const [ia,ib,ic] of part.faces){
   const uv=part.uv,A=uv?.[ia],Buv=uv?.[ib],Cuv=uv?.[ic]
   const a=pts[ia],B=pts[ib],C=pts[ic]
   const x=B[0]-a[0],y=B[1]-a[1],z=B[2]-a[2],u=C[0]-a[0],v=C[1]-a[1],q=C[2]-a[2],den=x*v-y*u
   if(den>=-1e-7)continue
   let nx=(y*q-z*v)*scale,ny=(x*q-z*u)*scale,nz=-den
   const len=Math.hypot(nx,ny,nz)
   nx/=len;ny/=len;nz/=len
   const light=(part.detailed?.61:.66)+.43*Math.max(0,-.47*nx+.63*ny+.61*nz)+.1*ny+.07*nx
   const rim=(part.detailed?8:15)*Math.pow(1-nz,3)+(part.detailed?12:18)*Math.pow(Math.max(0,-.26*nx+.31*ny+.914*nz),22)
   const red=r*light+rim,green=g*light+rim,blue=b*light+rim+4
   let l=Math.max(0,Math.ceil(Math.min(a[0],B[0],C[0]))),t=Math.max(0,Math.ceil(Math.min(a[1],B[1],C[1]))),right=Math.min(w-1,Math.floor(Math.max(a[0],B[0],C[0]))),bottom=Math.min(h-1,Math.floor(Math.max(a[1],B[1],C[1])))
   for(let Y=t;Y<=bottom;Y++)for(let X=l;X<=right;X++){
    const i=((X-a[0])*v-(Y-a[1])*u)/den,j=((Y-a[1])*x-(X-a[0])*y)/den
    if(i<-.000001||j<-.000001||i+j>1.000001)continue
    const d=a[2]+i*z+j*q,n=Y*w+X
    if(d<=depth[n])continue
    if(uv){
     const U=A[0]+i*(Buv[0]-A[0])+j*(Cuv[0]-A[0]),V=A[1]+i*(Buv[1]-A[1])+j*(Cuv[1]-A[1])
     const u0=Math.floor(U),v0=Math.floor(V),du=U-u0,dv=V-v0
     const pixel=(u0+320*v0)*3
     const shade=.67+.33*nz+.15*ny-.1*nx
     depth[n]=d
     for(let k=0;k<3;k++){
      const a=pixel+k,b=a+960
      const top=tex.charCodeAt(a)*(1-du)+tex.charCodeAt(a+3)*du
      const bottom=tex.charCodeAt(b)*(1-du)+tex.charCodeAt(b+3)*du
      rgba[n*4+k]=(top*(1-dv)+bottom*dv)*shade
     }
     rgba[n*4+3]=255
     continue
    }
    if(detail)grain[n]=strength;depth[n]=d;rgba[n*4]=red;rgba[n*4+1]=green;rgba[n*4+2]=blue;rgba[n*4+3]=255
   }
  }
 }
 // Short-range contact shadows at layered garments and overlapping locks.
 if(redlineFit){
  const step=Math.max(1,Math.round(scale*.39))
  for(let y=step*3;y<h-step;y++)for(let x=step*2;x<w-step*2;x++){
   const p=y*w+x
   if(depth[p]<-1e4)continue
   let occ=0
   for(const o of [-step,step,-w*step,w*step,(-2*w-2)*step,(-2*w+2)*step,-3*w*step]){
    const delta=(depth[p+o]-depth[p])/scale
    if(delta>.42&&delta<8)occ+=Math.min(1,(delta-.42)*.8)*(1-delta/10)
   }
   for(let k=0;k<3;k++)rgba[p*4+k]*=1-.067*occ
  }
 }
 if(detail){
  const m=Math.max(1,Math.round(scale*.65))
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const p=y*w+x,d=depth[p]
   if(d<-1e4)continue
   let shadow=0
   for(let offset of [-m,m,-m*w,m*w,-m*w*3,-m*w*5]){
    const dz=(depth[p+offset]-d)/scale
    if(dz>.32&&dz<14)shadow+=Math.min(1,dz*.8)
   }
   let seed=Math.imul((x+7919*y)^1723,0x45d9f3b)
   seed=Math.imul(seed^(seed>>>16),0x45d9f3b)
   let fiber=grain[p]*(seed/4294967296+.15*Math.sin(x*2+y*1.2))
   if(grain[p]===23){
    const {sin,cos}=Math,u=x/scale,v=y/scale
    fiber+=5*sin(u*.8+v*.93+2*sin(v*.55))+3*sin(3*u+cos(v*.84))+4*cos(v*2.1+sin(u*.8))
   }
   for(let k=0;k<3;k++)rgba[p*4+k]=rgba[p*4+k]*(1-.070*shadow)+fiber
  }
 }
 return rgba
}
function makeOBJ(mesh){
 const textured=mesh.some(p=>p.uv),haze=mesh.some(p=>p.haze),atlas=mesh.find(p=>p.atlas)?.atlas
 const name=atlas||(haze?'Haze':'Redline'),height=atlas?portraitAtlases[atlas].height:haze?1024:1344
 let offset=1,body=['# AvatarKit study | Y up | not rigged','mtllib study.mtl'],mtl=new Map()
 for(const p of mesh){
  let mat=p.uv?name:'m'+p.col.slice(1)
  mtl.set(mat,'newmtl '+mat+'\nKd '+[p.rgb>>16,p.rgb>>8&255,p.rgb&255].map(x=>(x/255).toFixed(4)).join(' '))
  if(p.uv)mtl.set(mat,'newmtl '+name+'\nKd 1 1 1\nmap_Kd '+name+'.png')
  body.push('g '+p.id,'usemtl '+mat)
  for(const v of p.pts)body.push('v '+v.map(x=>(x/100).toFixed(6)).join(' '))
  if(textured)for(let i=0;i<p.pts.length;i++){
   const [u,v]=p.uv?.[i]||[0,0]
   body.push('vt '+((u+.5)/320).toFixed(6)+' '+(1-(v+.5)/height).toFixed(6))
  }
  for(const f of p.faces)body.push('f '+f.map(x=>p.uv?(x+offset)+'/'+(x+offset):x+offset).join(' '))
  offset+=p.pts.length
 }
 return {...(mtl.has(name)?{[name+'.png']:Uint8Array.from(atob(atlas?portraitAtlases[atlas].png:haze?hazePNG:redlinePNG),x=>x.charCodeAt(0))}:{}),'study.obj':body.join('\n'),'study.mtl':[...mtl.values()].join('\n\n')}
}
