from pathlib import Path
import hashlib,gzip
folder=Path(__file__).resolve().parent/'dist'
checks={'A01-Eclipse.glb': '5fc29a9fbaa0e8beab1d17cb4df1ae0df9e6430c9ca6b3174f0766659de4ceb6', 'A01-Seraph.glb': '46d7977962142d4e7cac8718d8dfcfa99ddbffae842446a8bbe52cb188bdc226'}
for name,expected in checks.items():
    dest=folder/name
    if dest.exists():
        if hashlib.sha256(dest.read_bytes()).hexdigest()!=expected:
            raise SystemExit(f'Preserving modified file {dest}. Move it before restoring.')
        print('Verified',name)
        continue
    payload=gzip.decompress((folder/(name+'.gz')).read_bytes())
    if hashlib.sha256(payload).hexdigest()!=expected:
        raise ValueError(name)
    dest.write_bytes(payload)
    print('Restored',name)
