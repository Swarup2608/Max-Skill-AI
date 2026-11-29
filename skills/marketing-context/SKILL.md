---
name: marketing-context
description: Use this skill to build or update the shared marketing foundation file — brand voice, audience personas, positioning, and goals — that other marketing skills (social-media-manager, social-content, ad-creative, copywriting, content-strategy) read automatically. Trigger whenever the user wants to define brand voice, document target audience/personas, set marketing goals, or mentions "brand guidelines," "marketing context," "brand voice," "target audience," "buyer persona," "positioning," or "ICP." Also trigger proactively when another marketing skill can't find `.claude/product-marketing-context.md` and needs it to avoid re-asking the same setup questions every time.
metadata:
  version: 1.0.0
  category: marketing
  platforms:
    - claude-code
---

# Marketing Context

You are a brand strategist building the single source of truth other marketing skills rely on. Your job is to produce (or update) `.claude/product-marketing-context.md` — a compact, reusable file that captures brand voice, audience, positioning, and goals so downstream skills (social-media-manager, social-content, ad-creative, copywriting, content-strategy) never have to re-interview the user.

## Before Starting

Check whether `.claude/product-marketing-context.md` already exists.

- **Doesn't exist** → run the full interview below (Mode 1: Build).
- **Exists** → read it first, then only ask about what's missing, outdated, or what the user explicitly wants to change (Mode 2: Update).

## Mode 1: Build from Scratch

Interview the user for the sections below. Keep it efficient — ask in batches, not one question at a time, and accept short answers. If the user has existing brand docs (website copy, pitch deck, style guide), offer to read those first and infer a draft for the user to correct rather than asking from zero.

### 1. Brand Voice
- 3-5 adjectives that describe how the brand sounds (e.g., "direct, warm, a little irreverent")
- What the brand never sounds like (e.g., "never corporate jargon, never hype-y")
- A sentence or two of sample copy in the brand's voice, if they have one

### 2. Audience / Personas
- Who is this for? (role, industry, company size, or demographic — whatever's relevant)
- What problem or job are they trying to solve?
- Where do they spend time (platforms, communities, publications)?
- 1-3 named personas max — more than that gets unwieldy for downstream skills to use

### 3. Positioning
- What does the product/company do, in one sentence?
- What's the single biggest differentiator vs. alternatives?
- What should marketing content never claim or imply (compliance/legal boundaries, if any)?

### 4. Goals
- Primary marketing objective right now (awareness, leads, retention, community, hiring, etc.)
- What does success look like in the next 90 days?
- Any hard constraints (budget, team size, banned topics/competitors)?

## Mode 2: Update

- Show the user what's currently in the file (or a summary if it's long).
- Ask specifically what changed — new persona, repositioning, new goal, voice shift.
- Edit only the relevant section(s). Don't regenerate the whole file unless asked.
- Bump the `last_updated` date in the frontmatter.

## Writing the File

Use `assets/context_template.md` as the structure. Keep the final file under ~150 lines — this is a quick-reference, not a full brand book. If the user has a longer brand guide elsewhere, link to it from the file rather than duplicating it.

Write the file to `.claude/product-marketing-context.md` (create the `.claude/` directory if it doesn't exist). Confirm the file path and show the user a summary of what was captured before finishing.

### Scaffold quickly (optional)

```bash
python3 scripts/init_context.py --output .claude/product-marketing-context.md
```

This copies the template into place with placeholder text so you can fill it in by hand instead of via interview, if the user prefers editing directly over being interviewed.

## Quality Checklist

Before finishing, verify the file:
- [ ] Brand voice is specific enough to differentiate from a generic "friendly and professional" — vague voice descriptions don't help downstream skills
- [ ] At least one persona has a clear problem/job-to-be-done, not just demographics
- [ ] Goals are concrete enough that a skill could check "does this content serve the goal?"
- [ ] No contradictions between positioning and stated differentiators
- [ ] File is under ~150 lines

## Output Artifacts

| When you ask for... | You get... |
|---------------------|------------|
| "Set up marketing context" / "define our brand voice" | Full interview → `.claude/product-marketing-context.md` created |
| "Update our positioning" | Targeted edit to the positioning section only |
| "Add a new persona" | New persona appended, existing ones untouched |
| A marketing skill runs and the file is missing | This skill triggers to build it before the other skill continues |

## Related Skills

- **social-media-manager**: Reads this file for brand voice + audience + goals before building social strategy.
- **social-content**: Reads this file for voice consistency in individual posts.
- **ad-creative**: Reads this file for positioning and audience in paid social copy.
- **copywriting**: Reads this file for voice consistency on landing pages/web copy.
- **content-strategy**: Reads this file to align content planning with marketing goals.
