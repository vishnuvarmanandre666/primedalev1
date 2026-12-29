"use client";
import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import SplitText from "./reactbits/SplitText";

gsap.registerPlugin(useGSAP, ScrollTrigger);
const TowerScene = dynamic(() => import("./TowerScene"), { ssr: false });

export default function Hero({ open, onReady }: { open: boolean; onReady: () => void }) {
  const root = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const [active, setActive] = useState(true);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: reduce)", () => { progress.current = 0.8; });
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const beat = (sel: string, a: number, b: number) => tl
        .fromTo(sel, { autoAlpha: 0, y: 70, rotationX: -35 }, { autoAlpha: 1, y: 0, rotationX: 0, duration: 0.06, ease: "power2.out" }, a)
        .to(sel, { autoAlpha: 0, y: -60, rotationX: 25, duration: 0.05, ease: "power2.in" }, b);
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root.current, start: "top top", end: "bottom bottom", scrub: 0.8,
          onToggle: (s) => setActive(s.isActive || s.progress === 0),
        },
      });
      tl.to(progress, { current: 1, duration: 1 }, 0)
        .to(".b0", { autoAlpha: 0, y: -80, rotationX: 25, duration: 0.07, ease: "power2.in" }, 0.09)
        .to(".hint", { autoAlpha: 0, duration: 0.03 }, 0.02);
      beat(".b1", 0.2, 0.31);
      beat(".b2", 0.39, 0.51);
      beat(".b3", 0.65, 0.78);
      for (const [s, a, b] of [[".s2", 0.36, 0.52], [".s3", 0.6, 0.8]] as const) tl.fromTo(s, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.07 }, a).to(s, { autoAlpha: 0, duration: 0.05 }, b);
      tl.fromTo(".keys", { clipPath: "inset(46% 48% 46% 48%)", autoAlpha: 0 }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.13, ease: "power2.inOut" }, 0.85)
        .to(".keys", { autoAlpha: 1, duration: 0.02 }, 0.85)
        .fromTo(".keys img", { scale: 1.5 }, { scale: 1, duration: 0.15, ease: "power2.out" }, 0.85)
        .fromTo(".keys h2", { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 0.05, ease: "power2.out" }, 0.94);
    });
  }, { scope: root });

  return (
    <section className="hero" id="home" ref={root}>
      <div className="stage">
        <div className="scene"><TowerScene progress={progress} active={active} onReady={onReady} /></div>
        <div className="shade" /><div className="scrim late s2" /><div className="scrim late s3" />
        <div className="beat b0">
          {open
            ? <SplitText tag="h1" text="Own it before it is built" className="h1" splitType="words, chars" effect="flip" delay={28} duration={1.1} textAlign="left" trigger="load" />
            : <h1 className="h1">Own it before it is built</h1>}
          <p>Off-plan apartments, townhouses and villas across Dubai, at launch prices and paid in stages.</p>
          <a className="btn" href="#projects">See new launches</a>
        </div>
        <div className="beat late b1"><h2>It starts as a drawing</h2><p>We bring you newly launched projects while the best floors and views are still open.</p></div>
        <div className="beat late right b2"><h2>You pay as it rises</h2><p>Flexible developer plans split the price into stages, from booking to handover.</p></div>
        <div className="beat late b3"><h2>Then the lights come on</h2><p>We stay with you through selection, booking, paperwork and the final inspection.</p></div>
        <p className="hint">Scroll to build</p>
        <div className="keys"><Image src="/img/interior.webp" alt="Bright open-plan living room and kitchen in a new home" fill sizes="100vw" /><h2>And you hold the keys</h2></div>
      </div>
    </section>
  );
}
