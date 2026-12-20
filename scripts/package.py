#!/usr/bin/env python3
from argparse import ArgumentParser
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile
from hashlib import sha256
p=ArgumentParser(description='Package static Camera Tag b0.1 for the private release')
p.add_argument('zip',type=Path)
a=p.parse_args()
root=Path(__file__).resolve().parents[1]
assert (root/'build'/'index.html').is_file(), 'Run npm run build first.'
a.zip.parent.mkdir(parents=True,exist_ok=True)
with ZipFile(a.zip,'w',ZIP_DEFLATED) as z:
    for data in sorted((root/'build').iterdir()):
        assert data.is_file() and not data.is_symlink()
        z.write(data, 'game/'+data.name)
    z.write(root/'scripts/serve.py','serve.py')
    z.write(root/'README.md','PLAY.md')
with ZipFile(a.zip) as z:
    assert z.testzip() is None
    assert set(z.namelist())=={'game/index.html','game/camera-tag.js','game/styles.css','game/station.svg','game/station.html','game/NOTICE.txt','serve.py','PLAY.md'}
print(f'{a.zip.name} | {a.zip.stat().st_size} bytes | SHA256 {sha256(a.zip.read_bytes()).hexdigest()}')
