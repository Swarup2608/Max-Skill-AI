"use client";

import { LoadImage } from "@/components/LoadImage";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { FiCheck, FiCopy, FiDownload } from "react-icons/fi";
import { SectionNum } from "@/components/Decor";
import { useSkillActions } from "@/components/useSkillActions";
import { asset, repoURL, zipURL } from "@/lib/site";
import { featuredSkill, SKILLS } from "@/lib/skills";
import { btnCoral, btnGhost, btnWhite, container } from "@/lib/ui";

function CountUp({ to }: { to: number }) {
  const [n, setN] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (t: number) => {
        const p = Math.min((t - t0) / 1200, 1);
        setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, [to]);
  return <span ref={ref}>{n}</span>;
}

export function Featured() {
  const f = featuredSkill();
  const { copySkill, downloadSkill } = useSkillActions();
  const points = f.points ?? [f.cat, "Free and open source", "Copy or download"];

  return (
    <section className="relative pb-20">
      <div className={container}>
        <div className="rv rv-s relative z-[3] -mt-22.5 overflow-hidden rounded-[36px] border-4 border-white bg-gradient-to-br from-peri-2 to-peri px-12.5 pt-14 pb-40 text-white shadow-[0_40px_80px_-40px_rgba(27,42,107,.6)] max-[820px]:px-6 max-[820px]:pt-10 max-[820px]:pb-30">
          <div className="flex items-start gap-5.5">
            <SectionNum n={3} className="bg-white/10" />
            <h2 className="display text-[clamp(30px,4.6vw,58px)] leading-none">
              Open source with <CountUp to={SKILLS.length} /> skills and counting
            </h2>
          </div>
          <div className="mt-6.5 ml-16.5 flex flex-wrap gap-3 max-[820px]:ml-0">
            <a className={`${btnGhost} text-white`} href={repoURL} target="_blank" rel="noopener noreferrer">View repo</a>
            <a className={btnCoral} href={zipURL}>Download all (.zip)</a>
          </div>
        </div>

        <div className="rv relative z-[4] mx-auto -mt-30 grid w-[min(940px,88vw)] grid-cols-[1.1fr_1fr_64px] rounded-[28px] bg-white shadow-[0_40px_80px_-30px_rgba(27,42,107,.45)] max-[820px]:-mt-15 max-[820px]:grid-cols-1" style={{ ["--d" as string]: ".2s" }}>
          <div className="relative -mt-2.5 -mb-7.5 -ml-17.5 max-[820px]:mx-auto max-[820px]:-mt-10 max-[820px]:w-4/5">
            <div className="animate-bob">
              <LoadImage src={asset("/images/hero.webp")} alt="" width={1400} height={933} className="w-full drop-shadow-[0_24px_30px_rgba(27,42,107,.25)]" />
            </div>
          </div>
          <div className="px-5 py-9">
            <small className="font-display text-[15px] font-bold text-navy-2">Featured skill</small>
            <h3 className="mt-2 mb-4.5 font-display text-[clamp(26px,3vw,36px)] leading-[1.05] font-black break-words text-coral">{f.folder}</h3>
            <ul className="mb-6 grid gap-3">
              {points.map((p) => (
                <li key={p} className="flex items-center gap-2.5 text-[13px] text-navy-2">
                  <span className="grid size-5.5 flex-none place-items-center rounded-full border-2 border-navy-2"><FiCheck className="size-3" /></span>
                  {p}
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-2.5">
              <button className={btnCoral} onClick={() => downloadSkill(f)}><FiDownload /> Download</button>
              <button className={btnWhite} onClick={() => copySkill(f)}><FiCopy /> Copy SKILL.md</button>
              <Link className={btnWhite} href={`/skills/${f.folder}/`}>Know more →</Link>
            </div>
          </div>
          <div className="flex flex-col items-center justify-between rounded-r-[28px] bg-coral py-5.5 text-white max-[820px]:flex-row max-[820px]:rounded-r-none max-[820px]:rounded-b-[28px] max-[820px]:px-5.5 max-[820px]:py-3.5">
            <span>✱</span>
            <span className="rotate-180 font-display text-sm tracking-[0.3em] [writing-mode:vertical-rl] max-[820px]:rotate-0 max-[820px]:[writing-mode:horizontal-tb]">
              Most <b>loved</b>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
