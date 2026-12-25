"""Crawl Wanderlog food lists for each destination.
Reads research/wl/urls/urls-*.json ({slug:[{town,url}]}), follows each seed page's links to the
same town's other food lists, and writes research/wl/raw/<slug>.json (one record per Google place).
Usage: python3 tools/wlsweep.py [slug ...]"""
import json,glob,os,re,sys,time,subprocess
from concurrent.futures import ThreadPoolExecutor
FOOD=re.compile(r'restaurant|breakfast|brunch|lunch|dinner|dining|food|eat|cafe|coffee|baker|dessert|ice-cream|gelato|pastr|seafood|steak|sushi|pizza|tapas|bistro|romantic|brasserie|tavern|patisser|chocolate|sweet|donut|croissant|ramen|tacos?|bbq|barbecue|jerk|crab|lobster|oyster|fish')
NOT=re.compile(r'hotel|things-to-do|attraction|nightlife|shopping|mall|car-rental|museum|park|beach|spa|hike|hiking|swim-up|lounge|club|casino|resort|bars?-|-bars|pubs?|brewer|wine-bar|cocktail|rooftop-bar|photo|view|neighborhood|market|gay|vegan')
HINT=[('treats',r'dessert|ice-cream|gelato|baker|pastr|cake|chocolate|donut|cookie|patisser|sweet|croissant|cupcake|crepe'),
      ('breakfast',r'breakfast|brunch|cafe|coffee|bagel|pancake'),
      ('lunch',r'lunch|cheap|street-food|sandwich|casual|fast-food|food-truck|pizza|tacos?|burger|patties|deli|bbq|ramen|jerk|fish-and-chips'),
      ('fine',r'fine-dining|romantic|michelin|upscale|expensive|tasting|nice-restaurants|fancy|luxury|special-occasion'),
      ('dinner',r'dinner|steak|seafood|sushi|oyster|lobster|crab')]
def get(url):
    for a in range(3):
        r=subprocess.run(['curl','-sL','-m','45','-A','Mozilla/5.0',url],capture_output=True,text=True,errors='ignore').stdout
        if 'window.__MOBX_STATE__' in r:return r
        time.sleep(2+a*3)
    return ''
def parse(h):
    i=h.find('window.__MOBX_STATE__')
    if i<0:return []
    try:d,_=json.JSONDecoder().raw_decode(h[h.find('=',i)+1:].lstrip())
    except Exception:return []
    out=[]
    def walk(o):
        if isinstance(o,dict):
            if 'name' in o and 'rating' in o and 'placeId' in o:out.append(o)
            for v in o.values():walk(v)
        elif isinstance(o,list):
            for v in o:walk(v)
    walk(d);return out
def town_of(url):
    m=re.search(r'-in-([a-z0-9-]+)$',url.rstrip('/'));return m.group(1) if m else None
def crawl(slug,seeds,cap=9):
    P={}
    for s in seeds:
        seed=s['url'].split('?')[0];tw=town_of(seed);seen=set();queue=[seed]
        while queue and len(seen)<cap:
            u=queue.pop(0)
            if u in seen:continue
            seen.add(u);h=get(u)
            if not h:continue
            ls=u.rsplit('/',1)[-1];hints={k for k,rx in HINT if re.search(rx,ls)}
            for o in parse(h):
                g=(o.get('ratingDistribution') or {}).get('Google') or {}
                p=P.setdefault(o['placeId'],{'name':o['name'],'placeId':o['placeId'],'town':s['town'],'cats':o.get('categories') or [],
                    'price':o.get('priceLevel'),'address':o.get('address'),'website':o.get('website'),'desc':o.get('generatedDescription') or o.get('description'),
                    'hints':[],'status':set(),'lists':0})
                p['google']=o.get('rating');p['googleN']=o.get('numRatings');p['one']=g.get('1');p['dist']=g
                p['status'].add('CLOSED_PERMANENTLY' if o.get('permanentlyClosed') else (o.get('businessStatus') or 'OPERATIONAL'))
                p['hints']=sorted(set(p['hints'])|hints);p['lists']+=1
                p['low']=[(r.get('rating'),(r.get('time') or '')[:10],(r.get('reviewText') or '')[:400]) for r in o.get('reviews') or [] if (r.get('rating') or 5)<=2][:4]
            if tw:
                for l in re.findall(r'href="(/list/geoCategory/\d+/[a-z0-9-]+)"',h):
                    full='https://wanderlog.com'+l;nm=l.rsplit('/',1)[-1]
                    if nm.endswith('-in-'+tw) and FOOD.search(nm) and not NOT.search(nm) and full not in seen:queue.append(full)
    for p in P.values():p['status']=sorted(p['status'])
    return P
if __name__=='__main__':
    os.makedirs('research/wl/raw',exist_ok=True)
    U={}
    for f in sorted(glob.glob('research/wl/urls/urls-*.json')):U.update(json.load(open(f)))
    todo=[s for s in (sys.argv[1:] or sorted(U)) if U.get(s)]
    def job(s):
        P=crawl(s,U[s]);json.dump(list(P.values()),open(f'research/wl/raw/{s}.json','w'),ensure_ascii=False)
        return s,len(P)
    with ThreadPoolExecutor(4) as ex:
        for s,n in ex.map(job,todo):print(s,n,flush=True)
