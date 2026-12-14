// Haze's original SAM Studio portrait, with separate islands for hidden surfaces.
// Run with pngjs 7 available. The generated map is embedded for offline use.
const fs=require('fs'),{PNG}=require('pngjs')
const art=PNG.sync.read(fs.readFileSync('dist/lineup.png'))
const width=320,height=1024,tex=new PNG({width,height}),rgb=Buffer.alloc(width*height*3)
const clamp=x=>Math.min(255,Math.max(0,Math.round(x)))
const pixel=(x,y,c)=>tex.data.set([...c.map(clamp),255],4*(width*y+x))
const sample=(x,y)=>{
 const i=4*(art.width*Math.round(y)+Math.round(x)+575)
 return [art.data[i],art.data[i+1],art.data[i+2]]
}
const queue=[],seen=new Uint8Array(width*height)
for(let y=121;y<=748;y++)for(let x=34;x<309;x++){
 const c=sample(x,y),[r,g,b]=c
 if(g>161&&b-r>8&&g>=r-2&&Math.abs(b-g)<22)continue
 pixel(x,y,c);queue.push(y*width+x);seen[y*width+x]=1
}
for(const p of queue)for(const q of [p-width,p-1,p+1,p+width]){
 if(q<0||q>=seen.length||seen[q])continue
 seen[q]=1;queue.push(q);tex.data.copy(tex.data,4*q,4*p,4*p+4)
}
for(let y=0;y<120;y++)for(let x=0;x<320;x++){
 if(x<96){
  const u=(x-47)/43,t=y/119
  const glint=Math.exp(-(((t-.31-.08*u)/.14)**2))
  const v=141+52*glint-51*u*u+7*Math.cos(24*u+3*t)+4*Math.cos(72*u-4*t)+13*Math.cos(5*t)
  pixel(x,y,[v+6,v-6,v+15])
 }else{
  const u=x-208
  const fade=(.7+.28*Math.cos(u*.013))*(.94+.04*Math.cos(7*y+x*.1))
  pixel(x,y,sample(144+Math.sin(u*.025)*13,370+y*.61).map(a=>a*fade))
 }
}
// Move the pendant to its own island and rebuild the cotton underneath.
for(let y=312;y<=378;y++)for(let x=146;x<=201;x++){
 if(y>350&&x>165&&x<187)pixel(x-161,y+300,sample(x,y))
 const u=Math.abs(x-174)
 const a=Math.min(1,Math.max(0,(y-312)/6),Math.max(0,(378-y)/3),Math.max(0,(Math.max(13,30-(y-312)*.44)-u)/5))
 const fill=sample(128+(x-146)*.41,y+41)
 pixel(x,y,sample(x,y).map((v,k)=>v*(1-a)+fill[k]*a))
}
// Skin is free of bangs. Only the two eye meshes sample the visible eye.
for(let y=155;y<300;y++)for(let x=98;x<246;x++){
 const u=Math.abs(x-172)
 const f=1-.37*Math.exp(-(((y-201)/15)**2))-.36*Math.exp(-(((y-282)/6)**2))-.21*(u/65)**3
 const e=Math.exp(-(((u-24)/19)**2+((y-239)/14)**2))
 const shade=1-.31*Math.exp(-(((y-247)/10)**2+((x-150)/28)**2))-.12*Math.exp(-(((y-226)/10)**2))
 const skin=[240*f*shade-53*e,207*f*shade-65*e,186*f*shade-56*e]
 pixel(x,y+610,skin)
 if(y>225&&y<259)pixel(x,y+740,y>=232&&y<=249&&u>=13&&u<=37?sample(172+u,y):skin)
 // Remove the visible eye, cheek and forehead from the hair island.
 if(y>=196&&y<272&&x>=116&&x<225&&((x>175&&x<214&&y>218)||(x>183&&x<198&&y>201)||y>251)){
  const v=119+14*Math.sin(.4*x+.16*y)+5*Math.cos(x)
  pixel(x,y,[v+6,v-6,v+15])
 }
}
// A soft lilac edge under the fringe instead of a hard face boundary.
for(let y=191;y<241;y++)for(let x=170;x<=213;x++){
 const a=Math.min(1,Math.max(0,(y-192)/17),Math.max(0,(x-170)/11))
 const c=sample(x,y)
 const p=(y*width+x)*4
 if(c[0]-c[1]<22&&y<222)pixel(x,y,c.map((v,k)=>v*(1-a*.36)+tex.data[p+k]*a*.36))
}
// Separate clean fabric under the chain and cargo flaps.
for(let y=0;y<214;y++)for(let x=0;x<92;x++){
 const sx=145+15*Math.sin(x*.047),sy=368+y*.38
 pixel(x,774+y,sample(sx,sy).map(c=>c*(.93+.07*Math.cos(x*.13+y*.03))))
 pixel(x+228,774+y,sample(211+15*Math.sin(x*.066),629+y*.35))
}
for(let i=0;i<width*height;i++)tex.data.copy(rgb,i*3,i*4,i*4+3)
fs.writeFileSync('dist/haze-map.js','// Generated from lineup.png by haze-atlas.cjs\nconst hazeRGB=atob("'+rgb.toString('base64')+'"),hazePNG="'+PNG.sync.write(tex).toString('base64')+'"\n')
