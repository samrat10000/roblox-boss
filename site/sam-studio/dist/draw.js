const palette={standard:'#aaaebe',warm_tan:'#e3a77c',light_tan:'#ecb390',deep_brown:'#865335',deep_umber:'#a96b47',porcelain:'#ffddc7',honey:'#cf8f63',black_wolf:'#24232e',twin_puffs:'#31232a',lilac_fringe:'#ab9bb6',auburn_long:'#66373b',short_locs:'#292125',midnight_bob:'#20284a',washed_tee:'#262630',cream_crop:'#f7eadf',striped_long:'#dddbe2',white_collar:'#efede8',ochre_hoodie:'#c08135',grey_long:'#bbb7c1',burgundy_track:'#803343',cobalt_moto:'#3a5d92',charcoal_tee:'#393941',olive_rugby:'#737842',petrol_work:'#2c4661',mauve_vest:'#824f69',black_denim:'#2b2a32',blue_wide:'#345883',grey_cargo:'#858491',dark_flare:'#383239',stone_cargo:'#a18c80',purple_seam:'#362d41',charcoal_low:'#44434c',black_low:'#161622',mittens:'#b5554d',fingerless_gloves:'#313443',cherry_satchel:'#852c3a',camera:'#363740',red_rect:'#a33a42',ochre_cap:'#d69a42',silver_phones:'#bac1d6',stars:'#eee',keys:'#adb4c7',chain:'#babdc8',chains:'#c3c6d2',headphones_tag:'#282831'}
const angles=['Front','Side','Back','Top','Bottom']
const key=id=>id?.split('.')[1]||'',color=(id,fallback='#777c90')=>palette[key(id)]||fallback
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
function drawing(s,v=0,zoom=false){
 const K=n=>key(s[n]),C=n=>color(s[n]),hair=K('hair'),H=C('hair'),skin=C('skin'),T=C('top'),O=K('outer'),J=O?C('outer'):T,B=C('bottoms'),shoe=C('shoes'),dark='#20212c',light='#fffeee',back=v===2,side=v===1
 const R=(x,y,w,h,col,rx=0,edge='none',a=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+col+'" stroke="'+edge+'" opacity="'+a+'"/>'
 const E=(x,y,w,h,col)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+col+'"/>'
 const P=(d,c,st='none',w=1)=>'<path d="'+d+'" fill="'+c+'" stroke="'+st+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"/>'
 const L=(d,c,w=2)=>P(d,'none',c,w),G=(a,t)=>'<g transform="'+a+'">'+t+'</g>',pair=f=>f(0)+G('translate(300 0) scale(-1 1)',f(1))
 const shine='#ffffff44',shade='#12132055',seam='#ffffff6a'
 let a='',long=['auburn_long','black_wolf'].includes(hair),puff=hair==='twin_puffs',loc=hair==='short_locs',lob=hair==='midnight_bob',cap=s.headwear
 const tuft=(x,y,r)=>G('translate('+x+' '+y+')',E(0,0,r,r,H)+repeat(11,i=>E(Math.cos(i*2.1)*r*.84,Math.sin(i*2.1)*r*.84,r*.33,r*.33,H))+L('M-16 1Q-8 -19 11 -14',shine,3))
 const hands=(x,y)=>R(x,y,38,30,skin,8,shade)+(K('hands')==='standard'?'':R(x-1,y-1,40,K('hands')==='mittens'?34:22,C('hands'),7,shade)+L('M'+(x+4)+' '+(y+6)+'h30',seam))
 const bag=(x,y)=>G('translate('+x+' '+y+')',R(0,0,58,43,C('bag'),6,dark)+R(1,2,56,17,shine,5)+ (K('bag')==='camera'?E(29,22,17,17,dark)+E(29,22,11,11,'#51607b')+E(25,18,4,4,shine)+R(5,6,10,5,light):R(24,13,10,14,'#dfb087',2)+L('M4 36h50',seam)))
 const sleeve=(x,y)=>G('translate('+x+' '+y+')',R(0,0,46,119,['charcoal_tee','mauve_vest'].includes(O)?T:J,10,shade)+(K('top')==='striped_long'&&(!O||O==='charcoal_tee')?repeat(6,i=>R(0,i*19+4,46,10,dark)):'' )+(O==='charcoal_tee'?R(-2,0,50,65,J,8):O==='burgundy_track'?R(7,5,3,105,light)+R(13,5,2,105,light):O==='olive_rugby'?repeat(3,i=>R(0,17+34*i,46,17,dark)):O==='cobalt_moto'?R(2,31,36,74,'#e6dfd6',4):'')+R(1,106,44,12,shade,3)+R(34,3,11,110,shade,4)+L('M4 8V96',shine)+hands(4,118))
 function leg(x,profile=false){
 const w=profile?81:66
 return G('translate('+x+' 303)',R(3,138,w-6,30,K('feet')==='socked'?'#f6eee2':skin,7)+R(profile?-18:0,157,w+(profile?20:0),32,shoe,8,dark)+R(profile?-18:0,181,w+(profile?20:0),10,dark,4)+L('M10 174h42',seam,3)+R(0,0,w,163,B,6,dark)+R(w-13,2,12,158,shade)+R(4,3,5,155,shine)+L('M3 154H'+(w-3)+' M6 15l18 22 M5 133l22 -7 M12 142l34 -4',seam,1)+(K('bottoms').includes('cargo')?R(1,50,41,47,B,3,shade)+R(1,50,42,12,shade,2)+E(23,57,2,2,light):'')+(K('bottoms')==='purple_seam'?L('M7 18L51 66 7 114V159','#a96892',4):'')+(back?R(17,14,38,38,shade,5)+L('M19 25h33',seam):''))
 }
 const svg=(body,box)=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+box+'" role="img" aria-label="'+angles[v]+' drawing">'+body+'</svg>'
 if(v===4)return svg(pair(()=>R(64,172,81,173,shoe,17,dark)+repeat(9,i=>L('M75 '+(188+i*17)+'l27 6 30 -6',seam,5))+R(78,285,52,37,shade,7)),'0 0 300 520')
 if(v===3)return svg(R(35,214,230,98,J,16,shade)+(puff?pair(()=>tuft(75,201,38)):'')+R(73,178,154,160,H,58,dark)+repeat(13,i=>G('rotate('+i*27.7+' 150 254)',L('M150 254q25 15 7 68',shine,2)))+(cap?R(72,173,156,155,C('headwear'),60)+R(92,154,116,47,C('headwear'),17,shade)+E(150,244,7,7,shade):'')+(s.glasses?L('M86 336h128',C('glasses'),5):'')+(s.ears?pair(()=>R(61,239,23,55,C('ears'),8)):'')+(s.bag?bag(63,315):''),'0 0 300 520')
 a+=E(150,495,side?70:97,9,'#38406121')
 if(long||lob)a+=R(side?133:72,89,side?92:156,lob?105:hair==='black_wolf'?141:228,H,25)
 a+=side?leg(114,true):pair(()=>leg(82))
 a+=R(125,148,50,53,skin,9)+R(side?107:83,184,side?86:134,132,J,12,shade)
 if(O==='olive_rugby')a+=repeat(3,i=>R(side?108:84,201+36*i,side?84:132,17,dark))
 if(!side&&!back){
 a+=P('M116 184H184L165 222H135Z',T)+L('M121 185Q150 214 179 185',shade,4)
 if(O==='burgundy_track'||O==='petrol_work')a+=P('M123 184H177L172 316H128Z',T)+pair(()=>L('M123 185L128 314',seam,3)+L('M92 282l22 -21',shade,4))
 if(K('top')==='white_collar')a+=pair(()=>P('M115 182L149 195 133 211Z',T))
 if(O==='cobalt_moto')a+=R(90,211,120,64,'#ede5da')+L('M150 187V311',shade,3)
 if(O==='mauve_vest')a+=pair(()=>P('M89 235l41 33 -16 -35 28 50 -50 -14Z',dark))
 if(!O&&K('top')==='cream_crop')a+=R(83,278,134,36,skin)
 if(s.neck)a+=K('neck')==='chains'?repeat(3,i=>L('M115 187Q150 '+(235+i*16)+' 185 187','#deddea',2)):L('M114 194Q150 233 186 194',dark,11)+pair(()=>R(108,184,25,35,dark,7,shine))+R(143,221,14,22,'#aaa')
 }
 a+=R(side?107:84,301,side?86:132,14,shade,4)
 if(s.belt&&!back)a+=K('belt')==='keys'?E(104,323,10,10,'#c8c7cd')+L('M104 327l-8 29h6M108 326l6 23','#b4b4bf',5):L('M91 311Q110 368 145 310','#cbcad4',4)
 if(s.bag)a+=back?L('M103 186L196 296',dark,11):side?bag(86,287):L('M197 186L103 301',dark,12)+bag(76,291)
 a+=side?sleeve(130,188):pair(()=>G('rotate(7 65 194)',sleeve(39,186)))
 if(back&&long)a+=R(77,120,146,hair==='black_wolf'?110:190,H,25)+repeat(8,i=>L('M'+(86+17*i)+' 163q-8 28 0 '+(hair==='black_wolf'?49:125),shine,2))
 if(puff)a+=side?tuft(214,70,45):pair(()=>tuft(78,70,38))
 a+=R(79,49,142,133,back?H:skin,41,shade)
 function eye(x){
 const y=132
 return G('translate('+x+' '+y+')',L('M-15 '+(K('brows')==='raised'?-26:-17)+'q15 -6 29 1',H,4)+(K('eyes')==='closed'?L('M-14 0Q0 12 14 0',dark,3):E(0,0,14,K('eyes')==='wide'?15:10,'#fff4ec')+E(0,0,10,K('eyes')==='wide'?14:10,'#63372d')+E(0,0,7,9,dark)+E(-3,-4,3,3,'white')+L('M-16 -6Q0 -14 15 -7',dark,4)))
 }
 if(!back){
 a+=side?eye(101):eye(117)+eye(183)
 a+=L(side?'M80 155l12 1':K('mouth')==='smile'?'M139 155Q150 166 161 155':'M144 158q6 -3 12 0',dark,2)
 if(s.glasses)a+=side?L('M79 132H159',C('glasses'),4):pair(()=>R(91,120,52,25,'#b5303844',6,C('glasses'))+L('M90 121h54',C('glasses'),4))+L('M143 129h14',C('glasses'),3)
 }
 a+=R(74,36,152,back?145:71,H,32)
 if(!back&&side)a+=R(136,68,90,110,H,28)
 if(loc)a+=repeat(10,i=>G('rotate('+(i-5)*2+' 150 50)',R(80+i*14,52,14,back?106:57+i%3*9,H,7,shine)))
 else if(lob)a+=repeat(10,i=>R(78+14*i,62,15,back?110:47+4*(i%2),H,6))
 else if(!puff)a+=repeat(10,i=>G('translate('+(75+15*i)+' '+(44+Math.abs(i-5)*3)+')',P('M0 0q-6 19 -23 26l14 1q-2 17 -15 '+(back?65:hair==='lilac_fringe'&&i<6?62:30)+'q29 -8 40 -51L20 2Z',H)+L('M8 7q-3 12 -15 19',shine,2)))
 if(hair==='black_wolf'||hair==='lilac_fringe')a+=pair(()=>P('M117 59Q80 74 77 118L61 122Q83 103 64 90L50 94Q71 68 94 54Z',H))
 if(s.ears)a+=L('M74 121V101A76 76 0 0 1 226 101V121',C('ears'),8)+(side?E(156,132,26,31,C('ears')):pair(()=>R(60,103,28,55,C('ears'),12,shade)))
 if(s.clips&&!back)a+=repeat(2,i=>G('translate('+(184+i*12)+' '+(75+i*17)+')',P('M0 -11L3 -3 11 -3 5 2 7 10 0 5 -7 10 -5 2 -11 -3 -3 -3Z','#eee')))
 if(cap)a+=R(70,23,160,57,C('headwear'),30)+R(side?127:71,65,side?122:158,16,C('headwear'),8,shade)+L('M150 26V63',shade)+(back?'':R(131,57,38,18,H,9))
 return svg(a,zoom?'25 0 250 210':'0 0 300 520')
}
