export const EVENT_META = {
  name: "CODEATHON'27",
  hashtag: "#CODEATHON27",
  edition: "'27",
  organizer: "Department of Computer and Communication Engineering",
  venue: "Sri Eshwar College Of Engineering",
  date: "Jan 2 – Jan 6",
  shortlistDate: "Jan 19",
  finaleDate: "Jan 28",
  teamSize: "up to 5",
  hours: 8,
  registerLabel: "Register Now",
  registerUrl:
    "https://codeathon-2-7.devpost.com/?preview_token=733tWzpeS415E4cyarwwj3Rk370K71OtvTJReSbUQrs%3D",
  whatsappLabel: "Join WhatsApp Group",
  whatsappUrl: "https://chat.whatsapp.com/Fh9v5mUNMXAJvUOOxJkKgk",
} as const;

export const ABOUT_COPY = {
  headline:
    "CODEATHON'27 is a collegiate build relay at Sri Eshwar College Of Engineering, open to student builders ready to ideate, team up and launch real working software.",
  organizerTitle: "Department of Computer and Communication Engineering",
  organizerBio:
    "Hosted by the Department of Computer and Communication Engineering at Sri Eshwar College Of Engineering, bringing student builders together to ideate, team up, and build working software.",
  highlightWords: new Set([
    "CODEATHON'27",
    "builders",
    "launch",
    "working",
    "software.",
  ]),
};

export interface TrackItem {
  id: string;
  domainId: string;
  order: number;
  name: string;
  partner?: string;
  tagline: string;
  color: string;
}

export interface DomainGroup {
  id: string;
  label: string;
  shortLabel: string;
  color: string;
  blurb: string;
}

export const TRACK_DOMAINS: DomainGroup[] = [
  {
    id: "ai-automation",
    label: "AI & Intelligent Automation",
    shortLabel: "AI & Automation",
    color: "var(--crimson)",
    blurb:
      "Autonomous agents, intelligent workflows, copilots, and applied machine learning systems.",
  },
  {
    id: "blockchain-cyber-fintech",
    label: "Blockchain, Cybersecurity & FinTech",
    shortLabel: "Blockchain & FinTech",
    color: "var(--navy)",
    blurb:
      "Decentralized protocols, digital trust, threat defense, and next-generation financial systems.",
  },
  {
    id: "smart-sustainable",
    label: "Smart Solutions & Sustainable Technology",
    shortLabel: "Smart & Sustainable",
    color: "var(--teal)",
    blurb:
      "Climate-aware engineering, smart campus/city tooling, energy efficiency, and civic impact.",
  },
  {
    id: "open-innovation",
    label: "Open Innovation",
    shortLabel: "Open Innovation",
    color: "var(--sun)",
    blurb:
      "Wildcard builds with zero boundaries—if it is bold, original, and works, it belongs here.",
  },
];

export const TRACKS: TrackItem[] = [
  {
    id: "track-ai",
    domainId: "ai-automation",
    order: 1,
    name: "AI & Intelligent Automation",
    tagline:
      "Build intelligent systems, agentic workflows, and applied ML tools that solve real operational or everyday bottlenecks.",
    color: "var(--crimson)",
  },
  {
    id: "track-bcf",
    domainId: "blockchain-cyber-fintech",
    order: 2,
    name: "Blockchain, Cybersecurity & FinTech",
    tagline:
      "Design resilient, transparent, and secure applications across digital trust, threat defense, and financial systems.",
    color: "var(--navy)",
  },
  {
    id: "track-smart",
    domainId: "smart-sustainable",
    order: 3,
    name: "Smart Solutions & Sustainable Technology",
    tagline:
      "Create practical, resource-conscious software and connected solutions for campuses, communities, and sustainability.",
    color: "var(--teal)",
  },
  {
    id: "track-open",
    domainId: "open-innovation",
    order: 4,
    name: "Open Innovation",
    tagline:
      "Build anything ambitious across developer tools, hardware, healthcare, education, or consumer apps—your problem, your stack.",
    color: "var(--sun)",
  },
];

export const BONUS_TRACKS = [
  {
    badge: "+ For every domain",
    symbol: "✸",
    bg: "var(--teal)",
    title: "Partner Bounties",
    body: "[PARTNER BOUNTIES PLACEHOLDER — Special side challenges from [SPONSOR] open to teams across all four domains.]",
  },
];

