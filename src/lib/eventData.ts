export const EVENT_META = {
  name: "Codeathon 2.7",
  hashtag: "#Codeathon27",
  edition: "2.7",
  organizer: "[ORGANIZER NAME]",
  venue: "[VENUE]",
  date: "[DATE]",
  teamSize: "[TEAM SIZE]",
  hours: "[HOURS]",
  shortlist: "[SHORTLIST COUNT]",
  registerLabel: "[REGISTER LINK]",
} as const;

export const ABOUT_COPY = {
  headline:
    "Codeathon 2.7 is [ORGANIZER NAME]'s flagship build relay, open to student builders ready to ideate, team up and ship real working software.",
  organizerTitle: "[ORGANIZER NAME]",
  organizerBio:
    "[ORGANIZER BIO] Replace this paragraph with a short description of your club, department, or organizing team behind Codeathon 2.7.",
  highlightWords: new Set([
    "Codeathon",
    "2.7",
    "builders",
    "ship",
    "working",
    "software.",
  ]),
};

export interface StatMetric {
  value: number;
  suffix: string;
  label: string;
}

export const PREVIOUS_STATS: StatMetric[] = [
  { value: 1200, suffix: "+", label: "[METRIC 1 · REGISTRATIONS]" },
  { value: 300, suffix: "+", label: "[METRIC 2 · TEAMS]" },
  { value: 150, suffix: "+", label: "[METRIC 3 · PROTOTYPES]" },
  { value: 50, suffix: "K+", label: "[METRIC 4 · REACH]" },
];

export interface SubTrack {
  title: string;
  body: string;
}

export interface TrackItem {
  id: string;
  domainId: string;
  order: number;
  name: string;
  partner?: string;
  tagline: string;
  color: string;
  itemsLabel: string;
  items: SubTrack[];
}

export interface DomainGroup {
  id: string;
  label: string;
  color: string;
  blurb: string;
}

export const TRACK_DOMAINS: DomainGroup[] = [
  {
    id: "domain-a",
    label: "[DOMAIN 01]",
    color: "var(--crimson)",
    blurb: "[DOMAIN 01 SUMMARY — e.g. Applied AI, Developer Tools & Automation]",
  },
  {
    id: "domain-b",
    label: "[DOMAIN 02]",
    color: "var(--navy)",
    blurb: "[DOMAIN 02 SUMMARY — e.g. Systems, Civic Tech & Open Protocols]",
  },
];

export const TRACKS: TrackItem[] = [
  {
    id: "track-a1",
    domainId: "domain-a",
    order: 1,
    name: "[TRACK 01 NAME]",
    partner: "[TRACK SPONSOR 01]",
    tagline:
      "[TRACK 01 TAGLINE — Describe the core challenge and what teams should build.]",
    color: "var(--crimson)",
    itemsLabel: "Focus areas",
    items: [
      {
        title: "[SUB-TRACK 01]",
        body: "[Placeholder description for the first problem theme inside Track 01.]",
      },
      {
        title: "[SUB-TRACK 02]",
        body: "[Placeholder description for the second problem theme inside Track 01.]",
      },
      {
        title: "[SUB-TRACK 03]",
        body: "[Placeholder description for the third problem theme inside Track 01.]",
      },
    ],
  },
  {
    id: "track-a2",
    domainId: "domain-a",
    order: 2,
    name: "[TRACK 02 NAME]",
    partner: "[TRACK SPONSOR 02]",
    tagline:
      "[TRACK 02 TAGLINE — Describe the impact and user problem for Track 02.]",
    color: "var(--crimson-hot)",
    itemsLabel: "Focus areas",
    items: [
      {
        title: "[SUB-TRACK 01]",
        body: "[Placeholder description for the first problem theme inside Track 02.]",
      },
      {
        title: "[SUB-TRACK 02]",
        body: "[Placeholder description for the second problem theme inside Track 02.]",
      },
      {
        title: "[SUB-TRACK 03]",
        body: "[Placeholder description for the third problem theme inside Track 02.]",
      },
    ],
  },
  {
    id: "track-b1",
    domainId: "domain-b",
    order: 1,
    name: "[TRACK 03 NAME]",
    partner: "[TRACK SPONSOR 03]",
    tagline:
      "[TRACK 03 TAGLINE — Describe the architecture or protocol challenge.]",
    color: "var(--navy)",
    itemsLabel: "Focus areas",
    items: [
      {
        title: "[SUB-TRACK 01]",
        body: "[Placeholder description for the first problem theme inside Track 03.]",
      },
      {
        title: "[SUB-TRACK 02]",
        body: "[Placeholder description for the second problem theme inside Track 03.]",
      },
      {
        title: "[SUB-TRACK 03]",
        body: "[Placeholder description for the third problem theme inside Track 03.]",
      },
    ],
  },
  {
    id: "track-b2",
    domainId: "domain-b",
    order: 2,
    name: "[TRACK 04 NAME]",
    partner: "[TRACK SPONSOR 04]",
    tagline:
      "[TRACK 04 TAGLINE — Describe the hardware, web, or security challenge.]",
    color: "var(--navy-soft)",
    itemsLabel: "Focus areas",
    items: [
      {
        title: "[SUB-TRACK 01]",
        body: "[Placeholder description for the first problem theme inside Track 04.]",
      },
      {
        title: "[SUB-TRACK 02]",
        body: "[Placeholder description for the second problem theme inside Track 04.]",
      },
      {
        title: "[SUB-TRACK 03]",
        body: "[Placeholder description for the third problem theme inside Track 04.]",
      },
    ],
  },
];

