// Single source of truth for every word on the site, transcribed from Azwad_Tahmid_Full_Profile.pdf.
// Per the profile's rules: contact details are email, LinkedIn and GitHub only; some roles are deliberately left off; no Lattice Scan link.

export const person = {
  name: "Azwad Tahmid",
  first: "Azwad",
  role: "CS student · AI & full-stack",
  tagline: "AI and full-stack development",
  location: "London, UK",
  email: "azwadtahmid24@gmail.com",
  linkedin: "https://www.linkedin.com/in/azwad-tahmid-a676a33b7",
  github: "https://github.com/azwadtahmid",
  about: [
    "Second year BSc Computer Science student at Brunel University London (expected graduation 2029), looking for a 12 month placement from Summer 2027 in software engineering, AI or data.",
    "Originally from Bangladesh, where I studied pure science and got into tech through ICT at school. Moved to London in 2026.",
    "I build RAG assistants, machine learning models and full-stack web apps. Java is my strongest language and Python is intermediate. Long term I want to work in AI, building models myself.",
  ],
};

export type SkillGroup = { title: string; note: string; items: string[] };

export const skills: SkillGroup[] = [
  {
    title: "AI & Machine Learning",
    note: "Retrieval, language models and the statistics behind predictions.",
    items: [
      "Retrieval-augmented generation (RAG)",
      "Embeddings & vector search (Qdrant)",
      "LLM integration",
      "Prompt design",
      "PII redaction",
      "Speech-to-text",
      "Poisson goals models",
      "Random forest",
      "Monte Carlo simulation",
    ],
  },
  {
    title: "Languages",
    note: "Java is my strongest language. Python is intermediate.",
    items: ["Java", "Python", "TypeScript", "JavaScript", "C", "SQL", "HTML/CSS"],
  },
  {
    title: "Frameworks & Libraries",
    note: "From web front ends to desktop apps and model training.",
    items: ["React", "Next.js", "FastAPI", "JavaFX (FXML)", "Prisma", "pandas", "scikit-learn", "XGBoost", "matplotlib"],
  },
  {
    title: "Databases",
    note: "Relational stores and vector search.",
    items: ["PostgreSQL", "SQLite", "Qdrant Cloud (vector search)"],
  },
  {
    title: "Tools & Platforms",
    note: "Shipping, automating and deploying.",
    items: [
      "Git/GitHub",
      "GitHub Actions",
      "GitHub Pages",
      "Jupyter",
      "Maven",
      "Docker",
      "n8n",
      "Retell AI",
      "Claude Code",
      "Microsoft Copilot Studio",
      "Excel (analysis)",
      "IBM SPSS",
      "Figma",
      "Scene Builder",
      "DB Browser for SQLite",
      "Vercel",
      "Render",
      "Groq",
    ],
  },
];

export const methods = ["Agile", "Scrum (second year group project)", "Microsoft Office", "Teams"];

export type Link = { label: string; href: string };
export type Project = {
  id: string;
  name: string;
  subtitle: string;
  oneLiner: string;
  date: string;
  team: string;
  tech: string[];
  bullets: string[];
  links: Link[];
  /** Remotion composition shown inside the case study, if any. */
  visual?: "predictor" | "rag-memchat" | "rag-hillingdon" | "redact";
};

