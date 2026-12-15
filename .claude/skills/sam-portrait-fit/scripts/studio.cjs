// Run from site/sam-studio: node ../../.claude/skills/sam-portrait-fit/scripts/studio.cjs A04 out.png [zoom]
// Renders the way the SAM Studio workbench draws a character (2.5x supersampled, then averaged down), at 8 yaws.
// YAWS=0,-0.63 picks yaws; HIDE=12,40 leaves out parts by index (to find which part makes a flaw). Needs pngjs.
const fs=require('fs'),{PNG}=require('pngjs'),d='dist/'
const src=['data','draw','details','haze-map','haze','clover-map','clover','echo-map','echo','redline-map','redline','model','render3'].filter(f=>fs.existsSync(d+f+'.js')).map(f=>fs.readFileSync(d+f+'.js','utf8')).join('\n')
global.atob=s=>Buffer.from(s,'base64').toString('binary')
const {resolve,geometry,raster}=new Function(src+'\nreturn {resolve,geometry,raster}')()
const [P,out,zoomArg]=process.argv.slice(2),zoom=zoomArg==='zoom'
const hide=new Set((process.env.HIDE||'').split(',').filter(Boolean).map(Number))
const mesh=geometry(resolve({preset:P,swap:{}}).selected,0).filter((p,i)=>!hide.has(i))
const cw=300,ch=460,S=2.5,W=Math.round(cw*S),H=Math.round(ch*S)
const yaws=process.env.YAWS?process.env.YAWS.split(',').map(Number):[0,-.63,-Math.PI/2,-2.3,Math.PI,2.3,Math.PI/2,.63]
const png=new PNG({width:cw*yaws.length,height:ch})
yaws.forEach((y,k)=>{
 const big=raster(mesh,W,H,y,0.035,zoom)
 for(let Y=0;Y<ch;Y++)for(let X=0;X<cw;X++){
  const acc=[0,0,0];let n=0
  for(let dy=0;dy<3;dy++)for(let dx=0;dx<3;dx++){const sx=Math.min(W-1,Math.floor((X+dx/3)*S)),sy=Math.min(H-1,Math.floor((Y+dy/3)*S)),i=(sy*W+sx)*4
   if(big[i+3]){acc[0]+=big[i];acc[1]+=big[i+1];acc[2]+=big[i+2]}else{acc[0]+=243;acc[1]+=243;acc[2]+=240};n++}
  const o=(Y*png.width+k*cw+X)*4;png.data[o]=acc[0]/n;png.data[o+1]=acc[1]/n;png.data[o+2]=acc[2]/n;png.data[o+3]=255
 }
})
fs.writeFileSync(out,PNG.sync.write(png))
