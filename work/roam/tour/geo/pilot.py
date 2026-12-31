from fetchdata import *
from urllib.parse import quote
import osmium as o
bbox='32.21,77.13,32.402,77.305'
q='[out:xml][timeout:66];(way["highway"~"^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|service|track|living_street|road)(_link)?$"]('+bbox+');rel["type"="restriction"]('+bbox+');nwr["amenity"="fuel"]('+bbox+');nwr["name"~"Rohtang|Kothi|Gulaba|Marhi|Manali",i]('+bbox+'););(._;>>;);out meta;'
p=cache/'pilot.osm'
if not p.exists():
 with http.urlopen(http.Request("https://overpass-api.de/api/interpreter?data="+quote(q),headers={'User-Agent':'RAAH-Tour/1.3'}),timeout=90) as r:data=r.read()
 assert len(data)>20000 and b'<remark>' not in data
 p.write_bytes(data)
print(p.stat().st_size)
with o.SimpleWriter('cache/pilot.osm.pbf',overwrite=True) as out:
 for f in o.FileProcessor(str(p)):
  if f.is_node() and f.tags.get('name') and (f.tags.get('place') or 'Rohtang' in f.tags['name']):print(f.tags.get('name:en',f.tags['name']).encode('ascii','ignore'),f.location)
  out.add(f)
