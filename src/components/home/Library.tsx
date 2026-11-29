"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { HiArrowLongLeft, HiArrowLongRight } from "react-icons/hi2";
import { SectionNum } from "@/components/Decor";
import { SkillCard } from "@/components/SkillCard";
import { SKILLS } from "@/lib/skills";
import { btnCoral, container } from "@/lib/ui";

export function Library() {
  const track = useRef<HTMLDivElement>(null);
  const cats = ["All", ...Array.from(new Set(SKILLS.map((s) => s.cat)))];
  const [cat, setCat] = useState("All");
  const list = SKILLS.filter((s) => cat === "All" || s.cat === cat);
  const scroll = (dir: number) => track.current?.scrollBy({ left: dir * 330, behavior: "smooth" });

  return (
    <section className="relative z-[2] py-15" id="skills">
      <div className={`${container} grid grid-cols-[300px_minmax(0,1fr)] items-start gap-7.5 max-[900px]:grid-cols-1`}>
        <div className="rv rv-l sticky top-27.5 max-[900px]:static">
          <SectionNum n={2} />
          <h2 className="display mt-4.5 mb-3 text-[clamp(30px,4vw,44px)]">Skill library</h2>
          <p className="mb-5.5 max-w-[330px] text-sm leading-[1.7] text-mist">Pick a skill, then copy or download it. Tap “Know more” for the full details.</p>
          <div className="mt-1.5 mb-5.5 flex flex-wrap gap-2">
            {cats.map((c) => (
              <button
                key={c}
                onClick={() => setCat(c)}
                className={`rounded-full border-[1.5px] px-3.5 py-1.75 text-xs transition ${c === cat ? "border-white bg-white text-navy" : "border-white/25 hover:border-white hover:bg-white hover:text-navy"}`}
              >
                {c}
              </button>
            ))}
          </div>
          <Link href="/skills/" className={btnCoral}>View all skills</Link>
          <div className="mt-6.5 flex gap-3">
            {[-1, 1].map((d) => (
              <button key={d} onClick={() => scroll(d)} aria-label={d < 0 ? "Previous" : "Next"}
                className="grid h-8 w-15.5 place-items-center rounded-full border-[1.5px] border-peri-2/60 transition hover:border-peri hover:bg-peri">
                {d < 0 ? <HiArrowLongLeft className="size-6" /> : <HiArrowLongRight className="size-6" />}
              </button>
            ))}
          </div>
        </div>
        <div className="min-w-0">
          <div ref={track} className="no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto px-1 pt-1.5 pb-7.5">
            {list.map((s, i) => (
              <SkillCard key={s.folder} skill={s} className="rv flex-[0_0_310px] snap-start max-[900px]:flex-[0_0_78vw]" style={{ ["--d" as string]: `${i * 0.08}s` }} />
            ))}
          </div>
        </div>
      </div>
      <Marquee />
    </section>
  );
}

function Marquee() {
  const ideas = [
    "Think bigger",
    "Build smarter",
    "Automate boldly",
    "Create with AI",
    "Make it happen",
  ];
  return (
    <div className="relative z-[2] mt-5 overflow-hidden border-y border-white/10 py-6">
      {/* padding (not gap) keeps the two copies exactly 50% apart, so the loop is seamless */}
      <div className="flex w-max animate-marquee font-body text-[26px] font-medium tracking-[0.04em] uppercase">
        {[...ideas, ...ideas].map((idea, i) => (
          <span key={i} aria-hidden={i >= ideas.length} className="flex items-center">
            <span className={i % 2 ? "text-[#b8bfe6]" : "text-white"}>{idea}</span>
            <span className="mx-8.5 size-2.5 rounded-full bg-coral" />
          </span>
        ))}
      </div>
    </div>
  );
}
