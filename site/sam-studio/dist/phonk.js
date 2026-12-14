// Non-destructive try-on. Only "Wear" changes the user's recipe.
let dropIndex=0,dropAngle=0,dropClock,dropAudio,dropTempo=120,dropSound=false
const dropSlots=['top','outer','bottoms','shoes']
function tryDrop(index){
 const swap={...current.swap}
 for(const k of dropSlots)if(!locked.has(k))swap[k]=c.phonk[index].swap[k]
 return {preset:current.preset,swap}
}
function stopDrop(){
 clearInterval(dropClock);dropClock=null
 if(dropAudio){dropAudio.close();dropAudio=null}
 const btn=$('#playDrop')
 if(btn)btn.textContent='Play cuts'
}
function dropRoom(){
 return `<div class="bar"><div><small>WARDROBE / COLLECTION 01</small><h1>Phonk</h1></div><div class="actions"><span>${esc(title())}</span><a class="btn" href="#creator">Back to creator</a></div></div>
 <section class="dropGrid">
 <div class="dStage"><b id="dNum"></b><em id="dWord"></em><canvas id="dArt" width="440" height="600"></canvas>
 <div class="dControls"><button data-d="prev" aria-label="Previous outfit">←</button><button data-d="angle">Front</button><button data-d="next" aria-label="Next outfit">→</button></div></div>
 <div class="dPane"><small>8 LOOKS / 32 PIECES</small><h2 id="dTitle"></h2>
 <p>Hold a piece to keep what you’re wearing. Preview the rest on your character.</p>
 <div id="dList"></div><button id="dWear" class="primary" data-d="wear">Wear in Creator ↗</button>
 <div class="dMix"><strong>Outfit cuts</strong><span>One look every two beats</span></div>
 <div class="dPlayer"><button data-d="play" id="playDrop">Play cuts</button><select aria-label="Tempo" id="dBpm">${[90,120,140,160].map(n=>'<option value="'+n+'" '+(n===dropTempo?'selected':'')+'>'+n+' BPM</option>').join('')}</select><button data-d="sound" aria-pressed="${dropSound}">${dropSound?'Beat on':'Beat off'}</button></div></div></section>
 <div class="dRack">${c.phonk.map((look,i)=>'<button data-d="'+i+'"><canvas width="180" height="228"></canvas><strong>'+look.name+'</strong></button>').join('')}</div>`
}
function drawDrop(){
 const look=c.phonk[dropIndex],s=resolve(tryDrop(dropIndex)).selected
 $('#dTitle').textContent=look.name
 $('#dNum').textContent='0'+(dropIndex+1)+' / 08'
 $('#dWord').textContent=look.cut
 $('.dStage').style.setProperty('--acid',look.accent)
 $('#dArt').setAttribute('aria-label',title()+' wearing '+look.name)
 paint($('#dArt'),geometry(s),440,600,[0,-.65,-Math.PI/2,Math.PI][dropAngle],.04,false)
 $('[data-d="angle"]').textContent=['Front','¾ view','Side','Back'][dropAngle]+' ↻'
 $('#dList').innerHTML=dropSlots.map(k=>'<button data-d="'+k+'" aria-pressed="'+locked.has(k)+'"><i style="background:'+color(s[k])+'"></i><span>'+label(k)+'</span><b>'+label(s[k])+'</b><u>'+(locked.has(k)?'Held':'Hold')+'</u></button>').join('')
 $('#dWear').disabled=dropSlots.every(k=>locked.has(k))
 document.querySelectorAll('.dRack button').forEach((b,i)=>b.setAttribute('aria-pressed',i===dropIndex))
}
function dropRack(){
 document.querySelectorAll('.dRack canvas').forEach((cv,i)=>paint(cv,geometry(resolve(tryDrop(i)).selected),180,228,-.25,.03,false))
}
function beatBar(){
 if(!dropAudio)return
 const ctx=dropAudio,t=ctx.currentTime,step=60/dropTempo
 function note(at,f,end,volume,type,duration){
  const o=ctx.createOscillator(),g=ctx.createGain()
  o.type=type;o.frequency.setValueAtTime(f,at);o.frequency.exponentialRampToValueAtTime(end,at+duration)
  g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(volume,at+.004);g.gain.exponentialRampToValueAtTime(.0001,at+duration)
  o.connect(g).connect(ctx.destination);o.start(at);o.stop(at+duration+.01)
 }
 const root=[55,55,65.41,49,55,73.42,65.41,51.91][dropIndex]
 for(const n of [0,1,1.75])note(t+n*step,128,38,.25,'sine',.16)
 note(t,root,root*.94,.14,'triangle',step*1.65)
 for(const [n,m] of [[0,8],[.75,12],[1.25,9],[1.5,8]])for(const ratio of [1,1.48])note(t+step*n,root*m*ratio,root*m*ratio,.021,'square',.105)
}
function playDrop(){
 stopDrop()
 if(dropSound&&window.AudioContext){dropAudio=new AudioContext();dropAudio.resume()}
 $('#playDrop').textContent='Pause'
 beatBar()
 dropClock=setInterval(()=>{dropIndex=(dropIndex+1)%8;beatBar();drawDrop()},120000/dropTempo)
}
function mountDrop(){
 drawDrop();dropRack()
 $('#dBpm').onchange=e=>{dropTempo=+e.target.value;if(dropClock)playDrop()}
}
main.addEventListener('click',e=>{
 const btn=e.target.closest('[data-d]')
 if(!btn)return
 const k=btn.dataset.d
 if(k==='play')return dropClock?stopDrop():playDrop()
 if(k==='sound'){
  dropSound=!dropSound;btn.setAttribute('aria-pressed',dropSound);btn.textContent=dropSound?'Beat on':'Beat off'
  if(dropClock)playDrop()
  return
 }
 stopDrop()
 if(k==='wear'){update(tryDrop(dropIndex));group='Wardrobe';zoom=false;mode='model';compare=false;setCamera(0);jump('creator');return}
 if(dropSlots.includes(k)){locked.has(k)?locked.delete(k):locked.add(k);dropRack()}
 else if(k==='angle')dropAngle=(dropAngle+1)%4
 else dropIndex=k==='next'?(dropIndex+1)%8:k==='prev'?(dropIndex+7)%8:+k
 drawDrop()
 if(dropSlots.includes(k))$('[data-d="'+k+'"]').focus({preventScroll:true})
})
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopDrop()})
