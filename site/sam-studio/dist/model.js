// All dimensions in study units. Feet on Y=0, Z faces the lens.
function geometry(s,pose=0){
 const out=[],sk=color(s.skin),k=n=>key(s[n]),ink='#1b1924',metal='#c2c4d0',paper='#fff8ef',hair=color(s.hair),pants=color(s.bottoms),tee=color(s.top),coat=color(s.outer),o=k('outer'),h=k('hair')
 let pivot=null
 const turn=(x,y,a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)]
 function box(slot,col,x,y,z,w,d,t,r=1,roll=0,pitch=0){
  const pts=[],faces=[],rgb=parseInt(col.slice(1),16),radius=Math.min(r,w/2,d/2,t/2)
  const dims=[w/2,d/2,t/2],core=dims.map(l=>l-radius)
  const map=(u,i)=>u===0?0:Math.sign(u)*(core[i]+radius*(Math.abs(u)===2?1:.18))
  for(let axis=0;axis<3;axis++)for(let sign of [-1,1]){
   let a=(axis+1)%3,b=(axis+2)%3,start=pts.length
   const n=radius<.45?1:3
   for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){
    let p=[0,0,0];p[axis]=sign*dims[axis];p[a]=map(n===1?i*4-2:[-2,-1,1,2][i],a);p[b]=map(n===1?j*4-2:[-2,-1,1,2][j],b)
    let v=p.map((e,l)=>Math.min(core[l],Math.max(-core[l],e))),q=p.map((e,l)=>e-v[l]),len=Math.hypot(...q)||1
    let [X,Y,Z]=v.map((e,l)=>e+q[l]*radius/len)
    ;[Y,Z]=turn(Y,Z,pitch);[X,Y]=turn(X,Y,roll);X+=x;Y+=y;Z+=z
    if(pivot){let [ax,ay,angle]=pivot;[X,Y]=turn(X-ax,Y-ay,angle);X+=ax;Y+=ay}
    let idx=pts.push([X,Y,Z])-1
    if(i&&j){let h=idx-n-2,l=idx-1,u=idx-n-1;faces.push(...(sign>0?[[h,l,idx],[h,idx,u]]:[[h,idx,l],[h,u,idx]]))}
   }
  }
  out.push({slot,id:s[slot],col,rgb,pts,faces})
 }
 const rod=(slot,col,x1,y1,x2,y2,z,width,depth=width)=>box(slot,col,(x1+x2)/2,(y1+y2)/2,z,Math.hypot(x2-x1,y2-y1)+width*.5,width,depth,width*.35,Math.atan2(y2-y1,x2-x1))
 const both=fn=>{fn(-1);fn(1)}
 box('torso',sk,0,48,0,22,27,12,2);box('torso',sk,0,63,0,10,7,10,2)
 both(i=>{
  const x=i*7.1
  box('legs',sk,x,19,0,11,33,10,1)
  box('feet',k('feet')==='socked'?paper:sk,x,4,0,11,7,12,1.5)
  box('shoes',color(s.shoes),x,3,1.5,13.5,5.8,18,1.9)
  box('shoes',ink,x,1,1.5,13.8,2,18.4,.65)
  for(let l=0;l<4;l++)box('shoes','#484752',x,.02,6-l*3,11,.2,1,.05)
  box('bottoms',pants,x,21,0,13.9,32,14,1.3)
  box('bottoms',pants,x,6,0,14,2.1,14.3,.6)
  box('bottoms','#77717a',x,6.7,7.2,12,.2,.25,.08)
  box('bottoms',pants,x,30,-7.4,9,8,1,.45)
  box('bottoms',ink,x,32,-8,8,.3,.3,.1)
  if(k('bottoms').includes('cargo')){
   box('bottoms',pants,x+i*4.5,23,5.5,6.6,10,6,1);box('bottoms',pants,x+i*4.5,26,8.8,7,3,1,.4)
   box('bottoms',metal,x+i*4.5,26,9.5,.9,.9,.5,.24)
  }
  if(k('bottoms')==='purple_seam')for(let j=0;j<3;j++)rod('bottoms','#a06797',x+i*(j%2?4:-4),9+8*j,x+i*(j%2?-4:4),17+8*j,7.22,.55)
 })
 // Phonk collection. Each garment owns its trim so swaps and OBJ groups stay independent.
 const jacket=c.parts[s.outer],shirt=c.parts[s.top],leg=c.parts[s.bottoms],shoe=c.parts[s.shoes]
 const J=jacket?.drop,T=shirt.drop,L=leg.drop,S=shoe.drop
 const panel=(...args)=>box('outer',...args)
 if(J!==undefined){
  const a=jacket.accent,b=jacket.trim
  const hem=[37,35,40,51,26,36,38,35][J],height=62-hem
  panel(coat,0,62-height/2,-5,26,height,6,1.6)
  if(J===7||J===1)panel(coat,0,61,-5,28,10,15,3)
  if(J===4||J===2)panel(coat,0,61,-2,27,7,14,1)
  both(i=>{
   let w=[10,11,9,7,8,10,11,9][J],x=i*(14-w/2)
   panel(coat,x,62-height/2,2,w,height,12,1.1)
   panel(b,i*(14-w+.25),62-height/2,8.1,.55,height-.5,.55,.15)
   if(J===1)for(let j=0;j<4;j++)panel(coat,x,39+j*6.6,2,11.6,6.45,15,2)
   if(J===2||J===4){
    panel(coat,x,47,9,7,8,3,.65);panel(a,x,49,10.7,6,1,.35,.1)
    panel(ink,x,56,8.4,3,11,1,.2);panel(a,x,55,9,3.5,2,.6,.1)
   }
   if(J===0||J===6){
    for(let n=0;n<2;n++)rod('outer',n?b:ink,i*3,49+n*3,i*13,56+n*3,8.45,n?1.7:3)
    rod('outer',b,i*1,46,i*12,55,-8.12,2)
   }
   if(J===3||J===7)rod('outer',b,i*5,59,i*7,51,8.8,.85)
   if(J===5){panel(b,x,37,2,10,2,12.5,.5);for(let n=0;n<5;n++)panel(b,i*4,41+4*n,8.4,1,1,.7,.3)}
   if(J===7)rod('outer',a,i*6,45,i*13,40,8.3,1.4)
  })
  if(J===5||J===0)for(let n=-1;n<=1;n++)panel(b,4*n,54,-8.2,2,8,.6,.15,-.42)
 }
 function sleeve(x,i){
  if(T!==undefined)for(let j=0;j<3;j++)box('top',shirt.accent,x,39+j*(2+T%3),0,9,1,11.5,.4)
  if(J===undefined||J===2)return
  const cloth=J===5?jacket.trim:coat
  if(J===1||J===3)for(let j=0;j<4;j++)panel(cloth,x,40+6*j,0,12-j*.45,7,14,1.9)
  else panel(cloth,x,49,0,J===7?11:10,25,13,1.5)
  panel(jacket.trim,x,37,0,10,2,13,.65)
  if(J===0||J===6)for(let j=0;j<2;j++)panel(j?jacket.trim:ink,x,53+j*3,0,10.3,2.2,13.4,.6)
  if(J===4||J===7)panel(jacket.accent,x+i*3,50,6.7,1,19,.4,.15)
 }
 if(T!==undefined){
  const a=shirt.accent
  if(T%2===0)for(let n=-2;n<=2;n++)box('top',a,n*2,50,6.7,1,4+((n+3)*(T+1)%7),.5,.1)
  else for(let j=0;j<4;j++)rod('top',a,j%2?-3:3,44+j*3,j%2?3:-3,47+j*3,6.85,.7)
 }
 both(i=>{
  let x=i*7.1
  if(L!==undefined){
   const a=leg.accent
   if([1,2,5].includes(L)){box('bottoms',pants,i*14,22,1,6,11,13,1);box('bottoms',a,i*15,25,7.6,4,1.3,.7,.15)}
   if([3,6,2].includes(L))for(let n=0;n<3;n++)box('bottoms',pants,i*(8-n*.3),9+n*5,0,16-n*.6,6.4,17-n,.8)
   if(L===4||L===7)for(let n=0;n<3;n++)box('bottoms',n===1?leg.trim:ink,x,13+n*4,0,14.3,1.4,14.6,.4,i*.08)
   if(L===0||L===6)for(let n=0;n<2;n++)box('bottoms',n?leg.trim:a,i*(12-n*1.6),21,7.15,1,29,.4,.1)
   if(L===3||L===5)rod('bottoms',leg.trim,x-4,27,x+4,19,7.4,1.1)
  }
  if(S!==undefined){
   const a=shoe.accent,h=[4,5,2,6,7,3,2,5][S]
   box('shoes',color(s.shoes),x,h*.5,3,14,h,20,1)
   box('shoes',S===4?ink:shoe.trim,x,1,3,14.1,2,20.4,.45)
   if(S===1||S===4||S===7)box('shoes',color(s.shoes),x,7,0,14.1,8,15,.8)
   for(let n=0;n<3;n++)box('shoes',a,x-3+n*3,2+h*.3,13.1,1,2,.35,.1,-.4)
  }
 })

 const crop=k('top')==='cream_crop'
 box('top',tee,0,crop?52:49,0,24,crop?18:25,13,1.8)
 if(k('top')==='ochre_hoodie')box('top',tee,0,60,-3,24,9,15,3)
 if(k('top')==='white_collar')both(i=>box('top',paper,i*4,60,8,7,4,1,.5,i*.45))
 const open=['burgundy_track','petrol_work'].includes(o)
 if(o&&jacket?.drop===undefined){
  if(open){
   box('outer',coat,0,49,-4,26,26,7,1.5)
   both(i=>{
    box('outer',coat,i*9,49,2,9,26,11.7,1.2)
    rod('outer',metal,i*4.8,37,i*4.8,60,8,.35)
    rod('outer',ink,i*7,44,i*11,40,8,.6)
    if(o==='petrol_work')box('outer',coat,i*9,54,8,6,5,1,.5)
   })
  }else{
   box('outer',coat,0,48,0,26,25,15,1.5)
   if(o==='olive_rugby')for(let j=0;j<3;j++)box('outer',ink,0,40+7*j,0,26.3,3.5,15.4,.6)
   if(o==='cobalt_moto'){box('outer','#e9e3d9',0,50,0,26.4,12,15.3,1);box('outer',ink,0,48,8,.5,23,.5,.1)}
   if(o==='mauve_vest')both(i=>{rod('outer',ink,i*9,53,0,42,7.9,2);rod('outer',ink,i*3,46,i*10,41,7.9,1.3)})
  }
 }
 both(i=>{
  let x=i*17.2
  pivot=[x,59,i*(pose===1?.96:pose===2?(i===1?2.18:.12):.082)]
  box('arms',sk,x,48,0,7,24,9,1)
  box('top',tee,x,49,0,8.6,24,11,1)
  if(k('top')==='striped_long')for(let j=0;j<6;j++)box('top',ink,x,38+j*4,0,8.8,1.8,11.3,.7)
  sleeve(x,i)
  if(jacket?.drop===undefined&&o&&o!=='mauve_vest'){
   const short=o==='charcoal_tee'
   box('outer',coat,x,short?55:49,0,9.4,short?13:25,12.4,1.4)
   if(o==='olive_rugby')for(let j=0;j<3;j++)box('outer',ink,x,40+j*7,0,9.6,3.5,12.6,.6)
   if(o==='burgundy_track')for(let j=0;j<2;j++)box('outer',paper,x+i*(1.6+j*1.3),49,6.18,.62,21,.32,.14)
   if(o==='cobalt_moto')box('outer',paper,x,47,0,9.5,15,12.6,.7)
  }
  box('hands',sk,x,34,0,7.4,6,9,1.6)
  const hand=i>0?'leftHand':'rightHand',glove=s[hand]||s.hands; if(!['standard','bare'].includes(key(glove)))box(s[hand]?hand:'hands',color(glove),x,key(glove)==='mittens'?34:35,0,8,key(glove)==='mittens'?7.6:4,9.7,1.5)
  pivot=null
 })
 if(s.belt){
  if(k('belt')==='keys'){box('belt',metal,-10,35,8,2,3,1,.6);both(i=>box('belt',metal,-10+i,31,8,1,5,1,.35,i*.25))}
  else for(let j=0;j<=14;j++)box('belt',metal,-13+j,36-6*Math.sin(j*Math.PI/14),8,.95,1.25,.8,.3)
 }
 if(s.neck){
  both(i=>{rod('neck',metal,i*7,62,0,53,9,.5);if(k('neck')==='headphones_tag')box('neck',ink,i*7,60,9,5,7,5,2);else rod('neck',metal,i*7,60,0,51,9,.38)})
  box('neck',metal,0,52,9,2,3,1,.4)
 }
 if(s.bag){
  let b=color(s.bag)
  rod('bag',b,11,62,-10,37,9,2);rod('bag',b,11,62,-10,37,-8,2)
  box('bag',b,-9,36,10,12,9,5,1.1);box('bag',b,-9,38,13,12,3,1,.5)
  if(k('bag')==='camera'){box('bag',metal,-9,36,14,7,7,2,3);box('bag',ink,-9,36,15,5,5,2,2)}
  else box('bag',metal,-9,37,13.8,2,3,1,.4)
 }
 box('head',sk,0,76,0,28,24,23,5.2)
 both(i=>{
  const x=6*i,eye=k('eyes')
  box('head',sk,i*14,73,0,3,5,3,1.35)
  if(eye!=='closed'){
   box('eyes',paper,x,74,11.65,6,eye==='wide'?5.7:4.3,.65,.32)
   box('eyes','#583837',x,74,12,4.1,eye==='wide'?5.6:4.3,.6,.29)
   box('eyes',ink,x,74,12.35,3,eye==='wide'?4.9:3.8,.4,.18)
   box('eyes',paper,x-.83,74.7,12.64,1.12,1.12,.4,.18)
  }
  rod('eyes',ink,x-3.3,eye==='closed'?74:76,x+3.3,eye==='closed'?74:76,12.55,.73)
  box('brows',ink,x,k('brows')==='raised'?80.8:78.8,11.98,5.8,.95,.7,.3,i*.07)
  if(s.glasses){
   let red='#882734'
   for(let y of [71,77.4])box('glasses',red,x,y,13.2,10,.6,.65,.23)
   for(let j of [-1,1])box('glasses',red,x+j*4.8,74.2,13.2,.6,6.5,.6,.2)
   rod('glasses',red,11*i,77.4,14*i,77.4,13,.6)
   box('glasses',red,14*i,77.4,6,.7,.7,14,.2)
  }
 })
 if(s.glasses)box('glasses','#882734',0,75,13.2,2.3,.62,.6,.24)
 both(i=>rod('mouth','#643638',0,69.3,i*2.1,k('mouth')==='smile'?70.4:69.3,11.76,.55))
 const loc=h==='short_locs',bob=h==='midnight_bob',puff=h==='twin_puffs',long=h==='auburn_long',wild=h==='black_wolf',lilac=h==='lilac_fringe'
 box('hair',hair,0,84,-1,31,15,26,6)
 const low=long?41:wild?57:lobEnd()
 function lobEnd(){return bob?65:loc?70:72}
 box('hair',hair,0,(low+87)/2,-10,30,87-low,10,4)
 for(let j=-5;j<=5;j++){
  let x=j*2.65,y=long?54:wild?66:76
  box('hair',hair,x,(y+85)/2,-14,3.5,89-y+Math.cos(j*4)*3,4,1.6,Math.sin(j)*.09)
 }
 function lock(x,y,z,dx,dy,bend,width,tint){
  const pts=[],faces=[]
  for(let m=0;m<=10;m++){
   let t=m/10,ang=2*Math.PI*t
   let X=x+dx*t+bend*Math.sin(ang),Y=y+dy*t,Z=z+2*Math.sin(t*Math.PI)
   let radius=width*(.035+.965*Math.pow(1-t,.59))*(.78+.48*Math.sin(Math.PI*t))
   let slope=Math.atan2(dx+6.28*bend*Math.cos(ang),-dy)
   for(let n=0;n<8;n++){
    const u=Math.cos(n*Math.PI/4)*radius
    pts.push([X+u*Math.cos(slope),Y+u*Math.sin(slope),Z+Math.sin(n*Math.PI/4)*radius*.71])
    if(m){let a=(m-1)*8+n,b=(m-1)*8+(n+1)%8;faces.push([a,b,b+8],[a,b+8,a+8])}
   }
  }
  for(let n=1;n<7;n++)faces.push([0,n+1,n],[80,80+n,81+n])
  out.push({slot:'hair',id:s.hair,col:tint,rgb:parseInt(tint.slice(1),16),pts,faces})
 }
 for(let i=-5;i<=5;i++){
  let len=loc?12+2*Math.sin(i*4):bob?10:puff?6:lilac?19-1.35*i:11+Math.sin(i*4)*3
  let x=i*2.65,tilt=loc?.08*Math.sin(i):bob?0:lilac?-.43:i<0?-.52:.5
  if(loc||bob||puff)box('hair',hair,x,88-len/2,12+Math.cos(i)*.65,loc?2.5:4.6,len,4,1.75,tilt)
  else{
   let sign=i<0?-1:1
   let len2=lilac?[13,19,22,19,16,14,13,10,12,10,14][i+5]:[15,13,10,14,11,13,10,12,10,14,16][i+5]
   lock(x*.88,89+Math.cos(i),11.8+Math.cos(i)*.75,lilac?-4+Math.max(i,0)*1.3:sign*(1.5+Math.abs(i)*.45),-len2,sign*1.1,3.7,hair)
   lock(x*.7,91+Math.sin(i),7.8,sign*6,-7+Math.sin(i)*2,-sign*1.25,4,hair)
  }
 }
 both(i=>{
  if(puff)for(let j=0;j<9;j++)box('hair',hair,i*(14+5*Math.cos(j*2)),88+5*Math.sin(j*2),-5+(j%3)*3,10,11,11,4.9,j)
  if(wild||long||bob||loc)for(let j=0;j<4;j++){
   const len=(long?37:wild?22:bob?20:15)+2*Math.sin(j*3)
   box('hair',hair,i*(14+.55*j),85-len/2,8-4*j,4,len,6,1.9,i*(wild?.19:.035))
  }
  if(wild||lilac)for(let j=0;j<3;j++)lock(i*9,91-j*3,8-j,i*(10-j*.6),-8-j,i*1.5,4,hair)
  if(s.ears&&!/hoop|stud|drops/.test(s.ears)){box('ears',metal,i*18,76,0,5,13,11,2.4);box('ears','#616480',i*20,76,0,2,10,9,1);box('ears',metal,i*17,85,0,2,14,4,1,i*.18)}
 })
 if(s.ears&&!/hoop|stud|drops/.test(s.ears))box('ears',metal,0,92,0,33,2.8,4,1.35)
 if(s.headwear){box('headwear',color(s.headwear),0,90,0,34,10,29,4.9);box('headwear',color(s.headwear),0,86,-15,27,2,13,1);box('headwear',ink,0,87,14,8,4,2,.9)}
 if(s.clips)for(let i=0;i<2;i++)for(let j=0;j<3;j++)box('clips',metal,10+i*3,84-i*4,15,5,1,.7,.28,j*1.047)
 return enrich(out,s,box,rod,both)
}
