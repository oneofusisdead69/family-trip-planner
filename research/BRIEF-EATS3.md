# Restaurant research pass 3: Google ratings (shared by all agents)

Follow BRIEF-EATS2.md (and BRIEF-EATS.md) for format, meal mix and the rule, with this focus: these destinations are poorly covered by Yelp, so find GOOGLE ratings with Google review counts. A place passes with Google 4.5+ and 100+ Google reviews (or Yelp 4.0+ with 100+), and no rating found below those minimums.

Where Google numbers show up in search results:
- Restaurant Guru (restaurantguru.com) pages and snippets quote "Google: 4.6 (1,234)" style figures.
- Wanderlog snippets often give "4.6 (2,345) Google" style figures.
- Google Maps snippets themselves sometimes appear ("4.7 ★ (3,210)").
- Search phrasing that works: "<restaurant> <town> google reviews", "best breakfast <town> wanderlog", "<town> restaurant guru top rated".
Record only figures clearly labeled as Google, with the count. Never guess. TripAdvisor figures do not count (you may note them in "why" but leave google/yelp null if that's all there is, and then drop the place).

Write eats/<slug>.json (New mode if it doesn't exist, Augment mode if it does: keep existing passing entries, drop failing ones, then add to reach 22-26). Validate each file. If web search stops working, save what you have with "partial": true and stop. Final message: validation line per file plus one short note per destination. No JSON.
