const atlasPhoto=new Image();atlasPhoto.onload=()=>{if(document.querySelector('#film'))refreshFilm()};atlasPhoto.src=typeof embedded==='undefined'?'environments.png':embedded['environments.png']
function frame(cv,M,t,ratio=0){
 const g=cv.getContext('2d'),W=cv.width,H=cv.height,solo=ratio===1,garage=ratio===2
 const {rect,line,ellipse,poly,word}=pen(g)
 g.setTransform(W/540,0,0,H/960,0,0)
 let night=M.period===3,inside=[3,5].includes(M.place)
 const sky=[['#7c9cbe','#ffcead'],['#5da6d2','#ebf3f3'],['#774b7b','#ff9853'],['#101832','#47557b'],['#c5969a','#ffde97']][M.period]
 let gradient=g.createLinearGradient(0,0,0,630);gradient.addColorStop(0,sky[0]);gradient.addColorStop(1,sky[1])
 rect(0,0,540,960,solo||garage?'#e2e5ed':gradient)
 if(solo){
  for(let i=0;i<24;i++){rect(0,i*42,540,1,'#c9cfdb');rect(i*42,0,1,960,'#c9cfdb')}
  let partner=M.second||([14,15,16].includes(M.move)?2:0)
  let left=M.move===13?Math.min(1,t/2):1
  if(M.move===17)setpiece(g,4,270,761,1.6,M)
  if(M.move===4)for(let j=0;j<15;j++)rect(214,130+j*49,110,8,'#9da4ae')
  if(M.move===20||M.move===21||M.move===22)vehicle(g,{...M,vehicle:M.move===20?1:4},270,824,1.6)
  actor(g,M.look,M,t,(partner?162:270)*left,partner?708:M.move===4?817-130*t/M.length:796,partner?426:650)
  if(partner)actor(g,{preset:ids[partner-1]},M,t,M.move===15?320:385,708,426,true)
  return
 }
 if(garage){g.setTransform(W/620,0,0,H/430,0,0);rect(0,0,620,430,'#e4e8ef');ellipse(310,326,251,15,'#b2bbc6');vehicle(g,M,310,324,M.vehicle<4?2.38:1.62);return}
 g.save()
 const u=t/M.length,mag=[1,1.32,1.8][M.lens]+[0,.38*u,.38*(1-u),.2,.22][M.camera]
 g.translate(270+(M.camera===3?(u-.5)*90:0),560+(M.camera===4?(u-.5)*160:0));g.scale(mag,mag);g.translate(-270,-560)
 rect(-500,-800,1600,1440,gradient)
 if(night)for(let j=0;j<78;j++)ellipse(j*179%540,j*j*43%360,1.2,1.2,'#f7e4cc')
 ellipse(382,198,51,51,night?'#ecf1e8':'#fff3bf')
 for(let n=0;n<4;n++)for(let i=-1;i<5;i++){
 const x=i*188+n*66,y=278+n*61+56*Math.sin(i*2+n)
 const tone=(night?['#454d6b','#333e5c','#273550','#1c2b3e']:['#92a2ad','#708196','#506578','#364a5e'])[n]
 poly(tone,x-224,645,x,y,x+228,645)
 if(M.season===3)poly('#dae0e5',x-28,y+47,x,y,x+34,y+50,x+9,y+30,x,y+43)
 }
 for(let j=0;j<11;j++)setpiece(g,9,j*68-52,623,.52+.37*Math.sin(j*5)**2,M)
 rect(-500,614,1600,1100,night?'#252b40':M.season===3?'#c0cdd8':'#717885')
 for(let j=0;j<12;j++)rect(-220,625+j*j*4,960,2,'#151b3533')
 if([1,2,6,0].includes(M.place)){
 for(let j=-1;j<3;j++)setpiece(g,0,210+j*343,614,1.07,M)
 setpiece(g,6,489,616,1.43,M);setpiece(g,5,102,620,1.42,M)
 if(M.place===2)setpiece(g,2,206,614,1.14,M)
 if(M.place===0)setpiece(g,11,387,631,1.22,M)
 if(M.place===6)setpiece(g,15,390,629,.9,M)
 }
 if(inside){
 rect(-140,0,850,640,M.place===3?'#573e44':'#657477')
 for(let j=0;j<3;j++)setpiece(g,1,81+j*190,509,1.65,M)
 rect(-60,521,680,118,'#2c353a')
 for(let j=0;j<3;j++)setpiece(g,3,86+j*199,662,1,M)
 if(M.place===5){rect(131,292,296,201,'#ac835c');rect(141,302,276,181,'#25464a');word(170,377,'x² + y² = r²',26,'#eee5cb')}
 }
 if(M.place===4){for(let i=-1;i<2;i++)setpiece(g,8,260+320*i,642,1.04,M)}
 if(M.place===7){setpiece(g,12,381,630,1.42,M);setpiece(g,14,124,620,.83,M)}
 if(!inside){for(let i=0;i<18;i++)rect(i*92-140,823,55,6,'#ddd5b6')}
 if(M.weather===1||M.weather===4)for(let j=0;j<160;j++)rect((j*181)%555,630+(j*j*13)%341,8+j%5*9,2,j%2?'#ffce7838':'#c2ceff38')
 if(!M.backdrop&&atlasPhoto.naturalWidth){
 const w=atlasPhoto.naturalWidth/4,h=atlasPhoto.naturalHeight/2
 g.drawImage(atlasPhoto,M.place%4*w+3,Math.floor(M.place/4)*h+3,w-6,h-6,0,0,540,960)
 rect(0,0,540,960,['#6984b23a','#ffffed08','#ec613135','#12153847','#fcb67234'][M.period])
 rect(0,0,540,960,['#ffb0d216','#68ac7510','#ce723334','#9dd6fb38'][M.season])
 if(M.season!==1&&!inside)for(let i=0;i<32;i++)ellipse((i*299+t*12)%550,(i*i*173+t*35)%960,2,3,['#ffc9da99','','#ffae5bbb','#ffffffbb'][M.season])
 }
 if(M.prop)setpiece(g,M.prop-1,M.px*5.4,M.py*9.6,.87,M)
 vehicle(g,M,M.vx*5.4,M.vy*9.6,M.vehicle<4?1.56:1.25)
 if(M.second)actor(g,{preset:ids[M.second-1]},M,t,M.sx*5.4,M.sy*9.6,378*M.size/100,true)
 actor(g,M.look,M,t,M.x*5.4+(M.move===13?90*(u-1):0),M.y*9.6,394*M.size/100)
 g.restore()
 if(night)rect(0,0,540,960,'#0d164222')
 if(M.weather===2)for(let i=0;i<12;i++)ellipse((i*277+t*24)%940-180,373+i*51,340,90,'#dcebf026')
 if(M.weather===4&&Math.sin(t*10)>.955)rect(0,0,540,960,'#b2bfe633')
 if([1,3,4].includes(M.weather))for(let i=0;i<182;i++){
 let x=(i*241+Math.sin(i+t)*12)%561,y=(i*i*41+t*(M.weather===3?75:644))%971
 if(M.weather===3)ellipse(x,y,i%3+1,i%3+1,'#fffef5cf')
 else line(x,y,x-4,y+18,'#b8e8ff72',1)
 }
}
const shotData=()=>({...stage,look:JSON.parse(json(current))})
const total=()=>timeline.reduce((a,b)=>a+b.length,0)
function cue(sec){
 let i=0
 while(i<timeline.length-1&&sec>=timeline[i].length)sec-=timeline[i++].length
 return [timeline[i],sec,i]
}
function refreshFilm(){
 let cv=$('#film');if(!cv)return
 const roll=shot>=0&&timeline.length&&page===7
 const [M,t,i]=roll?cue(now):[shotData(),now,-1]
 frame(cv,M,t,page===4?1:page===6?2:0)
 if($('#seek')){$('#seek').max=roll?total():stage.length;$('#seek').value=now;$('#stamp').textContent=(i>=0?'Shot '+(i+1)+' / ':'')+now.toFixed(1)+' s'}
}
function stopFilm(){playing=false;cancelAnimationFrame(frameId);if($('#playFilm'))$('#playFilm').textContent='Play'}
function runFilm(all=false){
 if(playing){stopFilm();return}
 if(all){shot=0;now=0}else if(shot>=0){shot=-1;now=0}
 let duration=all?total():stage.length
 if(now>=duration)now=0
 playing=true;start=performance.now()-1000*now
 $('#playFilm').textContent='Pause'
 let prev=-100
 function tick(ms){if(!playing||!$('#film'))return
 if(ms-prev>=44){prev=ms;now=Math.min(duration,(ms-start)/1000);refreshFilm()}
 if(now>=duration){stopFilm();refreshFilm()}else frameId=requestAnimationFrame(tick)}
 frameId=requestAnimationFrame(tick)
}
const panelTitle=['Motion tests','World studio','Vehicle studio','Shot composer']
function composer(){
 const kind=page-4,garage=page===6
 let keys=[['move','angle','second','length'],['place','backdrop','period','season','weather','prop','px','py'],['vehicle','paint','wheels','lights','seat','kit'],['move','camera','lens','length','angle','size','second','vehicle']][kind]
 return '<div class="bar"><div><small>PREVISUALIZATION / '+current.preset+'</small><h1>'+panelTitle[kind]+'</h1></div><div class="actions">'+button('still','Save frame')+(page===7?button('append','＋ Add shot','primary'):button('compose','Use in scene ↗','primary'))+'</div></div><div class="lab"><div class="monitor"><canvas id="film" width="'+(garage?930:540)+'" height="'+(garage?645:960)+'"></canvas>'+(garage?'':'<div class="transport"><button data-act="play" id="playFilm">Play</button><input aria-label="Time" id="seek" type="range" min="0" step=".01"><output id="stamp"></output></div>')+'</div><div class="rack"><small>'+['23 gesture studies','8 locations','8 vehicle studies','9:16 / Vertical'][kind]+'</small><h2>'+[nameOf(current.preset),c.locations[stage.place],options.vehicle[stage.vehicle],title()][kind]+'</h2><div class="fields">'+keys.map(control).join('')+'</div>'+
 (page===7?'<p class="sub">Drag the cast or vehicle in the frame. Position controls allow precise placement.</p><details><summary>Position and environment</summary><div class="fields">'+['x','y','sx','sy','vx','vy','place','backdrop','period','weather','season','prop','px','py'].map(control).join('')+'</div></details>':'')+
 '<div class="row jump">'+(garage?'':button('cast','Change actor'))+(page!==5?button('world','World'):'')+(page!==6?button('vehicles','Vehicles'):'')+'</div><p class="sub">'+['Rough timing and pose tests. Interaction and vehicle contact still need animation work.','Concept art uses colour and weather overlays. Choose Layout for editable lighting and seasonal foliage.','A side profile for design review. These are 2D vehicle concepts.','Each added shot keeps a copy of its look and settings. Export the sequence for Claude.'][kind]+'</p>'+
 (page===7?'<div class="bottom"><h2>Timeline / '+total()+' s</h2><div class="actions">'+button('roll','Play sequence','',timeline.length?'':'disabled')+button('sequence','Shot list JSON')+button('example','Append 3-shot demo')+button('boards','Contact sheet','',timeline.length?'':'disabled')+'</div>'+timeline.map((m,i)=>'<div class="shot"><b>'+(i+1)+' / '+m.look.preset+' / '+c.locations[m.place]+' / '+m.length+'s</b><div>'+button('loadshot:'+i,'Edit')+button('replace:'+i,'Replace')+button('up:'+i,'↑','',i?'':'disabled')+button('down:'+i,'↓','',i<timeline.length-1?'':'disabled')+button('cut:'+i,'Remove')+'</div></div>').join('')+'</div>':'')+'</div></div>'
}
function bindFilm(){
 let cv=$('#film');if(!cv)return
 refreshFilm()
 if(page!==7)return
 let held=null
 const point=e=>{let r=cv.getBoundingClientRect();return [(e.clientX-r.left)*100/r.width,(e.clientY-r.top)*100/r.height]}
 cv.onpointerdown=e=>{
  stopFilm();shot=-1;now=0
  let [x,y]=point(e),targets=[''];if(stage.vehicle)targets.push('v');if(stage.second)targets.push('s');if(stage.prop)targets.push('p')
  let mag=[1,1.32,1.8][stage.lens]+[0,0,.38,.2,.22][stage.camera]
  let dist=k=>Math.hypot((stage[k+'x']-50)*mag+50-x,(stage[k+'y']-58-(k==='v'||k==='p'?6:16))*mag+58-y)
  let k=targets.sort((a,b)=>dist(a)-dist(b))[0];held={x,y,k,mag,a:stage[k+'x'],b:stage[k+'y']};cv.setPointerCapture(e.pointerId)
 }
 cv.onpointermove=e=>{if(!held)return;let [x,y]=point(e),h=held,clamp=x=>Math.round(Math.max(1,Math.min(99,x)))
 stage[h.k+'x']=clamp(h.a+(x-h.x)/h.mag);stage[h.k+'y']=clamp(h.b+(y-h.y)/h.mag);refreshFilm()}
 cv.onlostpointercapture=()=>{held=null;saveStudio();syncControls()}
}
function syncControls(){document.querySelectorAll('[data-sc]').forEach(el=>{el.value=stage[el.dataset.sc];if(el.type==='range')el.nextElementSibling.textContent=el.value})}
function describe(m){return {...m,labels:Object.fromEntries(Object.keys(options).map(k=>[k,options[k][m[k]]]))}}
function sequence(){return {format:'SAM Studio 3',formatRatio:'9:16',coordinates:'percent from top left, anchors at feet or wheel contact',current:describe(shotData()),shots:timeline.map(describe),seconds:total()}}
