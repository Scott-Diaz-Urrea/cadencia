import base64,io,json
from PIL import Image
from playwright.sync_api import sync_playwright
D='C:/Development/aplicaciones web/Cadencia/'
with sync_playwright() as p:
    g=p.chromium.launch(channel='msedge').new_page();g.goto('file:///'+D+'index.html');g.wait_for_function('F3.listo');g.evaluate('Promise.all(F3.espera)')
    ids=g.evaluate('EJ.map(e=>e.id)');L=[g.evaluate("i=>F3.mini(porId[i],512)",i) for i in ids]
C=9;T=256;o=Image.new('RGBA',(C*T,-(-len(ids)//C)*T))
for i,u in enumerate(L):
    a=Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA').resize((T,T),Image.LANCZOS);o.paste(a,(i%C*T,i//C*T))
o.save(D+'minis.webp',quality=82,method=6)
s=open(D+'app.js',encoding='utf8').read()
import re
s=re.sub(r"const HOJA=.*","const HOJA="+json.dumps(' '.join(ids))+".split(' ');",s)
open(D+'app.js','w',encoding='utf8',newline='').write(s)
