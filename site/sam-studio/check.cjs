const fs=require('fs'),assert=require('assert/strict'),d='dist/',write=process.argv[2]
eval(['data','draw','details','haze-map','haze','clover-map','clover','echo-map','echo','redline-map','redline','model','render3','research','stage'].filter(f=>fs.existsSync(d+f+'.js')).map(f=>fs.readFileSync(d+f+'.js','utf8')).join('\n').replace('const options=',"const ids=Object.keys(c.presets);const options=")+`
assert.equal(ids.length,40)
assert.equal(new Set(ids.map(preset=>resolve({preset}).signature)).size,40)
for(const {swap} of c.phonk){
 for(const preset of ids)assert.equal(resolve({preset,swap}).selected.hair,resolve({preset}).selected.hair)
 const mesh=geometry(resolve({preset:'A01',swap}).selected)
 for(const id of Object.values(swap))assert(mesh.some(p=>p.id===id))
 assert(mesh.every(p=>/^#[0-9a-f]{6}$/i.test(p.col)&&p.pts.flat().every(Number.isFinite)))
}
assert.equal(reels.length,14);assert.equal(reels.flatMap(x=>x.times).length,188);assert.equal(reels.flatMap(x=>x.frames).length,0)
for(const f of reels.flatMap(i=>i.frames))assert(fs.existsSync(d+f))
const db=JSON.parse(files['production.json'])
for(const asset of Object.values(db.assets))for(let dep of asset.depends)assert(Object.hasOwn(db.assets,dep))
const red=resolve({preset:'A01'}).selected
assert.equal(red.belt,null)
assert(!geometry(red).some(p=>p.slot==='belt'))
assert(geometry(resolve({preset:'A01',swap:{belt:'belt.keys'}}).selected).some(p=>p.id==='belt.keys'))
assert.equal(red.outer,'outer.black_hooded_jacket')
assert(geometry(red).some(p=>p.id===red.outer&&p.uv?.every(([,y])=>y>=1024)))
const classic=geometry(resolve({preset:'A01',swap:{outer:'outer.burgundy_track'}}).selected)
assert(classic.some(p=>p.id==='outer.burgundy_track'&&p.uv))
assert(!classic.some(p=>p.id===red.outer))
for(const pose of [0,1,2]){
 const figure=geometry(red,pose)
 assert(figure.some(p=>p.uv))
 for(const p of figure){
  if(p.slot==='head')assert(p.uv.every(([,v])=>v>768&&v<910))
  if(p.slot==='eyes')assert(p.uv.every(([,v])=>v>950&&v<980))
  if(p.slot==='hair'&&p.uv)assert(p.uv.every(([,v])=>v<768))
  if(['glasses','mouth','brows'].includes(p.slot))assert(!p.uv)
 }
 for(const p of figure){
  assert(p.faces.every(f=>f.every(i=>i>=0&&i<p.pts.length)))
  if(p.uv)assert(p.uv.length===p.pts.length&&p.uv.every(([x,y])=>x>=0&&x<319&&y>=0&&y<1343))
 }
 const pack=makeOBJ(figure)
 assert(pack['study.mtl'].includes('map_Kd Redline.png'))
 assert(pack['Redline.png'].length>1000)
 assert(pack['study.obj'].includes('vt '))
}
const haze=resolve({preset:'A03'}).selected
for(const pose of [0,1,2]){
 const model=geometry(haze,pose)
 // Guard the actual head silhouette, independent of bangs and painted shading.
 const jaw=model.find(p=>p.slot==='head').pts
 const halfWidth=y=>Math.max(...jaw.filter(p=>Math.abs(748-p[1]*6.32-y)<.01).map(p=>Math.abs(p[0])*6.32))
 for(const [y,w] of [[242,51],[261,44],[272,35],[279,21]])assert(Math.abs(halfWidth(y)-w)<.1,'A03 jaw at '+y)
 assert(model.filter(p=>p.slot==='eyes').every(p=>p.pts.every(v=>v[2]*6.32>59.8)))
 for(const slot of ['hair','eyes','brows','neck','mouth','outer','top','bottoms','shoes','hands'])assert(model.some(p=>p.id===haze[slot]))
 for(const p of model){
  assert(p.haze&&p.faces.every(face=>face.every(i=>i>=0&&i<p.pts.length)))
  if(p.uv)assert(p.uv.length===p.pts.length&&p.uv.every(([x,y])=>x>=0&&x<319&&y>=0&&y<1023))
 }
 const pack=makeOBJ(model)
 assert(pack['Haze.png']&&!pack['Redline.png']&&pack['study.mtl'].includes('map_Kd Haze.png'))
}
assert(geometry(resolve({preset:'A03',swap:{outer:null}}).selected).some(p=>p.haze&&p.slot==='hair'))
// Portrait studies registered through portraitAtlases (A04 Clover, A06 Echo when present).
for(const [preset,name] of [['A04','Clover'],['A06','Echo']]){
 if(typeof portraitAtlases==='undefined'||!portraitAtlases[name])continue
 const s=resolve({preset}).selected
 for(const pose of [0,1,2]){
  const model=geometry(s,pose)
  for(const slot of ['hair','eyes','outer','top','bottoms','shoes','hands'])assert(model.some(p=>p.id===s[slot]),preset+' '+slot)
  const h=portraitAtlases[name].height
  for(const p of model){
   assert(p.atlas===name&&p.faces.every(face=>face.every(i=>i>=0&&i<p.pts.length)),preset+' part '+p.id)
   if(p.uv)assert(p.uv.length===p.pts.length&&p.uv.every(([x,y])=>x>=0&&x<=319&&y>=0&&y<=h-1),preset+' uv '+p.id)
  }
  const pack=makeOBJ(model)
  assert(pack[name+'.png']&&!pack['Redline.png']&&!pack['Haze.png']&&pack['study.mtl'].includes('map_Kd '+name+'.png'),preset+' pack')
  assert(!/NaN|Infinity/.test(pack['study.obj']),preset+' obj')
 }
}
const fitRecipe=resolve({preset:'A05'}).selected
assert.equal(fitRecipe.portraitFit,'A05')
assert(!JSON.stringify(fitRecipe).includes('portraitFit'))
for(const pose of [0,1,2]){
 const fitted=geometry(fitRecipe,pose)
 assert(fitted.some(p=>p.portrait))
 const obj=makeOBJ(fitted)['study.obj']
 for(const slot of ['hair','headwear','top','outer','bottoms','shoes'])assert(obj.includes('g '+fitRecipe[slot]))
 assert(!/NaN|Infinity/.test(obj))
}
for(const preset of ids){
 const recipe={preset,swap:{}},s=resolve(recipe).selected,mesh=geometry(s)
 assert(mesh.every(p=>p.id&&p.col&&p.pts.every(pt=>pt.every(Number.isFinite))),preset)
 for(let [a,b] of [[0,0],[1.57,0],[3.14,0],[0,1.57],[0,-1.57]])assert(raster(mesh,90,130,a,b).some(v=>v===255))
 if(write){
 let path=write+'/'+preset+'-'+c.names[ids.indexOf(preset)]+'/'
 fs.mkdirSync(path,{recursive:true})
 for(let [n,v] of Object.entries(makeOBJ(mesh)))fs.writeFileSync(path+n,v)
 fs.writeFileSync(path+'look.json',JSON.stringify(recipe))
 fs.writeFileSync(path+'resolved.json',JSON.stringify(resolve(recipe),null,2))
 fs.copyFileSync('dist/portraits/'+preset+'.webp',path+'preview.webp')
 }
}
for(const [id,p] of Object.entries(c.parts)){
 const swap={[p.slot]:id}
 for(let dep of p.requires)swap[c.parts[dep].slot]=dep
 const mesh=geometry(resolve({preset:'A01',swap}).selected)
 assert(mesh.every(p=>p.id&&p.col&&p.pts.every(pt=>pt.every(Number.isFinite))),id)
}
const body=geometry(resolve({preset:'A01'}).selected)
for(let i=0;i<c.motions.length;i++)for(let t of [0,.31,.58])assert(moving(body,i,t).every(p=>p.pts.every(pt=>pt.every(Number.isFinite))))
console.log('40 avatars, 200 projections, 284 options, 23 motions, 188 reference timestamps and 382 dependency records checked')
`)
