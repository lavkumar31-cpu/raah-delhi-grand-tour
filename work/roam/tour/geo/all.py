from importer import *
def guides():
 # search mainline OSM nodes, not town-centre chords
 f=C/'anchors.json'
 if f.exists():return json.loads(f.read_text())
 refs=o.IdTracker()
 src='cache/roads.osm.pbf'
 for w in o.FileProcessor(src,o.osm.WAY).with_filter(o.filter.TagFilter(*[('highway',t) for t in ('trunk','primary','motorway')])):
  if w.tags.get('motorcycle')!='no':refs.add_references(w)
 nodes=np.array([(n.location.lat,n.location.lon) for n in o.FileProcessor(src,o.osm.NODE).with_filter(refs.id_filter())])
 tree=cKDTree(nodes*[111,100]);points={}
 for k,(x,y) in towns.items():
  dst,j=tree.query([x*111,y*100])
  if dst<8:points[k]=nodes[j].tolist()
  else:points[k]=[x,y]
 f.write_text(json.dumps(points));return points
def routes():
 a=actor('roads');pts=guides();trips={}
 for i,s in paths.items():
  names=s.split()
  coords=[towns[n] if n in ('CP',names[-1],'Kothi','Gulaba','Marhi','Atal','Leh','Manali','Keylong','Lukung','Durbuk','Sarchu','ChangLa') else pts[n] for n in names]
  if 'Atal' in names:coords.pop(names.index('Atal')) # no stopping inside a tunnel
  try:
   r=ask(a,coords);t=r['trip'];trips[i]=t
   print(i,t['summary']['length'],len(pointset(t)),flush=True)
   (C/f'route{i}.json').write_text(json.dumps(t))
  except Exception as e:print('FAIL',i,e,flush=True)
 return trips
if __name__=='__main__':
 if '--pack' in sys.argv:
  t={i:json.loads((C/f'route{i}.json').read_text()) for i in paths}
  t['pilot']=json.loads((C/'test.json').read_text())['trip']
  for f in C.glob('route*_alt.json'):t[f.stem[5:]]=json.loads(f.read_text())
  export(t,'roads')
 else:routes()
