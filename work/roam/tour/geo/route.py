from engine import *
import math
def decode(s):
 pts=[];v=0;n=0;lat=lon=0;lng=False
 for char in s:
  c=ord(char)-63
  v|=(c&31)<<n
  n+=5
  if c<32:
   a=~(v>>1) if v&1 else v>>1
   if lng:lon+=a;pts.append((lat,lon))
   else:lat+=a
   lng=not lng
   v=n=0
 assert not lng and not n
 return pts
rohtang=[(32.245461,77.187293),(32.314413,77.185743),(32.32231,77.200976),(32.349271,77.218262),(32.371003,77.246269)]
def ask(a,pts,alts=0):
 return a.route(dict(locations=[dict(lat=x,lon=y,type='break' if i in (0,len(pts)-1) else 'through',search_cutoff=5000,minimum_reachability=10) for i,(x,y) in enumerate(pts)],costing='motorcycle',units='kilometers',shape_format='polyline6',alternates=alts,directions_type='maneuvers',costing_options=dict(motorcycle=dict(use_highways=.8,use_trails=0,use_ferry=0))))
if __name__=='__main__':
 a=actor("pilot")
 r=ask(a,rohtang)
 (C/'test.json').write_text(json.dumps(r))
 print(r['trip']['summary'],[len(decode(x['shape'])) for x in r['trip']['legs']])
 for leg in r['trip']['legs']:
  print(leg['summary']['length'],decode(leg['shape'])[0],decode(leg['shape'])[-1])
  t=a.trace_attributes(dict(encoded_polyline=leg['shape'],costing='motorcycle',shape_match='walk_or_snap'))
  print(t['edges'][0])
  (C/'trace.json').write_text(json.dumps(t))

