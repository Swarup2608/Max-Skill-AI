export type Feature = { t: string; d: string };

export type Skill = {
  /** Folder name in the repo — also the URL slug */
  folder: string;
  cat: string;
  version?: string;
  featured?: boolean;
  tagline: string;
  desc: string;
  about: string;
  points?: string[];
  features: Feature[];
  steps: string[];
  useWhen: string[];
  prompts: string[];
  tools: string[];
  output: string;
  /** Optional custom image name in /public/images (without extension) */
  image?: string;
};

export const SKILLS: Skill[] = [
  {
    "folder": "animated-business-website",
    "cat": "Web design",
    "featured": true,
    "version": "1.2",
    "tagline": "Cinematic, award-site style websites from plain business data.",
    "desc": "Turns pasted business data into a single-file, cinematic animated website with GSAP, ScrollTrigger and Lenis.",
    "about": "Paste a business's name, services, reviews, hours and contact details, and this skill writes a complete single-file HTML site with agency-level motion: parallax layers, scroll-triggered reveals, marquee tickers, magnetic buttons and animated counters. It adapts the visual style to the business instead of copying a template, and it ships with a defensive loading pattern so the page still works if an animation library fails to load.",
    "points": [
      "Parallax, marquees and magnetic buttons",
      "Single HTML file, no build step",
      "Defensive animation loading built in"
    ],
    "features": [
      {
        "t": "Data in, site out",
        "d": "Works from whatever you paste: name, location, reviews, services, hours."
      },
      {
        "t": "Award-site motion",
        "d": "GSAP + ScrollTrigger reveals, Lenis smooth scroll and parallax layers."
      },
      {
        "t": "One file to ship",
        "d": "Everything inline in a single HTML file you can host anywhere."
      },
      {
        "t": "Fails gracefully",
        "d": "Content stays visible even if a CDN script never loads."
      }
    ],
    "steps": [
      "Paste the business details or a discovery export",
      "Optionally share 1–2 sites you like the feel of",
      "The skill picks layout, palette and motion for that business",
      "You get one animated HTML file, ready to host"
    ],
    "useWhen": [
      "You need a client demo site fast",
      "You want a local business site that feels premium",
      "You're pitching a business that has no website yet"
    ],
    "prompts": [
      "Build an animated website for this bakery: [paste details]",
      "Make a landing page for this gym in the style of day1-run.webflow.io",
      "Turn this business data into a complete animated site"
    ],
    "tools": [
      "GSAP",
      "ScrollTrigger",
      "Lenis",
      "HTML/CSS/JS"
    ],
    "output": "A single animated index.html"
  },
  {
    "folder": "local-business-discovery",
    "cat": "Lead gen",
    "version": "1.0",
    "tagline": "Find local businesses and spot the ones with no website.",
    "desc": "Finds local businesses in any area, flags who has no website, and builds a dashboard plus CSV/JSON exports.",
    "about": "Give it a place and a business type, and it finds matching businesses through official map APIs (Overpass / OpenStreetMap and Google Places) rather than scraping. It sorts businesses with an official website from those without one, enriches the ones that have a site with homepage details, and produces an interactive dashboard plus CSV and JSON exports — ready-made leads for web-design outreach.",
    "features": [
      {
        "t": "Area search",
        "d": "Any city, neighbourhood or radius, e.g. “gyms within 5 km of Madhapur”."
      },
      {
        "t": "Website check",
        "d": "Flags which businesses have an official site and which don't."
      },
      {
        "t": "Enrichment",
        "d": "Pulls homepage details for businesses that do have a site."
      },
      {
        "t": "Dashboard + exports",
        "d": "Interactive dashboard plus CSV and JSON files."
      }
    ],
    "steps": [
      "Ask for a business type and an area",
      "Businesses are pulled from Overpass and Google Places",
      "Each one is checked for an official website",
      "You get a dashboard and CSV/JSON exports"
    ],
    "useWhen": [
      "Building a lead list for web-design work",
      "Researching competitors in an area",
      "Checking how many local businesses lack a web presence"
    ],
    "prompts": [
      "Find dentists in Hyderabad without a website",
      "List coffee shops near Whitefield and export to CSV",
      "Which gyms within 10 km of me have no website?"
    ],
    "tools": [
      "Overpass API",
      "Google Places API",
      "Python",
      "HTML dashboard"
    ],
    "output": "Dashboard + CSV + JSON"
  },
  {
    "folder": "social-media-manager",
    "cat": "Marketing",
    "version": "1.0",
    "tagline": "Strategy, calendars and growth plans for your social channels.",
    "desc": "Social strategy, content calendars, community engagement and growth plans across platforms.",
    "about": "Acts like a social media manager: it helps you decide which platforms to focus on, how often to post, what content pillars to use and how to engage your community. It builds content calendars and audits, and it reads your shared marketing context file so every plan matches your brand voice and audience.",
    "features": [
      {
        "t": "Platform strategy",
        "d": "Which platforms to use and why, based on your audience."
      },
      {
        "t": "Content calendars",
        "d": "Weekly or monthly calendars with pillars and formats."
      },
      {
        "t": "Community playbooks",
        "d": "How to reply, engage and grow without burning out."
      },
      {
        "t": "Audits",
        "d": "Find what's working and what to cut on your current profiles."
      }
    ],
    "steps": [
      "Share your goal and audience (or let it read your marketing context)",
      "It recommends platforms, cadence and content pillars",
      "It drafts a calendar you can edit",
      "Review, schedule and iterate"
    ],
    "useWhen": [
      "Starting a new account or brand",
      "Your posting feels random",
      "You need a monthly content plan"
    ],
    "prompts": [
      "Make a 30-day Instagram content calendar for my dev tutoring brand",
      "Which platforms should a B2B SaaS focus on?",
      "Audit my social strategy and suggest fixes"
    ],
    "tools": [
      "Content strategy",
      "Calendars",
      "Analytics review"
    ],
    "output": "Strategy doc + content calendar"
  },
  {
    "folder": "marketing-context",
    "cat": "Marketing",
    "version": "1.0",
    "tagline": "One brand-voice file every other marketing skill reads.",
    "desc": "Builds the brand voice, personas and positioning file that every other marketing skill reads.",
    "about": "Creates and maintains a shared marketing foundation file — brand voice, audience personas, positioning and goals. Other marketing skills read it automatically, so you stop re-explaining your brand every time you ask for a post, an ad or a strategy.",
    "features": [
      {
        "t": "Brand voice",
        "d": "Tone, words to use and words to avoid, written down once."
      },
      {
        "t": "Personas",
        "d": "Who you're talking to, what they need and what they fear."
      },
      {
        "t": "Positioning",
        "d": "What you are, who it's for and why it's different."
      },
      {
        "t": "Shared by all",
        "d": "Read automatically by the other marketing skills."
      }
    ],
    "steps": [
      "Answer a short set of questions about your brand",
      "It writes a structured marketing context file",
      "Other skills pick it up automatically",
      "Update it whenever your positioning changes"
    ],
    "useWhen": [
      "Before using any other marketing skill",
      "Your AI-written content sounds generic",
      "You're onboarding a new brand or client"
    ],
    "prompts": [
      "Set up my marketing context for Max Skill AI",
      "Define the brand voice and ICP for my freelancing studio",
      "Update my personas with this new audience"
    ],
    "tools": [
      "Markdown",
      "Brand frameworks"
    ],
    "output": ".claude/product-marketing-context.md"
  },
  {
    "folder": "kids-animated-video",
    "cat": "Video",
    "version": "1.0",
    "tagline": "Animated children's story videos with consistent characters.",
    "desc": "Creates children's animated story videos with consistent characters, narration and captions.",
    "about": "Takes a story idea and turns it into a short animated children's video: it writes the script, designs consistent characters, plans scenes, generates AI video clips, adds narration and captions, and assembles everything into one MP4. It supports 3D feature-film, photoreal animal, claymation and storybook styles.",
    "features": [
      {
        "t": "Consistent characters",
        "d": "The same characters look the same in every scene."
      },
      {
        "t": "Script to scenes",
        "d": "Breaks a story into shots with timing and camera notes."
      },
      {
        "t": "Narration + captions",
        "d": "Voice-over and burned-in captions kids can follow."
      },
      {
        "t": "One MP4",
        "d": "Clips, audio and captions assembled into a single video."
      }
    ],
    "steps": [
      "Give a story idea and a style",
      "It writes the script and designs the characters",
      "Scenes are generated as AI video clips",
      "Narration and captions are added and the MP4 is assembled"
    ],
    "useWhen": [
      "Making bedtime-story videos",
      "Building a kids' YouTube channel",
      "Turning a moral story into a short film"
    ],
    "prompts": [
      "Make a 2-minute claymation video about a shy elephant",
      "Create a storybook-style video of The Thirsty Crow",
      "3D animated story: a robot who learns to share"
    ],
    "tools": [
      "AI video",
      "Text-to-speech",
      "FFmpeg"
    ],
    "output": "A narrated, captioned MP4"
  },
  {
    "folder": "hackathon-fde",
    "cat": "Strategy",
    "version": "1.0",
    "tagline": "A Forward Deployed Engineer in your hackathon team.",
    "desc": "Acts as a Forward Deployed Engineer for hackathon discovery, stakeholder questions and solution design.",
    "about": "Reads the full challenge brief like a senior Forward Deployed Engineer would: it pins down the real business problem, prepares stakeholder questions, checks assumptions and constraints, compares solution approaches and writes a clear solution definition and implementation plan. It deliberately stops before building, so your build phase starts from a solid plan.",
    "features": [
      {
        "t": "Problem first",
        "d": "Separates the real business problem from the stated feature ask."
      },
      {
        "t": "Stakeholder questions",
        "d": "A ready list of questions to ask judges or mentors."
      },
      {
        "t": "Approach comparison",
        "d": "Trade-offs between options, not just one idea."
      },
      {
        "t": "Build plan",
        "d": "A solution definition and plan for the build phase."
      }
    ],
    "steps": [
      "Share the hackathon brief",
      "It extracts the problem, users and constraints",
      "It compares approaches and recommends one",
      "You get a solution definition and implementation plan"
    ],
    "useWhen": [
      "Day one of a hackathon",
      "Your team can't agree on what to build",
      "You want a stronger pitch story"
    ],
    "prompts": [
      "Here's our hackathon brief — act as our FDE",
      "What questions should we ask the stakeholders?",
      "Compare three approaches for this challenge"
    ],
    "tools": [
      "Discovery",
      "Solution design",
      "Planning"
    ],
    "output": "Solution definition + implementation plan"
  }
];

export const getSkill = (folder: string) => SKILLS.find((s) => s.folder === folder);
export const skillImage = (s: Skill) => `/images/${s.image ?? "skill-" + s.folder}.webp`;
export const featuredSkill = () => SKILLS.find((s) => s.featured) ?? SKILLS[0];
export const fallbackFile = (s: Skill) =>
  `---\nname: ${s.folder}\ndescription: ${s.desc}\n---\n\n# ${s.folder}\n\n${s.about}\n`;
