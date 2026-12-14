// A04 Clover. Pixel landmarks are relative to x = 856 on the original lineup.
// Fit record: front only. Eyes at rows 252-268 (x 133-160 and 183-210), mouth row 282, chin row 297.
// Collar 297-333, sweater hem 492, cuffs 462-495, hands 490-516, jeans hem 728, soles 748.
// Inferred: far side of the face, sweater back, hair behind the shoulders, satchel back, shoe soles.
function cloverStudy({loft,sweep,line,wave,surface,front,wrap,pose,out,setArm}){
 const knit='#3a3a2c',skin='#e2a67d',auburn='#5c2a2b',denim='#2c2b30',leather='#7c2730',white='#ecebee',sole='#1b1a1e',star='#d9d9e1'
 const back=(view,reverse)=>Object.assign(view,{back:reverse,keepEdge:true})
 const tau=2*Math.PI
 // Sweater back and sides sample the clean body knit (atlas x 252-319 keeps each stripe at its row).
 const sweater=back((x,y)=>[x,y],(x,y,z,t)=>[285+30*Math.cos(t*tau),Math.min(989,Math.max(790,y+494))])
 sweater.side=(x,y,z)=>[255+Math.min(60,Math.abs(z)*.6),Math.min(989,Math.max(790,y+494))]
 const jeans=back((x,y)=>[x,y],(x,y,z,t)=>[47+44*Math.cos(t*tau),780+Math.max(0,Math.min(238,(y-492)*.97))])
 jeans.side=(x,y,z)=>[48+z*.5,780+Math.max(0,Math.min(238,(y-492)*.97))]
 const face=(x,y)=>[x,y+600]
 const neck=(x,y)=>[172+(x-172)*.6,600+290+(y-292)*.3]
 loft('torso',skin,[[284,172,20,22],[300,172,21,23],[322,172,25,27]],neck)
 // White collar: a band around the neck and two pointed flaps resting on the yoke.
 loft('top',white,[[296,172,24,25],[302,172,28,29],[309,172,31,32]],back(front,(x,y)=>[172+(x-172)*.3,312]),.6,32)
 for(const i of [-1,1]){
  const X=u=>172+i*u
  loft('top',white,[[300,X(13),10,2,36],[310,X(17),13,2,38],[322,X(21),9,2,40],[331,X(24),2,1.5,41]],back(front,(x,y)=>[X(16),306]),.7,16)
 }
 // Rugby sweater body, hem band and placket.
 loft('outer',knit,[[306,172,34,32],[313,172,50,40],[322,172,58,44],[345,172,60,45],[390,172,59,45],[430,172,59,45],[462,172,60,46],[468,172,60,46],[486,172,59,45],[493,172,56,43]],sweater,.5,40)
 line('outer','#1d1d1b',[[166,318,45],[166,352,46],[178,352,46],[178,318,45]],.5)
 for(const y of [326,338,350])loft('outer','#d8d8dc',[[y-2,172,1.5,1,46.4],[y,172,2.5,1.4,46.6],[y+2,172,1.5,1,46.4]],null,1,10)
 for(const i of [-1,1]){
  const X=u=>172+i*u
  const rows=list=>list.map(([y,u,...v])=>[y,X(u),...v])
  // Wide flared jeans. The front samples the portrait; side and rear use the plain denim island.
  loft('bottoms',denim,rows([[489,35,38,41],[500,36,39,43],[520,39,40,44],[540,42,39,45],[570,45,41,46],[600,48,43,47],[630,50,45,48],[660,52,47,50],[690,53,49,51],[710,54,50,52],[722,54,50,52],[729,53,49,50]]),jeans,.55,40)
  loft('shoes',sole,rows([[716,53,40,48,6],[728,53,46,60,8],[740,53,48,64,9],[745,53,48,64,9],[748,53,45,61,9]]),wrap(78,734,86,12),.38)
  // Hands below the cuffs.
  setArm(i)
  loft('hands',skin,rows([[489,93,16,17],[500,93,17,19],[510,93,16,18],[514,93,14,16],[516,93,10,13]]),wrap(66,492,28,20),.45)
  // Long sleeves with gathered black rib cuffs. Stripes wrap around each arm at their own rows.
  // The portrait hides the upper sleeves under hair, so every face samples the clean knit island.
  const knitRow=y=>Math.min(989,Math.max(790,y+494))
  const sleeve=back((x,y)=>[256+Math.min(55,Math.max(0,Math.abs(x-172)-58)),knitRow(y)],(x,y,z,t)=>[285+30*Math.cos(t*tau),knitRow(y)])
  sleeve.side=(x,y,z)=>[262+Math.min(50,Math.abs(z)*.8),knitRow(y)]
  loft('outer',knit,rows([[310,58,8,14],[318,66,14,22],[332,72,16,24],[352,76,17,26],[380,82,19,28],[410,87,22,29],[440,89,23,30],[458,90,23,30],[463,91,22,29]]),sleeve,.6,32)
  const rib=back((x,y)=>[x,y],(x,y,z,t)=>[180+((x*7)%14+14)%14+Math.round(60*(1+Math.cos(t*tau))),Math.max(0,Math.min(119,(y-462)*3))])
  loft('outer',knit,rows([[461,91,22,28],[466,92,24,30],[476,92,24,30],[488,92,23,29],[495,92,20,26]]),rib,.65,32)
  setArm(0)
 }
 // Cherry satchel on the character's right hip, with buckle and flap.
 const satchel=back((x,y)=>[x+8,y-466],(x,y)=>[100+(x-92)*.6,40+(y-470)*.4])
 satchel.side=(x,y)=>[98,Math.max(4,Math.min(76,y-466))]
 loft('bag',leather,[[471,127,30,6,53],[476,127,33,8,55],[515,127,34,9,55],[530,127,33,9,55],[537,127,30,7,54]],satchel,.22,32)
 loft('bag',leather,[[472,127,32,2,63],[478,127,34,3,64],[512,127,34,3,64],[516,127,32,2,63]],satchel,.25,24)
 // Strap from the satchel across the chest, over the character's left shoulder and down the back.
 sweep('bag',leather,[[156,478,60,3.6],[168,448,54,3.8],[188,394,51,3.8],[208,346,48,3.8],[219,318,34,3.8],[222,309,4,3.6],[214,322,-40,3.6],[188,372,-50,3.8],[146,440,-52,3.8],[106,476,-40,3.6],[96,486,6,3.4],[101,478,52,3.4]],null,.45,8,4)
 // Clean face: head loft holds the eye plane at z = 60 and turns the jaw in towards the chin.
 loft('head',skin,[
  [186,172,42,45],[206,172,55,55],[230,172,57,60],
  [255,172,51,60],[266,172,48,59,1],[276,172,44,56,4],
  [283,172,39,52,8],[289,172,32,45,14],[293,172,25,37,20],
  [296,172,18,29,24],[297,172,12,22,27]
 ],face,.39,48)
 for(const i of [-1,1]){
  const X=u=>172+i*u
  loft('eyes','#2a1a17',[[251,X(25),12,.15,60.2],[256,X(25),14,.25,60.2],[264,X(25),13,.2,60.2],[269,X(25),9,.15,60.2]],(x,y)=>[x,y+682],.4)
  sweep('brows','#3b201e',[[X(10),247,60.4,.8],[X(21),244,60.5,1.6],[X(35),245,60.4,.5]],null,.3)
 }
 sweep('mouth','#7b4a40',[[167,282.4,60,.35],[172,281.6,60.4,.6],[178,282.4,60,.35]],null,.5)
 // Hair cap behind the face, then long straight auburn layers.
 loft('hair',auburn,[[157,171,8,20],[162,171,30,36],[170,172,44,50],[182,172,56,58],[196,172,64,63],[210,172,69,64],[232,172,73,52,-12],[262,172,73,44,-24],[288,172,66,38,-28],[300,172,52,30,-30]],null,.87,32)
 // Locks sample the portrait a little inside their path so the pale matte edge never lands on hair.
 const lock=p=>sweep('hair',auburn,p,(x,y)=>[172+(x-172)*.93,y],.8,10,4)
 for(const i of [-1,1]){
  const mirror=p=>p.map(([x,...rest])=>[172+i*x,...rest])
  // Back curtain down to the shoulder blades.
  for(let j=0;j<6;j++){
   const u=4+j*13
   wave(mirror([[u*.3,164,-50,8],[u*.85,200,-70,15],[u,250,-72,15],[u*1.03,310,-64,14],[u*1.06,380,-58,12],[u*1.08,425+j*3,-55,7],[u*1.1,442-j*2,-53,.3]]),j)
  }
  // Side lengths that fall behind the arm and show beside the sleeve.
  for(let j=0;j<4;j++){
   const z=-14-j*11
   wave(mirror([[50,190,z+26,9],[60,240,z+10,13],[68,300,z,13],[82,360,z-6,11],[102,410,z-10,8],[106,440-j*4,z-12,.3]]),j)
  }
  // Locks that drape over the front of each shoulder.
  for(let j=0;j<3;j++){
   const u=58+j*9
   wave(mirror([[u-6,214,26-j*5,6],[u,262,30-j*5,8],[u+6,300,40-j*4,7],[u+10,334,42-j*3,5],[u+12,356-j*6,40-j*3,.3]]),j+1)
  }
  // Outer locks that hang over the front of each upper sleeve, as in the portrait.
  for(let j=0;j<4;j++){
   const u=76+j*8
   wave(mirror([[60+j*3,214,28,6],[66+j*3,262,33,8],[62+j*4,312,34-j,8],[68+j*5,360,33-j,7],[78+j*6,398+j*7,32-j,5],[80+j*6,420+j*7,31-j,.3]]),j+3)
  }
  // Behind the ear: closes the gap between the crown layers and the back curtain.
  for(let j=0;j<3;j++){
   const z=-40-j*12
   wave(mirror([[46,186,z+10,11],[60,232,z,13],[66,276,z-4,12],[72,320,z-8,10],[90,372,z-10,6],[96,410-j*5,z-12,.3]]),j+2)
  }
  // Layered crown from the part, staggered in depth.
  for(let j=0;j<5;j++){
   const z=40-j*14
   wave(mirror([[4,166,z+12,7],[34,176,z+14,11],[52,200,z,13],[60,236,z-20,12],[68,280,z-32,10],[76,330,z-20,8],[92,380,z-24,6],[98,420-j*6,z-26,.3]]),j)
  }
 }
 // Fringe from a centre part, sweeping across the brow. One long lock falls between the eyes.
 // Broad interleaved locks cover the forehead down to the lids, leaving the small gap over the
 // character's left brow that the portrait shows.
 lock([[172,161,64,7],[166,190,72,10],[161,224,72,9],[159,250,68,5],[162,268,63,.25]])
 lock([[171,161,64,8],[156,186,71,14],[146,214,71,14],[140,238,68,10],[137,256,63,.3]])
 lock([[170,162,64,8],[151,186,70,14],[137,214,70,14],[130,240,66,10],[128,258,60,.3]])
 lock([[168,164,63,8],[143,190,68,14],[126,222,65,13],[118,248,58,9],[114,266,50,.3]])
 lock([[166,166,62,8],[132,194,64,13],[113,228,57,12],[105,256,47,7],[101,280,37,.3]])
 lock([[174,161,64,7],[180,186,71,11],[184,214,70,10],[183,236,67,7],[180,252,64,.25]])
 lock([[176,161,64,7],[190,184,70,11],[198,208,68,9],[201,222,65,6],[203,232,62,.25]])
 lock([[178,162,64,8],[206,183,67,13],[220,208,63,12],[230,236,56,9],[240,252,48,.3]])
 lock([[179,163,63,8],[214,186,64,13],[232,214,58,12],[241,242,50,9],[247,262,42,.3]])
 lock([[180,166,62,7],[222,191,60,12],[238,222,52,11],[245,252,43,7],[249,278,34,.3]])
 lock([[198,224,62,5],[218,238,59,6],[236,246,53,5],[254,250,42,.2]])
 // Two silver star clips over the character's left temple.
 const starRings=(cx,cy,R,z)=>{
  const ring=(r0,dz)=>Array.from({length:10},(_,k)=>{
   const a=-Math.PI/2+k*Math.PI/5,r=k%2?r0*.45:r0
   return [cx+r*Math.cos(a),cy+r*Math.sin(a),z+dz]
  })
  return [ring(.01,-1.4),ring(R,-.6),ring(R,1.2),ring(.01,2.4)]
 }
 surface('clips',star,starRings(207,202,10,79),null)
 surface('clips',star,starRings(219,219,8,76),null)
}
