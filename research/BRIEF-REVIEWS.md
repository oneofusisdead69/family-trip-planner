# Low-star review check (shared by all agents)

A family vacation planner keeps restaurants rated 4.0-4.4 on Yelp. The planner (the family's organizer) wants the content of 1-star reviews checked for RELEVANCE to this group before trusting those places. Today is 2026-12-25.

The group: two households (LA and Seattle) traveling together with kids; they prefer casual breakfast/lunch and fancier, more expensive dinners; high-end tastes; no food allergies.

## For each restaurant in your todo file
1. Search for its worst reviews. Useful queries (1-2 per restaurant, 3 max):
   - "<name> <town> 1 star review" / "<name> <town> yelp worst review"
   - "<name> <town> reviews complaints" / "<name> <town> food poisoning"
   Read what the snippets of Yelp, Google, TripAdvisor or other review pages say. yelp.com pages cannot be opened (network block); work from search snippets only. Never invent review content.
2. Classify the complaints you find:
   - RELEVANT (would matter to this family): food poisoning or illness; hygiene (bugs, dirty kitchen, health-code issues); rude or hostile staff, especially toward kids or families; food consistently bad or recent sharp decline (new owners, chef left); billing problems (surprise fees, overcharging, card issues); unsafe or discriminatory treatment; permanently closed or moved.
   - NOT RELEVANT: "too expensive" (they like fancy dinners); long waits or no reservations at a popular place; parking; one person's single off night; complaints about a diet the reviewer chose; reviews older than about 3 years; COVID-era policies; complaints about a dish that is clearly the reviewer's taste.
   Weigh by pattern and recency: one old angry review is noise; several recent ones on the same issue is a pattern.
3. Verdict:
   - "ok": no relevant pattern (or nothing relevant found).
   - "watch": a relevant issue appears more than once or recently, but not disqualifying (e.g. slow/unfriendly service on busy nights, uneven quality). The family should know.
   - "drop": a serious relevant pattern (illness, hygiene, hostile staff, consistent decline) or closed.
   - "unknown": no low-star review content found at all in snippets.

## Output
Write reviews/<group>.json (same folder as your todo file): a JSON array, one object per restaurant, in todo order:
{"slug":"...","name":"exact name from todo","verdict":"ok|watch|drop|unknown","note":"one sentence, plain words, stating what the relevant complaints say (or 'Complaints are mostly about prices and waits.' for ok). Under 160 characters.","seen":"which sources you saw, e.g. Yelp, Google, TripAdvisor","asof":"2026-12-25"}
Save after every ~10 restaurants so progress is never lost. If web search stops working, save and stop immediately, and say how many were done.

Final message: counts per verdict, then one line per "drop" and "watch" with the reason. No JSON.
