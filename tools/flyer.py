"""Printable one-page flyer (US Letter), one copy per family member plus a blank one.

  python3 tools/flyer.py            -> flyer/flyer.html, then flyer/flyer.pdf via Playwright
The QR code points at the permanent GitHub Pages address, which forwards to the
current planner until the Firebase version is live.
"""
import base64, html, io, json, os, subprocess, sys
import qrcode
import qrcode.image.svg

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'flyer')
URL = 'https://oneofusisdead69.github.io/family-trip-planner/'
SHOW_URL = 'oneofusisdead69.github.io/family-trip-planner'
# Names and signature live in flyer/people.json (not committed): {"people": [...], "sign": "..."}
_P = json.load(open(os.path.join(OUT, 'people.json'))) if os.path.exists(os.path.join(OUT, 'people.json')) else {}
PEOPLE = _P.get('people', []) + ['']
SIGN = _P.get('sign', '')
CARDS = [('maui', 'Maui', -7), ('paris', 'Paris', 5), ('tokyo', 'Tokyo', -3), ('banff', 'Banff', 8),
         ('amalfi', '', 0), ('east-africa-safari', 'Safari', -5), ('new-zealand', 'New Zealand', 4)]


def qr_svg():
    q = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M, border=1, box_size=10)
    q.add_data(URL)
    q.make(fit=True)
    img = q.make_image(image_factory=qrcode.image.svg.SvgPathImage)
    buf = io.BytesIO()
    img.save(buf)
    return buf.getvalue().decode()


def card(slug, label, rot):
    p = os.path.join(ROOT, 'pc', slug + '.svg')
    if not os.path.exists(p):
        return ''
    data = base64.b64encode(open(p, 'rb').read()).decode()
    return f'<figure class="pc" style="--r:{rot}deg"><img src="data:image/svg+xml;base64,{data}" alt=""><figcaption>{label}</figcaption></figure>'


def page(name, qr):
    to = f'<p class="to">For {name}</p>' if name else '<p class="to">For you</p>'
    cards = ''.join(card(*c) for c in CARDS)
    return f'''<section class="sheet">
  <div class="tape t1"></div><div class="tape t2"></div>
  {to}
  <h1>Where should we go next?</h1>
  <p class="lead">Merry Christmas! Here's a planner for all six of us, so we can pick our next family trip together.</p>
  <div class="cards">{cards}</div>
  <div class="mid">
    <div class="qrbox"><div class="qr">{qr}</div><p class="scan">Scan with your phone camera</p><p class="url">{SHOW_URL}</p></div>
    <ol class="steps">
      <li><b>Scan the code</b><span>Point your phone's camera at it and tap the link.</span></li>
      <li><b>Sign in with your email</b><span>Then tap your name, and your household and airport fill in for you.</span></li>
      <li><b>Add your picks</b><span>Mark the dates that work, vote on places, stays, things to do and restaurants.</span></li>
      <li><b>Watch it come together</b><span>The planner combines everyone's votes into a day-by-day itinerary.</span></li>
    </ol>
  </div>
  <p class="have"><b>Already researched for us:</b> 63 destinations from Maui to the Galápagos, with luxury resorts, things to do, and restaurants rated 4.5★ or higher on Google.</p>
  <div class="tip"><b>Make it an app:</b> on iPhone, open the link in Safari, tap Share, then <i>Add to Home Screen</i>.</div>
  <p class="sig">{html.escape(SIGN)}</p>
</section>'''


