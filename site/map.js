function atlas(){
 let rand=random(),road='M300 690L760 575Q850 552 753 530L192 490Q100 473 190 449L770 342Q843 325 772 303L139 269Q70 248 145 224L416 183L860 197',rail='M884 690L574 573C502 548 678 435 551 435H340'
 let tree=(x,y)=>g(x,y,1,p('M0 -14L-8 1H-5L-11 10H11L5 1H8Z','#41665a')+line(0,3,0,14,wood,2))
 let land='M27 680Q120 586 68 480T81 218Q250 79 476 25Q670 81 712 132L920 122L891 233L781 274Q962 333 865 420Q806 516 958 680Z'
 let a=r(0,0,1000,700,'#bbced0')+p(land,'#d4d5b5','#8a977b',3)+times(22,i=>p('M70 '+(240+i*21)+' Q350 '+(-110+i*34)+' 876 '+(228+i*20),'none','#7d886c55',1.1))+times(8,i=>p('M89 '+(551+i*15)+'q100 -58 203 -7t109 -5','none','#829456',6))+times(98,i=>tree((i%2?215:582)+rand()*168,79+rand()*77))+times(40,i=>tree(720+rand()*106,400+rand()*97))
 a+=p('M65 350Q235 303 234 180','none','#76a6aa',28)+p(road,'none','#866e51',18)+p(road,'none','#f8efd4',13)
 for(let d of ['M387 578L430 487L453 458','M496 458L496 376L465 284L489 187','M487 185L475 96'])a+=`<path d="${d}" fill="none" stroke="#855034" stroke-width="9" stroke-dasharray="2 4"/>`
 a+=p(rail,'none',ink,10)+p(rail,'none','#ede5cf',5)+`<path d="${rail}" fill="none" stroke="${ink}" stroke-width="10" stroke-dasharray="2 7"/>`+p('M387 435q18 -15 44 -15h87q25 0 40 15','none',ink,3)+r(329,423,18,24,iron,4)
 function house(x,y,w,h,c){return g(x,y,1,r(4,5,w,h,'#26393448')+r(0,0,w,h,c)+line(0,h/2,w,h/2,'#ffecbb',2)+p('M0 0L8 '+h/2+'L0 '+h+'M'+w+' 0l-8 '+h/2+' 8 '+h/2,'none',wood))}
 a+=times(8,i=>house(349+i*46,201,36,24,[rust,pine,blue][i%3]))+house(807,148,88,38,rust)+house(866,183,29,33,wood)+house(408,450,65,27,rust)+house(459,65,34,25,iron)+r(489,411,14,45,wood)+r(178,258,63,29,wood)+strip(178,262,63,21,'#d8b789',12)+e(547,457,12,12,iron)+e(547,457,9,9,blue)
 const tag=(x,y,t,w)=>r(x-w/2,y-19,w,26,'#f8f1dd',3)+type(x,y,t,19,ink,'Georgia')
 a+=tag(474,50,'Pine Lookout',136)+tag(503,160,'Mall Road Bazaar',173)+tag(847,113,'Hotel Paradiso',156)+tag(138,207,'Mist Bridge',122)+tag(456,357,'Station Ridge',146)+tag(237,611,'Lower Bend & Tea Terraces',257)+type(503,247,'Pappu’s chai',15)+type(917,283,'CLIFF',14)+type(83,387,'GORGE',14)+type(190,418,'Tunnel',14)+line(227,414,325,435,ink)+type(853,627,'UP TRAIN',14)
 ;[[459,449],[496,427],[888,185],[210,271],[504,87],[694,589]].forEach(([x,y],i)=>{a+=e(x,y,15,15,'#9e3b29')+type(x,y+6,i+1,17,paper)})
 a+=type(623,630,'A',19)+type(562,507,'B',19)+p('M945 37L934 76L945 68L956 76Z',ink)+type(945,28,'N',15)+grain(1000,700)
 return '<h1>Dhundgarh</h1><p>North climbs into the pines. East, the veranda hangs over open cloud.</p><div class="atlas"><div class="scroll">'+svg(1000,700,a,'Dhundgarh routes and six camera marks')+'</div><aside><h2>Camera marks</h2>'+['Platform bench','Footbridge','Paradiso veranda','Mist Bridge','Lookout railing','Lower hairpin'].map((s,i)=>'<p><b>'+(i+1)+'</b> '+s+'</p>').join('')+'<hr><p>Ivory road<br>Black railway<br>Brown stair flights</p><p>A and B mark the two level crossings. The hidden route stays off this map.</p></aside></div>'
}
