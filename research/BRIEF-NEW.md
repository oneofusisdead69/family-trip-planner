# New destination research (shared by all agents)

You are adding destinations to a family vacation planner's pre-researched library. Today is 2026-12-25. Work from the project folder /home/user/family-trip. Write ONE file per destination: research/<slug>.json.

## The group
- A group of ADULTS: three households, two in Los Angeles (fly from LAX) and one in Seattle (fly from SEA), traveling together. No kids on this trip, so kid-friendliness does not matter and should not be mentioned.
- They prefer RESORTS, LUXURY HOTELS and HIGH-END EXPERIENCES.
- They are not big on the outdoors: at most 2 easy outdoor/nature outings per destination.
- Food: casual "$"/"$$" breakfast and lunch; fancier "$$$"/"$$$$" dinners; 2-3 treats (coffee, dessert, bakery) at any price. No food allergies.

## JSON shape (exactly)
{"name":"...","region":"...","theme":"<theme id given to you>","asof":"2026-12-25",
 "why":"2 sentences: why this suits a high-end adult group, and the best season",
 "bestFor":"short phrase",
 "travel":"how each household gets there: flight routing and rough times from LAX and from SEA (e.g. 'Nonstop ~11h from LAX; from SEA nonstop ~10h or one stop'); note a sensible first stop if there's no nonstop",
 "best":[month numbers 1-12 that are the best time to go],
 "stays":[...],"acts":[...],"eats":[...]}

### stays: 10-13 items
- 8-11 luxury hotels/resorts: 5-star, Forbes/Michelin-key/AAA top tier, well-known luxury brands, top boutique hotels. Note suites/connecting rooms/villas that suit several couples.
- 1-2 rentals at most, and only upscale (luxury villas or managed residences), kind:"rental".
- For multi-city destinations (New Zealand, Ireland, Scotland, Great Barrier Reef, Bali) cover the 2-3 main bases and say which base in "area".
- Fields: name, kind ("hotel"|"rental"), area, price (rough nightly USD text, e.g. "$900-1,600/night"), why (1-2 sentences), goodFor (short phrase), url (official https or ""), google (number or null), googleN (int or null), ta (TripAdvisor rating or null), taN (int or null), rvv ("ok"|"watch"|"unknown"), rvw (one sentence, under 160 chars).
- Low-review check: at most one search per hotel ("<hotel> complaints" / "<hotel> 1 star review"). "watch" for recent repeated relevant issues: cleanliness, safety, rude staff, worn rooms, surprise fees, renovation or construction in 2026-27, or closures. Ignore "too expensive". "unknown" if nothing found.

### acts: 22-26 items
- At least 8 clearly premium (lux:true): private guides, after-hours or skip-the-line VIP access, private boat/yacht charters, helicopter or seaplane tours, top shows/opera with premium seats, chef's table or cooking classes with known chefs, wine/whisky tastings, spa days, exclusive experiences.
- Also the famous must-sees, with the premium way to do them in "why" or "cost" when one exists.
- At most 2 with category "outdoors". No ordinary restaurants as activities.
- Fields: name, category (exactly one of: water, outdoors, sights, museums, food, parks, adventure, animals, shows, shopping, sports, relax), why (one sentence), duration, cost (rough text), kids (always false), url (official https or ""), lux (true/false).

### eats: 22-26 restaurants
- Mix: at least 4 breakfast, 6 lunch, 9 dinner, 2-3 treats. Spread across the main areas the group would stay in.
- Rating rule. Keep a restaurant only if EITHER Yelp is 4.0+ with 100+ Yelp reviews, OR Google is 4.5+ with 100+ Google reviews; AND no rating you found is below those minimums (Yelp under 4.0 or Google under 4.5 means drop it). Outside the US, Google is usually the useful source; TripAdvisor doesn't count for the rule. Record ratings and review counts only when a snippet clearly shows them; null otherwise. Never guess. A rating without a visible review count can't pass, so look for the count.
- Low-star check for places whose best qualifying rating is Yelp 4.0-4.4 (or Google 4.5-4.6): one search for 1-star review content. Set rvv "ok" | "watch" | "drop" | "unknown" and rvw (one sentence, under 160 chars, what the relevant complaints say). Relevant: illness, hygiene, rude/hostile staff, consistent decline, billing problems, closed. Not relevant: prices, waits, parking, one-off nights, old reviews. Leave out any "drop" place entirely. Skip rvv/rvw for places above that band.
- Fields: name, cuisine (short), meal (breakfast|lunch|dinner|treats), price ("$"-"$$$$"), area, why (one sentence), diet (short note or ""), kids (false), url (official https or ""), google, googleN, yelp, yelpN, plus rvv/rvw when checked.

## Rules
- Only real, currently operating places you saw evidence for in search results. Only https URLs, else "". Keep text short ("why" under 200 characters). Prices in USD, approximate is fine.
- No mention of kids or families anywhere.
- Save searches: use list-style searches ("best luxury hotels <city>", "<city> private tours luxury", "best dinner restaurants <city> google reviews", "michelin <city> restaurants"). About 50 searches per destination in total. Some sites (yelp.com, tripadvisor) can't be opened; work from search snippets.
- Finish and write each destination before starting the next. If web search stops working, write what you have with "partial": true and stop.
- Validate each file:
  python3 -c "import json,sys;d=json.load(open(sys.argv[1]));print(sys.argv[1],d['theme'],d['best'],{k:len(v) for k,v in d.items() if isinstance(v,list)})" research/<slug>.json

Final message: one line per destination with counts (stays, luxury, acts, lux, outdoors, eats by meal) and any notable notes (closures, renovations, thin spots). No JSON.
