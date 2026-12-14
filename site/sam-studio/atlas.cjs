// Build the offline UV texture from the original SAM sheet. Requires pngjs 7.
const fs=require('fs'),{PNG}=require('pngjs')
const sheet=PNG.sync.read(fs.readFileSync('dist/lineup.png'))
const width=320,height=1344,atlas=new PNG({width,height}),raw=Buffer.alloc(width*height*3)
// Extrude edge texels into the matte to avoid bright seams on curved silhouettes.
const queue=[],used=new Uint8Array(width*height)
for(let i=0;i<used.length;i++){
 const y=Math.floor(i/width),x=i%width,p=(sheet.width*y+x)*4
 const [r,g,b]=sheet.data.subarray(p,p+3)
 const inside=y>311&&y<471&&Math.abs(x-172)<(y<458?79+(y-312)*.35:128)
 if(y<127||y>748||x<38||x>304||!inside&&g>149&&b>165&&Math.abs(r-b)<40)continue
 used[i]=1;queue.push(i);sheet.data.copy(atlas.data,i*4,p,p+4)
}
for(let i of queue)for(let j of [i-1,i+1,i-width,i+width]){
 if(j<0||j>=used.length||used[j])continue
 used[j]=1;queue.push(j);atlas.data.copy(atlas.data,j*4,i*4,i*4+4)
}
// Dedicated islands above the portrait for strand highlights and wraparound jersey.
for(let y=0;y<120;y++)for(let x=0;x<320;x++){
 const p=4*(width*y+x)
 if(x<96){
  const u=(x-47)/43,t=y/118
  const fiber=Math.cos(40*u+.9*Math.sin(6*t))+Math.cos(84*u+4*t)
  const sheen=Math.exp(-((t-.34+.09*u*u+.05*u)**2)/.011)+.44*Math.exp(-((t-.76-.05*u)**2)/.008)
  const val=14+16*(1-u*u)+fiber*2.2+sheen*(28+fiber*3)*(1-u*u)+5*Math.sin(8*u)
  atlas.data.set([val,val-1,val+8,255],p)
 }else{
  const u=(x-207)/106,v=y/119
  const src=4*(width*(346+Math.round(57*v))+Math.round(132+13*Math.sin(u*5)))
  const wrinkle=(.065*Math.sin(33*v+5*u)+.13*Math.cos(56*v-3*u)+.08*Math.sin(98*v+6*u))*v*v
  const rib=v>.91?.76+.14*Math.cos(141*u):1
  const stripe=Math.abs(u-.48)<.068||Math.abs(u-.752)<.064
  for(let k=0;k<3;k++){
   const c=stripe&&v<.905?[222,214,224][k]:atlas.data[src+k]
   atlas.data[p+k]=Math.min(255,c*rib*(.97+wrinkle+.035*Math.sin(3*x+7*y)))
  }
  atlas.data[p+3]=255
 }
}
// The side panel samples the darker outer denim. Reserve the left atlas gutter.
for(let y=469;y<734;y++)for(let x=0;x<37;x++){
 const u=x/36,v=(y-469)/265
 const sx=Math.round(224+20*v+16*u)
 const sy=Math.round(y+Math.sin(u*6.28+v*19)*3)
 const source=4*(width*sy+sx),p=4*(width*y+x)
 const gain=.68+.07*Math.cos(u*6.28)+.07*Math.sin(3*x+5*y)
 for(let c=0;c<3;c++)atlas.data[p+c]=atlas.data[source+c]*gain
 atlas.data[p+3]=255
}
// Isolate skin, eyes and hair so that no facial features repeat on a turning head.
for(let y=159;y<300;y++)for(let x=96;x<248;x++){
 const u=Math.abs(x-172),p=4*(width*y+x)
 const falloff=Math.min(1,Math.max(0,(u-25)/41))
 const shade=1-.34*falloff**1.4-.42*Math.exp(-(((y-196)/16)**2))-.56*Math.exp(-(((y-286)/6.8)**2))
  -.12*Math.exp(-(((y-257)/3.5)**2+((u-24)/20)**4))-.11*Math.exp(-(((y-239)/5)**2))
 const socket=Math.exp(-(((u-23)/20)**2+((y-242)/14)**2))
 const blush=Math.exp(-(((u-29)/21)**2+((y-256)/8)**2))
 const skin=[238-45*socket,181-69*socket-25*blush,139-46*socket-13*blush].map(v=>Math.round(v*shade))
 atlas.data.set([...skin,255],p+610*width*4)
 const eye=u>=8&&u<=39&&y>=239&&y<=251
 const ink=eye?sheet.data.subarray(4*(sheet.width*y+x),4*(sheet.width*y+x)+3):skin
 if(y>=230&&y<=259)atlas.data.set([...ink,255],p+720*width*4)
 // Keep the painted fringe, extend dark hair under the face boundary.
 if(y>=200&&y<=288&&u<61){
  const r=atlas.data[p],g=atlas.data[p+1],b=atlas.data[p+2]
  if(r>58||r>b+4||u<41&&y>=222||g>58){
   const t=23+6*Math.cos(.52*x+.07*y)+3*Math.sin(x*2+.3*y)
   atlas.data.set([t,t-1,t+7,255],p)
  }
 }
}
// Hair tips and reverse-facing locks must never sample the matte or the collar.
for(let y=120;y<300;y++)for(let x=44;x<291;x++){
 const p=4*(width*y+x),[r,g,b]=atlas.data.subarray(p,p+3)
 if(y<284&&(r>115||g>115||r>b+10)){
  const v=24+7*Math.sin(x*.37+y*.27)+4*Math.sin(x*.18-y*.32)
  const a=r>b+10?1:Math.min(1,(Math.max(r,g)-115)/55)
  atlas.data.set([r*(1-a)+v*a,g*(1-a)+(v-1)*a,b*(1-a)+(v+7)*a,255],p)
 }
}
// Neck gradient with occlusion below the jaw.
for(let y=780;y<870;y++)for(let x=4;x<83;x++){
 const t=Math.max(0,Math.min(1,(y-812)/25)),a=.4+.52*t-.13*((x-43)/39)**2
 atlas.data.set([227*a,166*a,129*a,255],4*(width*y+x))
}
// Reconstruct the left pocket from the unobstructed denim on the right.
for(let y=486;y<=563;y++)for(let x=111;x<=156;x++){
 const a=Math.max(0,Math.min(1,(x-111)/10,(156-x)/6,(y-486)/4,(563-y)/8))
 const p=4*(width*y+x),q=4*(width*y+344-x)
 for(let k=0;k<3;k++)atlas.data[p+k]=Math.round(atlas.data[p+k]*(1-a)+atlas.data[q+k]*a)
}
// A01 garment UV island. The source photo stays outside the project.
const source=process.argv[2]
if(!source)throw Error('Supply the original 736 x 1307 jacket reference PNG')
const ref=PNG.sync.read(fs.readFileSync(source))
if(ref.width!==736||ref.height!==1307)throw Error('Unexpected jacket reference dimensions')
for(let y=1024;y<height;y++)for(let x=0;x<width;x++){
 const p=4*(width*y+x)
 const X=355+(x-160)*2,Y=66+2*(y-1024)
 let rgb=[25,24,27]
 if(Y>=76&&Y<626&&X>88&&X<620){
  const q=4*(ref.width*Y+X)
  if(ref.data[q+1]<144)rgb=rgb.map((_,k)=>{
   const a=q+k,b=a+ref.width*4
   return Math.min(210,3+1.12*(ref.data[a]+ref.data[a+4]+ref.data[b]+ref.data[b+4])/4)
  })
 }
 atlas.data.set([...rgb,255],p)
}
for(let i=0;i<used.length;i++)atlas.data.copy(raw,i*3,i*4,i*4+3)
fs.writeFileSync('dist/redline-map.js', '// Generated by atlas.cjs from lineup.png\nconst redlineRGB=atob("'+raw.toString('base64')+'"),redlinePNG="'+PNG.sync.write(atlas).toString('base64')+'"\n')
