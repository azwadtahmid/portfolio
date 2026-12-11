import { useLayoutEffect, useRef } from "react";

/**
 * Lets a composition report its natural content height to the website's Player,
 * so flowing layouts (wrapping pills, stacked mobile columns) never get clipped.
 * In Remotion Studio no callback is passed and the composition's fixed height is used.
 */
export function useAutoHeight<T extends HTMLElement>(onHeight?: (h: number) => void) {
  const ref = useRef<T>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    // The block sits in an AbsoluteFill (a flex column): never let it shrink, or its height can't be measured.
    el.style.flexShrink = "0";
    if (!onHeight) return;
    const report = () => onHeight(Math.ceil(el.offsetHeight));
    report();
    const ro = new ResizeObserver(report);
    ro.observe(el);
    return () => ro.disconnect();
  }, [onHeight]);
  return ref;
}

export type AutoHeightProps = { onHeight?: (h: number) => void };
