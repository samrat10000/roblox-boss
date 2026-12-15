from pathlib import Path
exec(Path('sanctum.py').read_text().split('for sharp in')[0])
for style,name in enumerate(['Vesper','Solstice','Lunaris']):
 fresh()
 dark=mat('Black enamel',['231e2c','613819','142246'][style],.54,.19)
 bright=mat('Burnished relief',['b9b8cb','ffc968','a2deff'][style],.79,.21,.12)
 grey=mat('Fluted bevel',['494858','c5822a','4156a4'][style],.61,.36)
 fire=mat('Opal',['fa295b','ffe894','5aefff'][style],.24,.16,.75)
 glint=mat('Spark','fff5d7',.18,.21,.8)
 black=mat('Oxide','08070d',.29,.42)
 M=Mesh()
 def p(x,y,z=0):return V(768+x,178+y,z)
 def lathe(y,rings,m,n=12):
  prev=None
  for off,r in rings:
   ring=[p(r*cos(a),y+off,r*sin(a)) for a in np.arange(n)*pi*2/n]
   if prev:
    for i in range(n):M.quad(m if i%4 or m!=dark else grey,prev[i-1],prev[i],ring[i],ring[i-1])
   prev=ring
 def collar(y,w):
  lathe(y,[(-7,8),(-5,w),(0,w-2),(4,w),(7,8)],grey)
  for d in [-4,4]:ellipse(p(0,y+d),V(w,0,0),V(0,0,w),1.1,bright,24)
 def path(points,r,m):tube([p(*a) for a in points],r,m,6)
 def rose(x,y,z,r,n):
  for i in range(n):
   t=i*2*pi/n;a=V(cos(t),sin(t),0);b=V(-sin(t),cos(t),0)
   ellipse(p(x,y,z)+a*r*.58,a*r*.42,b*r*.17,1.14,bright,16)
  jewel(p(x,y,z),r*.38,r*.45,6,[dark,fire,fire,glint])
 def drop(x,y,size):
  jewel(p(x,y),size,size*1.72,size*.69,[dark,black,grey,dark])
  for s in [-1,1]:
   path([(x,y-size*1.72,0),(x+s*size,y,0),(x,y+size*1.72,0)],1.45,bright)
  jewel(p(x,y,size*.63),size*.26,size*.67,4,[fire,grey,fire,bright])
 lathe(0,[(0,1),(7,11),(153,9),(180,7),(613,7),(672,10),(686,1)],dark,16)
 for y in [135,154,176,292,435,607,641,657]:collar(y,14 if y in [154,657] else 10)
 for a in range(2):
  tube([p(7.4*cos(t),295+t*136/(pi*12),7.4*sin(t)*(-1)**a) for t in np.linspace(0,pi*12,140)],.82,bright)
 drop(0,696,22)
 exec(Path('ornament.py').read_text())
 detailing()
 add('Stem',p(0,365))
 M=Mesh()
 if not style:
  for dx,dy,L in [(0,1,151),(0,-1,93),(1,0,94),(-1,0,94)]:
   def axis(t,x,z):return p(dx*t-dy*x,dy*t+dx*x,z)
   profile=[(0,14),(23,12),(L-49,11),(L-39,16),(L-34,30),(L-26,25),(L-21,16),(L-13,15),(L,0.4)]
   prev=None
   for t,w in profile:
    row=[axis(t,w*x,z) for x,z in [(-1,0),(-.82,8),(-.66,10),(0,12),(.66,10),(.82,8),(1,0),(.75,-8),(0,-11),(-.75,-8)]]
    if prev:
     for k,c in enumerate([grey,bright,dark,dark,bright,grey,grey,dark,dark,grey]):M.quad(c,prev[k],prev[(k+1)%10],row[(k+1)%10],row[k])
    prev=row
   for s in [-1,1]:
    tube([axis(t,s*w*.85,9) for t,w in profile[1:]],1.2,bright)
    tube([axis(t,s*x,12) for t,x in [(L-54,0),(L-36,18),(L-30,19),(L-32,9),(L-42,8),(L-19,0)]],1.2,bright)
    jewel(axis(L-34,25*s,7),3.2,4,3,[bright,grey])
   tracery(dx,dy,L)
   a=axis(L-33,0,14)
   rose(a[0]-768,a[1]-178,14,12,4)
  for z in [-13,13]:rose(0,0,z,21,8)
  for z in [-17,17]:cutstone(0,0,z,8)
  add('Filigree',p(0,0))
  M=Mesh()
  for i in range(16):
   a=i/15
   ellipse(p(61+11*sin(a*pi),24+6.25*i,4),V(4 if i%2 else 1,0,3 if not i%2 else 1),V(0,5,0),1.15,bright,14)
  drop(61,137,10)
  add('Pendant',p(61,24))
 elif style==1:
  for r in [58,72,87,91]:ellipse(p(0,0),V(r,0,0),V(0,r,0),2.5 if r==72 else 1.36,bright if r!=87 else fire,96)
  for k in range(24):
   a=k*pi/12;u=V(sin(a),cos(a),0);v=V(cos(a),-sin(a),0)
   end=p(0,0)+u*[142,96,113,96][k%4]
   l=p(0,0)+u*77+v*10;r=l-v*20;base=p(0,0)+u*49
   for z in [10,-10]:
    c=p(0,0,z)+u*85
    for x,y,m in [(l,end,bright),(end,r,grey),(r,base,dark),(base,l,bright)]:M.tri(m,x,y,c)
   jewel(p(0,0,11)+u*82,3,4,3,[fire,glint])
  rose(0,0,4,52,12)
  jewel(p(0,0,12),20,36,12,[bright,fire,glint,fire],True)
  solar()
  add('Sun',p(0,0))
 else:
  for s in [-1,1]:
   pts=[];ridge=[]
   for i in range(49):
    a=i/48;t=a*pi*.9
    q=p(s*98*sin(t),106*cos(t)-10)
    w=25*(1-a)**.65+.2;u=V(s*sin(t),cos(t),0)
    ring=[q+u*w,q+V(0,0,w*.85),q-u*w,q-V(0,0,w*.85)]
    if i:
     for k,c in enumerate([bright,dark,grey,bright]):M.quad(c,last[k-1],last[k],ring[k],ring[k-1])
    pts.append(ring[2]);ridge.append(ring[1]);last=ring
   tube(pts,1.6,fire);tube(ridge,1.32,bright)
   for k in range(3,40,5):jewel(ridge[k],4,6,4,[fire,bright],True)
  for r in [48,55]:ellipse(p(0,-6),V(r,0,0),V(0,r,0),1.6,bright)
  jewel(p(0,-6),39,81,14,[bright,fire,grey,glint],True)
  rose(0,-6,15,19,6)
  lunar()
  add('Moon',p(0,0))
 write(name)

