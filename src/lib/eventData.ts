export const EVENT_META = {
  name: "CODEATHON'27",
  hashtag: "#CODEATHON27",
  edition: "'27",
  organizer: "Department of Computer and Communication Engineering",
  venue: "Sri Eshwar College Of Engineering",
  date: "Jan 2 – Jan 6",
  shortlistDate: "Jan 19",
  finaleDate: "Jan 28",
  teamSize: "4–6 members",
  teamSizeDetail: "4 to 6 members (1 leader + 3 to 5 team members)",
  hours: 8,
  registerLabel: "Register Team",
  registerUrl:
    "https://codeathon-27.devpost.com/?_gl=1*1uehawf*_gcl_au*MTU4MTc5NjcyNi4xNzkxNTM4NjYy*_ga*ODg5NTcwOTIxLjE3OTE1Mzg2NjM.*_ga_0YHJK3Y10M*czE3OTY2MzQ3OTIkbzYkZzEkdDE3OTY2MzU0NDMkajEkbDAkaDA.",
  ticketLabel: "Get Ticket",
  ticketUrl: "https://www.theticket9.com/event/thiran-2027",
  guidelinesLabel: "Get Guidelines",
  guidelinesUrl: "/event#guidelines",
  pitchDeckTemplateLabel: "Download Pitch Deck Template",
  pitchDeckTemplateUrl:
    "https://docs.google.com/presentation/d/1bZwk4tjVuc3YsjVp_nVC2FN1s7A1Dm0H/edit?usp=sharing&ouid=106581371626682492323&rtpof=true&sd=true",
  eligibilityRule: "Only Engineering students are allowed for this contest.",
  thiranPassRule:
    "All team members must purchase a one-day Thiran Pass for January 28 to participate in CODEATHON'27.",
  totalPrizePool: "₹35,000",
  whatsappLabel: "Join WhatsApp Group",
  whatsappUrl: "https://chat.whatsapp.com/Fh9v5mUNMXAJvUOOxJkKgk",
} as const;

