const c=require('./catalog.json'),fs=require('node:fs')
function resolve({preset,swap={}}){
 if(!Object.hasOwn(c.presets,preset))throw Error('Unknown preset '+preset)
 if(!swap||Array.isArray(swap)||typeof swap!=='object')throw Error('Expected a swap object')
 const selected={...c.base,...c.presets[preset],...swap}
 Object.defineProperty(selected,'portraitFit',{value:preset,enumerable:false})
 const ids=Object.values(selected).filter(x=>x!==null)
 for(const [s,id] of Object.entries(selected)){
  if(!Object.hasOwn(c.slots,s))throw Error('Unknown slot '+s)
  if(id===null&&c.optional.includes(s))continue
  const part=c.parts[id]
  if(typeof id!=='string'||!part||part.slot!==s||part.rig!==c.rig)throw Error('Invalid part for '+s+' = '+id)
  for(const req of part.requires)if(!ids.includes(req))throw Error(id+' needs '+req)
 }
 for(const s in c.slots)if(!Object.hasOwn(selected,s))throw Error('Missing slot '+s)
 for(const pair of c.fitExceptions)if(pair.every(id=>ids.includes(id)))throw Error('Conflict '+pair.join(' / '))
 const signature=ids.slice().sort().join('|')
 const missing=ids.filter(id=>!c.parts[id].asset||c.parts[id].status!=='built')
 return {preset,rig:c.rig,selected,hide:[...new Set(ids.flatMap(i=>c.parts[i].hides))],signature,missing,fitVerified:c.fitVerified.includes(signature)}
}
module.exports=resolve
if(require.main===module){
 const input=process.argv[2]
 if(!input)throw Error('Use node resolve.cjs A01 or node resolve.cjs demo.json')
 const req=input.endsWith('.json')?JSON.parse(fs.readFileSync(input,'utf8')):{preset:input}
 console.log(JSON.stringify(resolve(req),null,2))
}
