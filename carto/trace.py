"""El fil negre. Planta interpretativa en coordenades locals. Python 3.12 + Shapely 2.2."""
from pathlib import Path
import math, json, zipfile, sys, random
from shapely import LineString, Point, box, unary_union, affinity
here=Path(__file__).parent
rnd=random.Random(1781)
def pairs(a):return list(zip(a[::2],a[1::2]))
def scaled(data,ox,oy,d,nx,nz):return [((x-ox)/d+nx,(y-oy)/d+nz) for x,y in pairs(data)]
def clean(x):return round(x,3)
def xy(p):return list(map(clean,p))
# Controls de la visita a partir de la planta del museu de 2025 i les adreces públiques.
# X creix cap a l'est. Z creix cap al sud. S'evita extrapolar la planta turística a altres sectors.
a=[(-58,-243),(-54.5,-240.4),(-56,-237.3),(-67.2,-218.5),(-68,-214.2),(-44.1,-201.8),(-44.4,-195),(-42.9,-194.5),(-32,-144),(-26.7,-119.5),(-18.1,-78),(-15.4,-65.4),(-12.2,-65),(-18.8,-44.3),(-15,-43),(-24.4,-15.7),(-34.2,15),(-48,33),(-61,49.5),(-54,51.7),(-37,52.8),(-20,51.1),(-13,50),(-8.5,50.7),(-4.3,54),(1,59.1),(6.1,61),(10.2,60.5),(18.1,57.4),(21.7,61),(23.6,72.1),(27.8,94.3),(25.3,96),(24.4,106),(21.2,111.2),(21,116)]
# sector de l'ossari, lectura a escala ampliada. Els meandres s'han simplificat
# i es mantenen les connexions que permeten identificar les onze fites del fullet.
def oss(*p):return scaled(p,660,714,7.3,21,116)
a+=oss(650,768,632,849,630,931,572,932,546,966,489,980,415,1006,381,1016,321,950,295,990,266,1005,231,991,219,956,271,910,274,846,255,826,274,800,312,786,310,765,284,748,244,784,218,800,191,877,154,920,172,979,214,1020,289,1042,344,1049,383,1064,425,1113,465,1187,522,1253,641,1260,691,1302,742,1300,795,1292,878,1345,934,1370,957,1321,989,1214,923,1177,858,1123,831,1087,786,1069,740,1040,663,1000,633,984,638,1035,567,1062,510,1061,547,1095,578,1099,615,1080,664,1085,682,1144,696,1258,745,1264,794,1251,883,1303,924,1341,957,1321,982,1344,979,1417,1009,1425,1064,1424,1088,1388,1120,1385,1128,1420,1169,1441,1178,1492,1209,1560)
# El portal de la sortida moderna és al costat del pou, no al centre de l'espiral.
a=a[:-4]+[(85,212),(86,222),(83,230),(85,236),(84,248),(83,254)]
# Interpolació al sud, fixant l'eix d'entrada i la font al costat del carrer Du Couédic.
# Reajusta la planta per coincidir amb l'extrem oriental de la rue Rémy Dumoncel.
a=[(21+(x-21)*.99,116+(z-116)*1.25) if 35<i<len(a)-6 else (x,z) for i,(x,z) in enumerate(a)]
a=a[:-6]+[(86,233),(88,240),(84,244),(85,249),(83,254)]
main=LineString(a)
for i in range(len(a)-1):
 for j in range(i+2,len(a)-1):
  if LineString(a[i:i+2]).intersects(LineString(a[j:j+2])):print('intersecció',i,j)
