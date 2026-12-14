// A01 and A03. Landmarks in lineup pixels, depth toward camera. UVs stay fixed during motion.
const redlineHeads=new Map()
function redlineHead(s,pose,slots){
 const id=s.portraitFit+pose
 if(!redlineHeads.has(id))redlineHeads.set(id,redline(s,pose).filter(p=>slots.includes(p.slot)))
 return redlineHeads.get(id)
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
   if(uv?.back && !uv.keepEdge && uv!==jean && (i%n===0||i%n===n/2))return uv.back(x,y,z,i%n/n)

   return uv(x,y,z,1,i%n/n)
  })
  if(uv?.back){
   const copies=new Map()
   for(let face of faces){
    const sidePanel=(uv===jean||uv.side)&&face.every(i=>Math.abs(Math.cos(tau*i/n))>.78)&&face.every(i=>i>=n&&i<m)
    if(!sidePanel&&(!face.some(i=>i%n>n/2)||face.every(i=>i<n||i>=m)&&face.some(i=>i%n<n/2)))continue
    for(let k=0;k<3;k++){
     const i=face[k]
     const key=sidePanel?i+xyz.length:i
     if(!copies.has(key)){
      copies.set(key,pts.length)
      pts.push(pts[i].slice())
      const [,y,z]=xyz[i]
      map.push(sidePanel?(uv.side?uv.side(...xyz[i]):[18+z*.35,y]):uv.back(...xyz[i],i%n/n))
     }
     face[k]=copies.get(key)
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
 const coat=wrap(122,350,24,55),jean=(x,y)=>[x,y]
 jean.back=(x,y,z,t)=>[220+(y<560?23:34)*Math.cos(t*tau),y<560?526+(y-470)*.48:569+(y-560)*.93]
 coat.back=(x,y,z,t)=>[128+17*Math.cos(t*tau),350+(y-290)*.29]
 const sleeveMap=(x,y,z,f,t)=>[207+103*Math.cos(t*tau)*arm,3+114*(y-313)/172]
 if(s.portraitFit==='A03'){
  hazeStudy({loft,sweep,line,wave,surface,front,wrap,pose,out,setArm:side=>{arm=side}})
  for(const part of out)part.haze=true
  return out
 }
 const study={A04:['Clover',typeof cloverStudy!=='undefined'&&cloverStudy],A06:['Echo',typeof echoStudy!=='undefined'&&echoStudy]}[s.portraitFit]
 if(study?.[1]&&typeof portraitAtlases!=='undefined'&&portraitAtlases[study[0]]){
  study[1]({loft,sweep,line,wave,surface,front,wrap,pose,out,setArm:side=>{arm=side}})
  for(const part of out)part.atlas=study[0]
  return out
 }
 const hairMap=(x,y,z)=>z>26&&y<282?[x,y]:[133+13*Math.cos(x*.12+z*.025),182+9*Math.sin(y*.049)]
 loft('torso',tan,[[260,172,33,34],[328,172,33,34]],(x,y)=>[43+(x-172),792+(y-260)])
 const hooded=s.outer==='outer.black_hooded_jacket'
 if(hooded){
  const shell='#202024',trim='#111114',wine='#762b33'
  const uv=(x,y)=>[160+(x-172)/.98,1071+(y-294)/.87]
  const nylon=(x,y,z)=>[212+12*Math.sin(x*.041+z*.015),1188+21*Math.sin(y*.041)]
  const panel=Object.assign((x,y)=>uv(x,y),{back:nylon,keepEdge:true})
  const fleece=(x,y,z)=>[163+5*Math.cos(x*.04+z*.03),1270+8*Math.sin(y*.05)]
  // Inner sweatshirt, back yoke and the folded, lined hood.
  loft('top',trim,[[284,172,30,33],[303,172,60,40],[414,172,66,44],[464,172,72,44],[481,172,74,49],[489,172,73,48],[496,172,70,46]],panel,.42,36)
  loft('outer',shell,[[289,172,46,20,-23],[307,172,76,29,-23],[341,172,81,30,-24],[398,172,77,27,-24],[440,172,83,31,-24],[459,172,80,32,-23],[478,172,76,26,-23]],nylon,.53)
  loft('outer',trim,[[464,172,80,30,-24],[469,172,79,31,-24],[482,172,76,29,-24]],fleece)
  loft('outer',shell,[[256,172,45,17,-47],[270,172,59,26,-46],[303,172,63,28,-50],[327,172,56,27,-58],[351,172,42,21,-62],[365,172,19,12,-58],[368,172,6,7,-54]],nylon,.78,32)
  line('outer','#39383b',[[172,271,-69],[172,311,-80],[172,335,-85],[172,357,-79],[172,366,-66]],1)
  for(const side of [-1,1]){
   const X=u=>172+side*u
   const rows=list=>list.map(([y,u,...rest])=>[y,X(u),...rest])
   loft('outer',shell,rows([[268,53,8,19,-7],[281,55,14,35,2],[301,51,18,45,4],[326,34,13,24,31],[348,19,5,12,45]]),panel,.65)
   loft('outer',shell,rows([[295,49,9,22],[303,52,22,42],[317,51,34,49,3],[334,46,36,50,4],[377,45,36,51,4],[407,45,35,52,4],[428,48,37,55,4],[451,49,38,57,4],[463,48,37,54,4],[477,47,35,49,4],[484,47,34,47,4]]),panel,.4,32)
   // Forward pocket volume with an angled opening, raised webbing and zipper tape.
   loft('outer',shell,rows([[409,64,10,5,50],[418,56,22,8,51],[431,50,30,11,52],[451,51,33,12,51],[463,50,31,8,51],[470,50,26,4,50]]),panel,.52)
   sweep('outer',trim,[[X(76),410,56,1],[X(55),419,60,1.3],[X(35),429,62,1]],uv)
   for(let j=0;j<4;j++){
    const u=34+j*11
    loft('outer',shell,rows([[329,u,5,1,53],[332,u,5.3,3,54],[345,u,5,3,54],[347,u,5,1,53]]),uv,.4,10)
   }
   const zip=side<0?[[331,10],[363,10],[409,13],[451,17],[483,21]]:[[331,13],[363,14],[409,15],[451,20],[481,24]]
   sweep('outer',trim,zip.map(([y,u])=>[X(u),y,56,1.6]),uv)
   line('outer','#555257',zip.map(([y,u])=>[X(u),y,57]),.42)
   line('outer','#414043',[[X(71),343,-49],[X(55),348,-53],[X(33),348,-55]],.9)
   if(side===1){
    loft('outer',wine,rows([[337,23,5,1,56],[345,23,6,2,56],[381,25,6,2,57],[411,27,6,1,57]]),uv,.4,12)
    line('outer','#9e9b98',[[X(18),368,59],[X(39),360,58],[X(54),352,57],[X(72),346,54]],.64)
   }
   arm=side
   // Relaxed elbows curve toward the pocket mouths. Posed arms extend out.
   const sleeve=pose?[[353,88,19,25],[378,95,21,27],[397,98,25,30],[414,99,23,27],[435,100,24,29],[451,101,22,25],[461,101,19,23],[477,101,18,22]]:
    [[356,88,18,25],[379,96,20,28],[390,100,25,30],[397,100,24,27],[404,99,23,31],[412,99,20,29,3],[419,98,22,31,9],[426,97,20,32,15],[436,93,23,31,23],[446,90,22,29,28],[455,86,19,24,30],[460,84,12,16,30]]
   const sleeveUV=(x,y,z,f,t)=>{
    const edge=side*Math.cos(t*tau)
    const u=Math.abs(x-172)
    const limit= y<385?Math.min(112,81+(y-310)*.43):Math.min(117,114-(y-414)*.12)
    return uv(X(Math.min(u,limit)-Math.max(0,edge-.76)*14),pose&&y>385?385+(y-385)*.7:y)
   }
   const knit=Object.assign(sleeveUV,{keepEdge:true,back:(x,y,z,t)=>uv(X(94+9*Math.cos(t*tau)),Math.min(441,391+.72*(y-380)+3*Math.sin(t*tau)))})
   const shellUV=Object.assign((x,y,z,f,t)=>{
    const edge=side*Math.cos(t*tau)
    const centre=76+.34*(y-310)
    return uv(X(centre+(5+.1*(y-310))*edge),Math.min(368,y))
   },{keepEdge:true,back:nylon})
   loft('outer',trim,rows(sleeve),knit,.75,32)
   loft('outer',shell,rows([[310,78,6,15],[318,81,11,24],[333,86,16,29],[354,92,19,32],[371,97,22,34],[380,99,23,35],[384,100,24,34]]),shellUV,.66,32)
   loft('outer',wine,rows([[381,100,24,35],[384,100,25,35],[385,100,24,34]]),null,.74,32)
   // Angle the shell hem down toward the outside of each elbow.
   for(const p of out.slice(-2))for(const v of p.pts){
    const y=748-v[1]*unit
    if(!pose&&y>366)v[1]+=(106-side*v[0]*unit)*.24*Math.min(1,(y-366)/14)/unit
   }
   if(pose)loft('hands',tan,rows([[470,101,18,20],[493,101,18,21],[501,101,17,19],[505,101,13,16]]),wrap(260,492,21,12),.45)
   else loft('hands',tan,rows([[431,76,10,9,33],[450,74,11,10,33]]),null)
   arm=0
  }
  for(const i of [-1,1])line('neck','#494749',[[172+i*16,295,44],[170+i*9,337,48],[168,374,50]],.68)
  sweep('neck','#888487',[[168,373,51,2],[168,379,51,3],[165,413,52,2],[164,448,52,.9]],uv)
 }else{
 loft('top',dark,[[297,172,29,30],[312,172,60,39],[462,172,64,42],[483,172,64,39]],wrap(165,363,14,80))
 loft('outer',red,[[290,172,39,18,-24],[312,172,65,26,-24],[339,172,69,28,-24],[394,172,67,25,-24],[420,172,69,28,-24],[442,172,72,26,-24],[462,172,76,32,-24],[470,172,74,29,-24],[486,172,71,23,-24]],(x,y)=>[130+14*Math.cos(x/24),346+(y-290)*.28])
 loft('outer',red,[[468,172,73,26,-24],[472,172,72,27,-24],[485,172,73,26,-24],[488,172,70,24,-24]],(x,y)=>[123+14*Math.sin(x*.105),472+(y-468)*.65])
 line('outer','#4b222e',[[105,353,-46],[125,354,-50],[172,358,-52],[219,354,-50],[239,353,-46]],1.15)
 for(const side of [-1,1]){
  const X=u=>172+side*u
  const rows=list=>list.map(([y,u,...rest])=>[y,X(u),...rest])
  loft('outer',red,rows([[289,32,6,26,7],[309,47,24,42,6],[323,48,34,47,5],[387,42,27,46,5],[437,45,30,47,6],[462,46,32,51,6],[470,47,30,47,6],[487,48,28,45,5]]),coat,.46)
  const zip=rows([[305,24,2,2,48],[337,15,2,2,53],[400,15,2,2,53],[458,19,2,2,58],[488,23,2,2,52]])
  loft('outer',steel,zip,front,.5,8)
  line('outer',steel,[[X(23)-2,484,54],[X(23)-3,495,55],[X(23)+2,496,55],[X(23)+2,484,54]],1)
  arm=side
  loft('hands',tan,rows([[473,101,18,19],[501,101,18.5,21],[508,101,18,20],[512,101,16,18],[514,101,13,16]]),wrap(260,492,21,12),.45)
  loft('outer',red,rows([[313,69,6,12],[322,73,14,23],[336,76,17,28],[377,84,21,30],[411,92,24,32],[417,93,24,33],[425,95,24,30],[437,98,28,35],[444,99,28,33],[455,100,31,36],[462,100,30,34],[467,100,28,30],[471,100,22,25],[475,100,23,26],[485,100,23,26],[487,100,22,25]]),sleeveMap,.78,40)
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
 }
 for(const side of [-1,1]){
  const X=u=>172+side*u
  const rows=list=>list.map(([y,u,...rest])=>[y,X(u),...rest])
  loft('shoes',dark,rows([[691,54,39,54,8],[717,54,46,65,11],[730,54,47,67,11],[744,54,46,66,11],[748,54,43,63,11]]),wrap(200,733,54,10),.44)
  loft('shoes','#1a171e',rows([[730,54,46,66,11],[733,54,47,67,11],[744,54,47,67,11],[748,54,44,64,11]]),wrap(195,735,46,7),.44)
  loft('bottoms',dark,rows([[470,36,36,41],[499,37,37.5,45],[518,39,39,46],[531,40,38,46],[565,44,40,47],[607,48,44,50],[635,50,46,51],[656,52,48,52],[672,53,51,56],[680,54,52,55],[691,54,51,56],[705,54,50,53],[714,54,51,55],[731,54,50,53]]),jean,.52,40)
  loft('bottoms',dark,rows([[501,37,23,2,-45],[505,37,24,3,-45],[532,37,23,3,-46],[540,37,13,2,-46],[544,37,2,2,-46]]),(x,y)=>[213+(x-X(37))*.86,y+45],.45,12)
  line('bottoms','#745f50',[[X(14),504,-48],[X(37),505,-49],[X(60),504,-48]],.65)
  for(const y of [706,716])line('bottoms','#8a735e',[[X(103),y,0],[X(98),y,-40],[X(80),y,-53],[X(32),y,-54],[X(8),y,-38]],.8)
  line('bottoms','#494047',[[X(74),493,0],[X(84),565,0],[X(96),635,0],[X(106),681,0],[X(104),705,0],[X(105),728,0]],1.2)
  line('bottoms','#806451',[[X(13),503,-47],[X(59),504,-48],[X(60),534,-48],[X(37),544,-49],[X(15),534,-48],[X(13),503,-47]],.65)
 }
 if(s.belt==='belt.keys'){
 line('belt','#766559',[[139,484,44],[139,493,55]],2)
 const ring=(x,y,r,z)=>line('belt',steel,Array.from({length:17},(_,i)=>[x+r*Math.cos(tau*i/16),y+r*Math.sin(tau*i/16),z]),1.2)
 ring(139,499,8,54);ring(135,516,6,55)
 for(const [x,end,y,c] of [[136,130,552,steel],[141,145,548,'#c29e78']]){
  sweep('belt',c,[[x,514,57,3],[x,523,57,6],[x,530,57,3],[end,y,57,2]],front)
 }
 }
 // Rounded block with a flat decal area. Keep features flush with the front plane.
 const skinUV=(x,y)=>[x,y+610]
 loft('head',tan,[[169,172,48,47],[188,172,60,56],[211,172,61,60],[235,172,61,60],[254,172,60,60],[266,172,59,60],[273,172,56,59],[279,172,50,56],[283,172,41,51],[284,172,36,46]],skinUV,.29,48)
 for(const i of [-1,1]){
  const X=u=>172+i*u
  const eye=(x,y)=>[x,720+y]
  loft('eyes',dark,[[239,X(23),15,.16,60.12],[244,X(23),15.4,.24,60.12],[249,X(23),14,.2,60.12],[251,X(23),11,.12,60.12]],eye,.35,24)
  sweep('brows','#2b1d20',[[X(9),231,60.4,1.2],[X(14),228,60.5,2.1],[X(26),225,60.5,2.25],[X(40),226,60.4,.65]],null,.3)
  const frame=[[5,241],[10,237],[30,236],[42,237],[44,241],[41,253],[36,256],[14,256],[8,253],[5,241],[10,237]]
  sweep('glasses','#601d22',frame.map(([u,y])=>[X(u),y,65-u*.025,1.75]),null,.92,10)
  line('glasses','#401820',[[X(44),240,64],[X(53),240,61],[X(62),241,51],[X(65),243,18],[X(64),249,5]],1.55)
  line('glasses','#9c554c',[[X(12),236.6,66.2],[X(28),235.8,65.9],[X(39),236.4,65.5]],.38)
 }
 line('glasses','#622024',[[166,244,65],[172,242,66],[178,244,65]],1.55)
 sweep('mouth','#5b3128',[[166,269.6,60.1,.42],[169,268.5,60.2,.73],[173,268.2,60.2,.8],[177,268.7,60.2,.68],[179,269.6,60.1,.28]],null,.45)
 loft('hair',dark,[[143,171,8,17],[147,171,34,42],[159,171,45,55],[179,172,69,67],[201,172,76,64],[231,172,76,36,-30],[271,172,64,31,-34],[287,172,49,16,-31]],null,.83)
 // Layered wolf cut. Each clump has its own curved volume and silhouette.
 const curl=(path,d=.75)=>sweep('hair',dark,path,path[0][2]<30?
  (x,y,z,f,t)=>[130+12*Math.cos(t*tau),181+9*Math.sin(y*.031+Math.cos(t*tau))]:
  (x,y,z)=>z<30||y>=281?hairMap(x,y,z):[x,y],d,9,4)
 // Each rear lock follows a spatial spline, with a transported cross section.
 function wave(path,phase=0){
  const unit=v=>v.map(x=>x/Math.hypot(...v))
  const cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d]
  const pts=[]
  for(let j=0;j<path.length-1;j++)for(let k=0;k<4;k++){
   const t=k/4
   pts.push(path[j].map((b,i)=>{
    const a=(path[j-1]||path[j])[i],c=path[j+1][i],d=(path[j+2]||path[j+1])[i]
    return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*b-3*c+d-a)))
   }))
  }
  pts.push(path.at(-1))
  let axis=[0,1,0]
  const n=10
  const rings=pts.map((p,j)=>{
   const a=pts[j-1]||p,b=pts[j+1]||p,T=unit(a.slice(0,3).map((v,i)=>b[i]-v))
   if(!j&&Math.abs(T[1])>.88)axis=[1,0,0]
   const B=unit(cross(axis,T))
   axis=unit(cross(T,B))
   return Array.from({length:n},(_,l)=>{
    const angle=tau*l/n,r=Math.max(.24,p[3])
    return axis.map((v,i)=>p[i]+r*(v*Math.cos(angle)+B[i]*Math.sin(angle)*.87))
   })
  })
  surface('hair',dark,rings,null)
  out.at(-1).uv=rings.flatMap((ring,j)=>ring.map((_,l)=>[47+41*Math.cos(tau*l/n),5+105*j/(pts.length-1)+4*Math.sin(phase)]))
 }
 for(let i of [-1,1]){
  const mirror=p=>p.map(([u,y,z,r])=>[172+i*u,y,z,r])
  wave(mirror([[-5,152,34,8],[17,145,14,11],[40,151,-9,13],[50,166,-35,10],[68,170,-48,.4]]))
  for(let j=0;j<3;j++){
   const u=j*18
   wave(mirror([[u*.25,160,-42,8],[u*.7,190+j*8,-71,14],[u+7,231+j*8,-79,13],[u+3,271+j*6,-74,10],[u+18,298-j*3+i*5,-69,5],[u+27,292-j*3+i*6,-73,.3]]),j)
  }
  for(let j=0;j<3;j++){
   const z=37-j*12
   wave(mirror([[54,202,z,9],[64,240,z+2,12],[56,273,z+1,10],[54,289+j*5,z-3,7],[67,298+j*5,z-7,3],[75,292+j*5,z-9,.2]]),j)
  }
  for(let j=0;j<4;j++){
   const y=193+22*j+i*4,r=[70,76,72,61][j]
   wave(mirror([[r-9,y-16,35,5],[r+1,y-2,25,6],[r+7,y+7,4,4],[r+14,y+5,-9,2],[r+18,y-5,-17,.24]]),j)
  }
  wave(mirror([[49,215,51,5],[48,241,57,5],[44,259,59,4],[38,268,60,2],[34,266,60,.24]]))
  wave(mirror([[54,230,46,6],[51,253,54,6],[49,269,52,4],[42,278,52,.3]]))
  wave(mirror([[16,153,36,9],[46,160,28,13],[65,180,17,14],[72,194,-15,13],[69,198,-44,7],[61,186,-56,.4]]),1)
  wave(mirror([[25,151,38,7],[47,159,25,12],[64,180,-7,12],[62,181,-36,8],[56,175,-55,.4]]),2)
  wave(mirror([[45,167,-25,10],[60,198,-39,14],[61,231,-41,13],[57,263,-42,9],[67,275,-37,.3]]),1)
  // Nape, curved away from the neck with different lengths.
  for(let j=0;j<6;j++){
   const u=6+j*10,y=312-3*j+7*Math.sin(j*4+i)
   wave(mirror([[u*.65,189,-48,12],[u,242,-64+j*4,16],[u-7,y-31,-67+j*3,14],[u+1,y-5,-62+j*3,7],[u+15,y-7,-66+j*2,.4]]),j)
  }
  // Swept layers turn from the crown across the cheek and around the rear.
  for(let j=0;j<6;j++){
   const y=171+j*19+3*i+4*Math.sin(j*2+i),r=[48,65,69,67,61,55][j]
   wave(mirror([[9,150+j*16,-19,9],[r*.65,y-13,-50,12],[r-5,y+4,-58,11],[r+4,y+11,-45,6],[r+17,y+3,-40,.35]]),j*1.7)
   wave(mirror([[-7,151+j*15,-24,9],[8,y-13,-59,12],[32+6*Math.sin(j*3),y+9,-73,14],[49,y+23,-65,8],[r+9,y+18,-62,.35]]),j)
   wave(mirror([[36,y-12,39,9],[r-4,y-3,25,13],[r+3,y+13,-3,12],[r+6,y+21,-29,7],[r+16,y+9,-48,.32]]),j*2)
  }
  for(let j=0;j<4;j++){
   wave(mirror([[61-j*2,214,46+j*3,7],[60-j*2,251,47+j*4,7],[47-j*2,292,48+j*4,8],[53-j*4,311+j*3,53+j*3,6],[56-j*5,309+j*7,52+j*3,.4]]))
  }
  for(let j=0;j<5;j++){
   const y=[168,193,214,231,246][j]+i*4,u=[74,93,96,92,81][j]
   curl(mirror([[i*-12,171+j*4,54,9],[27,154+j*12,62,14],[u-23,y-1,54,12-j*.65],[u-7,y+4,41,5],[u,y-3,34,.35]]))
  }
 }
 curl([[157,169,65,5],[157,144,53,6],[170,131,39,3],[183,130,32,2],[191,137,30,.3]])
 curl([[154,171,66,4],[139,159,67,5],[117,157,51,2],[116,146,43,.3]])
 curl([[157,175,64,7],[174,185,74,11],[180,212,75,10],[174,235,73,5],[163,245,71,.25]])
 curl([[157,176,66,6],[136,195,71,7],[128,223,69,4],[123,243,65,.3]])
 return out
}
