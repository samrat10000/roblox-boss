// All dimensions in study units. Feet on Y=0, Z faces the lens.
// Portrait studies with their own atlas: A03 Haze, A04 Clover and A06 Echo when loaded.
const fitStudy=p=>p==='A03'||p==='A04'&&typeof cloverStudy!=='undefined'||p==='A06'&&typeof echoStudy!=='undefined'
function geometry(s,pose=0){
 if(fitStudy(s.portraitFit)){
  const base=resolve({preset:s.portraitFit}).selected
  if(Object.keys(s).every(k=>s[k]===base[k]))return redline(s,pose)
 }
 if(s.portraitFit==='A01'){
  const base=resolve({preset:'A01'}).selected
  if(Object.keys(s).every(k=>s[k]===base[k]||(k==="belt"&&s[k]==="belt.keys")||(k==="outer"&&s[k]==="outer.burgundy_track")))return redline(s,pose)
 }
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
 const basic=enrich(out,s,box,rod,both,pose)
 if(!(s.portraitFit==='A01'||fitStudy(s.portraitFit)))return basic
 // Retain the original portrait head through outfit changes.
 const head=['head','hair','glasses','eyes','brows','mouth','ears','headwear','clips']
 const original=resolve({preset:s.portraitFit}).selected
 if([...head,'expression','skin','height','build'].some(k=>s[k]!==original[k]))return basic
 const body=basic.filter(p=>!head.includes(p.slot))
 for(const p of body){
  p.portrait=true
  for(const v of p.pts){v[1]*=1.135;v[0]*=.92}
 }
 return redlineHead(s,pose,head).concat(body)
}

