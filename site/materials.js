function sample(i,t=0){
 let q=random(i+23),base=['#414d53','#62665a','#d9d0b7','#684232','#9a978a',['#a64f43','#4d7868','#54778d'][t],'#663d2a','#767d7b'][i]
 let a=r(0,0,300,190,base)
 if(i===1||i===7){
 a=r(0,0,300,190,'#343936')+times(5,j=>times(6,k=>g(k*73-j%2*36-15,j*42-6,1,r(0,0,70,39,base,i===1?8:2)+r(4,1,59,2,'#ffffff39')+r(1,4,68,33,q()>.5?'#131c231c':'#d8cba424',6)+(i===1?times(60,()=>e(q()*70,q()*13,q()*5,q()*5,q()>.4?'#4050259e':'#95904959')):''))))
 }
 if(i===3||i===4)a+=times(5,j=>g(0,j*43,1,line(0,0,300,0,'#20151299',2)+times(39,k=>p('M0 '+k+'q114 '+(q()*15-7)+' 153 0t147 1','none',q()>.5?'#1f151429':'#ffffff22',q()*1.3))+(i===4?e(37,18,5,5,'#55534b')+e(263,18,5,5,'#55534b'):e(190,14,19,5,'#27191388'))))
 if(i===5)a+=times(13,j=>times(24,k=>r(j*24+k,0,1,190,(k<12?'#101722':'#ffefcb')+Math.round(96*Math.sin(k*Math.PI/12)**2).toString(16).padStart(2,'0')))+e(24*j+16,27,3,3,iron))
 a+=times(500,j=>{let x=q()*300,y=q()*190;return e(x,y,q()*(i===6?8:i===2?4:1.6),q()*(i===6?6:2),i===6?(q()>.4?'#cb6a324a':'#2229328a'):q()>.5?'#1b202739':'#fff5db38')})
 if(i===0||i===7)a+=times(130,j=>e(155+(q()-.5)*(60+j),q()*190,q()*17,1.4,'#ffd39340'))
 if(i===2)a+=p('M45 0L69 71L55 95L101 143L100 190M55 95L26 112','none','#967b64',1.5)
 if(i===6)a+=times(3,j=>e(42+j*108,95,15,15,'#311e19')+e(42+j*108,92,13,13,'#78412a')+e(39+j*108,86,7,3,'#cc8254'))
 return svg(300,190,a+grain(300,190),'Finish sample')
}
function materials(){
 const names=['Wet asphalt','Mossy stone','Whitewashed plaster','Dark timber','Board-formed concrete','Corrugated tin','Rusted iron','Worn stone paving']
 return '<h1>Surface register</h1><p>Eight base finishes. One set of tin ribs takes three coats of paint.</p><div class="samples">'+names.map((n,i)=>'<figure>'+sample(i)+'<figcaption>0'+(i+1)+'　'+n+'</figcaption><p>'+['Let coarse chips break the lamp reflection.','Moss holds at the wet lip of each joint.','Chalk flakes away from hairline cracks.','Polish only the hand rail and door edge.','Keep shutter grain and recessed tie holes.','Faded red, pine and slate blue.','Rust bleeds from bolts into the seam.','Rain collects in joints. Foot traffic smooths the centre.'][i]+'</p>'+(i===5?'<div class="tints">'+sample(5,1)+sample(5,2)+'</div>':'')+'</figure>').join('')+'</div>'
}
