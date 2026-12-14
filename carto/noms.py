from pathlib import Path
import math,json,zipfile
from shapely.geometry import shape, LineString, Point
from shapely.ops import transform
here=Path(__file__).parent
src=here.parent/'src'
s=json.loads((src/'plan.ts').read_text(encoding='utf8')[15:])['scale']
geo=lambda x,y:((x-2.3333)*73420*s,(48.8318-y)*111211*s)
data=zipfile.ZipFile(here/'base.zip')
surface=json.loads((src/'surface.ts').read_text(encoding='utf8')[15:])
labels=[]
# Link the HUD to the same named street axes as the printed atlas.
axes=['']*len(surface['streets'])
roads=[]
for f in json.loads(data.read('carrers.geojson'))['features']:
 p=transform(geo,shape(f['geometry'])).buffer(1.7)
 name=f['properties']['typo_min']
 if name.startswith(('villa','impasse','allée','passage','square')):continue
 roads.append((p,name))
roads.sort(key=lambda t:0 if t[1].startswith('place') else -t[0].area)
for index,street in sorted(enumerate(surface['streets']),key=lambda t:-LineString(t[1]).length):
 l=LineString(street)
 if l.length<12:continue
 mid=l.interpolate(.5, normalized=True)
 name=next((n for p,n in roads if p.contains(mid)),None)
 if not name:continue
 axes[index]=name
 for j in range(0,max(1,round(l.length/80))):
  d=(j+.5)/max(1,round(l.length/80))*l.length
  p=l.interpolate(d)
  if any(t[0]==name and math.dist(t[1:3],(p.x,p.y))<41 for t in labels):continue
  a,b=l.interpolate(d-3),l.interpolate(d+3)
  ang=round(math.degrees(math.atan2(b.y-a.y,b.x-a.x)))
  labels.append([name,round(p.x,1),round(p.y,1),(ang+90)%180-90])
print(len(labels),[q for q in labels if math.dist(q[1:3],(-76,-324))<100])
def encode(data):return json.dumps(data,ensure_ascii=False,separators=(',',':'))
(src/'noms.ts').write_text('export default '+encode(labels)+'\nexport const streetNames='+encode(axes)+'\n',encoding='utf8')
