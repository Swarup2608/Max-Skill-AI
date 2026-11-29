import Link from "next/link";
import { FiGithub, FiGlobe, FiLinkedin } from "react-icons/fi";
import { SITE } from "@/lib/site";
import { container } from "@/lib/ui";
import { LogoMark } from "./Decor";

export function Footer() {
  const social = [
    { href: SITE.github, label: "GitHub", Icon: FiGithub },
    { href: SITE.linkedin, label: "LinkedIn", Icon: FiLinkedin },
    { href: SITE.portfolio, label: "Website", Icon: FiGlobe },
  ];
  return (
    <footer className="border-t border-white/15 py-8 text-[#d7dbf7]">
      <div className={`${container} flex flex-wrap items-center justify-between gap-5`}>
        <Link href="/" className="flex items-center gap-2.5 font-display leading-[0.9] font-extrabold text-white">
          <LogoMark />
          <span>Max<br />Skill AI.</span>
        </Link>
        <nav className="flex gap-7 text-[13px]">
          <Link href="/" className="hover:text-coral">Home</Link>
          <Link href="/skills/" className="hover:text-coral">Skills</Link>
          <Link href="/guides/install/" className="hover:text-coral">Guides</Link>
          <a href={SITE.portfolio} target="_blank" rel="noopener noreferrer" className="hover:text-coral">Portfolio</a>
        </nav>
        <div className="flex gap-2.5">
          {social.map(({ href, label, Icon }) => (
            <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}
              className="grid size-8.5 place-items-center rounded-full border-[1.5px] border-white/40 transition hover:-translate-y-0.5 hover:border-coral hover:bg-coral">
              <Icon className="size-3.75" />
            </a>
          ))}
        </div>
        <small>© {new Date().getFullYear()} {SITE.author} · MIT licensed</small>
      </div>
    </footer>
  );
}
