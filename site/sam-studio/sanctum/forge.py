"""Build Eclipse gear in the concept's 1536 x 1024 design coordinates. Z points forward."""
import numpy as np,json,struct,math,sys
from pathlib import Path
from math import pi,cos,sin
from collections import defaultdict
V=lambda *a:np.array(a,dtype=float)
def unit(x):return x/max(1e-10,np.linalg.norm(x))
b=Path(sys.argv[1]).read_bytes()
size=struct.unpack_from('<I',b,12)[0]
j=json.loads(b[20:20+size])
data=bytearray(b[28+size:]);nodes=j['nodes'];roots=j['scenes'][0]['nodes']
assert len(nodes)==175
def node(name,children,**kw):
 nodes.append(dict(name=name,**({'children':children} if children else {}),**kw))
 return len(nodes)-1
base=node('A01.Redline',roots.copy());roots[:]=[base]
def mat(name,c,metal=.6,rough=.32,glow=0):
 rgb=[(n/255)**2.2 for n in bytes.fromhex(c)]
 d=dict(name=name,doubleSided=True,pbrMetallicRoughness=dict(baseColorFactor=rgb+[1],metallicFactor=metal,roughnessFactor=rough))
 if glow:d['emissiveFactor']=[n*glow for n in rgb]
 j['materials'].append(d);return len(j['materials'])-1
blk=mat('Onyx','191429');mid=mat('Iolite','35274d');hi=mat('Amethyst steel','665080');rim=mat('Moon silver','cfbff5');gold=mat('Antique gold','e09848',.72,.27,.24);lit=mat('Starlight','ffe1a5',.18,.27,.92);vio=mat('Ultraviolet','a83bff',.1,.31,1);hot=mat('Plasma','efd5ff',0,.35,1);ice=mat('Ion blue','62faff',0,.3,1);pur=mat('Gem','6805b9',.3,.23,.54);void=mat('Umbra','100b23',.1,.8);blue=mat('Nebula','482797',.25,.4,.36)
def acc(a):
 while len(data)%4:data.append(0)
 a=np.array(a,dtype='<f4')
 j['bufferViews'].append(dict(buffer=0,byteOffset=len(data),byteLength=a.nbytes,target=34962));data.extend(a.tobytes())
 j['accessors'].append(dict(bufferView=len(j['bufferViews'])-1,componentType=5126,count=len(a),type='VEC3',min=a.min(0).tolist(),max=a.max(0).tolist()))
 return len(j['accessors'])-1
class Mesh:
 def __init__(self):self.g=defaultdict(list)
 def tri(self,m,a,b,c):self.g[m].extend([a,b,c])
 def quad(self,m,a,b,c,d):self.tri(m,a,b,c);self.tri(m,a,c,d)
 def finish(self,name,origin):
  prim=[]
  for m,v in self.g.items():
   a=(np.array(v)-origin)*[1,-1,1]/800
   tr=a.reshape(-1,3,3);n=np.cross(tr[:,1]-tr[:,0],tr[:,2]-tr[:,0]);keep=np.linalg.norm(n,axis=1)>1e-11;n=n[keep]
   n/=np.linalg.norm(n,axis=1)[:,None]
   if not len(n):continue
   prim.append(dict(attributes=dict(POSITION=acc(tr[keep].reshape(-1,3)),NORMAL=acc(n.repeat(3,axis=0))),material=m))
  j['meshes'].append(dict(name=name,primitives=prim))
  return node(name,[],mesh=len(j['meshes'])-1)
def tube(ps,r,m,n=5):
 prev=None;u=None
 for i,p in enumerate(ps):
  t=unit(ps[min(i+1,len(ps)-1)]-ps[max(i-1,0)])
  if u is None:u=V(0,0,1) if abs(t[2])<.95 else V(0,1,0)
  v=unit(np.cross(t,u));u=np.cross(v,t)
  ring=[p+r*(u*cos(k*2*pi/n)+v*sin(k*2*pi/n)) for k in range(n)]
  if prev:
   for k in range(n):M.quad(m,prev[k-1],prev[k],ring[k],ring[k-1])
  prev=ring
