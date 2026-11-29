"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Clouds, Road } from "@/components/Decor";
import { asset } from "@/lib/site";
import { btnCoral, container } from "@/lib/ui";

function Sun() {
  return (
    <svg viewBox="0 0 60 60" className="ml-[0.12em] inline-block size-[0.62em] animate-spin-slow align-middle" aria-hidden="true">
      <circle cx="30" cy="30" r="13" fill="#ff8a4c" />
      <g stroke="#ffd23f" strokeWidth="4" strokeLinecap="round">
        <path d="M30 3v7M30 50v7M3 30h7M50 30h7M11 11l5 5M44 44l5 5M11 49l5-5M44 16l5-5" />
      </g>
    </svg>
  );
}

export function Hero() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const artRef = useRef<HTMLDivElement>(null);
  const floatRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      if (floatRef.current) floatRef.current.style.transform = `translateY(${window.scrollY * 0.18}px)`;
    };
    const onMove = (e: PointerEvent) => {
      if (!artRef.current) return;
      const x = e.clientX / window.innerWidth - 0.5;
      const y = e.clientY / window.innerHeight - 0.5;
      artRef.current.style.translate = `${x * -18}px ${y * -12}px`;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    if (!window.matchMedia("(hover: none)").matches) window.addEventListener("pointermove", onMove);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  const words = ["Max", "Skill AI"];
  return (
    <section className="relative min-h-screen overflow-hidden bg-cream pt-32.5 max-[900px]:pt-27.5" id="top">
      <Clouds />
      <div className={`${container} z-[3] grid grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] items-center gap-5 max-[900px]:grid-cols-1`}>
        <div className="min-w-0">
          <h1 className="display text-[clamp(56px,9vw,124px)] text-navy-2">
            {words.map((w, i) => (
              <span key={w} className="block overflow-hidden">
                <span className="inline-block animate-rise" style={{ animationDelay: `${i * 0.12}s` }}>
                  {w}
                  {i === 1 && <Sun />}
                </span>
              </span>
            ))}
          </h1>
          <p className="rv mt-5.5 mb-7 max-w-[430px] text-[15px] leading-[1.7] text-muted" style={{ ["--d" as string]: ".3s" }}>
            A free, open-source library of Claude skills. Find one, copy the SKILL.md in a click or download it, and your AI learns a new trick.
          </p>
          <form
            className="rv flex max-w-[440px] rounded-full bg-white p-1.5 shadow-[0_18px_40px_-18px_rgba(27,42,107,.35)]"
            style={{ ["--d" as string]: ".45s" }}
            onSubmit={(e) => {
              e.preventDefault();
              router.push(`/skills/${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ""}`);
            }}
          >
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search skills — try “website” or “marketing”"
              aria-label="Search skills"
              className="min-w-0 flex-1 bg-transparent px-4.5 text-sm text-ink outline-none"
            />
            <button className={btnCoral} type="submit">Search</button>
          </form>
        </div>
        <div className="rv rv-r relative z-[4]" style={{ ["--d" as string]: ".2s" }}>
          <div ref={floatRef}>
            <div ref={artRef} className="animate-bob">
              <Image
                src={asset("/images/hero.webp")}
                alt="The Max Skill AI crew flying in a rocket van full of skills"
                width={1400}
                height={933}
                priority
                className="-ml-[4%] w-[112%] max-w-none drop-shadow-[0_30px_40px_rgba(27,42,107,.25)] max-[900px]:ml-0 max-[900px]:w-full"
              />
            </div>
          </div>
        </div>
      </div>
      <div className="h-[200px] max-[900px]:h-[120px]" />
      <Road />
    </section>
  );
}
