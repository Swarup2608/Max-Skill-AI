"use client";

import { useEffect, useState } from "react";
import { FiPlus } from "react-icons/fi";
import { useSkillActions } from "@/components/useSkillActions";

export function ReadingProgress() {
  const [w, setW] = useState(0);
  useEffect(() => {
    const on = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      setW(h > 0 ? (window.scrollY / h) * 100 : 0);
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return <div className="fixed top-0 left-0 z-[60] h-1 bg-gradient-to-r from-coral to-sun" style={{ width: `${w}%` }} />;
}

export function Toc({ items }: { items: { id: string; label: string }[] }) {
  const [active, setActive] = useState(items[0]?.id);
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-40% 0px -55% 0px" },
    );
    items.forEach((i) => {
      const el = document.getElementById(i.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [items]);
  return (
    <aside className="rv rv-l z-[3] h-fit max-h-[calc(100vh-120px)] self-start overflow-auto sticky top-24 max-[900px]:static max-[900px]:max-h-none max-[900px]:rounded-[18px] max-[900px]:bg-peri/10 max-[900px]:p-4.5">
      <h3 className="mb-3.5 text-[11px] font-semibold tracking-[0.12em] text-[#9ea6d8] uppercase">On this page</h3>
      <ol className="border-l-2 border-white/12">
        {items.map((i) => (
          <li key={i.id}>
            <a href={`#${i.id}`} className={`-ml-0.5 block border-l-2 py-2 pl-4 text-[13.5px] transition ${active === i.id ? "border-coral font-semibold text-white" : "border-transparent text-mist hover:text-white"}`}>
              {i.label}
            </a>
          </li>
        ))}
      </ol>
    </aside>
  );
}

export function CodeBlock({ code }: { code: string }) {
  const { copy } = useSkillActions();
  return (
    <div className="mt-4.5 overflow-hidden rounded-[18px] border-[1.5px] border-peri-2/35 bg-navy-3">
      <div className="flex items-center gap-2.5 border-b border-white/10 px-3.5 py-2.5">
        <span className="flex flex-1 gap-1.5"><i className="size-2.5 rounded-full bg-[#ff5f57]" /><i className="size-2.5 rounded-full bg-[#febc2e]" /><i className="size-2.5 rounded-full bg-[#28c840]" /></span>
        <button onClick={() => copy(code, "Code copied")} className="rounded-full bg-white/10 px-3 py-1.75 text-xs font-semibold transition hover:bg-coral">Copy</button>
      </div>
      <pre className="m-0 px-5 py-4.5 font-mono text-[12.5px] leading-[1.75] break-words whitespace-pre-wrap text-[#dfe3ff]">
        {code.split("\n").map((l, i) =>
          /^\s*#/.test(l) ? <span key={i} className="text-[#7380bd]">{l}{"\n"}</span>
          : /^[a-z_]+:/.test(l) ? <span key={i}><span className="text-[#ff9e6b]">{l.split(":")[0]}:</span>{l.slice(l.indexOf(":") + 1)}{"\n"}</span>
          : <span key={i}>{l}{"\n"}</span>,
        )}
      </pre>
    </div>
  );
}

export function Faq({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <>
      {items.map((f, i) => (
        <div key={f.q} className={`rv mb-3 overflow-hidden rounded-2xl border-[1.5px] border-peri-2/35 transition-colors ${open === i ? "qa-open bg-peri/12" : ""}`} style={{ ["--d" as string]: `${i * 0.08}s` }}>
          <button aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)} className="flex w-full items-center justify-between gap-3 px-5 py-4.5 text-left text-[15px] font-semibold">
            {f.q}
            <span className={`grid size-7 flex-none place-items-center rounded-full transition duration-400 ease-out-soft ${open === i ? "rotate-45 bg-coral" : "bg-white/10"}`}><FiPlus /></span>
          </button>
          <div className="qa-ans"><div className="overflow-hidden"><p className="px-5 pb-4.5 text-[14.5px] leading-[1.7] text-[#cfd4f5]">{f.a}</p></div></div>
        </div>
      ))}
    </>
  );
}
