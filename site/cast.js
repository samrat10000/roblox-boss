const faces=['Neutral','Smile','Blink','Surprised','Sad','Angry','Smirk','Talking']
function face(k,f=0,side=false){
 const skin=k?'#C99170':'#E8B58D',iris=k?'#BC702B':'#542F28'
 let a=e(0,0,40,36,skin)
 for(let s of [-1,1]){
 if(side&&s===1)continue
 const x=side?-25:s*17,y=f===3?4:6
 let eye=e(0,10,9,3,'#cc605552')
 eye+=f===2?p('M-8 2 Q0 8 8 2','none',ink,2.2):e(0,0,8,10,'#fff4de')+e(0,-.5,6.6,10,iris)+e(0,-2,4.4,6.7,'#281d28')+e(-2,-5,2.6,2.6,'white')+e(3,3,1.3,1.3,'white')+p('M-8 -5Q-4 -14 8 -8L10 -10','none',ink,2.4)+line(4,9,7,8,ink)
 eye+=g(0,f===3?-18:-14,1,p('M-6 0 Q0 -2 6 0','none','#473138',1.7),f===4?22:f===5?-25:0)
 a+=g(x,y,s<0&&!side?'-1 1':1,eye)
 }
 const m=['M-4 0h8',k?'M-6 -1Q0 6 6 -1':'M-6 0Q-3 4 0 0Q3 4 6 0','M-3 0h6','',k?'M-6 3Q0 -4 6 3':'M-4 2Q0 -3 4 2','M-5 0h10','M-5 1Q3 3 6 -3',''][f]
 return a+g(side?-34:0,21,1,m?p(m,'none','#542F28',1.8)+(k&&f===6?p('M1 1L4 5L5 0Z','white'):''):e(0,0,k?5:3,f===3?5:3,'#693039'))
}
function hair(k,v){
 const h=k?'#D8D8D1':'#282333',shade=k?'#848997':'#44384c'
 if(v===3)return k?e(0,0,44,39,h)+times(9,i=>g(9,-5,1,p('M0 0Q18 -3 35 7Q18 2 0 0',shade),i*40)):e(0,0,45,40,red)+times(8,i=>g(0,0,1,p('M0 0Q6 -19 0 -38','none','#b96060',1.5),45*i))+e(0,0,6,6,'#562737')
 let a=''
 if(v===2)a=k?e(0,-2,45,41,h)+times(6,i=>g(-38+i*13,14,1,p('M-4 0L3 26L15 3Z',shade))):p('M-43 -12L-47 70Q-31 85 -15 74Q3 88 17 77Q35 86 46 67L43 -15Z',h)+times(5,i=>p('M'+(-32+i*16)+' -5q-6 46 0 76','none',i===4?'#478574':shade,3))
 else if(v===1)a=p(k?'M-46 -4Q-38 -51 5 -43Q54 -42 42 36L15 26L5 2L-7 18L-11 -18L-28 -4L-25 -21Z':'M-45 -5Q-40 -35 34 -24L49 71L14 73L-5 -8L-9 20L-19 -17L-21 -5Z',h)+e(1,8,7,9,k?'#C99170':'#E8B58D')
 else a=k?p('M-47 3Q-46 -42 -9 -41L10 -51L9 -43Q45 -44 46 10L32 -6L30 9L15 -18L2 -5L6 -19L-16 -5L-11 -21L-32 -4L-31 -14Z',h)+p('M-34 -16Q0 -46 26 -28Q4 -33 -34 -16',paper):p('M-43 -16L-40 36L-32 17L-32 -5H-11L-9 -15L-6 -5H17L20 -12L22 -5H32L37 38L44 -19Z',h)+line(-28,-19,-26,-6,'#478574',5)
 return a+(!k&&v===0?line(-36,-11,-37,21,'#478574',4):'')+(k?p('M-10 -35L2 -49L3 -41L20 -46L13 -36Z',h):e(0,-31,44,17,red)+r(-46,-30,92,16,'#a34250',6)+times(22,i=>line(-42+i*4,-28,-42+i*4,-16,'#702836',1))+p('M-27 -32Q-23 -45 -6 -46','none','#cb6e70',2))
}
function kid(k,v=0,f=0,sit=false){
 let a='',side=v===1,back=v===2,coat=k?pine:'#F3DEB2',leg=k?'#606777':'#363743',skin=k?'#C99170':'#E8B58D'
 if(v===3)return g(0,49,1,r(-51,-20,102,45,coat,18)+r(k?41:-50,-29,15,56,k?'#a45e35':'#be884d',5)+hair(k,v))
 for(let s of [-1,1]){
 let limb=p('M-15 0H15L22 107H-22Z',leg)+line(10,15,14,100,'#28283855',2)+r(-22,101,44,22,ink,7)+r(-23,117,46,7,'#101721',3)+line(-17,108,12,108,'#5a606b',2)
 a+=g(side?s*6:s*22,175,sit?'1 .75':1,limb,side?-s*10:0)
 }
 let w=side?24:33
 a+=r(-w,87,w*2,100,coat,13)+r(-w,174,w*2,12,k?'#193e37':'#d5b78b',3)
 if(!side&&!back)a+=k?p('M-16 97L0 146L16 97Z',paper)+p('M-4 100H4L6 121L0 134L-6 121Z',red)+times(3,i=>e(0,145+i*13,2.6,2.6,brass)):times(5,i=>g(-26+i*13,145,1,p('M0 -12L6 0L0 12L-6 0Z','none','#b88056',2)))
 if(back&&k)a+=line(0,140,0,186,ink,1.5)
 if(!k)a+=g(0,0,back?'-1 1':1,p('M-37 96L29 83L42 112L-31 141Z',red)+line(-29,134,38,106,brass,2)+line(-30,100,34,175,'#93643f',6))
 for(let s of side?[1]:[-1,1])a+=g(side?0:s*41,105,1,r(-11,-5,22,75,coat,10)+r(-11,155-105,22,11,k?'#193e37':'#d5b78b',3)+e(0,73,11,13,skin),side?-4:-s*5)
 if(k)a+=r(-37,78,74,30,ink,13)+r(back?9:-24,92,18,back?78:47,ink,3)+line(-28,98,24,93,'#494853',3)
 let bx=side?8:(back?-1:1)*(k?-51:36)
 a+=k?g(bx,198,1,r(-13,-12,26,18,ink,4)+r(-26,0,52,58,'#A45E35',6)+r(-19,0,5,58,'#56382f')+r(14,0,5,58,'#56382f')+r(-4,9,8,6,brass)+times(4,i=>r(i%2?17:-26,i<2?0:49,9,9,ink,2))):g(bx,166,1,r(-19,-7,38,37,'#a06b43',5)+r(-19,-7,38,21,'#BE884D',5)+e(0,12,3,3,'#f6ca74'))
 return g(0,49,1,e(0,0,44,42,k?'#848997':'#282333')+(!k?r(-43,0,86,58,'#282333',12):''))+a+g(0,49,1,(back?'':face(k,f,side))+hair(k,v))
}
function cast(k){
 let views=['Front','Side','Back','Top']
 return `<div class="switch">${choice(['Meher','Kabir'],k)}</div><h1>${k?'Kabir':'Meher'}</h1><p>${k?'He tests the step with one toe. The case lands first.':'She knows the timetable by ear. Her shoulders lift under the wool.'}</p>
 <div class="turn">${views.map((n,i)=>svg(156,350,times(7,j=>line(0,310-j*50,156,310-j*50,'#93836255'))+g(78,10,1,kid(k,i))+type(78,337,n,12),n)).join('')}</div>
 <h2>Painted expressions</h2><div class="faces">${faces.map((n,i)=>svg(110,106,g(55,40,1,face(k,i))+type(55,97,n,11),n)).join('')}</div>
 <div class="notes"><div><h2>Hair modules</h2>${svg(360,146,times(3,i=>g(59+120*i,53,1,hair(k,[0,2,3][i]))),'Fringe, nape and crown')}<p>${k?'Split silver fringe, short temple wedges, stepped nape and a loose left crown tuft.':'Blunt fringe with a pine streak, cheek locks, three long back sections and a ribbed monkey cap.'}</p></div><div><h2>From skin to weather</h2>${wardrobe(k)}${(k?['White shirt and socks / maroon tie','Bottle blazer / brass buttons / back vent','Wide slate trousers / lug boots','Double black muffler / ochre case']:['Thermal and socks / diamond sweater','Wide charcoal trousers / gumboots','Maroon shawl / left shoulder','Canvas crossbody / rolled wool cap']).map((s,i)=>'<p>0'+(i+1)+'　'+s+'</p>').join('')}</div></div>`
}

