# Restaurant re-research brief (shared by all agents)

You are improving the restaurant list of a family vacation planner. Today is 2026-12-24. For EACH destination assigned to you:

1. Read the current list at /tmp/claude-0/s/013591290197/scratchpad/lib/<slug>.json (field "eats") as starting candidates. You may keep, drop or add restaurants.
2. Use web search to build a NEW list of 22 to 26 restaurants that fit this group's style:
   - **Breakfast (7-8) and lunch (7-8): casual**, price "$" or "$$". Cafes, brunch spots, taquerias, poke shops, delis, local favorites. Kid-friendly.
   - **Dinner (7-8): fancier**, price "$$$" or "$$$$". Destination restaurants, chef-driven, great views, special-occasion. Families with kids are welcome (note in "why" if better for older kids).
   - **Treats (2-3)**: dessert, coffee, shave ice, gelato. Any price.
   - Spread across the main areas of the destination. No one has food allergies.
3. **Ratings: Google and Yelp, 4.5 stars or higher.** For each restaurant, search for its ratings (e.g. "<name> <city> yelp", "<name> <city> google reviews"). Record what you see in search results:
   - "google": the Google rating as a number (e.g. 4.6) or null if you couldn't find it; "googleN": review count or null.
   - "yelp": the Yelp rating as a number or null; "yelpN": review count or null.
   - Include a restaurant ONLY if every rating you found is 4.5 or higher AND at least one of the two was found. Prefer ones where both were found. Yelp ratings run lower than Google's, so expect to search widely; places with many reviews count for more.
   - Never guess a rating. If a search snippet shows it, use it. If you can't see one, null.
4. Also confirm it's currently open (not permanently closed) from recent results.

## Output: /tmp/claude-0/s/013591290197/scratchpad/lib/eats/<slug>.json
{"slug":"<slug>","asof":"2026-12-24","eats":[{"name":"","cuisine":"short","meal":"breakfast|lunch|dinner|treats","price":"$|$$|$$$|$$$$","area":"neighborhood/town","why":"one sentence, under 200 characters","diet":"vegetarian-friendly etc, or empty","kids":true,"url":"official https site or empty","google":4.6,"googleN":1200,"yelp":4.5,"yelpN":800}]}

Validate each file: python3 -c "import json,sys,collections;d=json.load(open(sys.argv[1]));e=d['eats'];print(sys.argv[1],len(e),collections.Counter(x['meal'] for x in e),sum(1 for x in e if x.get('google') and x.get('yelp')),'with both')" PATH

Final message: just the line printed for each file, plus one sentence on anything notable (e.g. a destination where few places reach 4.5 on Yelp). Do not paste JSON.
