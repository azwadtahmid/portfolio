import { motion } from "framer-motion";
import { otherBuilds } from "../data/profile";
import { ModelBench, RagPipeline, RedactDemo, SYSTEM_DURATION } from "../remotion/compositions/Systems";
import { VECTOR_DURATION, VectorSpace } from "../remotion/compositions/ThreeScenes";
import { ArrowIcon } from "./icons";
import { SplitHeading } from "./motion";
import { SitePlayer } from "./SitePlayer";

const ease = [0.16, 1, 0.3, 1] as const;

const SYSTEMS = [
  {
    k: "bench",
    title: "Predicting football with statistics",
    text: "A Poisson goals model, benchmarked against random forest, XGBoost, the home team and the bookmaker, then simulated 10,000 times.",
    el: <SitePlayer component={ModelBench} durationInFrames={SYSTEM_DURATION} mode={{ kind: "scroll", start: 0.95, end: 0.55 }} height={(w) => (w < 760 ? 840 : 600)} label="Model benchmark animation" />,
  },
  {
    k: "vectors",
    title: "Searching by meaning, in 3D",
    text: "MemChat turns notes and questions into vectors. Qdrant finds the nearest notes, scoped to the user's own ID, and Groq answers from them.",
    el: <SitePlayer component={VectorSpace} durationInFrames={VECTOR_DURATION} mode={{ kind: "scroll", start: 0.95, end: 0.5 }} height={(w) => (w < 700 ? 520 : 560)} label="3D vector search animation" />,
  },
  {
    k: "rag",
    title: "Retrieval that cites its sources",
    text: "MemChat searches notes by meaning in Qdrant, answers with a Groq model and names the note it used. Every query is scoped to the user.",
    el: (
      <SitePlayer
        component={RagPipeline}
        inputProps={{ variant: "memchat" }}
        durationInFrames={SYSTEM_DURATION}
        mode={{ kind: "scroll", start: 0.95, end: 0.55 }}
        height={(w) => (w < 700 ? 5 * 126 + 160 : 440)}
        label="RAG pipeline animation"
      />
    ),
  },
  {
    k: "redact",
    title: "Private by design",
    text: "Synthetiq Redact keeps every model on the machine. My part: the main design decisions, the demo and the presentation.",
    el: <SitePlayer component={RedactDemo} durationInFrames={SYSTEM_DURATION} mode={{ kind: "scroll", start: 0.95, end: 0.55 }} height={(w) => (w < 700 ? 600 : 440)} label="Redaction animation" />,
  },
];

export function Builds() {
  return (
    <section id="builds" className="grain scroll-mt-20 py-24 sm:py-28" aria-labelledby="builds-title">
      <div className="wrap">
        <div className="flex items-start justify-between gap-6">
          <SplitHeading id="builds-title" lines={["Under the hood."]} className="text-[44px] font-medium leading-[1] tracking-[-0.035em] sm:text-[66px]" />
          <p className="mt-2 max-w-[200px] text-[15px] leading-[1.6] text-grey sm:mt-7">How the AI builds work, step by step.</p>
        </div>
        <div className="mt-16 space-y-20">
          {SYSTEMS.map((s, i) => (
            <div key={s.k} className="grid items-start gap-8 lg:grid-cols-[280px_1fr] lg:gap-12">
              <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, ease }} className="lg:sticky lg:top-28">
                <p className="font-mono text-[12px] text-grey">0{i + 1}</p>
                <h3 className="mt-3 text-[26px] font-medium leading-[1.15] tracking-[-0.02em]">{s.title}</h3>
                <p className="mt-4 text-[14.5px] leading-[1.65] text-grey">{s.text}</p>
              </motion.div>
              <div className="overflow-hidden rounded-[16px] border border-[#262424]">{s.el}</div>
            </div>
          ))}
        </div>
        <div className="mt-20 border-t border-line pt-8">
          <h3 className="font-mono text-[12px] uppercase tracking-wider text-grey">Other builds</h3>
          <ul className="mt-5 grid gap-4 md:grid-cols-3">
            {otherBuilds.map((b) => (
              <li key={b.text} className="text-[15px] leading-[1.6] text-[#cfccc9]">
                {b.text}
                {b.href && (
                  <a href={b.href} target="_blank" rel="noreferrer" className="link-u ml-1 inline-flex items-center gap-1 text-ink">
                    brunel-blockchain-society.pages.dev <ArrowIcon size={10} />
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
