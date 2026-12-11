import { useCallback, useEffect, useMemo, useState } from "react";
import { AskAI } from "./components/AskAI";
import { Builds } from "./components/Builds";
import { Contact } from "./components/Contact";
import { Footer } from "./components/Footer";
import { Nav } from "./components/Nav";
import { Projects } from "./components/Projects";
import { SitePlayer } from "./components/SitePlayer";
import { Achievements, ACHIEVEMENTS_DURATION } from "./remotion/compositions/Achievements";
import { Hero, HERO_DURATION } from "./remotion/compositions/Hero";
import { Intro, INTRO_DURATION } from "./remotion/compositions/Intro";
import { TECH_DURATION, TechStack } from "./remotion/compositions/TechStack";
import { FIELD_DURATION, NeuralField } from "./remotion/compositions/ThreeScenes";
import { Timeline, TIMELINE_DURATION } from "./remotion/compositions/Timeline";

export default function App() {
  const [introDone, setIntroDone] = useState(() => location.hash.length > 1);
  const [chatOpen, setChatOpen] = useState(false);
  const [vh] = useState(() => window.innerHeight);

  const finishIntro = useCallback(() => setIntroDone(true), []);

  // Lock scrolling while the intro plays; any key or click skips it.
  useEffect(() => {
    if (introDone) return;
    const html = document.documentElement;
    html.style.overflow = "hidden";
    const skip = (e: KeyboardEvent) => e.key !== "Tab" && finishIntro();
    window.addEventListener("keydown", skip);
    return () => {
      html.style.overflow = "";
      window.removeEventListener("keydown", skip);
    };
  }, [introDone, finishIntro]);

  const heroProps = useMemo(() => ({ minHeight: vh }), [vh]);

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded focus:bg-ink focus:px-3 focus:py-2 focus:text-[#111]">
        Skip to content
      </a>
      {!introDone && (
        <div className="fixed inset-0 z-[100] cursor-pointer" onClick={finishIntro} role="presentation">
          <SitePlayer component={Intro} durationInFrames={INTRO_DURATION} mode={{ kind: "autoplay" }} height={() => window.innerHeight} onEnded={finishIntro} label="Intro animation" />
          <button
            type="button"
            onClick={finishIntro}
            className="fixed right-4 top-4 z-[101] rounded-full px-3 py-1.5 font-mono text-[11px] text-grey hover:text-ink"
          >
            Skip intro
          </button>
        </div>
      )}
      <Nav hidden={!introDone} />
      <main id="main">
        <section id="about" className="grain" aria-label="Introduction">
          <span id="top" className="absolute top-0" />
          {/* 3D embedding-space field behind the hero (Three.js via @remotion/three), faded at the edges */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 opacity-75 max-md:hidden"
            style={{ maskImage: "radial-gradient(ellipse 30% 56% at 50% 50%, #000 34%, transparent 76%)", WebkitMaskImage: "radial-gradient(ellipse 30% 56% at 50% 50%, #000 34%, transparent 76%)" }}
          >
            <SitePlayer component={NeuralField} durationInFrames={FIELD_DURATION} mode={{ kind: "loop" }} height={() => vh} />
          </div>
          <SitePlayer className="relative" component={Hero} durationInFrames={HERO_DURATION} mode={{ kind: "autoplay", play: introDone }} inputProps={heroProps} initialHeight={vh} />
        </section>
        <section id="skills" className="grain scroll-mt-16" aria-label="Tech stack">
          <SitePlayer component={TechStack} durationInFrames={TECH_DURATION} mode={{ kind: "scroll", start: 0.92, end: 1.08 }} initialHeight={1100} />
        </section>
        <Projects />
        <Builds />
        <section id="experience" className="grain scroll-mt-16" aria-label="Experience and education">
          <SitePlayer component={Timeline} durationInFrames={TIMELINE_DURATION} mode={{ kind: "scroll", start: 0.9, end: 1.08 }} initialHeight={1100} />
        </section>
        <section id="achievements" className="grain scroll-mt-16" aria-label="Achievements">
          <SitePlayer component={Achievements} durationInFrames={ACHIEVEMENTS_DURATION} mode={{ kind: "scroll", start: 0.9, end: 1.08 }} initialHeight={1000} />
        </section>
        <Contact />
      </main>
      <Footer dim={chatOpen} />
      <AskAI open={chatOpen} setOpen={setChatOpen} />
    </>
  );
}