def ellipse(c,a,b,r,m,n=72):
 tube([c+a*cos(t)+b*sin(t) for t in np.linspace(0,2*pi,n+1)],r,m)
def jewel(p,w,h,d,mats,star=False):
 ring=[]
 for i in range(8):
  t=pi*i/4;f=1 if i%2==0 else (.2 if star else .69)
  ring.append(p+V(w*sin(t)*f,h*cos(t)*f,0))
 for i in range(8):
  M.tri(mats[i%len(mats)],ring[i-1],ring[i],p+V(0,0,d))
  M.tri(mats[(i+1)%len(mats)],ring[i],ring[i-1],p-V(0,0,d))
def bead(p,r):jewel(p,r,r,r,[gold,lit,gold,gold])
def bez(ps,t):return sum(p*k for p,k in zip(ps,[(1-t)**3,3*t*(1-t)**2,3*t*t*(1-t),t**3]))
def blade(points,width,seed):
 # Folded section with a narrow front ridge, bevels and reverse keel.
 rows=[];crest=[];edges=[];back=[];lower=[]
 n=26
 for i in range(n+1):
  t=i/n;p=bez(points,t);a=bez(points,t+.001)-bez(points,t-.001);u=unit(V(-a[1],a[0],0))
  if u[1]<0:u=-u
  w=width*(.74+.76*sin(pi*t)**1.55)*(1-t)**.83+.2
  twist=.17*sin(6*t+seed)
  def pt(f,z):return p+u*w*f+V(0,0,w*(z+twist*f))
  row=[pt(-1,0),pt(-.945,.09),pt(-.69,.24),pt(-.11+.16*sin(4*t+seed),.54),pt(.58,.27),pt(.94,.07),pt(1,0),pt(.57,-.29),pt(-.15,-.41),pt(-.8,-.15)]
  if rows:
   old=rows[-1]
   for k,m in enumerate([rim,hi,mid,blk,blk,hi,mid,blk,mid,hi]):
    l=(k+1)%len(row)
    M.quad(m,old[k],old[l],row[l],row[k])
  rows.append(row);crest.append(row[3]);edges.append(row[0]);lower.append(row[6]);back.append(row[8])
 for row in [rows[0],rows[-1]]:
  for k in range(1,len(row)-1):M.tri(blk,row[0],row[k],row[k+1])
 tube(edges,.84,rim);tube(lower,.56,mid)
 tube(crest[1:-3],1.94,pur);tube(crest[2:-4],1.29,vio);tube(crest[5:13],.68,hot)
 tube(edges[6:23],.96,vio);tube(edges[-5:],1.3,ice);tube(lower[-4:],.89,ice)
 tube(back[2:-3],1.24,vio)
 for i in [3,10,16]:
  tube([rows[i][0],rows[i+1][2],rows[i+2][3]],.53,hi)
 for i in range(21,26):
  for a,b in [(0,3),(3,6)]:
   M.tri(ice if i>23 else vio,rows[i][a],rows[i+1][a],rows[i+1][b]+V(0,0,1))
def shield(p,w,h,flip):
 # Three nested plates, raised studs and gold pinstripe.
 for off,sc,c in [(0,1,blk),(3,.91,rim),(5,.85,mid)]:
  ring=[p+V(flip*x*w*sc,y*h*sc,off) for x,y in [(-1,0),(-.3,-.88),(.69,-.56),(1,.22),(.67,.8),(-.3,.58)]]
  apex=p+V(0,0,off+9)
  for k in range(6):M.tri(c if k%3 else hi,ring[k-1],ring[k],apex)
 for f in [-.25,.52]:bead(p+V(f*flip*w,0,15),4.9)