export const ABOUT_COPY = {
  headline:
    "CODEATHON'27 is a collegiate build relay at Sri Eshwar College Of Engineering, open exclusively to Engineering students ready to ideate, team up and launch real working software.",
  organizerTitle: "Department of Computer and Communication Engineering",
  organizerBio:
    "Hosted by the Department of Computer and Communication Engineering at Sri Eshwar College Of Engineering, bringing Engineering students together to ideate, team up, and build working software.",
  highlightWords: new Set([
    "CODEATHON'27",
    "Engineering",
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

export interface BonusTrackItem {
  badge: string;
  symbol: string;
  bg: string;
  title: string;
  body: string;
}

// Held until official sponsor bounties are finalized
export const BONUS_TRACKS: BonusTrackItem[] = [];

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
    amount: "₹20,000",
    note: "Winner · Cash Prize, Trophy & Certificates",
    breakdown: [
      { place: "Cash Prize", value: "₹20,000" },
      { place: "Trophy", value: "Winner Trophy" },
      { place: "Certificates", value: "Official Certificates" },
    ],
  },
  {
    id: "second-place",
    tag: "2nd Place",
    title: "2nd Place",
    amount: "₹10,000",
    note: "1st Runner-Up · Cash Prize, Trophy & Certificates",
    breakdown: [
      { place: "Cash Prize", value: "₹10,000" },
      { place: "Trophy", value: "Runner-Up Trophy" },
      { place: "Certificates", value: "Official Certificates" },
    ],
  },
  {
    id: "third-place",
    tag: "3rd Place",
    title: "3rd Place",
    amount: "₹5,000",
    note: "2nd Runner-Up · Cash Prize, Trophy & Certificates",
    breakdown: [
      { place: "Cash Prize", value: "₹5,000" },
      { place: "Trophy", value: "2nd Runner-Up Trophy" },
      { place: "Certificates", value: "Official Certificates" },
    ],
  },
];

export const TRACK_TOP_PERFORMER_AWARD = {
  badge: "Special Track Recognition",
  title: "Top Performers from Each Track",
  subtitle: "Apart from the Top 3 overall winners",
  reward: "Certificates & Trophies",
  description:
    "Outstanding teams finishing at the top of each individual track (outside the Top 3 overall podium) will be honored with official Certificates and Track Winner Trophies.",
} as const;

export interface GalleryItem {
  id: string;
  caption: string;
  tag: string;
  image: string;
  gradient: string;
  accent: string;
  aspect: string;
}

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: "g1",
    caption: "Opening Keynote & Crowd",
    tag: "Kickoff",
    image: "/images/pastyearpics/Screenshot 2026-12-08 155233.png",
    gradient: "linear-gradient(135deg, #991B3D 0%, #15060B 100%)",
    accent: "#F5B000",
    aspect: "4 / 3",
  },
  {
    id: "g2",
    caption: "Stage Winners & Trophies",
    tag: "Podium",
    image: "/images/pastyearpics/WhatsApp Image 2026-12-08 at 3.43.57 PM.jpeg",
    gradient: "linear-gradient(135deg, #24398A 0%, #0B1B4D 100%)",
    accent: "#5AA7A7",
    aspect: "4 / 3",
  },
  {
    id: "g3",
    caption: "Deep Build Focus",
    tag: "Sprint",
    image: "/images/pastyearpics/WhatsApp Image 2026-12-09 at 10.34.26 AM.jpeg",
    gradient: "linear-gradient(135deg, #620821 0%, #C2264F 100%)",
    accent: "#F6F0E8",
    aspect: "4 / 3",
  },
  {
    id: "g4",
    caption: "Participation Certificates",
    tag: "Honors",
    image: "/images/pastyearpics/WhatsApp Image 2026-12-09 at 10.39.30 AM.jpeg",
    gradient: "linear-gradient(135deg, #15060B 0%, #24398A 100%)",
    accent: "#F5B000",
    aspect: "4 / 3",
  },
  {
    id: "g5",
    caption: "Faculty & Organising Team",
    tag: "Hosts",
    image: "/images/pastyearpics/WhatsApp Image 2026-12-08 at 3.49.45 PM.jpeg",
    gradient: "linear-gradient(135deg, #5AA7A7 0%, #0B1B4D 100%)",
    accent: "#FFFBF5",
    aspect: "4 / 3",
  },
  {
    id: "g6",
    caption: "Late-Hour Problem Solving",
    tag: "Squads",
    image: "/images/pastyearpics/WhatsApp Image 2026-12-09 at 10.34.45 AM.jpeg",
    gradient: "linear-gradient(135deg, #C2264F 0%, #F5B000 100%)",
    accent: "#15060B",
    aspect: "4 / 3",
  },
  {
    id: "g7",
    caption: "Keynote Address",
    tag: "Stage",
    image: "/images/pastyearpics/WhatsApp Image 2026-12-08 at 3.52.05 PM.jpeg",
    gradient: "linear-gradient(135deg, #0B1B4D 0%, #620821 100%)",
    accent: "#F2B8C6",
    aspect: "4 / 3",
  },
  {
    id: "g8",
    caption: "Full Floor in Action",
    tag: "Floor",
    image: "/images/pastyearpics/WhatsApp Image 2026-12-09 at 10.39.56 AM.jpeg",
    gradient: "linear-gradient(135deg, #991B3D 0%, #24398A 100%)",
    accent: "#5AA7A7",
    aspect: "4 / 3",
  },
  {
    id: "g9",
    caption: "Mentor Architecture Review",
    tag: "Mentors",
    image: "/images/pastyearpics/WhatsApp Image 2026-12-08 at 3.48.44 PM.jpeg",
    gradient: "linear-gradient(135deg, #F5B000 0%, #991B3D 100%)",
    accent: "#FFFBF5",
    aspect: "4 / 3",
  },
  {
    id: "g10",
    caption: "Jury & Participant Briefing",
    tag: "Finals",
    image: "/images/pastyearpics/WhatsApp Image 2026-12-08 at 3.55.21 PM.jpeg",
    gradient: "linear-gradient(135deg, #1C1E1F 0%, #620821 100%)",
    accent: "#F5B000",
    aspect: "4 / 3",
  },
  {
    id: "g11",
    caption: "Prototype Collaboration Table",
    tag: "Demo",
    image: "/images/pastyearpics/WhatsApp Image 2026-12-09 at 10.41.06 AM.jpeg",
    gradient: "linear-gradient(135deg, #24398A 0%, #5AA7A7 100%)",
    accent: "#F5B000",
    aspect: "4 / 3",
  },
  {
    id: "g12",
    caption: "Live Build Row",
    tag: "Builders",
    image: "/images/pastyearpics/WhatsApp Image 2026-12-08 at 3.55.52 PM.jpeg",
    gradient: "linear-gradient(135deg, #620821 0%, #F5B000 100%)",
    accent: "#FFFBF5",
    aspect: "4 / 3",
  },
  {
    id: "g13",
    caption: "Organising Crew Huddle",
    tag: "Crew",
    image: "/images/pastyearpics/WhatsApp Image 2026-12-08 at 3.56.14 PM.jpeg",
    gradient: "linear-gradient(135deg, #1C1E1F 0%, #24398A 100%)",
    accent: "#F5B000",
    aspect: "4 / 3",
  },
  {
    id: "g14",
    caption: "Grand Finale Winners",
    tag: "Winners",
    image: "/images/pastyearpics/WhatsApp Image 2026-12-09 at 10.52.03 AM.jpeg",
    gradient: "linear-gradient(135deg, #991B3D 0%, #F5B000 100%)",
    accent: "#FFFBF5",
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
    a: "Only Engineering students are allowed to participate (irrespective of year of study, with a valid college ID). Inter-college Engineering teams of 4 to 6 members (1 team leader + 3 to 5 team members) are accepted.",
  },
  {
    q: "Is there any registration or entry fee?",
    a: "All team members must purchase a one-day Thiran Pass for January 28 to participate in CODEATHON'27.",
  },
  {
    q: "What is the event format, schedule, and venue?",
    a: "Round 01 (Online Idea Round) runs from Jan 2 to Jan 6. The shortlist is announced on Jan 19, and the 8-hour Final Sprint takes place on Jan 28 at Sri Eshwar College Of Engineering.",
  },
  {
    q: "How are the domains organized, and can we pick more than one?",
    a: "CODEATHON'27 features specialized innovation domains: AI & Intelligent Automation, Blockchain, Cybersecurity & FinTech, Smart Solutions & Sustainable Technology, and Open Innovation. Pick one primary domain when submitting.",
  },
  {
    q: "What are the submission requirements?",
    a: "For submission, a PDF pitch deck using the official Pitch Deck Template is compulsory, and linking a code repository is optional.",
  },
  {
    q: "Where can we explore the event domains?",
    a: "Browse our innovation domains above — AI & Intelligent Automation, Blockchain, Cybersecurity & FinTech, Smart Solutions & Sustainable Technology, and Open Innovation — or check The Event page for full rules.",
  },
];

