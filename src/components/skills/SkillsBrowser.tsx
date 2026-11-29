"use client";

import { LoadImage } from "@/components/LoadImage";
import Link from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { FiCheck, FiFilter, FiGrid, FiList, FiSearch, FiX } from "react-icons/fi";
import { Clouds, Glyph, Road } from "@/components/Decor";
import { Footer } from "@/components/Footer";
import { SkillCard } from "@/components/SkillCard";
import { asset } from "@/lib/site";
import { SKILLS } from "@/lib/skills";
import { btnCoral, btnGhost, container } from "@/lib/ui";

type Sort = "featured" | "az" | "za";
const SORTS: { id: Sort; label: string }[] = [
  { id: "featured", label: "Featured" },
  { id: "az", label: "A–Z" },
  { id: "za", label: "Z–A" },
];

const countBy = (fn: (s: (typeof SKILLS)[number]) => string[]) => {
  const m: Record<string, number> = {};
  SKILLS.forEach((s) => fn(s).forEach((v) => (m[v] = (m[v] || 0) + 1)));
  return m;
};
const CAT_COUNTS = countBy((s) => [s.cat]);
const TOOL_COUNTS = countBy((s) => s.tools);
const CATS = Object.keys(CAT_COUNTS).sort();
const TOOLS = Object.keys(TOOL_COUNTS).sort((a, b) => TOOL_COUNTS[b] - TOOL_COUNTS[a] || a.localeCompare(b));

function Check({ label, count, checked, onChange }: { label: string; count: number; checked: boolean; onChange: () => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 rounded-[10px] px-2 py-1.75 text-[13.5px] transition select-none hover:bg-white/5">
      <input type="checkbox" className="peer sr-only" checked={checked} onChange={onChange} />
      <span className="grid size-4.75 flex-none place-items-center rounded-md border-[1.5px] border-white/40 transition peer-checked:border-coral peer-checked:bg-coral peer-focus-visible:outline-2 peer-focus-visible:outline-white [&_svg]:scale-50 [&_svg]:opacity-0 [&_svg]:transition peer-checked:[&_svg]:scale-100 peer-checked:[&_svg]:opacity-100">
        <FiCheck className="size-3" />
      </span>
      {label}
      <span className="ml-auto rounded-full bg-white/10 px-2 py-0.5 text-[11px] text-[#9ea6d8]">{count}</span>
    </label>
  );
}