export interface PrizeCoin {
  id: string;
  tag: string;
  title: string;
  amount: string;
  note: string;
  breakdown: { place: string; value: string }[];
}

export const PRIZE_COINS: PrizeCoin[] = [
  {
    id: "first-place",
    tag: "1st Place",
    title: "1st Place",
    amount: "[PRIZE 01]",
    note: "[Winner · Cash Prize & Perks]",
    breakdown: [
      { place: "Cash Prize", value: "[AMOUNT]" },
      { place: "Trophy", value: "Gold" },
      { place: "Perks", value: "[PERKS]" },
    ],
  },
  {
    id: "second-place",
    tag: "2nd Place",
    title: "2nd Place",
    amount: "[PRIZE 02]",
    note: "[Runner-Up · Cash Prize & Perks]",
    breakdown: [
      { place: "Cash Prize", value: "[AMOUNT]" },
      { place: "Trophy", value: "Silver" },
      { place: "Perks", value: "[PERKS]" },
    ],
  },
  {
    id: "third-place",
    tag: "3rd Place",
    title: "3rd Place",
    amount: "[PRIZE 03]",
    note: "[Second Runner-Up · Cash Prize & Perks]",
    breakdown: [
      { place: "Cash Prize", value: "[AMOUNT]" },
      { place: "Trophy", value: "Bronze" },
      { place: "Perks", value: "[PERKS]" },
    ],
  },
];

export interface GalleryItem {
  id: string;
  caption: string;
  tag: string;
  gradient: string;
  accent: string;
  aspect: string;
}

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: "g1",
    caption: "[PHOTO 01 — Opening Keynote & Kickoff]",
    tag: "Kickoff",
    gradient: "linear-gradient(135deg, #991B3D 0%, #15060B 100%)",
    accent: "#F5B000",
    aspect: "4 / 3",
  },
  {
    id: "g2",
    caption: "[PHOTO 02 — Sprint Build Tables]",
    tag: "Sprint",
    gradient: "linear-gradient(135deg, #24398A 0%, #0B1B4D 100%)",
    accent: "#5AA7A7",
    aspect: "3 / 4",
  },
  {
    id: "g3",
    caption: "[PHOTO 03 — Mentor Architecture Review]",
    tag: "Mentors",
    gradient: "linear-gradient(135deg, #620821 0%, #C2264F 100%)",
    accent: "#F6F0E8",
    aspect: "4 / 3",
  },
  {
    id: "g4",
    caption: "[PHOTO 04 — Hardware & Demo Booth]",
    tag: "Demo",
    gradient: "linear-gradient(135deg, #15060B 0%, #24398A 100%)",
    accent: "#F5B000",
    aspect: "4 / 5",
  },
  {
    id: "g5",
    caption: "[PHOTO 05 — Team Collaboration Corner]",
    tag: "Squads",
    gradient: "linear-gradient(135deg, #5AA7A7 0%, #0B1B4D 100%)",
    accent: "#FFFBF5",
    aspect: "4 / 3",
  },
  {
    id: "g6",
    caption: "[PHOTO 06 — Pitch Rehearsal]",
    tag: "Pitch",
    gradient: "linear-gradient(135deg, #C2264F 0%, #F5B000 100%)",
    accent: "#15060B",
    aspect: "3 / 4",
  },
  {
    id: "g7",
    caption: "[PHOTO 07 — Judging Panel Q&A]",
    tag: "Finals",
    gradient: "linear-gradient(135deg, #0B1B4D 0%, #620821 100%)",
    accent: "#F2B8C6",
    aspect: "4 / 3",
  },
  {
    id: "g8",
    caption: "[PHOTO 08 — Live Prototype Showcase]",
    tag: "Showcase",
    gradient: "linear-gradient(135deg, #991B3D 0%, #24398A 100%)",
    accent: "#5AA7A7",
    aspect: "4 / 3",
  },
  {
    id: "g9",
    caption: "[PHOTO 09 — Winners on Stage]",
    tag: "Podium",
    gradient: "linear-gradient(135deg, #F5B000 0%, #991B3D 100%)",
    accent: "#FFFBF5",
    aspect: "3 / 4",
  },
  {
    id: "g10",
    caption: "[PHOTO 10 — Organising Crew]",
    tag: "Crew",
    gradient: "linear-gradient(135deg, #1C1E1F 0%, #620821 100%)",
    accent: "#F5B000",
    aspect: "4 / 3",
  },
];

