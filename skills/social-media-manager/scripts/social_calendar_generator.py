#!/usr/bin/env python3
"""
social_calendar_generator.py

Generates a balanced social media content calendar from a set of content
pillars, target platforms, and a weekly posting cadence.

Usage:
    python3 social_calendar_generator.py [--config calendar.json] [--start 2026-06-15]
                                          [--weeks 4] [--markdown] [--json]

If --config is omitted, an embedded demo configuration is used so the script
is runnable out of the box.

Config file format (JSON):
{
  "platforms": [
    {"name": "LinkedIn", "posts_per_week": 4},
    {"name": "Instagram", "posts_per_week": 5}
  ],
  "pillars": [
    {"name": "Educational", "weight": 40},
    {"name": "Behind the Scenes", "weight": 20},
    {"name": "Social Proof", "weight": 15},
    {"name": "Engagement", "weight": 15},
    {"name": "Promotional", "weight": 10}
  ]
}

Pillar weights should sum to 100 (they are normalized if not).
"""

import argparse
import json
import sys
from datetime import datetime, timedelta

DEMO_CONFIG = {
    "platforms": [
        {"name": "LinkedIn", "posts_per_week": 4},
        {"name": "Instagram", "posts_per_week": 5},
    ],
    "pillars": [
        {"name": "Educational", "weight": 40},
        {"name": "Behind the Scenes", "weight": 20},
        {"name": "Social Proof", "weight": 15},
        {"name": "Engagement", "weight": 15},
        {"name": "Promotional", "weight": 10},
    ],
}

FORMAT_BY_PILLAR = {
    "Educational": "Carousel / How-to",
    "Behind the Scenes": "Photo / Short video",
    "Social Proof": "Case study / Testimonial",
    "Engagement": "Poll / Question",
    "Promotional": "Product feature / Launch",
}


def load_config(path):
    if path is None:
        return DEMO_CONFIG
    with open(path, "r") as f:
        return json.load(f)


def normalize_weights(pillars):
    total = sum(p["weight"] for p in pillars)
    if total <= 0:
        raise ValueError("Pillar weights must sum to a positive number")
    return [
        {"name": p["name"], "weight": p["weight"] / total} for p in pillars
    ]


def build_pillar_sequence(pillars, length):
    """Round-robin allocation weighted by pillar percentage, avoiding
    back-to-back repeats of the same pillar where possible."""
    norm = normalize_weights(pillars)
    counts = {p["name"]: 0 for p in norm}
    targets = {p["name"]: p["weight"] * length for p in norm}

    sequence = []
    last = None
    for _ in range(length):
        # Choose the pillar furthest behind its target share, excluding the
        # immediately previous pillar unless it's the only option left.
        candidates = sorted(
            targets.keys(),
            key=lambda name: (targets[name] - counts[name]),
            reverse=True,
        )
        choice = None
        for name in candidates:
            if name != last or len(candidates) == 1:
                choice = name
                break
        if choice is None:
            choice = candidates[0]
        sequence.append(choice)
        counts[choice] += 1
        last = choice
    return sequence


def generate_calendar(config, start_date, weeks):
    platforms = config["platforms"]
    pillars = config["pillars"]

    calendar = []
    for platform in platforms:
        per_week = platform["posts_per_week"]
        total_posts = per_week * weeks
        pillar_seq = build_pillar_sequence(pillars, total_posts)

        # Spread posts evenly across each week (Mon-Sun), skipping ahead by
        # roughly 7/per_week days between posts.
        entries = []
        day_cursor = 0
        for week in range(weeks):
            week_start = start_date + timedelta(days=7 * week)
            step = 7 / per_week
            for i in range(per_week):
                post_date = week_start + timedelta(days=round(i * step))
                idx = week * per_week + i
                pillar_name = pillar_seq[idx]
                entries.append(
                    {
                        "date": post_date.strftime("%Y-%m-%d"),
                        "day": post_date.strftime("%A"),
                        "week": week + 1,
                        "platform": platform["name"],
                        "pillar": pillar_name,
                        "format": FORMAT_BY_PILLAR.get(pillar_name, "TBD"),
                    }
                )
        calendar.extend(entries)

    calendar.sort(key=lambda e: (e["date"], e["platform"]))
    return calendar


def to_markdown(calendar, weeks):
    lines = [f"# Social Media Content Calendar ({weeks} weeks)\n"]
    current_week = None
    for entry in calendar:
        if entry["week"] != current_week:
            current_week = entry["week"]
            lines.append(f"\n## Week {current_week}\n")
            lines.append("| Date | Day | Platform | Pillar | Format |")
            lines.append("|------|-----|----------|--------|--------|")
        lines.append(
            f"| {entry['date']} | {entry['day']} | {entry['platform']} | "
            f"{entry['pillar']} | {entry['format']} |"
        )
    return "\n".join(lines) + "\n"


def main():
    parser = argparse.ArgumentParser(description="Generate a social media content calendar.")
    parser.add_argument("--config", help="Path to a JSON config file with platforms + pillars")
    parser.add_argument("--start", default=datetime.today().strftime("%Y-%m-%d"),
                         help="Calendar start date, YYYY-MM-DD (default: today)")
    parser.add_argument("--weeks", type=int, default=4, help="Number of weeks to generate (default: 4)")
    parser.add_argument("--markdown", action="store_true", help="Print output as a Markdown table")
    parser.add_argument("--json", dest="as_json", action="store_true", help="Print output as JSON")
    args = parser.parse_args()

    try:
        config = load_config(args.config)
        start_date = datetime.strptime(args.start, "%Y-%m-%d")
    except (ValueError, FileNotFoundError, json.JSONDecodeError) as e:
        print(f"Error: {e}", file=sys.stderr)
        sys.exit(1)

    calendar = generate_calendar(config, start_date, args.weeks)

    if args.as_json:
        print(json.dumps(calendar, indent=2))
    elif args.markdown:
        print(to_markdown(calendar, args.weeks))
    else:
        # Default: simple table to stdout
        for entry in calendar:
            print(f"{entry['date']} ({entry['day']}) [{entry['platform']}] "
                  f"{entry['pillar']} — {entry['format']}")


if __name__ == "__main__":
    main()
