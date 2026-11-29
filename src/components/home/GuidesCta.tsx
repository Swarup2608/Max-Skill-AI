"use client";

import { LoadImage } from "@/components/LoadImage";
import Link from "next/link";
import { useState } from "react";
import { Glyph, SectionNum } from "@/components/Decor";
import { Footer } from "@/components/Footer";
import { useToast } from "@/components/Toast";
import { GUIDES } from "@/lib/guides";
import { asset, repoURL } from "@/lib/site";
import { btnCoral, container } from "@/lib/ui";

export function GuidesCta() {
  const toast = useToast();
  const [email, setEmail] = useState("");
  return (
    <section className="relative overflow-hidden rounded-t-[60px] bg-gradient-to-b from-navy via-[#1d1f4f] via-70% to-[#2a1f45] pt-22.5 pb-10 text-white" id="guides">
      <Glyph speed={0.12} style={{ width: 460, height: 460, left: -150, bottom: 40 }} />
      <div className={container}>
        <div className="rv rv-l mb-9 flex items-center gap-5">
          <SectionNum n={4} />
          <h2 className="display text-[clamp(34px,5vw,56px)]">Guides</h2>
        </div>
        <div className="grid grid-cols-3 items-start gap-6 max-[760px]:grid-cols-1">
          {GUIDES.map((g, i) => (
            <Link key={g.id} href={`/guides/${g.id}/`}
              className={`rv group relative block aspect-[4/5] max-h-[560px] overflow-hidden rounded-[22px] border-[3px] border-white ${i === 1 ? "mt-[60px] max-[760px]:mt-0" : ""}`}
              style={{ ["--d" as string]: `${i * 0.15}s` }}>
              <LoadImage src={asset(`/images/${g.image}.${g.image === "guide-chain" ? "png" : "webp"}`)} alt="" fill sizes="(max-width:760px) 92vw, 560px" className="object-cover transition-transform duration-1000 ease-out-soft group-hover:scale-[1.06]" />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent from-35% to-navy/90" />
              <span className="absolute top-4.5 right-5 font-display text-[13px] font-bold text-sun">Max Skill AI</span>
              <div className="absolute inset-x-5.5 bottom-4.5">
                <h3 className="mb-3.5 font-display text-[clamp(22px,2.6vw,30px)] leading-[1.05] font-extrabold">{g.title}</h3>
                <p className="mb-3 text-[12px] leading-[1.5] text-[#d7dbf7]">{g.summary}</p>
                <div className="flex justify-between border-t border-white/35 pt-3 text-[11px] text-[#d7dbf7]">
                  <span>{g.time}</span>
                  <span>{g.level}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        <div className="py-27.5 pb-17.5 text-center">
          <h2 className="display rv text-[clamp(36px,6vw,78px)] leading-none">
            Get started and <br />stay <span className="text-sun">updated</span> on <br />new skills
          </h2>
          <form
            className="rv mx-auto mt-9 flex max-w-[440px] rounded-full bg-white p-1.5"
            style={{ ["--d" as string]: ".15s" }}
            onSubmit={(e) => {
              e.preventDefault();
              if (!/^\S+@\S+\.\S+$/.test(email)) return toast("Enter a valid email");
              toast("You're in — opening the repo");
              setTimeout(() => window.open(repoURL, "_blank"), 600);
            }}
          >
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" aria-label="Email"
              className="min-w-0 flex-1 bg-transparent px-4.5 text-sm text-ink outline-none" />
            <button className={btnCoral} type="submit">Get started</button>
          </form>
          <p className="rv mt-4.5 text-sm text-mist" style={{ ["--d" as string]: ".25s" }}>
            Or hit “Watch” on the GitHub repo to get notified about every new skill.
          </p>
        </div>
      </div>
      <Footer />
    </section>
  );
}
