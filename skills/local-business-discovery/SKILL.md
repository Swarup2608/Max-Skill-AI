---
name: local-business-discovery
description: Discovers local businesses in a given location or area, classifies which ones have an official website vs. none, enriches the ones that do with homepage details, and generates an interactive dashboard plus CSV/JSON exports. Use this skill whenever the user asks to find, discover, or list local businesses in an area (e.g. "find dentists in Hyderabad", "coffee shops near Whitefield", "gyms within 10km of me", "businesses near Times Square", "local plumbers in Dallas"), wants to generate local sales/marketing leads, asks to find businesses with or without a website, or asks to "scrape Google Maps" / pull business listings for a city or neighborhood — trigger this skill for that request but note it uses official map APIs rather than scraping Maps directly. Also use for competitor analysis or market research questions about how many businesses in an area have a web presence.
---

# Local Business Discovery

Finds businesses in a location, determines which ones have an official website
and which don't (the latter are useful sales/outreach leads), enriches the
"has website" set with public homepage details, and produces both flat data
files and an interactive HTML dashboard.

## Data source policy — read this first

**Never scrape Google Maps' web interface directly.** It violates Google's
Terms of Service, is fragile (breaks on layout changes, gets CAPTCHA'd), and
there's a compliant alternative that returns the same fields. This skill uses:

1. **OpenStreetMap (default, no API key needed)** — geocoding via Nominatim,
   business search via the Overpass API. Free, no key required. Coverage is
   good in many cities but varies by region and has no ratings/review counts
   (OSM doesn't track those).
2. **Google Places API (optional upgrade)** — if the user has a
   `GOOGLE_PLACES_API_KEY` environment variable set, prefer it for richer data
   (ratings, review counts, accurate hours). Not yet implemented in this skill
   version — see `references/google_places_upgrade.md` for the extension plan
   if the user wants to add it.

If the user explicitly insists on scraping Google Maps' UI, explain briefly
why this skill doesn't do that (ToS + fragility) and offer the OSM/Places path
instead. Don't build a Maps scraper even if asked directly.

## Workflow

### Phase 1 — Parse the request

Extract from the user's message:
- **location** (see "Resolving the location" below — not always required in
  the message itself, since a saved default can supply it)
- **category** (required) — what kind of business (e.g. "dentists", "coffee
  shops"). If genuinely unclear, ask.
- **radius** (optional, default 5000 meters / ~3 miles)
- **max results** (optional, default 100; cap at 500 to keep runtime and
  Overpass load reasonable)

Look up the category in `references/category_mapping.md` to get the right OSM
tag(s). If it's not in the table, use the free-text fallback (`--name-search`
flag on `overpass_search.py`) and tell the user results may be less precise.

### Phase 2 — Resolve and geocode the location

This skill remembers a **default location** across requests (persisted at
`~/.local-business-discovery/last_location.json` via `scripts/location_config.py`),
so the user doesn't have to repeat it every time. Logic:

1. **Message names a specific location** (e.g. "find cafes in Whitefield",
   "businesses in Madhapur") → this is a location *update*. Geocode it fresh:
   ```bash
   python3 scripts/geocode.py "Whitefield, Bangalore"
   ```
   Then save it as the new default so future requests reuse it:
   ```bash
   python3 scripts/location_config.py set --location "Whitefield, Bangalore" \
     --lat <lat> --lon <lon> --display-name "<display_name>"
   ```
   Proceed to Phase 3 with the freshly geocoded coordinates.

2. **Message has no location at all** (e.g. just "find dentists" or "any gyms
   nearby") → check the saved default:
   ```bash
   python3 scripts/location_config.py get
   ```
   - If it returns a saved location, use its cached `lat`/`lon` directly —
     **no need to re-geocode**, that's the whole point of caching it. Mention
     which saved location you're using (e.g. "Using Madhapur, Hyderabad —
     your last location, let me know if you'd like a different one.").
   - If it returns `{}` (nothing saved yet, first-ever run), ask the user
     for a location — don't guess or default to somewhere arbitrary.

3. **"Near me" / device-location phrasing** — Claude Code has no device GPS.
   Treat this the same as case 2: use the saved default if one exists,
   otherwise ask.

This means: "find dentists in Jubilee Hills" always re-searches Jubilee Hills
and remembers it going forward, while a bare "find dentists" after that keeps
using Jubilee Hills until the user names somewhere new.

If geocoding fails, tell the user and ask them to be more specific (add
city/state/country) — and don't overwrite the saved default with a failed
lookup.

### Phase 3 — Search for businesses

```bash
python3 scripts/overpass_search.py --lat 17.385 --lon 78.486 --radius 10000 \
  --tags amenity=dentist --max-results 200
```

For categories mapping to multiple tags, pass them comma-separated
(`--tags amenity=bar,amenity=pub`). This returns a normalized JSON array — one
record per business with `has_website` already computed from OSM's `website`
tag, and `maps_url` pre-built as a clickable Google Maps link
(`https://www.google.com/maps/search/?api=1&query=<lat>,<lon>`) so every
business is one click from viewing on a map, without needing a full embedded
map view.

If the result set is empty or very small (<5) for a plausible urban area,
tell the user OSM coverage may be sparse there rather than implying zero
businesses exist.

### Phase 4 — Enrich websites

```bash
python3 scripts/enrich_website.py businesses.json --output enriched.json
```

For every business with a website, this fetches **only that business's own
homepage** (checking `robots.txt` first, skipping if disallowed) and adds
`homepage_title`, `homepage_description`, `social_links`, `public_emails`,
and `enrichment_status`. This step is polite by default (rate-limited,
timeouts, honest User-Agent) — don't remove those safeguards.

Skip this phase if the user has 100+ "with website" results and just wants a
quick list — ask first, since it adds real wall-clock time (~1.5s/site).

### Phase 5 — Export data files

```bash
python3 scripts/export_results.py enriched.json --outdir research/ \
  --location "Hyderabad" --category "Dentists"
```

Produces `research/businesses.json`, `businesses.csv`, `with-website.csv`,
`without-website.csv`, and `report.md`.

### Phase 6 — Build the dashboard

```bash
python3 scripts/build_dashboard.py research/businesses.json \
  --output research/dashboard.html --location "Hyderabad" --category "Dentists"
```

Produces a self-contained `dashboard.html` (all data embedded, no server
needed) with summary counters, tabs (All / With Website / Without Website),
search, minimum-rating filter, a card grid, and CSV/JSON export + copy-emails
buttons.

**v1 scope note:** map view, charts (rating distribution, website %), and
richer page-load animation are intentionally deferred — see
`references/dashboard_v2_roadmap.md`. Mention this to the user if they ask
for those specifically, and offer to build them as a follow-up.

### Phase 7 — Present results

Use `present_files` (or the equivalent file-sharing mechanism) to hand back
`dashboard.html` plus the CSV/JSON files. Summarize the headline numbers in
chat (total found / with website / without website) — don't just say "done,
see the files."

## Error handling

- **Geocoding fails** → tell the user, ask for a more specific location.
- **Overpass query times out or errors** → retry once after a short delay;
  if it fails again, tell the user the OSM API may be under load and suggest
  trying again shortly, or narrowing the radius.
- **Individual website enrichment fails** (timeout, DNS error, robots
  disallow) → don't fail the whole run; mark that one record's
  `enrichment_status` and continue. Report the skip count in the summary,
  don't silently drop them.
- **Zero results** → report clearly, suggest widening radius or checking the
  category spelling, don't fabricate placeholder businesses.

## Guardrails

- Only collect information already made public by the business itself or by
  the map data source's public API — never bypass logins, paywalls, or
  CAPTCHAs.
- Respect `robots.txt` on every business website fetched.
- Cap results at `--max-results` (hard ceiling 500) and rate-limit outbound
  requests (Nominatim: 1 req/sec; homepage fetches: ~1.5s apart) — this is
  already built into the scripts; don't strip those delays out to go faster.
- Never scrape Google Maps' (or any map provider's) web UI directly.
- Emails are collected only from a business's own homepage HTML — never from
  third-party people-search/data-broker sites, and never guessed/generated.
- This produces **contact lists for outreach**, which can be misused for
  spam. If a user's framing suggests spam/harassment rather than legitimate
  sales, market research, or competitive analysis, flag that plainly rather
  than proceeding.

## File structure produced

```
research/
├── businesses.json        # full normalized dataset
├── businesses.csv
├── with-website.csv
├── without-website.csv
├── report.md               # human-readable summary + lead tables
└── dashboard.html           # interactive dashboard (self-contained)
```
