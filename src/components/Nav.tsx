"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { FiStar } from "react-icons/fi";
import { repoURL } from "@/lib/site";
import { btnCoral, container } from "@/lib/ui";
import { LogoMark } from "./Decor";
import { ThemeToggle } from "./ThemeToggle";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/skills/", label: "Skills" },
  { href: "/guides/install/", label: "Guides" },
];

export function Nav() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => setOpen(false), [pathname]);


  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-400 ${
        scrolled ? "bg-cream/85 py-3 shadow-[0_6px_30px_-18px_rgba(18,26,71,.4)] backdrop-blur-md" : "py-5.5"
      }`}
    >
      <div className={`${container} flex items-center justify-between`}>
        <Link href="/" className="flex items-center gap-2.5 font-display text-base leading-[0.9] font-extrabold text-navy" aria-label="Max Skill AI home">
          <LogoMark />
          <span>Max<br />Skill AI.</span>
        </Link>

        <ul
          className={`flex list-none gap-9 text-sm font-medium max-[820px]:fixed max-[820px]:inset-x-[4vw] max-[820px]:top-16 max-[820px]:flex-col max-[820px]:gap-0 max-[820px]:rounded-2xl max-[820px]:bg-white max-[820px]:p-2.5 max-[820px]:shadow-[0_20px_50px_-20px_rgba(0,0,0,.3)] max-[820px]:transition max-[820px]:duration-300 ${
            open ? "" : "max-[820px]:pointer-events-none max-[820px]:-translate-y-2.5 max-[820px]:opacity-0"
          }`}
        >
          {LINKS.map((l) => {
            const active = l.href === "/" ? pathname === "/" : pathname.startsWith(l.href.split("/").slice(0, 2).join("/"));
            return (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className={`group relative block max-[820px]:p-3.5 ${active ? "text-coral" : "text-navy"}`}
                >
                  {l.label}
                  <span className={`absolute -bottom-1.5 left-0 h-0.5 bg-coral transition-all duration-300 max-[820px]:hidden ${active ? "w-full" : "w-0 group-hover:w-full"}`} />
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          <a className={`${btnCoral} max-[820px]:hidden`} href={repoURL} target="_blank" rel="noopener noreferrer">
            <FiStar /> Star on GitHub
          </a>
          <button className="hidden size-10 place-items-center max-[820px]:grid" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            <span className="block">
              <span className="my-1.25 block h-0.5 w-5.5 rounded bg-navy-2" />
              <span className="my-1.25 block h-0.5 w-5.5 rounded bg-navy-2" />
              <span className="my-1.25 block h-0.5 w-5.5 rounded bg-navy-2" />
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
