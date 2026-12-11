import { person } from "../data/profile";
import { CROWD_DURATION, crowdHeight, FooterCrowd } from "../remotion/compositions/FooterCrowd";
import { motion } from "framer-motion";
import { ArrowIcon, UpIcon } from "./icons";
import { SplitHeading } from "./motion";
import { SitePlayer } from "./SitePlayer";

const EXPLORE = [
  ["About", "#about"],
  ["Skills", "#skills"],
  ["Projects", "#projects"],
  ["Experience", "#experience"],
  ["Builds", "#builds"],
  ["Contact", "#contact"],
] as const;

export function Footer({ dim }: { dim: boolean }) {
  return (
    <footer className="bg-deep" aria-label="Footer">
      <div className="wrap grid gap-10 pb-8 pt-16 md:grid-cols-[1fr_1.3fr_1fr]">
        <div>
          <p className="text-[26px] font-bold tracking-tight">Azwad.</p>
          <p className="mt-3 text-[13.5px] leading-[1.6] text-grey">
            CS student
            <br />
            AI & full-stack
          </p>
        </div>
        <nav aria-label="Explore">
          <p className="text-[13px] text-grey">Explore</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {EXPLORE.map(([l, h], i) => (
              <motion.li key={h} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05, duration: 0.5 }}>
                <a href={h} className="inline-block rounded-full px-3.5 py-1.5 text-[14px] text-[#e7e5e3] shadow-[inset_0_0_0_1px_#2e2c2c] transition-colors hover:bg-ink hover:text-[#111]">
                  {l}
                </a>
              </motion.li>
            ))}
          </ul>
        </nav>
        <div>
          <p className="text-[13px] text-grey">Get in touch</p>
          <a href={`mailto:${person.email}`} className="link-u mt-4 inline-flex items-center gap-2 text-[14.5px]">
            {person.email} <ArrowIcon size={10} />
          </a>
          <div className="mt-3 flex gap-5 text-[14px]">
            <a href={person.linkedin} target="_blank" rel="noreferrer" className="link-u inline-flex items-center gap-1.5">
              LinkedIn <ArrowIcon size={10} />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
            <a href={person.github} target="_blank" rel="noreferrer" className="link-u inline-flex items-center gap-1.5">
              GitHub <ArrowIcon size={10} />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </div>
          <p className="mt-4 text-[12px] text-dim">© 2026 Azwad Tahmid</p>
        </div>
      </div>
      <div className="wrap flex items-end justify-between gap-6 pb-6">
        <SplitHeading lines={["See you around."]} className="text-[34px] font-medium tracking-[-0.03em] sm:text-[44px]" />
        <a href="#top" className="mb-2 inline-flex flex-none items-center gap-2 text-[13px] text-[#cfccc9] hover:text-ink">
          Back to top <UpIcon />
        </a>
      </div>
      <div className="transition-[filter] duration-700" style={{ filter: dim ? "brightness(0.68) contrast(0.9)" : "none" }}>
        <SitePlayer component={FooterCrowd} durationInFrames={CROWD_DURATION} mode={{ kind: "loop" }} height={crowdHeight} label="Footer illustration" />
      </div>
      <p className="wrap py-4 text-[11.5px] text-dim">Azwad Tahmid · {person.tagline} · London</p>
    </footer>
  );
}
