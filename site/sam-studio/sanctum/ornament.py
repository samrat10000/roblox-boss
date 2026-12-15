# Jewelry details shared by the three fantasy props.
def cutstone(x,y,z,r):
 # Double gallery and stepped brilliant crown.
 for rad,depth,m in [(1.15,0,grey),(1.07,1.6,bright),(.91,2,dark)]:
  ellipse(p(x,y,z+depth),V(rad*r,0,0),V(0,rad*r,0),1.38,m,32)
 for s in (-1,1):
  prev=None
  for depth,scale,shift in [(0,1,0),(.32,.79,.19),(.52,.48,0),(.54,.005,.19)]:
   ring=[p(x+r*scale*cos(t+shift),y+r*scale*sin(t+shift),z+s*depth*r) for t in np.arange(12)*pi/6]
   if prev:
    for k in range(12):
     M.tri(fire if k%3 else grey,prev[k-1],prev[k],ring[k])
     M.tri(glint if k in [2,7] and depth==.32 else fire,prev[k-1],ring[k],ring[k-1])
   prev=ring
 for i in range(4):
  a=pi/4+i*pi/2
  jewel(p(x+cos(a)*r,y+sin(a)*r,z+3),1.6,1.9,2,[grey,bright])
def volute(center,right,down,scale,metal):
 tube([center+scale*(1-t*.87)*(right*cos(8.3*t)+down*sin(8.3*t)) for t in np.linspace(0,1,32)],.88,metal,5)
def detailing():
 for y in [207,576]:
  lathe(y,[(-30,7.1),(-24,10),(-12,10),(0,14),(12,10),(24,10),(30,7.1)],dark,16)
  for m in [-22,-17,17,22]:ellipse(p(0,y+m),V(10,0,0),V(0,0,10),1.05,bright,20)
  for i in range(8):
   t=i*pi/4;u=V(cos(t),0,sin(t));v=V(-sin(t),0,cos(t))
   pts=[p(0,y)+u*(11+4*sin(a))+V(0,16*cos(a),0)+v*(sin(a)*4) for a in np.linspace(0,pi,10)]
   tube(pts,.92,bright)
   jewel(p(0,y)+u*14,1.7,3,1.7,[grey,fire,bright])
 for s in [-1,1]:
  for a,b in [(235,287),(445,547)]:
   tube([p(7.35*cos(t),a+(b-a)*t/(2*pi),s*7.35*sin(t)) for t in np.linspace(0,2*pi,32)],.84,bright)
 for y in [250,269,473,497,521]:
  ellipse(p(0,y),V(7.8,0,0),V(0,0,7.8),.9,grey,20)
 cutstone(0,696,15,6)
def tracery(dx,dy,L):
 for side in [-1,1]:
  for z in [-12,12]:
   tube([axis(t,side*x,z) for t,x in [(11,3),(19,7),(L-48,6),(L-41,0)]],.84,bright)
   volute(axis(L-34,side*14,z),V(-dy*side,dx*side,0),V(dx,dy,0),6,bright)
   tube([axis(10,side*32,z),axis(14,side*19,z),axis(19,side*14,z),axis(32,side*10,z)],1.21,grey)
 for z in [-14,14]:
  q=axis(L-33,0,z);cutstone(q[0]-768,q[1]-178,z,4.3)
 if dy==1:
  for f in [-1,1]:
   path([(0,21,13),(f*5,39,13),(0,72,13),(f*5,98,13),(0,105,13)],.97,bright)
  cutstone(0,72,13,4)
def solar():
 for i in range(12):
  a=i*pi/6;u=V(cos(a),sin(a),0);v=V(-sin(a),cos(a),0)
  for s in [-1,1]:
   volute(p(0,0,6)+u*54+v*s*9,u,s*v,7,bright)
  cutstone(82*cos(a),82*sin(a),12,4)
 cutstone(0,0,19,12)
def lunar():
 for s in [-1,1]:
  tube([p(s*98*sin(t),106*cos(t)-10,25*(1-t/(.9*pi))**.65*.85) for t in np.linspace(0,.9*pi,66)],2,bright)
  for k in range(3,39,4):
   a=k/48;t=a*pi*.9
   w=25*(1-a)**.65;u=V(s*sin(t),cos(t),0)
   q=p(s*98*sin(t),106*cos(t)-10,w*.83)
   tube([q+u*(w*.91)-V(0,0,w*.72),q,q-u*(w*.91)-V(0,0,w*.72)],.96,bright)
   cutstone(q[0]-768,q[1]-178,q[2]+1,2.6 if k>21 else 4.1)
 cutstone(0,-6,19,10)

