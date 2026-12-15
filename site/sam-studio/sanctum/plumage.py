"""Executed in the Sanctum generator namespace to share the GLB writer."""
from PIL import Image
from io import BytesIO
def feather_map():
 # Individual vane fibres follow the shaft and curve outward.
 y,x=np.mgrid[0:1024,0:384];t=y/1023;x=x/191.5-1;u=abs(x)
 rng=np.random.default_rng(132)
 v=(t-.157*u*(1.12-.6*t)-.028*u*u+.007*np.sin(22*t+2*x))*162
 grain=rng.normal(0,1,600)
 q=np.interp(v+80,np.arange(600),grain)
 barbs=.031*q+.043*np.sin(v*6.28)+.016*np.sin(v*15.7+q)+.011*rng.normal(size=x.shape)
 l=.69+.28*np.sin(t*1.7)+.06*np.sin(x*3.9)-.12*u**4+barbs*u**.4
 l+=.18*np.exp(-(x/(.036-.025*t))**2)-.115*np.exp(-((x-.045)/.035)**2)
 l+=.145*np.exp(-((u-.956)/.029)**2)
 tint=np.array([251,251,255] if sharp else [255,244,210])
 c=l[:,:,None]*tint+(1-t[:,:,None])*np.array([-18,-12,6] if sharp else [7,-18,-34])
 stream=BytesIO();Image.fromarray(np.clip(c,0,255).astype('uint8')).save(stream,format='PNG')
 z=stream.getvalue();j['bufferViews'].append(dict(buffer=0,byteOffset=len(data),byteLength=len(z)));data.extend(z+b'\0'*(-len(z)%4))
 j['images']=[dict(bufferView=0,mimeType='image/png',name='Feather vanes')]
 j['textures']=[dict(source=0)]
 for m in (cream,light):
  j['materials'][m]['pbrMetallicRoughness'].update(baseColorTexture=dict(index=0),baseColorFactor=[1,1,1,1],roughnessFactor=.54)
  j['materials'][m].pop('emissiveFactor',None)
def finish(self,name,origin):
 prim=[]
 for m,v in self.g.items():
  a=(np.array(v)-origin)*[1,-1,1]/800
  tr=a.reshape(-1,3,3);n=np.cross(tr[:,1]-tr[:,0],tr[:,2]-tr[:,0]);keep=np.linalg.norm(n,axis=1)>1e-11;n=n[keep]
  n/=np.linalg.norm(n,axis=1)[:,None]
  if not len(n):continue
  xyz=tr[keep].reshape(-1,3);norm=n.repeat(3,axis=0)
  attrs=dict(POSITION=acc(xyz))
  if m in [cream,light]:
   uv=np.array([uvs[id(p)] for p in v],'<f4').reshape(-1,3,2)[keep].reshape(-1,2)
   attrs.update(TEXCOORD_0=acc(uv));j['accessors'][-1]['type']='VEC2'
   _,ind=np.unique(xyz,axis=0,return_inverse=True);ind=ind.reshape(-1)
   avg=np.zeros((ind.max()+1,3));np.add.at(avg,ind,norm)
   norm=avg[ind];ln=np.linalg.norm(norm,axis=1);norm[ln<1e-9]=[0,0,1];norm/=np.linalg.norm(norm,axis=1)[:,None]
  attrs.update(NORMAL=acc(norm))
  prim.append(dict(attributes=attrs,material=m))
 j['meshes'].append(dict(name=name,primitives=prim));return node(name,[],mesh=len(j['meshes'])-1)
