const tagNames=['Outfits','Environment','Costume','Camera','Restricted','Movement','Vehicles','Silhouette','Streetwear','Effects','Posing','Transition','Faces','Pairs']
function research(){
 const item=reels[reelNo]
 return '<div class="bar">'+heading('FIELD NOTES / 14 SOURCES','Reel studies','13 accessible reels and one restricted source. Times are approximate. Open the original reels to see the footage.')+button('compose','Compose a shot ↗','primary')+'</div><div class="rail">'+reels.map((r,i)=>button('reel:'+i,String(i+1).padStart(2,'0')+' '+tagNames[i],on(i===reelNo))).join('')+'</div><div class="bar bottom"><h2>'+esc(item.title)+'</h2><a class="btn" href="'+esc(item.url)+'" target="_blank" rel="noopener">'+esc(item.creator)+' ↗</a></div><p>'+esc(item.notes.at(-1))+'</p><p>'+item.times.map(t=>esc(t)).join(' &middot; ')+'</p><div class="reading">'+item.notes.slice(0,-1).map(t=>'<p>'+esc(t)+'</p>').join('')+'</div>'
}
const states=['planned','in progress','review','approved']
function ledger(){
 return '<div class="bar">'+heading('SHARED SCHEMA / REVISION 03','Production ledger','Track design, Blender and Roblox Studio separately. Changes stay in this browser until you export the project.')+'<div class="actions">'+button('restoreProject','Import project')+button('project','Export project','primary')+'</div></div><div class="rail">'+[...new Set(Object.values(production.assets).map(x=>x.category))].map(k=>button('category:'+k,k,on(assetFilter===k))).join('')+'</div><div class="bar bottom"><input id="findAsset" placeholder="Find a name or ID" aria-label="Find asset" value="'+esc(assetSearch)+'">'+button('ledger','Download database')+'</div><div id="assets"></div>'
}
function record(id){
 return records[id]||{design:'review',blender:'planned',studio:'planned',note:'',version:1}
}
function table(){
 $('#assets').innerHTML=Object.entries(production.assets).filter(([id,a])=>a.category===assetFilter&&(a.name+' '+id).toLowerCase().includes(assetSearch.toLowerCase())).map(([id,a])=>{
 const r=record(id)
 return '<div class="ledger"><div><small>'+esc(id)+' / v'+r.version+'</small><h3>'+esc(a.name)+'</h3><details><summary>'+a.depends.length+' dependencies</summary>'+a.depends.map(x=>'<code>'+esc(x)+'</code>').join(' ')+'<p>'+esc(a.destination)+'</p></details></div>'+['design','blender','studio'].map(k=>'<label>'+label(k)+'<select data-record="'+id+'" data-field="'+k+'">'+states.map(n=>'<option '+(r[k]===n?'selected':'')+'>'+n+'</option>').join('')+'</select></label>').join('')+'<label>Build note<input data-record="'+id+'" data-field="note" maxlength="500" value="'+esc(r.note)+'" placeholder="File, revision or blocker"></label></div>'
 }).join('')||'<p>No matching assets in this category.</p>'
}
function database(){return {...production,assets:Object.fromEntries(Object.entries(production.assets).map(([id,a])=>[id,{...a,progress:record(id)}]))}}
const project=()=>({schema:3,stage,timeline,records,current,saved})
function restoreDB(d){
 if(d.schema!==3||!Array.isArray(d.timeline)||!Array.isArray(d.saved))throw Error('Choose a SAM Studio 3 project file.')
 function safe(m){
 const o={}
 for(let k in stage){let v=m[k];if(!Number.isInteger(v)||v<(options[k]?0:1)||v>(options[k]?options[k].length-1:k==='size'?145:k==='length'?15:99))throw Error('Invalid '+k);o[k]=v}
 return o
 }
 const scenes=d.timeline.map(m=>({...safe(m),look:clean(m.look)})),nowStage=safe(d.stage),nowLook=clean(d.current),nowSaved=d.saved.map(x=>({name:String(x.name),look:clean(x.look)})),rev={}
 for(let [id,r] of Object.entries(d.records)){
 if(!Object.hasOwn(production.assets,id)||!Number.isInteger(r.version)||['design','blender','studio'].some(k=>!states.includes(r[k])))throw Error('Invalid production record')
 rev[id]={design:r.design,blender:r.blender,studio:r.studio,version:r.version,note:String(r.note).slice(0,500)}
 }
 if(!confirm('Replace local shots, looks and notes with this project?'))return
 stage=nowStage;current=nowLook;saved=nowSaved;timeline=scenes;records=rev;historyList=[];redoStack=[];persist();saveStudio();render();toast('Project restored')
}
function castLibrary(){
 let cards=ids.map((id,i)=>{
 if(castGroup!=='All'&&c.groups[i]!==castGroup)return ''
 let s=resolve({preset:id}).selected
 return button('preset:'+id,'<div class="portrait '+(i===0||i>=6?'rendered':'')+'" style="--pos:'+pos[i]+'%">'+(i===0||i>=6?'<img src="'+asset('portraits/'+id+'.webp')+'" alt="'+names[i]+'">':'')+'<span>'+id+'</span></div><div class="bar">'+names[i]+'<em>↗</em></div><div class="dots">'+['hair','outer','top','bottoms'].map(k=>'<i style="background:'+color(s[k])+'"></i>').join('')+'</div>','card')
 }).join('')
 return '<div class="bar">'+heading('AVATARKIT / 40 LOOKS','Character library','Pick a look to edit. A02 through A06 show original art. A01 shows the current jacket.')+'<div class="actions">'+button('import','Import recipe')+button('blank','＋ New look','primary')+'</div></div><a class="dropLink" href="#phonk"><b>PHONK / 01</b><span>8 looks &nbsp; 32 pieces</span><strong>Try the drop ↗</strong></a><div class="rail">' +['All',...new Set(c.groups),'Saved'].map(x=>button('castgroup:'+x,x,on(castGroup===x))).join('')+'</div>'+
 (castGroup==='Saved'?library().split('</section>').at(-1):'<section class="library">'+cards+'</section>')
}
function deskAction(a,n){
 let i=+n
 if(a==='example'){
 const m=shotData()
 timeline.push({...m,camera:0,move:0,length:2,lens:0},{...m,camera:1,move:12,length:3,lens:1},{...m,camera:2,move:11,length:3,lens:0})
 }else if(a==='boards'){
 const board=document.createElement('canvas'),cv=document.createElement('canvas'),shots=timeline.slice(0,48);board.width=1200;board.height=568*Math.ceil(shots.length/4);cv.width=270;cv.height=480;const g=board.getContext('2d')
 g.fillStyle='#141b26';g.fillRect(0,0,board.width,board.height);g.fillStyle='white';g.font='16px monospace'
 shots.forEach((m,i)=>{frame(cv,m,m.length*.5);let x=i%4*300+15,y=Math.floor(i/4)*568+12;g.drawImage(cv,x,y);g.fillText((i+1)+' / '+m.look.preset+' / '+m.length+'s / '+options.move[m.move],x,y+507);g.fillText(options.place[m.place]+' / '+options.camera[m.camera],x,y+532)})
 if(timeline.length>48)toast('Contact sheet contains the first 48 shots')
 board.toBlob(b=>download('SAM-shots.png',b,'image/png'));return true
 }else if(a==='castgroup')castGroup=n
 else if(a==='reel')reelNo=i
 else if(a==='category'){assetFilter=n;assetSearch=''}
 else if(a==='cast'){castGroup='All';jump('library');return true}
 else if(['world','vehicles','compose'].includes(a)){jump(a);return true}
 else if(a==='play'||a==='roll'){runFilm(a==='roll');return true}
 else if(a==='append'){timeline.push(shotData());toast('Shot added')}
 else if(a==='cut')timeline.splice(i,1)
 else if(a==='replace'){timeline[i]=shotData();toast('Shot updated')}
 else if(a==='loadshot'){const {look,...settings}=timeline[i];update(look);stage={...settings};toast('Editing a copy. Use Replace to update the shot.')}
 else if(a==='up'||a==='down'){let j=i+(a==='up'?-1:1);[timeline[i],timeline[j]]=[timeline[j],timeline[i]]}
 else if(a==='still'){$('#film').toBlob(b=>download('SAM-frame.png',b,'image/png'));return true}
 else if(a==='restoreProject'){$('#projectInput').click();return true}
 else if(['project','ledger','sequence'].includes(a)){download('SAM-'+a+'.json',json(a==='project'?project():a==='sequence'?sequence():database()),'application/json');return true}
 else return false
 saveStudio();render();return true
}
function setup(){
 if(page>=4&&page<=7){now=0;shot=-1;if(page===6&&!stage.vehicle)stage.vehicle=1;bindFilm()}
 if(page===9)table()
}
main.addEventListener('input',e=>{
 let el=e.target,k=el.dataset.sc
 if(k){stopFilm();shot=-1;now=0;stage[k]=+el.value;syncControls();refreshFilm();saveStudio();let title=$('.rack h2');if(page===6)title.textContent=options.vehicle[stage.vehicle];if(page===5)title.textContent=c.locations[stage.place]}
 if(el.id==='seek'){stopFilm();now=+el.value;refreshFilm()}
 if(el.id==='findAsset'){assetSearch=el.value;table()}
})
main.addEventListener('change',e=>{
 let el=e.target,k=el.dataset.record
 if(el.id==='baseChoice')action('preset',el.value)
 if(k){let r=record(k);records[k]={...r,[el.dataset.field]:el.value,version:r.version+1};saveStudio();el.closest('.ledger').querySelector('small').textContent=k+' / v'+records[k].version}
})
$('#projectInput').onchange=async e=>{try{const file=e.target.files[0];if(file)restoreDB(JSON.parse(await file.text()))}catch(err){problem(err)}finally{e.target.value=''}}

function asset(path){return typeof embedded==='undefined'?path:embedded[path]||path}
let observer
function observeParts(){
 observer?.disconnect()
 observer=new IntersectionObserver(list=>{for(const item of list){
 if(!item.isIntersecting)continue
 const el=item.target,id=el.dataset.id,k=c.parts[id].slot,s={...resolve(current).selected,[k]:id}
 if(k==='top')s.outer=null
 if(k==='hair'){s.headwear=null;s.clips=null}
 for(const req of c.parts[id].requires)s[c.parts[req].slot]=req
 paint(el,geometry(s),240,320,-.17,.04,['hair','eyes','mouth','brows','clips','glasses','ears','headwear','skin','expression'].includes(k))
 observer.unobserve(el)
 }})
 document.querySelectorAll('.part3').forEach(el=>observer.observe(el))
}
render()
