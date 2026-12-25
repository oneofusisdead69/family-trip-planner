# Restaurant research pass 2 (shared by all agents)

You are improving the restaurant list of a family vacation planner. Today is 2026-12-24. Follow BRIEF-EATS.md in this folder for the JSON format and the group's style (casual "$"/"$$" breakfast and lunch, fancier "$$$"/"$$$$" dinners, 2-3 treats any price, kid-friendly, no allergies), with these CHANGED rules:

## New rating rule
Keep a restaurant if EITHER:
- Yelp rating 4.0 or higher with 100+ Yelp reviews, OR
- Google rating 4.5 or higher with 100+ Google reviews,
and no rating you found is below those minimums (Yelp under 4.0 or Google under 4.5 means drop it). Record both ratings and review counts when you see them; null when not found. Never guess a rating or count. A rating with no visible review count can't pass, so look for the count.

## Two modes
- **Augment** (a file already exists at eats/<slug>.json): keep every existing entry that still passes (drop ones with under 100 reviews on both sites unless you find a higher count), then ADD restaurants to reach 22-26 total with the meal mix in BRIEF-EATS.md. Prioritize well-known places that were dropped before for being under 4.5 on Yelp but are 4.0+ with many reviews.
- **New** (no eats/<slug>.json yet): build the list from scratch. If eats/<slug>.partial.json exists, start from its entries.

## Save searches (important: the session has a limited web-search budget)
- Use list-style searches that return many places with ratings at once, e.g. "yelp best breakfast <town>", "top 10 dinner restaurants <town> yelp", "<town> restaurants yelp reviews". Snippets of Yelp list pages show ratings and review counts for many places at once.
- Aim for about 25-35 searches per destination.
- If web search stops working (limit reached), immediately write what you have verified so far to eats/<slug>.json with an extra field "partial": true, and say so in your final message. Do not wait or retry.

Validate each file (command in BRIEF-EATS.md). Final message: the validation line per file, plus one short note per destination (e.g. still short, partial). No JSON.
