import { Player, type PlayerRef } from "@remotion/player";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ComponentType } from "react";
import { useReducedMotion } from "../hooks/useReducedMotion";

type Mode =
  /** Frame follows the element's progress through the viewport. */
  | { kind: "scroll"; start?: number; end?: number }
  /** Plays once when `play` is true and the element is on screen. */
  | { kind: "autoplay"; play?: boolean }
  /** Loops forever while visible; also receives scroll progress as a prop. */
  | { kind: "loop" };

type Props<T extends Record<string, unknown>> = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  component: ComponentType<any>;
  durationInFrames: number;
  mode: Mode;
  inputProps?: T;
  /** Fixed height from width; omit to let the composition report its own height. */
  height?: (width: number) => number;
  initialHeight?: number;
  className?: string;
  label?: string;
  onEnded?: () => void;
};

const FPS = 30;

export function SitePlayer<T extends Record<string, unknown>>({
  component,
  durationInFrames,
  mode,
  inputProps,
  height,
  initialHeight = 600,
  className,
  label,
  onEnded,
}: Props<T>) {
  const wrap = useRef<HTMLDivElement>(null);
  const player = useRef<PlayerRef>(null);
  const reduced = useReducedMotion();
  const [width, setWidth] = useState(0);
  const [autoH, setAutoH] = useState(initialHeight);
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);
  const last = durationInFrames - 1;

  useLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.max(1, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "120px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const onHeight = useCallback((h: number) => setAutoH((prev) => (Math.abs(prev - h) > 1 ? h : prev)), []);
  const h = Math.max(1, Math.round(height ? height(width || 1) : autoH));

  // Scroll scrubbing: seek the Player toward the scroll position with a little easing so it glides.
  useEffect(() => {
    if (mode.kind === "autoplay") return;
    let raf = 0;
    let shown = mode.kind === "scroll" ? 0 : -1;
    const start = mode.kind === "scroll" ? (mode.start ?? 0.92) : 1;
    const end = mode.kind === "scroll" ? (mode.end ?? 0.35) : 0;
    const tick = () => {
      const el = wrap.current;
      if (el) {
        const r = el.getBoundingClientRect();
        const vh = window.innerHeight;
        // 0 when the top enters at `start` of the viewport, 1 when the bottom passes `end`.
        const from = vh * start;
        const to = vh * end - r.height;
        const p =
          mode.kind === "scroll"
            ? Math.min(1, Math.max(0, (from - r.top) / (from - to)))
            : // loop: how much of the element has come into view (the footer may be the last thing on the page)
              Math.min(1, Math.max(0, (vh - r.top) / Math.min(r.height, vh)));
        if (mode.kind === "scroll") {
          const target = reduced ? last : p * last;
          shown += (target - shown) * 0.18;
          if (Math.abs(target - shown) < 0.05) shown = target;
          player.current?.seekTo(Math.round(shown));
        } else if (Math.abs(p - shown) > 0.002) {
          shown = p;
          setProgress(p);
        }
      }
      raf = requestAnimationFrame(tick);
    };
    if (visible) raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [mode, visible, last, reduced]);

  // Autoplay once.
  const played = useRef(false);
  const shouldPlay = mode.kind === "autoplay" && (mode.play ?? true);
  useEffect(() => {
    const p = player.current;
    if (!p || mode.kind !== "autoplay") return;
    if (reduced) {
      p.seekTo(last);
      if (shouldPlay && !played.current) {
        played.current = true;
        onEnded?.();
      }
      return;
    }
    if (shouldPlay && !played.current) {
      played.current = true;
      if (!p.isPlaying()) p.play();
    }
  }, [shouldPlay, mode.kind, reduced, last, onEnded, width]);

  useEffect(() => {
    const p = player.current;
    if (!p || !onEnded) return;
    p.addEventListener("ended", onEnded);
    return () => p.removeEventListener("ended", onEnded);
  }, [onEnded, width, shouldPlay]);

  // Loop mode: run only while visible (and not at all with reduced motion).
  useEffect(() => {
    const p = player.current;
    if (!p || mode.kind !== "loop") return;
    if (visible && !reduced) p.play();
    else p.pause();
  }, [visible, mode.kind, reduced, width]);

  const props = useMemo(
    () => ({ ...inputProps, onHeight: height ? undefined : onHeight, scrollProgress: reduced ? 1 : progress, reduced }),
    [inputProps, height, onHeight, progress, reduced],
  );

  return (
    <div ref={wrap} className={className} style={{ height: h }} aria-label={label} role={label ? "region" : undefined}>
      {width > 1 && (
        <Player
          // Remount once playback is allowed so autoPlay starts it reliably (headless browsers included).
          key={mode.kind === "autoplay" ? String(shouldPlay) : "p"}
          autoPlay={mode.kind === "autoplay" ? shouldPlay && !reduced : mode.kind === "loop" && !reduced}
          ref={player}
          component={component}
          inputProps={props}
          durationInFrames={durationInFrames}
          fps={FPS}
          compositionWidth={width}
          compositionHeight={h}
          style={{ width: "100%", height: h }}
          loop={mode.kind === "loop"}
          controls={false}
          clickToPlay={false}
          doubleClickToFullscreen={false}
          spaceKeyToPlayOrPause={false}
          moveToBeginningWhenEnded={false}
          initialFrame={reduced || mode.kind === "loop" ? (mode.kind === "loop" ? 0 : last) : 0}
          initiallyMuted
          numberOfSharedAudioTags={0}
          acknowledgeRemotionLicense
        />
      )}
    </div>
  );
}