// A05 portrait fit. Apparel is selected by catalog ID, independent of preset.
function tailor(out,s,pose,box,rod,both){
 const loc=s.hair==='hair.short_locs',cap=s.headwear==='headwear.ochre_cap',work=s.outer==='outer.petrol_work',cargo=s.bottoms==='bottoms.stone_cargo',hood=s.top==='top.ochre_hoodie',low=s.shoes==='shoes.black_low'
 const fit=s.portraitFit==='A05'
 if(!(fit||loc||cap||work||cargo||hood||low))return
 const remove=new Set()
 if(loc)remove.add('hair')
 if(cap)remove.add('headwear')
 if(work)remove.add('outer')
 if(cargo)remove.add('bottoms')
 if(low)remove.add('shoes')
 for(let i=out.length-1;i>=0;i--)if(remove.has(out[i].slot)||(work&&out[i].slot==='top'&&Math.abs(out[i].pts.reduce((a,v)=>a+v[0],0)/out[i].pts.length)>13))out.splice(i,1)
 const {cos,sin,PI,pow,abs,sign}=Math, tau=2*PI
 const powS=(x,a)=>sign(x)*pow(abs(x),a)
 // Each ring is [height, half width, half depth, lateral offset, forward offset].
 function loft(slot,col,rows,exp=.55,n=24,warp=null){
  const pts=[],faces=[]
  rows.forEach(([y,w,d,x=0,z=0],j)=>{
   for(let i=0;i<n;i++){
    const t=tau*i/n,u=powS(sin(t),exp),v=powS(cos(t),exp)
    const p=[x+w*u,y,z+d*v]
    if(warp)warp(p,j,t,u,v)
    pts.push(p)
    if(j){let a=(j-1)*n+i,b=(j-1)*n+(i+1)%n;faces.push([a,b,b+n],[a,b+n,a+n])}
   }
  })
  let last=pts.length-n
  for(let i=1;i<n-1;i++)faces.push([0,i+1,i],[last,last+i,last+i+1])
  out.push({slot,id:s[slot],col,rgb:parseInt(col.slice(1),16),pts,faces})
 }
 const navy=s.tint==='tint.original'?'#29364d':color(s.tint),dark='#141d2e',thread='#4e5a71',brass='#ae6b32',stone='#968278',seam='#544741',gold='#c3843d'
 function snap(k,x,y,z,r){
  box(k,'#393134',x,y-.08,z,r*2.3,r*2.3,.42,r)
  box(k,'#b8b1a8',x,y,z+.2,r*2,r*2,.38,r)
  box(k,'#ffedd8',x-r*.28,y+r*.3,z+.41,r*.85,r*.75,.14,.09)
 }
 if(hood&&work)for(const part of out)if(part.slot==='top'&&part.pts.some(v=>v[2]<-9))part.pts.forEach(v=>v[2]*=.7)
 if(hood){
  loft('top',brass,[[58,10,6,0,-3],[61,12,8,0,-3],[65,10,7,0,-4],[67,7,6,0,-4]])
  both(i=>{
   rod('top',brass,i*.6,61.5,i*10,65,8,4.8,4.2)
   rod('top',gold,i*.7,62.5,i*9.9,66,9.1,2.25,1.5)
   rod('top','#744324',i,60.7,i*9,63.8,10.2,.25)
   rod('top',gold,i*1.4,60,i*1.7,54.8,7.1,.32)
  })
 }
 if(work){
  box('outer',navy,0,49,-5,25,25.6,6,1.45)
  both(i=>{
   const k='outer'
   loft(k,navy,[[36.6,5.7,6.8,i*7.15,1],[38.5,6.2,7.4,i*7.3,1],[40,6.05,7.6,i*7.25,1],[48,5.6,7.4,i*7,1],[56,5.65,7.3,i*7,1],[60.7,5.9,6.7,i*7.3,.7],[62.4,4.8,5.3,i*7,.4]],.29,32)
   box(k,navy,i*7.25,37.35,1,12.2,2.6,15.2,.52)
   box(k,dark,i*7.25,38.65,8.55,11.9,.23,.25,.08)
   box(k,thread,i*2,48.5,8.44,.24,23,.28,.07)
   box(k,dark,i*2.32,48.5,8.46,.19,23,.25,.06)
   box(k,dark,i*7.25,51.9,8.5,7.6,6.8,.8,.4)
   box(k,'#30405b',i*7.25,52,8.84,7.23,6.5,.7,.35)
   rod(k,dark,i*7,52,i*7,49,9.24,.18)
   box(k,'#364762',i*7.25,54.5,9.2,7.75,2.4,.78,.3,i*.06)
   rod(k,thread,i*3.5,55.5,i*10.85,55.9,9.64,.14)
   rod(k,dark,i*3.5,53.1,i*10.8,53.55,9.62,.32)
   snap(k,i*7.2,54,9.7,.55)
   for(let j=0;j<5;j++)snap(k,i*2.98,37.4+j*5.6,8.75,i<0?.59:.4)
   rod(k,dark,i*9,44,i*11.5,40.8,8.4,.32)
   rod(k,navy,i*4.7,60.9,i*8.8,59.6,8.9,2.8,1.3)
   rod(k,dark,i*3,60.2,i*9.6,58.5,9.58,.35)
   const start=out.length,x=17.2*i
   loft(k,navy,[[36.8,4,5,x],[39,4.5,5.7,x],[40,5.8,6.8,x],[41.3,5.6,6.9,x],[43,5,6.5,x],[44,5.55,6.7,x],[46,4.9,6.3,x],[49,5.3,6.6,x],[52,4.9,6.3,x],[57,4.9,6.2,x],[60,4.4,5.7,x],[61.8,3.3,4.8,x-i],[62.35,2.6,3,x-i*2]],.68,24,(p,j,t,u,v)=>{
    p[0]-=i*pow(j/12,1.65)*3.9
    if(j>2&&j<9){p[1]+=u*i*sin(j*1.8)*0.68;p[2]+=.41*cos(j*2+t*3)}
   })
   box(k,navy,x,37.65,0,9,3.1,12.3,.75)
   box(k,dark,x,39.13,0,9.2,.36,12.55,.16)
   let a=i*(pose===1?.96:pose===2?(i===1?2.18:.12):.082)
   for(let p of out.slice(start))for(let v of p.pts){
    let dx=v[0]-x,dy=v[1]-59
    v[0]=x+dx*cos(a)-dy*sin(a);v[1]=59+dx*sin(a)+dy*cos(a)
   }
  })
 }
 both(i=>{
  let x=i*7.55
  if(cargo){
   const k='bottoms'
   if(i===1)box(k,seam,0,34.5,6,1.22,5,1.6,.4)
   loft(k,stone,[[3,7.6,7.7],[4,8,8],[5.4,8.2,8.2],[6.6,8,8],[8.2,8.3,8.4],[10,7.9,8],[12,7.5,7.9],[14,7.9,8],[17,7.45,7.5],[21,7.25,7.6],[26,7.2,7.3],[32,6.7,7],[37,6.3,6.7]].map(([y,w,d])=>[y,w,d,i*(w+(y>30?-.04:.45))]),.48,36,(p,j,t,u,v)=>{
    let f=j<8?.62:.25
    p[2]+=f*(sin(t*8+j*.6)+.55*cos(t*13-j))
    p[1]+=j<8?u*i*sin(j*2.2)*1.35+v*.75:0
    if(j<2)p[1]+=Math.max(0,v)*1.2
   })
   for(let n=0;n<2;n++)box(k,n?seam:'#baaa99',i*8,5.3+n*.42,8.4,13,.22,.25,.08,i*.015)
   const q=i*10.4
   box(k,seam,q,22.3,7.4,9.8,13.1,2.9,.84,i*.07)
   loft(k,stone,[[16.05,4.3,1.1,q,7.9],[16.5,4.8,1.65,q,7.9],[18,4.6,1.7,q,7.9],[23,4.45,1.35,q-i*.55,7.9],[26.8,4.55,1.3,q-i*.65,7.9]],.36,28,(p,j,t,u,v)=>{p[2]+=.24*cos(u*8+j*.4);p[1]+=u*i*.45})
   for(let dx of [-3.95,3.95])rod(k,'#c5b1a0',q+dx,17,q+dx-i*.64,25,9.74,.15)
   rod(k,seam,q-4,16.62,q+4,16.62,9.57,.22)
   for(const dx of [-4,0,4])rod(k,dx?seam:'#776459',q+dx,16.8,q+dx-i*.85,26.4,9.42,.2)
   box(k,seam,q,26.2,9.55,10.3,4.35,.83,.35,i*.07)
   box(k,'#a08b7e',q,26.55,9.9,10.1,3.96,.69,.3,i*.07)
   for(let j of [-1,1]){snap(k,q+j*3.9,25.4+i*j*.26,10.3,.36);rod(k,seam,q-4.65,26.5+1.5*j-i*.3,q+4.65,26.5+1.5*j+i*.3,10.3,.15)}
   box(k,'#837166',x,30,-7,9,8,1.1,.5)
  }
  if(low){
   loft('shoes','#201f26',[[0,6.6,9,x,2],[.4,7,9.5,x,2],[2,7,9.5,x,2],[2.6,6.86,9.3,x,2],[4.4,6.75,9,x,2],[6,5.7,7,x,1]],.54)
   box('shoes','#100f16',x,1,2,14.1,2,18.9,.48)
   box('shoes','#494045',x,2,11.42,11,.17,.2,.08)
  }
 })
 const face=['head','eyes','hair','brows','mouth','clips','glasses','ears','headwear']
 if(fit)for(let p of out){
  const isFace=face.includes(p.slot)
  if(p.slot==='eyes'&&p.col==='#aaaebe'&&s.eyes==='eyes.standard'){p.rgb=0x151216;p.col='#151216'}
  if(p.slot==='mouth'){p.rgb=0x361e21;p.col='#361e21'}
  for(let v of p.pts){
   if(p.slot==='torso'&&v[1]>64)v[1]+=1.4
   if(p.slot==='torso'&&v[1]<40)v[1]+=2.6
   if(p.slot==='arms'&&work&&pose===0)v[0]*=1-.13*Math.max(0,(v[1]-37)/24)
   if(work&&p.slot==='outer'&&abs(v[0])<13.9&&v[2]>1&&v[1]<59&&abs(v[0])<6)v[0]+=sign(v[0])*.57
   if(p.slot==='hands'){v[1]=34.35+(v[1]-34)*.97;v[0]*=.98}
   if(isFace){
    v[0]*=.50;v[1]=75.6+(v[1]-64)*.585;v[2]*=.62
    if(p.slot==='eyes'){
     v[0]*=1.19;v[1]=80.6+(v[1]-81.45)*.82
     if(p.col==='#151216'||p.col==='#1b1924')v[0]=sign(v[0])*3.6+(v[0]-sign(v[0])*3.6)*1.19
    }
   }else{
    v[1]*=1.12
    if(['torso','top','outer','arms','hands','leftHand','rightHand','neck','belt','bag'].includes(p.slot))v[0]*=.90
    if(p.slot==='torso'&&v[1]>67)v[0]*=.86
   }
  }
 }
 if(fit&&s.eyes==='eyes.standard'&&s.expression==='expression.neutral'){
  both(i=>{box('eyes','#fff3e1',3.65*i-.42,80.6,8.23,.41,.44,.16,.07)
   rod('eyes','#22191b',i*2,81.43,i*5.62,81.62,8.15,.33)})
 }
 if(loc){
  // Radial rows of individually curved, blunt-ended twists.
  const base=out.length
  for(let row=0;row<2;row++){
   let count=row?26:32
   for(let j=0;j<count;j++){
    let a=tau*(j+(row?.6:.1))/count,front=Math.max(0,cos(a)),side=abs(sin(a))
    let end=77.65+front**5*6.4+sin(j*4.3+row)*.85+row*2.35
    if(!row&&j===0)end=80.9
    if(!row&&(j===1||j===count-1))end=82.35
    let rows=[]
    for(let m=0;m<=11;m++){
     let t=m/11,r=8.4+row*1.4+sin(t*PI)*.85+side*(1.7+row*2.4)*pow(1-t,2)
     let w=(m===0?.55:.85+.08*sin(j*2.4+m*3))*(1-.38*t)
     rows.push([end+(94-end)*t,w,w,sin(a)*r*(1-.27*t)*.91+.33*sin(j*3+t*5)+(front>.75?.34*cos(j*3):0),cos(a)*r*(1-.32*t)+.24*cos(j+t*6)])
    }
    loft('hair',['#161419','#211d22','#131216','#272129'][j%4],rows,1,8)
   }
  }
  loft('hair','#18171b',[[83,8,7.6],[88,9.45,8.9],[92,8,8],[95,3,3]],.84)
  if(cap){
   const k='headwear',tan='#da995a',stitch='#754622'
   loft(k,tan,[[88.2,10.45,10],[88.6,10.6,10.1],[90,10.4,10],[92,10,9.65],[94,9.2,9],[95.7,7.6,7.6],[97,5,5.5],[97.6,2,2.4],[97.7,.35,.35]],.91,48,(p,j,t,u,v)=>{
    p[1]+=v*1.55*(1-j/8)
    if(v>.8&&j<3)p[2]-=Math.max(0,1-abs(u)*3)*4*(1-j/3)
   })
   box(k,stitch,0,97.85,0,1.7,.65,1.7,.3)
   box(k,tan,0,87,-11,18,.85,10,.41,0,-.08)
   box(k,'#211c1c',0,91.75,9.72,7,3.7,1.15,.57)
   box(k,stitch,0,90.15,11.25,7.7,1.7,.6,.26)
   box(k,tan,0,90.55,11.62,7.5,1.25,.32,.13)
   for(let i of [-1,1]){
    box(k,'#e3bc83',i*1.38,90.55,11.86,.36,1.86,.27,.07)
    box(k,'#e3bc83',0,90.55+i*.85,11.86,2.9,.33,.28,.07)
    snap(k,i*4.8,90.35,9.5,.32)
    rod(k,stitch,i*5.7,90,i*5.4,94.4,8.64,.12)
   }
  }
  if(!fit)for(let p of out.slice(base))for(let v of p.pts){v[0]*=1.76;v[1]=64+(v[1]-74.4)*1.36;v[2]*=1.65}
 }
 for(let p of out)if(fit||['bottoms.stone_cargo','outer.petrol_work','hair.short_locs','headwear.ochre_cap'].includes(p.id)){p.detailed=true;p.portrait=fit}
}