export const projects: Project[] = [
  {
    id: "premier-league-predictor",
    name: "Premier League Match Predictor",
    subtitle: "Machine learning model and live website",
    oneLiner: "Poisson goals model with live, auto-scored predictions",
    date: "October 2026 to present",
    team: "Individual",
    tech: ["Python", "pandas", "scikit-learn", "XGBoost", "React", "GitHub Actions", "GitHub Pages"],
    bullets: [
      "Built a match predictor in Python on 4,240 Premier League matches since 2015/16. Its Poisson goals model reached 47.3% accuracy and 1.029 log loss on the unseen 2025/26 season, against 42.1% for always picking the home team and 48.9% for the Bet365 favourite.",
      "Compared it with random forest and XGBoost models trained on five-match form features built without data leakage, checked by recomputing 200 matches by hand. Both reached about 45%.",
      "A GitHub Actions workflow runs every 3 hours, locks each prediction 24 hours before kick-off, scores it against the real result and publishes to a React site on GitHub Pages.",
      "Simulates the rest of the season 10,000 times (Monte Carlo) to give each team's title, top 4 and relegation chances after every matchweek.",
    ],
    links: [
      { label: "Live site", href: "https://azwadtahmid.github.io/PremierLeaguePredictor" },
      { label: "GitHub", href: "https://github.com/azwadtahmid/PremierLeaguePredictor" },
    ],
    visual: "predictor",
  },
  {
    id: "memchat",
    name: "MemChat",
    subtitle: "Notes app with an AI assistant",
    oneLiner: "Notes app with a RAG assistant that cites its sources",
    date: "October 2026",
    team: "Individual",
    tech: ["React", "TypeScript", "FastAPI", "Qdrant Cloud", "Groq", "Vercel", "Render"],
    bullets: [
      "A notes app (text notes, checklists, diary, tags, pins) with an assistant that searches notes by meaning and answers from them, citing the note it used.",
      "React and TypeScript frontend on Vercel, FastAPI backend on Render, Qdrant Cloud for vector search and Groq for the language model and speech-to-text.",
      "The assistant's rules are enforced in code, not in the prompt (delete confirmations, no edits to unsaved notes or past diary entries), and covered by scripted tests.",
      "Every query is scoped to the user's ID so a user only reaches their own notes.",
      "Chose a basic RAG setup over mem0 because mem0 could have caused conflicts when storing some notes.",
    ],
    links: [
      { label: "Live site", href: "https://mem-chat.vercel.app" },
      { label: "GitHub", href: "https://github.com/azwadtahmid/MemChat" },
    ],
    visual: "rag-memchat",
  },
  {
    id: "hillingdon-assist",
    name: "Hillingdon Assist",
    subtitle: "RAG AI assistant for council residents and staff",
    oneLiner: "Grounded council assistant with citations and action cards",
    date: "June 2026 to July 2026",
    team: "Team of four",
    tech: ["RAG", "LLM integration", "Source citations"],
    bullets: [
      "Designed and built the RAG pipeline: retrieval, language model, then source and action links.",
      "Every answer is grounded in an index of public council pages plus service guides and FAQs from council staff, with source citations and action cards.",
      "Holds no personal data and has no live database connection.",
      "Obtained the service guides and FAQs from council staff and produced a large part of the presentation deck.",
    ],
    links: [{ label: "GitHub", href: "https://github.com/Synthetiq-HQ/hillingdon-assist-chatbot" }],
    visual: "rag-hillingdon",
  },
  {
    id: "edoctorsbd",
    name: "eDoctorsBD",
    subtitle: "Doctor booking and telehealth platform (demo)",
    oneLiner: "Full-stack booking platform with role-based dashboards",
    date: "September 2026",
    team: "Individual",
    tech: ["Next.js 14", "TypeScript", "Prisma", "PostgreSQL"],
    bullets: [
      "Full-stack booking platform for Bangladesh.",
      "Separate dashboards for patients, doctors and admins, with role-based authentication and geolocation search.",
      "An intake questionnaire for each specialisation flags urgent answers for a doctor to review, without diagnosing anyone.",
      "Sandboxed payment flow and an admin queue for verifying doctor credentials.",
    ],
    links: [{ label: "GitHub", href: "https://github.com/azwadtahmid/eDoctorsBD" }],
  },
  {
    id: "synthetiq-redact",
    name: "Synthetiq Redact",
    subtitle: "Local-first AI document redaction tool",
    oneLiner: "Local-first PII redaction, built in 8 hours, 1st place",
    date: "April 2026",
    team: "Team of four, 8-hour hackathon, 1st place",
    tech: ["Local models", "PII redaction", "Document routing"],
    bullets: [
      "A GDPR-compliant tool that redacts PII, extracts data and routes documents automatically, built in 8 hours.",
      "Every model runs locally with no cloud API, because the council brief said no resident data could leave the machine.",
      "My part: the main design decisions (including choosing a Grok model to sort documents), the demo and the presentation.",
    ],
    links: [{ label: "GitHub", href: "https://github.com/Synthetiq-HQ/synthetiq-redact" }],
    visual: "redact",
  },
  {
    id: "velmora-orders",
    name: "Velmora-Orders",
    subtitle: "JavaFX desktop e-commerce app",
    oneLiner: "JavaFX desktop app; I wrote the orders component",
    date: "July 2026",
    team: "Team of seven, Agile",
    tech: ["Java", "JavaFX", "FXML", "Scene Builder", "Maven", "SQLite", "Figma"],
    bullets: [
      "Made a JavaFX desktop app for a fictional smartphone brand in a seven-person Agile team, writing the orders component, including its SQL.",
      "Object-oriented Java features to return an item, track an item and filter orders by time.",
      "Designed the screens in Figma and built the interface with FXML and Scene Builder.",
      "Maven build and a SQLite database (inspected with DB Browser for SQLite) for products and orders.",
    ],
    links: [{ label: "GitHub", href: "https://github.com/azwadtahmid/Velmora-Orders" }],
  },
  {
    id: "pizza-co-voice-agent",
    name: "Pizza Co AI Voice Agent",
    subtitle: "Voice ordering demo for EFAI",
    oneLiner: "Retell AI voice agent wired to Google Sheets with n8n",
    date: "September 2026",
    team: "Individual",
    tech: ["Retell AI", "Google Sheets", "n8n"],
    bullets: [
      "Voice ordering agent for a pizza restaurant, built with Retell AI.",
      "The menu and answer data live in Google Sheets, connected to the agent with n8n workflows.",
      "Demo only, never used by the restaurant.",
    ],
    links: [],
  },
];

