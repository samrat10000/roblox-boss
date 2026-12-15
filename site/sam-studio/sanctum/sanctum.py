"""A01 modular props. Run from the project root after forge.py is present."""
from pathlib import Path
import json,struct,numpy as np
src=Path('forge.py').read_text()
exec(src[:src.index('b=Path')])
def fresh():
 global j,data,nodes,roots
 nodes=[];roots=[];data=bytearray()
 j=dict(asset=dict(version='2.0',generator='SAM / Sanctum'),scene=0,scenes=[dict(nodes=roots)],nodes=nodes,meshes=[],materials=[],accessors=[],bufferViews=[],buffers=[{}])
fresh()
exec(src[src.index('def node'):src.index('base=node')]+src[src.index('def mat'):src.index('blk=mat')]+src[src.index('def acc'):src.index('def blade')]+src[src.index('def add('):src.index('for side in [-1,1]:')])
def write(name,wings=False):
 if wings:
  def key(rows,typ):
   a=np.array(rows,'<f4');j['bufferViews'].append(dict(buffer=0,byteOffset=len(data),byteLength=a.nbytes));data.extend(a.tobytes())
   j['accessors'].append(dict(bufferView=len(j['bufferViews'])-1,count=len(a),type=typ,componentType=5126,min=a.min(0).tolist(),max=a.max(0).tolist()))
   return len(j['accessors'])-1
  sam=[];ch=[];time=key([[i/30] for i in range(61)],'SCALAR')
  for ix in roots:
   label=nodes[ix]['name']
   if not label.startswith('Wing'):continue
   s=1 if label.endswith('R') else -1
   q=[]
   for t in np.linspace(0,1,61):
    u=min(1,t/.75);a=s*(1.35*(1-u*u*(3-2*u))-.085*sin(pi*t)**2)/2;b=s*(.085*(1-u)**2+.095*sin(pi*t)**2)/2
    q.append([sin(a)*sin(b),sin(a)*cos(b),cos(a)*sin(b),cos(a)*cos(b)])
   ch.append(dict(sampler=len(sam),target=dict(node=ix,path='rotation')))
   sam.append(dict(input=time,output=key(q,'VEC4'),interpolation='LINEAR'))
  j['animations']=[dict(name='Unfurl',channels=ch,samplers=sam)]
 j['buffers'][0]['byteLength']=len(data)
 a=json.dumps(j,separators=(',',':')).encode();a+=b' '*(-len(a)%4)
 out=struct.pack('<4sIIII',b'glTF',2,28+len(a)+len(data),len(a),0x4e4f534a)+a+struct.pack('<II',len(data),0x004e4942)+data
 Path('dist/'+name+'.glb').write_bytes(out)
 print(name,len(out),[nodes[i]['name'] for i in roots],flush=True)
for sharp in [True,False]:
 fresh()
 shadow,shade,cream,light=[mat('Down '+str(k),c,.035,.63,.022) for k,c in enumerate(['706880','acaac7','e1e6ff','fafbff'] if sharp else ['806345','bca57d','eeddb3','fffae5'])]
 trim=mat('Quill','9eb4d5' if sharp else 'd39842',.55,.31,.19)
 gold=trim;lit=mat('Glint','dfffff' if sharp else 'ffdc75',.12,.25,.65)
 exec(Path('plumage.py').read_text())
 uvs={}
 feather_map()
 for side in [-1,1]:wing(side)
 write('Seraph' if sharp else 'Ivory',True)
