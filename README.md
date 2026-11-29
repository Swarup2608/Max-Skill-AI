<div align="center">
  <img alt="Max Skill AI — Browse, copy, and install Claude skills" src="./public/max-skill-ai-banner.svg" width="100%">

  <br>

  [![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
  [![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38B2AC?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
  [![GitHub Pages](https://img.shields.io/badge/GitHub_Pages-Deploy-222222?style=for-the-badge&logo=github&logoColor=white)](https://pages.github.com/)

  **A playful, open-source library for discovering and installing Claude skills.**

  [Browse the skills](https://github.com/Swarup2608/max-skill-ai) · [Read the install guide](https://github.com/Swarup2608/max-skill-ai#readme)
</div>

<br>

<div align="center">

```text
Discover  →  Preview  →  Copy  →  Install  →  Build
```

</div>

## ✨ What is Max Skill AI?

**Max Skill AI** turns reusable Claude workflows into an easy-to-browse library. Find a skill, inspect its `SKILL.md`, copy it, download it, or install it straight into `~/.claude/skills`.

The interface includes animated illustrations, responsive filtering, guide pages, copy/download actions, reading progress, and mobile-friendly navigation.

## 🚀 Features

| Feature | Description |
| --- | --- |
| 🔎 Smart library | Search by name and filter by category, tool, and sort order |
| 📄 Skill previews | View the complete `SKILL.md` with copy and download actions |
| 📱 Responsive UI | Grid/list layouts, fixed sidebars, filter drawer, and mobile states |
| 🧭 Guided learning | Installation and writing guides with sticky table of contents |
| ⚡ Static-first | Built with Next.js App Router and exported for GitHub Pages |
| 🎨 Motion-led design | Scroll reveals, marquee, tilt, clouds, road, and progress effects |

## 🗺️ Pages

| Route | Purpose |
| --- | --- |
| `/` | Animated hero, services, skill library, featured content, and guides |
| `/skills/` | Complete skill browser with URL-backed filters |
| `/skills/[slug]/` | Individual skill details and `SKILL.md` viewer |
| `/guides/[slug]/` | Installation and skill-writing guides |
| `/404` | Friendly not-found experience |

Example:

```text
/skills/?cat=Marketing&tool=Notion&sort=az
```

## 🏁 Local development

### Prerequisites

- Node.js 20 or newer
- npm

### Start the site

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Verify and build

```bash
npm run typecheck
npm run build
```

The static export is written to `./out`.

## 📦 Installing a skill

Max Skill AI can install a skill directly into Claude's local skills directory:

```bash
mkdir -p ~/.claude/skills/<skill-folder>
curl -fsSL \
  https://raw.githubusercontent.com/Swarup2608/max-skill-ai/main/skills/<skill-folder>/SKILL.md \
  -o ~/.claude/skills/<skill-folder>/SKILL.md
```

Replace `<skill-folder>` with the folder name shown on a skill page.

## ✏️ Adding a skill

1. Add typed skill metadata in [`src/lib/skills.ts`](./src/lib/skills.ts).
2. Add an illustration to [`public/images/`](./public/images).
3. Publish `skills/<folder>/SKILL.md` in the [max-skill-ai repository](https://github.com/Swarup2608/max-skill-ai).

One entry in `SKILLS` automatically creates the card, detail route, search index, category counts, and tool filters.

## 🧩 Customization

| File | Responsibility |
| --- | --- |
| [`src/lib/site.ts`](./src/lib/site.ts) | Repository, branch, skills path, and social links |
| [`src/lib/skills.ts`](./src/lib/skills.ts) | Skill catalog and metadata |
| [`src/lib/guides.ts`](./src/lib/guides.ts) | Guide content |
| [`src/lib/ui.ts`](./src/lib/ui.ts) | Shared layout and button styles |
| [`src/app/globals.css`](./src/app/globals.css) | Theme colors, typography, and global animations |
| [`public/images/`](./public/images) | Illustrations and visual assets |

## 🏗️ Project structure

```text
src/
├── app/
│   ├── skills/
│   ├── guides/
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
├── components/
│   ├── home/
│   ├── skills/
│   ├── skill/
│   ├── guide/
│   └── shared UI components
└── lib/
    ├── site.ts
    ├── skills.ts
    ├── guides.ts
    └── skill-file.ts
```

## 🌐 GitHub Pages

1. Push the project to the `main` branch.
2. Open **Settings → Pages**.
3. Set **Source** to **GitHub Actions**.
4. Push again to trigger `.github/workflows/deploy.yml`.

The workflow automatically applies the correct GitHub Pages base path.

For a local project-page build:

```bash
NEXT_PUBLIC_BASE_PATH=/your-repo npm run build
```

## 🤝 Contributing

Contributions, ideas, and new skills are welcome.

1. Fork the repository.
2. Create a focused feature branch.
3. Run `npm run typecheck` before opening a pull request.
4. Keep changes responsive, accessible, and consistent with the existing visual style.

## 👤 Author

Built by [Swarup](https://mnsswarup.dev) · [GitHub](https://github.com/Swarup2608) · [LinkedIn](https://www.linkedin.com/in/swarup2608)
