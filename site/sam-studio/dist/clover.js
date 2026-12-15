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
  loft('hands',skin,rows([[489,90,16,17],[500,91.5,18.5,19],[510,91.5,17.5,18],[514,91,15,16],[516,90,11,13]]),wrap(66,492,28,20),.45)
  // Long sleeves with gathered black rib cuffs. Stripes wrap around each arm at their own rows.
  // Outer edges and hands fitted to the portrait row by row (edges.py).
  // The portrait hides the upper sleeves under hair, so every face samples the clean knit island.
  const knitRow=y=>Math.min(989,Math.max(790,y+494))
  const sleeve=back((x,y)=>[256+Math.min(55,Math.max(0,Math.abs(x-172)-58)),knitRow(y)],(x,y,z,t)=>[285+30*Math.cos(t*tau),knitRow(y)])
  sleeve.side=(x,y,z)=>[262+Math.min(50,Math.abs(z)*.8),knitRow(y)]
  loft('outer',knit,rows([[310,58,8,14],[318,66,14,22],[332,70.4,15.3,24],[352,72,15.3,26],[380,78.3,17.4,28],[410,82.7,22.4,29],[440,86,24,30],[458,87,24,30],[463,87,23,29]]),sleeve,.6,32)
  const rib=back((x,y)=>[x,y],(x,y,z,t)=>[180+((x*7)%14+14)%14+Math.round(60*(1+Math.cos(t*tau))),Math.max(0,Math.min(119,(y-462)*3))])
  loft('outer',knit,rows([[461,87,23,28],[466,88,25,30],[476,88,25,30],[488,88,24,29],[495,88,21,26]]),rib,.65,32)
  setArm(0)
 }
 // Cherry satchel on the character's right hip, with buckle and flap.
 const satchel=back((x,y)=>[x+8,y-466],(x,y)=>[100+(x-92)*.6,40+(y-470)*.4])
 // The satchel's narrow sides take a plain leather column of its island, not the matte beside it.
 satchel.side=(x,y)=>[150,Math.max(20,Math.min(64,20+(y-471)*.68))]
 loft('bag',leather,[[471,127,30,6,53],[476,127,33,8,55],[515,127,34,9,55],[530,127,33,9,55],[537,127,30,7,54]],satchel,.22,32)
 loft('bag',leather,[[472,127,32,2,63],[478,127,34,3,64],[512,127,34,3,64],[516,127,32,2,63]],satchel,.25,24)
 // Strap from the satchel across the chest, over the character's left shoulder and down the back.
 // It lies on the sweater (front and back surface about z 45), so no gap shows from the side.
 sweep('bag',leather,[[156,478,58,3.6],[168,448,48.5,3.8],[188,394,47.8,3.8],[208,346,47.2,3.8],[219,318,34,3.8],[222,309,4,3.6],[214,322,-40,3.6],[188,372,-47.2,3.8],[146,440,-47.6,3.8],[106,476,-40,3.6],[96,486,6,3.4],[101,478,52,3.4]],null,.45,8,4)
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
 // The portrait's hair mass is centred at x 170.5, a little to the character's right of the face.
 // The cap's front takes the portrait's own crown, its back and sides the strand island, so no flat patch shows between layers.
 // The cap's top rows lie almost flat, so a front projection smears one portrait row across them and reads as a pale ledge from the side.
 // Where the cap surface is well behind the face plane it takes the strand island like the back.
 const capBack=(x,y,z,t)=>[47+40*Math.cos(t*tau),Math.min(119,Math.max(0,(y-157)*.7))]
 const capMap=back((x,y,z,_,t)=>z<24&&y<200?capBack(x,y,z,t):[172+(x-172)*.9,Math.max(y,168)],capBack)
 // The cap's sides show only between strands, so they take the darker lower rows of the strand island.
 capMap.side=(x,y,z)=>[47+Math.max(-40,Math.min(40,z*.6)),Math.min(119,50+Math.max(0,(y-157)*.45))]
 loft('hair',auburn,[[157,171,8,20],[162,171,30,36],[170,171,44,50],[182,170.5,53,58],[196,170.5,63,63],[210,170.5,68,64],[232,170.5,72,52,-12],[262,172,73,44,-24],[288,172,66,38,-28],[300,172,52,30,-30]],capMap,.87,32)
 // Locks sample the portrait a little inside their path so the pale matte edge never lands on hair.
 // Their outer edges face sideways, where the portrait has no strands, so those faces take the strand island.
 // Rows above 170 hold the portrait's outline and background at the crown, so the fringe roots sample from row 170 down.
 const fringeFront=(x,y)=>[172+(x-172)*.93,Math.max(y,170)]
 const fringeUV=Object.assign(fringeFront,{keepEdge:true,back:fringeFront,side:(x,y,z)=>[47+Math.max(-40,Math.min(40,z*.6)),Math.min(119,Math.max(0,(y-157)*.7))]})
 const lock=p=>sweep('hair',auburn,p,fringeUV,.8,10,4)
 for(const i of [-1,1]){
  const mirror=p=>p.map(([x,...rest])=>[172+i*x,...rest])
  // Back curtain down to the shoulder blades.
  for(let j=0;j<6;j++){
   const u=4+j*13
   wave(mirror([[u*.3,166+(j>3?2:0),-50,7],[u*.78,200,-70,j>4?12:15],[u*.93,250,-72,15],[u*1.03,310,-64,14],[u*1.06,380,-58,12],[u*1.08,425+j*3,-55,7],[u*1.1,442-j*2,-53,.3]]),j)
  }
  // Side lengths that fall behind the arm and show beside the sleeve; outer edge fitted row by row (edges.py).
  for(let j=0;j<4;j++){
   const z=-14-j*11
   wave(mirror([[50,190,z+26,9],[60,240,z+10,13],[66,300,z,13],[77,360,z-6,13],[97,410,z-10,11],[104,440-j*4,z-12,.3]]),j)
  }
  // Behind the ear: closes the gap between the crown layers and the back curtain.
  for(let j=0;j<3;j++){
   const z=-40-j*12
   wave(mirror([[46,186,z+10,11],[60,232,z,13],[66,276,z-4,12],[70,320,z-8,10],[84,372,z-10,6],[94,410-j*5,z-12,.3]]),j+2)
  }
  // Layered crown from the part, staggered in depth.
  for(let j=0;j<5;j++){
   const z=40-j*14
   wave(mirror([[4,166,z+12,7],[34,176,z+14,11],[52,200,z,13],[60,236,z-26-(j<2?6:0),12],[68,280,z-38-(j<2?6:0),10],[76,330,z-20,8],[92,380,z-24,6],[98,420-j*6,z-26,.3]]),j)
  }
 }
 // Long locks over the shoulders take their own darker strand island (atlas rows 1030 to 1149).
 const hairLock=p=>{
  // The portrait's own lock pixels were row-filled where face and sweater showed between locks, and read as a ladder in the studio.
  const v=y=>Math.max(5,Math.min(115,10+(y-232)*.5))
  const f=(x,y,z,_,t)=>[47+41*Math.cos(t*tau),1030+v(y)]
  sweep('hair',auburn,p,Object.assign(f,{keepEdge:true,back:(x,y,z,t)=>f(x,y,z,1,t),side:(x,y,z)=>[47+Math.max(-24,Math.min(24,z*.4)),1030+v(y)]}),.7,10,4)
 }
 // Hair falls from the crown over each ear, so the side of the head never shows as bare skin between the front locks and the back.
 for(const m of [x=>x,x=>340-x]){
  hairLock([[m(118),192,24,6],[m(112),230,26,10],[m(108),270,24,11],[m(104),310,20,9],[m(100),350,16,6],[m(96),382,14,.3]])
  hairLock([[m(122),196,40,5],[m(117),232,42,9],[m(114),270,40,10],[m(110),310,34,8],[m(106),350,28,5],[m(102),380,24,.3]])
  hairLock([[m(120),190,8,6],[m(113),230,8,10],[m(109),270,6,11],[m(105),310,2,9],[m(101),350,-2,6],[m(97),384,-4,.3]])
 }
 // Centrelines measured from the portrait: x at rows 240, 280 and 320, then each lock's own fall.
 // Each lock starts as a thin root tucked under the cap, so no flat cut end shows at the temple.
 for(const p of [
  [[100,232,24,7],[98,270,27,8],[95,310,29,8],[94,340,31,7],[88,365,33,6],[80,390,34,4],[71,412,33,3],[64,436,32,.3]],
  [[103,236,30,7],[104,280,32,8],[105,320,33,7],[101,345,34,6],[95,368,34,4],[89,394,34,.3]],
  [[112,240,34,7],[113,280,35,8],[114,320,37,6],[107,350,37,.3]],
  [[121,244,40,7],[125,280,45,7],[126,315,44,5],[122,332,43,.3]],
  [[133,262,49,6],[137,285,50,6],[139,305,48,4],[135,318,46,.3]],
  [[241,232,24,7],[246,270,27,8],[250,310,29,8],[251,340,31,7],[256,365,33,6],[264,390,34,4],[270,412,33,3],[274,438,32,.3]],
  [[233,236,30,7],[237,280,32,8],[240,320,33,7],[242,345,34,6],[249,370,34,4],[255,396,34,.3]],
  [[225,240,34,7],[228,280,35,8],[231,320,37,6],[236,350,37,.3]],
  [[216,244,40,7],[215,280,45,7],[218,315,44,5],[222,332,43,.3]],
  [[207,262,57,6],[206,285,55,6],[209,305,50,4],[212,318,46,.3]]
 ])hairLock([[p[0][0]+(p[0][0]<172?7:-7),p[0][1]-28,p[0][2]-8,.4],...p])
 // Fringe from a centre part, sweeping across the brow. One long lock falls between the eyes.
 // Broad interleaved locks cover the forehead down to the lids, leaving the small gap over the
 // character's left brow that the portrait shows.
 lock([[172,161,64,7],[166,190,72,10],[161,224,72,9],[159,250,68,5],[162,268,63,.25]])
 lock([[171,161,64,8],[156,186,71,14],[146,214,71,14],[140,238,68,10],[137,256,63,.3]])
 lock([[170,162,64,8],[151,186,70,14],[137,214,70,14],[130,240,66,10],[128,258,60,.3]])
 lock([[168,164,63,8],[143,190,68,14],[126,222,65,13],[118,248,58,9],[114,266,50,.3]])
 lock([[166,166,62,8],[134,194,64,13],[120,228,60,12],[124,258,56,9],[128,286,50,.3]])
 lock([[174,161,64,7],[180,186,71,11],[184,214,70,10],[183,236,67,7],[180,252,64,.25]])
 lock([[176,161,64,7],[190,184,70,11],[198,208,68,9],[201,222,65,6],[203,232,62,.25]])
 lock([[178,162,64,8],[204,183,67,12],[216,208,63,11],[227,236,56,9],[237,252,48,.3]])
 lock([[179,163,63,8],[207,186,64,12],[222,214,58,11],[235,242,50,9],[244,262,42,.3]])
 lock([[180,166,62,7],[212,191,60,11],[228,222,52,10],[240,252,43,7],[247,278,34,.3]])
 lock([[198,224,62,5],[216,238,59,6],[230,246,53,5],[243,252,44,.2]])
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
