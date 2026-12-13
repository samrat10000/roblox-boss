const assert=require('node:assert/strict'),resolve=require('./resolve.cjs'),c=require('./catalog.json')
const preset='A01',before=JSON.stringify(c)
for(const p in c.presets)assert.equal(resolve({preset:p}).fitVerified,false)
for(const id in c.parts){
 const x=c.parts[id],swap={[x.slot]:id}
 for(const req of x.requires)swap[c.parts[req].slot]=req
 assert.equal(resolve({preset,swap}).selected[x.slot],id)
}
for(const swap of [{hands:null},{hands:'feet.standard'},{headwear:'headwear.ochre_cap'},{extra:null},{shoes:'shoes.unknown'},{hair:'hair.short_locs',ears:'ears.silver_phones',headwear:'headwear.ochre_cap'}])assert.throws(()=>resolve({preset,swap}))
const d=resolve(require('./demo.json'))
assert.equal(d.selected.hair,'hair.black_wolf')
assert.equal(d.selected.neck,null)
assert.equal(d.selected.hands,'hands.fingerless_gloves')
assert.equal(d.hide.length,2)
assert.equal(JSON.stringify(c),before)
console.log(Object.keys(c.presets).length+' presets, '+Object.keys(c.parts).length+' planned parts, '+Object.keys(c.slots).length+' slots. Recipe checks passed.')
