from scenes3 import *
S4={}
def s4(f):S4[f.__name__.replace('_','-')]=f;return f
def villa(x,y,s=1):
    # overwater villa on stilts
    o=f'<g transform="translate({x} {y}) scale({s})">'
    o+=''.join(f'<rect x="{-34+i*16}" y="0" width="4" height="34" fill="#6b4f3a"/>' for i in range(5))
    o+='<rect x="-44" y="-6" width="88" height="8" fill="#8b6a4f"/><rect x="-32" y="-34" width="64" height="28" fill="#f4e1c1"/><rect x="-10" y="-26" width="20" height="20" fill="#6b4f3a"/>'
    o+='<path d="M-46 -32 L0 -60 L46 -32Z" fill="#c9a66b"/><path d="M-46 -32 L0 -60 L46 -32" fill="none" stroke="#a07c4a" stroke-width="3"/></g>'
    return o
def jetty(x0,x1,y):
    return f'<rect x="{x0}" y="{y}" width="{x1-x0}" height="6" fill="#8b6a4f"/>'+''.join(f'<rect x="{x}" y="{y}" width="3" height="22" fill="#6b4f3a"/>' for x in range(int(x0),int(x1),24))
def karst(x,base,w,h,c='#40916c',dark='#2d6a4f'):
    return (f'<path d="M{x-w/2} {base} Q{x-w/2-8} {base-h*.6} {x-w/3} {base-h*.9} Q{x-w/6} {base-h*1.05} {x} {base-h} Q{x+w/4} {base-h*.95} {x+w/3} {base-h*.75} Q{x+w/2+10} {base-h*.4} {x+w/2} {base}Z" fill="{c}"/>'
            f'<path d="M{x-w/3} {base} Q{x-w/4} {base-h*.5} {x-w/8} {base-h*.85}" stroke="{dark}" stroke-width="5" fill="none" opacity=".6"/>')
def longtail(x,y,s=1):
    return (f'<g transform="translate({x} {y}) scale({s})"><path d="M-80 0 Q-40 18 60 10 L90 -22 Q70 -6 40 -6 L-70 -8Z" fill="#7f5539"/>'
            '<path d="M-60 -6 L50 -6" stroke="#5c3d24" stroke-width="3"/><path d="M88 -22 l14 -16" stroke="#e63946" stroke-width="5"/>'
            '<path d="M84 -26 q14 -10 22 -4 q-8 2 -12 8z" fill="#ffbe0b"/><path d="M-30 -8 h40 v-16 h-40z" fill="#f4a261"/><path d="M-34 -24 h48 l-6 -8 h-36z" fill="#e76f51"/>'
            '<path d="M-80 0 l-30 6" stroke="#5c3d24" stroke-width="3"/></g>')
@s4
def maldives():return [sky('#48cae4','#caf0f8'),sun(480,80,30,'#ffd166'),cloud(160,70),cloud(330,110,.7),
    sea(230,'#64dfdf','#0096c7'),f'<path d="M0 262 Q300 250 600 262 L600 300 Q300 288 0 300Z" fill="#80ffdb" opacity=".45"/>',
    sand('M20 250 Q90 228 170 246 L170 254 Q90 244 20 256Z','#fff3d6'),palm(80,248,90,10,'#2d6a4f','#7f5539',.75),palm(120,248,70,-8,'#2d6a4f','#7f5539',.65),
    jetty(160,560,262),villa(250,262,.9),villa(370,262,.9),villa(490,262,.9),villa(300,322,1.15),jetty(220,600,322)]
@s4
def thailand():return [sky('#ffafcc','#ffd6a5','#a0e7e5'),sun(300,120,40,'#ff9f1c'),
    karst(110,270,140,190,'#52796f','#354f52'),karst(470,270,120,220,'#52796f','#354f52'),karst(300,270,90,120,'#84a98c','#52796f'),karst(560,270,80,130,'#84a98c','#52796f'),
    sea(260,'#2ec4b6','#0f7f86'),sand('M0 350 Q300 330 600 352 L600 380 L0 380Z','#fff3d6'),longtail(300,300,1.2),birds(230,90)]
# theme scenes for ideas without their own postcard (no place-specific landmarks)
TH={}
def th(name):
    def d(f):TH[name]=f;return f
    return d
