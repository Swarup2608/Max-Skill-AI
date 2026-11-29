"use client";

import { LoadImage } from "@/components/LoadImage";
import Link from "next/link";
import { useRef, type CSSProperties, type ReactNode } from "react";
import { FiArrowRight, FiCopy, FiDownload, FiFileText } from "react-icons/fi";
import { asset, fileURL } from "@/lib/site";
import { skillImage, type Skill } from "@/lib/skills";
import { useSkillActions } from "./useSkillActions";
import { useTilt } from "./useTilt";

type Props = {
  skill: Skill;
  className?: string;
  style?: CSSProperties;
  /** Optional highlighter for search matches */
  highlight?: (text: string) => ReactNode;
  layout?: "grid" | "list";
};

export function SkillCard({ skill: s, className = "", style, highlight = (t) => t, layout = "grid" }: Props) {
  const ref = useRef<HTMLElement>(null);
  useTilt(ref);
  const { copySkill, downloadSkill } = useSkillActions();
  const href = `/skills/${s.folder}/`;
  const list = layout === "list";

  return (
    <article
      ref={ref}
      style={style}
      className={`group relative rounded-[22px] border-[3px] border-white bg-white p-2.5 text-ink transition-[transform,box-shadow] duration-500 ease-out-soft hover:shadow-[0_30px_60px_-25px_rgba(0,0,0,.6)] [transform-style:preserve-3d] ${
        list ? "grid items-center gap-4.5 sm:grid-cols-[170px_minmax(0,1fr)] max-sm:grid-cols-1" : ""
      } ${className}`}
    >
      <Link href={href} className="relative block aspect-square overflow-hidden rounded-2xl bg-peri-soft" tabIndex={-1}>
        <span className="absolute top-3 right-3 z-[2] rounded-full bg-white/90 px-3 py-1.5 text-[11px] font-semibold text-navy backdrop-blur">{s.cat}</span>
        <LoadImage src={asset(skillImage(s))} alt="" width={600} height={600} wrapClassName="size-full" className="size-full object-cover transition-transform duration-800 ease-out-soft group-hover:scale-[1.07]" />
      </Link>
      <div className="px-2 pt-3.5 pb-1.5">
        <h4 className="font-display text-[17px] font-bold break-words text-navy-2">
          <Link href={href} className="hover:text-coral">{highlight(s.folder)}</Link>
        </h4>
        <p className={`mt-1.5 mb-3.5 text-xs leading-relaxed text-muted ${list ? "" : "min-h-[58px]"}`}>{highlight(s.desc)}</p>
        <div className="flex gap-2">
          <button onClick={() => copySkill(s)} className="flex flex-1 items-center justify-center gap-1.5 rounded-full border-[1.5px] border-[#dfe2f5] p-2.5 text-[13px] font-semibold text-navy transition hover:border-peri hover:text-peri">
            <FiCopy className="size-3.75" /> Copy
          </button>
          <button onClick={() => downloadSkill(s)} className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-coral p-2.5 text-[13px] font-semibold text-white transition hover:-translate-y-0.5 hover:bg-coral-2">
            <FiDownload className="size-3.75" /> Download
          </button>
        </div>
        <div className="mt-3 flex items-center justify-between border-t border-dashed border-[#e3e6f7] pt-3 text-[12.5px] font-semibold">
          <Link href={href} className="group/m inline-flex items-center gap-1.5 text-peri transition-all hover:gap-2.5 hover:text-coral">
            Know more <FiArrowRight className="size-3.5" />
          </Link>
          <a href={fileURL(s.folder)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-muted hover:text-navy">
            <FiFileText className="size-3.5" /> View skill file
          </a>
        </div>
      </div>
    </article>
  );
}