export const BONUS_TRACKS = [
  {
    badge: "+ Bonus track",
    symbol: "✦",
    bg: "var(--sun)",
    title: "Open Innovation",
    body: "[OPEN INNOVATION PLACEHOLDER — Build anything bold that works, even outside the main tracks.]",
  },
  {
    badge: "+ For every track",
    symbol: "✸",
    bg: "var(--teal)",
    title: "Partner Bounties",
    body: "[PARTNER BOUNTIES PLACEHOLDER — Special side challenges from [SPONSOR] open to all teams.]",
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
    id: "domain-a",
    tag: "[DOMAIN 01]",
    title: "[DOMAIN 01]\nTrack",
    amount: "[PRIZE 01]",
    note: "[PRIZE DETAILS — Winner, Runner-Up & Track Perks]",
    breakdown: [
      { place: "1st Place", value: "[AMOUNT]" },
      { place: "2nd Place", value: "[AMOUNT]" },
      { place: "Best Prototype", value: "[AMOUNT]" },
    ],
  },
  {
    id: "domain-b",
    tag: "[DOMAIN 02]",
    title: "[DOMAIN 02]\nTrack",
    amount: "[PRIZE 02]",
    note: "[PRIZE DETAILS — Winner, Runner-Up & Track Perks]",
    breakdown: [
      { place: "1st Place", value: "[AMOUNT]" },
      { place: "2nd Place", value: "[AMOUNT]" },
      { place: "Best Architecture", value: "[AMOUNT]" },
    ],
  },
  {
    id: "pool",
    tag: "Total pool",
    title: "Prize\npool",
    amount: "[TOTAL PRIZE POOL]",
    note: "[SPONSOR BOUNTIES + CREDITS + SWAG]",
    breakdown: [
      { place: "Cash Pool", value: "[AMOUNT]" },
      { place: "Partner Bounties", value: "[AMOUNT]" },
      { place: "Credits & Perks", value: "[VALUE]" },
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
    caption: "[PHOTO 02 — Midnight Sprint Table]",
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
    caption: "[PHOTO 06 — Dawn Pitch Rehearsal]",
    tag: "Dawn",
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

export interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  role: string;
}

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: "t1",
    quote:
      "[TESTIMONIAL 01 — Replace with a real quote about the mentorship, problem statements, and overnight energy at Codeathon 2.7.]",
    author: "[PARTICIPANT 01]",
    role: "Finalist · Previous Edition",
  },
  {
    id: "t2",
    quote:
      "[TESTIMONIAL 02 — Replace with a quote from a winning squad about shipping a working demo before dawn.]",
    author: "[PARTICIPANT 02]",
    role: "Track Winner · Previous Edition",
  },
  {
    id: "t3",
    quote:
      "[TESTIMONIAL 03 — Replace with feedback from a first-time builder or campus team who leveled up here.]",
    author: "[PARTICIPANT 03]",
    role: "Participant · Previous Edition",
  },
  {
    id: "t4",
    quote:
      "[TESTIMONIAL 04 — Replace with a mentor or judge perspective on the build quality and pace.]",
    author: "[MENTOR / JUDGE]",
    role: "Industry Mentor · Previous Edition",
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
  role: "Title partner · [DOMAIN 01]",
  name: "[TITLE SPONSOR]",
  monogram: "TS",
  about:
    "[TITLE SPONSOR BIO — Replace with an overview of your headline sponsor, their developer platform, and how teams can build with it.]",
  tags: ["[TAG 01]", "[TAG 02]", "[TAG 03]"],
  urlPlaceholder: "[SPONSOR LINK]",
  highlightTitle: "[FEATURED CHALLENGE / TOOL]",
  highlightTag: "[BOUNTY / SDK]",
  highlightBody:
    "[Describe the featured SDK, API, or open-source harness teams can use during Codeathon 2.7.]",
};

export const FEATURED_PARTNERS: PartnerCard[] = [
  {
    id: "p2",
    name: "[PARTNER 02]",
    monogram: "P2",
    role: "Track Partner · [DOMAIN 01]",
    note: "Co-presents [TRACK 02 NAME].",
    about:
      "[PARTNER 02 BIO — Replace with details on this partner's focus areas and mentorship support.]",
    tags: ["[FOCUS 01]", "[FOCUS 02]", "[FOCUS 03]"],
    accent: "var(--crimson)",
  },
  {
    id: "p3",
    name: "[PARTNER 03]",
    monogram: "P3",
    role: "Track Partner · [DOMAIN 02]",
    note: "Presents [TRACK 04 NAME].",
    about:
      "[PARTNER 03 BIO — Replace with details on this partner's infrastructure, platform, or bounty track.]",
    tags: ["[FOCUS 01]", "[FOCUS 02]", "[FOCUS 03]"],
    accent: "var(--navy)",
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
    a: "Join the participants community at [DISCORD / COMMUNITY LINK]. Announcements, shortlist updates, schedule changes, and Q&A from the organizers are posted there first.",
  },
  {
    q: "Who is eligible to participate in Codeathon 2.7?",
    a: "[ELIGIBILITY PLACEHOLDER — e.g. Open to students from any college or university, competing in teams of [TEAM SIZE].]",
  },
  {
    q: "Is there any registration or entry fee?",
    a: "[FEE PLACEHOLDER — e.g. Registration is free for Round 01. Clarify any venue/logistics details for shortlisted finalists.]",
  },
  {
    q: "What is the event format, schedule, and venue?",
    a: "Round 01 runs online on [DATE]. Shortlisted teams advance to the [HOURS]-hour final sprint at [VENUE] on [FINALE DATE].",
  },
  {
    q: "How are the tracks organized, and can we pick more than one?",
    a: "Codeathon 2.7 features two domains and four main tracks plus Open Innovation. Choose one primary track at submission; partner bounties are open across tracks.",
  },
  {
    q: "What are the rules regarding pre-existing code?",
    a: "[CODE RULES PLACEHOLDER — Standard open-source libraries and starter templates are allowed, while core project code and commits must be written during the hackathon window.]",
  },
  {
    q: "Where can we find problem statements and judging criteria?",
    a: "Track themes are previewed above and detailed problem statements will be published at [PROBLEM STATEMENTS LINK] prior to kickoff.",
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

export const RELAY_STAGES = [
  {
    id: "r1",
    num: "01",
    badge: "Round 01 · Online · [DATE]",
    title: "Idea Round",
    body: "Submit your concept, architecture, and track choice online. Open to student teams of [TEAM SIZE].",
    stat: "ALL",
    statLabel: "eligible builders can enter",
  },
  {
    id: "shortlist",
    num: "02",
    badge: "Baton Pass · [SHORTLIST DATE]",
    title: "The Shortlist",
    body: "The strongest proposals earn the baton. [SHORTLIST COUNT] teams advance to the on-site sprint.",
    stat: "[SHORTLIST COUNT]",
    statLabel: "teams shortlisted",
  },
  {
    id: "r2",
    num: "03",
    badge: "Round 02 · On Site · [FINALE DATE]",
    title: "The Final Sprint",
    body: "Shortlisted squads build, test, and demo a working prototype over [HOURS] hours at [VENUE].",
    stat: "[HOURS] HRS",
    statLabel: "non-stop build sprint",
  },
];

export const GUIDELINES_DATA = {
  tabs: [
    { id: "track-a1", label: "[TRACK 01 NAME]" },
    { id: "track-a2", label: "[TRACK 02 NAME]" },
    { id: "domain-b", label: "[DOMAIN 02 TRACKS]" },
  ],
  patterns: [
    {
      num: "01",
      title: "[REQUIREMENT 01 — e.g. End-to-End Flow]",
      body: "[Describe the core technical workflow expected in submissions.]",
      tag: "COMPULSORY",
    },
    {
      num: "02",
      title: "[REQUIREMENT 02 — e.g. Architecture & Modularity]",
      body: "[Describe how components, APIs, or modules should connect cleanly.]",
      tag: null,
    },
    {
      num: "03",
      title: "[REQUIREMENT 03 — e.g. State & Persistence]",
      body: "[Describe data storage, state management, or observability expectations.]",
      tag: null,
    },
    {
      num: "04",
      title: "[REQUIREMENT 04 — e.g. Safety & Guardrails]",
      body: "[Describe error handling, fallbacks, or human-in-the-loop checkpoints.]",
      tag: null,
    },
  ],
  rubricSplit: [
    { pts: "30", label: "[CRITERION 01]" },
    { pts: "20", label: "[CRITERION 02]" },
    { pts: "20", label: "[CRITERION 03]" },
    { pts: "15", label: "[CRITERION 04]" },
    { pts: "10", label: "[CRITERION 05]" },
    { pts: "05", label: "[CRITERION 06]" },
  ],
  submissions: [
    {
      tier: "Round 01 · Idea Blueprint",
      body: "[Deliverables placeholder — e.g. Pitch deck (PDF, max 10 slides), system architecture diagram, and problem framing.]",
    },
    {
      tier: "Round 02 · Working Prototype",
      body: "[Deliverables placeholder — e.g. Live working demo, demo video (max 3 min), and public repository with README.]",
    },
  ],
};

export const RUN_SHEET_DAYS = [
  {
    day: "Day 01: Kickoff & Briefing",
    tab: "KICKOFF",
    date: "[DAY 01 DATE]",
    events: [
      {
        time: "16:00 - 17:30",
        title: "Registration & Check-In",
        desc: "[Check-in, team badging, mentor room setup, and environment checks.]",
      },
      {
        time: "17:30 - 19:00",
        title: "Opening Ceremony & Keynote",
        desc: "[Welcome note from [ORGANIZER NAME] and track partner briefing.]",
      },
      {
        time: "19:00 - 19:45",
        title: "Problem Statement Briefing",
        desc: "[Walkthrough of starter tracks, evaluation criteria, and resources.]",
      },
      {
        time: "20:00",
        title: "Build Marathon Begins (T=0)",
        desc: "[Sprint 1 kicks off. Teams finalize architecture and begin building.]",
      },
    ],
  },
  {
    day: "Day 02: Relay Sprints & Reviews",
    tab: "RELAY",
    date: "[DAY 02 DATE]",
    events: [
      {
        time: "02:00 - 04:00",
        title: "Midnight Architecture Checkpoint",
        desc: "[Technical checkpoint with mentors to unblock schemas and integrations.]",
      },
      {
        time: "09:00 - 12:00",
        title: "Relay Handoff & Sprint 2",
        desc: "[Core feature integration, testing, and end-to-end demo wiring.]",
      },
      {
        time: "15:00 - 18:00",
        title: "Mentor Office Hours",
        desc: "[1-on-1 feedback sessions with track leads and domain mentors.]",
      },
      {
        time: "22:00",
        title: "Pre-Submission Health Check",
        desc: "[Verify deployment, repo README, and demo recording readiness.]",
      },
    ],
  },
  {
    day: "Day 03: Demos & Finale",
    tab: "CODE",
    date: "[DAY 03 DATE]",
    events: [
      {
        time: "02:00",
        title: "Code Freeze",
        desc: "[Final repository commit and submission portal lock.]",
      },
      {
        time: "08:30 - 11:30",
        title: "Preliminary Jury Evaluations",
        desc: "[Live table demos and technical Q&A with judging panels.]",
      },
      {
        time: "13:00 - 15:30",
        title: "Grand Finalist Pitches",
        desc: "[Top teams pitch live on stage before the final jury.]",
      },
      {
        time: "16:30",
        title: "Closing Ceremony & Awards",
        desc: "[Winner announcements, prize distribution, and wrap-up.]",
      },
    ],
  },
];

export const JUDGING_WEIGHTS = [
  {
    pct: 35,
    title: "Technical Depth & Architecture",
    body: "[Code structure, error handling, scalability, and soundness of the engineering design.]",
  },
  {
    pct: 25,
    title: "Innovation & Problem Fit",
    body: "[Originality of the approach and how directly it solves the chosen problem statement.]",
  },
  {
    pct: 25,
    title: "Execution & Working Demo",
    body: "[Completeness of the live build, reliability during the demo, and real functionality.]",
  },
  {
    pct: 15,
    title: "UX & Presentation",
    body: "[Clarity of the interface, pitch storytelling, and documentation quality.]",
  },
];

export const ELIGIBILITY_RULES = [
  {
    tag: "Team Dynamics",
    title: "[TEAM SIZE] Builders Per Team",
    body: "[Placeholder — Cross-year, inter-department, or inter-college team rules.]",
  },
  {
    tag: "Eligibility",
    title: "[STUDENT / BUILDER ELIGIBILITY]",
    body: "[Placeholder — Open to undergraduate/postgraduate students with valid student ID.]",
  },
  {
    tag: "Sprint Format",
    title: "[HOURS]-Hour Continuous Relay",
    body: "[Placeholder — Continuous building, mentor checkpoints, and live demo evaluation.]",
  },
  {
    tag: "Hybrid Flow",
    title: "Online First, Then [VENUE]",
    body: "[Placeholder — Round 01 online ideation followed by Round 02 on-site finale.]",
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
    edition: "Edition 2.6 · [DOMAIN 01] Winner",
    team: "[TEAM NAME 01]",
    summary:
      "[Short placeholder summary describing the problem solved and technical stack built in 30 hours.]",
    accent: "var(--crimson)",
  },
  {
    name: "[WINNING PROJECT 02]",
    edition: "Edition 2.6 · [DOMAIN 02] Winner",
    team: "[TEAM NAME 02]",
    summary:
      "[Short placeholder summary describing the architecture, protocol, or automation workflow.]",
    accent: "var(--navy)",
  },
  {
    name: "[WINNING PROJECT 03]",
    edition: "Edition 2.5 · Grand Prize",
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
      "Co-branding across Codeathon 2.7 hero, stage & merch",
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
  "Put your SDK, API, or platform directly into the hands of [SHORTLIST COUNT] finalist teams.",
  "Host a real-world track or side bounty evaluated by your own engineering mentors.",
  "Meet high-agency student builders across [CAMPUS REACH] before campus hiring season.",
  "Gather rapid developer feedback and friction logs across [HOURS] hours of hands-on building.",
  "Launch open-source challenges with working GitHub prototypes at the end of the weekend.",
  "Build authentic brand affinity through developer workshops and late-night mentor hours.",
];

/* ---------------- /problem-statements subpage data ---------------- */

export interface ProblemStatementItem {
  id: string;
  edition: "2.7" | "2.6";
  domain: "[DOMAIN 01]" | "[DOMAIN 02]";
  track: string;
  title: string;
  summary: string;
  deliverable: string;
}

export const PROBLEM_STATEMENTS: ProblemStatementItem[] = [
  {
    id: "ps-1",
    edition: "2.7",
    domain: "[DOMAIN 01]",
    track: "[TRACK 01 NAME]",
    title: "[PS 01 — Autonomous Workflow Resolution]",
    summary:
      "[Problem statement placeholder: design an automated workflow with clear human-approval checkpoints and audit logs.]",
    deliverable: "[Working prototype + architecture brief]",
  },
  {
    id: "ps-2",
    edition: "2.7",
    domain: "[DOMAIN 01]",
    track: "[TRACK 01 NAME]",
    title: "[PS 02 — Incident Triage & Observability]",
    summary:
      "[Problem statement placeholder: correlate logs, metrics, and traces to propose root-cause fixes safely.]",
    deliverable: "[Interactive dashboard + replay demo]",
  },
  {
    id: "ps-3",
    edition: "2.7",
    domain: "[DOMAIN 01]",
    track: "[TRACK 02 NAME]",
    title: "[PS 03 — Accessible Public Service Copilot]",
    summary:
      "[Problem statement placeholder: multilingual, low-bandwidth workflow for everyday citizens.]",
    deliverable: "[Accessible web/mobile prototype]",
  },
  {
    id: "ps-4",
    edition: "2.7",
    domain: "[DOMAIN 02]",
    track: "[TRACK 03 NAME]",
    title: "[PS 04 — Verifiable Credential & Policy Gate]",
    summary:
      "[Problem statement placeholder: design a lightweight verification flow that checks policy rules before execution.]",
    deliverable: "[Verifiable demo + test suite]",
  },
  {
    id: "ps-5",
    edition: "2.7",
    domain: "[DOMAIN 02]",
    track: "[TRACK 04 NAME]",
    title: "[PS 05 — High-Throughput Real-Time Collaboration]",
    summary:
      "[Problem statement placeholder: build resilient sync or decentralized state across unreliable connections.]",
    deliverable: "[Live multi-client demo]",
  },
  {
    id: "ps-6",
    edition: "2.6",
    domain: "[DOMAIN 01]",
    track: "Archive · 2.6",
    title: "[ARCHIVE PS — Smart Campus Mobility]",
    summary:
      "[Archive problem statement from previous edition for reference and practice.]",
    deliverable: "[Reference archive]",
  },
  {
    id: "ps-7",
    edition: "2.6",
    domain: "[DOMAIN 02]",
    track: "Archive · 2.6",
    title: "[ARCHIVE PS — Open Supply Chain Attestation]",
    summary:
      "[Archive problem statement from previous edition for reference and practice.]",
    deliverable: "[Reference archive]",
  },
];

/* ---------------- /timeline subpage data ---------------- */

export interface TimelineMilestone {
  phase: string;
  date: string;
  mode: string;
  title: string;
  desc: string;
  accent: string;
}

export const TIMELINE_MILESTONES: TimelineMilestone[] = [
  {
    phase: "Phase 01",
    date: "[REG OPEN DATE]",
    mode: "Online",
    title: "Registrations Open",
    desc: "[Placeholder — Team formation opens for squads of [TEAM SIZE]. Pick your domain and register at [REGISTER LINK].]",
    accent: "var(--sun)",
  },
  {
    phase: "Phase 02",
    date: "[ROUND 01 DATE]",
    mode: "Online",
    title: "Round 01 · Idea Submission",
    desc: "[Placeholder — Submit your concept deck, architecture diagram, and track choice before [SUBMISSION DEADLINE].]",
    accent: "var(--crimson)",
  },
  {
    phase: "Phase 03",
    date: "[SHORTLIST DATE]",
    mode: "Announcement",
    title: "Baton Pass · Shortlist Reveal",
    desc: "[Placeholder — [SHORTLIST COUNT] finalist teams are invited to advance to the on-site relay sprint.]",
    accent: "var(--teal)",
  },
  {
    phase: "Phase 04",
    date: "[FINALE START DATE]",
    mode: "On Site · [VENUE]",
    title: "Check-In & Kickoff",
    desc: "[Placeholder — Team badging, opening keynote, and the start of the [HOURS]-hour build clock.]",
    accent: "var(--navy)",
  },
  {
    phase: "Phase 05",
    date: "[FINALE MIDPOINT DATE]",
    mode: "On Site · [VENUE]",
    title: "Mentor Checkpoints & Code Freeze",
    desc: "[Placeholder — Architecture reviews, mentor office hours, and final repository commit at code freeze.]",
    accent: "var(--crimson-hot)",
  },
  {
    phase: "Phase 06",
    date: "[FINALE END DATE]",
    mode: "On Site · [VENUE]",
    title: "Live Demos & Awards",
    desc: "[Placeholder — Jury evaluations, finalist stage pitches, and prize distribution.]",
    accent: "var(--sun)",
  },
];
