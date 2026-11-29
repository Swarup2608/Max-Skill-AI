import { rawURL } from "./site";
import { fallbackFile, type Skill } from "./skills";

const cache = new Map<string, string>();

/** Fetch the live SKILL.md from GitHub; fall back to built-in text if it isn't published yet. */
export async function loadSkillFile(skill: Skill): Promise<string> {
  const hit = cache.get(skill.folder);
  if (hit) return hit;
  let text: string;
  try {
    const res = await fetch(rawURL(skill.folder));
    if (!res.ok) throw new Error(String(res.status));
    text = await res.text();
  } catch {
    text = fallbackFile(skill);
  }
  cache.set(skill.folder, text);
  return text;
}

export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through to legacy copy */
  }
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  ta.remove();
  return ok;
}

export function downloadText(filename: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/markdown" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: filename });
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
