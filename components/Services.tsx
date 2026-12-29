"use client";
import { useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useLenis } from "lenis/react";
import OptionWheel, { type OptionWheelHandle } from "./reactbits/OptionWheel";
import Magnet from "./reactbits/Magnet";
import { Title } from "./Sections";
import { services } from "@/lib/data";

gsap.registerPlugin(useGSAP, ScrollTrigger);
const LAST = services.length - 1;
const NAMES = services.map((s) => s.title);

const watchSize = (cb: () => void) => { window.addEventListener("resize", cb); return () => window.removeEventListener("resize", cb); };
const wheelFont = () => Math.min(innerWidth > 900 ? 4.4 : 2.8, Math.max(2, Math.round(innerWidth * (innerWidth > 900 ? 0.0021 : 0.0054) * 10) / 10));

/** The section holds still while page scrolling turns the wheel through the six services. */
export default function Services({ onAsk }: { onAsk: (service: string) => void }) {
  const root = useRef<HTMLElement>(null);
  const wheel = useRef<OptionWheelHandle>(null);
  const trigger = useRef<ScrollTrigger | null>(null);
  const [active, setActive] = useState(0);
  const font = useSyncExternalStore(watchSize, wheelFont, () => 3.4);
  const lenis = useLenis();

  useGSAP(() => {
    trigger.current = ScrollTrigger.create({
      trigger: root.current, start: "top top", end: "bottom bottom",
      onUpdate: ({ progress }) => {
        // Rest on each service for a moment, then turn to the next
        const x = progress * LAST, i = Math.floor(x), f = gsap.utils.clamp(0, 1, (x - i - 0.22) / 0.56);
        wheel.current?.turn(i + f * f * (3 - 2 * f));
      },
    });
    gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(".shots", { clipPath: "inset(30% 0% 30% 45%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: root.current, start: "top 90%", end: "top top", scrub: true } });
    });
  }, { scope: root });

  const navigate = (position: number, instant: boolean) => {
    const t = trigger.current;
    if (t) lenis?.scrollTo(t.start + ((t.end - t.start) * position) / LAST, instant ? { immediate: true } : { duration: 1 });
  };
  const s = services[active];

  return (
    <section className="services" id="services" ref={root} style={{ "--n": LAST } as React.CSSProperties}>
      <div className="servstage">
        <div className="servlist">
          <Title text="Our services" />
          <OptionWheel ref={wheel} items={NAMES} label="Our services" onChange={setActive} onNavigate={navigate} textColor="#8ea2bd" activeColor="#041833" fontSize={font} spacing={1.5} tilt={8} curve={0.9} blur={1.2} fade={0.24} smoothing={140} inset={0} />
        </div>
        <div className="shots">
          {services.map((v, i) => <div key={v.title} className="shot" data-on={i <= active}><Image src={`/img/${v.img}.webp`} alt="" fill sizes="(max-width: 900px) 100vw, 55vw" /></div>)}
          <div className="servtext" aria-live="polite">
            <div key={s.title}><h3 className="sr">{s.title}</h3><p>{s.text}</p></div>
            <Magnet padding={40} magnetStrength={5}><a className="btn" href="#contact" onClick={() => onAsk(s.title)}>Ask about this service</a></Magnet>
          </div>
        </div>
      </div>
    </section>
  );
}
