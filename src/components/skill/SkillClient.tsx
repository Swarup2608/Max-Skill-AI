"use client";

import { LoadImage } from "@/components/LoadImage";
import { useEffect, useRef, useState } from "react";
import { FiCopy, FiDownload, FiFileText } from "react-icons/fi";
import { useSkillActions } from "@/components/useSkillActions";
import { useTilt } from "@/components/useTilt";
import { loadSkillFile } from "@/lib/skill-file";
import { asset, fileURL, installCmd, SITE } from "@/lib/site";
import { getSkill } from "@/lib/skills";
import { btnCoral, btnWhite } from "@/lib/ui";

/* Client pieces take the folder name (a plain string) and look the skill up themselves. */
const useSkill = (folder: string) => getSkill(folder)!;

export function HeroActions({ folder }: { folder: string }) {
  const s = useSkill(folder);
  const { copySkill, downloadSkill, copy } = useSkillActions();
  const cmd = installCmd(s.folder);
  return (
    <>
      <div className="rv flex flex-wrap gap-2.5" style={{ ["--d" as string]: ".35s" }}>
        <button className={btnCoral} onClick={() => copySkill(s)}><FiCopy /> Copy SKILL.md</button>
        <button className={btnWhite} onClick={() => downloadSkill(s)}><FiDownload /> Download</button>
        <a className={btnWhite} href={fileURL(s.folder)} target="_blank" rel="noopener noreferrer"><FiFileText /> View on GitHub</a>
      </div>
      <div className="rv mt-6.5 flex max-w-[560px] items-center gap-3 rounded-2xl bg-navy py-3.5 pr-3.5 pl-4.5 font-mono text-xs text-[#dfe3ff] shadow-[0_18px_40px_-20px_rgba(22,34,92,.6)]" style={{ ["--d" as string]: ".45s" }}>
        <code className="no-scrollbar flex-1 overflow-x-auto whitespace-nowrap"><span className="text-coral">$</span> {cmd}</code>
        <button onClick={() => copy(cmd, "Install command copied")} className="flex-none rounded-[10px] bg-white/10 px-3 py-2 font-body text-xs font-semibold transition hover:bg-coral">Copy</button>
      </div>
    </>
  );
}

