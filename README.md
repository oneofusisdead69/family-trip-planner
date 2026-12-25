# Family vacation planner

A phone-first trip planner for the family: dates, destinations, hotels, activities, restaurants, costs and a review/lock step.

**Live app:** https://claude.ai/artifact/7cd2GvvEnd8KNMgHD3NpRL (hosted as a Claude artifact; `share-qr.png` opens it).
The live app keeps the family's data (trips, votes, profiles, photos, the destination library) in the artifact's own database, not in this repository.

## What's here
- `index.html`: the whole app.
- `pc/`: the 36 destination postcards served with the app.
- `libdocs/`: the destination library as uploaded to the app's database (`lib-*` full lists, `libx-*` index).
- `research/`: raw research per destination, plus the research briefs.
- `tools/buildlib.py`: builds `libdocs/` from `research/`. `tools/passcheck.py`: counts restaurants that pass the rating and price rules.
- `tools/postcards/`: draws the postcards (`python3 tools/postcards/build.py`).
- `tests/`: browser tests with a mock database (`node tests/e2e.js`). Run everything from this folder.
- `TODO.md`: open items and history.
