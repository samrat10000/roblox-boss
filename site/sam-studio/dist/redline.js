// A01. Landmarks in lineup pixels, depth toward camera. UVs stay fixed during motion.
const redlineHeads=new Map()
function redlineHead(s,pose,slots){
 if(!redlineHeads.has(pose))redlineHeads.set(pose,redline(s,pose).filter(p=>slots.includes(p.slot)))
 return redlineHeads.get(pose)
}
function redline(s,pose){
 const out=[],tau=2*Math.PI,unit=6.32
 const dark='#1f1c26',red='#642b34',tan='#cf906d',steel='#ada3a0'
 let arm=0
 function surface(slot,col,rings,uv){
  const n=rings[0].length,xyz=rings.flat(),faces=[]
  for(let i=0;i<xyz.length-n;i++){
   const j=i%n===n-1?i-n+1:i+1
   faces.push([i,j,i+n],[j,j+n,i+n])
  }
  const m=xyz.length-n
  for(let i=1;i<n-1;i++)faces.push([0,i+1,i],[m,m+i,m+i+1])
  const a=arm*(pose===1?.86:pose===2?(arm>0?2.07:.06):0),cx=arm*70
  const pts=xyz.map(([x,y,z])=>{
   const u=x-172-cx,v=334-y
   return [(cx+u*Math.cos(a)-v*Math.sin(a))/unit,(414+u*Math.sin(a)+v*Math.cos(a))/unit,z/unit]
  })
  // Split UVs at the side seam so the back never interpolates across the face.
  let map=uv&&xyz.map(([x,y,z],i)=>{
   // Reduce the projection near the tangent. The outer seam uses the garment fabric.
   if(uv?.back && (i%n===0||i%n===n/2))return uv.back(x,y,z,i%n/n)
   if(uv===sleeveMap&&Math.sin(tau*i/n)<.41)return [132+10*Math.cos(tau*i/n),352+(y-313)*.27]
   return uv(x,y,z,1,i%n/n)
  })
  if(uv?.back){
   const copies=new Map()
   for(let face of faces){
    if(!face.some(i=>i%n>n/2)||face.every(i=>i<n||i>=m)&&face.some(i=>i%n<n/2))continue
    for(let k=0;k<3;k++){
     const i=face[k]
     if(!copies.has(i)){
      copies.set(i,pts.length)
      pts.push(pts[i].slice())
      map.push(uv.back(...xyz[i],i%n/n))
     }
     face[k]=copies.get(i)
    }
   }
  }
  out.push({slot,id:s[slot],col,rgb:parseInt(col.slice(1),16),pts,faces,arm,portrait:true,uv:map})
 }
 // Rows describe height, centre, lateral and depth radii and depth offset.
 const signed=(x,e)=>Math.sign(x)*Math.abs(x)**e
 function loft(slot,col,rows,uv,exp=.5,n=24){
  surface(slot,col,rows.map(([y,x,w,d,z=0])=>Array.from({length:n},(_,i)=>{
   const a=tau*i/n
   return [x+w*signed(Math.cos(a),exp),y,z+d*signed(Math.sin(a),exp)]
  })),uv)
 }
 const front=(x,y)=>[x,y]
 const wrap=(u,v,w,h)=>Object.assign((x,y)=>[x,y],{back:(x,y,z,t)=>[u+w*(.5+.5*Math.cos(t*tau)),v+h*(.5+.5*Math.cos(y*.026))]})
 // Swept sections perpendicular to a smooth centreline, with tapered ends.
 function sweep(slot,col,path,uv,depth=.75,n=8,steps=3){
  const points=[]
  for(let i=0;i<path.length-1;i++)for(let j=0;j<steps;j++){
   const t=j/steps
   points.push(path[i].map((b,k)=>{
    const a=(path[i-1]||path[i])[k],c=path[i+1][k],d=(path[i+2]||path[i+1])[k]
    return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*b-3*c+d-a)))
   }))
  }
  points.push(path.at(-1))
  surface(slot,col,points.map(([x,y,z,r],i)=>{
   const a=points[i-1]||points[i],b=points[i+1]||points[i],theta=Math.atan2(a[0]-b[0],b[1]-a[1])
   return Array.from({length:n},(_,j)=>{
    const u=Math.max(.18,r)*Math.cos(tau*j/n)
    return [x+Math.cos(theta)*u,y+Math.sin(theta)*u,z+depth*Math.max(.18,r)*Math.sin(tau*j/n)]
   })
  }),uv)
 }
 const line=(slot,col,p,r)=>sweep(slot,col,p.map(v=>[...v,r]),null,1,6,2)
 const coat=wrap(122,350,24,55),jean=wrap(196,534,40,154)
 jean.back=(x,y,z,t)=>[216+29*Math.cos(t*tau),527+(y-470)*.76]
 coat.back=(x,y,z,t)=>[128+17*Math.cos(t*tau),350+(y-290)*.29]
 const sleeveMap=wrap(124,350,18,51)
 sleeveMap.back=(x,y,z,t)=>[130+13*Math.cos(t*tau),350+(y-313)*.32]
 const hairMap=(x,y,z)=>z>26?[x,y]:[133+13*Math.cos(x*.12+z*.025),182+9*Math.sin(y*.049)]
 loft('torso',tan,[[260,172,33,34],[328,172,33,34]],wrap(164,269,16,8))
 loft('top',dark,[[297,172,29,30],[312,172,60,39],[462,172,64,42],[483,172,64,39]],wrap(165,363,14,80))
 loft('outer',red,[[290,172,39,18,-24],[312,172,65,26,-24],[442,172,72,26,-24],[488,172,70,21,-24]],(x,y)=>[131+12*Math.cos(x/24),346+(y-290)*.28])
 for(const side of [-1,1]){
  const X=u=>172+side*u
  const rows=list=>list.map(([y,u,...rest])=>[y,X(u),...rest])
  loft('shoes',dark,rows([[691,54,39,54,8],[717,54,46,65,11],[730,54,47,67,11],[744,54,46,66,11],[748,54,43,63,11]]),wrap(200,733,54,10),.44)
  loft('bottoms',dark,rows([[470,36,36,41],[499,37,37,45],[524,40,38,46],[565,44,40,47],[635,50,46,51],[680,54,52,55],[691,54,51,56],[705,54,50,53],[714,54,51,55],[731,54,50,53]]),jean,.52,40)
  for(const y of [706,716])line('bottoms','#8a735e',[[X(103),y,0],[X(98),y,-40],[X(80),y,-53],[X(32),y,-54],[X(8),y,-38]],.8)
  line('bottoms','#494047',[[X(74),493,0],[X(86),571,0],[X(107),681,0],[X(105),728,0]],1.2)
  line('bottoms','#806451',[[X(13),503,-43],[X(59),504,-44],[X(60),537,-42],[X(40),544,-46],[X(15),535,-44],[X(13),503,-43]],.9)
  loft('outer',red,rows([[289,32,6,26,7],[309,47,24,42,6],[323,48,34,47,5],[387,42,27,46,5],[437,45,30,47,6],[462,46,32,51,6],[470,47,30,47,6],[487,48,28,45,5]]),coat,.46)
  const zip=rows([[305,24,2,2,48],[337,15,2,2,53],[400,15,2,2,53],[458,19,2,2,58],[488,23,2,2,52]])
  loft('outer',steel,zip,front,.5,8)
  line('outer',steel,[[X(23)-2,484,54],[X(23)-3,495,55],[X(23)+2,496,55],[X(23)+2,484,54]],1)
  arm=side
  loft('hands',tan,rows([[473,101,18,19],[501,101,18,21],[510,101,16,19],[513,101,13,16]]),wrap(260,492,21,12),.45)
  loft('outer',red,rows([[313,69,6,12],[322,73,14,23],[336,76,17,28],[377,84,21,30],[417,93,24,32],[444,98,29,34],[457,100,31,35],[467,100,28,30],[472,100,22,26],[485,100,23,26]]),sleeveMap,.78,40)
  for(let j=0;j<14;j++){
   const t=Math.PI*j/14
   line('outer','#48222c',[[X(100)+22*Math.cos(t),471,-26*Math.sin(t)],[X(100)+24*Math.cos(t),485,-26*Math.sin(t)]],.85)
  }
  arm=0
 }
 for(let h of [319,335]){
  const path=[]
  for(let i=-12;i<=12;i++)path.push([172+i*1.8,h-12*(i/12)**2,46+3*Math.cos(i*.6),1.35])
  sweep('neck',steel,path,front,1,6,1)
 }
 for(const x of [170,175])line('neck',steel,[[x,335,47],[x,353,48]],.85)
 line('belt','#766559',[[139,484,44],[139,493,55]],2)
 const ring=(x,y,r,z)=>line('belt',steel,Array.from({length:17},(_,i)=>[x+r*Math.cos(tau*i/16),y+r*Math.sin(tau*i/16),z]),1.2)
 ring(139,499,8,54);ring(135,516,6,55)
 for(const [x,end,y,c] of [[136,130,552,steel],[141,145,548,'#c29e78']]){
  sweep('belt',c,[[x,514,57,3],[x,523,57,6],[x,530,57,3],[end,y,57,2]],front)
 }
 loft('head',tan,[[169,172,48,48],[188,172,61,57],[211,172,65,60],[262,172,63,60],[277,172,55,55],[284,172,41,47]],(x,y,z)=>z>38?[x,y]:[170+6*Math.sin(x),271+4*Math.sin(y)],.48)
 for(const i of [-1,1]){
  let X=u=>172+i*u
  for(const [slot,y,w,h] of [['eyes',245,15,7],['brows',227,14,4]]){
   loft(slot,dark,[[y-h,X(23),w-3,1,60],[y,X(23),w,2,60],[y+h,X(23),w-3,1,60]],front)
  }
  const frame=[[5,240],[12,237],[42,237],[45,241],[41,254],[32,256],[14,255],[7,251],[5,240],[12,237]]
  sweep('glasses','#79242a',frame.map(([u,y])=>[X(u),y,66-u*.05,1.9]),front,1,8)
  line('glasses','#572028',[[X(44),240,63],[X(58),240,54],[X(64),240,21],[X(64),244,5]],1.6)
 }
 line('glasses','#6f2528',[[166,244,66],[172,242,67],[178,244,66]],1.6)
 sweep('mouth',dark,[[166,270,60,1],[172,268,61,1],[179,270,60,1]],front)
 loft('hair',dark,[[143,170,16,25],[153,171,50,49],[179,172,69,67],[201,172,76,64],[231,172,76,36,-30],[271,172,64,31,-34],[306,172,52,22,-38]],hairMap,.83)
 // Layered wolf cut. Each clump has its own curved volume and silhouette.
 const curl=(path,d=.75)=>sweep('hair',dark,path,path[0][2]<30?
  (x,y,z,f,t)=>[130+12*Math.cos(t*tau),181+9*Math.sin(y*.031+Math.cos(t*tau))]:
  (x,y,z)=>z<30?hairMap(x,y,z):[x,y],d,9,4)
 for(let i of [-1,1]){
  const mirror=p=>p.map(([u,y,z,r])=>[172+i*u,y,z,r])
  for(let j=0;j<7;j++){
   const u=j*10
   curl(mirror([[u*.26,156,-35,9],[u*.86,184,-67+j*3,16],[u,228,-71+j*3,15],[u*.95,273,-67+j*2,13],[u*.95,305-j*3+4*Math.sin(j*2),-58,8],[u+13,314-j*3,-62,.4]]))
  }
  for(let j=0;j<5;j++){
   const z=24-j*14
   curl(mirror([[47,173,z-6,9],[68,199,z,13],[67,233,z,11],[60,263,z-4,9],[60,277+j*5,z-7,5],[68,274+j*5,z-9,.4]]))
  }
  for(let j=0;j<4;j++){
   curl(mirror([[51,182,24-j*13,13],[65,224,20-j*14,15],[56,267,26-j*11,10],[57,283+j*6,25-j*11,6],[66+j*2,280+j*7,26-j*11,.4]]))
   curl(mirror([[61-j*3,214,46+j*3,7],[60-j*4,251,47+j*4,9],[46-j*3,292,48+j*4,10],[53-j*4,313+j*3,53+j*3,6],[61-j*5,311+j*6,52+j*3,.4]]))
  }
  for(let j=0;j<6;j++){
   const y=[168,193,214,231,246,264][j]+i*4,u=[74,93,96,92,81,64][j]
   curl(mirror([[i*-12,171+j*4,54,9],[27,154+j*12,62,14],[u-23,y-1,54,12-j*.65],[u-7,y+4,41,5],[u,y-3,34,.35]]))
  }
 }
 curl([[157,169,65,5],[157,144,53,6],[170,131,39,3],[183,130,32,2],[191,137,30,.3]])
 curl([[154,171,66,4],[139,159,67,5],[117,157,51,2],[116,146,43,.3]])
 curl([[157,175,64,7],[174,185,74,11],[180,212,75,10],[174,235,73,5],[163,245,71,.25]])
 curl([[157,176,66,6],[143,195,71,9],[132,223,69,5],[126,245,65,.3]])
 return out
}
