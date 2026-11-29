/** Edit this to point at your GitHub repo. */
export const SITE = {
  name: "Max Skill AI",
  author: "Swarup",
  repo: "Swarup2608/max-skill-ai",
  branch: "main",
  skillsPath: "skills",
  portfolio: "https://mnsswarup.dev",
  github: "https://github.com/Swarup2608",
  linkedin: "https://www.linkedin.com/in/swarup2608",
} as const;

export const repoURL = `https://github.com/${SITE.repo}`;
export const zipURL = `${repoURL}/archive/refs/heads/${SITE.branch}.zip`;
export const rawURL = (folder: string) =>
  `https://raw.githubusercontent.com/${SITE.repo}/${SITE.branch}/${SITE.skillsPath}/${folder}/SKILL.md`;
export const fileURL = (folder: string) =>
  `${repoURL}/blob/${SITE.branch}/${SITE.skillsPath}/${folder}/SKILL.md`;
export const installCmd = (folder: string) =>
  `mkdir -p ~/.claude/skills/${folder} && curl -fsSL ${rawURL(folder)} -o ~/.claude/skills/${folder}/SKILL.md`;

/** Prefix public assets with the optional base path (empty on Vercel). */
export const asset = (path: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;

export const titleCase = (slug: string) =>
  slug.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");
