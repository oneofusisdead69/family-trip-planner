# drawing helpers for postcards; scene area is 600x380
import random, math
W,H=600,380
def grad(id,stops,vert=True):
    s=''.join(f'<stop offset="{o}" stop-color="{c}"/>' for o,c in stops)
    return f'<linearGradient id="{id}" x1="0" y1="0" x2="{0 if vert else 1}" y2="{1 if vert else 0}">{s}</linearGradient>'
def sky(c1,c2,c3=None):
    st=[(0,c1),(1,c2)] if not c3 else [(0,c1),(.6,c2),(1,c3)]
    return ('defs',grad('sky',st)),f'<rect width="{W}" height="{H}" fill="url(#sky)"/>'
def sun(x,y,r=34,c='#ffd166',glow=True):
    g=f'<circle cx="{x}" cy="{y}" r="{r*1.7}" fill="{c}" opacity=".25"/>' if glow else ''
    return g+f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}"/>'
def cloud(x,y,s=1,c='#fff',o=.9):
    return f'<g fill="{c}" opacity="{o}" transform="translate({x} {y}) scale({s})"><ellipse cx="0" cy="0" rx="34" ry="13"/><ellipse cx="-16" cy="-8" rx="17" ry="13"/><ellipse cx="12" cy="-12" rx="20" ry="16"/></g>'
def sea(y,c1='#2a9d8f',c2='#1d6f8a',waves=True):
    w=''
    if waves:
        for i in range(5):
            yy=y+14+i*((H-y)/5)
            for j in range(-1,12):
                x=j*60+(i%2)*30
                w+=f'<path d="M{x} {yy:.0f} q10 -5 20 0" stroke="#fff" stroke-width="2" fill="none" opacity=".45"/>'
    return ('defs',grad('sea',[(0,c1),(1,c2)])),f'<rect y="{y}" width="{W}" height="{H-y}" fill="url(#sea)"/>'+w
def sand(pts,c='#f2d49b'):
    return f'<path d="{pts}" fill="{c}"/>'
def palm(x,y,h=120,lean=12,c='#1b4332',trunk='#7f5539',s=1):
    tx,ty=x+lean,y-h
    t=f'<path d="M{x-5} {y} Q{x+lean*.3} {y-h*.5} {tx-2} {ty} L{tx+3} {ty} Q{x+lean*.3+7} {y-h*.5} {x+5} {y}Z" fill="{trunk}"/>'
    for k in range(5):t+=f'<path d="M{x-4} {y-h*k/5-6} l9 -3" stroke="#5c3d24" stroke-width="2"/>'
    f=''
    for a in (-160,-120,-70,-25,15,200):
        r=math.radians(a);ex,ey=tx+math.cos(r)*55*s,ty+math.sin(r)*30*s+18*s
        mx,my=tx+math.cos(r)*30*s,ty+math.sin(r)*18*s-14*s
        f+=f'<path d="M{tx} {ty} Q{mx:.0f} {my:.0f} {ex:.0f} {ey:.0f} Q{(mx+tx)/2:.0f} {my+12:.0f} {tx} {ty+4}Z" fill="{c}"/>'
    return t+f
def mountains(peaks,base,c='#52796f',snow=None,sn=.28):
    # peaks: list of (x,y) apexes; triangles to base
    o=''
    for i,(x,y) in enumerate(peaks):
        w=(base-y)*1.25
        o+=f'<path d="M{x-w} {base} L{x} {y} L{x+w} {base}Z" fill="{c}"/>'
        if snow:
            hh=(base-y)*sn;ww=w*sn
            o+=f'<path d="M{x-ww} {y+hh} L{x} {y} L{x+ww} {y+hh} L{x+ww*.45} {y+hh*.8} L{x+ww*.05} {y+hh*1.05} L{x-ww*.4} {y+hh*.75}Z" fill="{snow}"/>'
    return o
def ridge(y,amp,c,seed=1,step=40):
    rnd=random.Random(seed);d=f'M0 {H} L0 {y}'
    for x in range(0,W+step,step):d+=f' L{x} {y-rnd.random()*amp:.0f}'
    return f'<path d="{d} L{W} {H}Z" fill="{c}"/>'
