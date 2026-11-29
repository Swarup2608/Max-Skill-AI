"use client";

import { useCallback } from "react";
import { copyText, downloadText, loadSkillFile } from "@/lib/skill-file";
import type { Skill } from "@/lib/skills";
import { useToast } from "./Toast";

export function useSkillActions() {
  const toast = useToast();
  const copySkill = useCallback(
    async (s: Skill) => {
      const ok = await copyText(await loadSkillFile(s));
      toast(ok ? `${s.folder} copied` : "Copy failed — select the text manually");
    },
    [toast],
  );
  const downloadSkill = useCallback(
    async (s: Skill) => {
      downloadText(`${s.folder}-SKILL.md`, await loadSkillFile(s));
      toast("Downloading SKILL.md");
    },
    [toast],
  );
  const copy = useCallback(
    async (text: string, msg = "Copied to clipboard") => {
      const ok = await copyText(text);
      toast(ok ? msg : "Copy failed — select the text manually");
    },
    [toast],
  );
  return { copySkill, downloadSkill, copy };
}
