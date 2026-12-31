from engine import *
import time
def run():
 osm='cache/osm/osmium.exe' if os.name=='nt' else 'osmium'
 if not (C/'india.osm.pbf').exists():raise FileNotFoundError('First run python india.py')
 assert len(list(C.glob('line*.npy')))>=9
 os.environ['OSMIUM_POOL_THREADS']='3'
 def extract(f,params):
  p=C/(f+'.osm.pbf')
  if p.exists():return
  print(f,flush=True)
  subprocess.run([osm]+params+['-o','cache/temp.osm.pbf','--overwrite'],check=True)
  (C/'temp.osm.pbf').replace(p)
  print(p.stat().st_size,flush=True)
 extract('clip',['extract','-p','cache/areas.geojson','-s','complete_ways','cache/india.osm.pbf'])
 extract('roads',['tags-filter','cache/clip.osm.pbf','w/highway=motorway,trunk,primary,secondary,tertiary,motorway_link,trunk_link,primary_link,secondary_link,tertiary_link,unclassified,residential,road,living_street,service,track','r/type=restriction','n/amenity=fuel','n/barrier=toll_booth','n/highway=traffic_signals'])
 build('roads')
if __name__=='__main__':run()

