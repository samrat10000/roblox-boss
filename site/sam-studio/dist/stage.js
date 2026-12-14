// Time in seconds. Character meshes remain immutable between samples.
const options={
 backdrop:["Concept art","Layout"],place:c.locations,period:['Dawn','Day','Sunset','Night','Sunrise'],season:['Spring','Summer','Autumn','Winter'],weather:['Clear','Rain','Mist','Snow','Storm'],vehicle:['None',...c.vehicles],paint:['Obsidian','Copper','Ivory','Teal','Cherry','Cobalt'],wheels:['Classic','Spokes','Sport'],lights:['Round','Bar','Twin'],seat:['Leather','Tan','Red'],kit:['Stock','Street','Touring'],move:c.motions,camera:['Static','Push in','Pull back','Pan left','Tilt up'],second:['None',...ids],prop:['None',...c.sets],lens:['Wide','Medium','Close'],angle:['Front','Three quarter','Profile','Rear']}
let stage={backdrop:0,place:1,period:3,season:1,weather:1,vehicle:1,paint:0,wheels:1,lights:0,seat:1,kit:0,move:1,camera:1,second:0,prop:0,lens:0,angle:1,x:29,y:84,vx:63,vy:80,px:79,py:81,sx:68,sy:80,length:4,size:100},timeline=[],playing=false,start=0,now=0,frameId=0,shot=-1,modePage='',assetFilter='Character',assetSearch='',reelNo=0,castGroup='All',cacheMesh=new Map()
const production=JSON.parse(files['production.json'])
let records={}
try{let obj=JSON.parse(localStorage.samStudio3);stage={...stage,...obj.stage};timeline=obj.timeline||[];records=obj.records||{}}catch{}
function saveStudio(){try{localStorage.samStudio3=JSON.stringify({stage,timeline,records})}catch{toast('Session only. Download a project copy.')}}
const hint={place:'Location',period:'Time of day',prop:'Set dressing',vehicle:'Vehicle',move:'Action',camera:'Camera move',second:'Second actor',kit:'Body kit',vx:'Vehicle X',vy:'Vehicle Y',x:'Actor X',y:'Actor Y',px:'Prop X',py:'Prop Y',sx:'Partner X',sy:'Partner Y',length:'Seconds',size:'Actor size %',angle:'Actor angle'}
function control(k){
 let v=stage[k],opts=options[k]
 return '<label class="field">'+(hint[k]||label(k))+(opts?'<select data-sc="'+k+'">'+opts.map((n,i)=>'<option value="'+i+'" '+(v===i?'selected':'')+'>'+n+(k==='second'&&i?' / '+names[i-1]:'')+'</option>').join('')+'</select>':'<input type="range" data-sc="'+k+'" value="'+v+'" min="'+(k==='size'?50:1)+'" max="'+(k==='length'?15:k==='size'?145:99)+'"><output>'+v+'</output>')+'</label>'
}
function meshFor(recipe){
 let id=json(recipe)
 if(!cacheMesh.has(id)){if(cacheMesh.size>8)cacheMesh.clear();cacheMesh.set(id,geometry(resolve(recipe).selected))}
 return cacheMesh.get(id)
}
const PI=Math.PI
function moving(mesh,m,t,partner=false){
 const phase=t*PI*(m===2?4:2),u=Math.sin(phase),q=(1-Math.cos(phase))*.5,f=Math.sin(t*PI*.75),breathe=Math.sin(t*3)
 const arm=[.07,.12,.22,.1+.9*q,.22,.25,2.5,.55+q*.45,.7,.21,1.1,.1,.1,.16,.82,.9,1,.15,1.2,1.5,.33,.32,.35][m]
 const swing=[.03,u*.68,1.1*u,.3,u, .45,.45,.72,1.5,.48,-.42,0,.02,.48*u,1.15,1.35,1.1,.8,1.35,1.35,1.14,1.4,1.12+u*.35][m]
 const leg=m===1?.53*u:m===2?1.02*u:m===4?.58*u:m===13?.44*u:0
 return mesh.map(p=>{
 const [x,y,z]=p.pts[0],side=p.arm||(x<0?-1:1)
 let limb=p.arm!==undefined?!!p.arm:['arms','hands','leftHand','rightHand'].includes(p.slot)||(['outer','top'].includes(p.slot)&&Math.abs(p.pts.reduce((a,v)=>a+v[0],0)/p.pts.length)>14)
 const lower=['legs','feet','shoes','bottoms'].includes(p.slot),head=['head','hair','eyes','brows','mouth','clips','glasses','headwear','ears'].includes(p.slot)
 let A=0,B=0,D=0,ox=0,oy=0
 if(limb){ox=side*17;oy=59;A=side*arm;B=-swing*([1,2,4,13].includes(m)?side:1)
 if([6,14,16,18,19,22].includes(m)&&side===(partner?1:-1)){A=side*.1;B=0}
 if([6,8,18,19].includes(m)&&Math.abs(A)>.3){A=side*(2.58+.19*u);B=-.6}
 if(m===9)A=side*(.2+.25*q)
 if(m===7)oy+=q*4
 if(m===15)A=side*1.12
 if(m===20||m===21)B=-1.5
 }
 if(lower){oy=36;B=leg*side;if([17,20,21].includes(m))B=-1.26;if(m===3)B=-q*.25}
 if(head){oy=65;D=m===12?1.6*f:m===11?.8*f:m===13?-.5*f:.08*breathe;B=m===8?.38:m===9?-.2*q:m===19||m===22?.32:.02*breathe;A=m===7?.19*u:0}
 let ca=Math.cos(A),sa=Math.sin(A),cb=Math.cos(B),sb=Math.sin(B),cd=Math.cos(D),sd=Math.sin(D)
 let jump=m===3?12*q:m===2?Math.abs(u)*4:m===4?5*q:m===9?2*q:m===1?1.5*Math.abs(u):.4*breathe
 return {...p,pts:p.pts.map(([x,y,z])=>{
 x-=ox;y-=oy
 let a=x*ca-y*sa,b=x*sa+y*ca,d=b*sb+z*cb
 return [ox+a*cd+d*sd,oy+b*cb-z*sb+jump,-a*sd+d*cd]
 })}
 })
}
let buffers=[]
function actor(g,look,M,t,x,y,size,partner=false){
 let mesh=meshFor(look),m=M.move,a=[0,-.42,-1.48,PI][M.angle]
 if(m===11)a+=t*.84
 if(m===12)a+=Math.sin(t*2.1)*.75
 if([14,15,16].includes(m))a=partner?-1.1:1.1
 if([20,21].includes(m))a=-1.45
 const w=playing?174:344,h=playing?230:456,cv=buffers[+partner]??=document.createElement('canvas')
 paint(cv,moving(mesh,m,t,partner),w,h,a,.02,false)
 const W=size*w/h
 g.fillStyle='#0a0d1f48';g.beginPath();g.ellipse(x,y,size*.25,size*.044,0,0,PI*2);g.fill()
 g.drawImage(cv,x-W/2,y-size*.919,W,size)
 g.fillStyle='#e7ab63'
 if([18,19,22].includes(m)){g.save();g.translate(x+size*.11,y-size*.57);g.rotate(Math.sin(t*4)*.16);g.fillStyle=m===19?'#17243b':'#d08947';g.fillRect(-size*.04,-size*.06,size*.08,size*.12);g.fillStyle='#c6ebff';g.fillRect(-size*.028,-size*.045,size*.056,size*.065);g.restore()}
 if(m===16&&!partner)g.fillRect(x+size*(.15+.1*Math.sin(t*3)),y-size*.51,size*.1,size*.07)
}
function pen(g){
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 const line=(x,y,X,Y,c,w=2)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}
 const ellipse=(x,y,r,d,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,d,0,0,PI*2);g.fill()}
 const poly=(c,...pts)=>{g.beginPath();for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.closePath();g.fillStyle=c;g.fill()}
 const word=(x,y,s,n,col)=>{g.fillStyle=col;g.font='bold '+n+'px Arial';g.fillText(s,x,y)}
 return {rect,line,ellipse,poly,word}
}
function vehicle(g,M,x,y,S){
 let n=M.vehicle;if(!n)return
 g.save();g.translate(x,y);g.scale(S,S)
 const {line,rect,poly,ellipse,word}=pen(g),rim='#8993a0',black='#161a27',paint=['#343c4b','#ba5a31','#eee2c6','#336c68','#a12e3e','#295397'][M.paint],seat=['#28222a','#b8774c','#b33237'][M.seat],glass='#75a6be',light='#ffe5a4',bike=n<4
 let d=bike?77:n>6?120:96,r=bike?30:n>6?22:n===6?31:24
 function wheel(X){
 ellipse(X,-r,r,r,black);ellipse(X,-r,r*.76,r*.76,rim);ellipse(X,-r,r*.66,r*.66,'#2d3547')
 let count=[5,16,8][M.wheels]
 for(let j=0;j<count;j++){let a=j*PI*2/count;line(X,-r,X+r*.64*Math.cos(a),-r+r*.64*Math.sin(a),M.wheels===2?paint:'#d6d8d5',M.wheels===1?1:4)}
 ellipse(X,-r,5,5,'#d6b983')
 }
 if(bike){
 wheel(-d);wheel(d)
 let high=n===2?104:85
 line(-d,-r,-49,-high,rim,6);line(-51,-high,-32,-high-2,black,5)
 line(-d,-r,-44,-high+5,black,2);line(-51,-high+5,-7,-32,paint,7);line(-6,-30,d,-r,rim,8)
 line(5,-35,42,-64,paint,8);line(42,-64,d,-r,black,6)
 ellipse(1,-45,25,23,black);ellipse(2,-43,13,13,rim)
 for(let i=0;i<5;i++)line(-28,-55+i*3,-8,-55+i*3,rim,1.5)
 poly(paint,-49,-75,-36,-88,-6,-87,12,-72,-9,-60,-35,-60)
 line(-34,-82,-10,-81,'#ffffff77',3)
 line(5,-68,70,-75,seat,11);line(4,-21,82,-16,rim,8);line(44,-22,82,-19,black,3)
 if(n===3||M.kit===1)poly(paint,-54,-97,-37,-86,-12,-69,-21,-34,-47,-42,-61,-75)
 if(n===2||M.kit===2)rect(45,-68,39,30,seat)
 if(M.kit===1)line(67,-76,97,-86,paint,7)
 }else{
 let h=n>6?130:n===6?104:n===4?74:87
 if(n>6){
 rect(-161,-h,322,h-25,paint);rect(-164,-h-6,328,9,black)
 for(let i=0;i<8;i++)rect(-153+i*39,-h+12,32,42,i%3?glass:light)
 rect(-161,-56,322,6,seat);word(-58,-32,n===7?'LOCAL  07':'CITY  08',15,light)
 if(n===7){line(-70,-h,-22,-h-28,black,3);line(-22,-h-28,15,-h,black,3)}
 }else{
 poly(paint,-140,-26,-141,-56,-75,-62,-38,-h,66,-h,103,-62,136,-59,143,-26)
 poly(glass,-65,-62,-34,-h+5,3,-h+5,3,-62);poly(glass,10,-62,10,-h+5,62,-h+5,89,-62)
 rect(-135,-35,270,7,black);rect(-34,-51,17,4,seat);line(8,-59,8,-35,black)
 if(n===5)rect(-140,-40,283,4,rim)
 if(n===6||M.kit===2)rect(-45,-h-6,116,5,black)
 if(n===4||M.kit===1){rect(100,-76,47,5,black);rect(121,-73,5,17,black)}
 }
 wheel(-d);wheel(d)
 }
 const lx=bike?-58:n>6?-155:-133,ly=bike?-75:-48
 if(M.lights===1)rect(lx-8,ly-3,19,6,light)
 else{ellipse(lx,ly,7,7,light);if(M.lights===2)ellipse(lx+13,ly,5,5,light)}
 g.restore()
}
function setpiece(g,n,x,y,S,M){
 g.save();g.translate(x,y);g.scale(S,S)
 let {rect,line,poly,ellipse,word}=pen(g),night=M.period===3,ink='#212c40',wood='#805244',warm=night?'#ffd592':'#e6d8be',leaf=['#e4a5b5','#315c53','#b65d3c','#cdd7e4'][M.season]
 if(n===0){rect(-160,-226,320,226,night?'#344058':'#bb7962');rect(-170,-229,340,17,ink);for(let i=0;i<5;i++)setpiece(g,1,-122+i*60,-70,.55,M);rect(-150,-190,300,48,warm);word(-126,-155,['PLATFORM  2','NIGHT MART','MOTOR WORKS','CAFÉ  07','BRIDGE','CLASSROOM','BOOKS','PASS'][M.place],29,ink);rect(-155,-142,310,8,'#ce4d33');rect(-150,-62,300,62,ink)}
 if(n===1){rect(-50,-110,100,110,ink);rect(-44,-104,88,98,warm);rect(-3,-104,6,104,ink);rect(-50,-75,100,4,ink)}
 if(n===2){rect(-100,-163,200,163,'#4d5969');for(let j=0;j<16;j++)rect(-100,-160+10*j,200,3,ink);rect(-65,-82,130,12,'#b46541')}
 if(n===3||n===4){for(let i of [-1,1])rect(i*55,-65,9,65,ink);rect(-78,-65,156,11,wood);if(n===4)rect(-78,-96,156,28,wood);else{rect(-11,-85,14,20,warm);ellipse(4,-76,6,5,wood)}}
 if(n===5){rect(-5,-307,10,307,ink);rect(-67,-310,76,8,ink);rect(-69,-305,42,25,warm);const grad=g.createRadialGradient(-48,-295,2,-48,-295,98);grad.addColorStop(0,'#ffca7688');grad.addColorStop(1,'#ffaa4400');ellipse(-48,-295,98,98,grad)}
 if(n===6){rect(-4,-311,8,311,wood);rect(-34,-270,68,7,ink);for(let j=0;j<3;j++){g.beginPath();g.moveTo(-550,-420+j*30);g.quadraticCurveTo(-320,-180+j*24,0,-300+j*17);g.strokeStyle=ink;g.lineWidth=3;g.stroke()}}
 if(n===7){rect(-210,-45,420,45,'#404854');for(let j=0;j<6;j++)rect(-210+j*70,-25,40,3,warm)}
 if(n===8||n===14){rect(-157,-21,314,20,ink);rect(-155,-91,310,8,wood);for(let j=0;j<10;j++)rect(-148+j*32,-91,6,74,ink);if(n===8)for(let i of [-1,1])rect(i*136,-173,15,236,ink)}
 if(n===9){rect(-9,-190,18,190,wood);for(let i=0;i<4;i++)poly(leaf,-99+i*12,-70-i*48,0,-215-i*36,99-i*12,-70-i*48)}
 if(n===10)poly('#526577',-230,0,0,-228,251,0)
 if(n===11){rect(-5,-180,10,180,ink);for(let j=0;j<8;j++)rect(-70+j*18,-100,18,14,j%2?warm:'#b93a32');for(let i of [-1,1]){line(34*i,-127,-34*i,-176,warm,9);ellipse(17*i,-114,12,12,'#ce3829')}}
 if(n===12){rect(-4,-154,8,154,ink);rect(-70,-160,140,50,'#255674');word(-54,-127,'NORTH  ↗',20,warm)}
 if(n===13){ellipse(0,-46,53,30,leaf);rect(-43,-34,86,34,wood)}
 if(n===15)for(let j=0;j<8;j++)rect(-100+22*j,-j*14-12,190-j*22,j*14+12,'#636b79')
 if(n===16){rect(-49,-174,98,174,'#a8443e');rect(-44,-162,88,87,warm);for(let i=0;i<12;i++)rect(-39+i%4*20,-154+26*Math.floor(i/4),13,20,i%2?ink:wood);rect(-28,-43,56,19,ink)}
 if(n===17){rect(-7,-67,14,67,ink);rect(-7,-60,14,8,warm)}
 g.restore()
}
