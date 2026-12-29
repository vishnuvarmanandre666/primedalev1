"use client";
import { useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Title } from "./Sections";
import { steps } from "@/lib/data";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** Sticky panels: each new step slides over the last, which tips back into the distance. */
export default function Process() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
      const panels = gsap.utils.toArray<HTMLElement>(".step");
      panels.forEach((p, i) => {
        gsap.fromTo(p.querySelector("img"), { scale: 1.35 }, { scale: 1, ease: "none", scrollTrigger: { trigger: p, start: "top bottom", end: "top top", scrub: true } });
        if (i < panels.length - 1) gsap.fromTo(p.querySelector(".stepin"), { filter: "brightness(1)" }, {
          scale: 0.86, rotationX: -10, y: -40, filter: "brightness(0.6)", transformPerspective: 1400, transformOrigin: "50% 0%", ease: "none",
          scrollTrigger: { trigger: panels[i + 1], start: "top bottom", end: "top 12%", scrub: true },
        });
      });
    });
  }, { scope: root });
  return (
    <section className="process" id="process" ref={root}>
      <div className="band prohead">
        <Title text="One team, from shortlist to keys" />
        <p className="lead">Buying off-plan means choosing a home from drawings and signing with a developer you may never have met. We stay with you through each step.</p>
      </div>
      <ol>
        {steps.map((s) => (
          <li className="step" key={s.title}>
            <div className="stepin">
              <div className="steptext"><h3>{s.title}</h3><p>{s.text}</p></div>
              <div className="steppic"><Image src={`/img/${s.img}.webp`} alt="" fill sizes="(max-width: 900px) 100vw, 60vw" /></div>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
