"use client";

import Link from "next/link";
import { useRef, type ReactNode } from "react";
import { FiArrowRight, FiDownload, FiUsers } from "react-icons/fi";
import { SectionNum } from "@/components/Decor";
import { useTilt } from "@/components/useTilt";
import { btnCoral, container } from "@/lib/ui";

function Svc({ big, icon, title, text, delay = 0 }: { big?: boolean; icon: ReactNode; title: string; text: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useTilt(ref);
  return (
    <div
      ref={ref}
      className={`rv ${big ? "rv-s col-span-1 min-h-60 border-[3px] border-white bg-peri shadow-[0_30px_60px_-25px_rgba(91,108,240,.8)] max-[900px]:col-span-2" : "min-h-50 border-[1.5px] border-peri-2/50 bg-peri/10 hover:bg-peri/20"} flex flex-col items-center justify-center rounded-[22px] px-5 py-7 text-center transition-[transform,background] duration-500 ease-out-soft`}
      style={{ ["--d" as string]: `${delay}s` }}
    >
      <div className={`mb-3.5 grid place-items-center ${big ? "size-20" : "size-14"}`}>{icon}</div>
      <h3 className={`mb-2 font-display font-bold ${big ? "text-xl" : "text-base"}`}>{title}</h3>
      <p className="text-xs leading-relaxed text-[#cfd4f5]">{text}</p>
    </div>
  );
}

export function Services() {
  return (
    <section className="relative z-[2] pb-15" id="services">
      <div className={`${container} grid grid-cols-[1.25fr_1fr_1fr_1.2fr] items-center gap-4.5 max-[900px]:grid-cols-2`}>
        <Svc
          big
          title="Copy in one click"
          text="Grab the full SKILL.md straight to your clipboard. Paste it into your project."
          icon={
            <svg viewBox="0 0 80 80" className="size-full" aria-hidden="true">
              <rect x="14" y="10" width="40" height="52" rx="8" fill="#fff" />
              <rect x="26" y="20" width="40" height="52" rx="8" fill="#e6e9ff" stroke="#fff" strokeWidth="3" />
              <path d="M34 36h22M34 46h22M34 56h14" stroke="#5b6cf0" strokeWidth="4" strokeLinecap="round" />
              <circle cx="62" cy="20" r="10" fill="#ff8a4c" />
              <path d="M58 20l3 3 5-6" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" />
            </svg>
          }
        />
        <Svc delay={0.1} title="Download ready" text="Each skill downloads as a proper SKILL.md, ready for your skills folder." icon={<FiDownload className="size-12 stroke-[1.6]" />} />
        <Svc delay={0.2} title="Open source" text="Free on GitHub. Fork it, improve it, open a pull request." icon={<FiUsers className="size-12 stroke-[1.6]" />} />
        <div className="rv rv-r max-[900px]:order-first max-[900px]:col-span-2" style={{ ["--d" as string]: ".15s" }}>
          <SectionNum n={1} />
          <h2 className="display mt-4.5 mb-3 text-[clamp(30px,4vw,44px)]">Why Max Skill AI</h2>
          <p className="mb-5.5 max-w-[330px] text-sm leading-[1.7] text-mist">
            Skills are folders of instructions that teach Claude to do one job really well. These are battle-tested on real projects.
          </p>
          <Link href="/skills/" className={btnCoral}>Browse skills <FiArrowRight /></Link>
        </div>
      </div>
    </section>
  );
}
