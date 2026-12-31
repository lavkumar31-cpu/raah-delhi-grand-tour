from pathlib import Path
import sys, urllib.request as http, time, shutil, concurrent.futures
cache=Path('cache')
cache.mkdir(exist_ok=True)
def download(key):
 dem=key[:1]=='N'
 target=cache/(key+('.tif' if dem else '.osm.pbf'))
 if target.exists():return target
 if dem:
  tile='Copernicus_DSM_COG_10_'+key[:3]+'_00_'+key[3:]+'_00_DEM'
  url=f'https://copernicus-dem-30m.s3.amazonaws.com/{tile}/{tile}.tif'
  if key!='N32E077':url=url.replace('-30m','-90m').replace('_10_','_30_')
 else:url='https://download.geofabrik.de/asia/'+('india' if key=='india' else 'india/'+key+'-zone')+'-latest.osm.pbf'
 for t in range(3):
  try:
   with http.urlopen(http.Request(url,headers={'User-Agent':'RAAH-Tour/1.3 (offline map importer)'}),timeout=95) as r,target.with_suffix('.partial').open('wb') as out:
    shutil.copyfileobj(r,out,1<<18)
    assert out.tell()==int(r.headers.get('Content-Length',out.tell())) and out.tell()>1000
    print(key,out.tell(),r.headers.get('Last-Modified'),flush=True)
   target.with_suffix('.partial').replace(target)
   return target
  except Exception as err:print('retry',key,err,flush=True);time.sleep(1+2*t)
 raise RuntimeError(key)
if __name__=='__main__':
 with concurrent.futures.ThreadPoolExecutor(3) as p:list(p.map(download,sys.argv[1:]))
