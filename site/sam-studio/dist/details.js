const series=k=>Object.keys(c.parts).filter(x=>c.parts[x].slot===k)
for(const [id,p] of Object.entries(c.parts))if(p.color)palette[key(id)]=p.color
const order=id=>id&&c.parts[id].drop===undefined?series(c.parts[id].slot).indexOf(id):0
const hues='b65b34 775094 c19c70 e7e4dd 273c37 e597b4 723447 16171d 9294a5 9d343b 342b47 191e36 312833 b66c34 23737b 663626 494968 bc6033 195960 dbb463 523433 713e5f 858085 2b2225 604342 706876 9d8057 925430 ece6d9 88858b c5bbb1 1a1c2c 316357 d5d4d2 553626'.split(' ')
const tones='ba4328 6caeac 303d69 c77b96 b48335 383439 eee4d9 221e29 903758 2c6e72 b48458 335588 673953 253754 d5b447 eee6df 565963 6e8264 714675 c6afa0 272e41'.split(' ')
Object.values(c.parts).forEach(()=>{})
for(let [k,list,offset] of [['hair',hues,7],['top',tones,7],['bottoms','345697 e7e1db 723449 557793 6d7345 575c6e 302f42 222c45 a38059 252536 513977 a6a398 753922'.split(' '),7],['eyes','8b6f3b e39138 27768e 647331 5695ce 616386 687490 5f3929 93634a 623021 435062 947577 9acfe7 241e23 ab6927 775596 7d9056 9a2c46 6a7980 242335 258375 196499'.split(' '),3],['shoes','f0ece1 ad3726 e9c59d 465e3f 273760 b87a49 965f38 997eae 3b3131 66452f 6ba8d4 994631'.split(' '),3]]){
 series(k).slice(offset).forEach((id,i)=>palette[key(id)]='#'+list[i])
}
for(const [id,p] of Object.entries(c.parts))if(p.color)palette[key(id)]=p.color
Object.assign(palette,{oxide:'#a13e31',ocean:'#2a6896',moss:'#737e4a',ivory:'#f0e4cc',ink:'#22212a',lilac:'#aa90c4',rust:'#c76c37',leather:'#643728',wrist_wrap:'#e8ded3'})
for(let k of ['glasses','headwear','ears','neck','bag','belt','clips'])series(k).forEach((id,i)=>palette[key(id)]??='#'+tones[(i*3+k.length)%tones.length])
function enrich(out,s,box,rod,both,pose){
 const kt=key(s.top),hi=order(s.hair),H=color(s.hair),top=s.outer?'outer':'top',tint=key(s.tint)==='original'?color(s[top]):color(s.tint),material=key(s.fabric),index=order(s.top),exp=key(s.expression)
 const tintPart=(p,col)=>{p.col=col;p.rgb=parseInt(col.slice(1),16)}
 for(const p of out){
 if(p.slot===top&&p.col===color(s[top]))tintPart(p,tint)
 if(['glasses','ears','clips','belt','neck'].includes(p.slot)&&s[p.slot]&&order(s[p.slot])>0)tintPart(p,color(s[p.slot]))
 }
 const light='#e9ddcd',dk='#292633'
 if(hi>=7){
  const h=key(s.hair),l=hi%5
  both(i=>{
   if(/bun|puff|coil|curl|crown|roll/.test(h))for(let j=0;j<6;j++)box('hair',H,i*(12+4*Math.cos(j)),88+4*Math.sin(j),-2-j,8+l,10,10,4,j)
   if(/braid|tails|plait|ponytail|veil/.test(h))for(let j=0;j<7;j++)box('hair',H,i*(14+Math.sin(j)*2),80-j*5,-5,7-j*.5,10,7,3,i*(j%2?.5:-.5))
   if(/bob|shag|layers|mullet|lob|wave|part|flick/.test(h))for(let j=0;j<4;j++)box('hair',H,i*(14+j*.7),76,6-j*5,5,17+l*3+j,7,2.4,i*(j%2?.17:-.06))
  })
  for(let j=-3;j<=3;j++)box('hair',H,3*j,90+l*Math.cos(j),4,5,6+l*1.6,11,2.3,Math.sin(hi*2)*.8+j*.18)
 }
 let z=s.outer?8.25:6.7
 if(!s.outer&&index>=7){
  if(index%3===0)for(let j=0;j<4;j++)box('top',light,0,40+j*5,z,22,1.6,.35,.1)
  if(index%3===1)both(i=>{rod('top',light,i*7,61,0,53,z,1.7,.4);box('top',dk,i*7,46,z,6,6,.6,.25)})
  if(index%3===2){box('top',dk,0,49,z,1,24,.4,.2);for(let j=0;j<5;j++)box('top',light,1,40+j*4,z+.3,.8,.8,.5,.2)}
 }
 if(material!=='cotton'){
 const open=['burgundy_track','petrol_work'].includes(key(s.outer))
 both(i=>{const x=i*9
 if(material==='knit')for(let j=0;j<11;j++)box(top,dk,x,39+j*2,z,6,.33,.35,.1)
 if(material==='denim')for(let j=0;j<10;j++)box(top,light,x,39+j*2,z,.34,1,.34,.1)
 if(material==='leather')rod(top,dk,x,38,i*6,58,z,.86,.5)
 if(material==='satin')rod(top,light,i*10,38,i*10,59,z,.45,.45)
 })
 }
 let bi=order(s.bottoms),si=order(s.shoes)
 both(i=>{
 if(bi>=7){box('bottoms',bi%2?light:dk,i*(bi%3?12:7),21,7.3,bi%3?.65:1.3,29,.45,.1)
 if(bi%2===0)for(let j=0;j<3;j++)box('bottoms',dk,i*7,11+j*4,7.4,8,.7,.3,.1,i*.15)}
 if(si>=3){for(let j=0;j<3;j++)box('shoes',light,i*7,2.4+j,10.6,6,.35,.35,.1)
 if(si%2)box('shoes',color(s.shoes),i*7,6,5,12,4,6,1)}
 if(s.ears&&/hoop|stud|drops/.test(s.ears))box('ears',color(s.ears),i*15,69,5,2,order(s.ears)+1,2,.9)
 if(s.bag)box('bag',light,-9+i*4,36,13.4,.6,5,.6,.2)
 })
 if(s.headwear&&order(s.headwear)>0){const j=order(s.headwear);box('headwear',color(s.headwear),0,86,5,36,3,j%2?22:30,1);if(j%2)box('headwear',color(s.headwear),0,96,0,6,6,6,3)}
 const e=order(s.expression),open=[2,3,10,12,13,19].includes(e)
 for(let p of out){
 if(p.slot==='eyes'&&p.col==='#583837')tintPart(p,color(s.eyes,'#583837'))
 if(p.slot==='eyes'&&p.col==='#fff8ef'&&p.pts[0][2]>12.4)tintPart(p,'#ffffff')
 if(p.slot==='eyes'&&key(s.eyes)!=='closed'&&p.col==='#1b1924'&&p.pts[0][1]<75.7)tintPart(p,color(s.eyes,'#281f24'))
 for(let v of p.pts){
 if(p.slot==='eyes'){const i=Math.sign(v[0]);v[1]=74+(v[1]-74)*([8,15].includes(e)||e===7&&i>0?.22:[3,6,13,18,19].includes(e)?1.28:.93+order(s.eyes)%4*.046);v[0]+=i*(order(s.eyes)%3-1)*.38}
 if(p.slot==='brows'){v[1]+=([3,13,19].includes(e)?1.7:e===6&&v[0]>0?1.65:0)+(Math.abs(v[0])-6)*([4,9,13].includes(e)?-.35:[5,10,17].includes(e)?.36:0)}
 if(p.slot==='mouth')v[1]+=Math.abs(v[0])*([1,2,7,16].includes(e)?.55:[4,5,9,15,17].includes(e)?-.45:0)+(e===11?v[0]*.55:0)
 }
 }
 if(open)box('mouth','#53232c',0,69,12,3+e%4,1+e%3,1,.5)
 if(e===16||e===9)both(i=>box('mouth',e===9?'#8fcddc':'#e08276',i*8,71,11.8,3,1,.5,.2))
 tailor(out,s,pose,box,rod,both)
 const height=[1,.93,1.055,.89][order(s.height)],width=[1,.88,1.1][order(s.build)]
 for(let p of out)for(let v of p.pts){v[1]*=height;if(!['head','eyes','hair','brows','mouth','clips','glasses','ears','headwear'].includes(p.slot))v[0]*=width}
 return out
}
