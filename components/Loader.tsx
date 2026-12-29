"use client";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { useLenis } from "lenis/react";
import Wordmark from "./Wordmark";

gsap.registerPlugin(useGSAP);

/** Letters rise, then two navy panels part once the 3D scene is ready (or after 5 seconds at most). */
export default function Loader({ ready, onDone }: { ready: boolean; onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const [intro, setIntro] = useState(false);
  const [late, setLate] = useState(false);
  const [gone, setGone] = useState(false);
  const lenis = useLenis();
  const go = intro && (ready || late);

  useEffect(() => { const t = setTimeout(() => setLate(true), 5000); return () => clearTimeout(t); }, []);
  useEffect(() => { if (!gone) lenis?.stop(); else lenis?.start(); }, [lenis, gone]);

  useGSAP(() => {
    const quick = matchMedia("(prefers-reduced-motion: reduce)").matches;
    gsap.timeline({ onComplete: () => setIntro(true) })
      .set(".wordmark", { autoAlpha: 1 })
      .fromTo(".letter", { yPercent: 115, rotation: 6 }, { yPercent: 0, rotation: 0, duration: quick ? 0 : 1, ease: "power4.out", stagger: quick ? 0 : 0.06 })
      .fromTo(".loadline", { scaleX: 0 }, { scaleX: 1, duration: quick ? 0 : 1.1, ease: "power2.inOut" }, 0.2);
  }, { scope: root });

  useGSAP(() => {
    if (!go) return;
    gsap.timeline({ onComplete: () => setGone(true) })
      .to(".letter", { yPercent: -115, duration: 0.6, ease: "power3.in", stagger: 0.03 })
      .to(".loadline", { scaleX: 0, transformOrigin: "right", duration: 0.5, ease: "power2.in" }, 0)
      .call(onDone, [], 0.75)
      .to(".half:first-child", { yPercent: -100, duration: 1.1, ease: "expo.inOut" }, 0.6)
      .to(".half:nth-child(2)", { yPercent: 100, duration: 1.1, ease: "expo.inOut" }, 0.6);
  }, { scope: root, dependencies: [go] });

  if (gone) return null;
  return (
    <div className="loader" ref={root} role="status" aria-label="Loading">
      <div className="half" /><div className="half" />
      <div className="loadmark"><Wordmark /><i className="loadline" /></div>
    </div>
  );
}
