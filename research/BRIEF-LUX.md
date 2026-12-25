# High-end scrub of stays and activities (shared by all agents)

A family vacation planner keeps a researched library for 36 destinations. The planner says this group prefers RESORTS and HIGH-END EXPERIENCES. Two households (from Los Angeles and Seattle) travel together with kids. They are not big on the outdoors: at most one easy hike/nature outing per trip. Today is 2026-12-25.

Your input per destination: /tmp/claude-0/s/013591290197/scratchpad/lib/<slug>.json (keys "stays" and "acts"). Write:
- stays/<slug>.json  -> {"stays":[...]}
- acts/<slug>.json   -> {"acts":[...]}
(both in /tmp/claude-0/s/013591290197/scratchpad/lib/). Validate each with: python3 -c "import json,sys;d=json.load(open(sys.argv[1]));k=list(d)[0];print(sys.argv[1],k,len(d[k]))" <file>

## Stays: 10-14 items
- Keep existing luxury resorts and top hotels (5-star, Forbes/AAA top tier, well-known luxury brands, or the best family resort in town). DROP budget and mid-range chains (Hampton, Residence Inn, SpringHill, Holiday Inn, Best Western, Marriott Courtyard, motels) and ordinary condos.
- ADD high-end options until there are 8-11 hotels/resorts: luxury resorts, family suites, club levels, all-inclusive luxury (Mexico/Caribbean), top lodges. Where a place truly has no luxury (national-park gateways), keep the best 3-4 options there and add the nearest luxury base within ~1.5 hours (e.g. Zion: Amangiri, Under Canvas/Ambiente-style glamping, Red Mountain Resort; say the drive in "why").
- 2-3 rentals at most, and only upscale: luxury villas/estate homes or residence-style resort villas that fit two families (e.g. "Montage Residences", "Four Seasons Private Residences", luxury villa areas via a managed agency). kind:"rental".
- Cruises (alaska-cruise, caribbean-cruise, mexican-riviera): items are ship + suite tier with kids programs: Disney Concierge, NCL The Haven, MSC Yacht Club, Royal Caribbean Royal Suite Class, Celebrity The Retreat, Princess suites, plus a luxury pre-cruise hotel in the port city. kind:"hotel".
- Fields: name, kind ("hotel"|"rental"), area, price (rough nightly USD text, e.g. "$900-1,600/night"), why (1-2 sentences: what makes it high-end AND good for two families with kids: suites, connecting rooms, kids club, pools), goodFor (short phrase), url (official https or ""), google (number or null), googleN (int or null), ta (TripAdvisor rating or null), taN (int or null), rvv ("ok"|"watch"|"unknown"), rvw (one sentence, under 160 chars).
- Ratings: record Google and/or TripAdvisor rating with review count when search snippets show them clearly labeled. Never guess. Prefer places at 4.5+ on either; drop places clearly under 4.3.
- Low-review check (rvv/rvw), one search per hotel at most, e.g. "<hotel> 1 star review" or "<hotel> complaints": "watch" for recent repeated relevant issues (cleanliness/bugs, safety, rude staff to families, worn rooms after decline, surprise fees beyond normal resort fees, construction/renovation noise in 2026-27). Ignore "too expensive". "unknown" if nothing found.

## Activities: 22-28 items
- Keep the best existing items, DROP cheap/low-value filler and drop hiking/nature beyond the 2 best easy outdoor options (category "outdoors").
- ADD premium experiences until at least 8 are clearly high-end: private or small-group guided tours, VIP/skip-the-line or after-hours access (theme-park VIP tours, private museum tours), private boat/yacht/catamaran charters, helicopter or seaplane tours, top shows with premium seating, chef's table/cooking class with a known chef, resort spa days (relax), exclusive wildlife encounters. Keep family-friendly ones.
- Also keep crowd-pleasers kids love (theme parks, aquariums, water fun, famous sights), now with the premium way to do them in "why" or "cost" when one exists (e.g. "Lightning Lane Premier Pass").
- Fields: name, category (exactly one of: water, outdoors, sights, museums, food, parks, adventure, animals, shows, shopping, sports, relax), why (one sentence), duration, cost (rough, text), kids (true/false), url (official https or ""), lux (true for premium experiences, else false).
- No ordinary restaurants as activities.

## Budget and saving
- About 15-20 web searches per destination in total. Use list-style searches ("best luxury resorts <place> for families", "<place> private tours luxury", "<place> VIP experiences").
- Finish each destination (both files) before starting the next. If web search stops working, write what you have, add "partial": true to the file(s) not finished, and stop.

Final message: per destination one line "slug: stays N (luxury K, rentals R), acts N (lux L, outdoors O)" plus any notable notes (closures, renovations, watch items). No JSON.
