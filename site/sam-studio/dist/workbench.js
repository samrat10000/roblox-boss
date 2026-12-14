let yaw=-.28,tilt=.08,stance=0,compare=false,mode='model',redoStack=[],locked=new Set(),baseCache=null
const views3=[[0,0],[Math.PI/2,0],[Math.PI,0],[0,Math.PI/2],[0,-Math.PI/2]]
function changes(){
 const src=resolve({preset:current.preset}).selected,to=resolve(current).selected
 return Object.keys(c.slots).filter(k=>src[k]!==to[k]).map(slot=>({slot,from:src[slot],to:to[slot],mount:c.slots[slot]}))
}
function forbid(id,s){
 if(!id)return ''
 const needs=c.parts[id].requires.filter(req=>!Object.values(s).includes(req))
 if(needs.length)return 'Needs '+needs.map(label).join(', ')
 const pair=c.fitExceptions.find(p=>p.includes(id)&&p.some(x=>x!==id&&Object.values(s).includes(x)))
 return pair?'Remove '+label(pair.find(x=>x!==id)):''
}
function studioPanel(){
 const edits=changes(),s=resolve(current).selected,artCompare=mode==="model"&&ids.indexOf(current.preset)<6&&!edits.length
 return '<div class="bar"><div><small>Creator / '+current.preset+'</small><h2>'+nameOf(current.preset)+' &nbsp;<span class="badge">'+edits.length+' edits</span></h2></div><div class="actions">'+'<a href="#phonk" class="btn">Phonk drop</a>'+button('undo','Undo','',historyList.length?'':'disabled')+button('redo','Redo','',redoStack.length?'':'disabled')+button('reset','Reset')+button('save','Save look','primary')+'</div></div><div class="edit"><section class="stage"><div class="bar">'+
 '<div class="tabs">'+button('mode:model','3D study',on(mode==='model'))+button('mode:sketch','Base sketch',on(mode==='sketch'))+(ids.indexOf(current.preset)<6?button('mode:reference','Original art',on(mode==='reference')):'')+'</div>'+button('compare',compare?'Single':artCompare?'Compare art':'Compare',on(compare),mode==='reference'?'disabled':'')+'</div>'+
 '<div class="viewer '+(compare?'double':'')+'">'+(mode==='reference'?'<div class="portrait source" style="--pos:'+pos[ids.indexOf(current.preset)]+'%"></div>':(compare?[0,1]:[1]).map(which=>!which&&artCompare?'<div class="pane artPair"><span class="corner">Original art</span><div class="portrait source" style="--pos:'+pos[ids.indexOf(current.preset)]+'%"></div></div>':'<div class="pane"><span class="corner">'+(which?'Current':'Original')+'</span>'+(mode==='model'?'<canvas id="model'+which+'" aria-label="Drag to rotate '+(which?'edited':'base')+' study" tabindex="0"></canvas>':drawing(which?s:resolve({preset:current.preset}).selected,view,zoom&&view<3))+'</div>').join(''))+'</div>'+
 (mode==='reference'?'<p class="sub">Original portrait. Changes appear in the 3D study and sketch.</p>':'<div class="tabs">'+angles.map((n,i)=>button('view:'+i,n,on(i===view))).join('')+(mode==='model'?button('view:5','¾ view',on(view===5)):'')+button('zoom',zoom?'Full body':'Face detail','',view===3||view===4?'disabled':'')+'</div>'+
 (mode==='model'?'<div class="bar controls"><select id="pose" aria-label="Test pose">'+['Relaxed','Arms out','Wave'].map((n,i)=>'<option value="'+i+'" '+(stance===i?'selected':'')+'>'+n+'</option>').join('')+'<span class="sub">Drag or use arrow keys</span>'+button('snapshot','Save PNG')+'</div>':''))+'</section>'+
 '<section><div class="bar"><h2>Base look</h2>'+button('borrow','Borrow outfit ↗','link')+'</div>'+pres()+
 '<div class="tabs">'+Object.keys(groups).map(n=>button('group:'+n,n,on(group===n))).join('')+'</div><div class="choices">'+groups[group].map(k=>{
 let opts=Object.keys(c.parts).filter(id=>c.parts[id].slot===k)
 return '<div class="item"><span class="dot" style="background:'+color(s[k],'#eee')+'"></span><label for="'+k+'">'+label(k)+'</label><select id="'+k+'" data-slot="'+k+'">'+(c.optional.includes(k)?option(k,null):'')+opts.map(id=>{let why=forbid(id,s);return why?'<option disabled>'+label(id)+' — '+why+'</option>':option(k,id)}).join('')+'</select>'+(group==='Wardrobe'?button('lock:'+k,locked.has(k)?'Held':'Hold',on(locked.has(k)),'aria-label="Keep '+k+' during shuffle and borrowing" aria-pressed="'+locked.has(k)+'"'):'')+'</div>'
 }).join('')+'</div><div class="actions">'+button('random','Shuffle outfit','',locked.size===4?'disabled':'')+button('blueprints','Five views ↗')+'</div>'+
 '<p class="sub notice">'+({Wardrobe:'Hold pieces to keep them while shuffling or borrowing. A new base replaces the full look.',Face:'The face is shown close up. Hair changes remove incompatible clips or headwear.',Accessories:'Star clips require long auburn hair. The ochre cap requires short locs and no silver headphones.',Body:'Left and right overrides take priority over paired hands. Shoes hide the feet.',Finish:'Fabric adds a simple seam or trim study. Dye applies to the outermost layer.'})[group]+'</p>'+
 (edits.length?'<h3>Changes from '+current.preset+'</h3>'+edits.map(e=>'<div class="item"><strong>'+label(e.slot)+'</strong><span>'+label(e.from)+' → '+label(e.to)+'</span>'+button('restore:'+e.slot,'Revert','link')+'</div>').join(''):'')+
 (current.preset==='A03'?'<p class="sub">'+(edits.length?'Edited combinations use simplified fitting meshes. Reset for the full Haze study.':'Haze uses the original portrait. The side and rear are reconstructed.')+'</p>':'')+
 (current.preset==='A01'?'<p class="sub">'+(edits.length===1&&s.outer==='outer.burgundy_track'?'Original burgundy track jacket. Reset to wear the black hooded jacket.':edits.length?'Edited combinations use simplified fitting meshes. Reset to see the full portrait study.':'Black hooded jacket. Choose Burgundy track under Outer for the original look. Side and back details are inferred.')+'</p>':'')+
 '<p class="sub bottom">The sketch is a simplified base guide. The 3D study checks proportions and layer placement. It has no production rig or verified fit.</p></section></div>'
}
function setCamera(i){view=i;[yaw,tilt]=i===5?[-.63,.035]:views3[i];if(i===3||i===4)zoom=false}
function paint(canvas,mesh,w,h,a,b,close){
 canvas.width=w;canvas.height=h
 canvas.getContext('2d').putImageData(new ImageData(raster(mesh,w,h,a,b,close),w,h),0,0)
}
function preview(){
 if(typeof ImageData==='undefined')return
 if(page===2){
 const mesh=geometry(resolve(current).selected)
 views3.forEach(([a,b],i)=>paint($('#plate'+i),mesh,380,600,a,b,false))
 return
 }
 if(page!==1||mode!=='model')return
 const live=[...document.querySelectorAll('.pane canvas')].map(cv=>[cv,geometry(resolve(cv.id==='model1'?current:{preset:current.preset}).selected,stance)])
 function draw(small=false){
  for(let [cv,mesh] of live){
   let scale=small?.76:mesh[0]?.haze||mesh[0]?.atlas?2.5:Math.min(2,Math.max(1.5,window.devicePixelRatio||1.5))
   const w=Math.max(100,Math.round(cv.clientWidth*scale)),h=Math.max(130,Math.round(cv.clientHeight*scale))
   paint(cv,mesh,w,h,yaw,tilt,zoom)
  }
 }
 let raf=0
 function drag(x,y){yaw+=x;tilt=Math.max(-Math.PI/2,Math.min(Math.PI/2,tilt+y));view=-1;document.querySelectorAll('[data-act^="view:"]').forEach(el=>el.classList.remove('on'));if(!raf)raf=requestAnimationFrame(()=>{raf=0;draw(true)})}
 for(let [cv] of live){
  let last
  cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);last=[e.clientX,e.clientY]}
  cv.onpointermove=e=>{if(!last)return;drag((e.clientX-last[0])*.014,(e.clientY-last[1])*.012);last=[e.clientX,e.clientY]}
  cv.onlostpointercapture=()=>{last=null;cancelAnimationFrame(raf);raf=0;draw()}
  cv.onkeydown=e=>{if(!e.key.startsWith('Arrow'))return;e.preventDefault();drag(e.key==='ArrowLeft'?-.16:e.key==='ArrowRight'?.16:0,e.key==='ArrowUp'?-.12:e.key==='ArrowDown'?.12:0);cancelAnimationFrame(raf);raf=0;draw()}
 }
 draw()
}
function sheetPanel(){
 return '<div class="bar">'+heading('BLOCK_V1 / PROPORTION STUDY',title(),'Five projections from one neutral study. Back and sole details are provisional.')+'<div class="actions">'+button('resume','Edit')+button('svg','Sketch SVG')+button('plate','3D sheet PNG','primary')+'</div></div><section class="blue"><div class="plates">'+angles.map((n,i)=>'<figure><canvas id="plate'+i+'"></canvas><figcaption>'+n+'</figcaption></figure>').join('')+'</div></section><div class="list">'+Object.entries(resolve(current).selected).filter(([k,v])=>v).map(([k,v])=>'<div class="item"><b>'+label(k)+'</b><code>'+v+'</code></div>').join('')+'</div>'
}
function picture(all){
 let cv=document.createElement('canvas'),ctx=cv.getContext('2d'),m=geometry(resolve(current).selected,all?0:stance)
 const w=all?500:1050,h=all?770:1280
 cv.width=w*(all?5:1);cv.height=h+110
 ctx.fillStyle='#eef1f8';ctx.fillRect(0,0,cv.width,cv.height)
 ctx.fillStyle='#182539';ctx.font='bold 29px Arial';ctx.fillText('SAM Studio / '+title()+' / 3D study',28,43)
 ;(all?views3:[[yaw,tilt]]).forEach(([a,b],i)=>{
 let tmp=document.createElement('canvas');paint(tmp,m,w,h,a,b,!all&&zoom);ctx.drawImage(tmp,w*i,60)
 ctx.font='22px monospace';ctx.fillText(all?angles[i]:'Provisional geometry',w*i+28,h+88)
 })
 return cv
}
function custom(a,n){
 if(a==='mode'){mode=n;if(n==='reference')compare=false;if(view<0)setCamera(0)}
 else if(a==='view')setCamera(+n)
 else if(a==='compare'){compare=!compare;if(compare&&mode==='model'&&!changes().length&&ids.indexOf(current.preset)<6){zoom=false;stance=0;setCamera(0)}}
 else if(a==='lock'){if(locked.has(n))locked.delete(n);else locked.add(n)}
 else if(a==='redo'){if(redoStack.length){historyList.push(current);current=redoStack.pop();persist()}}
 else if(a==='restore'){
 let src=resolve({preset:current.preset}).selected
 let m={...current.swap,[n]:src[n]}
 for(let req of c.parts[src[n]]?.requires||[])m[c.parts[req].slot]=req
 const test={...src,...m}
 for(let k of c.optional){let id=test[k];if(id&&forbid(id,test)&&k!==n)m[k]=null}
 update({preset:current.preset,swap:m})
 }
 else if(a==='borrow'){show('Borrow an outfit','<p>Only unheld wardrobe slots change. Keep the current face and accessories.</p>'+ids.map(id=>'<div class="item">'+nameOf(id)+button('donor:'+id,'Use '+id,'',locked.size===4?'disabled':'')+'</div>').join(''));return true}
 else if(a==='donor'){modal.close();let m={...current.swap};for(let k of groups.Wardrobe)if(!locked.has(k))m[k]=c.presets[n][k]??c.base[k];update({preset:current.preset,swap:m});zoom=false;group='Wardrobe';mode='model';compare=true;setCamera(0)}
 else if(a==='snapshot'||a==='plate'){picture(a==='plate').toBlob(b=>download(current.preset+(a==='plate'?'-views':'-study')+'.png',b,'image/png'));return true}
 else if(a==='study'){download(current.preset+'-study.zip',zip({...makeOBJ(geometry(resolve(current).selected)),'look.json':json(current),'changes.json':json(changes())}),'application/zip');return true}
 else return false
 render();return true
}
