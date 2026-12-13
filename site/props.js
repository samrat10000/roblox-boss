const iron='#24343a',blue='#326165',rust='#a14435',cream='#efcf96',wood='#663e30',glass='#ffcd78'
function wheel(x,y,b=28){
 return g(x,y,b/28,e(0,0,28,28,ink)+e(0,0,24,24,'#85817a')+e(0,0,22,22,iron)+times(10,i=>g(0,0,1,line(0,0,0,21,rust,4),36*i))+e(0,0,9,9,brass))
}
function engine(v=1){
 if(v===3)return r(0,8,320,104,iron,6)+strip(26,22,200,76,blue,5)+e(51,60,23,23,ink)+e(51,60,17,17,'#0e1717')+e(145,60,18,18,brass)+strip(202,0,111,120,'#354348',12)+times(2,i=>r(28,10+96*i,162,4,brass))
 if(v!==1)return r(13,20,94,115,blue,5)+r(4,9,112,12,iron,6)+times(2,i=>r(22+i*44,29,32,33,glass,6)+r(14+i*78,129,14,31,ink))+(v===0?e(60,81,43,43,ink)+e(60,81,37,37,'#445457')+e(60,81,32,32,iron)+times(12,i=>g(60,81,1,e(0,34,2,2,brass),i*30))+e(60,81,9,9,brass)+e(60,33,17,17,iron)+e(60,33,12,12,glass):strip(14,72,92,51,iron,7)+times(5,i=>line(38,i*10+75,82,i*10+75,brass,2)))+r(0,121,120,17,rust)+r(49,130,22,16,ink)
 return r(10,106,300,31,iron)+r(1,113,318,10,rust)+r(38,18,26,50,iron)+p('M32 10H70L63 27H39Z',ink)+r(32,14,38,4,brass)+r(124,29,40,45,brass,17)+r(174,41,23,35,iron,9)+r(23,52,210,62,blue,14)+r(22,51,42,62,iron,9)+times(4,i=>r(68+i*41,53,4,55,brass))+line(53,66,214,66,'#8eaba1',3)+r(209,14,97,102,blue,5)+r(201,4,113,14,iron,7)+times(2,i=>r(219+i*42,26,34,45,brass,9)+r(222+i*42,29,28,39,glass,7))+strip(244,85,62,27,iron,6)+r(15,42,21,22,iron,4)+r(11,45,6,15,glass)+r(9,95,203,6,ink)+wheel(55,139,21)+wheel(121,132)+wheel(197,132)+wheel(268,139,21)+line(48,135,201,127,'#b9ac90',6)+line(122,135,166,114,brass,4)+times(12,i=>e(i*24+23,116,1.6,1.6,cream))
}
function coach(v=1){
 if(v===3)return strip(0,0,400,120,'#536665',25)+times(4,i=>strip(53+i*88,44,30,32,iron,6))+times(2,i=>r(0,5+i*107,400,3,brass))
 let w=v===1?400:120
 return r(6,16,w-12,108,rust,4)+r(5,23,w-10,61,cream)+r(0,4,w,17,iron,7)+r(4,89,w-8,4,brass)+r(1,120,w-2,15,ink)+times(2,i=>wheel(31+i*(w-62),144,16))+(v===1?times(7,i=>r(59+i*41,31,35,45,wood,3)+r(62+i*41,34,29,39,glass)+r(62+i*41,45,29,3,wood))+times(2,i=>g(14+338*i,25,1,r(0,0,34,94,wood)+r(4,8,26,41,glass)+r(3,56,27,33,rust)+r(-3,108,40,5,iron)))+wheel(71,144,16)+wheel(329,144,16):r(31,22,58,105,wood)+r(39,29,42,90,rust)+r(43,35,34,37,glass)+r(44,131,32,12,iron)+(v===2?e(99,95,10,10,ink)+e(99,95,6,6,'#ff6949'):line(18,39,18,109,iron,4)))
}
function station(v=0){
 if(v===3)return strip(0,0,360,160,rust,60)+r(0,77,360,6,wood)+times(2,i=>r(0,153*i,360,6,iron))+r(260,36,23,24,wood)+r(265,41,13,14,ink)
 let side=v===1||v===4,w=side?120:320
 return r(0,40,w,120,'#e7d6ad')+strip(0,136,w,24,'#606763',w/20)+times(side?2:5,i=>r(i*(w-6)/(side?1:4),40,6,120,wood))+times(side?1:4,i=>g((side?60:i*80+40)-20,0,1,(side?v===4:i===(v===0?1:2))?r(-4,76,48,84,wood)+r(0,80,40,80,blue)+r(4,86,32,32,glass)+r(18,86,4,74,wood):r(-4,76,48,58,wood)+r(0,80,40,50,glass)+r(18,80,4,50,wood)+r(0,97,40,4,wood)+r(-7,130,54,5,iron)))+(side?p('M-15 44L60 3L135 44Z',wood)+p('M-15 40L60 0L135 40','none',rust,7)+e(60,26,10,10,cream)+e(60,26,7,7,iron):r(250,0,18,46,wood)+strip(-12,8,344,36,rust,57)+r(-13,42,346,6,wood)+times(32,i=>p('M'+i*10+' 48l5 9 5 -9',wood))+(v===0?r(83,49,154,23,iron)+type(160,66,'DHUNDGARH',16,cream):r(299,46,5,114,iron)+r(23,57,87,11,wood)))
}
function props(i){
 let fn=[engine,coach,station][i],names=['Locomotive','Coach','Station'],w=[320,400,320][i]
 return '<div class="switch">'+choice(names,i)+'</div><h1>'+names[i]+'</h1><p>'+['16 × 6 × 8 studs. A brass-banded boiler leads a square cab. The coal hatch sits behind the driver.','20 × 6 × 8 studs. Seven windows between the vestibules. Four roof vents and a single red tail lamp.','32 × 12 × 16 studs. Platform entrance left of centre. The office has its own road door. Gutters drain behind the bench.'][i]+'</p><div class="elev">'+['Front','Side','Back','Top','Other end'].slice(0,i===2?5:4).map((n,v)=>'<figure>'+svg((v===3&&i===2?360:v===1&&i!==2||v===3||i===2&&v%2===0&&v!==4?w:120)+40,202,g(20,20,1,fn(v))+line(0,181,450,181,'#998f79'),n)+'<figcaption>'+ (i===2?['Platform','West','Road','Roof','East'][v]:n)+'</figcaption></figure>').join('')+'</div>'
}
