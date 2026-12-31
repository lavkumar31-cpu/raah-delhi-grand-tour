import os,sys,subprocess,re,shutil,json
from pathlib import Path
import valhalla
C=Path('cache')
def build(tag,threads=4):
 d=C/tag
 d.mkdir(exist_ok=True)
 c=valhalla.get_config(tile_dir=d,tile_extract=d)
 m=c['mjolnir']
 m.update(concurrency=threads,include_pedestrian=False,include_bicycle=False,include_driveways=False,include_construction=False,include_platforms=False,include_ferry=False,hierarchy=True,shortcuts=True)
 m.pop('tile_extract',None)
 c['service_limits']['motorcycle'].update(max_distance=6000000,max_locations=100)
 c['service_limits']['trace'].update(max_distance=6000000,max_shape=500000)
 conf=C/(tag+'.json');conf.write_text(json.dumps(c,indent=2))
 exe=Path(valhalla.__file__).parent/'bin'/'valhalla_build_tiles'
 if os.name=='nt':
  import ctypes
  ctypes.windll.kernel32.SetErrorMode(1)
  p=exe.parent.parent.parent/'pyvalhalla.libs'
  b=C/'runtime'
  b.mkdir(exist_ok=True)
  for f in p.glob('*.dll'):
   name=re.sub('-[0-9a-f]{32}.dll$','.dll',f.name)
   if not (b/name).exists():shutil.copyfile(f,b/name)
  os.environ['PATH']=os.pathsep.join([str(p.resolve()),str(Path(sys.executable).parent),str(b.resolve()),os.environ['PATH']])
  exe=exe.with_suffix('.exe')
  for f in [exe,*p.glob('*.dll'),*Path(sys.executable).parent.glob('vcruntime*.dll')]:
   if not (b/f.name).exists():shutil.copyfile(f,b/f.name)
  exe=b/exe.name
 subprocess.run([str(exe),'-c',str(conf),'-j',str(threads),str(C/(tag+'.osm.pbf'))],check=True)
def actor(tag):return valhalla.Actor(str(C/(tag+'.json')))
if __name__=='__main__':build(sys.argv[1])
