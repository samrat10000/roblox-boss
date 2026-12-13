const cuts=[0,2,6,9,13,16,19,24,27,28]
const titles=['First light','The minute turns','Waiting','Arrival','The new boy','FOGLINE','In step','Gone','Episode 1']
const directions=['90 mm / Hold on the eyes. A lamp appears in each pupil.','24 mm / Glide low as the fog crosses the line.','48–35 mm / Ease back. Her breath drifts into the shawl.','32 mm / Pan with the boiler. Steam wipes to lit windows.','50–85 mm / Tilt from the case to Kabir’s amber eye.','Register the two colour edges after two frames.','35 mm / Track west with the cousins in drizzle.','28 mm / Rise above the rail until the fog closes.','Cut to black on the wheel click.']
function board(i){
 const q=random(4),dark='#111d27',fog='#c9d9d8'
 let a=r(0,0,360,640,fog)+times(16,j=>fir(j*26,373,120+q()*210,'#789398',q))+r(0,32,360,340,'url(#mist)')+r(0,368,360,272,'#50636a')
 if(!i)a=r(0,0,360,640,ink)+g(180,299,5,face(0))+g(180,299,5,hair(0,0))+r(0,0,360,640,'#13233978')+r(0,0,360,213,dark)+r(0,418,360,230,dark)+glow(86,305,16)+glow(257,305,16)
 if(i===1)a+=p('M130 363L258 640H360V365Z','#819398')+line(40,640,130,363,iron,7)+line(180,640,130,363,iron,7)+line(297,640,139,363,cream,6)+lamp(215,395,.55)+lamp(337,523,1.35)+glow(118,342,62)+e(118,342,7,7,paper)
 if(i===2)a+=g(-102,122,1.6,station())+r(35,342,290,108,wood,6)+times(5,j=>r(35,348+20*j,290,4,iron))+r(58,450,18,79,ink)+r(286,450,18,79,ink)+g(178,201,1.23,kid(0,0,0,true))+times(9,j=>e(204+j*8,288-j*3,6+j,4+j,'#fff9e635'))
 if(i===3)a+=g(103,125,1.84,coach())+g(-490,125,1.84,engine())+times(34,j=>e(q()*355,391+q()*120,28+q()*65,30+q()*52,'#e8efeb59'))
 if(i===4)a+=g(-36,40,3,coach())+r(22,120,130,360,iron)+glow(107,200,220)+g(169,168,1.46,kid(1,0,6))+line(0,560,360,560,cream,5)
 if(i===5)a=r(0,0,360,640,dark)+[[-2,'#b44b42'],[2,'#5ea897'],[0,paper]].map(([x,c])=>type(180+x,332,'FOGLINE',52,c,'Georgia')).join('')
 if(i===6)a+=g(-177,136,1.6,coach())+line(0,429,360,429,cream,6)+g(97,212,1.02,kid(0,1))+g(252,203,1.04,kid(1,1,6))+rain(360,640,390)
 if(i===7)a=r(0,0,360,640,'#657777')+times(15,j=>r(j*27,8,10,142,wood))+r(0,36,360,9,ink)+r(0,112,360,9,ink)+r(0,195,360,6,cream)+g(150,240,1,kid(0,3),90)+g(290,300,1,kid(1,3),90)+r(0,20,360,440,'url(#mist)')+r(0,460,360,180,'#d5e5e3')+line(-10,560,370,510,iron,28)
 if(i===8)a=r(0,0,360,640,dark)+type(180,311,'Episode 1',45,paper,'Georgia')+type(180,358,'Coming soon',20,cream)
 return svg(360,640,a+grain(360,640),titles[i])
}
function slice(){
 return '<h1>Platform 1 at dawn</h1><p>06:40 AM　/　28 seconds　/　24 fps</p><div class="boards">'+titles.map((t,i)=>'<figure>'+board(i)+'<figcaption>0'+(i+1)+'　 /　'+cuts[i]+'–'+cuts[i+1]+' s</figcaption><h2>'+t+'</h2><p>'+directions[i]+'</p></figure>').join('')+'</div>'
}
