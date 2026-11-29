"use client";

import { useEffect, useState } from "react";
import { FiMoon, FiSun } from "react-icons/fi";

type Theme = "light" | "dark";
export const THEME_KEY = "msa-theme";

/**
 * Runs inline in <head> before first paint so there is no light/dark flash.
 * Light is the default; dark only applies once the visitor has chosen it.
 */
export const themeScript = `(function(){var t="light";try{if(localStorage.getItem("${THEME_KEY}")==="dark")t="dark"}catch(e){}document.documentElement.dataset.theme=t})()`;

/** Sun/moon switch. Light by default; remembers the visitor's choice. */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
  }, []);

  const flip = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    const html = document.documentElement;
    html.classList.add("theme-anim");
    html.dataset.theme = next;
    try { localStorage.setItem(THEME_KEY, next); } catch {}
    setTheme(next);
    window.setTimeout(() => html.classList.remove("theme-anim"), 500);
  };

  const dark = theme === "dark";
  return (
    <button
      type="button"
      onClick={flip}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      title={dark ? "Light theme" : "Dark theme"}
      className={`relative grid size-10 flex-none place-items-center overflow-hidden rounded-full border-[1.5px] border-navy-2/15 text-navy-2 transition hover:-translate-y-0.5 hover:border-coral hover:text-coral ${className}`}
    >
      {/* icons follow data-theme via the `dark:` variant, so they're right before hydration too */}
      <FiSun className="absolute size-[18px] -rotate-90 scale-50 opacity-0 transition duration-500 dark:rotate-0 dark:scale-100 dark:opacity-100" />
      <FiMoon className="absolute size-[18px] transition duration-500 dark:rotate-90 dark:scale-50 dark:opacity-0" />
    </button>
  );
}
