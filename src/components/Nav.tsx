import { AnimatePresence, motion, useMotionValueEvent, useScroll, useVelocity } from "framer-motion";
import { useEffect, useRef, useState } from "react";

const LINKS = [
  ["About", "#about"],
  ["Skills", "#skills"],
  ["Projects", "#projects"],
  ["Experience", "#experience"],
  ["Contact", "#contact"],
] as const;

export function Nav({ hidden }: { hidden: boolean }) {
  const [open, setOpen] = useState(false);
  const [fast, setFast] = useState(false);
  const idle = useRef<number | undefined>(undefined);
  const btn = useRef<HTMLButtonElement>(null);
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);

  // While scrolling quickly the name tips onto its side and the pill tightens, like the reference.
  useMotionValueEvent(velocity, "change", (v) => {
    if (Math.abs(v) > 700) setFast(true);
    window.clearTimeout(idle.current);
    idle.current = window.setTimeout(() => setFast(false), 220);
  });

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        btn.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <motion.header
      className="fixed left-1/2 top-4 z-50 -translate-x-1/2"
      initial={false}
      animate={{ opacity: hidden ? 0 : 1, y: hidden ? -20 : 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      style={{ pointerEvents: hidden ? "none" : "auto" }}
    >
      <nav aria-label="Primary">
        <motion.div
          className="flex h-[52px] items-center justify-between rounded-[13px] bg-[#1d1c1c]/90 pl-3 pr-[7px] shadow-[0_10px_40px_rgba(0,0,0,0.35)] backdrop-blur-md"
          animate={{ width: fast ? 236 : 300 }}
          transition={{ type: "spring", stiffness: 380, damping: 30 }}
        >
          <a href="#top" className="relative grid h-[38px] w-[56px] place-items-center text-[16px] font-bold tracking-tight" aria-label="Azwad, back to top">
            {/* Tips onto its side while scrolling fast; scaled so it always fits inside the pill. */}
            <motion.span
              className="block origin-center whitespace-nowrap"
              animate={{ rotate: fast ? 90 : 0, scale: fast ? 0.62 : 1, x: fast ? -14 : 0 }}
              transition={{ type: "spring", stiffness: 320, damping: 24 }}
            >
              Azwad
            </motion.span>
          </a>
          <div className="flex items-center gap-4">
            <span className="relative flex h-2 w-2" aria-hidden>
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#e8e6e3] opacity-40 motion-reduce:animate-none" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#e8e6e3]" />
            </span>
            <button
              ref={btn}
              type="button"
              aria-expanded={open}
              aria-controls="site-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((o) => !o)}
              className="grid h-[38px] w-[42px] place-items-center rounded-[9px] bg-ink text-[#121212] transition-transform hover:scale-[1.04] active:scale-95"
            >
              <motion.svg width="18" height="18" viewBox="0 0 18 18" animate={{ rotate: open ? 90 : 0 }} aria-hidden>
                {open ? (
                  <path d="M4 4l10 10M14 4 4 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                ) : (
                  <g fill="currentColor">
                    <circle cx="3.5" cy="9" r="1.7" />
                    <circle cx="9" cy="9" r="1.7" />
                    <circle cx="14.5" cy="9" r="1.7" />
                  </g>
                )}
              </motion.svg>
            </button>
          </div>
        </motion.div>
        <AnimatePresence>
          {open && (
            <motion.ul
              id="site-menu"
              initial={{ opacity: 0, y: -8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.97 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="mt-2 origin-top overflow-hidden rounded-[13px] bg-[#1d1c1c]/95 p-2 shadow-[0_20px_60px_rgba(0,0,0,0.5)] backdrop-blur-md"
            >
              {LINKS.map(([label, href], i) => (
                <motion.li key={href} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.03 * i }}>
                  <a
                    href={href}
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-between rounded-[9px] px-4 py-3 text-[17px] font-medium text-ink transition-colors hover:bg-[#2a2929]"
                  >
                    {label}
                    <span className="font-mono text-[11px] text-grey">0{i + 1}</span>
                  </a>
                </motion.li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>
      </nav>
    </motion.header>
  );
}
