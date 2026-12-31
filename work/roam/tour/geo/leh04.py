"""Install the OSM/Valhalla main line in slot 8. The original ride keeps its saves."""
from importer import *
import hashlib

# OSM carriageway constraints, in order. No traced geometry or coordinate warping.
via=[(28.632787,77.220974),(28.659065,77.236674),(34.051422,77.667479),(34.162530,77.583470)]
# Markers annotate nearest route vertices only. They never steer Valhalla.
places04="""28.632787 77.220974 Inner Circle
28.629425 77.226815 Shivaji Flyover
28.642010 77.232512 Asaf Ali Road
28.640206 77.240090 Daryaganj
28.660138 77.236070 Old Delhi
28.73345 77.15424 Mukarba Chowk
28.857772 77.124596 Singhu border
29.01724 77.07634 Sonipat exit
29.14698 77.03822 Gannaur
29.24291 77.01107 Samalkha
29.39017 76.96894 Panipat
29.53417 76.97279 Gharaunda
29.67161 76.99716 Karnal
29.80483 76.94935 Taraori
29.84047 76.93657 Nilokheri
29.97698 76.89264 Kurukshetra exit
30.16347 76.86373 Shahbad
30.38923 76.79184 Ambala
30.48133 76.79683 Lalru
30.58177 76.84262 Dera Bassi
30.66226 76.81817 Zirakpur
30.70065 76.79302 Chandigarh
30.703559 76.790042 Tribune Chowk
30.70962 76.74806 Mohali
30.743084 76.722163 Kharar road
30.74874 76.64464 Kharar
30.82240 76.56073 Kurali
30.95914 76.53180 Rupnagar
31.09831 76.61361 Bharatgarh
31.18121 76.56606 Kiratpur Sahib
31.32382 76.73677 Bilaspur
31.41913 76.78198 Bhager
31.46526 76.86405 Dahar
31.53689 76.88530 Sundarnagar
31.61191 76.93354 Ner Chowk
31.69399 76.95210 Mandi
31.66702 77.06398 Pandoh Dam
31.716273 77.209058 Aut Tunnel
31.740484 77.207011 Aut
31.89099 77.15214 Bhuntar
31.95921 77.11596 Kullu
32.12434 77.15132 Patlikuhal
32.23893 77.19003 Manali
32.309515 77.175833 Palchan
32.31254 77.15919 Solang
32.363231 77.133112 Atal Tunnel south
32.440054 77.164598 Atal Tunnel north
32.48000 77.12600 Sissu
32.513268 77.014694 Gondhla
32.550686 76.979584 Tandi Bridge
32.57213 77.02744 Keylong
32.63535 77.18035 Jispa
32.68048 77.18853 Darcha
32.75711 77.25998 Patseo
32.791882 77.318423 Zingzing Bar
32.758585 77.420197 Baralacha La
32.786867 77.426656 Bharatpur tents
32.90680 77.58271 Sarchu
33.03494 77.59416 Gata Loops
33.063897 77.632935 Nakee La
33.103358 77.629677 Lachulung La
33.094223 77.734418 Kangla Arch
33.129024 77.786243 Pang
33.25071 77.83907 More Plains
33.410318 77.885734 Debring
33.507826 77.769922 Tanglang La
33.631867 77.755093 Rumtse
33.66418 77.73203 Gya
33.73811 77.75480 Miru
33.83428 77.81078 Upshi
33.90986 77.74643 Karu
34.050466 77.668644 Thiksey
34.071617 77.632758 Shey Palace
34.099516 77.596427 Choglamsar
34.151961 77.576142 Namgyal Chowk
34.157605 77.580470 Old Leh Road
34.162530 77.583470 Old Fort Road"""
views=[['Central Delhi',0,6.2],['Chandigarh',247,264],['Kiratpur to Bilaspur',327,359],['Pandoh to Aut',425,453],['Atal Tunnel',528,561],['Baralacha La',638,678],['Gata Loops',717,730],['Tanglang La',829,857],['Leh',943.6,947]]
def install():
 trip=ask(actor('leh'),via)['trip']
 a=pointset(trip)
 assert 945.5<trip['summary']['length']<946.5
 assert not any(m['type'] in (12,13) for l in trip['legs'] for m in l['maneuvers'])
 (C/'route-leh04.json').write_text(json.dumps(trip))
 pack=json.loads((D/'pack.json').read_text())
 cat=pack['catalog']
 if '8_legacy' not in cat:
  assert cat['8']['stats']['km']>980
  shutil.copyfile(D/'8.json',D/'8_legacy.json')
  cat['8_legacy']=cat['8']
 labels={}
 for s in places04.splitlines():
  lat,lon,name=s.split(' ',2);labels[name]=(float(lat),float(lon))
 towns.update(labels)
 osm=attach('leh',a)
 # OSM way 233526495 is a fuel-station area rather than a point.
 osm[2].append((33946069,77726898,'fuel'))
 obj=prepare('8_04',trip,osm,list(labels),'sphere6378137')
 rows=obj['rows'];stats=obj['stats']
 assert not stats['accessFlags'] and stats['missingTagsKm']==0
 marks=[(i,n) for i,n in obj['signs'] if n in labels]
 assert list(labels)==[n for i,n in marks] and all(i<j for (i,_),(j,__) in zip(marks,marks[1:]))
 assert marks[0][0]==0 and marks[-1][0]==len(a)-1
 blocks=[]
 for j in range(0,len(rows),256):
  b=[r[:3]+r[4:] for r in rows[j:j+256]]
  h=hashlib.sha256(str(b).encode()).hexdigest()[:18]
  if h not in pack['blocks']:pack['blocks'][h]=compress(b)
  blocks.append(h)
 cat['8']=dict(stats=stats,blocks=blocks,views=views,data=compress([obj['props'],obj['signs'],[r[3] for r in rows],obj['dense'],obj['arms']]))
 keep={k for c in cat.values() for k in c['blocks']}
 pack['blocks']={k:v for k,v in pack['blocks'].items() if k in keep}
 (D/'pack.tmp').write_text(json.dumps(pack,separators=(',',':')))
 (D/'8_04.json').replace(D/'8.json')
 (D/'pack.tmp').replace(D/'pack.json')
if __name__=='__main__':install()
