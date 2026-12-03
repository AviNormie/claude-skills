# uv run --no-project --with pillow python -I diff.py <og.png> <clone.png> <out.png>
# Prints the row bands (and x-range) where the two screenshots differ; writes an overlay with differences in red.
import sys
from PIL import Image, ImageChops
a=Image.open(sys.argv[1]).convert('RGB'); b=Image.open(sys.argv[2]).convert('RGB')
print('sizes',a.size,b.size)
h=min(a.height,b.height); a2=a.crop((0,0,a.width,h)); b2=b.crop((0,0,b.width,h))
d=ImageChops.difference(a2,b2).convert('L').point(lambda v:255 if v>40 else 0)
# rows with differences, grouped into bands
rows=[y for y in range(h) if d.crop((0,y,d.width,y+1)).getbbox()]
bands=[];
for y in rows:
    if bands and y-bands[-1][1]<=3: bands[-1][1]=y
    else: bands.append([y,y])
for s,e in bands:
    bb=d.crop((0,s,d.width,e+1)).getbbox(); print(f'rows {s}-{e} x {bb[0]}-{bb[2]}')
out=Image.blend(a2,Image.merge('RGB',(d,Image.new('L',d.size),Image.new('L',d.size))),0.5); out.save(sys.argv[3])
