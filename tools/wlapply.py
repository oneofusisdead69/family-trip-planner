"""Turn research/wl/raw/<slug>.json (Google data via Wanderlog) into research/wl/<slug>.json:
  upd: {lowercase eat name: {google, googleN, one, status}}   fresh Google figures for our restaurants
  drop: [names]   permanently closed on Google
  add: [eat entries]  new places that pass on Google, filling meals up to the brief's minimums
Usage: python3 tools/wlapply.py [slug ...]"""
import json,glob,os,re,sys,math,unicodedata
TARGET={'breakfast':4,'lunch':6,'dinner':9,'treats':3}
FOODC=re.compile(r'restaurant|caf[eé]|coffee|bakery|dessert|ice cream|yogurt|gelat|pastry|patisserie|bistro|brasserie|pizz|steak|sushi|diner|eatery|food|deli|cr[eê]per|chocolat|tea house|grill|tavern|trattoria|osteria|taverna|ramen|noodle|izakaya|confection|donut|brunch|breakfast|seafood|oyster|bbq|barbecue|tapas|kitchen|pub',re.I)
NONFOOD=re.compile(r'hotel|resort|lodging|inn\b|golf|beach|park|museum|tourist|sanctuary|historical|landmark|winery|vineyard|spa\b|store|shop|market|night ?club|casino|tour',re.I)
CHAIN=re.compile(r"starbucks|mugg & bean|mcdonald|subway|tim hortons|dunkin|costa coffee|pret a manger|five guys|shake shack|in-n-out|chipotle|panera|krispy kreme|cheesecake factory|hard rock|margaritaville|on the move|\\btotal\\b|\\bshell\\b|7-eleven|wendy|kfc|burger king|domino|pizza hut|taco bell|hooters|denny|ihop|olive garden|applebee|tgi",re.I)
NOTFIRST=re.compile(r'^(bar|cocktail bar|lounge|night club|bed & breakfast|inn|hotel|lodge|resort hotel|guest house|motel|gas station|convenience store|grocery store|supermarket|tourist attraction|winery|brewery|distillery)$',re.I)
TREATC=re.compile(r'dessert|ice cream|yogurt|gelat|pastry|patisserie|bakery|chocolat|confection|donut|cake|sweet|cr[eê]per',re.I)
BFC=re.compile(r'caf[eé]|coffee|breakfast|brunch|bakery|tea house',re.I)
def norm(s):
    s=unicodedata.normalize('NFKD',str(s)).encode('ascii','ignore').decode().lower().replace('&',' and ')
    s=re.sub(r'\(.*?\)|\|.*$|[-–—:,].*$','',s) if len(s)>25 else s
    s=re.sub(r"[^a-z0-9 ]",' ',s)
    w=[x for x in s.split() if x not in {'the','restaurant','restaurante','ristorante','cafe','bar','and','grill','de','la','le','el','di','by','at','kitchen'}]
    return w
def same(a,b):
    A,B=norm(a),norm(b)
    if not A or not B:return False
    if A==B:return True
    sa,sb=set(A),set(B);j=len(sa&sb)/len(sa|sb)
    if j>=0.6:return True
    ja,jb=' '.join(A),' '.join(B)
    return min(len(ja),len(jb))>=5 and (ja in jb or jb in ja) and j>=0.34
def passes(x):
    g,gn,y,yn=x.get('google'),x.get('googleN') or 0,x.get('yelp'),x.get('yelpN') or 0
    if isinstance(g,(int,float)):return g>=4.5 and gn>=100   # Google decides when we have it
    return isinstance(y,(int,float)) and y>=4.0 and yn>=100
def eats_of(slug):
    ef=f'research/eats/{slug}.json'
    return json.load(open(ef))['eats'] if os.path.exists(ef) else json.load(open(f'research/{slug}.json')).get('eats',[])
def cuisine(p):
    for c in p['cats']:
        c2=re.sub(r'\s*restaurant$','',c,flags=re.I).strip()
        if c2 and c2.lower() not in ('restaurant','food','establishment','point of interest'):return c2[:40]
    return 'Restaurant'
def first(s,n=220):
    s=(s or '').strip();m=re.match(r'(.{40,%d}?[.!?])\s'%n,s+' ');return (m.group(1) if m else s[:n]).strip()
