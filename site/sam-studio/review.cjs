// Render the actual Studio mesh. Run node build.cjs first. Requires pngjs 7.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {PNG}=require('pngjs')
const [preset,folder,variant]=process.argv.slice(2)
if(!/^A\d\d$/.test(preset)||!folder||(variant&&!(preset==='A01'&&variant==='classic')))
 throw Error('Usage: node review.cjs A03 output-folder [classic for A01 only]')
const dest=path.resolve(folder)
if(fs.existsSync(dest)&&fs.readdirSync(dest).length)throw Error('Choose an empty review directory')
const sources=['data','draw','details','haze-map','haze','clover-map','clover','echo-map','echo','redline-map','redline','model','render3'].filter(f=>fs.existsSync(path.join(__dirname,'dist',f+'.js')))
const code=sources.map(f=>fs.readFileSync(path.join(__dirname,'dist',f+'.js'),'utf8')).join('\n')
const {resolve,geometry,raster,makeOBJ}=new Function(code+'\nreturn {resolve,geometry,raster,makeOBJ}')()
const recipe={preset,swap:variant?{outer:'outer.burgundy_track'}:{}}
const result=resolve(recipe),mesh=geometry(result.selected)
assert(mesh.length&&mesh.every(p=>p.id&&p.pts.flat().every(Number.isFinite)))
fs.mkdirSync(dest,{recursive:true})
const write=(name,data)=>fs.writeFileSync(path.join(dest,name),data)
const json=(name,data)=>write(name,JSON.stringify(data,null,2)+'\n')
const pack=makeOBJ(mesh)
for(const [k,v] of Object.entries(pack))write(k,v)
json('look.json',recipe);json('resolved.json',result)
const half=Math.PI/2
function plate(name,w,h,views,close=false){
 const png=new PNG({width:w*views.length,height:h})
 views.forEach(([yaw,pitch=0,parts=mesh],index)=>{
  const pixels=raster(parts,w,h,yaw,pitch,close)
  let visible=0
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const a=4*(y*w+x),b=4*(y*png.width+index*w+x)
   if(pixels[a+3]){visible++;for(let c=0;c<4;c++)png.data[b+c]=pixels[a+c]}
   else png.data.set([215,218,230,255],b)
  }
  assert(visible>0,name+' view '+index+' is blank')
 })
 write(name+'.png',PNG.sync.write(png))
}
plate('views',336,720,[[0],[-.63],[-half],[Math.PI]])
plate('face',336,336,[0,-.63,-1.05,1.2].map(a=>[a,.04]),true)
plate('profiles',336,336,[-half,-.82,.82,half].map(a=>[a,0]),true)
plate('fit',480,550,[[0,half],[0,-half],[0,0,geometry(result.selected,1)],[0,0,geometry(result.selected,2)]])
// Inspect shape independently from the portrait. Keep camera framing via the torso UV marker.
const bare=mesh.filter(p=>!['hair','glasses','headwear','ears','clips','neck'].includes(p.slot))
const clay=bare.map(p=>({...p,uv:p.slot==='torso'?p.uv:null,rgb:p.slot==='head'?0xccc1b5:p.rgb}))
plate('jaw',336,336,[[0,0,clay],[-.82,0,clay],[-half,0,clay],[half,0,clay]],true)
const slots={}
for(const p of mesh){
 const row=slots[p.slot]??={id:p.id,triangles:0,min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity]}
 row.triangles+=p.faces.length
 for(const v of p.pts)for(let k=0;k<3;k++){
  row.min[k]=Math.min(v[k],row.min[k]);row.max[k]=Math.max(v[k],row.max[k])
 }
}
json('bounds.json',slots)
console.log(preset,mesh.length,'parts',mesh.reduce((n,p)=>n+p.faces.length,0),'triangles',dest)
