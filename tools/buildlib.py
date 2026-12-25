import json,glob,os,re,sys
CATS={'water','outdoors','sights','museums','food','parks','adventure','animals','shows','shopping','sports','relax'}
THEMES={'beach','mountains','city','parks','national','lake','snow','island','culture','food','road','cruise'}
MEALS={'breakfast','lunch','dinner','treats'}
# top-level summaries for the first five files (their brief had no why/travel)
SEAS=json.load(open('research/seasons.json'))
EXTRA=json.load(open('research/extra.json')) if os.path.exists('research/extra.json') else {}
def t(v,n=200): return (v if isinstance(v,str) else ('' if v is None else str(v))).strip()[:n]
def u(v): v=t(v,500); return v if v.startswith('https://') else ''
out='libdocs';rep=[]
for f in sorted(glob.glob('research/*.json')):
    slug=os.path.basename(f)[:-5]
    if slug in ('extra','seasons'):continue
    d=json.load(open(f));d={**EXTRA.get(slug,{}),**{k:v for k,v in d.items() if v}}
    th=d.get('theme');assert th in THEMES,(slug,th)
    def dd(xs,key):
        seen=set();r=[]
        for x in xs:
            k=t(x.get('name')).lower()
            if k and k not in seen: seen.add(k);r.append(x)
        return r
    for kk in ('stays','acts'):
        ff=f'research/{kk}/{slug}.json'
        if os.path.exists(ff):
            try:
                nd=json.load(open(ff))
                if nd.get(kk):d[kk]=nd[kk]
            except Exception as e:print('bad',ff,e,file=sys.stderr)
    _n=lambda v:(round(float(v),1) if isinstance(v,(int,float)) and 0<v<=5 else None)
    _c=lambda v:(int(v) if isinstance(v,(int,float)) and v>0 else None)
    stays=[{'name':t(x.get('name'),100),'kind':'rental' if x.get('kind')=='rental' else 'hotel','area':t(x.get('area'),100),'price':t(x.get('price'),60),'why':t(x.get('why'),400),'goodFor':t(x.get('goodFor'),100),'url':u(x.get('url')),**{k:v for k,v in {'google':_n(x.get('google')),'googleN':_c(x.get('googleN')),'ta':_n(x.get('ta')),'taN':_c(x.get('taN'))}.items() if v},**({'rvv':x['rvv'],'rvw':t(x.get('rvw'),200)} if x.get('rvv') in ('ok','watch') else {})} for x in dd(d.get('stays',[]),'name')]
    acts=[{'name':t(x.get('name'),100),'category':x.get('category') if x.get('category') in CATS else 'sights','why':t(x.get('why'),400),'duration':t(x.get('duration'),60),'cost':t(x.get('cost'),60),'kids':bool(x.get('kids')),'url':u(x.get('url')),**({'lux':True} if x.get('lux') else {})} for x in dd(d.get('acts',[]),'name')]
    ef=f'research/eats/{slug}.json'
    if os.path.exists(ef): d['eats']=json.load(open(ef))['eats']
    wf=f'research/wl/{slug}.json'   # fresh Google figures (via Wanderlog): Google comes first
    if os.path.exists(wf):
        W=json.load(open(wf));dropn={n.strip().lower() for n in W.get('drop',[])}
        d['eats']=[dict(x) for x in d.get('eats',[]) if str(x.get('name','')).strip().lower() not in dropn]
        for x in d['eats']:
            w=W['upd'].get(str(x.get('name','')).strip().lower())
            if not w:continue
            x['google'],x['googleN']=w['google'],w['googleN']
            if w['status']!='open':x['rvv']='watch';x['rvw']=('Google lists it as temporarily closed. ' if w['status']=='temp' else 'Some Google listings say temporarily closed; call ahead. ')+str(x.get('rvw') or '')
        d['eats']+=W.get('add',[])
    num=lambda v:(round(float(v),1) if isinstance(v,(int,float)) and 0<v<=5 else None)
    cnt=lambda v:(int(v) if isinstance(v,(int,float)) and v>0 else None)
    KIDW=re.compile(r'\b(kids?|kid-\w+|children|child|little ones|toddlers?|family-friendly|families with)\b',re.I)
    def dekid(w):
        w=w or ''
        if not KIDW.search(w):return w
        out=[]
        for sent in re.split(r'(?<=[.!?])\s+',w):
            segs=[g for g in re.split(r'\s*;\s*',sent) if not KIDW.search(g)]
            if segs:
                t2='; '.join(segs).strip()
                if t2 and t2[-1] not in '.!?':t2+='.'
                out.append(t2)
        r=' '.join(out).strip()
        return r or re.sub(KIDW,'everyone',w)
    RV={}
    for rf in glob.glob('research/reviews/[A-Z].json'):
        for r in json.load(open(rf)):
            if r.get('slug')==slug and r.get('verdict') in ('ok','watch','drop'):RV[r['name'].strip().lower()]=r
    d['eats']=[x for x in d.get('eats',[]) if RV.get(str(x.get('name','')).strip().lower(),{}).get('verdict')!='drop']
    for x in d['eats']:
        r=RV.get(str(x.get('name','')).strip().lower())
        if r:x['rvv']=r['verdict'];x['rvw']=r.get('note','')
    eats=[{'name':t(x.get('name'),100),'cuisine':t(x.get('cuisine'),40),'meal':x.get('meal') if x.get('meal') in MEALS else 'dinner','price':t(x.get('price'),8),'area':t(x.get('area'),80),'why':t(x.get('why'),300),'diet':t(x.get('diet'),200),'kids':bool(x.get('kids')),'url':u(x.get('url')),'google':num(x.get('google')),'googleN':cnt(x.get('googleN')),'yelp':num(x.get('yelp')),'yelpN':cnt(x.get('yelpN')),**({'rvv':x['rvv'],'rvw':t(x.get('rvw'),200)} if x.get('rvv') else {})} for x in dd(d.get('eats',[]),'name')]
    for LL in (stays,acts,eats):
        for x in LL:
            x['why']=t(dekid(x.get('why')),400)
            if x.get('goodFor'):x['goodFor']=t(dekid(x['goodFor']),100)
    asof=d.get('asof') if re.match(r'^\d{4}-\d\d-\d\d$',str(d.get('asof',''))) else '2026-12-24'
    full={'name':t(d['name'],80),'region':t(d.get('region'),80),'theme':th,'asof':asof,'stays':stays,'acts':acts,'eats':eats}
    idx={'name':full['name'],'region':full['region'],'theme':th,'asof':asof,'why':t(d.get('why'),400),'bestFor':t(d.get('bestFor'),100),'travel':t(d.get('travel'),400),'best':SEAS.get(slug) or [int(m) for m in d.get('best',[]) if isinstance(m,int) and 1<=m<=12],'n':{'stays':len(stays),'acts':len(acts),'eats':len(eats)}}
    json.dump(full,open(f'{out}/lib-{slug}.json','w'),separators=(',',':'));json.dump(idx,open(f'{out}/libx-{slug}.json','w'),separators=(',',':'))
    rep.append((slug,th,len(stays),len(acts),len(eats),bool(idx['why']),bool(idx['travel']),os.path.getsize(f'{out}/lib-{slug}.json')))
for r in rep:print(*r)
from collections import Counter;print(Counter(r[1] for r in rep))