@th('beach')
def t_beach():return [sky('#90e0ef','#caf0f8'),sun(470,90,34),cloud(180,80),sea(230),sand('M0 280 Q300 255 600 285 L600 380 L0 380Z'),sailboat(330,236,.8),palm(80,340,160,16),palm(540,340,140,-14)]
@th('island')
def t_island():return [sky('#48cae4','#ade8f4'),sun(130,90,32),cloud(420,70),sea(220,'#48cae4','#0077b6'),sand('M190 300 Q300 230 420 300Z','#fff3d6'),palm(290,280,110,10,'#1b4332','#7f5539',.9),palm(320,285,85,-12,'#1b4332','#7f5539',.8),sailboat(500,250,.6)]
@th('mountains')
def t_mountains():return [sky('#bde0fe','#e2eafc'),sun(110,80,26),mountains([(160,90),(360,60),(520,110)],280,'#52796f','#fff',.3),ridge(300,30,'#40916c',3),pines(0,600,330,18),f'<rect y="330" width="600" height="50" fill="#2d6a4f"/>']
@th('city')
def t_city():return [sky('#ffcdb2','#ffb4a2','#e5989b'),sun(480,110,30,'#ffd166'),skyline(0,600,320,'#6d597a',4,40,150),skyline(0,600,340,'#3d405b',7,30,100),f'<rect y="340" width="600" height="40" fill="#2b2d42"/>',birds(200,80)]
@th('parks')
def t_parks():return [sky('#a0e7e5','#ffd6a5'),fireworks(150,90,40,'#ff006e'),fireworks(470,80,34,'#3a86ff'),ferris(430,210,90),hills(300,'#80b918',2,10),f'<rect y="330" width="600" height="50" fill="#55a630"/>']
@th('national')
def t_national():return [sky('#ffd6a5','#fdffb6'),sun(460,90,30,'#ff9f1c'),ridge(220,60,'#bc6c25',5,30),ridge(260,40,'#dda15e',8,30),pines(0,600,330,14,(50,90)),f'<rect y="330" width="600" height="50" fill="#606c38"/>',birds(200,70)]
@th('lake')
def t_lake():return [sky('#cde7f0','#e2eafc'),mountains([(150,130),(420,110)],250,'#6c8ea4','#fff',.25),pines(0,600,262,20,(30,60)),sea(262,'#4a90a4','#2c6e7f',False),sailboat(300,300,.8)]
@th('snow')
def t_snow():return [sky('#a2d2ff','#e2eafc'),mountains([(200,70),(430,100)],300,'#8d99ae','#fff',.45),stars(12,3,90),f'<path d="M0 300 Q300 270 600 300 L600 380 L0 380Z" fill="#fff"/>',pines(0,600,340,10,(40,70),'#2d6a4f')]
@th('culture')
def t_culture():return [sky('#ffe8d6','#ffd6a5'),sun(480,90,30,'#ffb703'),f'<g fill="#e9d8a6">'+''.join(f'<rect x="{150+i*60}" y="170" width="22" height="130"/>' for i in range(6))+'<path d="M130 170 L300 110 L470 170Z"/><rect x="130" y="160" width="340" height="14"/><rect x="120" y="300" width="360" height="16"/></g>',f'<rect y="316" width="600" height="64" fill="#cdb48c"/>']
@th('food')
def t_food():return [sky('#ffd6a5','#fdffb6'),sun(110,90,30,'#ff9f1c'),hills(220,'#a3b18a',2,30),hills(260,'#588157',4,20),f'<g stroke="#3a5a40" stroke-width="3">'+''.join(f'<path d="M{x} 380 L{300+(x-300)*.15} 270"/>' for x in range(-200,820,70))+'</g>']
@th('road')
def t_road():return [sky('#ffafcc','#ffd6a5'),sun(300,170,40,'#ff9f1c'),ridge(230,40,'#b56576',3),f'<path d="M0 260 H600 V380 H0Z" fill="#dda15e"/><path d="M240 380 L292 260 L308 260 L360 380Z" fill="#495057"/><path d="M299 270 v12 M298 300 v18 M297 340 v24" stroke="#ffd166" stroke-width="4"/>']
@th('cruise')
def t_cruise():return [sky('#48cae4','#ade8f4'),sun(470,80,32),cloud(170,70),sea(240,'#00b4d8','#0077b6'),ship(260,260,1.1),birds(420,110)]