export interface TeamGroup {
  role: string;
  people: { name: string; title: string; linkedin?: string }[];
}

export const TEAM_GROUPS: TeamGroup[] = [
  {
    role: "Developers",
    people: [
      {
        name: "Nitin M",
        title: "Developer",
        linkedin: "https://www.linkedin.com/in/nitin-m-272894342/",
      },
      {
        name: "Sudhir D",
        title: "Developer",
        linkedin: "https://www.linkedin.com/in/sudhir-d-44ab69329/",
      },
    ],
  },
  {
    role: "Media & Design",
    people: [
      {
        name: "Darshan AR",
        title: "Media & Design",
        linkedin: "https://www.linkedin.com/in/darshan-ar-84a070327/",
      },
      {
        name: "Tanyasri GR",
        title: "Media & Design",
        linkedin: "https://www.linkedin.com/in/tanyasri-gr-568082321",
      },
    ],
  },
];

/* ---------------- /event subpage data ---------------- */

export const GUIDELINES_DATA = {
  patterns: [
    {
      num: "01",
      title: "PDF Pitch Deck",
      body: "A clear PDF pitch deck using the official Pitch Deck Template explaining the problem statement, proposed solution, architecture, and track alignment is compulsory for submission.",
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
      title: "Engineering Students Only & Thiran Pass",
      body: "Only Engineering students are allowed for this contest (teams of 4 to 6 members: 1 leader + 3 to 5 members; inter-college teams allowed). All team members must purchase a one-day Thiran Pass for January 28 to participate in CODEATHON'27.",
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
      body: "Build and refine your working prototype on site at Sri Eshwar College Of Engineering. Present your updated PDF pitch deck and live demo.",
    },
  ],
};

export interface GuidelineSectionItem {
  id: string;
  code: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  points: string[];
  callout?: {
    title: string;
    body: string;
    tone: "vermilion" | "mustard" | "teal";
  };
}

