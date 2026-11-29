# SkillDrop

Open-source Claude skills by Swarup — browse, copy or download any SKILL.md.

Built with **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS 4** and **react-icons**, exported as a static site for GitHub Pages.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static site in ./out
npm run typecheck
```

## Pages

| Route | What it is |
|---|---|
| `/` | Home: hero, why, skill carousel, featured skill, guides, CTA |
| `/skills/` | All skills with sidebar filters (search, category, tools, sort, grid/list). Filters live in the URL, e.g. `/skills/?cat=Marketing` |
| `/skills/[slug]/` | One page per skill (generated from `SKILLS`) |
| `/guides/[slug]/` | Guides: `install`, `write` (generated from `GUIDES`) |
| 404 | Friendly not-found page |

## Where to edit things

```
src/lib/site.ts     ← repo name, branch, skills folder, social links
src/lib/skills.ts   ← every skill (typed). Add one → card, page and filters appear automatically
src/lib/guides.ts   ← guide content
src/lib/ui.ts       ← shared button/container classes
src/app/globals.css ← colours, fonts, animations (Tailwind @theme)
public/images/      ← illustrations (.webp)
```

Your actual skills live in the repo at `skills/<folder>/SKILL.md`. Copy, Download and the install command fetch the live file from GitHub, falling back to built-in text until it's published.

## Deploy to GitHub Pages

1. Push this project to GitHub (`main` branch).
2. **Settings → Pages → Source: GitHub Actions**.
3. The included workflow (`.github/workflows/deploy.yml`) builds and deploys on every push. It sets the base path automatically, so it works for both `username.github.io/repo` and custom domains.

Building locally for a project page: `NEXT_PUBLIC_BASE_PATH=/your-repo npm run build`.

## Structure

```
src/
  app/
    layout.tsx, page.tsx, not-found.tsx, globals.css, icon.svg
    skills/page.tsx
    skills/[slug]/page.tsx
    guides/[slug]/page.tsx
  components/
    Nav, Footer, Decor (logo, road, clouds, section numbers), SkillCard, Toast, PageEffects
    home/      Hero, Services, Library (+ marquee), Featured, GuidesCta
    skills/    SkillsBrowser
    skill/     SkillClient (hero actions, tilt frame, steps, prompts, file viewer)
    guide/     GuideClient (reading progress, TOC, code blocks, FAQ)
  lib/         site, skills, guides, skill-file (fetch/copy/download), ui
```
