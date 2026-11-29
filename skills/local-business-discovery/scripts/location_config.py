#!/usr/bin/env python3
"""
Stores and retrieves a "default location" so the user doesn't have to repeat
it on every request. Persisted at ~/.local-business-discovery/last_location.json
(survives across separate skill runs on the same machine).

Behavior this supports:
- User's first request always needs a location.
- Once set, later requests that omit a location reuse the saved one
  (including cached lat/lon, so no re-geocoding needed).
- Any request that names a *different* location updates the saved default
  to that new one and re-geocodes it — it becomes the new default going
  forward.

Usage:
    python3 location_config.py get
        -> prints the saved location as JSON, or {} if none saved yet

    python3 location_config.py set --location "Madhapur, Hyderabad" \
        --lat 17.4483 --lon 78.3915 --display-name "Madhapur, Hyderabad, India"
        -> saves/overwrites the default location
"""
import sys
import os
import json
import argparse
from datetime import datetime, timezone

CONFIG_DIR = os.path.expanduser("~/.local-business-discovery")
CONFIG_PATH = os.path.join(CONFIG_DIR, "last_location.json")


def get() -> dict:
    if not os.path.exists(CONFIG_PATH):
        return {}
    try:
        with open(CONFIG_PATH) as f:
            return json.load(f)
    except (json.JSONDecodeError, OSError):
        return {}


def set_location(location: str, lat: float, lon: float, display_name: str = "") -> dict:
    os.makedirs(CONFIG_DIR, exist_ok=True)
    record = {
        "location": location,
        "lat": lat,
        "lon": lon,
        "display_name": display_name or location,
        "saved_at": datetime.now(timezone.utc).isoformat(),
    }
    with open(CONFIG_PATH, "w") as f:
        json.dump(record, f, indent=2)
    return record


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    sub = parser.add_subparsers(dest="command", required=True)

    sub.add_parser("get")

    set_parser = sub.add_parser("set")
    set_parser.add_argument("--location", required=True)
    set_parser.add_argument("--lat", type=float, required=True)
    set_parser.add_argument("--lon", type=float, required=True)
    set_parser.add_argument("--display-name", default="")

    args = parser.parse_args()

    if args.command == "get":
        print(json.dumps(get(), indent=2))
    elif args.command == "set":
        result = set_location(args.location, args.lat, args.lon, args.display_name)
        print(json.dumps(result, indent=2))
