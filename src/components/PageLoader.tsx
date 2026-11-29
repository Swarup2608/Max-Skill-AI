"use client";

import { useEffect, useRef, useState } from "react";
import { asset } from "@/lib/site";

const MSGS = ["Packing skill cubes", "Fuelling the rockets", "Waking up Pixel", "Checking the map", "Almost there"];
const MIN_MS = 1600; // never flash: the van always gets at least this long on the road
const MAX_MS = 10000; // never trap the visitor: give up waiting after this
const EXIT_MS = 1700; // matches the CSS exit sequence

/**
 * Full-screen "van on the road" loader. It is server-rendered, so it covers the
 * page from the first paint, then tracks real progress (above-the-fold images
 * + window load) and drives off once the page is ready.
 */
export function PageLoader() {
  const [gone, setGone] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const num = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const msg = useRef<HTMLSpanElement>(null);
  const van = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const t0 = performance.now();
    let p = 0;
    let raf = 0;
    let exitTimer = 0;

    const target = (elapsed: number) => {
      if (document.readyState === "complete" || elapsed > MAX_MS) return 1;
      const imgs = [...document.images].filter(
        (i) => !el.contains(i) && i.getBoundingClientRect().top < window.innerHeight,
      );
      const loaded = imgs.length ? imgs.filter((i) => i.complete).length / imgs.length : 1;
      return Math.min(0.95, 0.15 + 0.8 * loaded);
    };

    const tick = (now: number) => {
      const elapsed = now - t0;
      const goal = Math.min(target(elapsed), elapsed / MIN_MS);
      p += (goal - p) * 0.12;
      if (goal === 1 && p > 0.995) p = 1;

      if (num.current) num.current.textContent = String(Math.round(p * 100));
      if (bar.current) bar.current.style.width = `${p * 100}%`;
      if (msg.current) msg.current.textContent = `${MSGS[Math.min(MSGS.length - 1, Math.floor(p * MSGS.length))]}…`;
      if (van.current) {
        const w = el.clientWidth;
        const vw = van.current.offsetWidth;
        van.current.style.transform = `translateX(${-vw * 0.7 + p * (w - vw * 0.45)}px)`;
      }

      if (p < 1) raf = requestAnimationFrame(tick);
      else {
        el.classList.add("exit");
        exitTimer = window.setTimeout(() => setGone(true), EXIT_MS);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(exitTimer);
    };
  }, []);

  if (gone) return null;

  return (
    <div ref={root} className="ld-van" role="status" aria-live="polite" aria-label="Loading Max Skill AI">
      <div className="hills" style={{ ["--hills" as string]: `url(${asset("/images/loader-hills-loop.webp")})` }} />
      <div className="hud">
        <small>Loading</small>
        <b><span ref={num}>0</span><i>%</i></b>
        <div className="status"><span className="dot" /><span ref={msg}>{MSGS[0]}…</span></div>
      </div>
      <div className="road" />
      <div ref={van} className="van">
        <div className="body">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="dust" src={asset("/images/loader-dust.webp")} alt="" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="v" src={asset("/images/loader-van-side.webp")} alt="" fetchPriority="high" />
        </div>
      </div>
      <div className="track"><span ref={bar} /></div>
      <div className="curtain" />
    </div>
  );
}
