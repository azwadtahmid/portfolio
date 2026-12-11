// Local, key-free portfolio assistant: BM25 retrieval with trigram fuzzy matching
// over a knowledge base generated from src/data/profile.ts. It only ever quotes the KB.
import {
  achievements,
  beyondCode,
  certifications,
  education,
  leadership,
  methods,
  otherBuilds,
  person,
  projects,
  skills,
} from "../data/profile.ts";

export type Chunk = { id: string; title: string; section: string; text: string; keywords?: string };
export type Source = { title: string; section: string; score: number };
export type Answer = { text: string; sources: Source[]; grounded: boolean };

const list = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);

export const chunks: Chunk[] = [
  { id: "about", section: "About", title: "About Azwad", text: person.about.join(" "), keywords: "who is azwad background bio introduce yourself summary tell me about" },
  {
    id: "placement",
    section: "About",
    title: "Placement search",
    text: "Azwad is looking for a 12 month placement from Summer 2027 in software engineering, AI or data. The 12 month placement year is a formal part of his degree at Brunel University London.",
    keywords: "hire hiring internship placement job available availability looking open to work year in industry",
  },
  {
    id: "contact",
    section: "Contact",
    title: "Contact details",
    text: `You can reach Azwad by email at ${person.email}, on LinkedIn (${person.linkedin.replace("https://www.", "")}) or on GitHub (${person.github.replace("https://", "")}).`,
    keywords: "contact email reach linkedin github get in touch message",
  },
  {
    id: "languages-strength",
    section: "Skills",
    title: "Strongest languages",
    text: "Java is Azwad's strongest language and Python is intermediate. He also uses TypeScript, JavaScript, C, SQL and HTML/CSS.",
    keywords: "best language strongest favourite programming proficient",
  },
  ...skills.map((g) => ({
    id: `skills-${g.title}`,
    section: "Skills",
    title: g.title,
    text: `${g.title}: ${list(g.items)}.`,
    keywords: "skills stack tech technologies tools know use",
  })),
  { id: "methods", section: "Skills", title: "Methods", text: `Methods and office: ${list(methods)}.`, keywords: "agile scrum teamwork" },
  {
    id: "ai-focus",
    section: "About",
    title: "AI focus",
    text: "Azwad builds RAG assistants, machine learning models and full-stack web apps. Long term he wants to work in AI, building models himself. His AI work includes MemChat (RAG notes assistant), Hillingdon Assist (RAG council assistant), the Premier League Match Predictor (Poisson goals model, random forest, XGBoost, Monte Carlo) and the Pizza Co AI voice agent demo.",
    keywords: "ai ai ai projects projects built build machine learning ml llm artificial intelligence models goals future career",
  },
  ...projects.map((p) => ({
    id: `project-${p.id}`,
    section: "Projects",
    title: p.name,
    text: `${p.name} (${p.subtitle}, ${p.date}, ${p.team}). ${p.bullets.join(" ")}${p.tech.length ? ` Tech stack: ${list(p.tech)}.` : ""}${
      p.links.length ? ` Links: ${p.links.map((l) => `${l.label} ${l.href.replace("https://", "")}`).join(", ")}.` : ""
    }`,
    keywords: `project build built ${p.id.replace(/-/g, " ")}`,
  })),
  {
    id: "projects-overview",
    section: "Projects",
    title: "All projects",
    text: `Azwad's featured projects are ${list(projects.map((p) => p.name))}.`,
    keywords: "projects portfolio work built what has he made list all",
  },
  {
    id: "other-builds",
    section: "Projects",
    title: "Other builds",
    text: `Other builds: ${otherBuilds.map((b) => b.text).join(" ")} The Brunel Blockchain Society website is at brunel-blockchain-society.pages.dev.`,
    keywords: "other builds website websites pc side",
  },
  {
    id: "edu-bsc",
    section: "Education",
    title: "BSc Computer Science",
    text: `${education.bsc.title}, ${education.bsc.org}, ${education.bsc.date}. ${education.bsc.detail} First year modules: ${list(education.bsc.modules)}.`,
    keywords: "education degree university study studies grades modules brunel",
  },
  {
    id: "edu-school",
    section: "Education",
    title: "School",
    text: `${education.school.org} (${education.school.date}). ${education.school.detail.join(" ")}`,
    keywords: "school college hsc ssc gpa bangladesh",
  },
  {
    id: "work-hillingdon",
    section: "Experience",
    title: "Digital Services Work Experience, London Borough of Hillingdon",
    text: "Digital Services Work Experience at the London Borough of Hillingdon, Civic Centre, Uxbridge, June 2026 to July 2026, offered as a prize for winning The Hillingdon Hackathon. Worked with the Service Design, Business Intelligence, Web & Digital Development and Project Delivery teams, and learned how public-sector technology balances resident data, accessibility and security. Built Hillingdon Assist with a team of four; Azwad designed and built its RAG pipeline, using service guides and FAQs supplied by council staff.",
    keywords: "experience work council job internship",
  },
  {
    id: "work-efai",
    section: "Experience",
    title: "AI demo builder, EFAI",
    text: "AI demo builder at EFAI in September 2026. EFAI is an AI services company working with companies, restaurants and startups. Azwad built the Pizza Co AI voice agent demo.",
    keywords: "experience work job efai",
  },
  ...achievements.map((a) => ({
    id: `ach-${a.rank}`,
    section: "Achievements",
    title: `${a.place}, ${a.event}`,
    text: `${a.place} at ${a.event} (${a.meta}). ${a.detail.join(" ")}`,
    keywords: "achievement award won win hackathon prize competition",
  })),
  {
    id: "certs",
    section: "Achievements",
    title: "Certifications",
    text: `Certifications: ${certifications.map((c) => `${c.name}, ${c.issuer} (${c.date})`).join("; ")}.`,
    keywords: "certification certificate course qualification",
  },
  ...leadership.map((l, i) => ({
    id: `lead-${i}`,
    section: "Leadership",
    title: l.title,
    text: `${l.title} (${l.meta}). ${l.detail.join(" ")}`,
    keywords: "leadership society role committee community volunteer",
  })),
  {
    id: "beyond",
    section: "Beyond code",
    title: "Beyond code",
    text: beyondCode.map((b) => `${b.title}: ${b.text}`).join(" "),
    keywords: "hobbies interests outside fun free time personal",
  },
];

