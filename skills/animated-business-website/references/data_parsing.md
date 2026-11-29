# Parsing Pasted Business Data

The person pastes raw business data — often copy-pasted from a maps
listing, a spreadsheet, or a prior tool's output (this pairs naturally
with the `local-business-discovery` skill's export files, but works with
any pasted blob). Extract what's there; don't invent what isn't.

## What to pull out

- **Name** — required. If missing, ask.
- **Category/type** — bakery, dental clinic, gym, restaurant, salon, etc.
  This drives the whole design direction (see design brief process below)
  — don't skip identifying it even if not explicitly labeled.
- **Location/address** — for a contact section and map embed.
- **Contact** — phone, email, website (if they already have one, this new
  site may be a redesign — ask if unclear), social links.
- **Hours** — if present, worth a small "open now" style detail.
- **Rating / review count** — good material for an animated counter.
- **Reviews** — see copyright handling below, this needs care.
- **Services/products/menu items** — good material for a marquee, a
  services grid, or a horizontal-scroll section.
- **Photos** — usually NOT present in pasted text data. Use this priority
  order, and be explicit with the person about which tier was used:
  1. **Real photos, if the person uploads them** — always best, use these
     directly via `<img>` pointing at the uploaded files.
  2. **Original SVG/CSS illustration** — icons, textures, generative shapes,
     an illustrated signature element grounded in the business's category
     (see the cake-layer example in the skill's demo). No copyright risk,
     often more distinctive than stock photography anyway.
  3. **Clearly-swappable placeholder photography** — when the brief calls
     for literal photography (a gallery, a hero photo) and no real photos
     exist yet, use a placeholder image service (e.g. Lorem Picsum,
     `https://picsum.photos/seed/<stable-seed>/<w>/<h>` — seeded so the
     same URL always returns the same image rather than a random one each
     load) rather than pulling real photos of *other* businesses off the
     web. Real photos of unrelated businesses/products presented as if
     they belong to this business would be misleading, and reproducing
     someone else's photography in a deliverable site is a copyright risk
     regardless of framing.

  Whichever tier is used, mark it in the HTML source with a comment (e.g.
  `<!-- PLACEHOLDER PHOTOGRAPHY: swap src for real photos -->`) directly
  above the relevant markup, and tell the person in chat which sections use
  placeholders so they know what to swap later. Never present placeholder
  or generic stock imagery as if it depicts the actual business — `alt`
  text should say so too (e.g. `alt="Display counter (placeholder — replace
  with real shop photo)"`).

## Handling reviews — copyright guardrails apply here too

Pasted reviews are third-party user-generated text (from Google/Yelp/etc
reviewers), not the business's own copy, even though the person pasted
them. Same discipline as web-sourced quotes:

- Keep any verbatim quote under ~15 words. For longer reviews, paraphrase
  the sentiment in your own words instead of reproducing the review text.
- Don't reproduce a large block of many full reviews verbatim on the
  page — that's exactly the kind of large-scale reproduction to avoid.
  A testimonials section with 4-6 short, paraphrased or partially-quoted
  highlights is both more usable as a design (long text is bad for
  motion-heavy layouts anyway) and copyright-safe.
- Attribute naturally ("— Google review" or a first name if given) rather
  than fabricating reviewer names that weren't in the source data.
- If the pasted data includes dozens of reviews, pick the 4-8 most
  distinctive fragments rather than trying to fit all of them.

## Design brief process — do this before writing any code

This skill's whole point is avoiding a templated result, so treat the
`frontend-design` skill's process as required, not optional, for every
site this skill produces:

1. Identify the concrete subject (the actual business, its category, its
   neighborhood/city if given) and its audience.
2. Brainstorm a design plan: palette (4-6 named hex values grounded in
   the business's actual world — a dental clinic's palette should not
   look like a nightclub's), type pairing (display + body + utility),
   layout concept, and one signature element specific to this business.
3. Critique the plan against the three generic-AI-default looks named in
   `frontend-design`'s SKILL.md (cream+serif+terracotta / near-black+one
   neon accent / broadsheet hairlines) — if the plan resembles one of
   these by default rather than by deliberate choice, revise it.
4. Only then write the HTML/CSS/JS, following the revised plan.

Example groundings (illustrative, not exhaustive):
- A bakery/cake shop → warm, tactile, maybe a grain/paper texture, a
  serif with some warmth, motion that feels like folding/rising (subtle
  scale+ease rather than sharp mechanical snaps).
- A gym/fitness studio → high contrast, kinetic type, sharp mechanical
  easing, maybe a counter/stat-heavy hero (reps, hours, members).
- A dental/medical clinic → calmer palette, more whitespace, motion
  restrained and reassuring rather than aggressive — trust matters more
  than spectacle here.
- A nightlife/bar venue → this is where the near-black+neon-accent
  direction is a legitimate deliberate choice, not a default, because it
  fits the subject.

The reference sites the person may cite (agency/product launch sites)
are usually **not** literally about a bakery or dental clinic — adapt
their motion craft (parallax, scroll reveals, type-driven hero, marquee)
to the actual business's world rather than copying their literal visual
theme (e.g. a running-brand's kinetic sportswear look transplanted onto
a dental clinic would fight the subject).
