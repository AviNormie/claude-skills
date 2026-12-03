# uv run --no-project --with pillow python -I crop.py <og.png> <clone.png> x0 y0 x1 y1 <out.png>
# Stacks the same crop of both screenshots (OG on top) for a close look at one band from diff.py.
import sys
from PIL import Image
a=Image.open(sys.argv[1]); b=Image.open(sys.argv[2]); x0,y0,x1,y1=map(int,sys.argv[3:7])
w=x1-x0; h=y1-y0; out=Image.new('RGB',(w,h*2+6),'red'); out.paste(a.crop((x0,y0,x1,y1)),(0,0)); out.paste(b.crop((x0,y0,x1,y1)),(0,h+6)); out.save(sys.argv[7])
