// A04 Clover's original SAM Studio portrait, with separate islands for hidden surfaces.
// Run with pngjs 7 available. The generated map is embedded for offline use.
// Lineup origin: A04 starts at sheet X = 856. Local X runs 0 to 319, image rows keep their place.
const fs=require('fs'),{PNG}=require('pngjs')
const art=PNG.sync.read(fs.readFileSync('dist/lineup.png'))
const width=320,height=1280,origin=856,tex=new PNG({width,height}),rgb=Buffer.alloc(width*height*3)
const clamp=x=>Math.min(255,Math.max(0,Math.round(x)))
const pixel=(x,y,c)=>tex.data.set([...c.map(clamp),255],4*(width*y+x))
const read=(x,y)=>[0,1,2].map(k=>tex.data[4*(width*y+x)+k])
const sample=(x,y)=>{
 const i=4*(art.width*Math.round(y)+Math.round(x)+origin)
 return [art.data[i],art.data[i+1],art.data[i+2]]
}
const isBack=([r,g,b])=>g>161&&b-r>8&&g>=r-2&&Math.abs(b-g)<22
const isHair=([r,g,b])=>r-g>16&&r-b>8&&r<200&&g<120
const strapX=y=>165+.375*(450-y)
const strap=(x,y)=>y>=312&&y<=482&&(Math.abs(x-strapX(y))<6||Math.abs(x-strapX(y))<11&&(([r,g])=>r-g>22)(sample(x,y)))
const bag=(x,y)=>x>=88&&x<=166&&y>=468&&y<=545
// 1. Copy the portrait where it is the character, then grow edge colours into the matte.
const queue=[],seen=new Uint8Array(width*height)
for(let y=121;y<=748;y++)for(let x=20;x<300;x++){
 const c=sample(x,y)
 if(isBack(c))continue
 pixel(x,y,c);queue.push(y*width+x);seen[y*width+x]=1
}
// 3. Rebuild the sweater under the strap and loose hair. The stripes run across, so fill along the row.
const fillRow=(y,bad,lo,hi)=>{
 for(let x=lo;x<=hi;x++){
  if(!bad(x,y))continue
  let a=x-1,b=x+1
  while(a>=lo&&bad(a,y))a--
  while(b<=hi&&bad(b,y))b++
  const L=a>=lo?read(a,y):null,R=b<=hi?read(b,y):null
  const t=(x-a)/(b-a)
  pixel(x,y,L&&R?L.map((v,k)=>v*(1-t)+R[k]*t):(L||R||[30,28,32]))
 }
}
const fixed=new Uint8Array(width*height)
const hairOnCloth=(x,y)=>(x<122||x>222)&&(isHair(sample(x,y))||isBack(sample(x,y))||(([r,g,b])=>r>150&&g>150)(sample(x,y)))
// Hair over the sleeves first copies the same column one stripe period (69 rows) above or below,
// because the sleeve stripes tilt and a fill along the row leaves dashes across them.
const P=69
for(let y=316;y<=492;y++)for(let x=56;x<=290;x++){
 if(!hairOnCloth(x,y)||strap(x,y))continue
 for(const v of [y-P,y+P,y-2*P,y+2*P])if(v>=300&&v<=492&&!hairOnCloth(x,v)&&!strap(x,v)&&!isBack(sample(x,v))){pixel(x,y,sample(x,v));fixed[y*width+x]=1;break}
}
for(let y=300;y<=492;y++){
 fillRow(y,(x,y)=>strap(x,y)||(y>=316&&hairOnCloth(x,y)&&!fixed[y*width+x]),56,290)
}
// Hair hangs outside the sleeves. Carry each sleeve's edge colour outward so the side never shows strands.
// Sweater knit is either neutral black or olive; hair is red-brown and its edges are pale.
const cloth=(x,y)=>{const [r,g,b]=sample(x,y);return Math.max(r,g,b)-Math.min(r,g,b)<14&&r<75||g>=r-4&&g>b+25&&g<170}
for(let y=300;y<=496;y++){
 let e=50;while(e<140&&!(cloth(e,y)&&cloth(e+1,y)&&cloth(e+2,y)))e++
 if(e<140)for(let x=30;x<e;x++)pixel(x,y,read(e+2,y))
 let f=300;while(f>205&&!(cloth(f,y)&&cloth(f-1,y)&&cloth(f-2,y)))f--
 if(f>205)for(let x=f+1;x<315;x++)pixel(x,y,read(f-2,y))
}
// The star clips are geometry. Paint hair under them, filling down each column along the strands.
const clip=(x,y)=>(((x-207)**2+(y-202)**2<14**2)||((x-219)**2+(y-219)**2<12**2))&&(([r,g,b])=>r>118&&g>110||Math.max(r,g,b)-Math.min(r,g,b)<20&&r>70)(sample(x,y))
for(let x=188;x<238;x++){
 for(let y=184;y<238;y++){
  if(!clip(x,y))continue
  let a=y-1,b=y+1
  while(a>180&&clip(x,a))a--
  while(b<240&&clip(x,b))b++
  const t=(y-a)/(b-a),A=read(x,a),B=read(x,b)
  pixel(x,y,A.map((v,k)=>v*(1-t)+B[k]*t))
 }
}
// The pale matte halo around the hair silhouette becomes hair, so outer locks never pick it up.
for(let y=150;y<296;y++)for(let x=60;x<290;x++){
 if(x>124&&x<222&&y>244)continue
 const [r,g,b]=read(x,y)
 if(Math.max(r,g,b)-Math.min(r,g,b)<46&&r>118){
  const v=.8+.2*Math.sin(x*.9+y*.13)
  pixel(x,y,[92*v,46*v,47*v])
 }
}
// 4. Under the satchel, mirror the character's left side across the centre line (x = 172).
for(let y=466;y<=545;y++)for(let x=86;x<=168;x++){
 if(!bag(x,y)&&!strap(x,y))continue
 const m=sample(344-x,y)
 if(!isBack(m))pixel(x,y,m)
}
// Collar and shoulder under the strap.
for(let y=300;y<=320;y++)fillRow(y,(x,y)=>x>212&&x<236&&strap(x,y+4),200,250)
for(const p of queue)for(const q of [p-width,p-1,p+1,p+width]){
 if(q<0||q>=seen.length||seen[q])continue
 seen[q]=1;queue.push(q);tex.data.copy(tex.data,4*q,4*p,4*p+4)
}
// 2. The satchel gets its own island (atlas x 96 to 176, rows 0 to 79), sampled before cleaning.
for(let y=466;y<=545;y++)for(let x=88;x<=168;x++)pixel(x+8,y-466,sample(x,y))
// 5. Strand texture for the hidden hair (x 0 to 95, rows 0 to 119). Wave UVs land here.
for(let y=0;y<120;y++)for(let x=0;x<96;x++){
 const u=(x-47)/43,t=y/119
 const glint=Math.exp(-(((t-.3-.08*u)/.13)**2))
 const v=.42+.36*glint-.3*u*u+.05*Math.cos(24*u+3*t)+.04*Math.cos(70*u-4*t)+.06*Math.cos(5*t)
 pixel(x,y,[34+118*v,14+70*v,17+66*v])
}
// Clean knit for the sweater back (x 180 to 319, rows 0 to 119 hold the cuff rib).
for(let y=0;y<120;y++)for(let x=180;x<320;x++){
 const rib=.88+.12*Math.cos(x*1.3)
 pixel(x,y,sample(84+(x%14),468+(y%22)).map(c=>c*rib))
}
// 6. Skin without bangs (rows 790 to 909 map image rows 190 to 309, x 96 to 248).
for(let y=190;y<310;y++)for(let x=96;x<249;x++){
 const u=Math.abs(x-172)
 const f=1-.30*Math.exp(-(((y-215)/18)**2))-.34*Math.exp(-(((y-298)/7)**2))-.2*(u/62)**3
 const shade=1-.22*Math.exp(-(((y-270)/12)**2+((x-150)/30)**2))-.1*Math.exp(-(((y-248)/9)**2))
 pixel(x,y+600,[228*f*shade,168*f*shade,128*f*shade])
}
// 7. Eyes (rows 930 to 959 map image rows 248 to 277). Only the two eye meshes sample this.
for(let y=248;y<278;y++)for(let x=120;x<224;x++){
 const skin=read(x,y+600)
 const near=[[146.5,259],[196.5,259]].some(([cx,cy])=>((x-cx)/15.5)**2+((y-cy)/10)**2<1)
 pixel(x,y+682,near?sample(x,y):skin)
}
// 8. Plain denim for the back and side panels (x 0 to 95, rows 780 to 1019).
for(let y=0;y<240;y++)for(let x=0;x<96;x++){
 pixel(x,780+y,sample(196+x*.55,548+y*.74).map(c=>c*(.95+.05*Math.cos(x*.21+y*.05))))
}
// Clean sweater body for the back (x 252 to 319, rows 790 to 989 map image rows 296 to 495).
for(let y=296;y<496;y++)for(let x=252;x<320;x++)pixel(x,y+494,read(124+Math.round((x-252)*.55),y))
// 9. Long hair over the shoulders, kept as the portrait drew it (rows 1030 to 1229 map image rows 240 to 439).
// The character's right side (image x 56 to 150) lands at x 0 to 94, the left (195 to 289) at 150 to 244.
// Strap, sweater and matte in a row take the nearest hair colour along that row, so locks never pick them up.
const hairy=(x,y)=>{const c=sample(x,y);return !isBack(c)&&c[0]>=c[1]+7&&c[0]>=c[2]&&c[0]<140&&!strap(x,y)}
for(let y=240;y<440;y++)for(const [x0,x1,dx] of [[56,150,-56],[195,289,-45]]){
 const xs=[];for(let x=x0;x<=x1;x++)if(hairy(x,y))xs.push(x)
 for(let x=x0;x<=x1;x++){
  const near=xs.length?xs.reduce((a,b)=>Math.abs(b-x)<Math.abs(a-x)?b:a):null
  pixel(x+dx,y+790,near===null?[60,28,30]:sample(near,y))
 }
}
for(let i=0;i<width*height;i++)tex.data.copy(rgb,i*3,i*4,i*4+3)
fs.writeFileSync('dist/clover-map.js','// Generated from lineup.png by clover-atlas.cjs\nvar portraitAtlases=portraitAtlases||{}\nportraitAtlases.Clover={height:'+height+',rgb:atob("'+rgb.toString('base64')+'"),png:"'+PNG.sync.write(tex).toString('base64')+'"}\n')