export function SkillsBrowser() {
  const [q, setQ] = useState("");
  const [heroQ, setHeroQ] = useState("");
  const [cats, setCats] = useState<Set<string>>(new Set());
  const [tools, setTools] = useState<Set<string>>(new Set());
  const [sort, setSort] = useState<Sort>("featured");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [drawer, setDrawer] = useState(false);
  const [allTools, setAllTools] = useState(false);
  const [urlRead, setUrlRead] = useState(false);

  /* read shared filters from the URL after mount, so the server HTML and first client render match */
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const list = (k: string) => (p.get(k) ?? "").split(",").filter(Boolean);
    const urlSort = p.get("sort") as Sort | null;
    setQ(p.get("q") ?? "");
    setHeroQ(p.get("q") ?? "");
    setCats(new Set(list("cat")));
    setTools(new Set(list("tool")));
    if (urlSort && SORTS.some((s) => s.id === urlSort)) setSort(urlSort);
    setAllTools(list("tool").length > 0);
    setUrlRead(true);
  }, []);

  /* keep the URL shareable */
  useEffect(() => {
    if (!urlRead) return;
    const u = new URLSearchParams();
    if (q) u.set("q", q);
    if (cats.size) u.set("cat", [...cats].join(","));
    if (tools.size) u.set("tool", [...tools].join(","));
    if (sort !== "featured") u.set("sort", sort);
    const qs = u.toString();
    window.history.replaceState(null, "", window.location.pathname + (qs ? `?${qs}` : ""));
  }, [urlRead, q, cats, tools, sort]);

  useEffect(() => {
    document.body.style.overflow = drawer ? "hidden" : "";
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setDrawer(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [drawer]);

  const results = useMemo(() => {
    const needle = q.toLowerCase();
    const list = SKILLS.filter((s) => {
      const hay = [s.folder, s.desc, s.cat, s.tagline, s.tools.join(" ")].join(" ").toLowerCase();
      return (!needle || hay.includes(needle)) && (!cats.size || cats.has(s.cat)) && (!tools.size || s.tools.some((t) => tools.has(t)));
    });
    if (sort === "az") list.sort((a, b) => a.folder.localeCompare(b.folder));
    else if (sort === "za") list.sort((a, b) => b.folder.localeCompare(a.folder));
    else list.sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
    return list;
  }, [q, cats, tools, sort]);

  const toggle = (set: Set<string>, setter: (s: Set<string>) => void, v: string) => {
    const n = new Set(set);
    if (n.has(v)) n.delete(v);
    else n.add(v);
    setter(n);
  };
  const clearAll = () => {
    setQ("");
    setHeroQ("");
    setCats(new Set());
    setTools(new Set());
    setSort("featured");
  };
  const highlight = (text: string): ReactNode => {
    if (!q) return text;
    const i = text.toLowerCase().indexOf(q.toLowerCase());
    if (i < 0) return text;
    return (<>{text.slice(0, i)}<mark>{text.slice(i, i + q.length)}</mark>{text.slice(i + q.length)}</>);
  };
  const activeCount = cats.size + tools.size + (q ? 1 : 0);
  const shownTools = allTools ? TOOLS : TOOLS.slice(0, 6);

  return (
    <main>
      {/* ---------- hero ---------- */}
      <section className="relative overflow-hidden bg-cream pt-30">
        <Clouds />
        <div className={`${container} z-[3] grid grid-cols-[minmax(0,1.1fr)_minmax(0,.9fr)] items-center gap-7.5 max-[900px]:grid-cols-1`}>
          <div>
            <nav className="rv mb-4.5 flex gap-2 text-[13px] text-muted">
              <Link href="/" className="hover:text-coral">Home</Link><span>/</span><b className="text-navy-2">Skills</b>
            </nav>
            <h1 className="display text-[clamp(52px,8vw,110px)] text-navy-2">
              <span className="block overflow-hidden"><span className="inline-block animate-rise">All</span></span>
              <span className="block overflow-hidden">
                <span className="inline-block animate-rise [animation-delay:.1s]">
                  Skills
                  <sup className="relative top-[0.5em] ml-[0.15em] rounded-full bg-coral px-[0.6em] py-[0.2em] align-top text-[0.28em] tracking-normal text-white">{SKILLS.length}</sup>
                </span>
              </span>
            </h1>
            <p className="rv mt-4 mb-6 max-w-[460px] text-[15px] leading-[1.7] text-muted" style={{ ["--d" as string]: ".25s" }}>
              Every Max Skill AI skill in one place. Filter by category or tool, then copy, download or open any skill for the full details.
            </p>
            <form
              className="rv flex max-w-[440px] rounded-full bg-white p-1.5 shadow-[0_18px_40px_-18px_rgba(27,42,107,.35)]"
              style={{ ["--d" as string]: ".35s" }}
              onSubmit={(e) => {
                e.preventDefault();
                setQ(heroQ.trim());
                document.getElementById("browse")?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              <input type="search" value={heroQ} onChange={(e) => setHeroQ(e.target.value)} placeholder="Search by name, tool or job…" aria-label="Search skills"
                className="min-w-0 flex-1 bg-transparent px-4.5 text-sm text-ink outline-none" />
              <button className={btnCoral} type="submit">Search</button>
            </form>
          </div>
          <div className="rv rv-r max-[900px]:mx-auto max-[900px]:max-w-[420px]" style={{ ["--d" as string]: ".15s" }}>
            <div className="animate-bob">
              <LoadImage src={asset("/images/skills-hero.webp")} alt="The Max Skill AI crew browsing a shelf of skills" width={1400} height={1050} priority className="w-full" />
            </div>
          </div>
        </div>
        <div className="h-[190px] max-[900px]:h-[120px]" />
        <Road />
      </section>

      {/* ---------- browse ---------- */}
      <div className="relative overflow-visible bg-navy text-white">
        <Glyph speed={0.12} style={{ width: 520, height: 520, right: -160, top: 40 }} />
        <div id="browse" className={`${container} grid grid-cols-[270px_minmax(0,1fr)] items-start gap-8.5 pt-2.5 pb-22.5 max-[900px]:grid-cols-1 ${drawer ? "z-[100]" : "z-[2]"}`}>
          <aside
            aria-label="Filters"
            className={`no-scrollbar sticky top-24 max-h-[calc(100vh-120px)] overflow-auto rounded-[22px] border-[1.5px] border-peri-2/35 bg-peri/10 p-5.5 max-[900px]:fixed max-[900px]:inset-y-0 max-[900px]:left-0 max-[900px]:z-[90] max-[900px]:max-h-none max-[900px]:w-[min(330px,88vw)] max-[900px]:rounded-none max-[900px]:rounded-r-[22px] max-[900px]:bg-navy max-[900px]:transition-transform max-[900px]:duration-500 max-[900px]:ease-out-soft ${
              drawer ? "" : "max-[900px]:-translate-x-[105%]"
            }`}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-xl font-bold">Filters</h2>
              <div className="flex items-center gap-3">
                <button onClick={clearAll} className="text-xs font-semibold text-coral hover:underline">Clear all</button>
                <button onClick={() => setDrawer(false)} aria-label="Close filters" className="hidden size-8.5 place-items-center rounded-full bg-white/10 max-[900px]:grid"><FiX /></button>
              </div>
            </div>
            <FilterGroup title="Search" first>
              <label className="flex items-center gap-2 rounded-xl bg-white px-3 text-ink">
                <FiSearch className="size-4 flex-none text-muted" />
                <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter skills" aria-label="Filter skills"
                  className="w-full bg-transparent py-2.75 text-[13px] outline-none" />
              </label>
            </FilterGroup>
            <FilterGroup title="Category">
              {CATS.map((c) => <Check key={c} label={c} count={CAT_COUNTS[c]} checked={cats.has(c)} onChange={() => toggle(cats, setCats, c)} />)}
            </FilterGroup>
            <FilterGroup title="Tools">
              {shownTools.map((t) => <Check key={t} label={t} count={TOOL_COUNTS[t]} checked={tools.has(t)} onChange={() => toggle(tools, setTools, t)} />)}
              {TOOLS.length > 6 && (
                <button onClick={() => setAllTools((v) => !v)} className="mt-2 ml-2 text-xs font-semibold text-coral hover:underline">
                  {allTools ? "Show less" : `Show all ${TOOLS.length} tools`}
                </button>
              )}
            </FilterGroup>
            <FilterGroup title="Sort by">
              <div className="flex gap-1 rounded-xl bg-white/10 p-1">
                {SORTS.map((s) => (
                  <button key={s.id} onClick={() => setSort(s.id)}
                    className={`flex-1 rounded-[9px] p-2 text-xs font-semibold transition ${sort === s.id ? "bg-white text-navy" : "text-[#cfd4f5]"}`}>
                    {s.label}
                  </button>
                ))}
              </div>
            </FilterGroup>
          </aside>
          <div
            onClick={() => setDrawer(false)}
            className={`fixed inset-0 z-[85] hidden bg-[rgba(5,8,30,.55)] transition-opacity max-[900px]:block ${drawer ? "opacity-100" : "pointer-events-none opacity-0"}`}
          />

          <div className="min-w-0">
            <div className="mb-4.5 flex flex-wrap items-center gap-3">
              <span className="font-display text-[22px] font-extrabold">
                {results.length}
                <small className="ml-1.5 font-body text-[13px] font-normal text-[#9ea6d8]">
                  {results.length === SKILLS.length ? (results.length === 1 ? "skill" : "skills") : `of ${SKILLS.length} skills`}
                </small>
              </span>
              <span className="flex-1" />
              <div className="hidden max-[900px]:block">
                <button onClick={() => setDrawer(true)} className={`${btnGhost} text-white`}>
                  <FiFilter /> Filters {activeCount ? `(${activeCount})` : ""}
                </button>
              </div>
              <div className="flex gap-1.5 max-sm:hidden" role="group" aria-label="Layout">
                {(["grid", "list"] as const).map((v) => (
                  <button key={v} onClick={() => setView(v)} aria-label={`${v} view`}
                    className={`grid size-10 place-items-center rounded-xl border-[1.5px] transition ${view === v ? "border-white bg-white text-navy" : "border-white/20"}`}>
                    {v === "grid" ? <FiGrid className="size-4.5" /> : <FiList className="size-4.5" />}
                  </button>
                ))}
              </div>
            </div>

            {activeCount > 0 && (
              <div className="mb-5 flex flex-wrap gap-2">
                {q && <Chip label={`“${q}”`} onRemove={() => { setQ(""); setHeroQ(""); }} />}
                {[...cats].map((c) => <Chip key={c} label={c} onRemove={() => toggle(cats, setCats, c)} />)}
                {[...tools].map((t) => <Chip key={t} label={t} onRemove={() => toggle(tools, setTools, t)} />)}
              </div>
            )}

            <div aria-live="polite" className={`grid gap-5.5 ${view === "list" ? "grid-cols-1" : "grid-cols-[repeat(auto-fill,minmax(260px,1fr))]"}`}>
              {results.length ? (
                results.map((s, i) => (
                  <SkillCard key={`${s.folder}-${view}`} skill={s} layout={view} highlight={highlight}
                    className="animate-pop" style={{ animationDelay: `${Math.min(i, 8) * 0.06}s` }} />
                ))
              ) : (
                <div className="col-span-full px-5 py-10 text-center">
                  <LoadImage src={asset("/images/empty-state.webp")} alt="" width={520} height={520} className="mx-auto mb-3.5 w-[min(260px,60vw)]" />
                  <h3 className="mb-1.5 font-display text-2xl font-bold">No skills match</h3>
                  <p className="mb-4.5 text-sm text-mist">Try a different word or clear a filter.</p>
                  <button className={btnCoral} onClick={clearAll}>Clear filters</button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <section className="relative bg-gradient-to-b from-navy via-[#1d1f4f] to-[#2a1f45] pt-15 text-white">
        <div className={`${container} py-15 text-center`}>
          <h2 className="display rv text-[clamp(36px,6vw,78px)] leading-none">New to skills? <br />Start with a <span className="text-sun">guide</span></h2>
          <div className="rv mt-6.5 flex flex-wrap justify-center gap-3">
            <Link className={btnCoral} href="/guides/install/">Install a skill</Link>
            <Link className={`${btnGhost} text-white`} href="/guides/write/">Write your own</Link>
          </div>
        </div>
        <Footer />
      </section>
    </main>
  );
}

function FilterGroup({ title, first, children }: { title: string; first?: boolean; children: ReactNode }) {
  return (
    <div className={first ? "pb-4" : "border-t border-white/10 py-4"}>
      <h3 className="mb-3 text-[11px] font-semibold tracking-[0.12em] text-[#9ea6d8] uppercase">{title}</h3>
      {children}
    </div>
  );
}

function Chip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <button onClick={onRemove} className="inline-flex items-center gap-1.5 rounded-full border border-coral/50 bg-coral/15 px-3 py-1.5 text-xs text-[#ffd2bb] transition hover:bg-coral hover:text-white">
      {label} <FiX className="size-3" />
    </button>
  );
}
