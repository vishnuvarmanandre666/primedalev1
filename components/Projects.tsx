"use client";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useLenis } from "lenis/react";
import TiltedCard from "./reactbits/TiltedCard";
import { Title } from "./Sections";
import { money, plans, projects, type Currency, type Project } from "@/lib/data";

gsap.registerPlugin(useGSAP, ScrollTrigger);
const TYPES = ["All", "Apartments", "Townhouses", "Villas"];

export default function Projects({ onEnquire }: { onEnquire: (p: Project) => void }) {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [type, setType] = useState("All");
  const [cur, setCur] = useState<Currency>("AED");
  const [picked, setPicked] = useState<Project | null>(null);
  const lenis = useLenis();
  const list = projects.filter((p) => type === "All" || p.type === type);

  useGSAP(() => {
    const el = track.current!;
    const cards = gsap.utils.toArray<HTMLElement>(".pcard", el);
    gsap.matchMedia().add("(min-width: 901px) and (prefers-reduced-motion: no-preference)", () => {
      const dist = () => Math.max(0, el.scrollWidth - innerWidth);
      // Cards sit on a curve: they turn towards the viewer as they reach the middle
      const bend = () => cards.forEach((c) => {
        const x = c.offsetLeft + c.offsetWidth / 2 + Number(gsap.getProperty(el, "x"));
        const t = gsap.utils.clamp(-1.2, 1.2, (x - innerWidth / 2) / (innerWidth / 2));
        gsap.set(c, { rotationY: t * -32, z: -Math.abs(t) * 190, transformPerspective: 1300 });
      });
      if (dist() > 0) gsap.to(el, { x: () => -dist(), ease: "none", onUpdate: bend, scrollTrigger: { trigger: root.current, pin: true, start: "top top", end: () => `+=${dist() * 1.15}`, scrub: 0.6, invalidateOnRefresh: true, onRefresh: bend } });
      bend();
      gsap.from(".pinner", { rotationX: 28, y: 180, autoAlpha: 0, transformPerspective: 1200, duration: 1.2, ease: "power3.out", stagger: 0.12, scrollTrigger: { trigger: el, start: "top 80%" } });
    });
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
  }, { scope: root, dependencies: [type], revertOnUpdate: true });

  const pick = (t: string) => {
    if (t === type) return;
    // Leave the pinned stretch first, because its length is about to change
    lenis?.scrollTo(root.current!, { immediate: true, force: true });
    setType(t);
  };

  useEffect(() => {
    if (!picked) return;
    dialog.current?.showModal();
    lenis?.stop();
    gsap.fromTo(dialog.current, { y: 120, rotationX: 18, autoAlpha: 0, transformPerspective: 1200 }, { y: 0, rotationX: 0, autoAlpha: 1, duration: 0.8, ease: "expo.out" });
  }, [picked, lenis]);
  const close = () => dialog.current?.close();
  const enquire = () => { if (picked) onEnquire(picked); close(); setTimeout(() => lenis?.scrollTo("#contact"), 50); };

  return (
    <section className="projects" id="projects" ref={root}>
      <div className="phead">
        <Title text="Newly launched projects" />
        <div className="ptools">
          <div className="tabs" role="group" aria-label="Property type">
            {TYPES.map((t) => <button key={t} aria-pressed={t === type} onClick={() => pick(t)}>{t}</button>)}
          </div>
          <div className="tabs" role="group" aria-label="Currency">
            {(["AED", "USD"] as const).map((c) => <button key={c} aria-pressed={c === cur} onClick={() => setCur(c)}>{c}</button>)}
          </div>
        </div>
      </div>
      <ul className="track" ref={track}>
        {list.map((p) => (
          <li className="pcard" key={p.name}>
            <div className="pinner">
              <TiltedCard imageSrc={`/img/${p.img}.webp`} altText={`Illustrative photo for ${p.name}`} containerHeight="var(--ph)" imageHeight="var(--ph)" imageWidth="100%" radius={4} rotateAmplitude={9} scaleOnHover={1.03} showTooltip={false} glare={0.3} gyroscope={false} intro={false} />
              <div className="pinfo">
                <div><h3>{p.name}</h3><p>{p.area}</p></div>
                <div><strong>From {money(p.price, cur)}</strong><p>Handover {p.handover}</p></div>
              </div>
              <button className="link" onClick={() => setPicked(p)} aria-label={`View details of ${p.name}`}>View details</button>
            </div>
          </li>
        ))}
      </ul>
      <p className="sample">Sample listings for this preview. Names, prices and dates are illustrative.</p>

      <dialog ref={dialog} data-lenis-prevent aria-labelledby="d-name" onClose={() => { setPicked(null); lenis?.start(); }} onClick={(e) => { if (e.target === dialog.current) close(); }}>
        {picked && (
          <div className="dgrid">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/img/${picked.img}.webp`} alt="" />
            <div className="dbody">
              <h2 id="d-name" className="h2">{picked.name}</h2>
              <p>{picked.text}</p>
              <dl>
                <div><dt>Price from</dt><dd>{money(picked.price, cur)}</dd></div><div><dt>Area</dt><dd>{picked.area}</dd></div>
                <div><dt>Bedrooms</dt><dd>{picked.beds}</dd></div><div><dt>Size</dt><dd>{picked.size}</dd></div>
                <div><dt>Handover</dt><dd>{picked.handover}</dd></div><div><dt>Payment plan</dt><dd>{plans[picked.plan].name}</dd><dd className="planote">{plans[picked.plan].note}</dd></div>
              </dl>
              <div className="row">
                <button className="btn dark" onClick={enquire}>Enquire about this project</button>
                <button className="btn line" onClick={close}>Close</button>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
