import json,glob,sys,html
sys.path.insert(0,'tools/postcards')
from scenes import S
from scenes2 import S2
from scenes3 import S3
from scenes4 import S4,TH
S={**S,**S2,**S3,**S4}
LBL={'alaska-cruise':'Alaska','anaheim':'Anaheim','banff':'Banff','bend':'Bend','big-island':'Big Island','caribbean-cruise':'Caribbean','chicago':'Chicago','coeur-d-alene':"Coeur d'Alene",'costa-rica':'Costa Rica','estes-park':'Estes Park','flathead-glacier':'Glacier','grand-canyon-sedona':'Grand Canyon','lake-tahoe':'Lake Tahoe','london':'London','los-cabos':'Los Cabos','mammoth':'Mammoth','maui':'Maui','mexican-riviera':'Mexican Riviera','mexico-city':'Mexico City','montreal-quebec':'Québec','napa-sonoma':'Napa','new-orleans':'New Orleans','new-york':'New York','oahu':'Oahu','oregon-coast':'Oregon Coast','orlando':'Orlando','park-city':'Park City','pch':'Highway 1','san-diego':'San Diego','santa-cruz-monterey':'Monterey Bay','tokyo':'Tokyo','vancouver-victoria':'Vancouver','washington-dc':'Washington','whistler':'Whistler','yellowstone':'Yellowstone','zion-bryce':'Zion','paris':'Paris','amsterdam':'Amsterdam','berlin':'Berlin','rome':'Rome','florence':'Florence','venice':'Venice','barcelona':'Barcelona','madrid':'Madrid','lisbon':'Lisbon','vienna':'Vienna','prague':'Prague','athens':'Athens','ireland':'Ireland','scotland':'Scotland','maine-nova-scotia':'Maine','bali':'Bali','new-zealand':'New Zealand','great-barrier-reef':'Great Barrier Reef','tofino':'Tofino','okanagan':'Okanagan','south-africa-safari':'South Africa','east-africa-safari':'Kenya & Tanzania','galapagos':'Galápagos','montevideo':'Uruguay','santiago':'Chile','jamaica':'Jamaica','twin-farms':'Vermont','maldives':'Maldives','thailand':'Thailand'}
COL=['#e63946','#f77f00','#3a86ff','#8338ec','#06a77d','#d62828','#ff006e']
out='pc'
for i,(slug,f) in enumerate(sorted(S.items())):
    defs='';body=''
    for part in f():
        if isinstance(part,tuple) and part and isinstance(part[0],tuple):
            defs+=part[0][1];body+=part[1]
        else:body+=part
    name=html.escape(LBL[slug]);n=len(LBL[slug]);fs=56 if n<=8 else 46 if n<=11 else 38 if n<=14 else 32
    c=COL[i%len(COL)]
    svg=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420" role="img" aria-label="Postcard: {name}">
<defs>{defs}<clipPath id="cl"><rect x="20" y="20" width="600" height="380" rx="6"/></clipPath></defs>
<rect width="640" height="420" rx="14" fill="#fffaf0"/>
<g clip-path="url(#cl)"><g transform="translate(20 20)">{body}</g></g>
<g transform="translate(36 318)"><text x="4" y="24" font-family="Georgia,serif" font-style="italic" font-size="22" fill="#fff" stroke="#3d2c1e" stroke-width="4" paint-order="stroke">Greetings from</text>
<text x="0" y="{24+fs*0.95:.0f}" font-family="'Arial Black',Impact,'Helvetica Neue',Arial,sans-serif" font-weight="900" font-size="{fs}" letter-spacing="1" fill="{c}" stroke="#fff" stroke-width="7" paint-order="stroke">{html.escape(LBL[slug].upper())}</text></g>
<g transform="translate(548 36)"><rect width="58" height="70" fill="#fff" stroke="#c9b79c" stroke-dasharray="4 3" stroke-width="2"/><rect x="6" y="6" width="46" height="58" fill="{c}" opacity=".85"/><circle cx="29" cy="30" r="13" fill="#fffaf0" opacity=".9"/></g>
<g fill="none" stroke="#3d2c1e" stroke-width="1.6" opacity=".45"><circle cx="540" cy="102" r="26"/><path d="M500 92 q15 -8 30 0 t30 0 t30 0 M500 104 q15 -8 30 0 t30 0 t30 0"/></g>
</svg>'''
    open(f'{out}/{slug}.svg','w').write(svg)
print(len(S))

# theme backgrounds: same frame, no name (the page writes "Greetings from <place>" on top)
for i,(t,f) in enumerate(sorted(TH.items())):
    defs='';body=''
    for part in f():
        if isinstance(part,tuple) and part and isinstance(part[0],tuple):defs+=part[0][1];body+=part[1]
        else:body+=part
    open(f'{out}/t-{t}.svg','w').write(f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420" role="img" aria-label="Postcard">
<defs>{defs}<clipPath id="cl"><rect x="20" y="20" width="600" height="380" rx="6"/></clipPath></defs>
<rect width="640" height="420" rx="14" fill="#fffaf0"/>
<g clip-path="url(#cl)"><g transform="translate(20 20)">{body}</g></g>
<g transform="translate(548 36)"><rect width="58" height="70" fill="#fff" stroke="#c9b79c" stroke-dasharray="4 3" stroke-width="2"/><rect x="6" y="6" width="46" height="58" fill="{COL[i%len(COL)]}" opacity=".85"/><circle cx="29" cy="30" r="13" fill="#fffaf0" opacity=".9"/></g>
<g fill="none" stroke="#3d2c1e" stroke-width="1.6" opacity=".45"><circle cx="540" cy="102" r="26"/><path d="M500 92 q15 -8 30 0 t30 0 t30 0 M500 104 q15 -8 30 0 t30 0 t30 0"/></g>
</svg>''')
print('themes',len(TH))
