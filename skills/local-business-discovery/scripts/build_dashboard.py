#!/usr/bin/env python3
"""
Builds a single self-contained dashboard.html from a businesses.json file.

v1 scope (core): summary counters, tabs (All / With Website / Without Website),
search, minimum-rating filter, card grid, CSV/JSON export, copy-emails.

Deliberately deferred to v2: interactive map, charts, page-load choreography.
Those need either a mapping library (Leaflet, CDN) or a charting library
(Chart.js) — straightforward to bolt on once the core is validated, but kept
out of v1 to keep the artifact lean and fast to review.

Usage:
    python build_dashboard.py businesses.json --output research/dashboard.html \
        --location "Hyderabad" --category "Dentists"
"""
import json
import argparse
import os

TEMPLATE = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{title}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@500;600&display=swap" rel="stylesheet">
<style>
  :root {{
    --bg: #101319;
    --bg-elevated: #171b23;
    --panel: rgba(255,255,255,0.04);
    --panel-border: rgba(255,255,255,0.08);
    --text: #E9ECF1;
    --text-dim: #8A93A3;
    --accent: #4C9FFF;
    --accent-dim: #2C5C99;
    --has-site: #3DDC97;
    --no-site: #FF6B6B;
    --radius: 14px;
  }}
  * {{ box-sizing: border-box; }}
  body {{
    margin: 0;
    background: radial-gradient(1200px 600px at 10% -10%, #182036 0%, var(--bg) 55%);
    color: var(--text);
    font-family: 'IBM Plex Sans', system-ui, sans-serif;
    min-height: 100vh;
  }}
  .wrap {{ max-width: 1180px; margin: 0 auto; padding: 32px 24px 80px; }}
  header {{ margin-bottom: 28px; }}
  .eyebrow {{
    font-family: 'IBM Plex Mono', monospace;
    font-size: 12px;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--accent);
    margin-bottom: 8px;
  }}
  h1 {{ font-size: 28px; font-weight: 700; margin: 0 0 4px; }}
  .subtitle {{ color: var(--text-dim); font-size: 14px; }}

  .stats {{ display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin: 28px 0; }}
  .stat-card {{
    background: var(--panel);
    border: 1px solid var(--panel-border);
    border-radius: var(--radius);
    padding: 20px;
    backdrop-filter: blur(12px);
  }}
  .stat-num {{
    font-family: 'IBM Plex Mono', monospace;
    font-size: 34px;
    font-weight: 600;
    line-height: 1;
  }}
  .stat-card.total .stat-num {{ color: var(--text); }}
  .stat-card.with .stat-num {{ color: var(--has-site); }}
  .stat-card.without .stat-num {{ color: var(--no-site); }}
  .stat-label {{ color: var(--text-dim); font-size: 13px; margin-top: 8px; }}

  .controls {{
    display: flex; flex-wrap: wrap; gap: 12px; align-items: center;
    margin: 24px 0 18px; padding: 14px 16px;
    background: var(--panel); border: 1px solid var(--panel-border);
    border-radius: var(--radius);
  }}
  .tabs {{ display: flex; gap: 4px; background: rgba(255,255,255,0.03); padding: 4px; border-radius: 10px; }}
  .tab {{
    padding: 7px 14px; border-radius: 8px; font-size: 13px; font-weight: 500;
    color: var(--text-dim); cursor: pointer; user-select: none; transition: all .15s;
  }}
  .tab.active {{ background: var(--accent); color: #08111f; }}
  .tab:hover:not(.active) {{ color: var(--text); }}

  input[type="text"], input[type="number"] {{
    background: var(--bg-elevated); border: 1px solid var(--panel-border);
    color: var(--text); border-radius: 8px; padding: 8px 12px; font-size: 13px;
    font-family: inherit;
  }}
  input[type="text"] {{ flex: 1; min-width: 180px; }}
  input[type="number"] {{ width: 90px; }}
  .filter-label {{ font-size: 12px; color: var(--text-dim); margin-right: 4px; }}

  .exports {{ display: flex; gap: 8px; margin-left: auto; }}
  button {{
    font-family: inherit; font-size: 13px; font-weight: 500;
    background: var(--bg-elevated); color: var(--text);
    border: 1px solid var(--panel-border); border-radius: 8px;
    padding: 8px 12px; cursor: pointer; transition: all .15s;
  }}
  button:hover {{ border-color: var(--accent); color: var(--accent); }}

  .grid {{ display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 14px; }}
  .card {{
    background: var(--panel); border: 1px solid var(--panel-border);
    border-radius: var(--radius); padding: 16px;
    backdrop-filter: blur(12px);
  }}
  .card-top {{ display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; }}
  .card-name {{ font-weight: 600; font-size: 15px; }}
  .badge {{
    font-family: 'IBM Plex Mono', monospace; font-size: 11px; padding: 3px 8px;
    border-radius: 20px; white-space: nowrap; font-weight: 600;
  }}
  .badge.has {{ background: rgba(61,220,151,0.12); color: var(--has-site); }}
  .badge.no {{ background: rgba(255,107,107,0.12); color: var(--no-site); }}
  .badge.unknown {{ background: rgba(255,255,255,0.08); color: var(--text-dim); }}
  .card-meta {{ color: var(--text-dim); font-size: 13px; margin-top: 10px; line-height: 1.6; }}
  .card-meta div {{ display: flex; gap: 6px; }}
  .card-meta a {{ color: var(--accent); text-decoration: none; }}
  .card-meta a:hover {{ text-decoration: underline; }}
  .map-link {{ display: inline-block; margin-top: 4px; font-size: 12px; font-weight: 500; }}
  .rating {{ color: #FFC857; font-family: 'IBM Plex Mono', monospace; font-size: 13px; }}

  .empty {{ text-align: center; color: var(--text-dim); padding: 60px 20px; }}
  footer {{ text-align: center; color: var(--text-dim); font-size: 12px; margin-top: 48px; }}
</style>
</head>
<body>
<div class="wrap">
  <header>
    <div class="eyebrow">Local Business Discovery</div>
    <h1>{category} &middot; {location}</h1>
    <div class="subtitle">Generated {generated} &nbsp;&middot;&nbsp; Source: {source_label}</div>
  </header>

  <div class="stats">
    <div class="stat-card total"><div class="stat-num" id="stat-total">0</div><div class="stat-label">Businesses found</div></div>
    <div class="stat-card with"><div class="stat-num" id="stat-with">0</div><div class="stat-label">Confirmed website</div></div>
    <div class="stat-card without"><div class="stat-num" id="stat-without">0</div><div class="stat-label">Confirmed no website</div></div>
  </div>
  <div id="unverified-note" style="display:none; color: var(--text-dim); font-size: 13px; margin: -10px 0 18px;"></div>

  <div class="controls">
    <div class="tabs">
      <div class="tab active" data-tab="all">All</div>
      <div class="tab" data-tab="with">With Website</div>
      <div class="tab" data-tab="without">No Website</div>
      <div class="tab" data-tab="unverified">Not Checked</div>
    </div>
    <input type="text" id="search" placeholder="Search by name or address...">
    <span class="filter-label">Min rating</span>
    <input type="number" id="min-rating" min="0" max="5" step="0.1" placeholder="0">
    <div class="exports">
      <button id="export-csv">Export CSV</button>
      <button id="export-json">Export JSON</button>
      <button id="copy-emails">Copy Emails</button>
    </div>
  </div>

  <div class="grid" id="grid"></div>
  <div class="empty" id="empty" style="display:none;">No businesses match the current filters.</div>

  <footer>Data collected via official APIs (OpenStreetMap / Google Places) &mdash; website details read only from each business's own public homepage.</footer>
</div>

<script>
const DATA = {data_json};

let state = {{ tab: 'all', search: '', minRating: 0 }};

function animateCount(el, target) {{
  const dur = 700, start = performance.now();
  function step(now) {{
    const p = Math.min((now - start) / dur, 1);
    el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(step);
  }}
  requestAnimationFrame(step);
}}

function render() {{
  let rows = DATA;
  if (state.tab === 'with') rows = rows.filter(b => b.has_website === true);
  if (state.tab === 'without') rows = rows.filter(b => b.has_website === false);
  if (state.tab === 'unverified') rows = rows.filter(b => b.has_website === null || b.has_website === undefined);
  if (state.search) {{
    const q = state.search.toLowerCase();
    rows = rows.filter(b => (b.name||'').toLowerCase().includes(q) || (b.address||'').toLowerCase().includes(q));
  }}
  if (state.minRating > 0) {{
    rows = rows.filter(b => (b.rating || 0) >= state.minRating);
  }}

  const grid = document.getElementById('grid');
  const empty = document.getElementById('empty');
  grid.innerHTML = '';
  empty.style.display = rows.length ? 'none' : 'block';

  for (const b of rows) {{
    const card = document.createElement('div');
    card.className = 'card';
    const ratingStr = b.rating ? `⭐ ${{b.rating}}${{b.review_count ? ' (' + b.review_count + ')' : ''}}` : '';
    let badgeClass = 'unknown', badgeText = 'Not Checked';
    if (b.has_website === true) {{ badgeClass = 'has'; badgeText = 'Website'; }}
    else if (b.has_website === false) {{ badgeClass = 'no'; badgeText = 'No Website'; }}
    card.innerHTML = `
      <div class="card-top">
        <div class="card-name">${{escapeHtml(b.name || 'Unnamed')}}</div>
        <div class="badge ${{badgeClass}}">${{badgeText}}</div>
      </div>
      <div class="card-meta">
        ${{ratingStr ? `<div class="rating">${{ratingStr}}</div>` : ''}}
        <div>📍 ${{b.maps_url ? `<a href="${{escapeAttr(b.maps_url)}}" target="_blank" rel="noopener">${{escapeHtml(b.address || 'View on map')}}</a>` : escapeHtml(b.address || '—')}}</div>
        <div>☎ ${{escapeHtml(b.phone || '—')}}</div>
        ${{b.website ? `<div>🌐 <a href="${{escapeAttr(b.website)}}" target="_blank" rel="noopener">${{escapeHtml(b.website)}}</a></div>` : ''}}
        ${{b.maps_url ? `<div><a href="${{escapeAttr(b.maps_url)}}" target="_blank" rel="noopener" class="map-link">🗺 View on Map</a></div>` : ''}}
      </div>
    `;
    grid.appendChild(card);
  }}
}}

function escapeHtml(s) {{
  return String(s).replace(/[&<>"']/g, c => ({{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}}[c]));
}}
function escapeAttr(s) {{ return escapeHtml(s); }}

document.querySelectorAll('.tab').forEach(t => {{
  t.addEventListener('click', () => {{
    document.querySelectorAll('.tab').forEach(x => x.classList.remove('active'));
    t.classList.add('active');
    state.tab = t.dataset.tab;
    render();
  }});
}});
document.getElementById('search').addEventListener('input', e => {{ state.search = e.target.value; render(); }});
document.getElementById('min-rating').addEventListener('input', e => {{ state.minRating = parseFloat(e.target.value) || 0; render(); }});

function toCsv(rows) {{
  const cols = ['name','category','rating','review_count','phone','email','website','has_website','address','opening_hours','maps_url'];
  const lines = [cols.join(',')];
  for (const r of rows) {{
    lines.push(cols.map(c => `"${{String(r[c] ?? '').replace(/"/g,'""')}}"`).join(','));
  }}
  return lines.join('\\n');
}}
function download(filename, content, type) {{
  const blob = new Blob([content], {{ type }});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
}}
document.getElementById('export-csv').addEventListener('click', () => download('businesses.csv', toCsv(DATA), 'text/csv'));
document.getElementById('export-json').addEventListener('click', () => download('businesses.json', JSON.stringify(DATA, null, 2), 'application/json'));
document.getElementById('copy-emails').addEventListener('click', () => {{
  const emails = [...new Set(DATA.flatMap(b => b.public_emails || []).concat(DATA.map(b => b.email).filter(Boolean)))];
  navigator.clipboard.writeText(emails.join(', ')).then(() => alert(`Copied ${{emails.length}} email(s) to clipboard.`));
}});

// Initial render + animated counters
render();
animateCount(document.getElementById('stat-total'), DATA.length);
animateCount(document.getElementById('stat-with'), DATA.filter(b => b.has_website === true).length);
animateCount(document.getElementById('stat-without'), DATA.filter(b => b.has_website === false).length);
const unverifiedCount = DATA.filter(b => b.has_website === null || b.has_website === undefined).length;
if (unverifiedCount > 0) {{
  const note = document.getElementById('unverified-note');
  note.style.display = 'block';
  note.textContent = `⚠ Website status not yet checked for ${{unverifiedCount}} of ${{DATA.length}} businesses (data source for this run didn't include website info) — see "Not Checked" tab.`;
}}
</script>
</body>
</html>
"""


def build(businesses_path, output_path, location="", category="", source_label="OpenStreetMap"):
    with open(businesses_path) as f:
        businesses = json.load(f)

    from datetime import datetime, timezone
    html = TEMPLATE.format(
        title=f"{category or 'Businesses'} in {location or 'your area'} — Local Business Discovery",
        category=category or "Businesses",
        location=location or "your area",
        generated=datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC"),
        source_label=source_label,
        data_json=json.dumps(businesses),
    )

    os.makedirs(os.path.dirname(output_path) or ".", exist_ok=True)
    with open(output_path, "w", encoding="utf-8") as f:
        f.write(html)
    print(f"Wrote dashboard to {output_path}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("businesses_json")
    parser.add_argument("--output", default="research/dashboard.html")
    parser.add_argument("--location", default="")
    parser.add_argument("--category", default="")
    parser.add_argument("--source-label", default="OpenStreetMap")
    args = parser.parse_args()
    build(args.businesses_json, args.output, args.location, args.category, args.source_label)
