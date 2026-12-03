# python3 -I tree.py <body.html> <max-depth> — outline of an HTML file: tag .classes #id per level.
import sys,re
from html.parser import HTMLParser
VOID={'input','img','br','hr','meta','link','script'}
class P(HTMLParser):
    def __init__(s,maxd): super().__init__(); s.d=0; s.maxd=maxd
    def handle_starttag(s,t,a):
        a=dict(a)
        if s.d<=s.maxd and t not in ('option','td','th','tr','p','span','i','a','thead','tbody'):
            print('  '*s.d+t+(' .'+a['class'].replace(' ','.') if a.get('class') else '')+(' #'+a['id'] if a.get('id') else ''))
        if t not in VOID: s.d+=1
    def handle_endtag(s,t):
        if t not in VOID: s.d-=1
P(int(sys.argv[2])).feed(open(sys.argv[1]).read().replace('<script/>',''))
