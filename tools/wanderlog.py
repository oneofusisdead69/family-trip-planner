"""Read Google ratings from Wanderlog list pages.
Usage: python3 tools/wanderlog.py URL [URL...]  -> JSON lines, one per place."""
import json,sys,subprocess
def places(url):
    h=subprocess.run(['curl','-sL','-m','40','-A','Mozilla/5.0',url],capture_output=True,text=True,errors='ignore').stdout
    i=h.find('window.__MOBX_STATE__')
    if i<0:return []
    d,_=json.JSONDecoder().raw_decode(h[h.find('=',i)+1:].lstrip());out={}
    def walk(o):
        if isinstance(o,dict):
            if 'name' in o and 'rating' in o and 'placeId' in o:
                g=(o.get('ratingDistribution') or {}).get('Google') or {}
                out[o['placeId']]={'name':o['name'],'google':o.get('rating'),'googleN':o.get('numRatings'),'one':g.get('1'),
                 'status':o.get('businessStatus'),'closed':o.get('permanentlyClosed'),'address':o.get('address'),'website':o.get('website'),
                 'price':o.get('priceLevel'),'placeId':o['placeId'],'desc':o.get('generatedDescription'),
                 'low':[(r.get('rating'),(r.get('time') or '')[:10],(r.get('reviewText') or '')[:300]) for r in o.get('reviews') or [] if (r.get('rating') or 5)<=2]}
            for v in o.values():walk(v)
        elif isinstance(o,list):
            for v in o:walk(v)
    walk(d);return list(out.values())
if __name__=='__main__':
    for u in sys.argv[1:]:
        for p in places(u):print(json.dumps(p,ensure_ascii=False))