export interface PartnerCard {
  id: string;
  name: string;
  monogram: string;
  role: string;
  note: string;
  about: string;
  tags: string[];
  accent: string;
}

export const TITLE_PARTNER = {
  role: "Title partner · AI & Intelligent Automation",
  name: "[TITLE SPONSOR]",
  monogram: "TS",
  about:
    "[TITLE SPONSOR BIO — Replace with an overview of your headline sponsor, their developer platform, and how teams can build with it.]",
  tags: ["[TAG 01]", "[TAG 02]", "[TAG 03]"],
  urlPlaceholder: "[SPONSOR LINK]",
  highlightTitle: "[FEATURED CHALLENGE / TOOL]",
  highlightTag: "[BOUNTY / SDK]",
  highlightBody:
    "[Describe the featured SDK, API, or open-source harness teams can use during CODEATHON'27.]",
};

export const FEATURED_PARTNERS: PartnerCard[] = [
  {
    id: "p2",
    name: "[PARTNER 02]",
    monogram: "P2",
    role: "Track Partner · Blockchain, Cybersecurity & FinTech",
    note: "Co-presents Blockchain, Cybersecurity & FinTech.",
    about:
      "[PARTNER 02 BIO — Replace with details on this partner's focus areas and mentorship support.]",
    tags: ["[FOCUS 01]", "[FOCUS 02]", "[FOCUS 03]"],
    accent: "var(--navy)",
  },
  {
    id: "p3",
    name: "[PARTNER 03]",
    monogram: "P3",
    role: "Track Partner · Smart Solutions & Sustainable Tech",
    note: "Co-presents Smart Solutions & Sustainable Technology.",
    about:
      "[PARTNER 03 BIO — Replace with details on this partner's infrastructure, platform, or bounty track.]",
    tags: ["[FOCUS 01]", "[FOCUS 02]", "[FOCUS 03]"],
    accent: "var(--teal)",
  },
];

export const PAST_PARTNERS = [
  { name: "[SPONSOR 01]", monogram: "S1", edition: "Prev. Edition", role: "[TIER / ROLE]" },
  { name: "[SPONSOR 02]", monogram: "S2", edition: "Prev. Edition", role: "[TIER / ROLE]" },
  { name: "[SPONSOR 03]", monogram: "S3", edition: "Prev. Edition", role: "[TIER / ROLE]" },
  { name: "[SPONSOR 04]", monogram: "S4", edition: "Prev. Edition", role: "[TIER / ROLE]" },
  { name: "[SPONSOR 05]", monogram: "S5", edition: "Prev. Edition", role: "[TIER / ROLE]" },
  { name: "[SPONSOR 06]", monogram: "S6", edition: "Past Edition", role: "[IN-KIND]" },
  { name: "[SPONSOR 07]", monogram: "S7", edition: "Past Edition", role: "[IN-KIND]" },
];

export interface FaqItem {
  q: string;
  a: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    q: "Where will we get official updates and announcements?",
    a: "Registered participants should join our official WhatsApp group (available in the Contact page, FAQ sidebar, and Footer) for Round 01 updates, Finale Lineup announcements on Jan 19, and sprint schedule notifications.",
  },
  {
    q: "Who is eligible to participate in CODEATHON'27?",
    a: "All college students irrespective of year of study are eligible. Inter-college teams of up to 5 members are accepted.",
  },
  {
    q: "Is there any registration or entry fee?",
    a: "A one-day pass of Thiran is required to participate.",
  },
  {
    q: "What is the event format, schedule, and venue?",
    a: "Round 01 (Online Idea Round) runs from Jan 2 to Jan 6. The shortlist is announced on Jan 19, and the 8-hour Final Sprint takes place on Jan 28 at Sri Eshwar College Of Engineering.",
  },
  {
    q: "How are the domains organized, and can we pick more than one?",
    a: "CODEATHON'27 features four domains: AI & Intelligent Automation, Blockchain, Cybersecurity & FinTech, Smart Solutions & Sustainable Technology, and Open Innovation (plus Partner Bounties). Pick one primary domain when submitting.",
  },
  {
    q: "What are the rules regarding pre-existing code and submissions?",
    a: "No pre-existing code is allowed. For submission, a PDF pitch deck is compulsory and a code repository is optional.",
  },
  {
    q: "Where can we explore the event domains?",
    a: "Browse the four domains above — AI & Intelligent Automation, Blockchain, Cybersecurity & FinTech, Smart Solutions & Sustainable Technology, and Open Innovation — or check The Event page for full rules.",
  },
];