export const GUIDELINE_SECTIONS: GuidelineSectionItem[] = [
  {
    id: "sec-01-overview",
    code: "01",
    eyebrow: "SECTION 01",
    title: "Event Overview",
    subtitle: "CODEATHON'27 · Collegiate Build Relay at Sri Eshwar College Of Engineering",
    points: [
      "Hosted by the Department of Computer and Communication Engineering at Sri Eshwar College Of Engineering.",
      "Two-stage format: Round 01 Online Idea Submission (Jan 2 – Jan 6), Finale Lineup Shortlist (Jan 19), and Round 02 8-Hour On-Site Final Sprint (Jan 28).",
      "Designed exclusively for Engineering students to take bold ideas from structured pitch decks to live working software prototypes.",
    ],
  },
  {
    id: "sec-02-eligibility",
    code: "02",
    eyebrow: "SECTION 02",
    title: "Eligibility and Team Formation",
    subtitle: "Engineering students only · 4 to 6 members (1 leader + 3 to 5 team members)",
    points: [
      "Only Engineering students are allowed to participate in this contest (irrespective of year of study, with a valid college ID card).",
      "Team composition must be 4 to 6 members in total: 1 Team Leader and 3 to 5 Team Members.",
      "Inter-college and cross-department Engineering squads are welcome to team up and compete.",
    ],
    callout: {
      title: "Mandatory Thiran Pass Requirement",
      body: "All team members must purchase a one-day Thiran Pass for January 28 to participate in CODEATHON'27.",
      tone: "vermilion",
    },
  },
  {
    id: "sec-03-domains",
    code: "03",
    eyebrow: "SECTION 03",
    title: "Project Domains",
    subtitle: "Choose one primary domain for your build",
    points: [
      "01 · AI & Intelligent Automation — Autonomous agents, intelligent workflows, copilots, and applied ML systems.",
      "02 · Blockchain, Cybersecurity & FinTech — Decentralized protocols, digital trust, threat defense, and financial tooling.",
      "03 · Smart Solutions & Sustainable Technology — Climate-aware engineering, smart campus/city tooling, and civic impact.",
      "04 · Open Innovation — Ambitious builds across developer tools, healthcare, education, hardware, or consumer apps.",
    ],
  },
  {
    id: "sec-04-general",
    code: "04",
    eyebrow: "SECTION 04",
    title: "General Participation Guidelines",
    subtitle: "Registration, passes, and official communication",
    points: [
      "Register your team via the official Devpost portal (Register Team) and ensure all 4 to 6 member details are accurate.",
      "Purchase a Jan 28 one-day Thiran pass (Get Ticket) for every single member of the team.",
      "Join the official WhatsApp group right after registration for Round 01 updates, Jan 19 shortlist results, and Jan 28 reporting schedules.",
      "Carry valid college IDs and Jan 28 Thiran pass confirmations for on-site verification.",
    ],
  },
  {
    id: "sec-05-technical",
    code: "05",
    eyebrow: "SECTION 05",
    title: "Technical Guidelines",
    subtitle: "Development tooling & live prototype setup",
    points: [
      "Standard open-source libraries, frameworks, and public APIs/SDKs are permitted to build and polish your solution.",
      "Prototypes must be demonstrable live before the judging panel during the Round 02 finale on Jan 28.",
      "Teams must bring their own laptops, power adapters, and required local development environments.",
    ],
  },
  {
    id: "sec-06-submission",
    code: "06",
    eyebrow: "SECTION 06",
    title: "Submission Requirements",
    subtitle: "What every team must submit in Round 01 & Round 02",
    points: [
      "Round 01 (Jan 2 – Jan 6 · Online): Compulsory PDF Pitch Deck prepared using the official Pitch Deck Template outlining problem statement, solution, architecture, and chosen track. Code repository is optional.",
      "Round 02 (Jan 28 · 8-Hour On-Site Sprint): Updated PDF Pitch Deck and a live working prototype demonstration before the jury.",
      "Verify that your PDF pitch deck is accessible and clearly states your team name, leader, members (4–6), and domain.",
    ],
  },
  {
    id: "sec-07-rules",
    code: "07",
    eyebrow: "SECTION 07",
    title: "Event Rules and Regulations",
    subtitle: "Eligibility compliance, team integrity, and judging authority",
    points: [
      "Only Engineering students with valid college ID cards and Jan 28 one-day Thiran passes are permitted to compete.",
      "Each participant may belong to only one team across CODEATHON'27.",
      "Roster changes after shortlisting are not permitted without prior coordinator approval.",
      "Decisions of the judging panel and organizing committee are final and binding.",
    ],
  },
  {
    id: "sec-08-evaluation",
    code: "08",
    eyebrow: "SECTION 08",
    title: "Evaluation Stages",
    subtitle: "How ideas advance from shortlist to podium",
    points: [
      "Stage 1 · Round 01 Idea Screening (Jan 2 – Jan 6): Evaluation of problem relevance, technical approach, feasibility, and domain fit.",
      "Stage 2 · Finale Lineup Announcement (Jan 19): Shortlisted squads invited to the Jan 28 on-site sprint.",
      "Stage 3 · Mid-Sprint Mentor Checkpoint (Jan 28): Architecture and progress review during the 8-hour build.",
      "Stage 4 · Final Jury Pitch & Live Demo (Jan 28): Evaluation on innovation, working implementation, impact, and presentation.",
    ],
  },
  {
    id: "sec-09-awards",
    code: "09",
    eyebrow: "SECTION 09",
    title: "Awards and Recognition",
    subtitle: "₹35,000 total cash pool + trophies & certificates",
    points: [
      "1st Place: ₹20,000 cash prize + Trophy + Official Certificates.",
      "2nd Place: ₹10,000 cash prize + Trophy + Official Certificates.",
      "3rd Place: ₹5,000 cash prize + Trophy + Official Certificates.",
      "Top Performers from Each Track (apart from the Top 3 overall winners): Awarded Official Certificates & Trophies.",
    ],
  },
  {
    id: "sec-10-instructions",
    code: "10",
    eyebrow: "SECTION 10",
    title: "Important Instructions",
    subtitle: "Checklist before reporting on Jan 28",
    points: [
      "All team members must purchase a one-day Thiran Pass for January 28 to participate in CODEATHON'27.",
      "Keep college ID cards and Jan 28 Thiran one-day pass receipts ready at the Sri Eshwar College Of Engineering check-in desk.",
      "Stay active in the official WhatsApp group and reach out to Student or Faculty Coordinators for any clarifications.",
    ],
  },
];

