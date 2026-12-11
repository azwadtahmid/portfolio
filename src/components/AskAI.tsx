import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { answer, suggestions, type Source } from "../ai/assistant";
import { AskSplash, SPLASH_DURATION } from "../remotion/compositions/AskSplash";
import { ChatIcon } from "./icons";
import { SitePlayer } from "./SitePlayer";
import { useReducedMotion } from "../hooks/useReducedMotion";

type Msg = { role: "user" | "assistant"; text: string; shown: number; sources?: Source[]; at?: number };

const GREETING = "Hi! I'm Azwad's portfolio assistant. What would you like to know about his work?";

export function AskAI({ open, setOpen }: { open: boolean; setOpen: (o: boolean) => void }) {
  const [splashDone, setSplashDone] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([{ role: "assistant", text: GREETING, shown: GREETING.length }]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const reduced = useReducedMotion();
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);

  const streaming = msgs.some((m) => m.shown < m.text.length);

  // Typewriter streaming, time-based so every answer finishes in ~1.4 s even when the page is busy.
  useEffect(() => {
    if (!streaming) return;
    const id = window.setInterval(
      () =>
        setMsgs((ms) =>
          ms.map((m) =>
            m.shown < m.text.length
              ? { ...m, shown: reduced ? m.text.length : Math.min(m.text.length, Math.max(m.shown + 1, Math.ceil(((performance.now() - (m.at ?? 0)) / 1400) * m.text.length))) }
              : m,
          ),
        ),
      24,
    );
    return () => window.clearInterval(id);
  }, [streaming, reduced]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [msgs, thinking]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        launcher.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  useEffect(() => {
    if (open && splashDone) inputRef.current?.focus();
  }, [open, splashDone]);

  const ask = (q: string) => {
    const query = q.trim();
    if (!query || thinking) return;
    setInput("");
    // A new question finishes any answer still streaming.
    setMsgs((ms) => [...ms.map((m) => ({ ...m, shown: m.text.length })), { role: "user", text: query, shown: query.length }]);
    setThinking(true);
    // A short pause while the local retriever "searches", so the trace reads naturally.
    window.setTimeout(() => {
      const a = answer(query);
      setThinking(false);
      setMsgs((ms) => [...ms, { role: "assistant", text: a.text, shown: 0, sources: a.sources, at: performance.now() }]);
    }, reduced ? 0 : 420);
  };

  return (
    <>
      <motion.button
        ref={launcher}
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls="ask-ai"
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.96 }}
        className="fixed bottom-5 right-5 z-[60] inline-flex h-12 items-center gap-2.5 rounded-[12px] bg-ink px-4 text-[14px] font-medium text-[#141414] shadow-[0_10px_30px_rgba(0,0,0,0.35)]"
      >
        <ChatIcon /> {open ? "Close" : "Ask AI"}
      </motion.button>
      <AnimatePresence onExitComplete={() => setSplashDone(false)}>
        {open && (
          <motion.div
            id="ask-ai"
            role="dialog"
            aria-label="Azwad's AI Assistant"
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-x-3 bottom-20 top-3 z-[60] flex origin-bottom-right flex-col overflow-hidden rounded-[18px] border border-[#2e2c2c] bg-[#141313] shadow-[0_30px_80px_rgba(0,0,0,0.6)] sm:inset-x-auto sm:right-5 sm:top-auto sm:h-[min(640px,calc(100vh-110px))] sm:w-[400px]"
          >
            <header className="flex items-center gap-3 border-b border-[#262424] px-4 py-3.5">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-ink text-[14px] font-bold text-[#111]" aria-hidden>
                A.
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="text-[15px] font-bold leading-tight">Azwad's AI Assistant</h2>
                <p className="text-[12px] text-grey">Projects, skills & experience</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  launcher.current?.focus();
                }}
                className="grid h-9 w-9 place-items-center rounded-lg text-[#cfccc9] hover:bg-[#232222]"
                aria-label="Close assistant"
              >
                <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
                  <path d="M2 2l10 10M12 2 2 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </button>
            </header>

            {!splashDone ? (
              <div className="relative flex-1">
                <SitePlayer
                  component={AskSplash}
                  durationInFrames={SPLASH_DURATION}
                  mode={{ kind: "autoplay" }}
                  height={() => 460}
                  onEnded={() => setSplashDone(true)}
                  className="absolute inset-0"
                />
                <button type="button" onClick={() => setSplashDone(true)} className="absolute bottom-3 right-3 rounded-md px-2 py-1 text-[12px] text-grey hover:text-ink">
                  Skip
                </button>
              </div>
            ) : (
              <div ref={listRef} className="no-scrollbar flex-1 space-y-5 overflow-y-auto px-4 py-5" aria-live="polite">
                {msgs.map((m, i) =>
                  m.role === "user" ? (
                    <div key={i} className="flex justify-end">
                      <p className="max-w-[80%] rounded-[12px] bg-ink px-3.5 py-2.5 text-[14px] text-[#141414]">{m.text}</p>
                    </div>
                  ) : (
                    <div key={i}>
                      <p className="mb-1.5 text-[12px] font-bold text-[#cfccc9]">Azwad's assistant</p>
                      <p className="whitespace-pre-line text-[14px] leading-[1.6] text-[#e7e5e3]">
                        {m.text.slice(0, m.shown)}
                        {m.shown < m.text.length && <span className="ml-0.5 inline-block h-3.5 w-1.5 translate-y-0.5 bg-ink" aria-hidden />}
                      </p>
                      {m.sources && m.sources.length > 0 && m.shown >= m.text.length && (
                        <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="mt-3">
                          <p className="font-mono text-[10.5px] uppercase tracking-wider text-dim">Retrieved from profile</p>
                          <ul className="mt-1.5 flex flex-wrap gap-1.5">
                            {m.sources.map((s) => (
                              <li key={s.title} className="rounded border border-[#2e2c2c] px-2 py-1 font-mono text-[10.5px] text-[#bdbab7]">
                                {s.title} · {s.score.toFixed(2)}
                              </li>
                            ))}
                          </ul>
                        </motion.div>
                      )}
                      {i === 0 && (
                        <ul className="mt-4 flex flex-wrap gap-2" aria-label="Suggested questions">
                          {suggestions.map((s) => (
                            <li key={s}>
                              <button
                                type="button"
                                onClick={() => ask(s)}
                                className="rounded-full border border-[#353333] px-3 py-1.5 text-left text-[12.5px] text-[#d8d5d2] transition-colors hover:border-ink hover:bg-ink hover:text-[#111]"
                              >
                                {s}
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ),
                )}
                {thinking && (
                  <p className="flex items-center gap-2 font-mono text-[12px] text-grey">
                    <span className="flex gap-1" aria-hidden>
                      {[0, 1, 2].map((d) => (
                        <motion.span key={d} className="h-1.5 w-1.5 rounded-full bg-grey" animate={{ opacity: [0.2, 1, 0.2] }} transition={{ repeat: Infinity, duration: 0.9, delay: d * 0.15 }} />
                      ))}
                    </span>
                    searching profile…
                  </p>
                )}
              </div>
            )}

            <form
              className="border-t border-[#262424] p-3"
              onSubmit={(e) => {
                e.preventDefault();
                ask(input);
              }}
            >
              <div className="flex items-center gap-2 rounded-[12px] bg-[#1e1d1d] pl-4 pr-1.5 focus-within:ring-1 focus-within:ring-ink">
                <label htmlFor="ask-input" className="sr-only">
                  Ask about Azwad
                </label>
                <input
                  id="ask-input"
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about Azwad..."
                  autoComplete="off"
                  maxLength={300}
                  disabled={!splashDone}
                  className="h-11 flex-1 bg-transparent text-[14px] text-ink placeholder:text-[#6f6c6a] focus:outline-none focus-visible:outline-none"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || thinking}
                  className="grid h-8 w-8 place-items-center rounded-full bg-ink text-[#111] transition-opacity disabled:opacity-30"
                  aria-label="Send question"
                >
                  <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
                    <path d="M7 12V2M3 6l4-4 4 4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>
              <p className="mt-2 text-center text-[11px] text-dim">Runs locally on Azwad's profile. No API, no guessing.</p>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
