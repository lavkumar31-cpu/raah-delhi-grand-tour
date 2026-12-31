from all import *
def alternate():
 a=actor('roads');pts=guides()
 for i,s in paths.items():
  names=s.split()
  coords=[towns[n] if n in ('CP',names[-1],'Kothi','Gulaba','Marhi','Atal','Leh','Manali','Keylong','Lukung','Durbuk','Sarchu','ChangLa') else pts[n] for n in names if n!='Atal']
  base=json.loads((C/f'route{i}.json').read_text())
  try:
   t=a.route(dict(locations=[dict(lat=x,lon=y,type='break' if j in (0,len(coords)-1) else 'through',search_cutoff=5000,minimum_reachability=10) for j,(x,y) in enumerate(coords)],costing='motorcycle',units='kilometers',shape_format='polyline6',directions_type='maneuvers',costing_options=dict(motorcycle=dict(use_highways=.11,use_tolls=.02,use_trails=0,use_ferry=0))))['trip']
   count=len(set(map(tuple,pointset(t)))-set(map(tuple,pointset(base))))
   print(i,t['summary']['length'],count,flush=True)
   if count>25 and t['summary']['length']<1.17*base['summary']['length']:(C/f'route{i}_alt.json').write_text(json.dumps(t))
  except Exception as e:print('FAIL',i,e,flush=True)
if __name__=='__main__':alternate()
