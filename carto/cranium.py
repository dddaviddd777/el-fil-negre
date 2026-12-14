"""Sample the unmodified CC0 Blender skull STL in local physical coordinates.
Depth samples in half millimetres. This portable surface replaces the ~284 MiB source.
Usage: python carto/cranium.py path/to/skull.stl
"""
import sys,struct,base64
import numpy as np
from pathlib import Path
src=Path(sys.argv[1])
with src.open('rb') as f:
 f.seek(80)
 count=struct.unpack('<I',f.read(4))[0]
assert count==5956608 and src.stat().st_size==84+count*50
parts=np.memmap(src,mode='r',dtype='3f4,(3,3)f4,u2',offset=84,shape=(count,))['f1']
W,H=200,224
d=np.zeros(W*H,dtype='float32')
for i in range(0,count,190000):
 v=parts[i:i+190000].copy()
 p=np.vstack((v[:,0],v.mean(axis=1),(v[:,0]+v[:,1])*.5,(v[:,2]+v[:,1])*.5))
 col=np.rint((p[:,0]-2.3372)*1333+(W-1)/2).astype(int)
 row=np.rint((p[:,2]-.282)*1333).astype(int)
 valid=(row>=0)&(row<H)&(col>=0)&(col<W)
 np.maximum.at(d,(row*W+col)[valid],-p[valid,1]*2000-45)
d=d.reshape(H,W)
for j in range(3):
 n=np.stack([np.roll(d,(u,v),(0,1)) for u in (-1,0,1) for v in (-1,0,1) if u or v])
 t=(n>0).sum(axis=0)
 filt=(t>=4)&(d==0)
 d[filt]=(n.sum(axis=0)/np.maximum(1,t))[filt]
data=np.clip(d,0,255).astype('uint8')
out=Path(__file__).parent.parent/'src'/'relief.ts'
out.write_text('export default "'+base64.b64encode(data).decode()+'"\n')
for row in data[::-5]:
 print(''.join('  .:-=+*#@'[min(9,int(x)/26//1).__int__()] for x in row[::3]))
