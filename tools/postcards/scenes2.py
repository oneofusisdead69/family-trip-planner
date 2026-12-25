from scenes import *
def eiffel(x,base,c='#5c4b51',h=230):
    o=f'<path d="M{x-62} {base} Q{x-30} {base-60} {x-8} {base-h} L{x+8} {base-h} Q{x+30} {base-60} {x+62} {base} L{x+40} {base} Q{x} {base-60} {x-40} {base}Z" fill="{c}"/>'
    o+=f'<rect x="{x-46}" y="{base-70}" width="92" height="7" fill="{c}"/><rect x="{x-26}" y="{base-140}" width="52" height="6" fill="{c}"/><line x1="{x}" y1="{base-h}" x2="{x}" y2="{base-h-24}" stroke="{c}" stroke-width="3"/>'
    return o+''.join(f'<line x1="{x-30+i*6}" y1="{base-64}" x2="{x-24+i*6}" y2="{base-140}" stroke="#fff" stroke-width=".8" opacity=".35"/>' for i in range(9))
def canalhouses(x0,base,seed=3):
    rnd=random.Random(seed);o='';x=x0;cols=['#9a031e','#5f0f40','#264653','#e36414','#6b705c','#0f4c5c','#8d6e63']
    while x<600:
        w=rnd.randint(38,52);h=rnd.randint(110,160);c=rnd.choice(cols)
        o+=f'<rect x="{x}" y="{base-h}" width="{w}" height="{h}" fill="{c}"/><path d="M{x} {base-h} L{x+w/2} {base-h-26} L{x+w} {base-h}Z" fill="{c}"/><rect x="{x+w/2-5}" y="{base-h-14}" width="10" height="10" fill="#fff" opacity=".85"/>'
        for r in range(3):
            for k in range(2):o+=f'<rect x="{x+7+k*(w-22)}" y="{base-h+16+r*34}" width="9" height="20" fill="#fff" opacity=".85"/>'
        x+=w+2
    return o
def bike(x,y,c='#222'):
    return f'<g stroke="{c}" stroke-width="2.5" fill="none"><circle cx="{x}" cy="{y}" r="13"/><circle cx="{x+40}" cy="{y}" r="13"/><path d="M{x} {y} L{x+14} {y-22} L{x+32} {y-22} L{x+40} {y} M{x+14} {y-22} L{x+22} {y} L{x+32} {y-22} M{x+12} {y-28} h8 M{x+32} {y-22} l-2 -8 h8"/></g>'