export interface TeamGroup {
  role: string;
  people: { name: string; title: string }[];
}

export const TEAM_GROUPS: TeamGroup[] = [
  {
    role: "Developers",
    people: [
      { name: "[DEVELOPER 01]", title: "[ROLE / HANDLE]" },
      { name: "[DEVELOPER 02]", title: "[ROLE / HANDLE]" },
    ],
  },
  {
    role: "Convenors",
    people: [
      { name: "[CONVENOR 01]", title: "[ROLE / HANDLE]" },
      { name: "[CONVENOR 02]", title: "[ROLE / HANDLE]" },
    ],
  },
  {
    role: "Design & Media",
    people: [
      { name: "[MEDIA LEAD 01]", title: "[ROLE / HANDLE]" },
      { name: "[MEDIA LEAD 02]", title: "[ROLE / HANDLE]" },
    ],
  },
];

/* ---------------- /event subpage data ---------------- */

export const GUIDELINES_DATA = {
  patterns: [
    {
      num: "01",
      title: "PDF Pitch Deck",
      body: "A clear PDF pitch deck explaining the problem statement, proposed solution, architecture, and track alignment is compulsory for submission.",
      tag: "COMPULSORY",
    },
    {
      num: "02",
      title: "Code Repository (Optional)",
      body: "You may optionally link a GitHub or code repository alongside your Round 01 pitch deck or Round 02 live demonstration.",
      tag: "OPTIONAL",
    },
    {
      num: "03",
      title: "No Pre-Existing Code",
      body: "All project implementation for the final sprint must be built fresh during the 8-hour sprint window—pre-built project code is not permitted.",
      tag: "COMPULSORY",
    },
    {
      num: "04",
      title: "Thiran One-Day Pass & Eligibility",
      body: "Open to all college students across any year (inter-college teams up to 5 allowed). A one-day pass of Thiran is required.",
      tag: "COMPULSORY",
    },
  ],
  submissions: [
    {
      tier: "Round 01 · Online Idea Submission (Jan 2 – Jan 6)",
      body: "Submit a PDF pitch deck detailing your problem framing, system design, and chosen track. Linking a code repository is optional.",
    },
    {
      tier: "Round 02 · Final Sprint (Jan 28 · 8 Hours)",
      body: "Build your prototype fresh on site at Sri Eshwar College Of Engineering with zero pre-existing code. Present your updated PDF pitch deck and live demo.",
    },
  ],
};

export const RUN_SHEET_DAYS = [
  {
    day: "Final Sprint: 8-Hour Build Day",
    tab: "JAN 28 · 8 HOURS",
    date: "JAN 28 · SRI ESHWAR COLLEGE OF ENGINEERING",
    events: [
      {
        step: "STEP 01",
        title: "Registration & Check-In",
        desc: "Thiran one-day pass & college ID verification for teams of up to 5 (inter-college squads welcome), badging, and seating.",
      },
      {
        step: "STEP 02",
        title: "Opening Briefing & Kickoff",
        desc: "Welcome at Sri Eshwar College Of Engineering, recap of the 4 domains, zero pre-existing code rule, and start of the 8-hour build clock.",
      },
      {
        step: "STEP 03",
        title: "Mid-Sprint Mentor Checkpoint",
        desc: "Architecture review, problem-alignment check across your chosen domain, and mentor feedback midway through the build.",
      },
      {
        step: "STEP 04",
        title: "Code Freeze & Pitch Deck Lock",
        desc: "8-hour build ends. Submit your updated PDF pitch deck and lock your live demo before evaluations begin.",
      },
      {
        step: "STEP 05",
        title: "Live Demos, Judging & Awards",
        desc: "Finalists present live working prototypes to the jury, followed by track & partner bounty winner announcements.",
      },
    ],
  },
];

