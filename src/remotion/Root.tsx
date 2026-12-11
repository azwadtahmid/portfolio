import { AbsoluteFill, Composition, Folder } from "remotion";
import { Achievements, ACHIEVEMENTS_DURATION } from "./compositions/Achievements";
import { AskSplash, SPLASH_DURATION } from "./compositions/AskSplash";
import { CrowdSheet } from "./compositions/CrowdSheet";
import { CROWD_DURATION, crowdHeight, FooterCrowd } from "./compositions/FooterCrowd";
import { Hero, HERO_DURATION } from "./compositions/Hero";
import { Intro, INTRO_DURATION } from "./compositions/Intro";
import { ModelBench, RagPipeline, RedactDemo, SYSTEM_DURATION } from "./compositions/Systems";
import { TECH_DURATION, TechStack } from "./compositions/TechStack";
import { FIELD_DURATION, NeuralField, VECTOR_DURATION, VectorSpace } from "./compositions/ThreeScenes";
import { Timeline, TIMELINE_DURATION } from "./compositions/Timeline";

const FPS = 30;

// Section compositions are transparent on the site (the page supplies the background); give them one in Studio.
const onDark = <P extends object>(C: React.ComponentType<P>) => (props: P) => (
  <AbsoluteFill style={{ background: "#171616" }}>
    <C {...props} />
  </AbsoluteFill>
);
const HeroS = onDark(Hero);
const NeuralFieldS = onDark(NeuralField);
const TechStackS = onDark(TechStack);
const TimelineS = onDark(Timeline);
const AchievementsS = onDark(Achievements);

// Every animated moment on the site, previewable and renderable on its own.
// Section compositions use a dark backdrop here (the site supplies it on the page).
export const RemotionRoot: React.FC = () => (
  <>
    <Folder name="Site">
      <Composition id="Intro" component={Intro} durationInFrames={INTRO_DURATION} fps={FPS} width={1920} height={1080} />
      <Composition id="Intro-Mobile" component={Intro} durationInFrames={INTRO_DURATION} fps={FPS} width={390} height={844} />
      <Composition id="NeuralField-3D" component={NeuralFieldS} durationInFrames={FIELD_DURATION} fps={FPS} width={1440} height={900} />
      <Composition id="Hero" component={HeroS} durationInFrames={HERO_DURATION} fps={FPS} width={1440} height={900} />
      <Composition id="Hero-Mobile" component={HeroS} durationInFrames={HERO_DURATION} fps={FPS} width={390} height={1280} />
      <Composition id="TechStack" component={TechStackS} durationInFrames={TECH_DURATION} fps={FPS} width={1440} height={1300} />
      <Composition id="Timeline" component={TimelineS} durationInFrames={TIMELINE_DURATION} fps={FPS} width={1440} height={1200} />
      <Composition id="Timeline-Mobile" component={TimelineS} durationInFrames={TIMELINE_DURATION} fps={FPS} width={390} height={2200} />
      <Composition id="Achievements" component={AchievementsS} durationInFrames={ACHIEVEMENTS_DURATION} fps={FPS} width={1440} height={1100} />
      <Composition id="FooterCrowd" component={FooterCrowd} durationInFrames={CROWD_DURATION} fps={FPS} width={1440} height={crowdHeight(1440)} />
      <Composition id="FooterCrowd-Mobile" component={FooterCrowd} durationInFrames={CROWD_DURATION} fps={FPS} width={390} height={crowdHeight(390)} />
      <Composition id="CrowdSheet" component={CrowdSheet} durationInFrames={180} fps={FPS} width={1400} height={620} />
      <Composition id="AskSplash" component={AskSplash} durationInFrames={SPLASH_DURATION} fps={FPS} width={380} height={460} />
    </Folder>
    <Folder name="Systems">
      <Composition id="RagPipeline-MemChat" component={RagPipeline} durationInFrames={SYSTEM_DURATION} fps={FPS} width={1280} height={460} defaultProps={{ variant: "memchat" as const }} />
      <Composition id="RagPipeline-Hillingdon" component={RagPipeline} durationInFrames={SYSTEM_DURATION} fps={FPS} width={1280} height={460} defaultProps={{ variant: "hillingdon" as const }} />
      <Composition id="ModelBench" component={ModelBench} durationInFrames={SYSTEM_DURATION} fps={FPS} width={1280} height={560} />
      <Composition id="VectorSpace-3D" component={VectorSpace} durationInFrames={VECTOR_DURATION} fps={FPS} width={1280} height={560} />
      <Composition id="VectorSpace-3D-Mobile" component={VectorSpace} durationInFrames={VECTOR_DURATION} fps={FPS} width={390} height={560} />
      <Composition id="RedactDemo" component={RedactDemo} durationInFrames={SYSTEM_DURATION} fps={FPS} width={1280} height={460} />
    </Folder>
  </>
);
