const $=s=>document.querySelector(s),main=$('main'),modal=$('dialog'),ids=Object.keys(c.presets),names=c.names,pos=[2.2,21.7,40.3,59.4,78.4,98],routes=['library','creator','blueprints','parts','motion','world','vehicles','compose','reels','production','phonk'],titles=['Library','Creator','Views','Parts','Motion','World','Vehicles','Compose','Research','Production','Phonk']
const groups={Wardrobe:['top','outer','bottoms','shoes'],Face:['hair','skin','expression','eyes','brows','mouth'],Accessories:['glasses','headwear','ears','neck','bag','belt','clips'],Finish:['fabric','tint'],Body:['height','build','hands','leftHand','rightHand','feet','head','torso','arms','legs']}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),label=id=>id?String(id).split('.').pop().replaceAll('_',' ').replace(/^./,s=>s.toUpperCase()):'None'
let current={preset:'A01',swap:{}},saved=[],historyList=[],view=0,group='Wardrobe',filter='',search='',timer,page,zoom=false
function clean(o){
 if(!o||typeof o.preset!=='string'||!Object.hasOwn(c.presets,o.preset))throw Error('Choose a valid AvatarKit recipe.')
 const {selected}=resolve(o),base=resolve({preset:o.preset}).selected
 return {preset:o.preset,swap:Object.fromEntries(Object.entries(selected).filter(([k,v])=>v!==base[k]))}
}
try{const cache=JSON.parse(localStorage.getItem('sam3looks'));if(cache){current=clean(cache.current);saved=cache.saved.map(x=>({name:String(x.name),look:clean(x.look)}))}}catch{}
function persist(){try{localStorage.setItem('sam3looks',JSON.stringify({current,saved}));return true}catch{return false}}
function toast(t){clearTimeout(timer);$('#toast').textContent=t;timer=setTimeout(()=>$('#toast').textContent='',4400)}
const button=(act,t,cls='',attr='')=>'<button class="'+cls+'" data-act="'+act+'" '+attr+'>'+t+'</button>'
const on=x=>x?'on':''
const nameOf=id=>names[ids.indexOf(id)],heading=(tag,h,p)=>'<div><small>'+tag+'</small><h1>'+h+'</h1><p>'+p+'</p></div>'
const title=()=>current.preset+' / '+nameOf(current.preset)+(Object.keys(current.swap).length?' + edits':'')
const pres=()=>'<select id="baseChoice" aria-label="Change base look">'+ids.map((id,i)=>'<option '+(id===current.preset?'selected':'')+' value="'+id+'">'+id+' / '+names[i]+'</option>').join('')+'</select>'
const oldpres=()=>'<div class="presets">'+ids.map((id,i)=>button('preset:'+id,'','mini '+on(current.preset===id),'style="--pos:'+pos[i]+'%" aria-label="Load '+id+' '+names[i]+'" title="'+id+' '+names[i]+'"')).join('')+'</div>'
function jump(tab){if(location.hash==='#'+tab)render();else location.hash=tab}
function update(o){const next=clean(o);redoStack=[];historyList.push(current);if(historyList.length>80)historyList.shift();current=next;persist()}
function swap(k,val){
 const m={...current.swap,[k]:val},selected={...resolve(current).selected,[k]:val},removed=[]
 for(const [n,id] of Object.entries(selected))if(id&&c.parts[id].requires.some(req=>!Object.values(selected).includes(req))&&n!==k){m[n]=null;removed.push(label(id))}
 update({preset:current.preset,swap:m})
 if(removed.length)toast('Removed incompatible '+removed.join(', ')+'. Undo to restore.')
}
function library(){
 return '<div class="bar">'+heading('AVATARKIT  /  STUDIO 02','Character library','Choose a base, borrow an outfit and inspect the layers in 3D.')+'<div class="actions">'+button('import','↑ Import JSON')+button('blank','＋ New look','primary')+'</div></div><section class="library">'+ids.map((id,i)=>{
 let s=resolve({preset:id}).selected
 return button('preset:'+id,'<div class="portrait" style="--pos:'+pos[i]+'%"><span>'+id+'</span></div><div class="bar">'+names[i]+'<em>↗</em></div><div class="dots">'+['hair','outer','top','bottoms'].map(k=>'<i style="background:'+color(s[k])+'"></i>').join('')+'</div>','card')
 }).join('')+'</section><div class="bar bottom"><div><small>Current look</small><h2>'+title()+'</h2></div><div class="actions">'+button('resume','Continue editing →','primary')+button('demo','Compare a swap')+'</div></div><h2>Saved looks</h2><p class="sub">Saved in this browser. Export JSON to move a look between devices.</p>'+saved.map((x,i)=>'<div class="saved"><strong>'+esc(x.name)+'</strong><div class="actions">'+button('load:'+i,'Edit')+button('remove:'+i,'Remove','link')+'</div></div>').join('')
}
function option(k,v){return '<option value="'+(v||'')+'" '+(resolve(current).selected[k]===v?'selected':'')+'>'+label(v)+'</option>'}
function editor(){return studioPanel()}
function sheet(){
 let s=resolve(current).selected
 return '<svg xmlns="http://www.w3.org/2000/svg" width="1550" height="670" viewBox="0 0 1550 670"><rect width="100%" height="100%" fill="#eef2fc"/><g fill="#26324f" font-family="monospace"><text x="30" y="37" font-size="20">AVATARKIT / '+title()+' / block_v1</text>'+repeat(9,i=>'<path d="M25 '+(73+i*60)+'h1500" stroke="#c5cfe6" stroke-dasharray="4 6"/>')+angles.map((n,i)=>'<g transform="translate('+(20+i*303)+' 60)">'+drawing(s,i).replace('<svg ','<svg width="300" height="520" ')+'<text x="150" y="548" text-anchor="middle" font-size="18">'+n+'</text></g>').join('')+'<text x="30" y="650" font-size="15">Concept views / Side, rear and overhead details inferred / Not to scale</text></g></svg>'
}
function sheets(){return sheetPanel()}
function parts(){return '<div class="bar">'+heading('283 PARTS / 29 SLOTS','Component library','Apply a part to '+title()+'. All entries are design targets for the shared rig.')+button('resume','Open creator ↗','primary')+'</div><div class="row"><input id="query" placeholder="Search by name or ID" aria-label="Search parts" value="'+esc(search)+'"><select aria-label="Filter by slot" id="filter"><option value="">All slots</option>'+Object.keys(c.slots).map(k=>'<option '+(filter===k?'selected':'')+' value="'+k+'">'+label(k)+'</option>').join('')+'</select><span id="count"></span></div><div class="list" id="results"></div>'}
function results(){
 const s=resolve(current).selected
 let matches=Object.entries(c.parts).filter(([id,p])=>(!filter||filter===p.slot)&&(id+' '+label(id)).toLowerCase().includes(search.toLowerCase()))
 $('#count').textContent=matches.length+' parts'
 $('#results').innerHTML=matches.map(([id,p])=>{
 let why=forbid(id,s),active=s[p.slot]===id,k=p.slot,preview={...s,[k]:id}
 if(k==='top')preview.outer=null
 if(k==='hair'){preview.clips=null;preview.headwear=null}
 for(let req of p.requires)preview[c.parts[req].slot]=req
 let used=ids.filter(i=>resolve({preset:i}).selected[k]===id)
 return '<article class="part '+(active?'active':'')+'"><small>'+k+'</small><h3>'+label(id)+'</h3><code>'+id+'</code>'+'<canvas class="part3" data-id="'+id+'"></canvas>'+'<p class="sub">Mount / '+c.slots[k]+'</p><p class="sub">'+(p.requires.length?'Requires '+p.requires.join(', '):used.length?'Used by '+used.join(', '):'Alternate part')+'</p>'+button('apply:'+id,active?'In current look':why||'Apply part',active?'on':'',active||why?'disabled':'')+'</article>'
 }).join('')||'<p>No matching parts.</p>';observeParts()
}
function render(){
 if(['#review-A01','#face-A01','#review-A03','#review-A04','#review-A06'].includes(location.hash)){
  current={preset:location.hash.slice(-3),swap:{}};compare=true;stance=0;zoom=false;mode='model';setCamera(0)
  if(location.hash==='#face-A01'){compare=false;zoom=true;yaw=-1.05;tilt=.04;view=-1}
  history.replaceState(null,'','#creator')
 }
 page=routes.indexOf(location.hash.slice(1));if(page<0)page=0
 $('nav').innerHTML=routes.map((k,i)=>'<a href="#'+k+'" '+(i===page?'class="active" aria-current="page"':'')+'>'+titles[i]+'</a>').join('')
 $('nav').insertBefore($('nav a[href="#phonk"]'),$('nav').children[1])
 stopDrop();stopFilm();main.innerHTML=[castLibrary,editor,sheets,parts,composer,composer,composer,composer,research,ledger,dropRoom][page]();setup();if(page===10)mountDrop()
 if(page===3)results();preview()
}
function show(title,body){
 modal.innerHTML='<div class="bar"><h2>'+title+'</h2>'+button('close','Close ×')+'</div>'+body
 modal.showModal()
}
function download(filename,body,type){
 const a=document.createElement('a');a.download=filename;a.href=URL.createObjectURL(new Blob([body],{type}));document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),20000)
}
const json=obj=>JSON.stringify(obj,null,2)
function exportKit(){
 const png=cv=>Uint8Array.from(atob(cv.toDataURL('image/png').split(',')[1]),x=>x.charCodeAt(0))
 const pack={...files,'scene.json':json(sequence()),'progress.json':json(database()),'project.json':json(project()),...makeOBJ(geometry(resolve(current).selected)),'study-views.png':png(picture(true)),'changes.json':json(changes()),'look.json':json(current),'resolved.json':json(resolve(current)),'views.svg':sheet(),'START-HERE.md':'# '+title()+'\n\nRead AGENTS.md and catalog.json. Use look.json as the authoritative selection. Run node test.cjs and node resolve.cjs look.json. Compare the result with resolved.json. Read changes.json for the exact delta from the base. Reuse unchanged IDs. Load study.obj beside study.mtl for an unrigged, grouped concept using Y up. Use study-views.png for its matching views. The SVG is a separate illustration. The geometry is provisional and does not certify fit or production readiness. The six source presets in lineup.png are A01 through A06 from left to right. The reference image does not change with swaps. Never assume the 3D assets exist. Work remains in planning until Sam approves production.\n'}
 if(typeof embedded!=='undefined'){pack['lineup.png']=Uint8Array.from(atob(embedded['lineup.png'].split(',')[1]),x=>x.charCodeAt(0));download(current.preset+'-AvatarKit.zip',zip(pack),'application/zip');return}
 const img=new Image();img.onload=()=>{let cv=document.createElement('canvas');cv.width=img.naturalWidth;cv.height=img.naturalHeight;cv.getContext('2d').drawImage(img,0,0);cv.toBlob(async b=>{if(b)pack['lineup.png']=new Uint8Array(await b.arrayBuffer());finish()},'image/png')}
 const file=current.preset+'-AvatarKit.zip'
 function finish(){download(file,zip(pack),'application/zip')}
 img.onerror=finish;img.src=getComputedStyle(document.documentElement).getPropertyValue('--sheet').trim().slice(4,-1).replaceAll('"','')||'lineup.png'
}
function zip(pack){
 let chunks=[],dir=[],offset=0,sz=0
 const enc=new TextEncoder(),u16=n=>[n&255,n>>>8&255],u32=n=>[...u16(n),...u16(n>>>16)]
 for(const [path,data]of Object.entries(pack)){
 const name=enc.encode(path),b=typeof data==='string'?enc.encode(data):data
 let crc=-1;for(let byte of b){crc^=byte;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}
 const common=[...u16(20),0,0,0,0,0,0,33,0,...u32(~crc),...u32(b.length),...u32(b.length),...u16(name.length),0,0]
 const head=Uint8Array.from([80,75,3,4,...common,...name]),entry=Uint8Array.from([80,75,1,2,20,0,...common,...Array(10).fill(0),...u32(offset),...name])
 chunks.push(head,b);dir.push(entry);offset+=head.length+b.length;sz+=entry.length
 }
 return new Blob([...chunks,...dir,Uint8Array.from([80,75,5,6,0,0,0,0,...u16(dir.length),...u16(dir.length),...u32(sz),...u32(offset),0,0])])
}
function action(a,n){
 if(deskAction(a,n))return
 if(custom(a,n))return
 if(a==='undo'&&historyList.length)redoStack.push(current)
 if(['preset','load','blank','demo','group','apply','random'].includes(a)){setCamera(0);mode='model'}
 if(['preset','load','blank','demo'].includes(a)){locked.clear();compare=a==='demo'}
 if(a==='close')return modal.close()
 if(a==='handoff')return show('Export '+title(),'<p>The private kit includes saved looks, all shots, production notes, the selected look and its grouped OBJ study. Review notes before sharing. The study is unrigged and intended for planning.</p><pre>'+esc(json(current))+'</pre><div class="actions">'+button('kit','Download agent ZIP','primary')+button('project','Project JSON')+button('sequence','Shot list')+button('study','3D study ZIP')+button('json','Recipe JSON')+button('import','Import JSON')+'</div>')
 if(a==='kit')return exportKit()
 if(a==='svg')return download(current.preset+'-views.svg',sheet(),'image/svg+xml')
 if(a==='json')return download(current.preset+'-look.json',json(current),'application/json')
 if(a==='import'){modal.close();return $('#upload').click()}
 if(a==='save'){show('Save this look','<input maxlength="64" id="lookName" aria-label="Look name" value="'+title()+'"><p>Stored in this browser. Export a recipe for a portable copy.</p>'+button('confirm','Save look','primary'));return}
 if(a==='confirm'){saved.push({name:$('#lookName').value.trim()||title(),look:current});modal.close();toast(persist()?'Saved under Cast → Saved':'Session only. Export JSON to keep it.');return}
 if(a==='remove'){if(confirm('Remove this saved look?')){saved.splice(+n,1);persist()}}
 if(a==='load'||a==='preset'||a==='demo'||a==='blank'){
 const look=a==='load'?saved[n].look:a==='preset'?{preset:n}:a==='demo'?JSON.parse(files['demo.json']):{preset:'A01',swap:c.base}
 update(look);stance=0;view=0;group='Wardrobe';zoom=false;return jump('creator')
 }
 if(a==='blueprints')return jump('blueprints')
 if(a==='resume')return jump('creator')
 if(a==='undo'&&historyList.length){current=historyList.pop();persist()}
 if(a==='reset')update({preset:current.preset})
 if(a==='zoom')zoom=!zoom
 
 if(a==='group'){group=n;zoom=n==='Face'}
 if(a==='random'){let m={...current.swap};for(let k of groups.Wardrobe)if(!locked.has(k))m[k]=series(k)[Math.floor(Math.random()*series(k).length)];update({preset:current.preset,swap:m});view=0;zoom=false}
 if(a==='apply'){let k=c.parts[n].slot;swap(k,n);group=Object.keys(groups).find(g=>groups[g].includes(k));view=0;zoom=group==='Face';return jump('creator')}
 render()
}
function problem(e){toast(e.message.replace('Conflict headwear.ochre_cap / ears.silver_phones','The cap and headphones conflict. Remove one first.'))}
document.addEventListener('click',e=>{let b=e.target.closest('[data-act]');if(b)try{action(...b.dataset.act.split(':'))}catch(err){problem(err)}})
main.onchange=e=>{
 if(e.target.id==='pose'){stance=Number(e.target.value);preview();return}
 const k=e.target.dataset.slot
 if(k){if(mode!=='model')mode='model';try{swap(k,e.target.value||null)}catch(err){problem(err)}render();$('select[data-slot="'+k+'"]').focus({preventScroll:true})}
 if(e.target.id==='filter'){filter=e.target.value;results()}
}
main.oninput=e=>{if(e.target.id==='query'){search=e.target.value;results()}}
$('#upload').onchange=async e=>{
 let f=e.target.files[0];if(!f)return
 try{if(f.size>100000)throw Error('Select a look.json under 100 KB.');const input=JSON.parse(await f.text());if(input.selected||input.parts)throw Error('Import look.json, not the resolved manifest or catalog.');update(input);setCamera(0);mode='model';zoom=false;jump('creator');toast('Recipe loaded')}catch(err){problem(err)}finally{e.target.value=''}
}
let resizeTimer;window.onresize=()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(preview,120)}
window.onhashchange=()=>{render();window.scrollTo(0,0)}