// ---------- text processing ----------
const STOP = new Set(
  "a an the of to in on for and or is are was were be been do does did has have had his her he she it its at by with from about what which who whom whose how when where why can could would should tell me you your i my azwad azwads please any some that this there him they them we us whats hes".split(" "),
);
const SYN: Record<string, string> = {
  uni: "university", college: "school", cv: "about", resume: "about", ml: "machine", llms: "llm", rag: "retrieval",
  hackathons: "hackathon", projects: "project", skill: "skills", job: "work", jobs: "work", internship: "placement",
  intern: "placement", hire: "placement", hiring: "placement", football: "premier", soccer: "premier", prediction: "predictor",
  predict: "predictor", voice: "voice", phone: "contact", mail: "email", hobby: "hobbies", plane: "aircraft", planes: "aircraft",
  aviation: "aircraft", photo: "photography", photos: "photography", pc: "pcs", js: "javascript", ts: "typescript",
  db: "databases", database: "databases", vector: "qdrant", award: "achievement", accurate: "accuracy", performance: "accuracy", perform: "accuracy", score: "accuracy", results: "accuracy", awards: "achievement", won: "win",
};
const stem = (w: string) => w.replace(/(ing|ies|es|s|ed)$/u, (m) => (w.length > 5 ? (m === "ies" ? "y" : "") : m));
export function tokenize(s: string): string[] {
  return s
    .toLowerCase()
    .replace(/[’']/g, "")
    .split(/[^a-z0-9+#.]+/u)
    .map((t) => t.replace(/^\.+|\.+$/g, ""))
    .filter((t) => t && !STOP.has(t))
    .map((t) => stem(SYN[t] ?? t));
}
const trigrams = (w: string) => {
  const s = `  ${w} `;
  const out = new Set<string>();
  for (let i = 0; i < s.length - 2; i++) out.add(s.slice(i, i + 3));
  return out;
};
const sim = (a: string, b: string) => {
  const A = trigrams(a);
  const B = trigrams(b);
  let n = 0;
  A.forEach((g) => B.has(g) && n++);
  return n / (A.size + B.size - n);
};

// ---------- BM25 index ----------
const docs = chunks.map((c) => tokenize(`${c.title} ${c.title} ${c.text} ${c.keywords ?? ""}`));
const avgLen = docs.reduce((s, d) => s + d.length, 0) / docs.length;
const df = new Map<string, number>();
docs.forEach((d) => new Set(d).forEach((t) => df.set(t, (df.get(t) ?? 0) + 1)));
const vocab = [...df.keys()];
const idf = (t: string) => Math.log(1 + (chunks.length - (df.get(t) ?? 0) + 0.5) / ((df.get(t) ?? 0) + 0.5));

/** Map a query term onto the vocabulary, tolerating typos ("predicter", "hillingdn"). */
function expand(term: string): Array<[string, number]> {
  if (df.has(term)) return [[term, 1]];
  if (term.length < 4) return [];
  const hits = vocab.map((v) => [v, sim(term, v)] as [string, number]).filter(([, s]) => s >= 0.45);
  return hits.sort((a, b) => b[1] - a[1]).slice(0, 2);
}

// Generic verbs carry no topic, so they don't count towards query coverage.
const GENERIC = new Set("know use used using like favourite best good much many more explain describe show give list does did doe ha get".split(" "));

export function retrieve(query: string, k = 3) {
  const raw = tokenize(query);
  const topical = raw.filter((t) => !GENERIC.has(t));
  const coverage = topical.length ? topical.filter((t) => expand(t).length).length / topical.length : 1;
  const terms = raw.flatMap(expand);
  const k1 = 1.4;
  const b = 0.72;
  const scored = docs.map((d, i) => {
    let score = 0;
    for (const [t, w] of terms) {
      const tf = d.filter((x) => x === t).length;
      if (!tf) continue;
      score += w * idf(t) * ((tf * (k1 + 1)) / (tf + k1 * (1 - b + (b * d.length) / avgLen)));
    }
    // Entity boost: the question names this chunk's subject (e.g. "MemChat", "Hillingdon Assist").
    const name = tokenize(chunks[i].title).filter((t) => t.length > 3);
    if (name.length && name.every((t) => raw.includes(t) || terms.some(([x]) => x === t))) score *= 2.5;
    return { chunk: chunks[i], score };
  });
  return { coverage, hits: scored.filter((s) => s.score > 0).sort((a, b) => b.score - a.score).slice(0, k) };
}

/** Sentence-level re-ranking: keep the lead sentence plus the two that best match the query. */
function focus(text: string, terms: Set<string>): string {
  const sents = text.split(/(?<=[.!?])\s+(?=[A-Z0-9"“])/u);
  if (sents.length <= 3) return text;
  // Terms already in the lead sentence (usually the project's name) say nothing about which detail was asked for.
  const lead = new Set(tokenize(sents[0]));
  const ask = new Set([...terms].filter((t) => !lead.has(t)));
  const scored = sents.slice(1).map((s, i) => ({ i: i + 1, score: tokenize(s).filter((t) => ask.has(t)).reduce((a, t) => a + idf(t), 0) }));
  const best = scored.filter((x) => x.score > 0).sort((a, b) => b.score - a.score).slice(0, 2);
  const keep = best.length ? [0, ...best.map((b) => b.i).sort((a, b) => a - b)] : [0, 1, 2];
  return keep.map((i) => sents[i]).join(" ");
}

const FALLBACK = `I don't have that in Azwad's profile, so I won't guess. You can ask him directly at ${person.email}.`;

export function answer(query: string): Answer {
  const q = query.trim().toLowerCase();
  if (!q) return { text: "Ask me about Azwad's projects, skills, experience or achievements.", sources: [], grounded: false };
  if (/^(hi|hey|hello|yo|hiya|good (morning|afternoon|evening))\b[!. ]*$/u.test(q))
    return { text: "Hi! I'm Azwad's portfolio assistant. What would you like to know about his work?", sources: [], grounded: false };
  if (/\b(phone|mobile|address|salary|religion|girlfriend|married|how old)\b/u.test(q))
    return { text: `That isn't something Azwad shares on his portfolio. For anything else, email ${person.email}.`, sources: [], grounded: false };

  // Intent: a broad question about AI work maps straight to the AI overview.
  const ai = /\b(ai|ml|machine learning|llm)\b/u.test(q) && /\bprojects?\b|\bbuil(t|d)\b/u.test(q) && !projects.some((p) => q.includes(p.name.toLowerCase()));
  if (ai) {
    const c = chunks.find((x) => x.id === "ai-focus")!;
    return { text: c.text, grounded: true, sources: [{ title: c.title, section: c.section, score: 1 }] };
  }
  const { hits, coverage } = retrieve(query);
  if (!hits.length || hits[0].score < 1.6 || coverage < 0.6) return { text: FALLBACK, sources: [], grounded: false };

  const top = hits[0];
  const terms = new Set(tokenize(query).flatMap(expand).map(([t]) => t));
  // Include a second chunk only when it is close in relevance and from the same section.
  const second = hits[1] && hits[1].score > top.score * 0.82 && hits[1].chunk.section === top.chunk.section ? hits[1] : undefined;
  const text = [top, second]
    .filter((h): h is NonNullable<typeof h> => !!h)
    .map((h) => focus(h.chunk.text, terms))
    .join("\n\n");
  const max = top.score;
  return {
    text,
    grounded: true,
    sources: hits.map((h) => ({ title: h.chunk.title, section: h.chunk.section, score: Math.round((h.score / max) * 100) / 100 })),
  };
}

export const suggestions = [
  "What AI projects has he built?",
  "How accurate is the match predictor?",
  "Tell me about the hackathon wins",
  "Is he looking for a placement?",
];
