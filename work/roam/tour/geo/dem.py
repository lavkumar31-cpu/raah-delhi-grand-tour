from fetchdata import *
from PIL import Image
from functools import lru_cache
import numpy as np
def tile(a,b):return f'N{a:02d}E{b:03d}'
@lru_cache(4)
def read(key):
 r=np.asarray(Image.open(download(key)))
 return r
def sample(lat,lon):
 out=np.zeros(lat.shape)
 ids=np.floor(lat).astype(int)*1000+np.floor(lon).astype(int)
 for n in np.unique(ids):
  a,b=divmod(n,1000)
  t=read(tile(a,b))
  use=ids==n
  x=(lon[use]-b)*t.shape[1]
  y=(a+1-lat[use])*t.shape[0]
  x=np.clip(x,0,t.shape[1]-1.00001);y=np.clip(y,0,t.shape[0]-1.00001)
  i=x.astype(int);j=y.astype(int)
  x-=i;y-=j
  out[use]=(1-y)*((1-x)*t[j,i]+x*t[j,i+1])+y*((1-x)*t[j+1,i]+x*t[j+1,i+1])
 return out
if __name__=='__main__':
 keys=set()
 for f in cache.glob('line*.npy'):keys.update(tile(a,b) for a,b in np.load(f).astype(int))
 print(len(keys),flush=True)
 with concurrent.futures.ThreadPoolExecutor(3) as p:list(p.map(download,sorted(keys,reverse=True)))
