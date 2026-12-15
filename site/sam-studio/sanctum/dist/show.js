import {lightRig} from './lighting.js'
import * as T from 'three'
import {GLTFLoader} from './GLTFLoader.js'
import {OrbitControls} from './OrbitControls.js'
const $=s=>document.querySelector(s),view=$('#view'),sky=$('#sky'),stage=$('#stage')
const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.02,50),ctl=new OrbitControls(cam,view)
ctl.enablePan=false;ctl.minZoom=.65;ctl.maxZoom=5;ctl.zoomSpeed=.75
const parts={},visible={Wings:true,Chains:true,Crown:true,Halo:false,Planet:false,Orbit:false}
let kit={},body,solo=false,opening=-1,gl,frame=0,auto=false,close=false,dirty=true,playing=true,mixer,post,elapsed=0
const ctx=location.hash!=='#lite'&&view.getContext('webgl2',{alpha:true,antialias:true})
if(ctx){
 gl=new T.WebGLRenderer({canvas:view,context:ctx,alpha:true,antialias:true})
 gl.setClearColor(0,0);post=lightRig(gl,scene,cam);gl.setPixelRatio(Math.min(devicePixelRatio,2))
}
let cpu
const k=sky.getContext('2d')
const cosmos=new Image()
cosmos.onload=()=>resize();cosmos.src='./nebula.webp'
function skybox(w,h){
 sky.width=w;sky.height=h
 if(!cosmos.naturalWidth)return
 const scale=Math.max(w/cosmos.width,h/cosmos.height)
 k.drawImage(cosmos,(w-cosmos.width*scale)/2,(h-cosmos.height*scale)/2,cosmos.width*scale,cosmos.height*scale)
 const grd=k.createRadialGradient(w*.5,h*.46,0,w*.5,h*.46,w*.67)
 grd.addColorStop(0,'#07041a00');grd.addColorStop(1,'#040414b0')
 k.fillStyle=grd;k.fillRect(0,0,w,h)
}
function resize(){
 const w=view.clientWidth,h=view.clientHeight,aspect=w/h,high=Math.max(1.41,2.12/aspect)
 cam.left=-high*aspect/2;cam.right=-cam.left;cam.top=high/2;cam.bottom=-cam.top
 cam.updateProjectionMatrix()
 if(gl)gl.setSize(w,h,false)
 skybox(w,h);dirty=true
}
new ResizeObserver(resize).observe(stage)
scene.add(new T.HemisphereLight(0xfff5ff,0xcabde6,1.16))
function key(x,y,z,col,intensity){let l=new T.DirectionalLight(col,intensity);l.position.set(x,y,z);scene.add(l)}
key(-3,5,6,0xfff2e7,2.16);key(4,3,-4,0xae68ff,4.5);key(-3,0,-3,0x836aff,2.9)
const glowMap=document.createElement('canvas');glowMap.width=glowMap.height=96
let gc=glowMap.getContext('2d'),gr=gc.createRadialGradient(48,48,0,48,48,48)
for(const [t,a] of [[0,1],[.13,.62],[.39,.16],[1,0]])gr.addColorStop(t,'rgba(255,255,255,'+a+')')
gc.fillStyle=gr;gc.fillRect(0,0,96,96)
const flare=new T.CanvasTexture(glowMap)
function glow(parent,p,r,col){
 let m=new T.SpriteMaterial({map:flare,color:col,opacity:.8,depthWrite:false,blending:T.AdditiveBlending})
 let a=new T.Sprite(m);a.position.copy(parent.worldToLocal(new T.Vector3((p[0]-768)/800,(927-p[1])/800,p[2]/800)));a.scale.setScalar(r);parent.add(a)
}
function render(){
 if(gl)post(+$("#intensity").value/100*($("#set").value==="Eclipse"?1:.23))
 else if(cpu)cpu(scene,cam)
}
const clock=new T.Clock()
function loop(){
 requestAnimationFrame(loop)
 const dt=Math.min(.35,clock.getDelta())
 if(auto){ctl.autoRotate=true;ctl.autoRotateSpeed=1.4;ctl.update(dt);dirty=true}
 if(opening>=0){
  opening=Math.min(2,opening+dt)
  let f=Math.min(1,opening/1.5)
  $('#fold').value=Math.round(100*f*f*(3-2*f))
  $('#read').textContent=$('#fold').value+'%'
  if(opening===2)opening=-1
  hinges();dirty=true
 }
 if(playing){elapsed+=dt;mixer.setTime(elapsed%6);hinges();dirty=true}
 if(dirty){render();dirty=false}
}
function spinning(v){auto=v;ctl.autoRotate=v;$('#spin').setAttribute('aria-pressed',v)}
ctl.addEventListener('start',()=>{spinning(false);mark(-1)})
ctl.addEventListener('change',()=>dirty=true)
function mark(n){document.querySelectorAll('[data-c]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.c===n))}
function camera(n){
 spinning(false);mark(n);close=n===3
 let a=[0,.75,Math.PI,.18,Math.PI/2][n];ctl.target.set(0,close?(solo?.86:.754):.515,0)
 cam.position.set(4*Math.sin(a),ctl.target.y+(n===1?.48:0),4*Math.cos(a))
 cam.zoom=close?Math.min(4.5,cam.top/.29):1;cam.updateProjectionMatrix();ctl.update();dirty=true
}
function hinges(){
 let spread=(100-$('#fold').value)*.0105
 for(let key of ['Seraph','Ivory'])for(let obj of kit[key].children){
  if(!obj.name.startsWith('Wing'))continue
  const d=obj.name.endsWith('L')?-1:1
  let wave=opening>=0?Math.sin(Math.PI*opening/2)**2:0
  obj.rotation.set(0,d*(spread*1.286-.11*wave+.087*(1-Math.cos(elapsed*Math.PI/3))*(1-spread*.93)),d*(.085*(spread/1.05)**2+.095*wave+.027*Math.sin(elapsed*Math.PI/3)))
 }
 if(kit.Vesper.visible&&!solo){
  kit.Vesper.position.y=-.015+.013*Math.sin(elapsed*Math.PI/3)
  kit.Vesper.getObjectByName('Pendant').rotation.z=.14+.12*Math.sin(elapsed*Math.PI)
 }else kit.Vesper.getObjectByName('Pendant').rotation.z=0
 
 for(const side of ['L','R'])for(const slot of ['Wing','Chain']){
  const n=parts[slot+'.'+side]
  n.rotation.y=(side==='L'?-1:1)*(spread+.22*(1-Math.cos(elapsed*Math.PI/3))*(1-spread*.9))
 }
}
function outfit(){
 const set=$('#set').value,rel=$('#relic').value
 if(rel==='None')solo=false
 $('#solo').disabled=rel==='None';$('#solo').setAttribute('aria-pressed',solo)
 $('#reveal').disabled=solo
 body.visible=!solo
 document.querySelector('h1').textContent=solo?rel:set
 for(let [name,obj] of Object.entries(kit)){
  if(name==='Seraph'||name==='Ivory'){
   obj.visible=!solo&&set===name&&visible.Wings
   for(let part of obj.children)if(part.name.startsWith('Crown'))part.visible=visible.Crown
  }else{
   obj.visible=name===rel
   obj.position.set(solo?0:.35,solo?-.045:-.015,solo?0:.202)
   obj.rotation.z=solo?0:-.14
  }
 }
 for(let b of $('#parts').children){
  const k=b.textContent
  b.hidden=(k==='Crown'&&set!=='Seraph')||(k==='Chains'&&set!=='Eclipse')
  b.disabled=solo||(['Crown','Chains'].includes(k)&&!visible.Wings)
  b.setAttribute('aria-pressed',visible[k]&&!b.disabled)
 }
 $('#fold').disabled=!visible.Wings||solo
}
function sync(){
 mixer.setTime(elapsed%6);hinges()
 for(let [name,node] of Object.entries(parts)){
  let k=name.split('.')[0]
  if(k==='Wing'||k==='Chain'){
   
   node.visible=$("#set").value==="Eclipse"&&visible.Wings&&(k==='Wing'||visible.Chains)
  }else if(k==='Harness')node.visible=visible.Wings;else if(k in visible)node.visible=visible[k]
 }
 $('#read').textContent=$('#fold').value+'%'
 $('#fold').disabled=!visible.Wings
 outfit()
 dirty=true
}
function softboxes(){
 const c=document.createElement('canvas');c.width=1024;c.height=512
 const g=c.getContext('2d')
 g.fillStyle='#151727';g.fillRect(0,0,1024,512)
 for(let [x,y,w,h,col] of [[45,119,208,72,'#ffe7bd'],[466,86,54,294,'#ffffff'],[756,202,193,32,'#b2d6ff'],[664,12,258,99,'#ebefff'],[240,307,164,59,'#aa88c0']]){
  g.fillStyle=col;g.fillRect(x,y,w,h)
 }
 const env=new T.CanvasTexture(c);env.colorSpace=T.SRGBColorSpace;env.mapping=T.EquirectangularReflectionMapping
 return env
}
async function init(){
 resize()
 let {scene:model,animations}=await new GLTFLoader().loadAsync('./A01-Eclipse.glb')
 scene.add(model);body=model;const env=gl&&softboxes()
 await Promise.all(['Seraph','Ivory','Vesper','Solstice','Lunaris'].map(async key=>{
  const obj=(await new GLTFLoader().loadAsync('./'+key+'.glb')).scene
  kit[key]=obj;scene.add(obj)
  obj.traverse(o=>{
   if(!o.isMesh||!gl)return
   const m=o.material
   if(m.map)m.map.anisotropy=Math.min(8,gl.capabilities.getMaxAnisotropy())
   if(m.metalness>.28){m.envMap=env;m.envMapIntensity=1.12}
  })
 }))
 function applySet(){
  const old=$('#set').value==='Eclipse'
  visible.Wings=true;visible.Crown=true;visible.Chains=true
  visible.Planet=visible.Halo=visible.Orbit=old
  if(old)$("#relic").value="None"
  solo=false;opening=-1;$('#fold').value=100;sync();camera(0)
 }
 $('#set').onchange=applySet
 $('#relic').onchange=()=>{sync();camera(0)}
 $('#solo').onclick=()=>{solo=!solo;sync();camera(0)}
 $('#reveal').onclick=()=>{visible.Wings=true;opening=0;$('#fold').value=0;elapsed=0;sync()}
 
 mixer=new T.AnimationMixer(model);mixer.clipAction(animations[0]).play()
 $('#live').onclick=()=>{playing=!playing;$('#live').setAttribute('aria-pressed',playing)}
 $('#intensity').oninput=()=>dirty=true
 $('#save').onclick=()=>{
  render()
  const c=document.createElement('canvas');c.width=view.width;c.height=view.height
  const q=c.getContext('2d');q.fillStyle='#060412';q.fillRect(0,0,c.width,c.height);q.drawImage(sky,0,0,c.width,c.height);q.drawImage(view,0,0)
  c.toBlob(blob=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='A01-'+document.querySelector('h1').textContent+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)})
 }
 for(let obj of model.children){let name=obj.name.replace(/^(Wing|Chain)([LR])$/,'$1.$2');parts[name]=obj}
 for(let obj of Object.values(parts))obj.traverse(o=>{if(o.material?.map)o.material.map.anisotropy=4
  if(!o.material||o.material.userData.polished)return
  const m=o.material;m.userData.polished=true
  if(['Ultraviolet','Plasma','Ion blue','Starlight'].includes(m.name))m.emissiveIntensity=1.65
  if(['Onyx','Iolite','Amethyst steel','Moon silver','Redline'].includes(m.name)){
   m.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   float fres=pow(1.0-abs(dot(normalize(vViewPosition),normal)),3.);
   vec3 rView=reflect(-normalize(vViewPosition),normal);
   float strip=pow(max(dot(rView,normalize(vec3(-.7,.65,.35))),0.),24.);
   outgoingLight+=vec3(.25,.066,.62)*fres*.73+vec3(.23,.17,.34)*strip*${m.name==='Redline'?'0.18':'1.0'};
   #include <opaque_fragment>`)}
   m.customProgramCacheKey=()=>m.name
  }})
 if(gl){
 for(let i of [-1,1]){
  const wing=parts[i<0?'Wing.L':'Wing.R']
  glow(wing,[768+i*267,296,-23],.18,0xbc31ff)
 }
 glow(parts.Planet,[572,552,106],.13,0x862fff)
 for(let t=0;t<6.28;t+=.25)glow(parts.Halo,[768+86*Math.sin(t),165+86*Math.cos(t),-253],.11,0x9824ff)
  }else{cpu=(await import('./cpu.js')).fallback(view);$('#lighting').hidden=true;playing=false;$('#live').setAttribute('aria-pressed',false)}
 for(let k in visible){
  let b=document.createElement('button');b.textContent=k;b.onclick=()=>{visible[k]=!visible[k];sync()};$('#parts').append(b)
 }
 $('#fold').oninput=()=>{opening=-1;sync()}
 $('#spin').onclick=()=>{spinning(!auto);mark(-1)}
 document.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>camera(+b.dataset.c))
 $('#reset').onclick=()=>{elapsed=0;$('#intensity').value=84;playing=!!gl;$('#live').setAttribute('aria-pressed',playing);$('#set').value='Seraph';$('#relic').value='Vesper';applySet()}
 const cue=location.hash.slice(1)
 if(['bare','shadow','hero','jewel'].includes(cue)){
  if(cue==='shadow')$('#set').value='Eclipse'
  if(cue==='bare'||cue==='shadow')$('#relic').value='None'
  if(cue==='bare')visible.Wings=false
  solo=cue==='jewel'
 }
 sync();camera(solo?3:0);render();$('#msg').remove();loop()
}
init().catch(e=>{$('#msg').textContent='Preview unavailable. Download the GLB above. '+e.message;console.error(e)})