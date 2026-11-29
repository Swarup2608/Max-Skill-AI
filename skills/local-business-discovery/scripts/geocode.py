#!/usr/bin/env python3
"""
Geocode a free-text location string into (lat, lon) using OpenStreetMap's
Nominatim service.

Nominatim usage policy (https://operations.osmfoundation.org/policies/nominatim/):
- Max 1 request/second
- Must set a descriptive User-Agent (with contact info if possible)
- No heavy bulk geocoding — this script is for single lookups, not batches

Usage:
    python geocode.py "Hyderabad, India"
    python geocode.py "Times Square, New York"

Output (stdout, JSON):
    {"lat": 17.385044, "lon": 78.486671, "display_name": "...", "bbox": [...]}
"""
import sys
import json
import time
import urllib.request
import urllib.parse

NOMINATIM_URL = "https://nominatim.openstreetmap.org/search"
USER_AGENT = "local-business-discovery-skill/1.0 (Claude Code skill; contact: user)"


def geocode(location: str) -> dict:
    params = {
        "q": location,
        "format": "json",
        "limit": 1,
        "addressdetails": 1,
    }
    url = f"{NOMINATIM_URL}?{urllib.parse.urlencode(params)}"
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})

    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            data = json.loads(resp.read().decode("utf-8"))
    except Exception as e:
        raise RuntimeError(f"Geocoding request failed: {e}")

    if not data:
        raise ValueError(
            f"Could not find a location matching '{location}'. "
            "Try a more specific query (e.g. add city/country)."
        )

    result = data[0]
    return {
        "lat": float(result["lat"]),
        "lon": float(result["lon"]),
        "display_name": result.get("display_name", location),
        "bbox": [float(x) for x in result.get("boundingbox", [])],
    }


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(json.dumps({"error": "Usage: geocode.py <location string>"}))
        sys.exit(1)

    location = " ".join(sys.argv[1:])
    try:
        result = geocode(location)
        print(json.dumps(result, indent=2))
    except Exception as e:
        print(json.dumps({"error": str(e)}))
        sys.exit(1)
    finally:
        # Respect rate limit even on single calls invoked in a loop by a caller
        time.sleep(1)
