import io,json,urllib.request as u,os,zipfile,zstandard as z,tarfile,hashlib,concurrent.futures
from pathlib import Path
def setup(item):
 name,ver=item.split(':')
 data=json.load(u.urlopen('https://api.anaconda.org/package/conda-forge/'+name,timeout=55))
 f=[a for a in data['files'] if a['basename'].startswith('win-64/'+name+'-'+ver) and a['basename'].endswith('.conda')][-1]
 print(f['basename'],flush=True)
 raw=u.urlopen('https://conda.anaconda.org/conda-forge/'+f['basename'],timeout=90).read()
 assert hashlib.sha256(raw).hexdigest()==f['sha256']
 arc=zipfile.ZipFile(io.BytesIO(raw))
 v=next(k for k in arc.namelist() if k.startswith('pkg-'))
 with z.ZstdDecompressor().stream_reader(arc.open(v)) as stream,tarfile.open(fileobj=stream,mode='r|') as t:
  for m in t:
   if m.name.endswith(('.dll','osmium.exe')):Path('cache/osm/'+Path(m.name).name).write_bytes(t.extractfile(m).read())
Path('cache/osm').mkdir(exist_ok=True)
with concurrent.futures.ThreadPoolExecutor(3) as p:list(p.map(setup,['osmium-tool:1.19.1','libboost:1.90.0','libzlib:1.3','libexpat:2.','bzip2:1.','lz4-c:1.','vc14_runtime:14.']))
