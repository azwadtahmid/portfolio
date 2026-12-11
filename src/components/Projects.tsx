import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { person, projects, type Project } from "../data/profile";
import { RagPipeline, ModelBench, RedactDemo, SYSTEM_DURATION } from "../remotion/compositions/Systems";
import { ArrowIcon } from "./icons";
import { SplitHeading, Tilt } from "./motion";
import { SitePlayer } from "./SitePlayer";

const ease = [0.16, 1, 0.3, 1] as const;

function Folder({ p, onOpen, index }: { p: Project; onOpen: () => void; index: number }) {
  const primary = p.links[0];
  return (
    <motion.li
      className="list-none"
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, delay: (index % 4) * 0.08, ease }}
    >
      <Tilt>
      <motion.button
        type="button"
        onClick={onOpen}
        initial="rest"
        animate="rest"
        whileHover="open"
        whileFocus="open"
        aria-label={`Open the ${p.name} case study`}
        className="group relative block aspect-[1.3] w-full text-left [perspective:900px]"
      >
        {/* back of the folder with its tab */}
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 260 200" preserveAspectRatio="none" aria-hidden>
          <path d="M8 26 Q8 16 18 16 H78 Q86 16 90 22 L96 30 H242 Q252 30 252 40 V192 H8 Z" fill="#232222" stroke="#343232" />
        </svg>
        {/* sheets that slide out */}
        <motion.div
          variants={{ rest: { y: 18, rotate: -3 }, open: { y: -26, rotate: -6 } }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
          className="absolute left-[9%] top-[17%] h-[58%] w-[70%] rounded-md border border-[#3a3838] bg-[#1b1a1a]"
        >
          <div className="m-3 h-1.5 w-1/3 rounded bg-[#3a3838]" />
          <div className="mx-3 h-1.5 w-1/2 rounded bg-[#2e2c2c]" />
        </motion.div>
        <motion.div
          variants={{ rest: { y: 24, rotate: 2 }, open: { y: -44, rotate: 5 } }}
          transition={{ type: "spring", stiffness: 240, damping: 18, delay: 0.03 }}
          className="absolute right-[8%] top-[15%] h-[60%] w-[64%] rounded-md bg-paper p-3 shadow-[0_10px_30px_rgba(0,0,0,0.4)]"
        >
          <div className="font-mono text-[9px] uppercase tracking-wider text-[#555]">{p.date}</div>
          <div className="mt-1 text-[13px] font-bold leading-tight text-[#111]">{p.name}</div>
          <div className="mt-2 space-y-1.5">
            <div className="h-1 w-[90%] rounded bg-[#d4d2cf]" />
            <div className="h-1 w-[70%] rounded bg-[#d4d2cf]" />
            <div className="h-1 w-[80%] rounded bg-[#d4d2cf]" />
          </div>
        </motion.div>
        {/* front flap */}
        <motion.div
          variants={{ rest: { rotateX: 0 }, open: { rotateX: -16 } }}
          transition={{ type: "spring", stiffness: 220, damping: 20 }}
          style={{ transformOrigin: "50% 100%" }}
          className="absolute inset-x-0 bottom-0 flex h-[66%] overflow-hidden items-end justify-between gap-3 rounded-[14px] border border-[#3a3838] bg-[#262525]/90 p-5 shadow-[0_-10px_30px_rgba(0,0,0,0.35)] backdrop-blur-md"
        >
          <span className="pointer-events-none absolute -right-6 -top-10 h-24 w-24 rounded-full bg-white/10 opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100" />
          <span className="text-[19px] font-bold leading-[1.15] tracking-tight text-ink">{p.name}</span>
          <span className="grid h-8 w-8 flex-none place-items-center rounded-[7px] bg-ink text-[#111] transition-transform duration-300 group-hover:rotate-45">
            <ArrowIcon />
          </span>
        </motion.div>
      </motion.button>
      </Tilt>
      <div className="mt-4 flex items-start justify-between gap-3 text-[13px]">
        <span className="text-grey">{p.oneLiner}</span>
        {primary ? (
          <a href={primary.href} target="_blank" rel="noreferrer" className="link-u inline-flex flex-none items-center gap-1.5 font-medium text-ink">
            View project <ArrowIcon size={10} />
            <span className="sr-only"> {p.name} ({primary.label}, opens in a new tab)</span>
          </a>
        ) : (
          <button type="button" onClick={onOpen} className="link-u inline-flex flex-none items-center gap-1.5 font-medium text-ink">
            Read case study <ArrowIcon size={10} />
          </button>
        )}
      </div>
    </motion.li>
  );
}

function Visual({ p }: { p: Project }) {
  if (!p.visual) return null;
  const n = p.visual === "rag-hillingdon" ? 4 : 5;
  if (p.visual === "predictor")
    return <SitePlayer component={ModelBench} durationInFrames={SYSTEM_DURATION} mode={{ kind: "autoplay" }} height={(w) => (w < 760 ? 840 : 600)} label="Animated model benchmark" className="overflow-hidden rounded-xl" />;
  if (p.visual === "redact")
    return <SitePlayer component={RedactDemo} durationInFrames={SYSTEM_DURATION} mode={{ kind: "autoplay" }} height={(w) => (w < 700 ? 600 : 440)} label="Animated redaction demo" className="overflow-hidden rounded-xl" />;
  return (
    <SitePlayer
      component={RagPipeline}
      inputProps={{ variant: p.visual === "rag-memchat" ? "memchat" : "hillingdon" }}
      durationInFrames={SYSTEM_DURATION}
      mode={{ kind: "autoplay" }}
      height={(w) => (w < 700 ? n * 126 + 160 : 440)}
      label="Animated RAG pipeline"
      className="overflow-hidden rounded-xl"
    />
  );
}

