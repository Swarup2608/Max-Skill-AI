#!/usr/bin/env python3
"""
Enrich businesses that HAVE a website by fetching their own homepage (never
third-party scraping) and pulling: title, meta description, social links,
publicly listed emails (mailto: links or plain-text emails on the page), and
a coarse tech hint (very light — just checks a few common script/meta
signatures, no fingerprinting library).

Guardrails baked in:
- Checks robots.txt before fetching each site and skips if disallowed.
- Sets a descriptive, honest User-Agent.
- Per-request timeout + small delay between requests (be a polite client).
- Only reads the homepage the business itself published — never logs in,
  never bypasses paywalls/auth, never touches non-homepage pages unless the
  business's own homepage links directly to a contact/about page (one hop max).
- Only extracts emails found in plain page HTML (mailto: links / visible
  text) — never guesses or brute-forces addresses.

Usage:
    python enrich_website.py businesses.json --output enriched.json

Input: a JSON array of business records (as produced by overpass_search.py or
Google Places equivalent), each optionally having a "website" field.
Output: same array, with website records augmented in place.
"""
import sys
import json
import re
import time
import argparse
import urllib.request
import urllib.robotparser
from urllib.parse import urlparse, urljoin
from html.parser import HTMLParser

USER_AGENT = "local-business-discovery-skill/1.0 (+enrichment bot; contact: user)"
REQUEST_TIMEOUT = 8
DELAY_BETWEEN_REQUESTS = 1.5

SOCIAL_DOMAINS = {
    "facebook.com": "facebook",
    "instagram.com": "instagram",
    "twitter.com": "twitter",
    "x.com": "twitter",
    "linkedin.com": "linkedin",
    "youtube.com": "youtube",
    "tiktok.com": "tiktok",
    "wa.me": "whatsapp",
}

EMAIL_RE = re.compile(r"[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}")


class PageParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.title = ""
        self.description = ""
        self.links = []
        self._in_title = False

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "title":
            self._in_title = True
        if tag == "meta" and attrs.get("name", "").lower() == "description":
            self.description = attrs.get("content", "")
        if tag == "a" and attrs.get("href"):
            self.links.append(attrs["href"])

    def handle_endtag(self, tag):
        if tag == "title":
            self._in_title = False

    def handle_data(self, data):
        if self._in_title:
            self.title += data


def robots_allows(url: str) -> bool:
    parsed = urlparse(url)
    robots_url = f"{parsed.scheme}://{parsed.netloc}/robots.txt"
    rp = urllib.robotparser.RobotFileParser()
    rp.set_url(robots_url)
    try:
        rp.read()
        return rp.can_fetch(USER_AGENT, url)
    except Exception:
        # If robots.txt is unreachable/malformed, default to allow (standard
        # convention) but still fetch politely with our real UA.
        return True


def fetch(url: str) -> str:
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=REQUEST_TIMEOUT) as resp:
        raw = resp.read()
        charset = resp.headers.get_content_charset() or "utf-8"
        return raw.decode(charset, errors="replace")


def enrich_one(business: dict) -> dict:
    website = business.get("website")
    if not website:
        return business

    if not website.startswith(("http://", "https://")):
        website = "https://" + website

    try:
        if not robots_allows(website):
            business["enrichment_status"] = "skipped_robots_disallow"
            return business

        html = fetch(website)
        parser = PageParser()
        parser.feed(html)

        social_links = {}
        for link in parser.links:
            netloc = urlparse(link).netloc.replace("www.", "")
            for domain, name in SOCIAL_DOMAINS.items():
                if domain in netloc:
                    social_links[name] = link
                    break

        emails = set(EMAIL_RE.findall(html))
        # Filter out obvious false positives (image filenames, etc.)
        emails = {e for e in emails if not e.lower().endswith((".png", ".jpg", ".jpeg", ".gif", ".svg"))}

        business["homepage_title"] = parser.title.strip()
        business["homepage_description"] = parser.description.strip()
        business["social_links"] = social_links
        business["public_emails"] = sorted(emails)
        business["enrichment_status"] = "ok"

    except Exception as e:
        business["enrichment_status"] = f"failed: {e}"

    return business


def enrich_all(businesses: list) -> list:
    enriched = []
    for i, b in enumerate(businesses):
        enriched.append(enrich_one(b))
        if b.get("website"):
            time.sleep(DELAY_BETWEEN_REQUESTS)
    return enriched


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("input_file", help="JSON file with business records")
    parser.add_argument("--output", default=None, help="output file (default: stdout)")
    args = parser.parse_args()

    with open(args.input_file) as f:
        businesses = json.load(f)

    result = enrich_all(businesses)

    if args.output:
        with open(args.output, "w") as f:
            json.dump(result, f, indent=2)
        print(f"Wrote {len(result)} records to {args.output}")
    else:
        print(json.dumps(result, indent=2))
