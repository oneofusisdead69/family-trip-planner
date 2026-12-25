from el import *
def castle(x,base,c='#f1e3f3',roof='#5e60ce',s=1):
    o=f'<g transform="translate({x} {base}) scale({s})">'
    for tx,tw,th in ((-70,22,90),(48,22,90),(-38,24,130),(14,24,130),(-12,24,170)):
        o+=f'<rect x="{tx}" y="{-th}" width="{tw}" height="{th}" fill="{c}"/><path d="M{tx-4} {-th} L{tx+tw/2} {-th-38} L{tx+tw+4} {-th}Z" fill="{roof}"/><rect x="{tx+tw/2-3}" y="{-th+18}" width="6" height="12" rx="3" fill="{roof}" opacity=".7"/>'
    o+=f'<rect x="-60" y="-70" width="120" height="70" fill="{c}"/><path d="M-12 0 v-26 a12 12 0 0 1 24 0 v26Z" fill="{roof}" opacity=".8"/>'
    o+=''.join(f'<rect x="{-60+i*15}" y="-78" width="9" height="8" fill="{c}"/>' for i in range(8))
    return o+'</g>'
def coaster(x0,x1,base,c='#e63946'):
    d=f'M{x0} {base-30} C{x0+60} {base-170} {x0+110} {base-170} {x0+150} {base-60} S{x0+250} {base-140} {x1} {base-50}'
    o=f'<path d="{d}" stroke="{c}" stroke-width="6" fill="none"/>'
    for i in range(0,x1-x0,22):o+=f'<line x1="{x0+i}" y1="{base}" x2="{x0+i}" y2="{base-40}" stroke="{c}" stroke-width="2" opacity=".6"/>'
    return o
def ferris(x,y,r=70,c='#e63946'):
    o=f'<circle cx="{x}" cy="{y}" r="{r}" stroke="{c}" stroke-width="5" fill="none"/>'
    for k in range(10):
        a=math.radians(k*36);ex,ey=x+math.cos(a)*r,y+math.sin(a)*r
        o+=f'<line x1="{x}" y1="{y}" x2="{ex:.0f}" y2="{ey:.0f}" stroke="{c}" stroke-width="2"/><rect x="{ex-7:.0f}" y="{ey:.0f}" width="14" height="11" rx="3" fill="#ffd166"/>'
    return o+f'<path d="M{x-40} {y+r+40} L{x} {y} L{x+40} {y+r+40}" stroke="{c}" stroke-width="5" fill="none"/>'
def lighthouse(x,base,h=110):
    o=f'<path d="M{x-14} {base} L{x-9} {base-h} L{x+9} {base-h} L{x+14} {base}Z" fill="#fff"/>'
    for i in range(1,4):o+=f'<path d="M{x-14+i*1.3} {base-h*i/4+6} L{x+14-i*1.3} {base-h*i/4+6} L{x+14-i*1.3-.5} {base-h*i/4-8} L{x-14+i*1.3+.5} {base-h*i/4-8}Z" fill="#d62828"/>'
    return o+f'<rect x="{x-11}" y="{base-h-20}" width="22" height="20" fill="#ffd166"/><path d="M{x-14} {base-h-20} L{x} {base-h-36} L{x+14} {base-h-20}Z" fill="#d62828"/><path d="M{x+11} {base-h-10} L{x+120} {base-h-40} L{x+120} {base-h+20}Z" fill="#ffd166" opacity=".25"/>'
def gondola(x0,y0,x1,y1,c='#d62828'):
    o=f'<line x1="{x0}" y1="{y0}" x2="{x1}" y2="{y1}" stroke="#333" stroke-width="2"/>'
    for t in (.3,.62):
        x=x0+(x1-x0)*t;y=y0+(y1-y0)*t;o+=f'<line x1="{x}" y1="{y}" x2="{x}" y2="{y+14}" stroke="#333" stroke-width="2"/><rect x="{x-11}" y="{y+14}" width="22" height="18" rx="4" fill="{c}"/><rect x="{x-7}" y="{y+18}" width="14" height="6" fill="#cde"/>'
    return o
def skier(x,y,c='#e63946'):
    return f'<g transform="translate({x} {y}) rotate(-18)"><circle cx="0" cy="-30" r="5" fill="#222"/><path d="M-2 -25 L4 -10 L-6 0 M4 -10 L12 0 M-2 -22 L-14 -14 M0 -22 L12 -26" stroke="{c}" stroke-width="5" stroke-linecap="round" fill="none"/><line x1="-22" y1="3" x2="22" y2="3" stroke="#222" stroke-width="2.5"/><line x1="-14" y1="-14" x2="-20" y2="4" stroke="#555" stroke-width="1.5"/></g>'
