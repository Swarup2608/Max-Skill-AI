"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { FiArrowRight, FiSearch, FiX } from "react-icons/fi";
import { asset, titleCase } from "@/lib/site";
import { SKILLS, skillImage, type Skill } from "@/lib/skills";
import { btnCoral } from "@/lib/ui";

const MAX = 5;

/** Same haystack as the Skills page filter, so "See all N" matches what that page shows. */
const hay = (s: Skill) => [s.folder, s.desc, s.cat, s.tagline, s.tools.join(" ")].join(" ").toLowerCase();

/** Name hits first, then category/tool, then description. */
function rank(s: Skill, q: string) {
  const name = s.folder.replace(/-/g, " ");
  if (name.startsWith(q)) return 0;
  if (name.includes(q) || s.folder.includes(q)) return 1;
  if (s.cat.toLowerCase().includes(q) || s.tools.some((t) => t.toLowerCase().includes(q))) return 2;
  return 3;
}

function Highlight({ text, q }: { text: string; q: string }): ReactNode {
  if (!q) return text;
  const i = text.toLowerCase().indexOf(q);
  if (i < 0) return text;
  return (<>{text.slice(0, i)}<mark>{text.slice(i, i + q.length)}</mark>{text.slice(i + q.length)}</>);
}

/**
 * Hero search with live suggestions. Typing shows matching skills right under
 * the box (click or Enter opens one); the last row hands the query over to the
 * full Skills page. No more typing and wondering where the results went.
 */
export function SkillSearch() {
  const router = useRouter();
  const id = useId();
  const root = useRef<HTMLFormElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1); // -1 = nothing; MAX index = "see all" row

  const needle = q.trim().toLowerCase();
  const { matches, total } = useMemo(() => {
    if (!needle) {
      const popular = [...SKILLS].sort((a, b) => Number(!!b.featured) - Number(!!a.featured)).slice(0, 3);
      return { matches: popular, total: SKILLS.length };
    }
    const all = SKILLS.filter((s) => hay(s).includes(needle)).sort((a, b) => rank(a, needle) - rank(b, needle));
    return { matches: all.slice(0, MAX), total: all.length };
  }, [needle]);

  const seeAllIndex = matches.length; // the footer row is the last option
  const options = matches.length + 1;

  useEffect(() => setActive(-1), [needle]);
  useEffect(() => {
    const close = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, []);

  const goSkill = (s: Skill) => { setOpen(false); router.push(`/skills/${s.folder}/`); };
  const goAll = () => { setOpen(false); router.push(`/skills/${needle ? `?q=${encodeURIComponent(q.trim())}` : ""}`); };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); setActive((a) => (a + 1) % options); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setOpen(true); setActive((a) => (a <= 0 ? options - 1 : a - 1)); }
    else if (e.key === "Escape") { if (open) { e.preventDefault(); setOpen(false); } }
  };

  const optId = (i: number) => `${id}-opt-${i}`;
  const empty = needle && total === 0;

  return (
    <form
      ref={root}
      role="search"
      className="relative max-w-[440px]"
      onSubmit={(e) => {
        e.preventDefault();
        if (active >= 0 && active < matches.length) goSkill(matches[active]);
        else if (!empty && matches.length === 1 && needle) goSkill(matches[0]);
        else goAll();
      }}
    >
      <div className="flex rounded-full bg-white p-1.5 shadow-[0_18px_40px_-18px_rgba(27,42,107,.35)]">
        <span className="grid place-items-center pl-3.5 text-muted"><FiSearch className="size-4" /></span>
        <input
          ref={input}
          type="text"
          inputMode="search"
          autoComplete="off"
          spellCheck={false}
          value={q}
          onChange={(e) => { setQ(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKey}
          placeholder="Find a skill… e.g. website, marketing"
          aria-label="Find a skill"
          role="combobox"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={open && active >= 0 ? optId(active) : undefined}
          className="min-w-0 flex-1 bg-transparent px-3 text-sm text-ink outline-none placeholder:text-muted"
        />
        {q && (
          <button type="button" aria-label="Clear search" onClick={() => { setQ(""); input.current?.focus(); }}
            className="grid size-9 flex-none place-items-center rounded-full text-muted transition hover:bg-peri-soft hover:text-navy-2">
            <FiX className="size-4" />
          </button>
        )}
        <button className={btnCoral} type="submit">Search</button>
      </div>

      <div
        id={`${id}-list`}
        role="listbox"
        aria-label="Skill suggestions"
        className={`absolute inset-x-0 top-[calc(100%+10px)] z-20 origin-top overflow-hidden rounded-[22px] border-[1.5px] border-[#e3e6f7] bg-white p-2 text-left shadow-[0_30px_60px_-25px_rgba(27,42,107,.5)] transition duration-200 ease-out-soft ${
          open ? "visible translate-y-0 scale-100 opacity-100" : "invisible -translate-y-1.5 scale-[.98] opacity-0"
        }`}
      >
        <p className="px-3 pt-1.5 pb-2 text-[11px] font-semibold tracking-[.18em] text-muted uppercase">
          {!needle ? "Popular skills" : empty ? `No skill matches “${q.trim()}”` : `${total} skill${total === 1 ? "" : "s"} match`}
        </p>
        {empty && <p className="px-3 pb-2 text-[13px] text-muted">Try a tool or job, like “website”, “video” or “leads”. Or pick a popular one:</p>}

        {(empty ? [...SKILLS].sort((a, b) => Number(!!b.featured) - Number(!!a.featured)).slice(0, 3) : matches).map((s, i) => (
          <div
            key={s.folder}
            id={empty ? undefined : optId(i)}
            role="option"
            aria-selected={!empty && active === i}
            onPointerEnter={() => !empty && setActive(i)}
            onPointerDown={(e) => e.preventDefault() /* keep focus in the input */}
            onClick={() => goSkill(s)}
            className={`flex cursor-pointer items-center gap-3 rounded-2xl p-2 transition ${!empty && active === i ? "bg-peri-soft" : "hover:bg-peri-soft"}`}
          >
            <Image src={asset(skillImage(s))} alt="" width={44} height={44} className="size-11 flex-none rounded-xl bg-peri-soft object-cover" />
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2">
                <b className="truncate font-display text-[15px] font-bold text-navy-2"><Highlight text={titleCase(s.folder)} q={needle} /></b>
                <span className="flex-none rounded-full bg-coral/15 px-2 py-0.5 text-[10.5px] font-semibold text-coral-2">{s.cat}</span>
              </span>
              <span className="mt-0.5 block truncate text-xs text-muted"><Highlight text={s.tagline} q={needle} /></span>
            </span>
          </div>
        ))}

        <div
          id={optId(seeAllIndex)}
          role="option"
          aria-selected={active === seeAllIndex}
          onPointerEnter={() => setActive(seeAllIndex)}
          onPointerDown={(e) => e.preventDefault()}
          onClick={goAll}
          className={`mt-1 flex cursor-pointer items-center justify-between rounded-2xl border-t border-dashed border-[#e3e6f7] px-3 py-3 text-[13px] font-semibold transition ${
            active === seeAllIndex ? "bg-peri-soft text-coral" : "text-navy-2 hover:text-coral"
          }`}
        >
          {needle && !empty ? <span>See all {total} result{total === 1 ? "" : "s"} for “{q.trim()}”</span> : <span>Browse all {SKILLS.length} skills</span>}
          <FiArrowRight className="size-4" />
        </div>
      </div>
    </form>
  );
}
