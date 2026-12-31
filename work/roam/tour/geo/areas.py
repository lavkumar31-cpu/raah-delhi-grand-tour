from route import *
from towns import *
from fetchdata import *
from urllib.parse import quote
import shapely as sh, numpy as np
# Rough search masks for extracting network only. The playable shape is rebuilt on the local graph.
def preview(i,s):
 f=C/('area%d.json'%i)
 if not f.exists():
  q=dict(locations=[dict(lat=towns[t][0],lon=towns[t][1],type='through' if 0<j<len(s)-1 else 'break',search_cutoff=5000) for j,t in enumerate(s)],costing='motorcycle',directions_type='none',shape_format='polyline6')
  time.sleep(2)
  url='https://valhalla1.openstreetmap.de/route?json='+quote(json.dumps(q,separators=(',',':')))
  with http.urlopen(http.Request(url,headers={'User-Agent':'RAAH-Tour/1.3 (India regional OSM import)'}),timeout=75) as r:data=r.read()
  f.write_bytes(data)
 return np.array([v for leg in json.loads(f.read_bytes())['trip']['legs'] for v in decode(leg['shape'])])/1e6
def mask():
 lanes=[]
 for i in [0,3,6,7,10,5,1,2,4]:
  s=paths[i].split()
  try:q=np.concatenate([preview(400,s[:6])]+[preview(500+j,s[j:j+4]) for j in range(5,len(s)-1,3)]) if i==4 else np.concatenate([preview(100+i*10+j,s[j:j+10]) for j in range(0,len(s)-1,9)]) if len(s)>10 else preview(i,s)
  except Exception as err:
   print(i,err,getattr(err,'read',lambda:None)(),flush=True);continue
  try: np.save(C/('line%d'%i),q)
  except Exception as e:print(i,e,getattr(e,'read',lambda:None)(),flush=True);continue
  print(i,len(q),flush=True)
  sp=sh.LineString(q[:,::-1]).simplify(.002)
  lanes.append(sp.buffer(.032,quad_segs=3).simplify(.001))
  for name in paths[i].split():
   p=sh.Point(towns[name][::-1])
   k=sp.distance(p)
   if k>.04:print(name,round(k*107,2),flush=True)
   if k<.08:lanes.append(p.buffer(.06))
 poly=sh.union_all(lanes).simplify(.001)
 (C/'areas.geojson').write_text(sh.to_geojson(poly))
 print(poly.area)
if __name__=='__main__':mask()
