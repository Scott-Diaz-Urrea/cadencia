import base64,io,json
from PIL import Image
from playwright.sync_api import sync_playwright
D='C:/Development/aplicaciones web/Cadencia/'
with sync_playwright() as p:
    g=p.chromium.launch(channel='msedge').new_page();g.goto('file:///'+D+'index.html');g.wait_for_function('F3.listo')
    ids=g.evaluate('EJ.map(e=>e.id)');L=[g.evaluate("i=>F3.mini(porId[i],512)",i) for i in ids]
C=9;T=256;o=Image.new('RGBA',(C*T,-(-len(ids)//C)*T))
for i,u in enumerate(L):
    a=Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA').resize((T,T),Image.LANCZOS);o.paste(a,(i%C*T,i//C*T))
o.save(D+'minis.webp',quality=82,method=6)
s=open(D+'app.js',encoding='utf8').read()
import re
s=re.sub(r"// Miniaturas ya dibujadas.*\n.*\n","",s)
lista="// Miniaturas ya dibujadas en minis.webp, en este orden (9 por fila); lo que no está se dibuja al momento\nconst HOJA="+json.dumps(' '.join(ids))+".split(' ');\n"
s=s.replace("const mini=e=>",lista+"const mini=e=>",1) if 'const HOJA=' not in s else s
old="const mini=e=>`<span class=\"mini\" data-m=\"${e.id}\" aria-hidden=\"true\"></span>`;"
if old in s:
    s=s.replace(old,"const mini=e=>{const i=HOJA.indexOf(e.id);return i<0?`<span class=\"mini\" data-m=\"${e.id}\" aria-hidden=\"true\"></span>`:`<span class=\"mini\" aria-hidden=\"true\"><i style=\"background-position:${i%9*12.5}% ${Math.floor(i/9)*100/(Math.ceil(HOJA.length/9)-1)}%\"></i></span>`};")
open(D+'app.js','w',encoding='utf8').write(s)
h=open(D+'index.html',encoding='utf8').read()
if '.mini i{' not in h:h=h.replace(".mini img.f{",".mini i{width:100%;height:100%;background:url(minis.webp) 0 0/900% auto}.mini img.f{")
open(D+'index.html','w',encoding='utf8').write(h)
w=open(D+'sw.js',encoding='utf8').read().replace('cadencia-3','cadencia-4').replace("'persona.js',","'minis.webp','persona.js',") if 'minis.webp' not in open(D+'sw.js',encoding='utf8').read() else open(D+'sw.js',encoding='utf8').read()
open(D+'sw.js','w',encoding='utf8').write(w)