def hills(y,c,seed=1,amp=30):
    rnd=random.Random(seed);d=f'M0 {H} L0 {y}';x=0
    while x<W:
        nx=x+rnd.randint(120,220);d+=f' Q{(x+nx)/2} {y-amp-rnd.random()*amp:.0f} {nx} {y}';x=nx
    return f'<path d="{d} L{W} {H}Z" fill="{c}"/>'
def pine(x,y,h=60,c='#1b4332'):
    w=h*.34
    return f'<path d="M{x} {y-h} L{x+w*.6} {y-h*.55} L{x+w*.3} {y-h*.55} L{x+w} {y-h*.12} L{x+w*.15} {y-h*.12} L{x+w*.15} {y} L{x-w*.15} {y} L{x-w*.15} {y-h*.12} L{x-w} {y-h*.12} L{x-w*.3} {y-h*.55} L{x-w*.6} {y-h*.55}Z" fill="{c}"/>'
def pines(x0,x1,y,n,h=(40,75),c='#1b4332',seed=3):
    rnd=random.Random(seed);return ''.join(pine(x0+(x1-x0)*i/max(1,n-1)+rnd.uniform(-8,8),y+rnd.uniform(-4,4),rnd.uniform(*h),c) for i in range(n))
def skyline(x0,x1,base,c,seed=1,hmin=40,hmax=150,win='#ffe8a3',wmin=18,wmax=42):
    rnd=random.Random(seed);o='';x=x0
    while x<x1:
        w=rnd.randint(wmin,wmax);h=rnd.randint(hmin,hmax)
        o+=f'<rect x="{x}" y="{base-h}" width="{w}" height="{h}" fill="{c}"/>'
        for wy in range(base-h+8,base-6,12):
            for wx in range(x+4,x+w-5,8):
                if rnd.random()<.35:o+=f'<rect x="{wx}" y="{wy}" width="3" height="5" fill="{win}" opacity=".8"/>'
        x+=w+rnd.randint(1,4)
    return o
def ship(x,y,s=1,hull='#fff',stripe='#264653',funnel='#e63946'):
    return f'''<g transform="translate({x} {y}) scale({s})"><path d="M-110 0 L110 0 L95 26 L-96 26Z" fill="{hull}"/><rect x="-110" y="10" width="220" height="5" fill="{stripe}"/>
<rect x="-80" y="-18" width="150" height="18" fill="{hull}"/><rect x="-60" y="-34" width="105" height="16" fill="{hull}"/><rect x="-35" y="-46" width="58" height="12" fill="{hull}"/>
{''.join(f'<circle cx="{-72+i*12}" cy="-9" r="2.6" fill="{stripe}"/>' for i in range(12))}{''.join(f'<circle cx="{-52+i*11}" cy="-26" r="2.4" fill="{stripe}"/>' for i in range(9))}
<path d="M35 -46 L58 -46 L54 -68 L39 -68Z" fill="{funnel}"/><rect x="38" y="-68" width="17" height="5" fill="#222"/></g>'''
def sailboat(x,y,s=1,c='#fff'):
    return f'<g transform="translate({x} {y}) scale({s})"><path d="M-24 0 L24 0 L17 9 L-17 9Z" fill="#8d4e2a"/><path d="M0 -2 L0 -58 L22 -6Z" fill="{c}"/><path d="M-3 -6 L-3 -46 L-21 -6Z" fill="{c}" opacity=".85"/></g>'
def birds(x,y,n=3,c='#33415c'):
    return ''.join(f'<path d="M{x+i*22} {y+(i%2)*8} q6 -7 12 0 q6 -7 12 0" stroke="{c}" stroke-width="2.2" fill="none"/>' for i in range(n))
def fireworks(x,y,r,c):
    o=''
    for k in range(12):
        a=math.radians(k*30);o+=f'<line x1="{x+math.cos(a)*r*.3:.0f}" y1="{y+math.sin(a)*r*.3:.0f}" x2="{x+math.cos(a)*r:.0f}" y2="{y+math.sin(a)*r:.0f}" stroke="{c}" stroke-width="3" stroke-linecap="round"/>'
    return o+f'<circle cx="{x}" cy="{y}" r="3" fill="{c}"/>'
def stars(n,seed=2,ymax=200):
    rnd=random.Random(seed);return ''.join(f'<circle cx="{rnd.randint(0,W)}" cy="{rnd.randint(0,ymax)}" r="{rnd.choice([1,1,1.5,2])}" fill="#fff" opacity="{rnd.uniform(.5,1):.2f}"/>' for _ in range(n))