Mesh.finish=finish
def plume(start,end,bend,w,seed,outer=False):
 v=end-start;length=np.linalg.norm(v);sg=np.sign(start[0]-768)
 c1=start+.25*v+V(bend*.66,-.043*length,15)
 c2=start+.71*v+V(bend,.034*length,19)
 rows=[];n=29 if outer else 18
 for i in range(n+1):
  t=i/n;p=bez([start,c1,c2,end],t)
  tan=unit(bez([start,c1,c2,end],t+.001)-bez([start,c1,c2,end],t-.001))
  axis=unit(V(-tan[1],tan[0],0))*sg
  h=w*(.09+sin(pi*t)**(.63 if sharp else .51))*(1.14-.48*t)*(1-t**6)**(.39 if sharp else .24)+.09
  row=[]
  for x,z in [(-1,0),(-.83,.11),(-.43,.22),(-.054,.285),(0,.34),(.052,.28),(.56,.18),(.94,.052),(1,0),(.65,-.115),(0,-.18),(-.66,-.12)]:
   split=1
   if abs(x)>.8 and i in [n-4-seed%3,n-10+seed%4]:
    if (x>0)==(i%2==0):split=.47 if abs(x)==1 else .61
   u=x*split
   point=p+h*(axis*(u*(1+.14*np.sign(u)))+tan*(.29*abs(u)) + V(0,0,z+.17*u*sin(seed*.68+t*4)))
   row.append(point);uvs[id(point)]=[(x+1)*.498+.002,.002+.996*t]
  if rows:
   for k in range(12):
    l=(k+1)%12
    M.quad(cream if k<8 else light,rows[-1][k],rows[-1][l],row[l],row[k])
  rows.append(row)
 for r in [rows[0],rows[-1]]:
  for k in range(1,len(r)-1):M.tri(shade,r[0],r[k],r[k+1])
 if outer:
  tube([r[4] for r in rows[3:-5]],.91,trim,4)
  tube([r[0] for r in rows[6:]],.69,shade,4)
  tube([r[10] for r in rows[3:-5]],.75,trim,4)
def wing(side):
 global M
 M=Mesh()
 def P(x,y,z):return V(768+side*x,y,z)
 org=P(66,409,-125)
 def bone(t):return bez([org,P(195,328,-167),P(326,243,-181),P(400 if sharp else 425,40,-143)],t)
 tube([bone(t) for t in np.linspace(0,1,24)],17,shade,9)
 # Splayed primaries wrap behind the shorter covert layers.
 for i in range(14):
  t=i/13;start=bone(.025+.964*t)
  x=153+492*t+27*sin(2.9*t)+13*sin(9*i)
  y=544+310*t+39*sin(i*2.45)+55*sin(pi*t)
  if not sharp:x-=56*t;y+=37*sin(t*pi)-15
  end=P(x,y,-215-80*sin(t*pi)+46*t)
  plume(start,end,side*(33+128*t**2 if sharp else 53+143*t*t),41+22*t+7*sin(i*2),i,True)
 for layer,num in enumerate([12,14,15]):
  for i in range(num):
   t=(i+.25*layer)/(num-.35);r=sin(i*7.7+layer*2)
   start=bone(.04+.94*t)+V(0,0,19+layer*22)
   h=(170+368*t)*(1-layer*.278)*(1+.12*r)
   end=start+V(side*(47+133*t+28*r)*(1-layer*.23),h,9+21*sin(5*t+layer))
   plume(start,end,side*(27+62*t)*(1-.23*layer),43+12*t+5*r,layer*5+i)
 # Staggered arch over the shoulder with miniature overlapping down.
 for i in range(12):
  t=i/12
  plume(bone(t+.115)+V(0,-7,88),bone(t-.04)+V(0,46+16*sin(i*4),77),side*(-15),31+4*sin(i),i)
 for i in range(5):
  t=.99-.059*i
  plume(bone(t)+V(0,0,69),P((687 if sharp else 595)-i*(45 if sharp else 29),854-i*(112 if sharp else 56)+19*sin(i*4),-80-17*i),side*(126-8*i if sharp else 184-12*i),64-3*i,i,True)
 if sharp:plume(P(182,342,-43),P(270,109,-77),side*37,35,2,True)
 tag='L' if side<0 else 'R';add('Wing.'+tag,org)
 if sharp:
  M=Mesh()
  for i in range(5):
   plume(P(72+9*i,223-i*22,-44),P(167+21*i,169-39*i,-53),-side*28,23+i,i)
  add('Crown.'+tag,P(79,208,-48))

