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
 // The neck sits in the chin's shadow, as in the portrait, so it samples the shadowed rows of the skin island and stays narrow.
 const neck=(x,y)=>[fx+(x-fx)*.6,892+(y-288)*.12]
 loft('torso',skin,[[280,174,15,18],[296,174,16,19],[318,173,24,26]],neck)
 loft('top',grey,[[300,173,22,24],[306,173,27,28],[314,173,34,32],[330,173,52,40],[380,173,55,42],[440,173,57,43],[476,173,59,44],[492,173,60,44],[500,173,58,42],[503,173,54,39]],shirt,.5,40)
 // Distressed vest. The back is plain knit (the black diagonal is front-only), keeping the rib hem at its own rows.
 // Above the hem the back and sides take the plain knit island (atlas x 176 to 319, rows 0 to 139).
 const knit=y=>y>=450?y:Math.max(.5,Math.min(138.5,(y-306)*139/144))
 const vestMap=back((x,y)=>[x,y],(x,y,z,t)=>[y>=450?173+44*Math.cos(t*tau):247.5+68*Math.cos(t*tau),knit(y)])
 vestMap.side=(x,y,z)=>[y>=450?(x<173?132:214):247.5+(x<173?-1:1)*(62+Math.max(-6,Math.min(6,z*.12))),knit(y)]
 loft('outer',vest,[[306,173,36,31],[312,173,50,38],[322,173,54,43],[345,173,54,45],[400,173,55,46],[440,173,57,47],[452,173,59,48],[470,173,60,48],[479,173,59,46],[483,173,56,43]],vestMap,.5,40)
 // Seat of the jeans: bridges both legs at the hips, so the shirt never shows between them at the back.
 loft('bottoms',denim,[[478,172,74,42],[492,172,78,44],[510,172,77,44],[528,172,68,41],[540,172,50,36]],back((x,y)=>[x,y],(x,y)=>[x,y]),.55,40)
 for(const i of [-1,1]){
  const X=u=>172+i*u
  const rows=list=>list.map(([y,u,...v])=>[y,X(u),...v])
  // Wide black jeans with purple seam panels on the front.
  // The back mirrors the front panels (baggy jeans carry the same seams behind); the sides sample just inside each leg's edge.
  const cL=172+i*46
  const jeans=back((x,y)=>[x,y],(x,y)=>[x,y])
  jeans.side=(x,y,z)=>[x+(x<cL?1:-1)*(9+Math.abs(z)*.3),y]
  const legs=i<0
   ?[[480,37,37,40],[500,38,38,42],[540,39,39,44],[588,44,44,46],[630,47,47,48],[690,52,51,50],[714,53,52,51],[722,53,51,50],[727,52,49,48]]
   :[[480,39,37,40],[500,40,38,42],[540,42,40,44],[588,46.5,42.5,46],[630,49,45,48],[690,53,49,50],[714,54,50,51],[722,54,49,50],[727,53,47,48]]
  loft('bottoms',denim,rows(legs),jeans,.55,40)
  loft('shoes',sole,rows([[718,53,40,46,6],[730,53,46,58,8],[740,53,48,62,9],[745,53,48,62,9],[748,53,45,59,9]]),wrap(78,732,84,12),.38)
  setArm(i)
  loft('hands',skin,rows([[488,94,13,14],[496,95,16,17],[506,95,16,17],[513,95,13,15],[516,95,9,11]]),wrap(62,494,26,18),.45)
  // Sleeves angle out from the shoulder, rows fitted to the portrait's outer edge row by row (edges.py).
  // The front samples the portrait; back and sides the jersey island.
  const c=y=>56+(y-312)*.24
  const sleeve=back((x,y)=>[x,y],(x,y,z,t)=>[285+30*Math.cos(t*tau),jersey(y)])
  sleeve.side=(x,y,z)=>[262+Math.min(50,Math.abs(z)*.8),jersey(y)]
  loft('top',grey,rows([[310,51.2,5.8,11],[318,55.2,9.8,15],[332,57.4,10.7,19],[352,63,13.3,22],[380,68.8,15.7,23],[400,75.1,18.1,24],[430,80.9,21.1,25],[455,88.1,23.1,25],[470,91.1,23.9,25],[488,92.3,22.4,24],[497,92.8,19.4,21]]),sleeve,.6,32)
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
 // Below the mouth the jaw turns under towards the neck. Those faces take the portrait's shadow under the chin (rows 293 to 300), not the lit chin, so no pale band shows under the chin in the studio.
 const face=(x,y,z=60)=>[x,y+600+(y>283?Math.min(9,Math.max(0,58-z)*.7):0)]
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
 // Headphones: silver band over the crown, resting on the hair cap, and cups over the ears.
 // The top of the head is centred at x 172 (edges.py), left of the face centre. The crown in front of the band sits back, so the strap shows across the top of the head as it does in the portrait.
 const cap=[[149,171.5,9,14,-8],[153,171.5,26,28,-8],[162,172,40,42,-5],[174,173,52,55],[188,175,59,60],[206,175,61,63],[230,175,62,60,-4],[258,175,62,54,-10],[282,175,60,47,-15],[298,175,54,36,-20]]
 // Band centreline measured from the portrait's silver arc; it leans forward at the crown and drops into the cups.
 // It rides on top of the hair (cap front plus a layer), so it shows as a clear silver arc from the front; fringe and bob roots tuck under it.
 const arc=[[104,206],[105,197.5],[115,184.5],[125,172],[140,161.5],[160,155],[175,153.5],[190,156],[210,164.5],[225,179],[233,194],[237,206]]
  .map(([x,y])=>[x+Math.sign(x-175)*(6*Math.min(1,Math.max(0,(Math.abs(x-175)-30)/30))-1),y+2.5-3.5*Math.max(0,1-Math.abs(x-175)/55),42-Math.max(0,Math.abs(x-175)-16)*.6,4.3])
 sweep('ears','#aaaeb8',arc,null,.95,20,3)
 // Cups: plain silver shells with a raised outer plate, as in the portrait (x 86 to 122 and 222 to 258).
 // Torus lying in the y-z plane at lateral position x, for rims on the cups.
 // x follows the cup's curved outer face (x(cy)), so the rim never squares off the cup's rounded top.
 const ring=(x,ry,rz,r,col,n=32,m=6)=>surface('ears',col,Array.from({length:n+1},(_,i)=>{
  const a=tau*i/n,cy=CY+ry*Math.cos(a),cz=-2+rz*Math.sin(a),X=x(cy)
  return Array.from({length:m},(_,j)=>{const b=tau*j/m,k=r*Math.cos(b);return [X+r*Math.sin(b),cy+k*Math.cos(a),cz+k*Math.sin(a)]})
 }),null)
 // The portrait's cups sit a little below the band ends and taper at top and bottom (silver x 97 to 105 at row 215, widest at 245, still showing at 285).
 const CY=247,CH=36,taper=y=>Math.max(.3,Math.sqrt(Math.max(.06,1-((y-CY)/CH)**2))**.85)
 const cupRows=(cx,hw,R,z=-2)=>Array.from({length:25},(_,k)=>CY-CH+k*2*CH/24).map(y=>{const k=Math.sqrt(Math.max(.06,1-((y-CY)/CH)**2));return [y,cx,hw*taper(y),R*k,z]})
 for(const [cx,o,hw] of [[101,-1,12],[241,1,11]]){
  loft('ears','#878b96',cupRows(cx,hw,31),null,.8,40)
  loft('ears','#9296a1',cupRows(cx+o*(hw-3),4,25).filter((r,k)=>k>1&&k<23),null,.5,32)
  loft('ears',pad,cupRows(cx-o*(hw+2),4,27),null,.6,24)
  // A bright rim and a dark seam ring on the outer face give the cup the turned edge the portrait shows.
  const face=d=>y=>cx+o*(hw*taper(y)+d)
  ring(face(-.8),32,27,2.2,'#dfe1e7')
  ring(face(.6),23,19,1.2,'#6f727b')
 }
 // Hair cap behind the face and between the cups, then the bob.
 // The cap's front takes the cleaned portrait hair, its back and sides the strand island.
 const capMap=back((x,y)=>[fx+(x-fx)*.9,Math.max(y,170)],(x,y,z,t)=>[47+40*Math.cos(t*tau),Math.min(119,Math.max(0,(y-146)*.75))])
 // The cap's sides show only between strands, so they take the darker lower rows of the strand island.
 capMap.side=(x,y,z)=>[47+Math.max(-40,Math.min(40,z*.6)),Math.min(119,50+Math.max(0,(y-146)*.45))]
 loft('hair',navy,cap,capMap,.6,32)
 // Crown volume behind the band, so hair rises above the strap as it does in the portrait.
 loft('hair',navy,cap.slice(0,7).map(([y,x,w,d,z=0])=>[y,x,w*.9,d*.6,z-20]),capMap,.6,32)
 // Locks root on the cap surface (z 44 at the crown) and lift forward over the brow.
 const lock=p=>sweep('hair',navy,[[p[0][0],p[0][1]+5,30,p[0][3]],...p.slice(1)],(x,y)=>[fx+(x-fx)*.93,Math.max(y,172)],.8,10,4)
 for(const i of [-1,1]){
  const mirror=p=>p.map(([x,...rest])=>[174+i*x,...rest])
  // Bob layers falling from the crown to the jaw, flaring under the cups.
  for(let j=0;j<6;j++){
   const z=30-j*16
   wave(mirror([[6,156+Math.max(0,j-2)*4,Math.min(18,Math.max(-28,z+8)),7],[35,168+Math.max(0,j-2)*3,Math.min(20,Math.max(-36,z+8)),10],[50,190,z,10],[48,226,z-6,9],[50,262,z-8,9],[63,286,z-8,8],[70,298-j*2,z-8,.3]]),j)
  }
  // Back of the bob.
  for(let j=0;j<5;j++){
   const u=4+j*12
   wave(mirror([[u*.3,170,-38,7],[u*.8,198,-58,12],[u,240,-62,13],[u*1.04,276,-56,12],[u*1.06,300,-50,8],[u*1.08,310-j,-46,.3]]),j)
  }
  // Spiky tips that flick out below the cups. They start inside the cup's depth, so the cups stay in front of the hair as in the portrait.
  for(const [u0,y0,u1,y1,z] of [[66,236,84,250,-40],[70,262,88,282,2],[62,276,70,296,6],[66,280,74,294,-20]])
   wave(mirror([[u0-8,y0-22,z,3.5],[u0,y0,z,3.5],[u1,y1,z,.3]]),2)
 }
 // Fringe from the crown. A long lock falls between the eyes; side locks frame the cheeks.
 lock([[174,158,62,7],[172,190,69,10],[170,225,70,10],[169,250,66,6],[171,268,62,.3]])
 lock([[171,160,62,8],[160,190,68,13],[152,222,68,13],[147,246,65,9],[145,258,62,.3]])
 lock([[169,163,61,8],[150,192,66,14],[140,224,65,13],[134,250,61,9],[132,266,57,.3]])
 lock([[166,168,59,8],[141,196,62,13],[131,230,59,12],[131,262,55,10],[130,300,48,.3]])
 lock([[178,160,62,7],[187,190,68,12],[193,222,67,12],[197,246,63,8],[199,256,60,.3]])
 lock([[181,163,61,8],[199,192,66,13],[209,224,63,12],[213,250,58,8],[215,262,54,.3]])
 lock([[184,168,59,8],[209,196,61,13],[219,230,57,12],[219,262,52,10],[220,300,46,.3]])
}