export const ELIGIBILITY_RULES = [
  {
    tag: "Team Dynamics",
    title: "Up to 5 Members Per Team",
    body: "Collaborate in squads of up to 5 builders. Inter-college teams and mixed-year teams are welcome.",
  },
  {
    tag: "Eligibility",
    title: "All College Students",
    body: "Open to all college students irrespective of year of study, with valid college ID.",
  },
  {
    tag: "Entry Pass",
    title: "Thiran One-Day Pass Required",
    body: "A one-day pass of Thiran is required for participating in CODEATHON'27.",
  },
  {
    tag: "Build Rules",
    title: "No Pre-Existing Code · 8-Hour Sprint",
    body: "Round 01 runs online Jan 2 – Jan 6 (PDF pitch deck, repo optional). Finalists build fresh on Jan 28 at Sri Eshwar College Of Engineering.",
  },
];

/* ---------------- /past-editions subpage data ---------------- */

export const PAST_EDITIONS = [
  {
    edition: "Edition 2.6",
    year: "[YEAR 2.6]",
    tagline: "[PREVIOUS EDITION THEME / TAGLINE]",
    stats: [
      { value: "[STAT 01]", label: "Registrations" },
      { value: "[STAT 02]", label: "Teams" },
      { value: "[STAT 03]", label: "Prize Pool" },
      { value: "[STAT 04]", label: "Campuses" },
    ],
  },
  {
    edition: "Edition 2.5",
    year: "[YEAR 2.5]",
    tagline: "[EARLIER EDITION THEME / TAGLINE]",
    stats: [
      { value: "[STAT 01]", label: "Participants" },
      { value: "[STAT 02]", label: "Prize Pool" },
      { value: "[STAT 03]", label: "Finalist Teams" },
      { value: "[STAT 04]", label: "Campuses" },
    ],
  },
];

export const HALL_OF_FAME = [
  {
    name: "[WINNING PROJECT 01]",
    edition: "Edition 2.6 · AI & Intelligent Automation Winner",
    team: "[TEAM NAME 01]",
    summary:
      "[Short placeholder summary describing the problem solved and technical stack built.]",
    accent: "var(--crimson)",
  },
  {
    name: "[WINNING PROJECT 02]",
    edition: "Edition 2.6 · Blockchain, Cybersecurity & FinTech Winner",
    team: "[TEAM NAME 02]",
    summary:
      "[Short placeholder summary describing the architecture, security model, or fintech workflow.]",
    accent: "var(--navy)",
  },
  {
    name: "[WINNING PROJECT 03]",
    edition: "Edition 2.5 · Smart Solutions & Sustainable Tech",
    team: "[TEAM NAME 03]",
    summary:
      "[Short placeholder summary highlighting why the jury awarded this build.]",
    accent: "var(--teal)",
  },
  {
    name: "[WINNING PROJECT 04]",
    edition: "Edition 2.5 · Best Design",
    team: "[TEAM NAME 04]",
    summary:
      "[Short placeholder summary highlighting user experience and live demo polish.]",
    accent: "var(--sun)",
  },
];

/* ---------------- /sponsors subpage data ---------------- */

export const SPONSOR_REACH = [
  { value: "[REACH 01]", label: "Student Applicants" },
  { value: "[REACH 02]", label: "Partner Campuses" },
  { value: "[REACH 03]", label: "On-Site Finalists" },
  { value: "[REACH 04]", label: "Social & Portal Views" },
];

export const SPONSOR_TIERS = [
  {
    tier: "Title Partner",
    amount: "[TIER 01 AMOUNT]",
    accent: "var(--sun)",
    perks: [
      "Co-branding across CODEATHON'27 hero, stage & merch",
      "Dedicated flagship track & keynote slot",
      "Direct access to top finalist resumes & demos",
    ],
  },
  {
    tier: "Platinum Partner",
    amount: "[TIER 02 AMOUNT]",
    accent: "var(--crimson)",
    perks: [
      "Sponsored problem statement & bounty pool",
      "Mentor & jury seats during Round 02",
      "Logo placement across web, banners & certificates",
    ],
  },
  {
    tier: "Gold Partner",
    amount: "[TIER 03 AMOUNT]",
    accent: "var(--navy)",
    perks: [
      "API / SDK workshop or developer booth",
      "Custom partner bounty challenge",
      "Brand shoutouts across community channels",
    ],
  },
  {
    tier: "Silver / In-Kind",
    amount: "[TIER 04 AMOUNT]",
    accent: "var(--teal)",
    perks: [
      "Credits, swag, or food & beverage partnership",
      "Logo placement on site & event collateral",
      "Community channel feature",
    ],
  },
];

