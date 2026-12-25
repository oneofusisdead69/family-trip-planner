# Family vacation planner: to do later

Steps 1 and 2 are optional for now: Yelp ratings are good enough. Restaurants with only a Yelp rating already pass the rules.

1. **Tomorrow: add a Google Places API key (you).** In Google Cloud: create a project, turn on billing, enable Places API (New), and create an API key restricted to it. Then on claude.ai: open the cloud environment menu in the session title bar, choose Edit, then Network secrets. Use host `places.googleapis.com` and header `X-Goog-Api-Key`.
2. **Then: look up Google ratings for every restaurant and hotel (Claude).** Once the key works, look up each place's Google rating, review count, price level and open status, remove closed places, then re-upload the library.
3. ~~Restaurant research pass 2~~ Done Dec 24. Still thin: Tokyo (few breakfasts and fancy dinners), Costa Rica (1 breakfast, 1 treat), Coeur d'Alene, Estes Park and Glacier dinners. Allowing restaurantguru.com and wanderlog.com in the environment's network settings would help a future pass.
4. **Optional: read Yelp reviews for the finalists** in your own browser.
5. **Test with one real second account before sharing** the link with everyone.

Working files (research briefs, builder script) are in the session scratchpad. The built library documents are in `libdocs/`.

## Done Dec 25
- Low-review check of all 266 restaurants rated 4.0–4.4 on Yelp (3 removed, 26 flagged).
- High-end pass on hotels and activities for all 36 destinations, for an adult group: 414 stays, 843 activities (342 premium).

## Still open
- Pictures: choose postcards, real photos (needs an email address for Wikimedia), family uploads, or a mix.
- Hotel ratings are mostly missing (search results rarely show them). The Google Places API key (step 1) would fill them.
- Check the Big Sur Highway 1 closure before any Pacific Coast Highway trip.

## Audit, Dec 25
- Fixed 16 code issues: trip changes now save only the changed fields (a tap can no longer undo a lock), scrolling the calendar no longer marks days, stuck requests recover after 10 minutes, restaurant price ranges like $$–$$$ are understood, settings keep their stored values, true counts after filtering, bigger tap targets, plus small safety fixes.
- Library: best suggestions now show first; resorts before rentals; 142 leftover kid mentions removed from descriptions.
- Still thin: dinners in Tokyo (1), Big Island (2), Estes Park (2), Coeur d'Alene (3); breakfasts in Tokyo and Costa Rica (1 each).
- Most restaurant cards have no direct website link (the Google Maps link covers it).
- Shared lists (destinations, hotels, activities, restaurants, costs) can be edited or removed by any family member with edit access. That's fine for family; tighten if needed.

## Pictures, Dec 25
- 36 illustrated postcards (files in pc/, generator in the scratchpad) show on destination cards and in Browse.
- Add photo / Change photo / Remove photo on destination, hotel, activity and restaurant cards. Photos are shrunk to 1600px JPEG on the phone first.
- Next: real Wikimedia photos to replace postcards, once you give an email address for their download rules.

## Moving off Claude (decided Dec 25, host still open)
- Goal: the planner should not permanently live on claude.ai; share by QR code from its own address.
- Host: undecided (Firebase recommended; Supabase the alternative). Revisit.
- Sign-in: email link (no password, no Google or Claude account needed).
- AI research: keep live search, through a small private server function holding an Anthropic API key (separate pay-per-use account).
- Old version: copy the data (profiles, ideas, library, photos) to the new site, check it works, then delete the claude.ai planner.
- Once the new address exists, regenerate share-qr.png for it (current QR points to claude.ai).

## New destinations, Dec 25
- Live in the library (17): Paris, Amsterdam, Rome, Florence & Tuscany, Venice, Barcelona, Madrid, Vienna, Prague, Ireland, Scotland, Bali, New Zealand, Tofino, Okanagan, South Africa (Cape Town & safari), Kenya & Tanzania safari. Library now 53.
- 22 new postcards drawn (also for the 5 still in progress).
- Athens, Berlin, Lisbon, Maine & Nova Scotia and Great Barrier Reef added later the same day. Library now 58.
- Optional restaurant top-ups listed in research/FOLLOWUP.md.
- Added Dec 25 (later): Galápagos, Montevideo & José Ignacio, Santiago & Chile's wine valleys, Jamaica, Twin Farms & Woodstock (Vermont). Library now 63.
- Thin restaurant lists: Jamaica (6; most resorts all-inclusive), Twin Farms (12; meals included there), Galápagos (14; meals on board), Montevideo (15), Santiago (18). Consider a lower Google bar (e.g. 4.4) for some regions.

## Google refresh via Wanderlog (Dec 25)
- Wanderlog list pages embed Google's data (rating, count, star breakdown, open/closed, sample reviews). Allowed hosts added: wanderlog.com (also yelp/r.jina.ai/restaurantguru, which don't work: Yelp 403, Jina needs a key, restaurantguru redirects to a blocked host).
- Pipeline: research/wl/urls/*.json (seed pages) -> python3 tools/wlsweep.py -> research/wl/raw/ -> python3 tools/wlapply.py -> research/wl/<slug>.json -> buildlib applies it (Google decides when present).
- research/wl/nomatch.json lists wrong-branch matches to ignore. Re-run the three steps any time to refresh.
- Result: 841 restaurants got fresh Google figures, 10 closed ones removed, 88 now below Google 4.5 (mostly former Yelp-only passes), 235 added. 1,456 pass in total; every destination has 16+.
