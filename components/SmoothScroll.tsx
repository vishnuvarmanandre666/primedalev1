"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { ReactLenis, useLenis, type LenisRef } from "lenis/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const Sync = () => { useLenis(() => ScrollTrigger.update()); return null; };

const GLIDE = { duration: 1.6, easing: (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2) };

/** Lenis runs on GSAP's ticker, so scroll position and animations share one clock. */
export default function SmoothScroll({ children }: { children: ReactNode }) {
  const ref = useRef<LenisRef>(null);
  useEffect(() => {
    const tick = (time: number) => ref.current?.lenis?.raf(time * 1000);
    // The browser would jump straight to the section, so stop it and let Lenis glide there (unless it is paused). Focus still moves for keyboard users.
    const glide = (e: MouseEvent) => {
      if (ref.current?.lenis?.isStopped || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
      const hash = (e.target as Element).closest?.('a[href^="#"]')?.getAttribute("href");
      const target = hash && document.getElementById(hash.slice(1));
      if (!target) return;
      e.preventDefault();
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
    };
    gsap.ticker.add(tick);
    document.addEventListener("click", glide);
    gsap.ticker.lagSmoothing(0);
    document.fonts.ready.then(() => ScrollTrigger.refresh());
    return () => { gsap.ticker.remove(tick); document.removeEventListener("click", glide); };
  }, []);
  return (
    <ReactLenis root ref={ref} options={{ autoRaf: false, anchors: GLIDE, lerp: 0.09 }}>
      <Sync />
      {children}
    </ReactLenis>
  );
}
