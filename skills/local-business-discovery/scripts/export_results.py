#!/usr/bin/env python3
"""
Takes the final enriched business list and writes the output file set:
    businesses.json
    businesses.csv
    with-website.csv
    without-website.csv
    report.md

Usage:
    python export_results.py businesses.json --outdir research/ \
        --location "Hyderabad" --category "Dentists"
"""
import sys
import json
import csv
import argparse
import os
from datetime import datetime, timezone

CSV_FIELDS = [
    "name", "category", "rating", "review_count", "phone", "email",
    "website", "has_website", "address", "opening_hours", "lat", "lon",
    "maps_url", "homepage_title", "public_emails", "social_links", "source",
]


def to_csv_row(b: dict) -> dict:
    row = {k: b.get(k, "") for k in CSV_FIELDS}
    if isinstance(row.get("public_emails"), list):
        row["public_emails"] = "; ".join(row["public_emails"])
    if isinstance(row.get("social_links"), dict):
        row["social_links"] = "; ".join(f"{k}:{v}" for k, v in row["social_links"].items())
    return row


def write_csv(path, businesses):
    with open(path, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=CSV_FIELDS)
        writer.writeheader()
        for b in businesses:
            writer.writerow(to_csv_row(b))


def write_report(path, businesses, location, category):
    with_site = [b for b in businesses if b.get("has_website") is True]
    without_site = [b for b in businesses if b.get("has_website") is False]
    unverified = [b for b in businesses if b.get("has_website") is None]
    generated = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")

    lines = [
        f"# Local Business Report: {category or 'All Categories'} in {location}",
        "",
        f"Generated: {generated}",
        "",
        f"- **Total businesses found:** {len(businesses)}",
        f"- **Confirmed with website:** {len(with_site)}",
        f"- **Confirmed without website:** {len(without_site)}",
    ]
    if unverified:
        lines.append(f"- **Website status not checked:** {len(unverified)} (data source didn't return website info this run)")
    lines += [
        "",
        "## Businesses WITHOUT a website (leads)",
        "",
        "| Name | Phone | Address | Rating | Map |",
        "|---|---|---|---|---|",
    ]
    for b in without_site:
        map_link = f"[Map]({b['maps_url']})" if b.get("maps_url") else ""
        lines.append(f"| {b.get('name','')} | {b.get('phone','')} | {b.get('address','')} | {b.get('rating','—')} | {map_link} |")

    lines += [
        "",
        "## Businesses WITH a website",
        "",
        "| Name | Website | Phone | Rating | Map |",
        "|---|---|---|---|---|",
    ]
    for b in with_site:
        map_link = f"[Map]({b['maps_url']})" if b.get("maps_url") else ""
        lines.append(f"| {b.get('name','')} | {b.get('website','')} | {b.get('phone','')} | {b.get('rating','—')} | {map_link} |")

    lines += [
        "",
        "---",
        "_Data sourced from OpenStreetMap (and Google Places API, if configured) "
        "via their official APIs. Website enrichment reads only each business's "
        "own public homepage, respecting robots.txt._",
    ]

    with open(path, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("input_file")
    parser.add_argument("--outdir", default="research")
    parser.add_argument("--location", default="")
    parser.add_argument("--category", default="")
    args = parser.parse_args()

    os.makedirs(args.outdir, exist_ok=True)

    with open(args.input_file) as f:
        businesses = json.load(f)

    with open(os.path.join(args.outdir, "businesses.json"), "w") as f:
        json.dump(businesses, f, indent=2)

    write_csv(os.path.join(args.outdir, "businesses.csv"), businesses)
    write_csv(os.path.join(args.outdir, "with-website.csv"), [b for b in businesses if b.get("has_website") is True])
    write_csv(os.path.join(args.outdir, "without-website.csv"), [b for b in businesses if b.get("has_website") is False])
    write_report(os.path.join(args.outdir, "report.md"), businesses, args.location, args.category)

    print(f"Wrote {len(businesses)} businesses to {args.outdir}/")
    print("Files: businesses.json, businesses.csv, with-website.csv, without-website.csv, report.md")


if __name__ == "__main__":
    main()