def run(slug):
    P=json.load(open(f'research/wl/raw/{slug}.json'));E=eats_of(slug)
    BADADDR={'twin-farms':r', NH \d'}
    if slug in BADADDR:P=[p for p in P if not re.search(BADADDR[slug],p.get('address') or '')]
    food=[p for p in P if any(FOODC.search(c) for c in p['cats']) and not any(NONFOOD.search(c) and not FOODC.search(c) for c in p['cats'][:1])]
    upd={};drop=[];dropinfo=[];used=set()
    NOM=set(json.load(open('research/wl/nomatch.json')).get(slug,[])) if os.path.exists('research/wl/nomatch.json') else set()
    for x in E:
        if x.get('name') in NOM:continue
        m=[p for p in food if same(x.get('name',''),p['name'])] or [p for p in P if same(x.get('name',''),p['name'])]
        if not m:continue
        p=max(m,key=lambda p:p['googleN'] or 0)
        if (x.get('googleN') or 0)>=100 and (p['googleN'] or 0)<0.35*x['googleN']:continue   # probably another branch
        used.add(p['placeId'])
        st=p['status']
        if 'CLOSED_PERMANENTLY' in st and norm(x['name'])==norm(p['name']):drop.append(x['name']);dropinfo.append([x['name'],p['name'],p.get('address')]);continue
        if 'CLOSED_PERMANENTLY' in st:continue
        upd[x['name'].strip().lower()]={'google':p['google'],'googleN':p['googleN'],'one':p.get('one'),'wl':p['name'],'addr':(p.get('address') or '')[:60],'status':'temp' if st==['CLOSED_TEMPORARILY'] else ('mixed' if 'CLOSED_TEMPORARILY' in st else 'open')}
    def merged(x):
        u=upd.get(x['name'].strip().lower());return {**x,**{k:u[k] for k in ('google','googleN')}} if u else x
    have={m:sum(1 for x in E if x.get('name') not in drop and x.get('meal')==m and passes(merged(x))) for m in TARGET}
    cands=[]
    for p in food:
        if CHAIN.search(p['name']) or (p['cats'] and NOTFIRST.match(p['cats'][0])):continue
        if p['placeId'] in used or p['status']!=['OPERATIONAL'] or any(same(p['name'],x.get('name','')) for x in E):continue
        g,n=p['google'] or 0,p['googleN'] or 0
        if g<4.5 or n<200:continue
        one=(p.get('one') or 0)/max(1,sum((p.get('dist') or {}).values()) or n)
        if one>0.07:continue
        cs=' '.join(p['cats']);h=set(p['hints']);pr=p.get('price')
        if TREATC.search(cs):meal='treats'
        elif BFC.search(cs) or 'breakfast' in h:meal='breakfast'
        elif (pr or 0)>=3 or 'fine' in h:meal='dinner'
        else:meal='lunch'
        score=g+0.12*math.log10(n)+(0.08 if 'fine' in h else 0)+0.01*p['lists']-one
        cands.append((score,meal,one,p))
    add=[]
    for sc,meal,one,p in sorted(cands,key=lambda c:-c[0]):
        if have[meal]>=TARGET[meal]:continue
        have[meal]+=1;pr=p.get('price')
        add.append({'name':re.split(r'\s+[|–—]\s+|\s+-\s+',p['name'])[0][:100],'cuisine':cuisine(p),'meal':meal,'price':'$'*pr if pr else '','area':p['town'],
            'why':first(p.get('desc')) or f"{cuisine(p)} in {p['town']}.",'diet':'','kids':False,
            'url':re.sub(r'\?utm_.*$','',p.get('website') or '') if (p.get('website') or '').startswith('https://') else '',
            'google':p['google'],'googleN':p['googleN'],'yelp':None,'yelpN':None,
            'rvv':'ok' if one<=0.04 else 'watch','rvw':f"1-star Google reviews: {one*100:.0f}% of {p['googleN']}.",'src':'wanderlog'})
    out={'asof':'2026-12','upd':upd,'drop':drop,'dropinfo':dropinfo,'add':add,'have':have}
    json.dump(out,open(f'research/wl/{slug}.json','w'),ensure_ascii=False,indent=1)
    return slug,len(E),len(upd),len(drop),len(add),have
if __name__=='__main__':
    for s in sys.argv[1:] or sorted(os.path.basename(f)[:-5] for f in glob.glob('research/wl/raw/*.json')):print(*run(s))
