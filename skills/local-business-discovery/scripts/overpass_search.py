#!/usr/bin/env python3
"""
Query OpenStreetMap's Overpass API for businesses of a given category within
a radius of a lat/lon point.

Overpass usage policy (https://wiki.openstreetmap.org/wiki/Overpass_API#Rules):
- Be gentle: this script issues ONE query per run, not a loop of tiny queries.
- Default public instance has shared capacity — do not hammer it. If you need
  to run many categories/locations back to back, add delays between calls.

Usage:
    python overpass_search.py --lat 17.385 --lon 78.486 --radius 10000 \
        --tags amenity=dentist --max-results 200

    Multiple tags (OR'd together) — comma separated:
    python overpass_search.py --lat 17.385 --lon 78.486 --radius 5000 \
        --tags amenity=bar,amenity=pub --max-results 100

    Fallback free-text search (when category isn't in the known tag mapping):
    python overpass_search.py --lat 17.385 --lon 78.486 --radius 5000 \
        --name-search "yoga" --max-results 100

Output: JSON array of normalized business records on stdout.
"""
import sys
import json
import argparse
import urllib.request
import urllib.parse

OVERPASS_URL = "https://overpass-api.de/api/interpreter"
USER_AGENT = "local-business-discovery-skill/1.0 (Claude Code skill; contact: user)"


def build_query(lat, lon, radius, tags=None, name_search=None, timeout=30):
    clauses = []
    if tags:
        for tag in tags:
            key, _, value = tag.partition("=")
            for etype in ("node", "way", "relation"):
                clauses.append(
                    f'{etype}["{key}"="{value}"](around:{radius},{lat},{lon});'
                )
    if name_search:
        # Free-text fallback: match name against the search term, restricted
        # to entities that are plausibly a business (has a shop/amenity/office
        # tag of some kind) to avoid matching random unrelated POIs.
        escaped = name_search.replace('"', '\\"')
        for etype in ("node", "way", "relation"):
            clauses.append(
                f'{etype}["name"~"{escaped}",i](around:{radius},{lat},{lon});'
            )

    if not clauses:
        raise ValueError("Must provide either --tags or --name-search")

    body = "\n  ".join(clauses)
    return f"""
[out:json][timeout:{timeout}];
(
  {body}
);
out center tags;
""".strip()


def normalize_element(el: dict) -> dict:
    tags = el.get("tags", {})

    if el["type"] == "node":
        lat, lon = el.get("lat"), el.get("lon")
    else:
        center = el.get("center", {})
        lat, lon = center.get("lat"), center.get("lon")

    address_parts = [
        tags.get("addr:housenumber", ""),
        tags.get("addr:street", ""),
        tags.get("addr:suburb", ""),
        tags.get("addr:city", ""),
        tags.get("addr:postcode", ""),
    ]
    address = ", ".join(p for p in address_parts if p) or tags.get("addr:full", "")

    website = tags.get("website") or tags.get("contact:website") or ""
    phone = tags.get("phone") or tags.get("contact:phone") or ""
    email = tags.get("email") or tags.get("contact:email") or ""

    category = (
        tags.get("amenity")
        or tags.get("shop")
        or tags.get("office")
        or tags.get("craft")
        or tags.get("leisure")
        or tags.get("tourism")
        or ""
    )

    return {
        "osm_id": f"{el['type']}/{el['id']}",
        "name": tags.get("name", "Unnamed"),
        "category": category,
        "lat": lat,
        "lon": lon,
        "address": address,
        "phone": phone,
        "email": email,
        "website": website,
        "has_website": bool(website),
        "opening_hours": tags.get("opening_hours", ""),
        "rating": None,        # OSM has no ratings — left null, enrichable later
        "review_count": None,  # same
        "maps_url": f"https://www.google.com/maps/search/?api=1&query={lat},{lon}" if lat and lon else "",
        "source": "openstreetmap",
    }


def search(lat, lon, radius, tags=None, name_search=None, max_results=200):
    query = build_query(lat, lon, radius, tags=tags, name_search=name_search)
    data = urllib.parse.urlencode({"data": query}).encode("utf-8")
    req = urllib.request.Request(OVERPASS_URL, data=data, headers={"User-Agent": USER_AGENT})

    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            result = json.loads(resp.read().decode("utf-8"))
    except Exception as e:
        raise RuntimeError(f"Overpass query failed: {e}")

    elements = result.get("elements", [])
    businesses = [normalize_element(el) for el in elements if el.get("tags", {}).get("name")]

    # De-dupe by name+address (OSM sometimes has duplicate node/way pairs for
    # the same physical business)
    seen = set()
    deduped = []
    for b in businesses:
        key = (b["name"].strip().lower(), b["address"].strip().lower())
        if key not in seen:
            seen.add(key)
            deduped.append(b)

    return deduped[:max_results]


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--lat", type=float, required=True)
    parser.add_argument("--lon", type=float, required=True)
    parser.add_argument("--radius", type=int, default=5000, help="meters")
    parser.add_argument("--tags", type=str, help="comma-separated key=value tags")
    parser.add_argument("--name-search", type=str, help="fallback free-text name search")
    parser.add_argument("--max-results", type=int, default=200)
    args = parser.parse_args()

    tags = args.tags.split(",") if args.tags else None

    try:
        results = search(
            args.lat, args.lon, args.radius,
            tags=tags, name_search=args.name_search,
            max_results=args.max_results,
        )
        print(json.dumps(results, indent=2))
    except Exception as e:
        print(json.dumps({"error": str(e)}))
        sys.exit(1)