function CaseStudy({ p, onClose }: { p: Project; onClose: () => void }) {
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    close.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <motion.div className="fixed inset-0 z-[70] flex justify-end" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <button type="button" aria-label="Close case study" className="absolute inset-0 cursor-default bg-black/60 backdrop-blur-sm" onClick={onClose} tabIndex={-1} />
      <motion.article
        role="dialog"
        aria-modal="true"
        aria-labelledby="case-title"
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ duration: 0.6, ease }}
        className="grain relative h-full w-full max-w-[880px] overflow-y-auto bg-bg px-5 pb-16 pt-6 sm:px-10"
      >
        <div className="sticky top-0 z-10 -mx-5 mb-6 flex items-center justify-between bg-bg/90 px-5 py-3 backdrop-blur sm:-mx-10 sm:px-10">
          <span className="font-mono text-[12px] uppercase tracking-wider text-grey">Case study</span>
          <button ref={close} type="button" onClick={onClose} className="grid h-10 w-10 place-items-center rounded-[9px] bg-ink text-[#111]" aria-label="Close case study">
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
              <path d="M3 3l10 10M13 3 3 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        <p className="font-mono text-[12px] text-grey">
          {p.date} · {p.team}
        </p>
        <h3 id="case-title" className="mt-3 text-[40px] font-medium leading-[1.02] tracking-[-0.035em] sm:text-[60px]">
          {p.name}
        </h3>
        <p className="mt-3 text-[19px] text-[#bdbab7]">{p.subtitle}</p>
        <div className="mt-8">
          <Visual p={p} />
        </div>
        <ul className="mt-10 space-y-4">
          {p.bullets.map((b) => (
            <li key={b} className="flex gap-4 border-t border-line pt-4 text-[16px] leading-[1.65] text-[#cfccc9]">
              <span className="mt-[9px] h-1.5 w-1.5 flex-none rounded-full bg-ink" aria-hidden />
              {b}
            </li>
          ))}
        </ul>
        <h4 className="mt-10 font-mono text-[12px] uppercase tracking-wider text-grey">Stack</h4>
        <ul className="mt-3 flex flex-wrap gap-2">
          {p.tech.map((t) => (
            <li key={t} className="rounded bg-[#272626] px-3.5 py-2 text-[14px] shadow-[inset_0_0_0_1px_#333131]">
              {t}
            </li>
          ))}
        </ul>
        {p.links.length > 0 && (
          <div className="mt-10 flex flex-wrap gap-3">
            {p.links.map((l, i) => (
              <a
                key={l.href}
                href={l.href}
                target="_blank"
                rel="noreferrer"
                className={`inline-flex items-center gap-2.5 rounded-[7px] px-4 py-3 text-[15px] font-medium transition-colors ${
                  i === 0 ? "bg-ink text-[#111] hover:bg-white" : "text-ink shadow-[inset_0_0_0_1px_#3a3838] hover:bg-[#232222]"
                }`}
              >
                {l.label} <ArrowIcon />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            ))}
          </div>
        )}
      </motion.article>
    </motion.div>
  );
}

export function Projects() {
  const [open, setOpen] = useState<Project | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const show = (p: Project) => {
    opener.current = document.activeElement as HTMLElement;
    setOpen(p);
  };
  const hide = () => {
    setOpen(null);
    opener.current?.focus();
  };
  return (
    <section id="projects" className="grain scroll-mt-20 py-24 sm:py-32" aria-labelledby="projects-title">
      <div className="wrap">
        <div className="flex items-end justify-between gap-6">
          <SplitHeading id="projects-title" lines={["Featured", "Projects"]} className="text-[44px] font-medium leading-[1] tracking-[-0.035em] sm:text-[66px]" />
          <a href={person.github} target="_blank" rel="noreferrer" className="mb-2 inline-flex items-center gap-2.5 text-[14px] text-[#cfccc9] hover:text-ink">
            GitHub
            <span className="grid h-6 w-6 place-items-center rounded-[5px] shadow-[inset_0_0_0_1px_#3a3838]">
              <ArrowIcon size={10} />
            </span>
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </div>
        <p className="mt-8 max-w-[440px] text-[15.5px] leading-[1.65] text-grey">Independent projects and team builds. Open a folder to explore a project.</p>
        <ul className="mt-16 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {projects.map((p, i) => (
            <Folder key={p.id} p={p} index={i} onOpen={() => show(p)} />
          ))}
        </ul>
      </div>
      {createPortal(<AnimatePresence>{open && <CaseStudy key={open.id} p={open} onClose={hide} />}</AnimatePresence>, document.body)}
    </section>
  );
}
