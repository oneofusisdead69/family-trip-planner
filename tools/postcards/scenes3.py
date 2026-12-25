from scenes2 import *
def tortoise(x,y,s=1):
    return f'<g transform="translate({x} {y}) scale({s})"><ellipse cx="0" cy="-26" rx="46" ry="30" fill="#6b5d3f"/>{"".join(f"<path d=\"M{-30+i*20} -40 l10 -8 l10 8 l-10 8z\" fill=\"#857552\"/>" for i in range(4))}<path d="M40 -20 Q62 -40 72 -30 Q76 -22 66 -16 Q56 -14 44 -10Z" fill="#8a7a5c"/><circle cx="66" cy="-28" r="2" fill="#222"/><rect x="-34" y="-6" width="12" height="14" rx="4" fill="#8a7a5c"/><rect x="20" y="-6" width="12" height="14" rx="4" fill="#8a7a5c"/></g>'
def booby(x,y):
    return f'<g transform="translate({x} {y})"><ellipse cx="0" cy="-22" rx="10" ry="16" fill="#fff"/><ellipse cx="0" cy="-22" rx="10" ry="16" fill="none" stroke="#6b5d3f" stroke-width="3" stroke-dasharray="20 60"/><circle cx="2" cy="-42" r="7" fill="#f8f9fa"/><path d="M8 -42 L22 -38 L8 -38Z" fill="#7aa5c2"/><path d="M-6 -6 l-8 6 h12z M4 -6 l-2 6 h12z" fill="#2ec4f1"/></g>'
def casapueblo(x,base):
    o=''
    for i,(dx,w,h) in enumerate(((-90,70,60),(-40,80,100),(20,70,80),(70,60,55),(-10,40,130))):
        o+=f'<path d="M{x+dx} {base} V{base-h+14} Q{x+dx} {base-h} {x+dx+w/2} {base-h} Q{x+dx+w} {base-h} {x+dx+w} {base-h+14} V{base}Z" fill="#fbfbf2"/>'
        o+=''.join(f'<rect x="{x+dx+8+k*16}" y="{base-h+22}" width="7" height="10" rx="3" fill="#8ecae6"/>' for k in range(int((w-10)//16)))
    return o
def costanera(x,base):
    return f'<path d="M{x-20} {base} L{x-14} {base-240} L{x+14} {base-240} L{x+20} {base}Z" fill="#5c677d"/><path d="M{x-14} {base-240} L{x-10} {base-262} L{x+10} {base-262} L{x+14} {base-240}" stroke="#5c677d" stroke-width="2" fill="none"/>'+''.join(f'<line x1="{x-17}" y1="{base-20-i*24}" x2="{x+17}" y2="{base-20-i*24}" stroke="#8ecae6" stroke-width="1.5" opacity=".6"/>' for i in range(10))
def waterfall(x,top,base):
    return f'<path d="M{x-120} {base} L{x-110} {top+30} Q{x-60} {top} {x-30} {top+20} L{x+30} {top+20} Q{x+60} {top} {x+110} {top+30} L{x+120} {base}Z" fill="#2d6a4f"/><path d="M{x-30} {top+20} L{x+30} {top+20} L{x+44} {base} L{x-44} {base}Z" fill="#caf0f8"/>'+''.join(f'<path d="M{x-24+k*12} {top+24} L{x-30+k*15} {base}" stroke="#fff" stroke-width="3" opacity=".7"/>' for k in range(5))+f'<ellipse cx="{x}" cy="{base}" rx="70" ry="12" fill="#fff" opacity=".85"/>'
def barn(x,base):
    return f'<rect x="{x-50}" y="{base-60}" width="100" height="60" fill="#9b2226"/><path d="M{x-58} {base-60} L{x-40} {base-92} L{x+40} {base-92} L{x+58} {base-60}Z" fill="#5c1a1b"/><rect x="{x-14}" y="{base-40}" width="28" height="40" fill="#f8f9fa"/><path d="M{x-14} {base-40} L{x+14} {base} M{x+14} {base-40} L{x-14} {base}" stroke="#9b2226" stroke-width="3"/><rect x="{x-8}" y="{base-80}" width="16" height="12" fill="#f8f9fa"/>'
def foliage(x0,x1,base,seed=3):
    rnd=random.Random(seed);return ''.join(f'<ellipse cx="{x0+(x1-x0)*i/24+rnd.randint(-8,8):.0f}" cy="{base-rnd.randint(10,40)}" rx="{rnd.randint(18,30)}" ry="{rnd.randint(20,34)}" fill="{rnd.choice(["#e85d04","#f48c06","#dc2f02","#ffba08","#9d0208","#6a994e"])}"/>' for i in range(25))
def covered_bridge(x,y):
    return f'<rect x="{x-80}" y="{y-36}" width="160" height="36" fill="#9b2226"/><path d="M{x-88} {y-36} L{x} {y-62} L{x+88} {y-36}Z" fill="#3d2b1f"/><rect x="{x-60}" y="{y-26}" width="120" height="20" fill="#2b1a12"/>'
S3={}
def s3(f):S3[f.__name__.replace('_','-')]=f;return f
@s3
def galapagos():return [sky('#90e0ef','#caf0f8'),sun(470,80,30),volcano(140,220,170,80,'#495057',False,False),sea(220,'#00b4d8','#0077b6'),ship(420,250,.6,'#fff','#023e8a','#e63946'),f'<path d="M0 300 Q200 280 600 310 L600 380 L0 380Z" fill="#3d3a35"/>',tortoise(170,352,1.2),booby(470,320),booby(510,326)]
@s3
def montevideo():return [sky('#ffcad4','#ffe5d9','#bde0fe'),sun(110,120,34,'#ff9f1c'),sea(240,'#48cae4','#0077b6'),f'<path d="M260 380 L260 250 Q400 200 600 210 L600 380Z" fill="#6c757d"/>',casapueblo(430,250),sand('M0 300 Q200 280 400 320 L400 380 L0 380Z'),sailboat(150,270,.7)]
@s3
def santiago():return [sky('#ffb4a2','#ffcdb2','#e5989b'),mountains([(110,90),(300,60),(480,80)],260,'#6d597a','#fff',.35),skyline(0,600,320,'#3d405b',9,30,110),costanera(430,320),f'<rect y="320" width="600" height="60" fill="#588157"/>',vines(330,'#6a994e')]
@s3
def jamaica():return [sky('#ffbe0b','#ffe8a3','#90e0ef'),sun(460,90,34,'#fb8500'),waterfall(170,90,280),sea(250,'#00b4d8','#0077b6'),sand('M240 380 Q380 270 600 280 L600 380Z'),palm(520,350,140,-12),palm(440,360,110,10),f'<g transform="translate(540 40)"><rect width="40" height="8" fill="#009b3a"/><rect y="8" width="40" height="8" fill="#fed100"/><rect y="16" width="40" height="8" fill="#000"/></g>']
@s3
def twin_farms():return [sky('#bde0fe','#e2eafc'),hills(170,'#bc6c25',2,30),foliage(0,600,230,4),hills(260,'#a3b18a',5,14),barn(420,280),covered_bridge(150,320),f'<rect y="320" width="600" height="60" fill="#48cae4" opacity=".7"/>',foliage(0,600,380,9)]
