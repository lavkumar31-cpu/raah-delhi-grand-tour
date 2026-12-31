from importer import *
def audit():
 results={}
 for f in D.glob('[0-9]*.json'):
  key=f.stem
  it=json.load(open(f));a=pointset(dict(legs=[dict(shape=x) for x in it['legs']]))
  xyz=ecef(a)
  dl=station_distances(a,it['stats'].get('metric'))
  d=np.r_[0,dl.cumsum()]
  tags=it['tags']
  wp=paths[int(key.split('_')[0])].split()
  lookup=towns
  if key=='8' and it['stats'].get('metric'):
   from leh04 import places04
   lookup={n:(float(x),float(y)) for x,y,n in (s.split(' ',2) for s in places04.splitlines())}
   wp=list(lookup)
  tree=cKDTree(xyz)
  dist,idx=tree.query(ecef(np.array([lookup[k] for k in wp])*1e6))
  for j in range(1,len(idx)):
   if idx[j]<=idx[j-1]:
    remaining=xyz[idx[j-1]+1:]
    deltas=np.linalg.norm(remaining-ecef(np.array([lookup[wp[j]]])*1e6)[0],axis=1)
    idx[j]=idx[j-1]+1+np.argmin(deltas);dist[j]=deltas.min()
  order=np.where(np.diff(idx)<=0)[0].tolist()
  flags=[(w,t.get('access')) for w,t in tags.items() if t.get('access') in ('no','private') and t.get('motorcycle') not in ('yes','designated','permissive') and t.get('motor_vehicle') not in ('yes','designated','permissive')]
  unmapped=[(round(float(d[i]),1),round(float(d[i+1]),1)) for i,j in enumerate(it['wayIDs'][:-1]) if j==0]
  blocked=[(round(float(d[i]),1),round(float(dl[i]),2)) for i,j in enumerate(it['wayIDs'][:-1]) if not j and dl[i]>170]
  if flags or order or max(dist)>9000 or blocked:print(key,'access',flags[:4],'order',order,'unmatched',blocked[:3])
  if '_alt' not in key:print(key,round(max(dist)),wp[np.argmax(dist)],round(d[-1]/1000,2),'restricted',it['stats']['accessFlags'][:1])
  results[key]=dict(waypoint_distances_m={k:round(v) for k,v in zip(wp,dist)},stations_km={k:round(float(d[i]/1000),2) for k,i in zip(wp,idx)},out_of_order=order,missing_tag_sections_m=unmapped,untagged_edges_over_170m=blocked,restricted=flags,**it['stats'])
 (D/'audit.json').write_text(json.dumps(results,indent=2))
if __name__=='__main__':audit()