s=1500/main.length
print('Base',main.length,'escala',s,'simple',main.is_simple)
def game(p):return (p[0]*s,p[1]*s)
def project(q):return main.project(Point(q))*s
def at(d):return list(main.interpolate(d/s).coords)[0]
gate=project(a[35])
end=project(a[-6])
points=[11,project(a[9]),project(a[15]),project(a[19]),project(a[28]),gate,project(a[37]),project(a[39]),project(a[42]),project(a[65]),project(a[-10])]
print('Fites',list(zip(map(round,points),[xy(at(q)) for q in points])))
assert points==sorted(points)
lines=[]; areas=[]; holes=[]; centers=[]
def route(p,style,width):
 l=LineString([game(q) for q in p])
 areas.append(l.buffer(width/2,quad_segs=5))
 lines.append([style,width,[xy(q) for q in l.coords]])
def hall(p,r):
 areas.append(Point(game(p)).buffer(r,quad_segs=8))
def extra(kind,w,*p):route(pairs(p),kind,w)
# colors: 0 pedrera, 1 ossari, 2 galeries de nivell superior, 3 humitat, 4 pas estret, 5 enllaç de joc
route(a[:36],0,2.14)
route(a[35:-5],1,2.36)
route(a[-6:],0,2.2)
for d,r in zip(points,[1.35,1.3,1.65,4.6,2.6,1.62,1.45,1.7,3.8,2.3,4.1]):hall(at(d),r)
for i in [0,-1]:hall(a[i],1.6)
# Esquema de les alineacions principals. Fulls IGC 25-50, 25-51 i 25-52.
# La continuïtat, l'estat i la connexió vertical dels trams s'interpreten per al joc.
def north(k,w,*p):route(scaled(p,233,181,2.25,-363,-522),k,w)
def mid(k,w,*p):route(scaled(p,224,150,2.25,-363,-122),k,w)
def south(k,w,*p):route(scaled(p,255,144,2.14,-363,278),k,w)
north(2,1.88,1031,1082,1010,985,998,930,977,812,957,712,920,663,875,603,846,568,804,403,778,311,739,182)
north(2,1.75,997,919,965,922,957,905,988,895)
north(2,1.6,969,860,1010,838,1020,852,1084,888,1120,905,1144,857,1174,869)
north(2,1.9,1031,1082,975,995,861,911,777,878,727,972,499,862,366,779,272,731)
north(3,1.69,861,911,917,818,968,708,1002,718,1100,756,1364,862,1580,786)
north(2,1.85,1002,718,997,675,927,624,980,548,1045,440,1213,181)
north(2,1.65,979,548,1021,566,1047,488,1083,443,1235,181)
north(2,1.65,927,624,906,568,848,575,773,601,721,572,627,717,481,569,370,470,235,371)
north(3,1.5,627,717,594,787,725,856,777,878,816,831,746,812,742,765,772,735,842,766,818,830)
north(4,1.15,481,569,566,461,657,493,750,516,722,572)
north(2,1.7,750,516,711,360,664,182)
north(2,1.7,233,301,318,339,590,354,711,360,797,388)
north(2,1.6,315,340,393,182)
north(3,1.83,733,494,412,396,477,369,526,279,438,228,389,183)
north(2,1.72,526,279,654,344,713,328)
north(2,2,1145,856,1082,822,1077,779,1000,747,956,728)
north(2,1.8,1364,862,1318,943,1249,914,1144,857,1113,974,1098,1033,1084,1082)
north(2,1.7,1145,857,1138,911,1111,983)
north(2,1.6,1364,862,1580,946)
north(2,1.7,980,548,858,525,845,576)
north(4,1.15,721,572,689,624,716,641,701,656)
# Petit-Montrouge i aqüeducte
mid(2,1.9,1022,150,1059,329,1009,350,954,335,966,379,1002,420,1040,440,1049,515,1040,543,1060,580,1084,692)
mid(3,1.65,1075,150,1039,228,989,356,948,513,862,612,817,643,740,777,693,799,650,862,543,956,511,1006,524,1050)
mid(2,1.98,1055,151,959,342,902,461,862,460,840,426,913,392,930,408)
mid(4,1.18,945,508,900,486,878,460,848,455)
mid(2,1.84,983,357,861,317,809,300,737,297,694,265,723,232,688,214,726,150)
mid(2,1.83,729,150,611,363,553,475,469,619,450,684,428,719)
mid(2,1.94,761,150,685,277,641,370,571,491,550,550,493,594,436,693)
mid(3,1.8,545,958,508,951,445,959,362,966,264,973,282,987,348,979,383,1017,365,1049)
mid(2,1.9,543,956,578,959,630,942,657,951,913,944,942,927,971,937,1056,932,1137,944,1233,955)
mid(2,1.74,479,590,592,634,688,679,732,704,811,705,917,699,990,690,1011,702,1083,698,1189,685,1217,712,1207,739,1244,762)
mid(3,1.8,566,640,656,687,601,785,558,816,602,844,536,963)
mid(4,1.08,615,679,550,793,497,767)
mid(2,1.8,554,816,440,842,384,835,399,843,502,853,606,845,665,838)
mid(2,1.82,984,691,967,639,912,618,863,621)
mid(2,1.64,1137,944,1109,998,1068,1051)
mid(2,1.84,1189,685,1167,786,1176,822,1149,858,1209,891,1291,850,1375,814,1403,783,1532,708,1576,686)
mid(3,1.92,1149,858,1244,760,1296,635,1326,525,1379,404,1492,150)
mid(2,1.7,1291,850,1328,862,1376,934,1378,990,1424,1052)
mid(2,1.74,1375,814,1419,884,1457,957)
mid(2,1.74,1167,786,1132,718,1156,692)
# sud
south(3,1.74,541,144,683,228,798,336,974,365,1076,383,1224,422)
south(2,1.72,1057,144,1047,190,1010,215,759,227,637,236,590,229,254,262)
south(2,1.7,1057,144,1092,146,1015,213,926,449,904,501,842,548,758,601,621,680,550,704,483,706,437,778,403,819)
south(2,1.68,257,502,380,501,490,498,568,510,643,478,717,496,784,500,852,512,932,499,1043,526,1135,556,1221,569,1293,584)
south(2,1.9,911,498,839,714,809,810,781,998)
south(4,1.1,841,713,921,739,997,755,1053,772,1212,792)
south(2,1.9,568,510,653,451,693,391,788,354,790,332)
south(3,1.7,490,498,383,642,348,728,304,861,255,903)
south(2,1.85,380,501,431,382,407,256)
south(2,1.66,349,728,403,819,336,874,317,920,385,937,408,995)
south(2,1.5,768,995,704,978,586,959,537,922,489,953,437,942,384,936)
# Apèndixs a partir dels espais latents del plànol de 2025
connectors=[[a[28],(19,43),(16,36),(24,32),(35,26),(35,21),(40,23),(37,30),(38,41),(30,40),(30,52),a[30]],[a[30],(12,89),(19,96),a[32]],[a[53],(-29,121),(-32,115),(-35,110)],[a[59],(-51,149),(-58,148),(-62,155)],[a[76],(63,184),(69,185)]]
for j,r in enumerate(connectors):
 route(r,2 if j<2 else 1,1.9)
 hall(r[-2],2.65)