def obelisk(x,base,h=170,c='#f8f9fa'):
    return f'<path d="M{x-9} {base} L{x-6} {base-h} L{x} {base-h-14} L{x+6} {base-h} L{x+9} {base}Z" fill="{c}"/>'
def dome(x,base,c='#f8f9fa'):
    return f'''<rect x="{x-110}" y="{base-40}" width="220" height="40" fill="{c}"/>{''.join(f'<rect x="{x-100+i*13}" y="{base-38}" width="5" height="34" fill="#cfd8dc"/>' for i in range(16))}
<rect x="{x-40}" y="{base-70}" width="80" height="30" fill="{c}"/><path d="M{x-38} {base-70} A38 42 0 0 1 {x+38} {base-70}Z" fill="{c}"/><rect x="{x-5}" y="{base-128}" width="10" height="18" fill="{c}"/><circle cx="{x}" cy="{base-132}" r="4" fill="{c}"/>'''
def bigben(x,base,c='#c9a66b'):
    return f'<rect x="{x-16}" y="{base-170}" width="32" height="170" fill="{c}"/><rect x="{x-20}" y="{base-176}" width="40" height="12" fill="{c}"/><circle cx="{x}" cy="{base-150}" r="11" fill="#fdf6e3" stroke="#6b4f2a" stroke-width="2"/><path d="M{x} {base-150} l0 -7 M{x} {base-150} l5 2" stroke="#222" stroke-width="1.5"/><path d="M{x-16} {base-176} L{x} {base-215} L{x+16} {base-176}Z" fill="#7a6a4f"/>'+''.join(f'<rect x="{x-10}" y="{base-125+i*22}" width="20" height="12" fill="#a1824a"/>' for i in range(5))
def bus(x,y):
    return f'<g transform="translate({x} {y})"><rect x="0" y="-52" width="92" height="52" rx="6" fill="#d62828"/><rect x="0" y="-27" width="92" height="3" fill="#8d0801"/>{"".join(f"<rect x=\"{6+i*21}\" y=\"-48\" width=\"16\" height=\"14\" fill=\"#cde\"/><rect x=\"{6+i*21}\" y=\"-21\" width=\"16\" height=\"12\" fill=\"#cde\"/>" for i in range(4))}<circle cx="20" cy="0" r="7" fill="#222"/><circle cx="72" cy="0" r="7" fill="#222"/></g>'
def tower_tokyo(x,base,c='#e63946'):
    o=f'<path d="M{x-48} {base} L{x-6} {base-200} L{x+6} {base-200} L{x+48} {base}" stroke="{c}" stroke-width="6" fill="none"/>'
    for i in range(1,9):
        y=base-i*22;w=48*(1-i*22/200)
        o+=f'<line x1="{x-w}" y1="{y}" x2="{x+w}" y2="{y}" stroke="{c if i%2 else "#fff"}" stroke-width="3"/>'
    return o+f'<rect x="{x-24}" y="{base-95}" width="48" height="9" fill="{c}"/><rect x="{x-14}" y="{base-160}" width="28" height="7" fill="#fff"/><line x1="{x}" y1="{base-200}" x2="{x}" y2="{base-235}" stroke="{c}" stroke-width="3"/>'
def blossoms(x,y,seed=5,n=26):
    rnd=random.Random(seed);o=f'<path d="M{x} {y+80} Q{x+10} {y+30} {x-30} {y}" stroke="#5c3d2e" stroke-width="7" fill="none"/>'
    return o+''.join(f'<circle cx="{x-30+rnd.uniform(-60,60):.0f}" cy="{y+rnd.uniform(-35,30):.0f}" r="{rnd.uniform(8,16):.0f}" fill="{rnd.choice(["#ffafcc","#ffc8dd","#f9a8d4"])}" opacity=".9"/>' for _ in range(n))
