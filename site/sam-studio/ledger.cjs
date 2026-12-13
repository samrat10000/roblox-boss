const c=require('./AvatarKit/catalog.json'),resolve=require('./AvatarKit/resolve.cjs')
let db={schema:'sam-studio/3',license:'Original planning data by Sam Studio. No external art or reel frames included.',rig:c.rig,slots:c.slots,base:c.base,optional:c.optional,conflicts:c.fitExceptions,assets:{}}
const add=(id,name,category,depends=[],destination='Blender',extra={})=>db.assets[id]={name,category,destination,depends,version:1,status:'planned',...extra}
add(c.rig,'Shared block skeleton','Rig')
for(let [id,p] of Object.entries(c.parts))add(id,id.split('.')[1].replaceAll('_',' '),'Part',[c.rig,...p.requires],'Blender',{mount:c.slots[p.slot],hides:p.hides})
Object.keys(c.presets).forEach((id,i)=>add(id,c.names[i],'Character',Object.values(resolve({preset:id}).selected).filter(Boolean),'Blender',{group:c.groups[i],recipe:c.presets[id]}))
for(let [category,list,dest] of [['Motion',c.motions,'Blender'],['Set',c.sets,'Roblox Studio'],['Location',c.locations,'Roblox Studio'],['Vehicle',c.vehicles,'Blender']]){
 list.forEach((name,i)=>add(category+'-'+(i+1),name,category,category==='Motion'?[c.rig]:category==='Location'?[[0,1,5,7,11],[0,2,5,6,7,12,16],[2,5,7,17],[1,3,4,13],[8,9,10,14],[1,3,4],[0,1,2,7,15],[7,9,10]][i].map(n=>'Set-'+(n+1)):[],dest))
}
require('fs').writeFileSync('AvatarKit/production.json',JSON.stringify(db))
