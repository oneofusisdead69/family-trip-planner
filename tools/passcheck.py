import json,glob,os,sys
P={'breakfast':['$','$$'],'lunch':['$','$$'],'dinner':['$$$','$$$$'],'treats':[]}
def ok(x):
    g=isinstance(x.get('google'),(int,float));y=isinstance(x.get('yelp'),(int,float))
    if not g and not y:return False
    if g and x['google']<4.5:return False
    if y and x['yelp']<4.0:return False
    if not((g and (x.get('googleN') or 0)>=100) or (y and (x.get('yelpN') or 0)>=100)):return False
    al=P.get(x['meal'],[]);return not al or not x.get('price') or x['price'] in al
for p in sorted(glob.glob('libdocs/lib-*.json')):
    d=json.load(open(p));s=os.path.basename(p)[4:-5];e=d['eats'];k=[x for x in e if ok(x)]
    from collections import Counter;c=Counter(x['meal'] for x in k)
    print(f"{s:22} {len(k):2}/{len(e):2}  b{c['breakfast']} l{c['lunch']} d{c['dinner']} t{c['treats']}")