# raccords i vies de fugida dissenyats per a la partida
def connect(*pts,k=5):route(pts,k,1.72)
def start(n,last=0):return [v/s for v in lines[n][2][last]]
connect(a[5],(-37,-200),(-31,-191),(-25,-190),(-20,-182),(-12,-182))
connect(a[16],(-38,9),(-44,3),(-54,-5),(-69,-19),(-82,-28))
connect(a[28],(21,46),(26,45),(35,38),(46,35),(53,30))
connect(a[35],(14,120),(8,121),(2,121))
connect(a[-8],(63,246),(45,245),(37,240),(34,229))
connect((-100,229),(-116,249),(-132,271),(-137,283))
connect((77,240),(104,240),(126,255),(136,291))
connect((-172,-135),(-160,-116),(-142,-109),(-135,-100))
connect((104,-182),(112,-148),(124,-117),(129,-103))
# Evita línies flotants per diferències de vora entre fulls.
from shapely.ops import nearest_points
def join():
 while True:
  geom=unary_union([LineString(r[2]) for r in lines])
  from shapely import get_parts
  blobs=unary_union([g.buffer(.08,quad_segs=1) for g in get_parts(geom)])
  parts=list(get_parts(blobs))
  if len(parts)<2:break
  i,j=min(((p,q) for n,p in enumerate(parts) for q in parts[:n]),key=lambda t:t[0].envelope.distance(t[1].envelope))
  start,end=nearest_points(i,j)
  print('enllaç',round(start.distance(end),1),xy(start.coords[0]),xy(end.coords[0]))
  connect(*[[x/s,z/s] for x,z in [start.coords[0],end.coords[0]]])