export const otherBuilds = [
  { text: "Brunel Blockchain Society website, awaiting Students' Union approval before going live.", href: "https://brunel-blockchain-society.pages.dev" },
  { text: "A website for my uncle, who is a police officer." },
  { text: "Built my own PC in Bangladesh and later built one for my cousin." },
];

export type TimelineItem = {
  id: string;
  date: string;
  badge?: "Current role" | "Ongoing";
  title: string;
  org: string;
  desc: string;
  kind: "role" | "work" | "education";
};

export const timeline: TimelineItem[] = [
  {
    id: "bbs",
    date: "August 2026 – Present",
    badge: "Current role",
    title: "Secretary",
    org: "Brunel Blockchain Society",
    desc: "Records, communications and events. Partnerships with Trademind, Encode and Superteam; freshers fair stall signed up 50 members.",
    kind: "role",
  },
  {
    id: "superteam",
    date: "October 2026 – Present",
    badge: "Current role",
    title: "Campus Ambassador",
    org: "Superteam UK",
    desc: "Promoting a London-based community for people building in frontier technology to students.",
    kind: "role",
  },
  {
    id: "brunel66",
    date: "September 2026 – Present",
    badge: "Ongoing",
    title: "Student Activities & Community Council",
    org: "Brunel 66",
    desc: "Joined by application the Union's main representative body (66 students across three councils).",
    kind: "role",
  },
  {
    id: "efai",
    date: "September 2026",
    title: "AI demo builder",
    org: "EFAI",
    desc: "Built the Pizza Co AI voice agent demo for an AI services company working with companies, restaurants and startups.",
    kind: "work",
  },
  {
    id: "hillingdon",
    date: "June 2026 – July 2026",
    title: "Digital Services Work Experience",
    org: "London Borough of Hillingdon",
    desc: "Prize for winning The Hillingdon Hackathon. Designed and built the RAG pipeline for Hillingdon Assist.",
    kind: "work",
  },
  {
    id: "ambassador",
    date: "May 2026 – August 2026",
    title: "Student Ambassador",
    org: "Brunel University London",
    desc: "Guided new students through registration and induction and helped with Student Centre administration.",
    kind: "role",
  },
  {
    id: "bsc",
    date: "January 2026 – 2029 (expected)",
    badge: "Ongoing",
    title: "BSc (Hons) Computer Science",
    org: "Brunel University London",
    desc: "Year 2, on track for a 2:1 or above. Logic and Computation (A*). The 12 month placement year is part of the degree.",
    kind: "education",
  },
  {
    id: "hsc",
    date: "SSC 2023, HSC 2025",
    title: "HSC (Science)",
    org: "Cantonment English School and College",
    desc: "GPA 5.00/5.00, 91.2% in Physics, Mathematics, Chemistry and Statistics. SSC (Science) GPA 5.00/5.00.",
    kind: "education",
  },
];

