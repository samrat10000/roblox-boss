import struct,json,zipfile,math
from pathlib import Path
def load(p):
 b=Path(p).read_bytes()
 n=struct.unpack_from('<I',b,12)[0]
 return json.loads(b[20:20+n]),bytearray(b[28+n:])
j,data=load('../A01-Redline.glb')
def merge(name):
 a,bin=load('dist/'+name+'.glb')
 offsets={k:len(j[k]) for k in ['nodes','meshes','materials','accessors','bufferViews']}
 for tex in a.get('textures',[]):
  tex['source']+=len(j.setdefault('images',[]))
 for x in a.get('materials',[]):
  m=x['pbrMetallicRoughness']
  if 'baseColorTexture' in m:m['baseColorTexture']['index']+=len(j.setdefault('textures',[]))
 for im in a.get('images',[]):im['bufferView']+=offsets['bufferViews']
 for key in ['images','textures']:
  if key in a:j.setdefault(key,[]).extend(a[key])
 for x in a['bufferViews']:x['byteOffset']+=len(data)
 data.extend(bin)
 for x in a['accessors']:x['bufferView']+=offsets['bufferViews']
 for x in a['meshes']:
  for p in x['primitives']:
   p['material']+=offsets['materials']
   for k in p['attributes']:p['attributes'][k]+=offsets['accessors']
 for x in a['nodes']:
  if 'mesh' in x:x['mesh']+=offsets['meshes']
  if 'children' in x:x['children']=[q+offsets['nodes'] for q in x['children']]
 for anim in a.get('animations',[]):
  for x in anim['samplers']:
   for k in ['input','output']:x[k]+=offsets['accessors']
  for x in anim['channels']:x['target']['node']+=offsets['nodes']
  j.setdefault('animations',[]).append(anim)
 for k in offsets:j[k].extend(a[k])
 root=dict(name=name,children=[x+offsets['nodes'] for x in a['scenes'][0]['nodes']])
 if name=='Vesper':root.update(translation=[.35,-.015,.202],rotation=[0,0,math.sin(-.07),math.cos(-.07)])
 j['scenes'][0]['nodes'].append(len(j['nodes']));j['nodes'].append(root)
merge('Seraph');merge('Vesper')
j['buffers'][0]['byteLength']=len(data)
a=json.dumps(j,separators=(',',':')).encode();a+=b' '*(-len(a)%4)
out=struct.pack('<4sIIII',b'glTF',2,28+len(a)+len(data),len(a),0x4e4f534a)+a+struct.pack('<II',len(data),0x004e4942)+data
Path('dist/A01-Seraph.glb').write_bytes(out)
with zipfile.ZipFile('dist/Sanctum.zip','w',zipfile.ZIP_DEFLATED) as z:
 for p in Path('dist').glob('*.glb'):
  model,b=load(p)
  assert len(b)==model['buffers'][0]['byteLength']
  for v in model['bufferViews']:assert v.get('byteOffset',0)+v['byteLength']<=len(b)
  print(p,len(model['meshes']),len(model.get('animations',[])))
  if not p.name.startswith('A01-'):z.write(p,p.name)
 z.writestr('README.txt','''SAM Studio | A01 Sanctum
Use the original A01 Redline body at world origin with Y up. Import one wing file at origin. Seraph includes independently removable Crown.L and Crown.R. Both new wing files include a two-second Unfurl action at 30 fps. Rest pose is open. Left and right are named from the front view. Eclipse-Props retains the original drift animation and accessories.
The three relics are independent decorative meshes. Place their scene root at XYZ (0.35, -0.015, 0.202) rotated -8 degrees around Z for the floating composition. The hands are not attached. Vesper has a separately pivoted pendant. The viewer lighting and starfield are separate from the meshes.''')

