"use client";
import { useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import ScrollReveal from "./reactbits/ScrollReveal";
import ScrollVelocity from "./reactbits/ScrollVelocity";
import SplitText from "./reactbits/SplitText";
import SpotlightCard from "./reactbits/SpotlightCard";
import Magnet from "./reactbits/Magnet";
import { faqs, projects, reasons } from "@/lib/data";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** Section heading: letters turn up into place in 3D when the heading enters the screen. */
export function Title({ text }: { text: string }) {
  return <SplitText tag="h2" text={text} className="h2" splitType="words, chars" effect="flip" delay={18} duration={0.9} textAlign="left" rootMargin="-60px" />;
}

export function Statement() {
  return (
    <section className="band statement">
      <ScrollReveal baseOpacity={0.12} baseRotation={2} blurStrength={5} wordAnimationEnd="bottom 65%" rotationEnd="bottom 65%">
        Primedale helps people buy homes and investment property in Dubai before the building is finished. We introduce you to leading UAE developers, compare their payment plans, and stay beside you from the first call to the day you move in.
      </ScrollReveal>
    </section>
  );
}

export function Areas() {
  return (
    <div className="areas" aria-hidden="true">
      <ScrollVelocity texts={[projects.slice(0, 3).map((p) => p.area).join("   ·   ") + "   ·   ", projects.slice(3).map((p) => p.area).join("   ·   ") + "   ·   "]} velocity={45} numCopies={4} skewWithVelocity={6} className="areatext" />
    </div>
  );
}

export function Invest({ onInvest }: { onInvest: () => void }) {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(".investimg", { clipPath: "inset(0% 3.5% 12% 3.5% round 6px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none", scrollTrigger: { trigger: root.current, start: "top 85%", end: "top top", scrub: true } });
      gsap.fromTo(".investimg img", { scale: 1.35, yPercent: -7 }, { scale: 1.08, yPercent: 7, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } });
      gsap.from(".reason", { y: 160, z: -300, rotationX: -50, autoAlpha: 0, transformOrigin: "50% 100%", stagger: 0.12, ease: "power2.out", scrollTrigger: { trigger: ".reasons", start: "top 95%", end: "top 45%", scrub: 0.6 } });
    });
  }, { scope: root });
  return (
    <section className="invest" id="invest" ref={root}>
      <div className="investimg"><Image src="/img/downtown.webp" alt="Burj Khalifa seen from below through palm trees" fill sizes="100vw" /></div>
      <div className="investtext">
        <Title text="Invest with leading UAE developers" />
        <p className="lead">We match investors with developers’ new releases, from single apartments to several units in one building.</p>
        <Magnet padding={50} magnetStrength={4}><a className="btn" href="#contact" onClick={onInvest}>Talk to us about investing</a></Magnet>
      </div>
      <div className="reasons">
        {reasons.map((r) => (
          <div className="reason" key={r.title}>
            <SpotlightCard className="spot" spotlightColor="#ffd2a1" intensity={0.28} spotlightSize={300}><h3>{r.title}</h3><p>{r.text}</p></SpotlightCard>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Faq() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from("details", { y: 60, autoAlpha: 0, duration: 0.9, ease: "power3.out", stagger: 0.1, scrollTrigger: { trigger: root.current, start: "top 65%" } });
    });
  }, { scope: root });
  return (
    <section className="band faq" id="faq" ref={root}>
      <Title text="Questions buyers ask first" />
      <div>
        {faqs.map((f, i) => <details key={f.q} open={i === 0} onToggle={() => ScrollTrigger.refresh()}><summary>{f.q}</summary><p>{f.a}</p></details>)}
      </div>
    </section>
  );
}
