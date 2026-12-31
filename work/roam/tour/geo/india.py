from fetchdata import *
import math, hashlib
def get():
 target=cache/'india.osm.pbf'
 if target.exists():return
 r=http.urlopen(http.Request('https://download.geofabrik.de/asia/india-latest.osm.pbf',method='HEAD'),timeout=45)
 end=int(r.headers['Content-Length'])
 url=r.url
 print(url,end,flush=True)
 size=12*1024*1024
 folder=cache/url.split('/')[-1].split('.')[0]
 folder.mkdir(exist_ok=True)
 def part(i):
  a=i*size;b=min(end-1,a+size-1)
  dest=folder/str(i)
  if dest.exists() and dest.stat().st_size==b-a+1:return dest
  for retry in range(5):
   try:
    with http.urlopen(http.Request(url,headers={'Range':f'bytes={a}-{b}','User-Agent':'RAAH-Tour/1.3'}),timeout=65) as data,dest.open('wb') as out:
     assert data.status==206 and data.headers['Content-Range'].startswith(f'bytes {a}-{b}/')
     shutil.copyfileobj(data,out)
     assert out.tell()==b-a+1
    if i%10==0:print(i,flush=True)
    return dest
   except Exception as e:print(i,e,flush=True);time.sleep(4+retry)
  raise RuntimeError(i)
 with concurrent.futures.ThreadPoolExecutor(3) as p:parts=list(p.map(part,range(math.ceil(end/size))))
 with (folder/'tmp').open('wb') as out:
  h=hashlib.md5()
  for path in parts:
   data=path.read_bytes()
   h.update(data);out.write(data)
 assert h.hexdigest()==http.urlopen(url+'.md5').read().decode().split()[0]
 (folder/'tmp').replace(target)
 (cache/'snapshot.txt').write_text(url+' '+h.hexdigest())
 for path in parts:path.unlink()
 print('verified',target,flush=True)
if __name__=='__main__':get()
