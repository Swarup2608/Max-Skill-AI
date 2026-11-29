"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Global scroll effects:
 *  - reveals any `.rv` element when it scrolls into view (also ones rendered later)
 *  - parallax for elements with `data-speed`
 */
export function PageEffects() {
  const pathname = usePathname();

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.12, rootMargin: "0px 0px -40px" },
    );
    const scan = () => document.querySelectorAll(".rv:not(.in)").forEach((el) => io.observe(el));
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        document.querySelectorAll<HTMLElement>("[data-speed]").forEach((el) => {
          el.style.transform = `translateY(${y * parseFloat(el.dataset.speed || "0")}px) rotate(${y * 0.02}deg)`;
        });
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      io.disconnect();
      mo.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [pathname]);

  return null;
}
