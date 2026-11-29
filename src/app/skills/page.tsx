import type { Metadata } from "next";
import { Suspense } from "react";
import { SkillsBrowser } from "@/components/skills/SkillsBrowser";

export const metadata: Metadata = {
  title: "All skills",
  description: "Browse every open-source Claude skill on Max Skill AI. Filter by category and tools, then copy or download.",
};

export default function SkillsPage() {
  return (
    <Suspense>
      <SkillsBrowser />
    </Suspense>
  );
}