CSS = '''
@import url('https://fonts.googleapis.com/css2?family=Nunito:wght@500;700;800&family=Caveat:wght@600;700&display=swap');
@page{size:Letter;margin:0}
*{box-sizing:border-box}
body{margin:0;font-family:Nunito,system-ui,sans-serif;color:#2c2620;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.sheet{width:8.5in;height:11in;padding:.55in .6in .45in;position:relative;overflow:hidden;page-break-after:always;
  background:#efe3c8 radial-gradient(circle at 20% 10%,rgba(255,255,255,.45),transparent 40%) }
.sheet:last-child{page-break-after:auto}
.tape{position:absolute;width:1.5in;height:.34in;background:rgba(229,80,122,.33)}
.t1{top:.18in;left:.5in;transform:rotate(-8deg)} .t2{top:.22in;right:.55in;transform:rotate(6deg);background:rgba(76,140,227,.33)}
.to{font-family:Caveat,cursive;font-size:34px;margin:0;color:#c23b6b}
h1{font-family:Caveat,cursive;font-size:66px;line-height:1;margin:2px 0 8px}
.lead{font-size:20px;line-height:1.45;margin:0 0 14px;max-width:6.9in}
.cards{display:flex;justify-content:center;gap:0;margin:10px 0 26px;height:1.95in}
.pc{margin:0 -12px;background:#fff;padding:7px 7px 5px;box-shadow:0 3px 8px rgba(0,0,0,.18);transform:rotate(var(--r));width:1.5in}
.pc img{display:block;width:100%;aspect-ratio:4/3;object-fit:cover}
.pc figcaption{font-family:Caveat,cursive;font-size:22px;text-align:center;line-height:1.1;padding-top:2px}
.mid{display:flex;gap:.35in;align-items:flex-start;background:#fffdf6;border-radius:10px;padding:.28in;box-shadow:0 3px 10px rgba(0,0,0,.12);transform:rotate(-.4deg)}
.qrbox{flex:0 0 2.35in;text-align:center}
.qr svg{width:2.35in;height:2.35in;display:block}
.scan{font-weight:800;margin:8px 0 2px;font-size:15px}
.url{font-size:10.5px;margin:0;color:#6b5f52;word-break:break-all}
.steps{list-style:none;margin:0;padding:0;counter-reset:s;display:grid;gap:13px}
.steps li{counter-increment:s;display:grid;grid-template-columns:38px 1fr;column-gap:10px}
.steps li::before{content:counter(s);grid-row:span 2;width:34px;height:34px;border-radius:50%;background:#e5507a;color:#fff;font-weight:800;font-size:18px;display:grid;place-items:center}
.steps li:nth-child(2)::before{background:#2f6fdb}.steps li:nth-child(3)::before{background:#1f9e8c}.steps li:nth-child(4)::before{background:#ef8a2b}
.steps b{font-size:18px}.steps span{font-size:15px;line-height:1.35;color:#4a4036}
.have{margin:22px 0 0;font-size:16px;line-height:1.45}.have b{color:#c23b6b}
.tip{margin:16px 0 0;font-size:14.5px;background:#fff3b8;display:inline-block;padding:9px 14px;border-radius:6px;transform:rotate(.6deg)}
.sig{position:absolute;right:.7in;bottom:.45in;margin:0;font-family:Caveat,cursive;font-size:38px}
'''


def main():
    os.makedirs(OUT, exist_ok=True)
    qr = qr_svg()
    html = f'<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Family trip planner flyer</title><style>{CSS}</style></head><body>' + \
        ''.join(page(n, qr) for n in PEOPLE) + '</body></html>'
    hp = os.path.join(OUT, 'flyer.html')
    open(hp, 'w').write(html)
    js = f"""const {{chromium}}=require('playwright');(async()=>{{const b=await chromium.launch();const p=await b.newPage();
await p.goto('file://{hp}');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(800);
await p.pdf({{path:'{os.path.join(OUT, 'flyer.pdf')}',format:'Letter',printBackground:true,preferCSSPageSize:true}});
await p.setViewportSize({{width:816,height:1056}});await p.screenshot({{path:'{os.path.join(OUT, 'flyer-preview.png')}',clip:{{x:0,y:0,width:816,height:1056}}}});
console.log('fonts:',await p.evaluate(()=>[...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family).join(',')));await b.close()}})();"""
    subprocess.run(['node', '-e', js], check=True)
    print('wrote', os.path.relpath(OUT, ROOT) + '/flyer.pdf', len(PEOPLE), 'pages')


if __name__ == '__main__':
    main()