def add(name,org):
 idx=M.finish(name+'.mesh',org)
 pos=((org-V(768,927,0))*[1,-1,1]/800).tolist()
 roots.append(node(name,[idx],translation=pos))
for side in [-1,1]:
 def P(x,y,z):return V(768+side*x,y,z)
 tag='L' if side<0 else 'R'
 org=P(98,372,-92);M=Mesh()
 specs=[(340,182,463,187,567,166,658,26,64),
 (350,226,475,261,584,316,733,159,60),
 (324,273,462,312,565,408,718,318,56),
 (302,307,414,343,514,508,690,439,55),
 (302,348,445,443,540,517,585,645,48),
 (279,380,365,505,468,571,495,732,45),
 (266,410,291,497,351,530,372,620,28)]
 for k,(x,y,a,b1,c,d,e,f,w) in enumerate(specs):
  z=-143-k*7
  blade([P(x,y,z),P(a,b1,z-30),P(c,d,z-110),P(e,f,z+20-k*9)],w,k)
  q=P(x+24,y,-98-k*4);shield(q,38-k*1.8,24,side)
 for l in [[(60,417,-90),(153,345,-124),(227,316,-126),(275,292,-115)],[(265,300,-130),(343,240,-112),(305,147,-121),(410,120,-153)],[(270,294,-134),(324,278,-142),(332,391,-133),(302,470,-149)],[(114,382,-109),(179,353,-123),(153,413,-115),(171,466,-99)]]:
  blade([P(*a) for a in l],29,2)
 # Sweep a second row of shorter coverts from the joint.
 for k in range(5):
  x,y,a,b1,c,d,e,f,w=specs[k]
  q=P(x-35,y+9,-116)
  blade([q,P(x+5,y+24,-108),P(x+66,y+36,-108),P(x+97,y+(k-1)*17,-125)],14,1)
 # Spine captures all seven feather roots on the reverse side.
 spine=[P(x,y,-175-k*3) for k,(x,y,*_) in enumerate(specs)]
 tube(spine,17,mid,8);tube([q+V(0,0,-17) for q in spine],1.5,gold)
 for q in spine:
  jewel(q+V(0,0,-17),12,16,7,[rim,mid,hi,blk])
  bead(q+V(0,0,-25),4)
 tube([P(58,418,-98),P(120,366,-148),P(267,296,-195)],12,blk,8)
 tube([P(58,418,-113),P(120,366,-163),P(267,296,-210)],1.9,gold)
 jewel(P(267,296,-197),38,55,14,[hi,blk,rim,mid])
 jewel(P(267,296,-211),24,39,12,[gold,mid])
 jewel(P(267,296,-225),16,30,10,[vio,blue,pur,hot])
 for z,w,h,cols in [(-133,46,69,[blk,hi,mid,rim]),(-109,36,56,[gold,mid,rim,gold]),(-88,31,49,[mid,blk]),(-70,22,36,[vio,pur,blue,vio]),(-48,7,15,[hot,vio])]:
  jewel(P(267,296,z),w,h,16,cols)
 for size,thick,col in [(1,2,rim),(.84,1.3,gold),(.56,1.4,hot)]:
  coords=[P(267+size*x,296+size*y,-47) for x,y in [(0,-62),(36,0),(0,62),(-36,0),(0,-62)]]
  tube(coords,thick,col)
 jewel(P(267,296,-29),15,27,4,[hot,vio],True)
 for x,y in [(136,352),(191,331),(318,223),(371,179),(286,365)]:bead(P(x,y,-95),5)
 add('Wing.'+tag,org)
 M=Mesh()
 for h in [48,77]:
  pts=[P(191+94*t,362+8*t+4*h*t*(1-t),-104+8*sin(pi*t)) for t in np.linspace(0,1,26)]
  for k,p in enumerate(pts):
   t=unit(pts[min(25,k+1)]-pts[max(0,k-1)])
   ellipse(p,t*4,unit(V(-t[1],t[0],k%2*2))*2.4,.78,lit if k%4==0 else gold,10)
 bead(pts[0],5);bead(pts[-1],5)
 tube([P(238,441,-94),P(238,483,-94)],1,lit)
 jewel(P(238,484,-94),19,30,6,[gold,lit],True)
 add('Chain.'+tag,org)
