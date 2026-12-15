// A06 Echo's original SAM Studio portrait, with separate islands for hidden surfaces.
// Run with pngjs 7 available. The generated map is embedded for offline use.
// Lineup origin: A06 starts at sheet X = 1435. Local X runs 0 to 319, image rows keep their place.
// A05's hand reaches into local x 0 to 13 around rows 414 to 504, so nothing left of x 20 is copied.
const fs=require('fs'),{PNG}=require('pngjs')
const art=PNG.sync.read(fs.readFileSync('dist/lineup.png'))
const width=320,height=1024,origin=1435,tex=new PNG({width,height}),rgb=Buffer.alloc(width*height*3)
const clamp=x=>Math.min(255,Math.max(0,Math.round(x)))
const pixel=(x,y,c)=>tex.data.set([...c.map(clamp),255],4*(width*y+x))
const read=(x,y)=>[0,1,2].map(k=>tex.data[4*(width*y+x)+k])
const sample=(x,y)=>{
 const X=Math.min(art.width-origin-1,Math.max(0,Math.round(x)))
 const i=4*(art.width*Math.round(y)+X+origin)
 return [art.data[i],art.data[i+1],art.data[i+2]]
}
const isBack=([r,g,b])=>g>161&&b-r>8&&g>=r-2&&Math.abs(b-g)<22
const isNavy=([r,g,b])=>b-r>14&&b>30&&r<120
const silver=([r,g,b])=>Math.max(r,g,b)-Math.min(r,g,b)<34&&r>88
const cup=(x,y)=>y>=196&&y<=284&&(x>=84&&x<=124||x>=222&&x<=258)
const faceBox=(x,y)=>x>134&&x<216&&y>238
// 1. Copy the portrait where it is the character.
const queue=[],seen=new Uint8Array(width*height)
for(let y=140;y<=748;y++)for(let x=20;x<300;x++){
 const c=sample(x,y)
 if(isBack(c))continue
 pixel(x,y,c);queue.push(y*width+x);seen[y*width+x]=1
}
const fill=(bad,x,y,dx,dy,lo,hi)=>{
 let a=-1,b=1
 const at=k=>dx?[x+k,y]:[x,y+k]
 const ok=k=>{const [px,py]=at(k);return (dx?px:py)>=lo&&(dx?px:py)<=hi&&seen[py*width+px]}
 while(ok(a)&&bad(...at(a)))a--
 while(ok(b)&&bad(...at(b)))b++
 const A=ok(a)&&!bad(...at(a))?read(...at(a)):null,B=ok(b)&&!bad(...at(b))?read(...at(b)):null
 const t=-a/(b-a)
 pixel(x,y,A&&B?A.map((v,k)=>v*(1-t)+B[k]*t):(A||B||[30,34,70]))
}
// 2. The headphones are geometry. Paint hair under the cups (across the row) and the band (down the strands).
const onCup=(x,y)=>cup(x,y)&&!isNavy(sample(x,y))&&!isBack(sample(x,y))
for(let y=196;y<=284;y++)for(let x=84;x<=258;x++)if(onCup(x,y))fill(onCup,x,y,1,0,70,272)
const onBand=(x,y)=>y<236&&!cup(x,y)&&!faceBox(x,y)&&silver(sample(x,y))
for(let x=90;x<=256;x++)for(let y=146;y<236;y++)if(onBand(x,y))fill(onBand,x,y,0,1,140,240)
// 3. The pale matte halo around the hair silhouette becomes navy, so outer locks never pick it up.
for(let y=144;y<306;y++)for(let x=60;x<290;x++){
 if(faceBox(x,y)||y>290&&x>140&&x<210)continue
 const [r,g,b]=read(x,y)
 if(Math.max(r,g,b)-Math.min(r,g,b)<40&&r>100){
  const v=.8+.2*Math.sin(x*.9+y*.13)
  pixel(x,y,[30*v,36*v,74*v])
 }
}
// 4. The chain belt is geometry.
const onChain=(x,y)=>x>=94&&x<=156&&y>=485&&y<=536&&(([r,g,b])=>Math.max(r,g,b)-Math.min(r,g,b)<38&&r>78)(sample(x,y))
const chainNear=(x,y)=>{for(let d=-2;d<=2;d++)for(let e=-2;e<=2;e++)if(onChain(x+d,y+e))return true;return false}
// The legs are near mirror images about x = 174, so the hidden denim comes from the other hip.
for(let y=483;y<=536;y++)for(let x=92;x<=158;x++){
 if(!chainNear(x,y))continue
 const m=sample(348-x,y)
 if(!isBack(m))pixel(x,y,m)
}
// 5. Grow edge colours into the matte.
for(const p of queue)for(const q of [p-width,p-1,p+1,p+width]){
 if(q<0||q>=seen.length||seen[q])continue
 seen[q]=1;queue.push(q);tex.data.copy(tex.data,4*q,4*p,4*p+4)
}
// Headphone cups keep their own island (atlas x 96 to 175, rows 0 to 79), sampled before cleaning.
// The character's right cup (image x 86 to 122) lands at x 96 to 132, the left (222 to 258) at 136 to 172.
for(let y=200;y<280;y++){
 for(let x=86;x<=122;x++)pixel(x+10,y-200,sample(x,y))
 for(let x=222;x<=258;x++)pixel(x-86,y-200,sample(x,y))
}
// A smooth shell column (x 173 to 175) for the round outer faces of both cups.
for(let y=200;y<280;y++){
 let acc=[0,0,0],n=0
 for(let x=92;x<=108;x++){const c=sample(x,y);if(isBack(c))continue;acc=acc.map((v,k)=>v+c[k]);n++}
 const c=n?acc.map(v=>v/n):[180,182,190]
 for(let x=173;x<=175;x++)pixel(x,y-200,c)
}
// 6. Strand texture for the hidden hair (x 0 to 95, rows 0 to 119). Wave UVs land here.
for(let y=0;y<120;y++)for(let x=0;x<96;x++){
 const u=(x-47)/43,t=y/119
 const glint=Math.exp(-(((t-.3-.08*u)/.13)**2))
 const v=.42+.36*glint-.3*u*u+.05*Math.cos(24*u+3*t)+.04*Math.cos(70*u-4*t)+.06*Math.cos(5*t)
 pixel(x,y,[8+70*v,10+80*v,30+130*v])
}
// 7. Skin without bangs (rows 790 to 909 map image rows 190 to 309, x 96 to 248). Face centre is x = 175.5.
for(let y=190;y<310;y++)for(let x=96;x<249;x++){
 const u=Math.abs(x-175.5)
 const f=1-.30*Math.exp(-(((y-212)/18)**2))-.34*Math.exp(-(((y-293)/7)**2))-.2*(u/62)**3
 const shade=1-.2*Math.exp(-(((y-266)/12)**2+((x-152)/30)**2))-.1*Math.exp(-(((y-244)/9)**2))
 pixel(x,y+600,[228*f*shade,170*f*shade,130*f*shade])
}
// 8. Eyes (rows 930 to 959 map image rows 248 to 277). Only the two eye meshes sample this.
for(let y=248;y<278;y++)for(let x=120;x<230;x++){
 const skin=read(x,y+600)
 const near=[[152,258],[199,258]].some(([cx,cy])=>((x-cx)/14.5)**2+((y-cy)/10)**2<1)
 pixel(x,y+682,near?sample(x,y):skin)
}
// 9. Plain black denim for the back and side panels (x 0 to 95, rows 780 to 1019), from the seam-free thigh.
for(let y=0;y<240;y++)for(let x=0;x<96;x++){
 pixel(x,780+y,sample(100+x*.22,552+((y*.45)%96)).map(c=>c*(.95+.05*Math.cos(x*.21+y*.05))))
}
// 10. Clean grey jersey for the back and sides of the sleeves and shirt (x 252 to 319, rows 790 to 989
// map image rows 296 to 495), taken from the plain middle of the character's right sleeve.
for(let y=296;y<496;y++)for(let x=252;x<320;x++){
 // Rows outside the sleeve's plain run mirror back into it (340 to 450), so no row repeats down a column as a streak.
 const t=(y-296)%220,sy=340+(t<110?t:220-t)
 const cx=172-(56+(sy-312)*.24)
 pixel(x,y+494,sample(cx+(x-285)*.22,sy))
}
// 11. Vest back (x 176 to 319, rows 0 to 139 map image rows 306 to 449). The front's big black diagonal is
// a front-only design, so the back is plain mauve rib knit with black rib at the neck and armholes,
// a few small worn holes, and the ragged dark band above the hem that wraps round from the front.
const hash=(x,y)=>{const h=Math.sin(x*127.1+y*311.7)*43758.5453;return h-Math.floor(h)}
const holes=[[214,32,7,5],[284,48,6,4],[238,86,8,5],[300,104,5,4],[198,112,6,4]]
for(let y=0;y<140;y++)for(let x=176;x<320;x++){
 const u=(x-247.5)/71,iy=306+y*144/139
 const rib=.88+.12*Math.cos(x*2.1)+.05*(hash(x,y)-.5)
 let c=[116*rib,84*rib,103*rib]
 const edge=Math.abs(u)>.9||y<7
 if(edge){const v=.85+.15*Math.cos((Math.abs(u)>.9?y:x)*1.6);c=[42*v,35*v,44*v]}
 const band=iy>428+8*Math.sin(x*.37)+5*Math.sin(x*1.3+2)
 if(band&&!edge){const v=.8+.2*hash(x,y);c=[34*v,27*v,33*v]}
 for(const [hx,hy,rx,ry] of holes){
  const d=((x-hx)/rx)**2+((y-hy)/ry)**2+.35*(hash(x,y)-.5)
  if(d<1&&!edge)c=d<.45?[196,150,150]:[30,24,30]
 }
 pixel(x,y,c)
}
for(let i=0;i<width*height;i++)tex.data.copy(rgb,i*3,i*4,i*4+3)
fs.writeFileSync('dist/echo-map.js','// Generated from lineup.png by echo-atlas.cjs\nvar portraitAtlases=portraitAtlases||{}\nportraitAtlases.Echo={height:'+height+',rgb:atob("'+rgb.toString('base64')+'"),png:"'+PNG.sync.write(tex).toString('base64')+'"}\n')