function wardrobe(k){
 const knit=k?pine:'#F3DEB2',leg=k?'#606777':'#363743'
 let top=p('M-21 0L-39 10L-45 61L-28 64L-24 30L-24 78H24L24 30L28 64L45 61L39 10L21 0Q0 22 -21 0',knit,ink,1)
 top+=k?p('M-18 0L0 44L18 0Q0 9 -18 0',paper)+p('M-4 7L4 7L5 24L0 32L-5 24Z',red)+times(3,i=>e(0,45+i*12,2,2,brass)):times(3,i=>g(-15+i*15,39,1,p('M0 -15L7 0L0 15L-7 0Z','none','#a96b43',2)))
 let lower=p('M-20 0H20L32 66H2L0 15L-2 66H-32Z',leg)+r(-33,67,31,12,ink,4)+r(2,67,31,12,ink,4)
 let wrap=k?r(-25,0,50,22,ink,9)+r(-10,14,18,62,ink)+r(9,14,12,32,iron):p('M-27 6L19 0L32 32L-23 67Z',red)+line(-23,60,29,27,brass,2)
 let bag=k?r(-12,9,24,17,iron,4)+r(-28,20,56,48,'#a45e35',5)+r(-20,20,5,48,wood)+r(15,20,5,48,wood):p('M-18 40Q0 -34 18 40','none',wood,4)+r(-21,36,42,34,'#be884d',4)+r(-21,36,42,16,'#98603c',3)+e(0,52,3,3,brass)
 return svg(360,110,[top,lower,wrap,bag].map((o,i)=>g(46+i*89,6,1,o)+type(46+i*89,104,[k?'Blazer':'Knit','Hems','Wrap','Luggage'][i],10)).join(''),'Separate garment layers')
}
