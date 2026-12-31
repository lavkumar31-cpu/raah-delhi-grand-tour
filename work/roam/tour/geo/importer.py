from route import *
from towns import *
from dem import sample
import osmium as o,numpy as np, re,base64,zlib
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter1d,median_filter
D=Path('data');D.mkdir(exist_ok=True)
attr='highway lanes width surface maxspeed bridge tunnel junction oneway barrier motorcycle access layer ref name motor_vehicle vehicle oneway:motorcycle'.split()
def attach(tag,allpoints):
 keys=set()
 exact=set(map(tuple,allpoints.tolist()))
 for x,y in allpoints:keys.add((int(x)//10,int(y)//10))
 node={};edges={};ways={};degree={};poi=[];branches={}
 path=str(C/(tag+'.osm.pbf'))
 for n in o.FileProcessor(path,o.osm.NODE):
  t=n.tags
  x=round(n.location.lat*1e6);y=round(n.location.lon*1e6)
  a,b=x//10,y//10
  if (a,b) in keys or (a-1,b) in keys or (a,b-1) in keys or (a+1,b) in keys or (a,b+1) in keys or (a-1,b-1) in keys or (a+1,b+1) in keys or (a+1,b-1) in keys or (a-1,b+1) in keys:
   node[n.id]=next(((x+dx,y+dy) for dx in (0,-1,1,-2,2) for dy in (0,-1,1,-2,2) if (x+dx,y+dy) in exact), (x,y))
  if len(t):
   k='fuel' if t.get('amenity')=='fuel' else 'signal' if t.get('highway')=='traffic_signals' else 'toll' if t.get('barrier')=='toll_booth' else ''
   if k:poi.append((x,y,k))
 print('OSM nodes',len(node),len(poi),flush=True)
 track=o.IdTracker()
 for i in node:track.add_node(i)
 for w in o.FileProcessor(path).with_locations("sparse_mem_array").with_filter(o.filter.EntityFilter(o.osm.WAY)).with_filter(track.contains_filter()):
  if 'highway' not in w.tags:continue
  tags={k:v for k,v in w.tags if k in attr}
  ns=[z.ref for z in w.nodes]
  for j,nd in enumerate(ns):
   if nd in node:
    pt=node[nd];degree[pt]=degree.get(pt,0)+(1 if j==0 or j==len(ns)-1 else 2)
    if tags.get('highway') not in ('track','footway','path','steps','cycleway','pedestrian') and tags.get('access') not in ('private','no') and tags.get('motorcycle')!='no':
     for l in (j-1,j+1):
      if 0<=l<len(ns) and ns[l] not in node:
       loc=w.nodes[l].location
       if loc.valid():
        dx=(loc.lon*1e6-pt[1])*.11132*math.cos(math.radians(pt[0]/1e6));dz=(loc.lat*1e6-pt[0])*.111
        branches.setdefault(pt,[]).append([round(dx,2),round(dz,2),tags.get('highway')=='service'])
    if j and ns[j-1] in node:
     before=node[ns[j-1]]
     edges[before,pt]=(w.id,1)
     edges[pt,before]=(w.id,-1)
     ways[w.id]=tags
 return ways,edges,poi,degree,branches
def ecef(points):
 a,b=np.radians(points.T/1e6)
 N=6378137/(1-.00669437999014*np.sin(a)**2)**.5
 return np.array([N*np.cos(a)*np.cos(b),N*np.cos(a)*np.sin(b),N*.99330562000986*np.sin(a)]).T
def pointset(trip):
 out=[]
 for leg in trip['legs']:
  pts=decode(leg['shape'])
  if out:assert pts[0]==out[-1],'Disconnected leg'
  out+=pts[1:] if out else pts
 q=np.array(out,dtype=np.int64)
 return q[np.r_[True,np.any(q[1:]!=q[:-1],axis=1)]]
def compress(q):return base64.b64encode(zlib.compress(json.dumps(q,ensure_ascii=False,separators=(',',':')).encode(),9)).decode()
def properties(t):
 def numeric(field,default):
  m=re.match(r'\d+(\.\d+)?',t.get(field,''))
  return float(m.group()) if m else default
 hw=t.get('highway','road')
 hi=hw.split('_')[0] in ('trunk','motorway','primary')
 circ=t.get('junction') in ('roundabout','circular')
 one=t.get('oneway') in ('1','yes','true','-1') or circ or hw=='motorway'
 n=int(max(1,min(8,numeric('lanes',2 if not one or hi and not hw.endswith('_link') else 1))))
 width=round(max(3,min(30,numeric('width',n*(3.5 if hi else 3.12)+.74))),2)
 speed=int(numeric('maxspeed',80 if hi else 40 if hw in ['service','residential','living_street'] else 55))
 return [n,width,int(one),speed,int(t.get('bridge','no')!='no'),int(t.get('tunnel','no')!='no'),int(circ),t.get('surface','asphalt'),hw,t.get('ref','')[:18],int(t.get('layer','0') if t.get('layer','0').lstrip('-').isdigit() else 0)]
def station_distances(a,metric=None):
 if metric=='sphere6378137':
  # Spherical chainage for the Route 04 roadbook. Geometry stays WGS84.
  lat,lon=np.radians(a.T/1e6)
  s=np.sin(np.diff(lat)/2)**2+np.cos(lat[1:])*np.cos(lat[:-1])*np.sin(np.diff(lon)/2)**2
  return 2*6378137*np.arcsin(np.sqrt(s))
 return np.linalg.norm(np.diff(ecef(a),axis=0),axis=1)
def prepare(i,trip,osm,names,metric=None):
 ways,edges,pois,degree,branches=osm
 a=pointset(trip);n=len(a);tuples=list(map(tuple,a))
 dl=station_distances(a,metric);d=np.r_[0,dl.cumsum()]
 assert abs(d[-1]-trip['summary']['length']*1000)<d[-1]*.009
 ids=[];missing=0;viol=[];junctions=[]
 for j,(x,y) in enumerate(zip(tuples,tuples[1:])):
  wid,dir=edges.get((x,y),(0,1))
  tags=ways.get(wid,{})
  if not wid:missing+=dl[j]
  elif tags.get('motorcycle') in ('no','private') or (tags.get('oneway') in ('yes','1','true') and dir<0 or tags.get('oneway')=='-1' and dir>0) and tags.get('oneway:motorcycle')!='no':viol.append((wid,round(d[j])))
  ids.append(wid)
  if degree.get(x,0)>2:junctions.append(j)
 ids.append(ids[-1])
 unique={w:properties(ways.get(w,{})) for w in set(ids)}
 lat,lon=a.T/1e6
 delta=np.gradient(a.astype(float),axis=0)
 theta=np.arctan2(delta[:,1]*np.cos(np.radians(lat)),delta[:,0])
 offset=np.array([0,-26,26,-89,89])
 z=sample(lat[:,None]-np.sin(theta[:,None])*offset/111150,lon[:,None]+np.cos(theta[:,None])*offset/(111320*np.cos(np.radians(lat[:,None]))))
 raw=z[:,0].copy()
 assert np.isfinite(z).all() and (z>-500).all()
 ground=raw.copy()
 structures=[]
 for j in range(n-1):
  p=unique[ids[j]]
  if not(p[4] or p[5]):continue
  if structures and structures[-1][1]==j and structures[-1][2]==p[5]:structures[-1][1]=j+1
  else:structures.append([j,j+1,p[5]])
 for x,y,t in structures:
  lo=max(d[0],d[x]-(25 if t else 9));hi=min(d[-1],d[y]+(25 if t else 9))
  ground[x:y+1]=np.interp(d[x:y+1],[lo,hi],np.interp([lo,hi],d,raw))
 grid=np.arange(0,d[-1]+6,5)
 h=gaussian_filter1d(median_filter(np.interp(grid,d,ground),size=7),5)
 for j in range(1,len(h)):h[j]=np.clip(h[j],h[j-1]-.95,h[j-1]+.95)
 h=np.interp(d,grid,h)
 # Compare positions only to nearby roads, never join different GPS segments.
 tree=cKDTree(a*np.array([.111,.100]))
 signs=[]
 if pois:
  ds,kk=tree.query(np.array([p[:2] for p in pois])*[.111,.100])
  for gap,j,(_,__,kind) in zip(ds,kk,pois):
   if gap<(105 if kind=='fuel' else 15):signs.append((int(j),kind))
 previous=0
 for name in names:
  gaps=np.linalg.norm((a[previous:]/1e6-np.array(towns[name]))*[111000,100000],axis=1)
  j=int(gaps.argmin()+previous);gap=gaps.min();signs.append((j,name));previous=j+1
  if gap>10000:print('CHECK',i,name,round(gap),flush=True)
 # Elevations between sparse, connected OSM nodes. Keep WGS84 source vertices unaltered.
 dense={};idxD=[];fractions=[]
 for j,delta in enumerate(dl):
  if delta>105 and not (unique[ids[j]][4] or unique[ids[j]][5]):
   k=math.ceil(delta/75);idxD.extend([j]*(k-1));fractions.extend([t/k for t in range(1,k)])
 if idxD:
  ix=np.array(idxD);fx=np.array(fractions)
  inter=sample(lat[ix]+(lat[ix+1]-lat[ix])*fx,lon[ix]+(lon[ix+1]-lon[ix])*fx)
  for j,y in zip(idxD,inter):dense.setdefault(j,[]).append(round(y*10))
  for j,p in dense.items():
   step=dl[j]/(len(p)+1)
   line=np.array([h[j]*10,*p,h[j+1]*10])
   z1=gaussian_filter1d(line,.61)
   for k in range(1,len(line)-1):
    z1[k]=np.clip(z1[k],line[k-1]-step*1.8,line[k-1]+step*1.8)
    line[k]=np.clip(z1[k],line[-1]-step*1.8*(len(line)-1-k),line[-1]+step*1.8*(len(line)-1-k))
   dense[j]=np.rint(line[1:-1]).astype(int).tolist()
 arms={j:branches[pt] for j,pt in enumerate(tuples) if pt in branches and degree.get(pt,0)>2}
 props=list(unique.values());idx={k:j for j,k in enumerate(unique)}
 rows=[[int(x),int(y),round(alt*10),idx[w],*[round(u) for u in z[j,1:]],int(degree.get(tuples[j],0)>2)] for j,((x,y),alt,w) in enumerate(zip(a,h,ids))]
 ends=[(m.get('begin_shape_index'),m.get('type')) for leg in trip['legs'] for m in leg.get('maneuvers',[])]
 r=dict(km=round(d[-1]/1000,3),samples=n,missingTagsKm=round(missing/1000,3),accessFlags=viol[:12],maxSpacing=round(dl.max(),1),bridges=sum(1-t for _,_,t in structures),tunnels=sum(t for _,_,t in structures),fuel=sum(t=='fuel' for _,t in signs),high=round(h.max()),low=round(h.min()),end=round(h[-1]),demMedianAdjustment=round(float(np.median(abs(raw-h))),2))
 if metric:r['metric']=metric
 print(i,r,flush=True)
 (D/f'{i}.json').write_text(json.dumps(dict(legs=[leg['shape'] for leg in trip['legs']],tags={k:ways.get(k,{}) for k in unique},wayIDs=ids,rawDEM=np.round(raw,2).tolist(),signs=sorted(signs),stats=r,turns=ends),separators=(',',':')))
 return dict(rows=rows,props=props,signs=sorted(signs),stats=r,dense=dense,arms=arms)
def export(trips,tag):
 osm=attach(tag,np.vstack([pointset(r) for r in trips.values()]))
 catalog={};prefix=[];db={}
 for i,t in trips.items():
  names=(paths[int(str(i).split('_')[0])].split() if i!='pilot' else ['Manali','Kothi','Gulaba','Marhi','Rohtang'])
  o=prepare(i,t,osm,names)
  rows=o.pop('rows')
  # Geometry blocks keyed by their actual source GPS and heights, independent of local tag indexes.
  blocks=[]
  import hashlib
  for j in range(0,len(rows),256):
   b=[r[:3]+r[4:] for r in rows[j:j+256]]
   h=hashlib.sha256(str(b).encode()).hexdigest()[:18]
   db[h]=db.get(h) or compress(b);blocks.append(h)
  catalog[i]=dict(stats=o['stats'],blocks=blocks,data=compress([o['props'],o['signs'],[r[3] for r in rows],o['dense'],o['arms']]))
 (D/'pack.json').write_text(json.dumps(dict(catalog=catalog,blocks=db),separators=(',',':')))
if __name__=='__main__':export({'pilot':json.load(open('cache/test.json'))['trip']},'pilot')