export const RUN_SHEET_DAYS = [
  {
    day: "Final Sprint: 8-Hour Build Day",
    tab: "JAN 28 · 8 HOURS",
    date: "JAN 28 · SRI ESHWAR COLLEGE OF ENGINEERING",
    events: [
      {
        step: "STEP 01",
        title: "Registration & Check-In",
        desc: "Thiran one-day pass (Jan 28) & college ID verification for every member in teams of 4 to 6 (1 leader + 3 to 5 members), badging, and seating.",
      },
      {
        step: "STEP 02",
        title: "Opening Briefing & Kickoff",
        desc: "Welcome at Sri Eshwar College Of Engineering, recap of the innovation domains, sprint guidelines, and start of the 8-hour build clock.",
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
        desc: "Finalists present live working prototypes to the jury, followed by track & podium winner announcements.",
      },
    ],
  },
];

export const ELIGIBILITY_RULES = [
  {
    tag: "Team Dynamics",
    title: "4 to 6 Members Per Team",
    body: "Collaborate in squads of 4 to 6 members (1 team leader + 3 to 5 team members). Inter-college and mixed-year teams are welcome.",
  },
  {
    tag: "Eligibility · Important",
    title: "Engineering Students Only",
    body: "Only Engineering students are allowed for this contest (irrespective of year of study, with valid college ID).",
  },
  {
    tag: "Entry Pass · Mandatory",
    title: "Jan 28 One-Day Thiran Pass",
    body: "All team members must purchase a one-day Thiran Pass for January 28 to participate in CODEATHON'27.",
  },
  {
    tag: "Build Rules",
    title: "8-Hour On-Site Sprint",
    body: "Round 01 runs online Jan 2 – Jan 6 (PDF pitch deck, repo optional). Finalists build and demo live on Jan 28 at Sri Eshwar College Of Engineering.",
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
    desc: "Form teams of 4 to 6 (1 leader + 3 to 5 members; every member needs a Jan 28 one-day Thiran pass) and submit your PDF pitch deck (repo optional) between Jan 2 and Jan 6.",
    accent: "var(--crimson)",
    backTitle: "Phase 01 · Key Deliverables",
    checklist: [
      "Teams of 4 to 6 (1 leader + 3 to 5 members)",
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
      "Every member must have a Jan 28 one-day Thiran pass & college ID",
    ],
  },
  {
    phase: "Phase 03",
    date: "Jan 28",
    mode: "On Site · Sri Eshwar College Of Engineering",
    title: "Round 02 · 8-Hour Final Sprint",
    desc: "Check in on Jan 28, build and finalize your working prototype over the 8-hour on-site sprint, and present your live demo and PDF pitch deck to the jury.",
    accent: "var(--sun)",
    backTitle: "Phase 03 · Final Sprint Rules",
    checklist: [
      "8-hour on-site sprint at Sri Eshwar College Of Engineering",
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