M=Mesh();p=V(768,416,-109)
tube([p+V(-68,0,4),p+V(0,-9,0),p+V(68,0,4)],14,blk,8)
for i in [-1,1]:
 jewel(p+V(i*58,0,-6),17,21,14,[gold,hi,mid,blk])
 bead(p+V(i*58,0,-21),6)
jewel(p+V(0,0,-12),41,54,19,[mid,hi,blk,rim])
jewel(p+V(0,0,-32),22,36,12,[gold,mid])
jewel(p+V(0,0,-46),14,25,9,[vio,pur,blue,hot])
add('Harness',p)
M=Mesh();o=V(768,165,-262)
for r in [119,127]:ellipse(o,V(r,0,0),V(0,r,0),1.26,lit,144)
for r in [85,87,89]:ellipse(o,V(r,0,0),V(0,r,0),1.3,hot if r==85 else vio,128)
for i in range(64):
 t=2*pi*i/64;v=V(cos(t),sin(t),0)
 tube([o+114*v,o+(147 if i%4==0 else 124)*v],.68,gold)
 if i%16==0:jewel(o+122*v,70 if i%32==0 else 13,13 if i%32==0 else 57,6,[lit,gold],True)
for t in np.linspace(0,2*pi,96,endpoint=False):
 u=lambda a:o+V(85*sin(a),85*cos(a),0)
 M.tri(void,o,u(t),u(t+pi/48))
add('Halo',o)
M=Mesh();p=V(572,552,64)
def sphere(t,a):return p+34*V(sin(t)*cos(a),cos(t),sin(t)*sin(a))
for i in range(40):
 for k in range(80):
  t=i*pi/40;a=k*pi/40;f=sin(24*t+2*sin(a*3)+sin(t*7+a*4))+cos(a*4+t*7)
  M.quad(vio if f>1.94 else pur if f>1.68 else blue if f>.9 else blk if f>-.3 else void,sphere(t,a),sphere(t+pi/40,a),sphere(t+pi/40,a+pi/40),sphere(t,a+pi/40))
for r in [52,63]:ellipse(p,V(r,-r*.44,0),V(0,8,r),1.44,lit)
ellipse(p,V(34,0,0),V(0,34,0),1.54,vio)
add('Planet',p)
M=Mesh();p=V(751,718,0)
def orbit(t):return p+V(251*cos(t),-65*cos(t)+38*sin(t),223*sin(t))
tube([orbit(t) for t in np.linspace(0,2*pi,161)],1.38,lit)
for k in range(21):
 q=orbit(k*2*pi/21);r=[5,12,3,4,7,2,3][k%7]
 jewel(q,r,1.8*r,r,[vio,hot,pur,hot] if k%3 else [gold,lit],k%3==0)
for i in range(32):
 t=i*2*pi/32
 q=orbit(t)+V(6*cos(9*t),14*sin(5*t),3)
 jewel(q,1.5,3.5,1.4,[lit,vio],True)
add('Orbit',p)
j['buffers'][0]['byteLength']=len(data)
j['asset']['generator']='SAM Studio / Eclipse 01'
s=json.dumps(j,separators=(',',':')).encode()
s+=b' '*(-len(s)%4)
out=struct.pack('<4sIIII',b'glTF',2,28+len(s)+len(data),len(s),0x4e4f534a)+s+struct.pack('<II',len(data),0x004e4942)+data
Path('dist/A01-Eclipse.glb').write_bytes(out)
print(len(out),[nodes[n]['name'] for n in roots])