def tulips(y,n=16,seed=2):
    rnd=random.Random(seed);return ''.join(f'<line x1="{x}" y1="{y}" x2="{x}" y2="{y-24}" stroke="#2d6a4f" stroke-width="2"/><path d="M{x-6} {y-24} q6 -18 12 0 q-6 6 -12 0z" fill="{rnd.choice(["#e63946","#ffb703","#ff70a6","#f15bb5"])}"/>' for x in range(12,600,600//n))
def brandenburg(x,base,c='#d9c7a7'):
    o=f'<rect x="{x-110}" y="{base-120}" width="220" height="16" fill="{c}"/><rect x="{x-118}" y="{base-104}" width="236" height="10" fill="{c}"/>'
    o+=''.join(f'<rect x="{x-106+i*40}" y="{base-94}" width="12" height="94" fill="{c}"/>' for i in range(6))
    return o+f'<path d="M{x-24} {base-120} L{x-20} {base-140} L{x+20} {base-140} L{x+24} {base-120}Z" fill="#4a7c59"/><circle cx="{x}" cy="{base-150}" r="8" fill="#4a7c59"/>'
def tvtower(x,base,c='#adb5bd'):
    return f'<rect x="{x-5}" y="{base-240}" width="10" height="240" fill="{c}"/><circle cx="{x}" cy="{base-170}" r="20" fill="{c}"/><rect x="{x-12}" y="{base-170}" width="24" height="8" fill="#495057"/><line x1="{x}" y1="{base-240}" x2="{x}" y2="{base-290}" stroke="#e63946" stroke-width="3"/>'
def colosseum(x,base,c='#d4a373'):
    o=f'<path d="M{x-170} {base} L{x-170} {base-110} Q{x} {base-150} {x+130} {base-130} L{x+170} {base-60} L{x+170} {base}Z" fill="{c}"/>'
    for r in range(3):
        y=base-30-r*34
        for i in range(9):
            ax=x-160+i*34;o+=f'<path d="M{ax} {y+22} v-14 a9 9 0 0 1 18 0 v14z" fill="#8c5a32" opacity=".85"/>'
    return o+f'<path d="M{x+130} {base-130} L{x+170} {base-60} L{x+150} {base-70} L{x+125} {base-110}Z" fill="#b5835a"/>'
def duomo(x,base,c='#f1e3c3',dome='#b5502f'):
    return f'<rect x="{x-110}" y="{base-70}" width="220" height="70" fill="{c}"/><rect x="{x-50}" y="{base-110}" width="100" height="40" fill="{c}"/><path d="M{x-48} {base-110} Q{x-48} {base-200} {x} {base-205} Q{x+48} {base-200} {x+48} {base-110}Z" fill="{dome}"/>'+''.join(f'<path d="M{x-48+k*24} {base-110} Q{x-30+k*15} {base-190} {x} {base-205}" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>' for k in range(5))+f'<rect x="{x-8}" y="{base-225}" width="16" height="20" fill="{c}"/><rect x="{x+130}" y="{base-170}" width="28" height="170" fill="{c}"/><rect x="{x+130}" y="{base-170}" width="28" height="8" fill="{dome}"/>'
def cypresses(x0,base,n,seed=1):
    rnd=random.Random(seed);return ''.join(f'<ellipse cx="{x0+i*38+rnd.randint(-6,6)}" cy="{base-rnd.randint(30,40)}" rx="9" ry="{rnd.randint(30,42)}" fill="#2d4a35"/>' for i in range(n))
def gondola_boat(x,y):
    return f'<path d="M{x-80} {y-14} Q{x} {y+12} {x+80} {y-20} L{x+86} {y-30} Q{x+70} {y-10} {x} {y-2} Q{x-60} {y-6} {x-80} {y-14}Z" fill="#111"/><g transform="translate({x+46} {y-16})"><rect x="-4" y="-34" width="8" height="22" fill="#fff"/><rect x="-4" y="-30" width="8" height="3" fill="#d00000"/><rect x="-4" y="-24" width="8" height="3" fill="#d00000"/><circle cx="0" cy="-40" r="6" fill="#e0b48a"/><rect x="-8" y="-48" width="16" height="4" fill="#ffd166"/><line x1="6" y1="-30" x2="-30" y2="22" stroke="#7f5539" stroke-width="3"/></g>'
def campanile(x,base,c='#c1666b'):
    return f'<rect x="{x-14}" y="{base-200}" width="28" height="200" fill="{c}"/><rect x="{x-17}" y="{base-215}" width="34" height="16" fill="#f1e3c3"/><path d="M{x-17} {base-215} L{x} {base-255} L{x+17} {base-215}Z" fill="#4a7c59"/>'
def sagrada(x,base,c='#c9a87c'):
    o=''
    for i,(dx,h) in enumerate(((-60,170),(-30,210),(0,250),(30,210),(60,170))):
        o+=f'<path d="M{x+dx-12} {base} L{x+dx-10} {base-h*.6} Q{x+dx-8} {base-h} {x+dx} {base-h-10} Q{x+dx+8} {base-h} {x+dx+10} {base-h*.6} L{x+dx+12} {base}Z" fill="{c}"/>'
        o+=''.join(f'<circle cx="{x+dx}" cy="{base-h*.6+k*14}" r="2" fill="#7f5539"/>' for k in range(4))
    return o+f'<rect x="{x-80}" y="{base-70}" width="160" height="70" fill="{c}"/><path d="M{x-20} {base} v-40 a20 20 0 0 1 40 0 v40z" fill="#7f5539"/>'
def palace(x,base,c='#f1e3c3',roof='#6c757d',w=200,dome=True):
    o=f'<rect x="{x-w/2}" y="{base-80}" width="{w}" height="80" fill="{c}"/><rect x="{x-w/2-6}" y="{base-86}" width="{w+12}" height="8" fill="{roof}"/>'
    o+=''.join(f'<rect x="{x-w/2+10+i*20}" y="{base-66}" width="9" height="20" fill="#5c677d"/><rect x="{x-w/2+10+i*20}" y="{base-36}" width="9" height="22" fill="#5c677d"/>' for i in range(int(w//20)))
    if dome:o+=f'<path d="M{x-30} {base-86} Q{x-30} {base-140} {x} {base-142} Q{x+30} {base-140} {x+30} {base-86}Z" fill="{roof}"/><rect x="{x-3}" y="{base-160}" width="6" height="18" fill="{roof}"/>'
    return o
def tram(x,y):
    return f'<g transform="translate({x} {y})"><rect x="0" y="-56" width="110" height="52" rx="8" fill="#ffc300"/><rect x="0" y="-22" width="110" height="10" fill="#fff"/>{"".join(f"<rect x=\"{8+i*25}\" y=\"-48\" width=\"18\" height=\"20\" fill=\"#cde\"/>" for i in range(4))}<line x1="55" y1="-56" x2="75" y2="-90" stroke="#333" stroke-width="2"/><circle cx="22" cy="0" r="7" fill="#222"/><circle cx="88" cy="0" r="7" fill="#222"/></g>'
def belem(x,base,c='#efe6d8'):
    return f'<rect x="{x-40}" y="{base-60}" width="80" height="60" fill="{c}"/><rect x="{x-26}" y="{base-140}" width="52" height="80" fill="{c}"/>'+''.join(f'<rect x="{x-26+i*13}" y="{base-148}" width="7" height="8" fill="{c}"/>' for i in range(5))+f'<path d="M{x-8} {base-120} v-10 a8 8 0 0 1 16 0 v10z" fill="#8d99ae"/>'
def riesenrad(x,y,r=80):
    return ferris(x,y,r,'#c1121f')
def charles(x0,x1,y,c='#6b5e4f'):
    o=f'<rect x="{x0}" y="{y}" width="{x1-x0}" height="14" fill="{c}"/>'
    n=5;w=(x1-x0)/n
    for i in range(n):o+=f'<path d="M{x0+i*w+8} {y+70} L{x0+i*w+8} {y+14} L{x0+(i+1)*w-8} {y+14} L{x0+(i+1)*w-8} {y+70} Q{x0+(i+.5)*w} {y+20} {x0+i*w+8} {y+70}Z" fill="{c}"/>'
    return o+f'<path d="M{x0-10} {y+14} L{x0-10} {y-60} L{x0} {y-80} L{x0+10} {y-60} L{x0+10} {y+14}Z" fill="#3d3a35"/>'
def spires(x,base,c='#3d405b'):
    o=f'<rect x="{x-120}" y="{base-50}" width="240" height="50" fill="#e9d8a6"/>'
    for dx,h in ((-60,90),(0,130),(40,150),(90,70)):
        o+=f'<rect x="{x+dx-9}" y="{base-h}" width="18" height="{h}" fill="{c}"/><path d="M{x+dx-11} {base-h} L{x+dx} {base-h-40} L{x+dx+11} {base-h}Z" fill="{c}"/>'
    return o
def parthenon(x,base,c='#f1e3c3'):
    o=f'<rect x="{x-130}" y="{base-14}" width="260" height="14" fill="{c}"/><rect x="{x-120}" y="{base-24}" width="240" height="10" fill="{c}"/>'
    o+=''.join(f'<rect x="{x-112+i*28}" y="{base-110}" width="14" height="86" fill="{c}"/>' for i in range(9))
    return o+f'<rect x="{x-124}" y="{base-124}" width="248" height="14" fill="{c}"/><path d="M{x-124} {base-124} L{x} {base-150} L{x+124} {base-124}Z" fill="{c}"/>'
def castle_rock(x,base,c='#6c757d'):
    o=f'<path d="M{x-200} {base} C{x-150} {base-40} {x-120} {base-90} {x-60} {base-100} L{x+80} {base-110} C{x+140} {base-90} {x+170} {base-40} {x+220} {base}Z" fill="#5c5346"/>'
    o+=f'<rect x="{x-60}" y="{base-160}" width="140" height="60" fill="{c}"/>'+''.join(f'<rect x="{x-60+i*14}" y="{base-170}" width="8" height="10" fill="{c}"/>' for i in range(10))
    return o+f'<rect x="{x+60}" y="{base-200}" width="30" height="100" fill="{c}"/><rect x="{x-80}" y="{base-190}" width="26" height="90" fill="{c}"/>'+''.join(f'<rect x="{x-50+i*22}" y="{base-145}" width="8" height="14" fill="#343a40"/>' for i in range(6))
def rainbow(x,y,r):
    return ''.join(f'<path d="M{x-r+i*9} {y} A{r-i*9} {r-i*9} 0 0 1 {x+r-i*9} {y}" stroke="{c}" stroke-width="9" fill="none" opacity=".75"/>' for i,c in enumerate(('#e63946','#f77f00','#fcbf49','#80b918','#4895ef','#7209b7')))
def highland_cow(x,y):
    return f'<g transform="translate({x} {y})"><ellipse cx="0" cy="-26" rx="42" ry="24" fill="#b5651d"/><rect x="-34" y="-12" width="9" height="22" fill="#8b4513"/><rect x="22" y="-12" width="9" height="22" fill="#8b4513"/><circle cx="44" cy="-32" r="15" fill="#b5651d"/><path d="M36 -44 q-12 -14 -2 -20 M52 -44 q12 -14 2 -20" stroke="#f1e3c3" stroke-width="4" fill="none"/><path d="M34 -34 q10 -8 20 0" stroke="#8b4513" stroke-width="6"/></g>'
def lobster_buoys(x,y):
    return ''.join(f'<g transform="translate({x+i*26} {y})"><line x1="0" y1="-60" x2="0" y2="-30" stroke="#555" stroke-width="2"/><ellipse cx="0" cy="-15" rx="11" ry="17" fill="{c1}"/><rect x="-11" y="-18" width="22" height="7" fill="{c2}"/></g>' for i,(c1,c2) in enumerate((('#e63946','#fff'),('#ffd166','#3a86ff'),('#06a77d','#ffd166'),('#fff','#e63946'))))
def terraces(y0):
    return ''.join(f'<path d="M-10 {y0+i*26} Q150 {y0+i*26-30+i*3} 300 {y0+i*26-10} T620 {y0+i*26-20} L620 380 L-10 380Z" fill="{c}"/>' for i,c in enumerate(('#95d5b2','#74c69d','#52b788','#40916c','#2d6a4f','#1b4332')))
def split_gate(x,base,c='#7f5539'):
    return f'<path d="M{x-90} {base} L{x-90} {base-120} L{x-80} {base-130} L{x-76} {base-170} L{x-60} {base-180} L{x-56} {base-210} L{x-20} {base-220} L{x-14} {base-120} L{x-14} {base}Z" fill="{c}"/><path d="M{x+90} {base} L{x+90} {base-120} L{x+80} {base-130} L{x+76} {base-170} L{x+60} {base-180} L{x+56} {base-210} L{x+20} {base-220} L{x+14} {base-120} L{x+14} {base}Z" fill="{c}"/>'
def fjord():
    return f'<path d="M0 380 L0 100 L60 60 L140 250 L180 380Z" fill="#40514e"/><path d="M600 380 L600 80 L520 40 L470 120 L420 250 L380 380Z" fill="#2f3e46"/><path d="M200 300 L300 50 L340 120 L400 300Z" fill="#52796f"/><path d="M285 85 L300 50 L318 82 L306 92Z" fill="#fff"/>'
def sheep(x,y,s=1):
    return f'<g transform="translate({x} {y}) scale({s})"><ellipse cx="0" cy="0" rx="18" ry="12" fill="#fff"/><circle cx="-10" cy="-6" r="7" fill="#fff"/><circle cx="8" cy="-8" r="8" fill="#fff"/><ellipse cx="20" cy="-4" rx="6" ry="5" fill="#333"/><rect x="-10" y="8" width="3" height="10" fill="#333"/><rect x="8" y="8" width="3" height="10" fill="#333"/></g>'
def coral(y):
    rnd=random.Random(5);o=''
    for i in range(14):
        x=rnd.randint(0,600);c=rnd.choice(['#ff6b6b','#ffd166','#c77dff','#ff9f1c','#06d6a0'])
        o+=f'<path d="M{x} {y+60} q-4 -30 -16 -44 M{x} {y+60} q2 -36 6 -52 M{x} {y+60} q10 -24 22 -36" stroke="{c}" stroke-width="6" stroke-linecap="round" fill="none"/>'
    return o
def fish(x,y,c='#ffd166',s=1,flip=False):
    return f'<g transform="translate({x} {y}) scale({-s if flip else s} {s})"><ellipse cx="0" cy="0" rx="16" ry="9" fill="{c}"/><path d="M14 0 L26 -9 L26 9Z" fill="{c}"/><circle cx="-8" cy="-2" r="2" fill="#222"/><path d="M-2 -8 v16" stroke="#fff" stroke-width="3" opacity=".8"/></g>'
def tablemountain():
    return f'<path d="M0 240 L60 200 L130 120 L440 116 L490 150 L560 190 L600 210 L600 380 L0 380Z" fill="#6b705c"/><path d="M130 120 L440 116 L438 128 L132 132Z" fill="#fff" opacity=".7"/>'
def acacia(x,base,s=1,c='#2b2d42'):
    return f'<g transform="translate({x} {base}) scale({s})" fill="{c}"><path d="M-4 0 L-3 -60 Q-20 -80 -40 -84 L-36 -88 Q-14 -84 0 -70 Q14 -88 38 -90 L40 -86 Q16 -80 3 -60 L4 0Z"/><ellipse cx="0" cy="-92" rx="80" ry="14"/></g>'
def giraffe(x,base,s=1,c='#2b2d42'):
    return f'<g transform="translate({x} {base}) scale({s})" fill="{c}"><path d="M-20 0 L-18 -40 L-24 -40 L-26 0Z M14 0 L16 -40 L10 -40 L8 0Z"/><ellipse cx="-4" cy="-46" rx="26" ry="12"/><path d="M14 -52 L30 -120 L38 -118 L24 -48Z"/><path d="M30 -124 L50 -116 L48 -110 L28 -114Z"/><path d="M32 -126 l-2 -8 M36 -126 l0 -8" stroke="{c}" stroke-width="2"/></g>'
def elephant(x,base,s=1,c='#2b2d42'):
    return f'<g transform="translate({x} {base}) scale({s})" fill="{c}"><ellipse cx="0" cy="-38" rx="40" ry="26"/><rect x="-30" y="-20" width="12" height="20"/><rect x="16" y="-20" width="12" height="20"/><circle cx="40" cy="-46" r="18"/><path d="M52 -40 Q66 -20 58 0 L52 0 Q58 -20 46 -34Z"/><ellipse cx="30" cy="-46" rx="10" ry="16"/></g>'
def balloon(x,y,c='#e63946'):
    return f'<path d="M{x} {y-40} a30 34 0 0 1 30 34 q0 18 -24 36 h-12 q-24 -18 -24 -36 a30 34 0 0 1 30 -34Z" fill="{c}"/><path d="M{x} {y-40} q-12 30 -6 70 M{x} {y-40} q12 30 6 70" stroke="#ffd166" stroke-width="4" fill="none"/><rect x="{x-8}" y="{y+38}" width="16" height="12" fill="#7f5539"/>'
def rocks_shore(y):
    return f'<path d="M0 {y} L40 {y-20} L90 {y-6} L130 {y-28} L180 {y} L600 {y+40} L600 380 L0 380Z" fill="#3d405b"/>'

S2={}
def s2(f):S2[f.__name__.replace('_','-')]=f;return f
@s2
def paris():return [sky('#ffcad4','#f4acb7','#cdb4db'),skyline(0,600,320,'#9d8189',13,30,80,'#ffe8a3',30,50),eiffel(300,330),sea(330,'#9db4c0','#5c6b73',False)]
@s2
def amsterdam():return [sky('#a2d2ff','#e2eafc'),cloud(480,60),canalhouses(0,250),sea(250,'#4a6fa5','#166088'),f'<rect y="320" width="600" height="60" fill="#8d99ae"/>',bike(70,350),bike(420,350,'#5c677d'),tulips(380)]
@s2
def berlin():return [sky('#e0aaff','#c77dff','#ffd6a5'),tvtower(470,300),skyline(0,600,300,'#5a4e7c',6,30,90),brandenburg(220,320),f'<rect y="320" width="600" height="60" fill="#adb5bd"/>']
@s2
def rome():return [sky('#ffb703','#ffd166','#fff1d0'),sun(500,90,32,'#fb8500'),colosseum(280,330),cypresses(470,330,4),f'<rect y="330" width="600" height="50" fill="#bc6c25"/>']
@s2
def florence():return [sky('#ffd6a5','#fdffb6'),hills(250,'#a3b18a',3,30),duomo(240,300),cypresses(420,300,5,3),skyline(0,140,300,'#c97c5d',4,30,60,'#fefae0'),f'<rect y="300" width="600" height="80" fill="#d4a373"/>']
@s2
def venice():return [sky('#ffcad4','#fec89a'),campanile(460,250),palace(220,250,'#f8edeb','#c1666b',260,True),sea(250,'#4ea8de','#1e6091'),gondola_boat(300,320)]
@s2
def barcelona():return [sky('#48cae4','#ade8f4'),sun(500,80,30),skyline(0,600,300,'#c97c5d',2,30,70,'#fefae0'),sagrada(260,300),sea(300,'#0096c7','#023e8a'),palm(540,370,110,-10)]
@s2
def madrid():return [sky('#ff9e00','#ffd166','#fff1d0'),palace(300,320,'#f1e3c3','#6c757d',320,True),f'<rect y="320" width="600" height="60" fill="#e9c46a"/>',f'<circle cx="300" cy="350" r="22" fill="#90e0ef"/>']
@s2
def lisbon():return [sky('#90e0ef','#caf0f8'),hills(200,'#e9c46a',5,40),skyline(0,600,230,'#e76f51',4,20,50,'#fefae0',24,40),belem(470,290),sea(290,'#0096c7','#023e8a'),tram(90,330)]
@s2
def vienna():return [sky('#cdb4db','#ffc8dd'),riesenrad(470,160,70),palace(220,320,'#ffd166','#4a7c59',320,True),f'<rect y="320" width="600" height="60" fill="#80b918"/>']
@s2
def prague():return [sky('#ff9e00','#ffcad4','#cdb4db'),hills(170,'#6a994e',2,20),spires(330,180),skyline(0,600,250,'#bc6c25',3,30,70,'#fefae0'),sea(260,'#4a6fa5','#166088',False),charles(40,560,262)]
@s2
def athens():return [sky('#48cae4','#caf0f8'),sun(500,80,30),f'<path d="M0 380 L0 260 Q150 180 300 200 Q450 190 600 270 L600 380Z" fill="#b08968"/>',parthenon(300,205),skyline(0,600,380,'#f8f9fa',8,20,60,'#adb5bd',24,40)]
@s2
def ireland():return [sky('#a2d2ff','#e2eafc'),rainbow(420,250,140),hills(220,'#80b918',2,40),hills(270,'#55a630',5,30),castle_rock(250,300,'#8d99ae'),sheep(480,330),sheep(530,350,.8)]
@s2
def scotland():return [sky('#b8c0ff','#e7c6ff'),mountains([(120,130),(300,100),(480,140)],260,'#6d597a'),sea(260,'#355070','#1d3557',False),castle_rock(260,290,'#adb5bd'),highland_cow(450,350)]
@s2
def maine_nova_scotia():return [sky('#ffcad4','#ffe5d9','#bde0fe'),sea(230,'#3a86ff','#1d3557'),f'<path d="M0 200 L120 210 L200 260 L220 380 L0 380Z" fill="#495057"/>',lighthouse(80,205,110),pines(380,600,240,8,(40,70),'#1b4332'),lobster_buoys(250,330)]
@s2
def bali():return [sky('#ffd6a5','#fdffb6'),sun(300,110,34,'#ff9f1c'),volcano(450,200,180,100,'#6d6875',False,False),terraces(220),split_gate(300,300),palm(70,360,140,12),palm(560,360,130,-10)]
@s2
def new_zealand():return [sky('#bde0fe','#e2eafc'),fjord(),sea(300,'#2a6f97','#014f86',False),f'<path d="M0 340 Q300 320 600 350 L600 380 L0 380Z" fill="#80b918"/>',sheep(470,355),sheep(520,360,.8),birds(380,90)]
@s2
def great_barrier_reef():return [sky('#48cae4','#ade8f4'),sun(500,70,28),sea(150,'#00f5d4','#00b4d8',False),f'<ellipse cx="160" cy="160" rx="110" ry="18" fill="#f2d49b"/>',palm(150,160,70,6,'#1b4332','#7f5539',.7),f'<rect y="210" width="600" height="170" fill="#0096c7" opacity=".55"/>',coral(310),fish(220,260,'#ffd166'),fish(380,240,'#ff6b6b',1.2,True),fish(470,290,'#4cc9f0',.9)]
@s2
def tofino():return [sky('#adb5bd','#dee2e6'),cloud(150,70,1.2,'#f8f9fa'),pines(0,600,200,20,(60,110),'#344e41',4),sea(220,'#52796f','#354f52'),f'<path d="M0 280 Q150 250 300 290 T600 280" stroke="#fff" stroke-width="8" fill="none" opacity=".8"/>',rocks_shore(330),f'<g transform="translate(430 300)"><ellipse cx="0" cy="0" rx="30" ry="5" fill="#ffd166"/><circle cx="0" cy="-30" r="5" fill="#222"/><path d="M0 -25 v15 M-10 -18 h20 M0 -10 l-8 10 M0 -10 l8 10" stroke="#222" stroke-width="4"/></g>']
@s2
def okanagan():return [sky('#ffd6a5','#ffe8a3','#bde0fe'),hills(170,'#b08968',3,40),sea(210,'#219ebc','#126782',False),hills(260,'#a3b18a',6,20),vines(270,'#588157'),f'<rect x="460" y="230" width="70" height="40" fill="#e9c46a"/><path d="M454 230 L495 205 L536 230Z" fill="#7f5539"/>']
@s2
def south_africa_safari():return [sky('#ff9e00','#ffcf56','#fff1d0'),sun(470,140,40,'#f77f00'),tablemountain(),f'<rect y="270" width="600" height="110" fill="#d4a373"/>',acacia(140,290,1.1),giraffe(420,320,1.1),elephant(250,330,.9)]
@s2
def east_africa_safari():return [sky('#f72585','#ff9e00','#ffd166'),sun(300,220,60,'#ffbe0b'),balloon(470,110,'#e63946'),balloon(400,150,'#3a86ff'),f'<rect y="270" width="600" height="110" fill="#a68a64"/>',acacia(130,280,1.2,'#1d1a2f'),giraffe(330,290,1.2,'#1d1a2f'),elephant(500,300,1,'#1d1a2f')]
