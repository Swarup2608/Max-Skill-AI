# Future upgrade: Google Places API as a data source

Not implemented in v1. This is the plan for when the user has a
`GOOGLE_PLACES_API_KEY` and wants richer data (ratings, review counts,
accurate opening hours) than OpenStreetMap provides.

## Approach

Use the **Places API (New)** — `places:searchNearby` or `places:searchText`
endpoint, not the legacy scraping-adjacent "Place Search" that's deprecated.

```
POST https://places.googleapis.com/v1/places:searchNearby
X-Goog-Api-Key: $GOOGLE_PLACES_API_KEY
X-Goog-FieldMask: places.displayName,places.formattedAddress,places.location,
                  places.rating,places.userRatingCount,places.websiteUri,
                  places.nationalPhoneNumber,places.regularOpeningHours,
                  places.primaryType

{
  "includedTypes": ["dentist"],
  "maxResultCount": 20,
  "locationRestriction": {
    "circle": { "center": {"latitude": ..., "longitude": ...}, "radius": 10000 }
  }
}
```

Note the API caps at 20 results per call and requires pagination via
`nextPageToken` for more, up to a documented max. Respect Google's rate
limits and pricing — searchNearby and searchText are billed per request.

## Normalizing to the same schema

Output should map to the same fields `overpass_search.py` produces (`name`,
`category`, `lat`, `lon`, `address`, `phone`, `website`, `has_website`,
`opening_hours`, `rating`, `review_count`, `maps_url`, `source="google_places"`)
so downstream `enrich_website.py`, `export_results.py`, and
`build_dashboard.py` need zero changes.

For `maps_url`, prefer a `place_id`-based deep link when the Places API
result includes one — it's more precise than a bare lat/lon search:
`https://www.google.com/maps/place/?q=place_id:{place_id}`. Fall back to
the lat/lon search URL (same pattern `overpass_search.py` uses) if no
`place_id` is available.

## Auto-detection

In Phase 3 of SKILL.md, check for `GOOGLE_PLACES_API_KEY` in the environment
first; if present, call the (to-be-built) `google_places_search.py` instead
of `overpass_search.py`, else fall back to OSM. Keep the CLI interface
identical between the two scripts (same flags) so the calling logic in
SKILL.md doesn't need branching beyond picking which script to invoke.

## Category mapping

Google Places uses its own type taxonomy (https://developers.google.com/maps/documentation/places/web-service/place-types)
which is different from OSM's tags — will need a second mapping table,
`references/google_places_category_mapping.md`, when this is built.
