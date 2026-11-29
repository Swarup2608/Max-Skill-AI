import type { Metadata } from "next";
import { LoadImage } from "@/components/LoadImage";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FiCheck, FiPackage, FiSettings } from "react-icons/fi";
import { Cloud, Glyph, RiseTitle, Road, SectionNum } from "@/components/Decor";
import { Footer } from "@/components/Footer";
import { SkillCard } from "@/components/SkillCard";
import { FileViewer, HeroActions, Prompts, Steps, TiltFrame } from "@/components/skill/SkillClient";
import { asset, repoURL, titleCase } from "@/lib/site";
import { getSkill, skillImage, SKILLS } from "@/lib/skills";
import { btnCoral, container } from "@/lib/ui";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  return SKILLS.map((s) => ({ slug: s.folder }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = getSkill((await params).slug);
  return s ? { title: `${titleCase(s.folder)} — Claude skill`, description: s.tagline } : {};
}

function Head({ n, title }: { n: number; title: string }) {
  return (
    <div className="rv rv-l mb-8.5 flex items-center gap-4.5">
      <SectionNum n={n} />
      <h2 className="display text-[clamp(28px,4vw,46px)]">{title}</h2>
    </div>
  );
}

export default async function SkillPage({ params }: Props) {
  const s = getSkill((await params).slug);
  if (!s) notFound();
  const idx = SKILLS.indexOf(s);
  const prev = SKILLS[(idx - 1 + SKILLS.length) % SKILLS.length];
  const next = SKILLS[(idx + 1) % SKILLS.length];
  const related = SKILLS.filter((x) => x !== s).sort((a, b) => Number(b.cat === s.cat) - Number(a.cat === s.cat)).slice(0, 3);

  return (
    <main>
      {/* ---------- hero ---------- */}
      <section className="relative overflow-hidden bg-cream pt-32.5">
        <Cloud top="14%" width={120} duration={70} delay={-20} />
        <Cloud top="40%" width={90} duration={60} delay={-45} />
        <div className={`${container} z-[3] grid grid-cols-[minmax(0,1.1fr)_minmax(0,.9fr)] items-center gap-10 max-[900px]:grid-cols-1`}>
          <div>
            <nav className="rv mb-5.5 flex flex-wrap items-center gap-2 text-[13px] text-muted">
              <Link href="/" className="hover:text-coral">Home</Link><span>/</span>
              <Link href="/skills/" className="hover:text-coral">Skills</Link><span>/</span>
              <b className="font-semibold text-navy-2">{s.folder}</b>
            </nav>
            <div className="rv mb-4 flex flex-wrap gap-2" style={{ ["--d" as string]: ".05s" }}>
              <span className="rounded-full bg-coral px-3.5 py-1.5 text-xs font-semibold text-white">{s.cat}</span>
              {s.version && <span className="rounded-full border border-[#e7e4dc] bg-white px-3.5 py-1.5 text-xs font-semibold text-navy-2">v{s.version}</span>}
              <span className="rounded-full border border-[#e7e4dc] bg-white px-3.5 py-1.5 text-xs font-semibold text-navy-2">MIT</span>
            </div>
            <RiseTitle text={titleCase(s.folder)} className="text-[clamp(40px,6.4vw,84px)] leading-[0.92] text-navy-2" />
            <span className="rv mt-4.5 inline-block rounded-lg bg-peri-soft px-3 py-1.25 font-mono text-[13px] text-peri" style={{ ["--d" as string]: ".2s" }}>/{s.folder}</span>
            <p className="rv mt-4 mb-6.5 max-w-[520px] text-base leading-[1.7] text-muted" style={{ ["--d" as string]: ".25s" }}>{s.tagline}</p>
            <HeroActions folder={s.folder} />
          </div>
          <div className="rv rv-r relative max-[900px]:mx-auto max-[900px]:mt-2.5 max-[900px]:w-[86%] max-[900px]:max-w-[440px]" style={{ ["--d" as string]: ".2s" }}>
            <span className="absolute -top-7.5 -right-7.5 -z-10 size-45 animate-bob rounded-full bg-sun" />
            <span className="absolute -bottom-5 -left-7.5 -z-10 size-30 animate-bob-slow rounded-full bg-coral" />
            <TiltFrame src={skillImage(s)} alt={`${s.folder} illustration`} />
            <div className="absolute top-[16%] -left-10 z-[3] flex max-w-60 animate-bob items-center gap-2.5 rounded-2xl bg-white px-3.5 py-2.5 text-xs text-navy-2 shadow-[0_20px_40px_-18px_rgba(27,42,107,.45)] max-[900px]:-left-5">
              <span className="grid size-7.5 flex-none place-items-center rounded-[10px] bg-peri-soft text-peri"><FiPackage /></span>
              <div><small className="block text-[10px] text-muted">Output</small>{s.output}</div>
            </div>
            <div className="absolute -right-6.5 bottom-[12%] z-[3] flex max-w-60 animate-bob items-center gap-2.5 rounded-2xl bg-white px-3.5 py-2.5 text-xs text-navy-2 shadow-[0_20px_40px_-18px_rgba(27,42,107,.45)] [animation-delay:-2s] max-[900px]:-right-3.5">
              <span className="grid size-7.5 flex-none place-items-center rounded-[10px] bg-[#ffe9dc] text-coral"><FiSettings /></span>
              <div><small className="block text-[10px] text-muted">Built with</small>{s.tools.slice(0, 2).join(" + ")}</div>
            </div>
          </div>
        </div>
        <div className="h-60 max-[900px]:h-37.5" />
        <Road />
      </section>

      {/* ---------- body ---------- */}
      <div className="relative overflow-visible bg-navy text-white">
        <Glyph speed={0.14} style={{ width: 520, height: 520, right: -140, top: 60 }} />
        <Glyph speed={-0.08} style={{ width: 420, height: 420, left: -150, top: 1200 }} />

        <section className="relative z-[2] pt-5 pb-17.5">
          <div className={container}>
            <Head n={1} title="About this skill" />
            <div className="grid grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] items-start gap-10 max-[820px]:grid-cols-1">
              <p className="rv text-[clamp(17px,1.6vw,20px)] leading-[1.75] text-[#d7dbf7]">{s.about}</p>
              <aside className="rv rv-r sticky top-24 max-h-[calc(100vh-120px)] self-start overflow-auto rounded-[22px] border-[1.5px] border-peri-2/40 bg-peri/12 p-6 max-[820px]:static max-[820px]:max-h-none" style={{ ["--d" as string]: ".1s" }}>
                <h3 className="mb-4 font-display text-lg font-bold">At a glance</h3>
                <dl className="grid grid-cols-[auto_1fr] gap-x-4.5 gap-y-3 text-[13px]">
                  <dt className="text-[#9ea6d8]">Category</dt><dd className="font-medium">{s.cat}</dd>
                  {s.version && (<><dt className="text-[#9ea6d8]">Version</dt><dd className="font-medium">{s.version}</dd></>)}
                  <dt className="text-[#9ea6d8]">Output</dt><dd className="font-medium break-words">{s.output}</dd>
                  <dt className="text-[#9ea6d8]">License</dt><dd className="font-medium">MIT</dd>
                  <dt className="text-[#9ea6d8]">Tools</dt>
                  <dd className="flex flex-wrap gap-1.5">{s.tools.map((t) => <span key={t} className="rounded-full bg-white/10 px-2.5 py-1 text-[11px]">{t}</span>)}</dd>
                </dl>
              </aside>
            </div>
          </div>
        </section>

        <section className="relative z-[2] py-17.5">
          <div className={container}>
            <Head n={2} title="What it does" />
            <div className="grid grid-cols-4 gap-4.5 max-[980px]:grid-cols-2 max-[520px]:grid-cols-1">
              {s.features.map((f, i) => (
                <div key={f.t} style={{ ["--d" as string]: `${i * 0.1}s` }}
                  className={`rv rv-s rounded-[22px] px-5.5 py-6.5 transition duration-500 ${i === 0 ? "border-[3px] border-white bg-peri shadow-[0_30px_60px_-25px_rgba(91,108,240,.8)]" : "border-[1.5px] border-peri-2/45 bg-peri/8 hover:bg-peri/20"}`}>
                  <div className={`mb-4 font-display text-[40px] leading-none font-black ${i === 0 ? "text-sun" : "text-coral"}`}>0{i + 1}</div>
                  <h3 className="mb-2 font-display text-lg font-bold">{f.t}</h3>
                  <p className="text-[13px] leading-relaxed text-[#cfd4f5]">{f.d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="relative z-[2] py-17.5" id="how">
          <div className={container}>
            <Head n={3} title="How it works" />
            <div className="grid grid-cols-2 items-center gap-12.5 max-[860px]:grid-cols-1">
              <div className="rv rv-l"><div className="animate-bob">
                <LoadImage src={asset("/images/how-it-works.webp")} alt="" width={1400} height={788} className="w-full" />
              </div></div>
              <Steps steps={s.steps} />
            </div>
          </div>
        </section>

        <section className="relative z-[2] py-17.5">
          <div className={container}>
            <Head n={4} title="When to use it" />
            <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] gap-7.5 max-[860px]:grid-cols-1">
              <div className="rv rv-l rounded-[22px] border-[3px] border-white bg-white p-7 text-ink">
                <h3 className="mb-4 font-display text-xl font-bold text-navy-2">Reach for it when…</h3>
                <ul className="grid gap-3.5">
                  {s.useWhen.map((u) => (
                    <li key={u} className="flex items-start gap-3 text-sm text-navy-2">
                      <span className="grid size-6 flex-none place-items-center rounded-full bg-peri-soft text-peri"><FiCheck className="size-3" /></span>{u}
                    </li>
                  ))}
                </ul>
              </div>
              <Prompts prompts={s.prompts} />
            </div>
          </div>
        </section>

        <section className="relative z-[2] py-17.5" id="file">
          <div className={container}>
            <Head n={5} title="Inside the file" />
            <FileViewer folder={s.folder} />
          </div>
        </section>

        <section className="relative z-[2] pt-10 pb-17.5">
          <div className={`${container} rv grid grid-cols-2 gap-4.5`}>
            {[{ s: prev, label: "← Previous skill", cls: "" }, { s: next, label: "Next skill →", cls: "text-right" }].map(({ s: o, label, cls }) => (
              <Link key={label} href={`/skills/${o.folder}/`} className={`flex min-w-0 flex-col gap-1.5 rounded-[22px] border-[1.5px] border-peri-2/40 px-5.5 py-5 transition duration-400 hover:-translate-y-1 hover:bg-peri/18 ${cls}`}>
                <small className="text-xs text-[#9ea6d8]">{label}</small>
                <b className="font-display text-[clamp(15px,2vw,20px)] break-words">{o.folder}</b>
              </Link>
            ))}
          </div>
        </section>
      </div>

      <section className="relative bg-gradient-to-b from-navy via-[#1d1f4f] to-[#2a1f45] pt-17.5 text-white">
        <div className={container}>
          <Head n={6} title="More skills" />
          <div className="grid grid-cols-3 gap-5 max-[900px]:grid-cols-1">
            {related.map((r, i) => <SkillCard key={r.folder} skill={r} className="rv" style={{ ["--d" as string]: `${i * 0.1}s` }} />)}
          </div>
          <div className="py-22.5 pb-15 text-center">
            <h2 className="display rv text-[clamp(36px,6vw,78px)] leading-none">Like this skill? <br /><span className="text-sun">Star</span> the repo</h2>
            <p className="rv mt-4.5 text-sm text-mist">Stars help more people find these skills.</p>
            <a className={`${btnCoral} rv mt-5.5`} href={repoURL} target="_blank" rel="noopener noreferrer">★ Star on GitHub</a>
          </div>
        </div>
        <Footer />
      </section>
    </main>
  );
}
