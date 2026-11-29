import type { CSSProperties } from "react";

/** The Max Skill AI mark. */
export function LogoMark({ className = "size-7.5", color = "#ff8a4c" }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path d="M6 6h20M16 6v20M9 13h14M7 26l9-8 9 8" stroke={color} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Big faded logo glyph that drifts with scroll (see PageEffects). */
export function Glyph({ speed, style }: { speed: number; style: CSSProperties }) {
  return (
    <div className="pointer-events-none absolute text-white/[0.035] will-change-transform" data-speed={speed} style={style} aria-hidden="true">
      <LogoMark className="size-full" color="currentColor" />
    </div>
  );
}

const ROAD = "M-20 120C240 50 430 175 720 120S1180 10 1460 40";

/** The curvy periwinkle road that separates the cream hero from the navy body. */
export function Road() {
  return (
    <svg className="pointer-events-none absolute -bottom-0.5 -left-[5%] z-[2] h-auto w-[110%]" viewBox="0 0 1440 260" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 260V150C260 90 420 210 720 160S1180 40 1440 70V260Z" fill="#16225c" />
      <path d={ROAD} stroke="#7c8cff" strokeWidth="46" fill="none" />
      <path d={ROAD} stroke="#5b6cf0" strokeWidth="30" fill="none" />
      <path d={ROAD} className="road-dash animate-dash" stroke="#fff" strokeWidth="3" fill="none" opacity=".7" />
    </svg>
  );
}

export function Cloud({ top, width, duration, delay }: { top: string; width: number; duration: number; delay: number }) {
  return (
    <svg className="cloud" style={{ top, width, animationDuration: `${duration}s`, animationDelay: `${delay}s` }} viewBox="0 0 120 50" aria-hidden="true">
      <path d="M20 44h82a16 16 0 0 0 0-32 24 24 0 0 0-45-6A18 18 0 0 0 20 44z" fill="#fff" />
    </svg>
  );
}

export function Clouds() {
  return (
    <>
      <Cloud top="16%" width={120} duration={70} delay={-20} />
      <Cloud top="38%" width={80} duration={55} delay={-40} />
      <Cloud top="8%" width={150} duration={90} delay={-5} />
    </>
  );
}

/** Orange-ringed section number, e.g. 01. */
export function SectionNum({ n, className = "" }: { n: number | string; className?: string }) {
  return (
    <div className={`grid size-11 flex-none place-items-center rounded-full border-2 border-coral font-display text-[17px] font-extrabold ${className}`}>
      {String(n).padStart(2, "0")}
    </div>
  );
}

/** Word-by-word rising headline. */
export function RiseTitle({ text, className = "", step = 0.1 }: { text: string; className?: string; step?: number }) {
  return (
    <h1 className={`display ${className}`}>
      {text.split(" ").map((w, i) => (
        <span key={i}>
          {i > 0 && " "}
          <span className="inline-block overflow-hidden pb-[0.04em] align-top">
            <span className="inline-block animate-rise" style={{ animationDelay: `${i * step}s` }}>
              {w}
            </span>
          </span>
        </span>
      ))}
    </h1>
  );
}
