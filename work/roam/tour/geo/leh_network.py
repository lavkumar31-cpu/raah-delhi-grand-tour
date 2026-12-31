from importer import *
import shapely as sh
def network():
 osm='cache/osm/osmium.exe' if os.name=='nt' else 'osmium'
 os.environ['OSMIUM_POOL_THREADS']='3'
 a=pointset(ask(actor("roads"),[towns['CP'],towns['Leh']])['trip'])/1e6
 curve=sh.LineString(a[a[:,0]>28.95,::-1]).simplify(.002)
 poly=sh.union_all([curve.buffer(.045,quad_segs=4),sh.box(77.055,28.60,77.27,29.04),sh.box(77.50,34.09,77.65,34.21)]).simplify(.0004)
 (C/'leh.geojson').write_text(sh.to_geojson(poly))
 def extract(f,params):
  p=C/(f+'.osm.pbf')
  if p.exists():return
  print(f,flush=True)
  subprocess.run([osm]+params+['-o','cache/leh-temp.osm.pbf','--overwrite'],check=True)
  (C/'leh-temp.osm.pbf').replace(p)
  print(p.stat().st_size,flush=True)
 extract('leh-clip',['extract','-p','cache/leh.geojson','-s','complete_ways','cache/india.osm.pbf'])
 extract('leh',['tags-filter','cache/leh-clip.osm.pbf','w/highway=motorway,trunk,primary,secondary,tertiary,motorway_link,trunk_link,primary_link,secondary_link,tertiary_link,unclassified,residential,road,living_street,service,track','r/type=restriction','n/amenity=fuel','n/barrier=toll_booth','n/highway=traffic_signals'])
 build('leh',1)
if __name__=='__main__':network()
