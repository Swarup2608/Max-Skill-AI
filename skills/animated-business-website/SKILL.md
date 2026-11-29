---
name: animated-business-website
description: Generates a complete, single-file, highly animated HTML website for a local business from pasted data (name, location, contact details, reviews, services, hours). Produces cinematic, agency/award-site-style pages with GSAP + ScrollTrigger + Lenis smooth scroll — parallax layers, scroll-triggered reveals, marquee tickers, magnetic buttons, animated counters — in the style of sites like day1-run.webflow.io, axiom.peppermint.id, or diamante.io, adapted to the specific business rather than copied wholesale. Use this skill whenever the user pastes business data and asks for a "website," "landing page," "animated site," "web design," references example sites for visual style, or wants a "complete web design" built end-to-end from data. Pairs naturally with output from the local-business-discovery skill but works with any pasted business data.
---

# Animated Business Website Generator

Turns pasted business data into a single, self-contained, highly animated
HTML page — the kind of motion-heavy, scroll-driven site associated with
design agencies and product launches, built around one specific real
business rather than a generic template.

## Required reading before writing any code

1. `/mnt/skills/public/frontend-design/SKILL.md` — the design process
   (ground in subject, avoid generic AI-default looks, plan before
   building, one deliberate aesthetic risk). This is not optional preamble
   — skipping it is exactly how this kind of site ends up generic.
2. `references/data_parsing.md` — how to extract business content from
   pasted data, and copyright handling for reviews.
3. `references/animation_patterns.md` — the GSAP/Lenis technical patterns
   this skill draws from.

## Workflow

### Phase 1 — Get the data

If the person has already pasted business data, use it. If they've
referenced a file (e.g. a `local-business-discovery` export), read it. If
neither is present yet, ask them to paste it — don't invent a fictional
business.

If multiple businesses are pasted at once (e.g. a whole CSV of leads),
ask which one this site is for — this skill builds one focused site per
business, not a directory listing. (A multi-business directory page is a
different, much simpler kind of page — flag the difference if that's
actually what they want.)

### Phase 2 — Extract content

Follow `references/data_parsing.md`. Pull: name, category, location,
contact, hours, rating/reviews, services. Note explicitly what's missing
(e.g. no photos) rather than fabricating it.

### Phase 3 — Design plan (required, not skippable)

Follow the `frontend-design` process: brainstorm palette/type/layout/
signature grounded in this specific business, critique against the
generic-AI-default looks, revise, then proceed. Keep this brief but
real — a few sentences of stated plan, not a essay, but it must actually
happen before code.

If the person cited reference sites (agency/product-launch style
examples), treat those as motion/craft references — adapt the *techniques*
(parallax, scroll reveals, marquee, type-driven hero) to this business's
actual world, not its literal visual theme. State this adaptation briefly
so the person sees the reasoning, not just the output.

### Phase 4 — Build the single HTML file

Structure (adapt section choice/order to the business — not every site
needs every section):

- **Preloader/intro** — one orchestrated load sequence, under ~1.5s
- **Hero** — big type-driven headline (the business's name/tagline), one
  signature visual moment
- **About/story** — short, in the business's voice, scroll-revealed
- **Services/menu/offerings** — grid, marquee, or horizontal-scroll
  section depending on how many items and the design plan
- **Reviews/testimonials** — 4-8 short fragments (see copyright handling
  in `data_parsing.md`), animated counter for rating/review count if
  available
- **Location/contact** — address, phone, hours, a map embed (use the
  no-API-key Google Maps embed pattern: `https://www.google.com/maps?q=<address
  or lat,lon>&output=embed` in an `<iframe>`) — reuse `maps_url` /
  lat-lon fields directly if the pasted data came from
  `local-business-discovery`
- **Footer/CTA**

Use the CDN stack and patterns from `references/animation_patterns.md`
(GSAP + ScrollTrigger + Lenis, all via CDN, no build step). Single HTML
file, inline `<style>` and `<script>` — no separate asset files, no
external images unless the person uploaded some.

Non-negotiable quality floor (from `frontend-design`, restated because
these are easy to skip under animation pressure):
- Respect `prefers-reduced-motion` — real fallback, not just a media
  query that's never tested
- **CDN scripts can fail to load** (network hiccup, ad blocker, corporate
  proxy) — a missing library must never leave the page stuck (e.g. a
  preloader that never hides because a later script line threw). Follow
  the defensive-loading pattern in `references/animation_patterns.md`
  exactly: a `showFallbackState()` function, a hard `setTimeout` ceiling,
  a `gsapReady` check before touching GSAP, each optional enhancement
  (Lenis) guarded separately, and a try/catch around the whole setup.
  This is not optional hardening — it has caused real broken pages before.
- Responsive down to mobile (parallax/pinned sections often need a
  simplified or disabled mobile variant — test this explicitly)
- Visible keyboard focus states preserved even with a custom cursor
- Semantic HTML (real `<nav>`, `<section>`, `<h1>`-`<h2>` hierarchy,
  `alt` text) under the motion — this is still a real website

### Phase 5 — Self-critique

Before delivering, check the plan from Phase 3 against the built result:
does it still look like a deliberate choice for *this* business, or did
it drift toward a generic template under implementation pressure? Fix
before delivering rather than after.

### Phase 6 — Deliver

Save as a `.html` file (present via the artifact/file mechanism available)
and briefly summarize the design plan (palette, type, signature element,
what motion techniques were used where) — not a line-by-line changelog,
just enough for the person to know what choices were made and why.

## Guardrails

- Never fabricate business details (reviews, ratings, services, photos)
  not present in the pasted data or explicitly provided. Missing data is
  a design constraint to work around, not a gap to invent content for.
- Reviews: short quotes/paraphrase only, per `data_parsing.md` — this is
  still third-party content even when the person pasted it themselves.
- No real photos can be sourced by this skill — either design around
  typography/color/shape, or ask the person to upload images if
  photography is important to the brief.
- Don't copy a cited reference site's literal visual theme wholesale;
  adapt its motion craft to the actual business.
- Keep the animation serving the content — motion that makes text hard to
  read (parallax on body copy, marquee too fast to read, etc.) is a bug,
  not a feature.
