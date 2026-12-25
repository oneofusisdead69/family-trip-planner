# Research brief (shared by all agents)

You are researching travel options for a family vacation planner app. For EACH destination assigned to you, use web search extensively to build a library of REAL, currently operating places, and write ONE JSON file per destination to the given path. Today is 2026-12-24.

The family lives in Los Angeles and Seattle (two households meeting up). Parents plus kids (ages unknown), mixed budget. No one has food allergies, so do not filter restaurants for diets (mention vegetarian-friendly in passing if notable). Verify places still operate.

## JSON shape (exactly)
{"name":"...","region":"...","theme":"<theme id given>","asof":"2026-12-24",
 "why":"2 sentences on why this suits a family, and the best season",
 "bestFor":"short phrase",
 "travel":"how each household gets there, with rough door-to-door or flight times from LAX and from SEA (e.g. 'Nonstop ~5h30 from LAX, ~6h from SEA')",
 "stays":[...],"acts":[...],"eats":[...]}

- "stays": 15 to 18 items: ~10 hotels/resorts/lodges across budget levels, and ~5-8 vacation rentals (named condo/cabin/villa complexes or rental areas commonly booked on Vrbo/Airbnb; name the complex/area if you can't confirm a single listing). Prefer places that can fit two families (suites, multi-bedroom). Fields: name, kind ("hotel" or "rental"), area, price (rough nightly price in USD as text, e.g. "$250-400/night"), why (1-2 sentences on why it suits a family), goodFor (short phrase), url (official https URL or "").
- "acts": 25 to 30 activities. Fields: name, category (exactly one id from: water, outdoors, sights, museums, food, parks, adventure, animals, shows, shopping, sports, relax), why (one sentence), duration (e.g. "half day"), cost (rough cost as text, e.g. "$35/adult, $25/child" or "Free"), kids (true/false: good for young kids), url (official https or ""). Spread across categories; no ordinary restaurants as activities. Note seasonality in "why" when relevant.
- "eats": 25 to 30 restaurants. Fields: name, cuisine (short), meal (exactly one of: breakfast, lunch, dinner, treats), price ("$" to "$$$$"), area, why (one sentence), diet (short note or ""), kids (true/false), url (official https or ""). At least 4 breakfast, 6 lunch, 10 dinner, 4 treats/coffee/dessert.

## Rules
- Only https URLs, else "". Keep text short ("why" under 200 characters).
- No invented places: every item must be something you saw evidence for in search results. Prices approximate are fine (the app shows the "as of" date).
- Write each file, then validate: python3 -c "import json,sys;d=json.load(open(sys.argv[1]));print(sys.argv[1],{k:len(v) for k,v in d.items() if isinstance(v,list)})" PATH
- Final message: just the counts per file (do not paste JSON).
