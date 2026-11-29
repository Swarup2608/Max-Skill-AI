# Dashboard v2 roadmap (deferred from v1)

v1 (`scripts/build_dashboard.py`) covers: summary counters with count-up
animation, tabs, search, min-rating filter, card grid, CSV/JSON export,
copy-emails. These are the pieces intentionally left for a v2 pass, once the
core is validated with the user:

## Interactive map

- Use Leaflet.js via CDN (`https://unpkg.com/leaflet@1.9.4/dist/leaflet.js`)
  — free, no API key, works with OSM tiles out of the box.
- Green pins for `has_website: true`, red for `false`, matching the card
  badge colors already defined in the CSS (`--has-site` / `--no-site` vars —
  reuse them for pin colors so the encoding is consistent across the whole
  dashboard).
- Sync map viewport with the active tab/filter state so filtering the list
  also filters visible pins.

## Charts

- Chart.js via CDN. Three charts requested in the original spec:
  - Businesses by rating (histogram/bar)
  - Businesses by area/neighborhood (bar, if `addr:suburb` data is
    available — OSM coverage of this field is inconsistent, may need to
    reverse-geocode or bucket by distance from center instead)
  - Website % (donut/pie — trivial, already have the with/without counts)
- Keep charts in the same dark/glass visual language as the rest of the
  dashboard (see CSS variables at the top of `build_dashboard.py`'s
  `TEMPLATE` string) rather than library default styling.

## Motion polish

- Current v1 has one animation (counter count-up on load). v2 could add:
  a staggered fade/slide-in for cards as they enter (respect
  `prefers-reduced-motion`), and a subtle hover lift on cards.
- Keep it restrained — this is a data/leads tool, not a marketing page.
  Motion should communicate "data is loading/updating," not decorate.

## When to build this

Only after the user has used v1 for real and confirmed the core (data
accuracy, filters, exports) works well. Adding map/charts before that risks
polishing the wrong thing if the underlying data pipeline needs changes.