export const WHY_SPONSOR_REASONS = [
  "Put your SDK, API, or platform directly into the hands of shortlisted student teams.",
  "Host a real-world track or side bounty evaluated by your own engineering mentors.",
  "Meet high-agency student builders across campuses before campus hiring season.",
  "Gather rapid developer feedback and friction logs across the 8-hour on-site sprint.",
  "Launch open-source challenges with working prototypes at the end of the event.",
  "Build authentic brand affinity through developer workshops and mentor sessions.",
];

/* ---------------- /timeline subpage data ---------------- */

export interface TimelineMilestone {
  phase: string;
  date: string;
  mode: string;
  title: string;
  desc: string;
  accent: string;
  backTitle: string;
  checklist: string[];
}

export const TIMELINE_MILESTONES: TimelineMilestone[] = [
  {
    phase: "Phase 01",
    date: "Jan 2 – Jan 6",
    mode: "Online",
    title: "Round 01 · Idea Submission",
    desc: "Form teams of up to 5 (inter-college teams accepted; Thiran one-day pass required) and submit your PDF pitch deck (repo optional) between Jan 2 and Jan 6.",
    accent: "var(--crimson)",
    backTitle: "Phase 01 · Key Deliverables",
    checklist: [
      "Teams of up to 5 (inter-college squads welcome)",
      "Compulsory PDF pitch deck (code repository optional)",
      "Select 1 primary domain from the 4 tracks",
    ],
  },
  {
    phase: "Phase 02",
    date: "Jan 19",
    mode: "Announcement",
    title: "Finale Lineup",
    desc: "Evaluations wrap up and selected squads are announced to advance into the 8-hour on-site Final Sprint at Sri Eshwar College Of Engineering.",
    accent: "var(--teal)",
    backTitle: "Phase 02 · What Happens Next",
    checklist: [
      "Shortlisted squads announced officially on Jan 19",
      "Confirm team attendance for the Jan 28 campus finale",
      "Keep college IDs & Thiran one-day passes ready",
    ],
  },
  {
    phase: "Phase 03",
    date: "Jan 28",
    mode: "On Site · Sri Eshwar College Of Engineering",
    title: "Round 02 · 8-Hour Final Sprint",
    desc: "Check in on Jan 28, build fresh with zero pre-existing code over 8 hours, and present your live prototype and PDF pitch deck to the jury.",
    accent: "var(--sun)",
    backTitle: "Phase 03 · Final Sprint Rules",
    checklist: [
      "8 hours of fresh building — zero pre-existing code",
      "Mid-sprint mentor review & architecture checkpoint",
      "Final evaluation with updated PDF deck & live demo",
    ],
  },
];

/* ---------------- /contact subpage data ---------------- */

export const FACULTY_COORDINATOR = {
  role: "Faculty Coordinator",
  name: "Ms. R. Megala",
  designation: "Assistant Professor · Department of Computer and Communication Engineering",
  phone: "+91 99526 15687",
  email: "megala.r@sece.ac.in",
  accent: "var(--crimson)",
};

export interface StudentCoordinator {
  name: string;
  role: string;
  department: string;
  phone: string;
  email: string;
  accent: string;
}

export const STUDENT_COORDINATORS: StudentCoordinator[] = [
  {
    name: "Darshan AR",
    role: "Student Coordinator",
    department: "Department of Computer and Communication Engineering",
    phone: "+91 88077 15828",
    email: "darshan.ar2024cce@sece.ac.in",
    accent: "var(--sun)",
  },
  {
    name: "Sudhir D",
    role: "Student Coordinator",
    department: "Department of Computer and Communication Engineering",
    phone: "+91 88076 57733",
    email: "sudhir.d2024cce@sece.ac.in",
    accent: "var(--teal)",
  },
  {
    name: "Navaneth S V",
    role: "Student Coordinator",
    department: "Department of Computer and Communication Engineering",
    phone: "+91 9047345811",
    email: "navaneth.sv2025cce@sece.ac.in",
    accent: "var(--blush)",
  },
];
