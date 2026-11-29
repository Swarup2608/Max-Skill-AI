export type GuideSection = { h: string; p: string; list?: string[]; code?: string };
export type Guide = {
  id: string;
  title: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  time: string;
  image: string;
  summary: string;
  sections: GuideSection[];
  tips: string[];
  faq: { q: string; a: string }[];
};

export const GUIDES: Guide[] = [
  {
    "id": "install",
    "title": "Install a skill in 60 seconds",
    "level": "Beginner",
    "time": "3 min read",
    "image": "guide-install",
    "summary": "Grab any skill from SkillDrop and get Claude using it, in Claude Code or in the Claude apps.",
    "sections": [
      {
        "h": "What a skill actually is",
        "p": "A skill is just a folder with a SKILL.md file inside. The top of the file has a name and a description; the rest is instructions. Claude reads the description to decide when the skill is relevant, then follows the instructions."
      },
      {
        "h": "Step 1 — Get the file",
        "p": "Open any skill on SkillDrop and hit Download, or Copy if you want to paste it yourself. You can also grab every skill at once with “Download all (.zip)”.",
        "list": [
          "Download: saves <folder>-SKILL.md",
          "Copy: puts the whole file on your clipboard",
          "Download all: the full repo as a .zip"
        ]
      },
      {
        "h": "Step 2 — Put it where Claude Code looks",
        "p": "Claude Code loads personal skills from your home folder and project skills from the repo you're working in. Each skill gets its own folder, and the file must be named exactly SKILL.md.",
        "code": "# personal (available in every project)\nmkdir -p ~/.claude/skills/local-business-discovery\nmv ~/Downloads/local-business-discovery-SKILL.md ~/.claude/skills/local-business-discovery/SKILL.md\n\n# or project-only (commit it with your repo)\nmkdir -p .claude/skills/local-business-discovery"
      },
      {
        "h": "Or use the one-line install",
        "p": "Every skill page has an install command that creates the folder and downloads the latest SKILL.md straight from GitHub.",
        "code": "mkdir -p ~/.claude/skills/animated-business-website && curl -fsSL https://raw.githubusercontent.com/Swarup2608/claude-skills/main/skills/animated-business-website/SKILL.md -o ~/.claude/skills/animated-business-website/SKILL.md"
      },
      {
        "h": "Step 3 — Using the Claude apps instead?",
        "p": "Zip the skill folder (the folder, not just the file) and upload it from the Skills area in Claude's settings. Exact menu names can change, so check Claude's help centre if you can't find it."
      },
      {
        "h": "Step 4 — Try it",
        "p": "Start a new session and ask for something that matches the skill's description. You don't need to name the skill — a good description makes Claude pick it up on its own. Each skill page has example prompts you can copy."
      }
    ],
    "tips": [
      "Keep one skill per folder — the folder name should match the name in the file.",
      "Restart Claude Code (or start a new chat) after adding a skill so it gets picked up.",
      "If a skill never triggers, read its description: that's what Claude matches against."
    ],
    "faq": [
      {
        "q": "Do I need to install anything else?",
        "a": "Most skills are plain instructions. A few (like local-business-discovery) mention APIs or keys; the skill page lists the tools it uses."
      },
      {
        "q": "How do I update a skill?",
        "a": "Run the install command again or re-download the file. The site always pulls the latest version from GitHub."
      },
      {
        "q": "Can I edit a skill?",
        "a": "Yes — it's just Markdown. Change anything you like; MIT licensed."
      }
    ]
  },
  {
    "id": "write",
    "title": "Write your own skill",
    "level": "Intermediate",
    "time": "6 min read",
    "image": "guide-write",
    "summary": "The anatomy of a great SKILL.md: frontmatter that triggers at the right time and instructions Claude can follow.",
    "sections": [
      {
        "h": "The anatomy",
        "p": "Every skill has two parts: YAML frontmatter between --- lines, and a Markdown body. The frontmatter is what Claude sees first; the body is loaded when the skill is used.",
        "code": "---\nname: invoice-checker\ndescription: Checks invoices for missing fields, wrong totals and duplicate IDs. Use when the user shares an invoice PDF or asks to verify a bill.\n---\n\n# Invoice checker\n\n## Steps\n1. Extract every line item and the totals.\n2. Recalculate subtotal, tax and total.\n3. Flag mismatches, missing GST numbers and duplicate invoice IDs.\n\n## Output\nA short table of issues, then a one-line verdict."
      },
      {
        "h": "Write the description like a trigger",
        "p": "The description decides when the skill runs. Say what it does and, just as important, when to use it — name the words and situations a user would actually bring up.",
        "list": [
          "Lead with the job: “Checks invoices for…”",
          "Add the trigger: “Use when the user shares an invoice…”",
          "Mention file types, tools or phrases people really say",
          "Keep it to two or three sentences"
        ]
      },
      {
        "h": "Make the body followable",
        "p": "Write instructions the way you'd brief a sharp new teammate: the goal, the steps in order, what good output looks like, and the mistakes to avoid. Headings and numbered steps beat long paragraphs."
      },
      {
        "h": "Add supporting files when needed",
        "p": "A skill folder can hold more than SKILL.md — templates, example outputs or scripts. Reference them from the body so Claude only opens them when it needs them.",
        "code": "invoice-checker/\n├── SKILL.md\n├── templates/report.md\n└── scripts/recalc.py"
      },
      {
        "h": "Test it like a user",
        "p": "Start a fresh session and ask for the task without naming the skill. If it doesn't trigger, sharpen the description. If the output is off, add an example of good output to the body."
      },
      {
        "h": "Share it on SkillDrop",
        "p": "Add your folder under skills/ in the repo, add an entry to skills-data.js, and open a pull request. It gets a card, a detail page and copy/download buttons automatically."
      }
    ],
    "tips": [
      "Folder name, name: field and file name (SKILL.md) should all line up.",
      "One skill, one job — split big skills into smaller ones.",
      "Show one example of perfect output; it's worth a page of rules."
    ],
    "faq": [
      {
        "q": "How long should a SKILL.md be?",
        "a": "As short as it can be while still being followable. Move long references into separate files."
      },
      {
        "q": "Can a skill run code?",
        "a": "Yes — include scripts in the folder and tell Claude when to run them, in environments that allow code execution."
      },
      {
        "q": "Why isn't my skill triggering?",
        "a": "Almost always the description: make it name the situations and words a user would actually use."
      }
    ]
  }
];

export const getGuide = (id: string) => GUIDES.find((g) => g.id === id);
