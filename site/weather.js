const moods=['Dawn fog','Night rain','Golden hour']
const keys=[
 ['#D6DFD9','#97B0B3','#58757E','#293F49','#FFBE72'],
 ['#53657D','#354A62','#203345','#101B2B','#FFAD57'],
 ['#F6D591','#DB9766','#986353','#443B42','#FFE6AB']
]
function fir(x,y,h,c,q){
 let a=line(0,0,0,-96,c,2)
 for(let j=0;j<15;j++){
 let z=-98+j*5,b=3+j*.94
 for(let k of [-1,1])a+=p('M0 '+z+'q'+k*b*.6+' 11 '+k*(b+q()*6)+' 12l'+(-k*b*.5)+' 1 2 3L0 '+(z+11),c)
 }
 return g(x,y,h/100,a)
}
function glow(x,y,w){return e(x,y,w,w,'url(#light)')}
function lamp(x,y,s,on=true){
 let a=r(-4,-268,8,268,ink)+r(-9,-46,18,46,ink,3)+p('M0 -205Q0 -268 -54 -245M0 -217L-29 -246','none',ink,4)+r(-6,-265,12,12,brass)+p('M-81 -228L-56 -249L-32 -228Z',ink)+r(-70,-228,26,30,on?'#ffd796':'#bb9876',5)+r(-73,-198,32,5,ink)
 return g(x,y,s,a+(on?glow(-57,-212,87)+e(-57,-215,8,12,'#fff4be'):''))
}
function rain(w,h,n){
 let q=random(141)
 return times(n,()=>{let x=q()*w,y=q()*h,l=3+q()*20;return line(x,y,x-l*.25,y+l,'#f4f7ec40',.8)})
}
function hills(m){
 const [sky,far,mid,near,sun]=keys[m],q=random()
 let a=r(0,0,1440,640,sky)+e(931,138,59,59,m===1?'#e3e2cb':sun)+glow(931,138,185)
 for(let j=0;j<3;j++){
 let d='M-20 520',trees=''
 for(let x=-20;x<=1480;x+=10){
 let y=190+j*94+54*Math.sin(x/114+j*3)+55*Math.sin(x/294+j)+q()*14
 d+='L'+x+' '+y
 if(j!==0&&x%20===0)trees+=fir(x,y+9,18+q()*j*26,[far,mid,near][j],q)
 }
 a+=p(d+'V600H-20Z',[far,mid,near][j])+trees+`<g opacity="${m===1?.14:m===2?.35:.77}">`+r(0,180+j*77,1440,233,'url(#mist)')+'</g>'
 }
 return a
}
function scene(m){
 let q=random(11),[sky,far,mid,near,sun]=keys[m],night=m===1,on=m!==2
 let a=hills(m)
 if(m===0)a+=r(0,62,1440,376,'url(#mist)')
 a+=times(8,i=>fir(1250+q()*200,432,210+q()*210,near,q))+times(6,i=>fir(q()*120,424,160+q()*270,near,q))
 a+=g(35,260,1.15,station(0))+r(0,434,1440,206,near)
 a+=line(0,448,1440,448,'#bcc2ac',4)+line(0,461,1440,461,ink,9)
 a+=g(939,285,1,coach())+g(612,285,1,engine())+glow(625,339,66)
 a+=times(25,i=>e(662-i*12+q()*37,303-i*4+q()*17,14+i*2,12+i*1.7,night?'#b5bbc324':'#fff7e632'))
 a+=r(0,461,1440,179,mid)+times(8,i=>line(0,462+i*i*4,1440,462+i*i*4,'#16293266',2))+times(21,i=>line(i*78,461,i*130-510,640,'#16293255',2))
 a+=r(0,474,1440,4,cream)+times(830,i=>{let y=q();return line((i%5)*310+q()*170-95,465+y*175,(i%5)*310+q()*170-95,465+y*175, i%5===1?'#ffd29335':'#e5ece622',q()*3)})
 if(m!==2)a+=`<g opacity="${night?.55:.34}">`+r(0,0,1440,640,night?'#091530':'url(#mist)')+'</g>'
 a+=lamp(409,510,.94,on)+lamp(1312,550,1.55,on)+e(1004,578,155,16,'#101b2659')
 if(m===0)a+=times(60,i=>e(1140+q()*380,355+q()*95,90+q()*200,22+q()*38,'#dfefeb10'))+glow(625,339,47)
 a+=g(950,378,.67,kid(0,2))+g(1063,370,.69,kid(1,2))
 a+=p('M-10 31Q603 162 1309 58L1490 5M-20 44Q708 189 1309 58L1490 23','none',near,3)
 a+=times(11,i=>g(748+i*38,104-i*i*.26,1,p('M0 0l27 -2 -3 36 -22 -3Z',[rust,blue,cream,pine][i%4]),i%3*5))
 a+=p('M1195 650L1470 502V650Z',ink)+line(1205,641,1470,491,ink,12)+line(0,598,230,640,ink,16)
 return a+rain(1440,640,night?1600:on?320:0)+grain(1440,640)
}
function mood(m){
 return '<div class="switch">'+choice(moods,m)+'</div><div class="scene">'+svg(1440,640,scene(m),moods[m]+' at Dhundgarh station')+'</div><div class="caption"><div><small>PLATFORM 1　 /　 '+['06:40 AM','09:15 PM','05:20 PM'][m]+'</small><h1>'+moods[m]+'</h1></div><p>'+['First the pines lose their needles. Then the mountain goes. For three seconds the engine is just a warm coin travelling through the milk.','Rain rattles on the tin. The shop shutters are down. Every gutter carries a thin, trembling copy of the station lamps.','Sun through the valance cuts teeth into the plaster. The rails dry first. Down in the gorge, the cloud is still asleep.'][m]+'</p></div><div class="palette">'+keys[m].map((c,i)=>'<div><i style="background:'+c+'"></i>'+['Sky','Ridge','Paving','Shadow','Light'][i]+'<code>'+c+'</code></div>').join('')+'</div>'
}
