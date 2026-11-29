import type { Metadata } from "next";
import { LoadImage } from "@/components/LoadImage";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FiCheck, FiStar } from "react-icons/fi";
import { Cloud, Glyph, RiseTitle, Road, SectionNum } from "@/components/Decor";
import { Footer } from "@/components/Footer";
import { CodeBlock, Faq, ReadingProgress, Toc } from "@/components/guide/GuideClient";
import { getGuide, GUIDES } from "@/lib/guides";
import { asset } from "@/lib/site";
import { SKILLS } from "@/lib/skills";
import { btnCoral, btnGhost, container } from "@/lib/ui";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.id }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = getGuide((await params).slug);
  return g ? { title: `${g.title} — guide`, description: g.summary } : {};
}

const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export default async function GuidePage({ params }: Props) {
  const g = getGuide((await params).slug);
  if (!g) notFound();
  const secs = g.sections.map((s, i) => ({ ...s, id: slug(s.h), n: i + 1 }));
  const toc = [...secs.map((s) => ({ id: s.id, label: s.h })), { id: "tips", label: "Quick tips" }, { id: "faq", label: "FAQ" }];
  const others = GUIDES.filter((o) => o !== g);

  return (
    <main>
      <ReadingProgress />
      <section className="relative overflow-hidden bg-cream pt-30">
        <Cloud top="20%" width={110} duration={70} delay={-15} />
        <div className={`${container} z-[3] grid grid-cols-[minmax(0,1.15fr)_minmax(0,.85fr)] items-center gap-10 max-[900px]:grid-cols-1`}>
          <div>
            <nav className="rv mb-4.5 flex flex-wrap gap-2 text-[13px] text-muted">
              <Link href="/" className="hover:text-coral">Home</Link><span>/</span>
              <Link href="/#guides" className="hover:text-coral">Guides</Link><span>/</span>
              <b className="text-navy-2">{g.level}</b>
            </nav>
            <div className="rv mb-4 flex flex-wrap gap-2" style={{ ["--d" as string]: ".05s" }}>
              <span className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${g.level === "Beginner" ? "bg-coral text-white" : g.level === "Intermediate" ? "bg-peri text-white" : "bg-sun text-navy"}`}>{g.level}</span>
              <span className="rounded-full border border-[#e7e4dc] bg-white px-3.5 py-1.5 text-xs font-semibold text-navy-2">{g.time}</span>
              <span className="rounded-full border border-[#e7e4dc] bg-white px-3.5 py-1.5 text-xs font-semibold text-navy-2">{secs.length} sections</span>
            </div>
            <RiseTitle text={g.title} step={0.07} className="text-[clamp(40px,6vw,80px)] text-navy-2" />
            <p className="rv mt-4.5 max-w-[520px] text-base leading-[1.7] text-muted" style={{ ["--d" as string]: ".3s" }}>{g.summary}</p>
            <div className="rv mt-6 flex flex-wrap gap-2.5" style={{ ["--d" as string]: ".4s" }}>
              <a className={btnCoral} href={`#${secs[0].id}`}>Start reading ↓</a>
              <Link className={`${btnGhost} text-navy-2`} href="/skills/">Browse skills</Link>
            </div>
          </div>
          <div className="rv rv-r relative max-[900px]:mx-auto max-[900px]:w-4/5 max-[900px]:max-w-[360px]" style={{ ["--d" as string]: ".15s" }}>
            <span className="absolute -top-6 -left-2.5 -z-10 size-37.5 animate-bob rounded-full bg-sun" />
            <span className="absolute -right-4 -bottom-5 -z-10 size-27.5 animate-bob-slow rounded-full bg-peri" />
            <div className="relative ml-auto aspect-[4/5] max-h-[520px] -rotate-2 overflow-hidden rounded-[30px] border-5 border-white shadow-[0_40px_80px_-35px_rgba(27,42,107,.55)] transition-transform duration-600 hover:scale-[1.02] hover:rotate-0">
              <LoadImage src={asset(`/images/${g.image}.${g.image === "guide-chain" ? "png" : "webp"}`)} alt="" fill priority sizes="(max-width:900px) 80vw, 420px" className="object-cover" />
            </div>
          </div>
        </div>
        <div className="h-50 max-[900px]:h-32.5" />
        <Road />
      </section>

      <div className="relative overflow-visible bg-navy text-white">
        <Glyph speed={0.12} style={{ width: 480, height: 480, right: -160, top: 80 }} />
        <div className={`${container} z-[2] grid grid-cols-[250px_minmax(0,1fr)] items-start gap-12.5 pt-5 pb-17.5 max-[900px]:grid-cols-1`}>
          <Toc items={toc} />
          <article className="max-w-[760px]">
            {secs.map((s, i) => (
              <section key={s.id} id={s.id} className="rv scroll-mt-25 pb-11.5">
                <div className="mb-3.5 flex items-center gap-4"><SectionNum n={s.n} /><h2 className="font-display text-[clamp(22px,2.6vw,30px)] leading-[1.15] font-extrabold">{s.h}</h2></div>
                {g.id === "write" && i === 0 && (
                  <div className="mt-1.5 mb-4.5 overflow-hidden rounded-[18px] bg-peri-soft">
                    <LoadImage src={asset("/images/guide-anatomy.webp")} alt="" width={1400} height={788} className="w-full" />
                  </div>
                )}
                <p className="text-base leading-[1.8] text-[#d7dbf7]">{s.p}</p>
                {s.list && (
                  <ul className="mt-4 grid gap-2.5">
                    {s.list.map((l) => (
                      <li key={l} className="flex items-start gap-3 text-[15px] text-[#e3e6fb]">
                        <span className="mt-0.5 grid size-5.5 flex-none place-items-center rounded-full bg-coral"><FiCheck className="size-3" /></span>{l}
                      </li>
                    ))}
                  </ul>
                )}
                {s.code && <CodeBlock code={s.code} />}
              </section>
            ))}

            <div id="tips" className="rv rv-s relative mt-2.5 mb-11.5 scroll-mt-25 overflow-hidden rounded-[22px] border-[3px] border-white bg-white p-7 text-ink">
              <span className="absolute -top-10 -right-10 size-35 rounded-full bg-sun/35" />
              <h3 className="relative mb-3.5 font-display text-[22px] font-bold text-navy-2">Quick tips</h3>
              <ul className="relative grid gap-3">
                {g.tips.map((t, i) => (
                  <li key={t} className="flex gap-3 text-[14.5px] leading-relaxed text-navy-2"><b className="font-display text-lg leading-[1.3] text-coral">0{i + 1}</b><span>{t}</span></li>
                ))}
              </ul>
            </div>

            <div id="faq" className="scroll-mt-25">
              <h3 className="rv mb-4 font-display text-[26px] font-bold">FAQ</h3>
              <Faq items={g.faq} />
            </div>

            <div className="mt-10 grid grid-cols-2 gap-4.5 max-[900px]:grid-cols-1">
              {others.map((o) => (
                <Link key={o.id} href={`/guides/${o.id}/`} className="rv flex min-w-0 items-center gap-4 rounded-[22px] border-[1.5px] border-peri-2/40 p-3.5 transition duration-400 hover:-translate-y-1 hover:bg-peri/18">
                  <div className="relative h-22.5 w-18 flex-none overflow-hidden rounded-xl bg-peri-soft">
                    <LoadImage src={asset(`/images/${o.image}.webp`)} alt="" fill sizes="72px" className="object-cover" />
                  </div>
                  <div><small className="text-xs text-[#9ea6d8]">Next guide · {o.level}</small><b className="mt-1 block font-display text-[17px]">{o.title}</b></div>
                </Link>
              ))}
              <Link href="/skills/" className="rv flex min-w-0 items-center gap-4 rounded-[22px] border-[1.5px] border-peri-2/40 p-3.5 transition duration-400 hover:-translate-y-1 hover:bg-peri/18" style={{ ["--d" as string]: ".1s" }}>
                <div className="grid h-22.5 w-18 flex-none place-items-center rounded-xl bg-coral text-3xl"><FiStar /></div>
                <div><small className="text-xs text-[#9ea6d8]">Ready?</small><b className="mt-1 block font-display text-[17px]">Browse all {SKILLS.length} skills</b></div>
              </Link>
            </div>
          </article>
        </div>
      </div>
      <section className="bg-gradient-to-b from-navy to-[#2a1f45] text-white"><Footer /></section>
    </main>
  );
}