join()
# Cercles de sala i sortides (funcions de joc fictícies fora dels portals del museu)
exits=[game(a[0]),game(a[-1])]+[lines[n][2][i] for n,i in [(10,-1),(8,-1),(6,-1),(45,-1),(39,-1),(47,-1)]]
for p in exits:areas.append(Point(p).buffer(1.7))
for i,j in [(12,1),(14,2),(27,1),(35,1),(44,3),(48,1),(19,2),(31,3),(5,2),(23,3)]:
 p=lines[i][2][min(j,len(lines[i][2])-1)]
 areas.append(Point(p).buffer(rnd.uniform(3.2,4.5),quad_segs=7))
 centers.append(p)
shape=unary_union(areas).simplify(.055,preserve_topology=True)
assert shape.geom_type=='Polygon',shape.geom_type
walls=[[xy(p) for p in ring.coords] for ring in [shape.exterior,*shape.interiors]]
# Oferta de dades derivades de Paris Data sota ODbL 1.0, separada del joc.
bundle=zipfile.ZipFile(here/'base.zip')
geo=lambda x,y:((x-2.3333)*73420*s,(48.8318-y)*111211*s)
streets=[]
for item in json.loads(bundle.read('eixos.geojson'))['features']:
 p=LineString([geo(*q) for q in item['geometry']['coordinates']]).simplify(.8)
 if p.intersects(box(*shape.bounds).buffer(300)): streets.append([xy(q) for q in p.coords])
labels=[('Av. René-Coty',-6,-30,75),('Rue de la Tombe-Issoire',154,8,-66),('Rue Dareau',168,146,-29),('Rue Hallé',-85,126,-11),('Rue du Couédic',-98,188,-3),('Rue Rémy-Dumoncel',-108,237,-3),('Rue d’Alembert',-43,245,-88),('Bd Saint-Jacques',117,-174,23),('Av. du Général Leclerc',-183,-72,-62),('Denfert-Rochereau',-135,-283,0),('Bd Raspail',-107,-409,74),('Av. Denfert-Rochereau',55,-422,-59),('Montparnasse',-281,-395,0),('Rue d’Alésia',-139,323,-4),('Petit-Montrouge',-175,420,0),('Rue du Moulin Vert',-302,452,0),('Montsouris',134,540,0),('Rue de la Tombe-Issoire',-52,559,-69)]
def save(f,data): (here.parent/'src'/f).write_text('export default '+json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf8')
save('surface.ts',dict(streets=streets,labels=[[n,*xy(game((x,y))),r] for n,x,y,r in labels]))
save('plan.ts',dict(scale=s,paths=lines,points=points,exits=list(map(xy,exits)),chambers=centers,walls=walls,length=round(unary_union([LineString(q[2]) for q in lines]).length)))
print(len(lines),len(walls),sum(map(len,walls)),shape.bounds)
for i,l in enumerate(lines):print(i,l[0],round(LineString(l[2]).length),xy(l[2][0]),xy(l[2][-1]))
