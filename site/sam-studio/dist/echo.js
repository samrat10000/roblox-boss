// A06 Echo. Pixel landmarks are relative to x = 1435 on the original lineup.
// Fit record: front only. Eyes at rows 250-266 (x 140-164 and 187-210), mouth row 281, chin row 292.
// The face sits at x = 175.5, the body at x = 172 to 174. Headphone cups x 90-118 and 228-251, rows 205-275.
// Vest 306-480 with rib hem 450-478, shirt hem 475-500, cuffs 470-495, hands 490-516, jeans hem 724, soles 748.
// Inferred: far side of the face, vest and shirt back, hair behind the cups, jeans back, shoe soles.
function echoStudy({loft,sweep,line,wave,surface,front,wrap,pose,out,setArm}){
 const skin='#e2a67d',navy='#1e2550',grey='#b9b2bb',vest='#3a2433',denim='#2b282e',sole='#1b1a1e',silver='#c4c7cf',pad='#3b3c44'
 const back=(view,reverse)=>Object.assign(view,{back:reverse,keepEdge:true})
 const tau=2*Math.PI,fx=175.5
 const jersey=y=>Math.min(989,Math.max(790,y+494))
 // Grey long-sleeve shirt: neck band and hem show around the vest. Back and sides use the plain jersey island.
 const shirt=back((x,y)=>[x,y],(x,y,z,t)=>[285+30*Math.cos(t*tau),jersey(y)])
 shirt.side=(x,y,z)=>[262+Math.min(50,Math.abs(z)*.8),jersey(y)]
 const neck=(x,y)=>[fx+(x-fx)*.6,600+286+(y-288)*.3]
 loft('torso',skin,[[280,174,19,21],[296,174,20,22],[318,173,24,26]],neck)
 loft('top',grey,[[300,173,22,24],[306,173,27,28],[314,173,34,32],[330,173,52,40],[380,173,55,42],[440,173,57,43],[476,173,59,44],[492,173,60,44],[500,173,58,42],[503,173,54,39]],shirt,.5,40)
 // Distressed vest. The back reuses the knit below the V, and keeps the rib hem at its own rows.
 const knit=y=>y>=450?y:378+(y-306)*72/144
 const vestMap=back((x,y)=>[x,y],(x,y,z,t)=>[173+44*Math.cos(t*tau),knit(y)])
 vestMap.side=(x,y)=>[x<173?150:196,knit(y)]
 loft('outer',vest,[[306,173,36,31],[312,173,50,38],[322,173,54,43],[345,173,54,45],[400,173,55,46],[440,173,57,47],[452,173,59,48],[470,173,60,48],[479,173,59,46],[483,173,56,43]],vestMap,.5,40)
 for(const i of [-1,1]){
  const X=u=>172+i*u
  const rows=list=>list.map(([y,u,...v])=>[y,X(u),...v])
  // Wide black jeans with purple seam panels on the front.
  const jeans=back((x,y)=>[x,y],(x,y,z,t)=>[47+44*Math.cos(t*tau),780+Math.max(0,Math.min(238,(y-484)*.98))])
  jeans.side=(x,y,z)=>[48+z*.5,780+Math.max(0,Math.min(238,(y-484)*.98))]
  const legs=i<0
   ?[[480,37,37,40],[500,38,38,42],[540,39,39,44],[588,44,44,46],[630,47,47,48],[690,52,51,50],[714,53,52,51],[722,53,51,50],[727,52,49,48]]
   :[[480,39,37,40],[500,40,38,42],[540,42,40,44],[588,46.5,42.5,46],[630,49,45,48],[690,53,49,50],[714,54,50,51],[722,54,49,50],[727,53,47,48]]
  loft('bottoms',denim,rows(legs),jeans,.55,40)
  loft('shoes',sole,rows([[718,53,40,46,6],[730,53,46,58,8],[740,53,48,62,9],[745,53,48,62,9],[748,53,45,59,9]]),wrap(78,732,84,12),.38)
  setArm(i)
  loft('hands',skin,rows([[488,97,13,14],[496,98,16,17],[506,98,16,17],[513,98,13,15],[516,98,9,11]]),wrap(62,494,26,18),.45)
  // Sleeves angle out from the shoulder. The front samples the portrait; back and sides the jersey island.
  const c=y=>56+(y-312)*.24
  const sleeve=back((x,y)=>[x,y],(x,y,z,t)=>[285+30*Math.cos(t*tau),jersey(y)])
  sleeve.side=(x,y,z)=>[262+Math.min(50,Math.abs(z)*.8),jersey(y)]
  loft('top',grey,rows([[310,54,7,11],[318,58,11,15],[332,63,13,19],[352,68,15,22],[380,74,17,23],[400,78,18,24],[430,84,19,25],[455,90,20,25],[470,94,21,25],[488,95,19,24],[497,96,16,21]]),sleeve,.6,32)
  setArm(0)
 }
 // Chain belt: hangs in a loop from the front belt loop down past the character's right hip.
 const chain=[[147,479,47.5],[138,489,47.5],[127,501,46.5],[116,513,46],[106,524,45],[100,527,43],[97,519,41],[98,507,40],[101,494,40],[104,483,40]]
 sweep('belt',silver,chain.map(p=>[...p,.9]),null,.5,6,3)
 for(let k=0;k<chain.length-1;k++){
  const [a,b]=[chain[k],chain[k+1]]
  for(const s of [1/6,.5,5/6]){
   const p=a.map((v,j)=>v+(b[j]-v)*s),dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L
   // A small oval link, alternately flat and edge-on.
   const n=10,flat=(k*3+Math.round(s*3-.5))%2
   const ring=Array.from({length:n+1},(_,q)=>{
    const th=q/n*tau,along=2.9*Math.cos(th),across=1.9*Math.sin(th)
    return flat?[p[0]+ux*along-uy*across,p[1]+uy*along+ux*across,p[2]+1.6,.7]:[p[0]+ux*along,p[1]+uy*along,p[2]+1.6+across,.7]
   })
   sweep('belt',silver,ring,null,.5,4,2)
  }
 }
 // Face: head loft holds the eye plane at z = 60 and turns the jaw in towards the chin.
 const face=(x,y)=>[x,y+600]
 loft('head',skin,[
  [182,fx,42,45],[202,fx,54,55],[226,fx,56,60],
  [251,fx,50,60],[262,fx,47,59,1],[272,fx,43,56,4],
  [279,fx,38,52,8],[285,fx,31,45,14],[289,fx,24,37,20],
  [291,fx,17,29,24],[292,fx,11,22,27]
 ],face,.39,48)
 for(const [cx,d] of [[152,-1],[199,1]]){
  loft('eyes','#1f2133',[[249,cx,11,.15,60.2],[253,cx,13.5,.25,60.2],[262,cx,13,.2,60.2],[267,cx,8,.15,60.2]],(x,y)=>[x,y+682],.4)
  sweep('brows','#1a1f3d',[[cx-11*d,245,60.4,.5],[cx,243,60.5,1.3],[cx+11*d,244.5,60.4,.6]],null,.3)
 }
 sweep('mouth','#7b4a40',[[173,281.4,60,.3],[177,280.8,60.4,.55],[181,281.4,60,.3]],null,.5)
 // Headphones: silver band over the crown, cups over the ears with dark pads.
 // Headphones: silver band over the crown, resting on the hair cap, and cups over the ears.
 const cap=[[148,175,10,18],[153,175,30,34],[162,175,45,47],[174,175,54,55],[188,175,59,60],[206,175,61,63],[230,175,62,60,-4],[258,175,62,54,-10],[282,175,60,47,-15],[298,175,54,36,-20]]
 const bandZ=-6,band=[]
 for(let y=144;y<=214;y+=2){
  // Half-width of the cap at this row and depth, plus the band's own radius.
  const k=cap.findIndex(r=>r[0]>=y),[a,b]=k>0?[cap[k-1],cap[k]]:[cap[0],cap[0]],t=b[0]===a[0]?0:(y-a[0])/(b[0]-a[0])
  const hw=a[2]+(b[2]-a[2])*t,d=a[3]+(b[3]-a[3])*t,dz=(a[4]||0)+((b[4]||0)-(a[4]||0))*t
  const q=1-((bandZ-dz)/d)**2
  if(q>0)band.push([hw*Math.sqrt(q)+2,y])
 }
 const arc=[...band.slice().reverse().map(([u,y])=>[175-u,y,bandZ,4]),...band.slice(1).map(([u,y])=>[175+u,y,bandZ,4])]
 sweep('ears',silver,arc,null,.5,10,2)
 // Cups sample their own island; the round outer faces take the shell's vertical shading.
 const cupRows=(cx,hw,R)=>[205,210,218,228,240,252,262,270,275].map(y=>[y,cx,hw*Math.sqrt(Math.max(.1,1-((y-240)/35)**2)),R*Math.sqrt(Math.max(.06,1-((y-240)/35)**2)),-2])
 const cupMap=(dx,shell)=>{
  const m=back((x,y)=>[Math.min(175,Math.max(96,x+dx)),Math.min(79,Math.max(0,y-200))],(x,y)=>[174,Math.min(79,Math.max(0,y-200))])
  m.side=(x,y)=>[174,Math.min(79,Math.max(0,y-200))]
  return m
 }
 loft('ears',silver,cupRows(103,13,32),cupMap(10,104),.5,32)
 loft('ears',pad,cupRows(117,5,27),null,.6,24)
 loft('ears',silver,cupRows(240,11,32),cupMap(-86,162),.5,32)
 loft('ears',pad,cupRows(228,5,27),null,.6,24)
 // Hair cap behind the face and between the cups, then the bob.
 // The cap's front takes the cleaned portrait hair, its back and sides the strand island.
 const capMap=back((x,y)=>[fx+(x-fx)*.9,y],(x,y,z,t)=>[47+40*Math.cos(t*tau),Math.min(119,Math.max(0,(y-146)*.75))])
 capMap.side=(x,y,z)=>[47+Math.max(-40,Math.min(40,z*.6)),Math.min(119,Math.max(0,(y-146)*.75))]
 loft('hair',navy,cap,capMap,.6,32)
 // Locks root on the cap surface (z 44 at the crown) and lift forward over the brow.
 const lock=p=>sweep('hair',navy,[[p[0][0],p[0][1]+2,44,p[0][3]],...p.slice(1)],(x,y)=>[fx+(x-fx)*.93,y],.8,10,4)
 for(const i of [-1,1]){
  const mirror=p=>p.map(([x,...rest])=>[174+i*x,...rest])
  // Bob layers falling from the crown to the jaw, flaring under the cups.
  for(let j=0;j<6;j++){
   const z=30-j*16
   wave(mirror([[6,156,z+8,7],[30,168,z+8,10],[44,190,z,10],[48,226,z-6,9],[50,262,z-8,9],[62,288,z-8,8],[76,304-j*2,z-8,.3]]),j)
  }
  // Back of the bob.
  for(let j=0;j<5;j++){
   const u=4+j*12
   wave(mirror([[u*.3,170,-38,7],[u*.8,198,-58,12],[u,240,-62,13],[u*1.04,276,-56,12],[u*1.06,300,-50,8],[u*1.08,310-j,-46,.3]]),j)
  }
  // Spiky tips that flick out below the cups.
  for(const [u0,y0,u1,y1,z] of [[66,236,94,252,-40],[70,262,90,284,30],[62,276,78,300,22],[66,280,84,298,-20]])
   wave(mirror([[u0-8,y0-22,z,6],[u0,y0,z,6],[u1,y1,z,.3]]),2)
 }
 // Fringe from the crown. A long lock falls between the eyes; side locks frame the cheeks.
 lock([[174,158,62,7],[172,190,69,10],[170,225,70,10],[169,250,66,6],[171,268,62,.3]])
 lock([[171,160,62,8],[160,190,68,13],[152,222,68,13],[147,246,65,9],[145,258,62,.3]])
 lock([[169,163,61,8],[150,192,66,14],[140,224,65,13],[134,250,61,9],[132,266,57,.3]])
 lock([[166,168,59,8],[141,196,62,13],[129,230,59,12],[125,262,54,9],[124,300,47,.3]])
 lock([[178,160,62,7],[187,190,68,12],[193,222,67,12],[197,246,63,8],[199,256,60,.3]])
 lock([[181,163,61,8],[199,192,66,13],[209,224,63,12],[213,250,58,8],[215,262,54,.3]])
 lock([[184,168,59,8],[209,196,61,13],[221,230,57,12],[225,262,51,9],[226,300,45,.3]])
}