export const education = {
  bsc: {
    title: "BSc (Hons) Computer Science",
    org: "Brunel University London, Uxbridge",
    date: "January 2026 to 2029 (expected)",
    detail: "Year 2, currently on track for a 2:1 or above.",
    modules: [
      "Logic and Computation (A*)",
      "Information Systems and Organisations (A)",
      "Programming Applications (A)",
      "Data and Information (A)",
      "Introductory Programming (B+)",
      "Group Project (B)",
    ],
  },
  school: {
    org: "Cantonment English School and College, Chittagong, Bangladesh",
    date: "SSC 2023, HSC 2025",
    detail: [
      "HSC (Science): GPA 5.00/5.00, 91.2% (Physics, Mathematics, Chemistry, Statistics).",
      "SSC (Science): GPA 5.00/5.00.",
    ],
  },
};

export const achievements = [
  {
    rank: "01",
    place: "1st Place (Gold Winner)",
    event: "The Hillingdon Hackathon",
    meta: "Hillingdon Council x Brunel University London · 29 April 2026",
    detail: [
      "Took an open-ended council brief to a working prototype (Synthetiq Redact) in 8 hours as part of a team of four, and presented to council, industry and academic judges.",
      "Won sponsor prizes from Microsoft and ICS.AI and a work experience offer from Hillingdon Council.",
    ],
  },
  {
    rank: "02",
    place: "2nd Place",
    event: "Cantor8 “Build on Canton” Hackathon",
    meta: "Hosted by Cantor8 with the Oxford, Cambridge and Imperial blockchain societies, London · August 2026",
    detail: [
      "Part of the team that built Lattice Scan, a scanner that mirrors a Canton Network validator's contracts into SQLite and follows live ledger updates.",
      "Researched Daml and the Canton token standard for the team, ran the project's 83-test suite before the demo, and delivered most of the final presentation.",
    ],
  },
  {
    rank: "04",
    place: "4th Place",
    event: "CGS Business Summit",
    meta: "With Taylor's University Malaysia · 2024",
    detail: ["Developed and presented a business model with a team, and designed the team's presentation deck."],
  },
];

export const certifications = [
  { name: "Introduction to Generative AI", issuer: "Google", date: "May 2026" },
  { name: "Web Development Fundamentals", issuer: "IBM", date: "May 2026" },
  { name: "Getting Started with Generative AI", issuer: "IBM", date: "May 2026" },
];

export const leadership = [
  {
    title: "Secretary, Brunel Blockchain Society",
    meta: "Union of Brunel Students · August 2026 to present",
    detail: [
      "Our freshers fair stall signed up 50 members; the society now has 50+ members.",
      "Keep records, run communications, coordinate events and promote the Blockchain and Computer Science societies on Instagram and LinkedIn.",
      "Partnerships with Trademind, Encode and Superteam. Ran an October 2026 hackathon with HackerRank and Brunel CyberSoc, organised a Tangem hardware wallet workshop (November 2026) and the Brunel Genesis Hackathon with MLH and Google Gemini (December 2026).",
      "Stood for the role because blockchain is not taught at university, so societies are how blockchain organisations reach students.",
    ],
  },
  {
    title: "Treasurer, Computer Science Society and Secretary, Photography Society",
    meta: "Union of Brunel Students · 2026 to present",
    detail: ["Keep budgets and records across three committees with Microsoft Office and Teams."],
  },
  {
    title: "Member, Student Activities & Community Council, Brunel 66",
    meta: "Union of Brunel Students · September 2026 to present",
    detail: ["Joined by application the Union's main representative body (66 students across three councils)."],
  },
  {
    title: "Campus Ambassador, Superteam UK",
    meta: "October 2026 to present",
    detail: ["Promote Superteam UK, a London-based community for people building in frontier technology, to students."],
  },
  {
    title: "Student Ambassador, Brunel University London",
    meta: "May 2026 to August 2026",
    detail: ["Guided new students through registration and induction and helped with Student Centre administration."],
  },
];

export const beyondCode = [
  {
    key: "aviation",
    title: "Aircraft & aviation",
    text: "Have always been fascinated by aircraft. Wanted to be an aeronautical engineer when I was young, and would like to combine aviation and software one day.",
  },
  { key: "photo", title: "Photography", text: "Secretary of the Photography Society." },
  { key: "pc", title: "Building PCs", text: "Built my own PC in Bangladesh and later built one for my cousin." },
  { key: "move", title: "Chittagong → London", text: "Moved from Chittagong, Bangladesh to London in 2026." },
];