export function TiltFrame({ src, alt }: { src: string; alt: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useTilt(ref, 10, 0);
  return (
    <div ref={ref} className="relative aspect-square rotate-2 overflow-hidden rounded-[34px] border-5 border-white bg-peri-soft shadow-[0_40px_80px_-35px_rgba(27,42,107,.55)] transition-transform duration-600 ease-out-soft">
      <LoadImage src={asset(src)} alt={alt} fill sizes="(max-width:900px) 86vw, 480px" priority className="object-cover" />
    </div>
  );
}

export function Steps({ steps }: { steps: string[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const [fill, setFill] = useState(0);
  const [on, setOn] = useState(-1);
  useEffect(() => {
    const upd = () => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const mid = window.innerHeight * 0.6;
      setFill(Math.max(0, Math.min(1, (mid - r.top) / (r.height - 20))) * (r.height - 20));
      const lis = Array.from(el.querySelectorAll("li"));
      setOn(lis.filter((li) => li.getBoundingClientRect().top < mid).length - 1);
    };
    window.addEventListener("scroll", upd, { passive: true });
    upd();
    return () => window.removeEventListener("scroll", upd);
  }, []);
  return (
    <ol ref={ref} className="relative list-none pl-16">
      <span className="absolute top-2.5 bottom-2.5 left-5.25 w-0.75 rounded bg-white/10" />
      <span className="absolute top-2.5 left-5.25 w-0.75 rounded bg-gradient-to-b from-coral to-sun transition-[height] duration-200" style={{ height: fill }} />
      {steps.map((t, i) => (
        <li key={i} className="rv relative pt-1.5 pb-8.5 last:pb-1.5" style={{ ["--d" as string]: `${i * 0.08}s` }}>
          <span className={`absolute top-0 -left-16 grid size-11 place-items-center rounded-full border-2 font-display font-extrabold transition duration-400 ease-out-soft ${i <= on ? "scale-108 border-coral bg-coral" : "border-peri-2/60 bg-navy"}`}>{i + 1}</span>
          <p className="pt-2.25 text-[15px] leading-relaxed text-[#e3e6fb]">{t}</p>
        </li>
      ))}
    </ol>
  );
}

export function Prompts({ prompts }: { prompts: string[] }) {
  const { copy } = useSkillActions();
  return (
    <div className="grid gap-3">
      <h3 className="rv mb-1 font-display text-xl font-bold">Try these prompts</h3>
      {prompts.map((p, i) => (
        <div key={p} className="rv rv-r flex items-center gap-3.5 rounded-2xl border-[1.5px] border-peri-2/35 bg-white/5 px-4.5 py-4 transition duration-300 hover:translate-x-1.5 hover:bg-white/10" style={{ ["--d" as string]: `${i * 0.1}s` }}>
          <span className="flex-1 text-sm leading-normal text-[#e3e6fb]"><span className="mr-1 align-[-3px] font-display text-[22px] text-coral">“</span>{p}</span>
          <button aria-label="Copy prompt" onClick={() => copy(p, "Prompt copied")} className="grid size-9.5 flex-none place-items-center rounded-full bg-white/10 transition hover:bg-coral"><FiCopy className="size-4" /></button>
        </div>
      ))}
    </div>
  );
}

function highlightLine(l: string, i: number) {
  if (/^#{1,6} /.test(l)) return <span key={i} className="font-semibold text-sun">{l}{"\n"}</span>;
  if (/^<!--/.test(l)) return <span key={i} className="text-[#7380bd]">{l}{"\n"}</span>;
  const m = l.match(/^([a-zA-Z_-]+):(.*)$/);
  if (m) return <span key={i}><span className="text-[#ff9e6b]">{m[1]}:</span>{m[2]}{"\n"}</span>;
  return <span key={i}>{l}{"\n"}</span>;
}

export function FileViewer({ folder }: { folder: string }) {
  const s = useSkill(folder);
  const { copySkill, downloadSkill } = useSkillActions();
  const [text, setText] = useState("Loading SKILL.md…");
  const [open, setOpen] = useState(false);
  useEffect(() => {
    loadSkillFile(s).then(setText);
  }, [s]);
  const long = text.split("\n").length >= 18;
  const tb = "inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-2 text-xs font-semibold transition hover:bg-coral [&_svg]:size-3.5";
  return (
    <div className="rv overflow-hidden rounded-[22px] border-[1.5px] border-peri-2/35 bg-navy-3">
      <div className="flex flex-wrap items-center gap-2.5 border-b border-white/10 px-4 py-3">
        <span className="flex gap-1.5"><i className="size-2.75 rounded-full bg-[#ff5f57]" /><i className="size-2.75 rounded-full bg-[#febc2e]" /><i className="size-2.75 rounded-full bg-[#28c840]" /></span>
        <span className="min-w-35 flex-1 font-mono text-xs text-[#9ea6d8]">{SITE.skillsPath}/{s.folder}/SKILL.md</span>
        <button className={tb} onClick={() => copySkill(s)}><FiCopy /> Copy</button>
        <button className={tb} onClick={() => downloadSkill(s)}><FiDownload /> Download</button>
        <a className={tb} href={fileURL(s.folder)} target="_blank" rel="noopener noreferrer"><FiFileText /> GitHub</a>
      </div>
      <pre className={`m-0 overflow-hidden px-5.5 py-5 font-mono text-[12.5px] leading-[1.75] break-words whitespace-pre-wrap text-[#dfe3ff] transition-[max-height] duration-600 ${open || !long ? "max-h-none" : "max-h-[380px]"}`}>
        {text.split("\n").map(highlightLine)}
      </pre>
      {long && (
        <div className={`relative pb-4.5 text-center ${open ? "" : "before:pointer-events-none before:absolute before:inset-x-0 before:bottom-full before:h-22 before:bg-gradient-to-b before:from-transparent before:to-navy-3"}`}>
          <button className="inline-flex items-center rounded-full border-[1.5px] border-white px-5 py-2.5 text-sm font-semibold" onClick={() => setOpen((o) => !o)}>
            {open ? "Collapse" : "Show full file"}
          </button>
        </div>
      )}
    </div>
  );
}