def frontenac(x,base,c='#a4553b',roof='#2a6f4e'):
    o=f'<g transform="translate({x} {base})"><rect x="-120" y="-60" width="240" height="60" fill="{c}"/>'
    for tx,tw,th in ((-120,40,90),(80,40,90),(-25,50,150),(-75,34,110),(41,34,110)):
        o+=f'<rect x="{tx}" y="{-th}" width="{tw}" height="{th}" fill="{c}"/><path d="M{tx-3} {-th} L{tx+tw/2} {-th-34-tw*.5} L{tx+tw+3} {-th}Z" fill="{roof}"/>'
        o+=''.join(f'<rect x="{tx+5+j*10}" y="{-th+12+k*16}" width="5" height="8" fill="#ffe8a3"/>' for j in range(int((tw-6)//10)) for k in range(int(th//16)-1))
    return o+'</g>'
def angel(x,base):
    return f'<rect x="{x-30}" y="{base-30}" width="60" height="30" fill="#e9d8a6"/><rect x="{x-9}" y="{base-190}" width="18" height="160" fill="#f1e3c3"/><rect x="{x-14}" y="{base-195}" width="28" height="8" fill="#e9d8a6"/><g fill="#ffb703"><path d="M{x} {base-235} l-6 40 h12z"/><path d="M{x} {base-222} q-26 -12 -30 -28 q14 10 30 14z"/><path d="M{x} {base-222} q26 -12 30 -28 q-14 10 -30 14z"/><circle cx="{x}" cy="{base-238}" r="5"/></g>'
def papel(y,cols=('#e63946','#ffb703','#2a9d8f','#8338ec','#fb5607')):
    o=f'<path d="M0 {y} Q300 {y+26} 600 {y}" stroke="#333" stroke-width="1.5" fill="none"/>'
    for i in range(12):
        x=10+i*50;yy=y+26*(1-((x-300)/300)**2)*.9
        o+=f'<path d="M{x} {yy} h40 v34 l-5 -5 l-5 5 l-5 -5 l-5 5 l-5 -5 l-5 5 l-5 -5 l-5 5Z" fill="{cols[i%5]}" opacity=".9"/>'
    return o
def balcony(x0,x1,base):
    o=f'<rect x="{x0}" y="{base-200}" width="{x1-x0}" height="200" fill="#f4a261"/>'
    for i in range(int((x1-x0)//60)):
        xx=x0+12+i*60;o+=f'<rect x="{xx}" y="{base-180}" width="34" height="58" fill="#264653"/><rect x="{xx}" y="{base-90}" width="34" height="70" fill="#264653"/>'
    for fy in (base-118,base-18):
        o+=f'<rect x="{x0-6}" y="{fy}" width="{x1-x0+12}" height="5" fill="#222"/>'+''.join(f'<line x1="{x0+k*8}" y1="{fy}" x2="{x0+k*8}" y2="{fy-26}" stroke="#222" stroke-width="2"/>' for k in range(int((x1-x0)//8)+1))+f'<rect x="{x0-6}" y="{fy-28}" width="{x1-x0+12}" height="3" fill="#222"/>'
    return o+''.join(f'<circle cx="{x0+20+k*30}" cy="{base-150}" r="6" fill="#e63946"/>' for k in range(int((x1-x0)//30)))
def trumpet(x,y):
    return f'<g transform="translate({x} {y}) rotate(-20)" fill="#ffb703"><rect x="0" y="-4" width="90" height="8" rx="3"/><path d="M90 -4 L130 -22 L130 22 L90 4Z"/><rect x="25" y="-14" width="6" height="10"/><rect x="38" y="-14" width="6" height="10"/><rect x="51" y="-14" width="6" height="10"/></g>'
def vines(y0,c='#6a994e'):
    o=''
    for i in range(8):
        yy=y0+i*24;o+=f'<path d="M-20 {yy} Q300 {yy-40+i*6} 620 {yy+10}" stroke="{c}" stroke-width="{6+i}" stroke-dasharray="{3+i} {5+i}" fill="none" opacity=".95"/>'
    return o
def arch(x,base,c='#a8754f',s=1):
    return f'<g transform="translate({x} {base}) scale({s})"><path d="M-70 0 C-75 -60 -60 -120 -25 -150 C-5 -165 20 -160 30 -130 C40 -100 45 -50 60 0 L35 0 C25 -40 15 -85 0 -95 C-20 -100 -35 -60 -42 0Z" fill="{c}"/><path d="M-25 -150 C-5 -165 20 -160 30 -130" stroke="#7b4f33" stroke-width="5" fill="none"/></g>'
def haystack(x,base,c='#5b4636'):
    return f'<path d="M{x-90} {base} C{x-80} {base-60} {x-55} {base-150} {x-10} {base-160} C{x+35} {base-150} {x+60} {base-80} {x+90} {base}Z" fill="{c}"/><path d="M{x-25} {base-150} q15 -14 30 0" stroke="#fff" stroke-width="5" fill="none" opacity=".7"/>'
def bridge(x0,x1,y,c='#e9e2d0'):
    m=(x0+x1)/2;o=f'<rect x="{x0}" y="{y}" width="{x1-x0}" height="12" fill="{c}"/><path d="M{x0+30} {y+90} Q{m} {y-40} {x1-30} {y+90}" stroke="{c}" stroke-width="12" fill="none"/>'
    for i in range(1,12):
        xx=x0+(x1-x0)*i/12;o+=f'<line x1="{xx}" y1="{y+10}" x2="{xx}" y2="{y+90}" stroke="{c}" stroke-width="4"/>'
    return o
def canyon(base):
    o=''
    for i,(y,c) in enumerate(((150,'#d68c45'),(185,'#c4663a'),(220,'#a8442a'),(260,'#8c2f1d'))):
        rnd=random.Random(i+9);d=f'M0 {H} L0 {y}';x=0
        while x<W:
            w=rnd.randint(40,90);d+=f' L{x+8} {y-rnd.randint(10,40)} L{x+w-8} {y-rnd.randint(10,40)} L{x+w} {y}';x+=w
        o+=f'<path d="{d} L{W} {H}Z" fill="{c}"/>'
    return o
def hoodoos(x0,n,base,c='#e07a3f',seed=4):
    rnd=random.Random(seed);o=''
    for i in range(n):
        x=x0+i*28+rnd.randint(-5,5);h=rnd.randint(60,130)
        w=rnd.randint(9,14);o+=f'<path d="M{x-w} {base} L{x-w+2} {base-h*.45} Q{x-w-3} {base-h*.6} {x-w+3} {base-h*.75} L{x-w+4} {base-h} Q{x} {base-h-16} {x+w-4} {base-h} L{x+w-3} {base-h*.75} Q{x+w+3} {base-h*.6} {x+w-2} {base-h*.45} L{x+w} {base}Z" fill="{c}"/><path d="M{x-w+2} {base-h*.45} H{x+w-2} M{x-w+3} {base-h*.75} H{x+w-3}" stroke="#f4e1c1" stroke-width="3" opacity=".7"/>'
    return o
def cactus(x,base,h=80,c='#2d6a4f'):
    return f'<path d="M{x-8} {base} V{base-h} a8 8 0 0 1 16 0 V{base}Z M{x-8} {base-h*.45} H{x-22} a7 7 0 0 1 -7 -7 V{base-h*.75} a6 6 0 0 1 12 0 V{base-h*.58} H{x-8} M{x+8} {base-h*.6} H{x+20} V{base-h*.85} a6 6 0 0 1 12 0 V{base-h*.6} a8 8 0 0 1 -8 8 H{x+8}" fill="{c}"/>'
def geyser(x,base):
    rnd=random.Random(7);return ''.join(f'<circle cx="{x+rnd.uniform(-18,18)*(1+k/6):.0f}" cy="{base-k*14}" r="{10+k*1.6:.0f}" fill="#fff" opacity="{.95-k*.05:.2f}"/>' for k in range(14))
def bison(x,y,s=1,c='#3d2b1f'):
    return f'<g transform="translate({x} {y}) scale({s})" fill="{c}"><path d="M-40 0 C-42 -22 -30 -40 -8 -42 C10 -44 25 -36 32 -24 C40 -24 44 -14 42 -4 L38 0 L34 -6 L30 0 L22 0 L20 -10 L-20 -10 L-22 0 L-30 0 L-31 -8 L-36 0Z"/><path d="M32 -24 C38 -34 46 -30 44 -22"/></g>'
def toucan(x,y,s=1):
    return f'<g transform="translate({x} {y}) scale({s})"><ellipse cx="0" cy="0" rx="14" ry="22" fill="#111"/><circle cx="2" cy="-14" r="10" fill="#111"/><ellipse cx="3" cy="-8" rx="7" ry="8" fill="#ffd166"/><path d="M10 -18 C30 -22 40 -14 42 -8 C30 -8 18 -8 10 -10Z" fill="#fb8500"/><circle cx="6" cy="-16" r="2" fill="#fff"/><path d="M-6 20 L-10 36 L2 22Z" fill="#111"/></g>'
def whale_tail(x,y,c='#22333b'):
    return f'<path d="M{x} {y} C{x-4} {y-20} {x-6} {y-30} {x-28} {y-44} C{x-12} {y-42} {x-4} {y-36} {x} {y-30} C{x+4} {y-36} {x+12} {y-42} {x+28} {y-44} C{x+6} {y-30} {x+4} {y-20} {x} {y}Z" fill="{c}"/>'
def surfboards(x,base):
    return ''.join(f'<ellipse cx="{x+i*24}" cy="{base-60}" rx="10" ry="60" fill="{c}" transform="rotate({-8+i*8} {x+i*24} {base})"/>' for i,c in enumerate(('#ff6b6b','#ffd166','#4cc9f0')))
def diamondhead(x,base,c='#6b8f71'):
    return f'<path d="M{x-200} {base} C{x-150} {base-30} {x-110} {base-60} {x-60} {base-100} L{x-30} {base-118} C{x} {base-105} {x+40} {base-90} {x+80} {base-70} C{x+140} {base-40} {x+190} {base-15} {x+240} {base}Z" fill="{c}"/><path d="M{x-60} {base-100} L{x-30} {base-118} L{x-10} {base-90} L{x-40} {base-70}Z" fill="#4f6d55"/>'
def volcano(x,base,w=220,h=170,c='#5f4b3a',lava=False,smoke=True):
    o=f'<path d="M{x-w} {base} L{x-24} {base-h} L{x+24} {base-h} L{x+w} {base}Z" fill="{c}"/>'
    if lava:o+=f'<path d="M{x-20} {base-h} q6 40 -10 80 q-8 30 4 70 l10 0 q-10 -40 2 -70 q14 -40 14 -80Z" fill="#f77f00"/><ellipse cx="{x}" cy="{base-h}" rx="26" ry="8" fill="#fcbf49"/>'
    if smoke:o+=''.join(f'<circle cx="{x+k*9}" cy="{base-h-12-k*16}" r="{9+k*3}" fill="#adb5bd" opacity="{.75-k*.1:.2f}"/>' for k in range(6))
    return o
def glacier(x0,x1,base):
    return f'<path d="M{x0} {base} L{x0+30} {base-60} L{x0+70} {base-48} L{x0+110} {base-90} L{x1-60} {base-70} L{x1} {base}Z" fill="#e0fbfc"/><path d="M{x0+30} {base-60} L{x0+40} {base} M{x0+110} {base-90} L{x0+105} {base} M{x1-60} {base-70} L{x1-70} {base}" stroke="#98c1d9" stroke-width="3"/>'
def canoe(x,y,c='#e63946'):
    return f'<path d="M{x-40} {y} Q{x} {y+14} {x+40} {y} Q{x} {y+5} {x-40} {y}Z" fill="{c}"/><line x1="{x+12}" y1="{y-26}" x2="{x+26}" y2="{y+10}" stroke="#7f5539" stroke-width="3"/>'
def seaplane(x,y):
    return f'<g transform="translate({x} {y})" fill="#f8f9fa"><ellipse cx="0" cy="0" rx="36" ry="7"/><rect x="-10" y="-12" width="44" height="4" rx="2"/><path d="M-36 -2 L-46 -16 L-38 -16 L-28 -4Z"/><line x1="-14" y1="6" x2="-14" y2="14" stroke="#f8f9fa" stroke-width="2"/><line x1="16" y1="6" x2="16" y2="14" stroke="#f8f9fa" stroke-width="2"/><rect x="-26" y="14" width="56" height="4" rx="2"/></g>'
def lift(x0,y0,x1,y1):
    o=f'<line x1="{x0}" y1="{y0}" x2="{x1}" y2="{y1}" stroke="#333" stroke-width="2"/>'
    for t in (.2,.45,.7):
        x=x0+(x1-x0)*t;y=y0+(y1-y0)*t;o+=f'<line x1="{x}" y1="{y}" x2="{x}" y2="{y+16}" stroke="#333" stroke-width="2"/><path d="M{x-10} {y+16} h20 v6 h-20z" fill="#264653"/>'
    for x in (x0+(x1-x0)*.1,x0+(x1-x0)*.85):
        y=y0+(y1-y0)*((x-x0)/(x1-x0));o+=f'<line x1="{x}" y1="{y-4}" x2="{x}" y2="{y+70}" stroke="#555" stroke-width="4"/>'
    return o
def cypress(x,base):
    return f'<path d="M{x} {base} C{x+4} {base-40} {x-6} {base-70} {x-40} {base-90} C{x-10} {base-100} {x+10} {base-80} {x+20} {base-110} C{x+30} {base-80} {x+50} {base-95} {x+80} {base-92} C{x+40} {base-70} {x+12} {base-40} {x+12} {base}Z" fill="#2d4a35"/>'
def stones(y):
    rnd=random.Random(3);return ''.join(f'<ellipse cx="{rnd.randint(0,600)}" cy="{y+rnd.randint(0,80)}" rx="{rnd.randint(6,14)}" ry="{rnd.randint(4,8)}" fill="{rnd.choice(["#e76f51","#2a9d8f","#e9c46a","#8ab17d","#b56576"])}" opacity=".85"/>' for _ in range(60))

S={}
def sc(f):S[f.__name__.replace('_','-')]=f;return f
@sc
def maui():return [sky('#ffb4a2','#ffd6a5','#a0e7e5'),sun(470,150,40,'#ff9f1c'),mountains([(180,120)],250,'#7a9e7e'),sea(250,'#3fb8af','#1d6f8a'),sand('M0 330 Q200 300 600 340 L600 380 L0 380Z'),whale_tail(400,282),palm(80,350,150,18),palm(130,350,115,-10)]
@sc
def big_island():return [sky('#3d2c5a','#c06c84','#f8b195'),stars(25,4,120),volcano(300,260,260,150,'#3b2f2f',True,True),sea(260,'#355070','#1d3557'),sand('M0 340 Q300 320 600 350 L600 380 L0 380Z','#222'),palm(520,350,130,-14,'#16302b')]
@sc
def oahu():return [sky('#8ecae6','#bde0fe'),sun(110,80,30),cloud(420,70),diamondhead(330,250),sea(250),sand('M0 300 Q300 285 600 310 L600 380 L0 380Z'),surfboards(80,340),palm(520,350,140,-12)]
@sc
def los_cabos():return [sky('#ffafcc','#ffd6a5','#90e0ef'),sun(130,130,34,'#ff9f1c'),sea(260,'#48cae4','#0077b6'),arch(400,300,'#b07d56',1.2),sailboat(160,285,.9)]
@sc
def san_diego():return [sky('#90e0ef','#caf0f8'),sun(500,80,30),cloud(200,80),sea(230),sand('M0 290 Q300 270 600 300 L600 380 L0 380Z'),sailboat(330,240,.8),palm(80,340,160,16),palm(140,340,120,-8),palm(560,340,150,-16)]
@sc
def santa_cruz_monterey():return [sky('#ffd6a5','#fdffb6','#bde0fe'),ferris(430,170,80),sea(260,'#219ebc','#126782'),sand('M0 300 Q300 290 600 305 L600 380 L0 380Z'),cypress(110,300),birds(240,80)]
@sc
def caribbean_cruise():return [sky('#48cae4','#ade8f4'),sun(480,80,32),cloud(170,70),sea(240,'#00b4d8','#0077b6'),sand('M380 380 Q470 250 600 250 L600 380Z'),palm(520,300,120,-14),ship(220,260,1)]
@sc
def alaska_cruise():return [sky('#a8dadc','#e0fbfc'),mountains([(110,90),(260,70),(430,100),(560,80)],250,'#457b9d','#fff',.35),glacier(330,600,250),sea(250,'#1d3557','#0b2545',False),ship(230,280,.95,'#fff','#1d3557','#e63946'),whale_tail(520,330,'#0b2545')]
@sc
def mexican_riviera():return [sky('#ff8fab','#ffc2d1','#ffd6a5'),sun(300,210,46,'#fb8500'),sea(250,'#f4978e','#2a6f97'),arch(500,290,'#7f5539',.9),ship(240,280,.9,'#fff','#2a6f97','#fb8500'),birds(80,90,3,'#6d2e46')]
@sc
def anaheim():return [sky('#3a0ca3','#7209b7','#f72585'),stars(40,6,180),fireworks(130,90,40,'#ffd166'),fireworks(480,70,34,'#4cc9f0'),fireworks(400,140,24,'#ff99c8'),castle(300,330,'#f1e3f3','#4361ee',1.05),hills(330,'#2b2d42',4,8)]
@sc
def orlando():return [sky('#ff9e00','#ffcf56','#ffe8a3'),sun(470,110,38,'#ff6d00'),coaster(40,560,300,'#d00000'),hills(310,'#2d6a4f',2,10),palm(90,370,120,10),palm(520,370,140,-12),fireworks(130,90,30,'#9d4edd')]
@sc
def tokyo():return [sky('#ffc8dd','#ffe5ec','#cdb4db'),mountains([(470,140)],300,'#7d8597','#fff',.32),skyline(0,600,320,'#5a189a',8,40,110,'#ffe8a3'),tower_tokyo(240,320),blossoms(90,90,5)]
@sc
def chicago():return [sky('#00b4d8','#90e0ef'),cloud(480,60),skyline(30,570,290,'#14213d',11,60,180),f'<rect x="250" y="70" width="34" height="220" fill="#0b132b"/><rect x="258" y="45" width="3" height="25" fill="#0b132b"/><rect x="273" y="45" width="3" height="25" fill="#0b132b"/>',sea(290,'#4895ef','#3f37c9'),sailboat(470,320,.7)]
@sc
def new_york():return [sky('#ffb703','#fb8500','#8ecae6'),skyline(0,600,320,'#1b263b',21,60,170),f'<g fill="#0d1b2a"><rect x="270" y="110" width="50" height="210"/><rect x="280" y="80" width="30" height="30"/><rect x="288" y="55" width="14" height="25"/><rect x="293" y="20" width="4" height="35"/></g>',sea(320,'#457b9d','#1d3557')]
@sc
def vancouver_victoria():return [sky('#a2d2ff','#cdb4db'),mountains([(130,80),(300,60),(480,90)],230,'#5c677d','#fff',.3),pines(0,600,240,26,(30,60),'#2d6a4f',9),skyline(120,520,280,'#33415c',14,40,140),sea(280,'#4ea8de','#1e6091'),seaplane(470,250)]
@sc
def london():return [sky('#b8c0ff','#e7c6ff'),cloud(140,70),cloud(470,100,.8),skyline(0,600,300,'#6c757d',3,30,90,'#ffe8a3'),bigben(150,300),bus(360,330),sea(330,'#7f8fa6','#596275',False)]
@sc
def washington_dc():return [sky('#ffcad4','#f4acb7','#bde0fe'),obelisk(470,300,200),dome(230,300),blossoms(560,240,9,18),f'<rect y="300" width="600" height="80" fill="#80b918"/><rect x="0" y="320" width="600" height="18" fill="#90e0ef"/>']
@sc
def mexico_city():return [sky('#fdffb6','#ffd6a5'),papel(18),skyline(0,600,320,'#bc6c25',17,40,100,'#fefae0'),angel(300,330),f'<rect y="330" width="600" height="50" fill="#dda15e"/>']
@sc
def new_orleans():return [sky('#5a189a','#9d4edd','#ff9e00'),balcony(60,400,360),trumpet(420,240),f'<text x="500" y="140" font-size="70" fill="#ffd166" font-family="serif">⚜</text>']
@sc
def montreal_quebec():return [sky('#90e0ef','#caf0f8'),cloud(500,70),frontenac(300,280),sea(280,'#4a6fa5','#166088'),ship(480,320,.45,'#f8f9fa','#166088','#e63946')]
@sc
def napa_sonoma():return [sky('#ffd6a5','#fdffb6'),sun(460,110,40,'#ff9f1c'),hills(220,'#a3b18a',3,30),hills(250,'#8a9a5b',5,20),vines(250),f'<rect x="80" y="190" width="70" height="50" fill="#e9c46a"/><path d="M74 190 L115 160 L156 190Z" fill="#9c6644"/>']
@sc
def banff():return [sky('#bde0fe','#e2eafc'),mountains([(150,60),(320,90),(470,50)],250,'#6c757d','#fff',.38),pines(0,600,262,22,(40,80),'#1b4332',2),sea(262,'#48cae4','#00b4d8',False),canoe(300,310)]
@sc
def bend():return [sky('#ffcdb2','#ffb4a2','#bde0fe'),mountains([(300,90)],260,'#5e6472','#fff',.4),hills(270,'#bc8a5f',6,10),pines(0,600,300,14,(50,90),'#2d6a4f',4),f'<path d="M260 380 Q300 330 280 300 Q330 330 330 380Z" fill="#48cae4"/>']
@sc
def estes_park():return [sky('#a9def9','#e4c1f9'),mountains([(120,90),(260,60),(420,80),(540,110)],260,'#4f5d75','#fff',.3),hills(280,'#90a955',2,14),pines(0,600,300,16,(40,85),'#31572c',6),f'<path d="M420 330 l-10 -30 m10 30 l12 -34 m-22 4 l-12 -6 m22 2 l14 -10" stroke="#6b4f2a" stroke-width="4" fill="none"/>']
@sc
def coeur_d_alene():return [sky('#caf0f8','#90e0ef'),hills(200,'#40916c',3,30),pines(0,600,240,28,(30,60),'#1b4332',3),sea(240,'#0096c7','#023e8a'),f'<g transform="translate(340 290)"><path d="M-46 0 L40 0 L52 -10 L-50 -10Z" fill="#fff"/><rect x="-24" y="-24" width="40" height="14" fill="#fff"/></g>',f'<path d="M290 296 L240 300" stroke="#fff" stroke-width="2" opacity=".7"/>']
@sc
def flathead_glacier():return [sky('#bde0fe','#e9f5db'),mountains([(130,70),(300,50),(460,80)],240,'#5c677d','#fff',.33),pines(0,600,250,24,(36,70),'#2d6a4f',7),sea(250,'#80ced7','#219ebc',False),stones(300)]
@sc
def lake_tahoe():return [sky('#a2d2ff','#bde0fe'),mountains([(90,110),(250,80),(430,100),(560,120)],230,'#6d6875','#fff',.3),pines(0,600,240,22,(30,60),'#1b4332',5),sea(240,'#0077b6','#03045e'),f'<g fill="#adb5bd"><ellipse cx="90" cy="340" rx="60" ry="26"/><ellipse cx="160" cy="355" rx="40" ry="18"/><ellipse cx="520" cy="345" rx="50" ry="22"/></g>']
@sc
def mammoth():return [sky('#90e0ef','#caf0f8'),mountains([(150,80),(350,50),(520,90)],300,'#adb5bd','#fff',.55),f'<rect y="300" width="600" height="80" fill="#f8f9fa"/>',lift(40,300,420,110),pines(440,600,330,6,(40,70),'#2d6a4f'),skier(280,320)]
@sc
def park_city():return [sky('#1d3557','#457b9d'),stars(30,8,120),mountains([(160,70),(380,60),(540,100)],290,'#e0e1dd','#fff',.6),lift(60,290,380,120),f'<rect y="290" width="600" height="90" fill="#f8f9fa"/>',skyline(380,600,340,'#3d405b',5,20,50,'#ffd166',20,34),pines(0,360,350,10,(36,60),'#2d6a4f',2)]
@sc
def whistler():return [sky('#caf0f8','#ade8f4'),mountains([(130,80),(320,40),(510,70)],300,'#8d99ae','#fff',.55),f'<rect y="300" width="600" height="80" fill="#f8f9fa"/>',gondola(20,80,600,240),pines(0,600,340,14,(40,80),'#1b4332',8),skier(400,330)]
@sc
def grand_canyon_sedona():return [sky('#ffb703','#ffd166','#fff1d0'),sun(470,90,34,'#fb8500'),canyon(380),cactus(90,370,90),cactus(540,375,70)]
@sc
def zion_bryce():return [sky('#8ecae6','#ffd6a5'),ridge(150,60,'#c1440e',11,50),ridge(220,40,'#e07a3f',5,40),hoodoos(70,17,330,'#e76f51'),f'<rect y="330" width="600" height="50" fill="#d4a373"/>',pine(540,340,60,'#386641')]
@sc
def yellowstone():return [sky('#bde0fe','#e2eafc'),mountains([(150,70),(300,40),(450,80)],250,'#495057','#fff',.35),pines(0,600,262,22,(36,70),'#1b4332',11),f'<rect y="262" width="600" height="118" fill="#a3b18a"/><ellipse cx="420" cy="320" rx="80" ry="16" fill="#48cae4" stroke="#f4a261" stroke-width="6"/>',geyser(420,315),bison(150,340,1.2)]
@sc
def costa_rica():return [sky('#bde0fe','#d8f3dc'),volcano(300,260,230,170,'#40916c',False,True),hills(270,'#2d6a4f',3,24),f'<g fill="#1b4332">'+''.join(f'<ellipse cx="{x}" cy="{360+(x%3)*6}" rx="60" ry="34"/>' for x in range(0,660,70))+'</g>',palm(540,350,120,-10,'#081c15'),toucan(110,240,1.4)]
@sc
def pch():return [sky('#ffcad4','#ffe5d9','#a0c4ff'),sun(500,180,36,'#ff9f1c'),sea(220,'#4895ef','#3a0ca3'),f'<path d="M0 150 L120 160 L200 210 L260 260 L300 380 L0 380Z" fill="#7f5539"/><path d="M0 200 L90 205 L170 250 L230 300 L250 380 L0 380Z" fill="#6a994e"/>',bridge(170,470,240,'#efe6dd'),f'<path d="M0 210 Q120 210 170 240" stroke="#444" stroke-width="10" fill="none"/>']
@sc
def oregon_coast():return [sky('#cdb4db','#ffc8dd','#bde0fe'),sea(230,'#5e60ce','#3a0ca3'),haystack(360,300),f'<path d="M0 220 L80 210 L140 260 L160 380 L0 380Z" fill="#344e41"/>',lighthouse(70,215,100),sand('M150 380 Q300 300 600 310 L600 380Z','#d4a373'),birds(420,90)]
