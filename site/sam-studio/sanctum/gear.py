import json,struct
from pathlib import Path
p=Path('dist/A01-Eclipse.glb')
b=p.read_bytes()
def parse(b):
 assert struct.unpack_from('<I',b,8)[0]==len(b)
 n=struct.unpack_from('<I',b,12)[0]
 return json.loads(b[20:20+n]),b[28+n:]
j,data=parse(b)
roots=j['scenes'][0]['nodes']
assert len(roots)==9
nodes=j['nodes']
keep=sorted(roots[1:]+[nodes[n]['children'][0] for n in roots[1:]])
j['nodes']=[nodes[n] for n in keep]
j['scenes'][0]['nodes']=[keep.index(n) for n in roots[1:]]
j['scenes'][0]['name']='Eclipse accessories'
for k in ['images','textures','samplers','extensionsUsed']:j.pop(k,None)
out=bytearray()
views=[];acc=[];meshes=[]
j['materials']=j['materials'][19:]
for n in j['nodes']:
 if 'children' in n:n['children']=[keep.index(v) for v in n['children']]
 if 'mesh' not in n:continue
 m=j['meshes'][n['mesh']];n['mesh']=len(meshes);meshes.append(m)
 for prim in m['primitives']:
  prim['material']-=19
  assert 0<=prim['material']<len(j['materials'])
  for k,v in prim['attributes'].items():
   a=j['accessors'][v];prim['attributes'][k]=len(acc);acc.append(a)
   buf=j['bufferViews'][a['bufferView']];a['bufferView']=len(views);views.append(buf)
   offset=buf['byteOffset'];buf['byteOffset']=len(out)
   out.extend(data[offset:offset+buf['byteLength']])
j.update(meshes=meshes,accessors=acc,bufferViews=views,buffers=[{'byteLength':len(out)}])
s=json.dumps(j,separators=(',',':')).encode();s+=b' '*(-len(s)%4)
g=struct.pack('<4sIIII',b'glTF',2,28+len(s)+len(out),len(s),0x4e4f534a)+s+struct.pack('<II',len(out),0x004e4942)+out
Path('dist/Eclipse-Props.glb').write_bytes(g)
for file in [b,g]:
 j,dat=parse(file)
 for view in j['bufferViews']:assert view.get('byteOffset',0)+view['byteLength']<=len(dat)
 for n in j['nodes']:
  if 'mesh' in n:assert n['mesh']<len(j['meshes'])
 print(len(file),len(j['meshes']),len(j['accessors']))
