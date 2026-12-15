"""Add a six-second accessory loop to either freshly built GLB without changing its rest pose."""
from pathlib import Path
import json,struct,math
from math import sin,cos,pi
for path in [Path('dist/A01-Eclipse.glb'),Path('dist/Eclipse-Props.glb')]:
 b=path.read_bytes()
 n=struct.unpack_from('<I',b,12)[0];j=json.loads(b[20:20+n]);data=bytearray(b[28+n:])
 if j.get('animations'):continue
 def acc(rows,typ):
  start=len(data)
  for row in rows:data.extend(struct.pack('<'+'f'*len(row),*row))
  j['bufferViews'].append(dict(buffer=0,byteOffset=start,byteLength=len(data)-start))
  a=dict(bufferView=len(j['bufferViews'])-1,componentType=5126,count=len(rows),type=typ)
  if typ=='SCALAR':a.update(min=rows[0],max=rows[-1])
  j['accessors'].append(a)
  return len(j['accessors'])-1
 t=acc([[i/20] for i in range(121)],'SCALAR')
 clip={'name':'Eclipse | Celestial drift','samplers':[],'channels':[]}
 def track(idx,key,vals):
  clip['channels'].append(dict(sampler=len(clip['samplers']),target=dict(node=idx,path=key)))
  clip['samplers'].append(dict(interpolation='LINEAR',input=t,output=acc(vals,'VEC4' if key=='rotation' else 'VEC3')))
 frames=[i*pi/60 for i in range(121)]
 for idx in j['scenes'][0]['nodes']:
  node=j['nodes'][idx];name=node['name']
  if name.startswith(('Wing.','Chain.')):
   sign=-1 if name.endswith('L') else 1
   rows=[]
   for f in frames:
    y=sign*.11*(1-cos(f));z=sign*.036*sin(f)
    rows.append([sin(y)*sin(z),sin(y)*cos(z),cos(y)*sin(z),cos(y)*cos(z)])
   track(idx,'rotation',rows)
  elif name=='Planet':
   x,y,z=node['translation']
   track(idx,'translation',[[x-.023*sin(f),y+.033*sin(2*f),z+.036*(1-cos(f))] for f in frames])
  elif name=='Orbit':
   track(idx,'rotation',[[0,sin(.18*sin(f)),0,cos(.18*sin(f))] for f in frames])
  elif name=='Halo':
   track(idx,'rotation',[[0,0,sin(.055*sin(f)),cos(.055*sin(f))] for f in frames])
 assert len(clip['channels'])==7
 j['animations']=[clip];j['buffers'][0]['byteLength']=len(data)
 s=json.dumps(j,separators=(',',':')).encode()
 s+=b' '*(-len(s)%4)
 path.write_bytes(struct.pack('<4sIIII',b'glTF',2,28+len(s)+len(data),len(s),0x4e4f534a)+s+struct.pack('<II',len(data),0x004e4942)+data)
 print(path,path.stat().st_size)
