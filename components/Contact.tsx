"use client";
import { useRef, useState, type SubmitEvent } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Wordmark from "./Wordmark";
import Socials from "./Socials";
import Magnet from "./reactbits/Magnet";
import { Title } from "./Sections";
import { countryGroups, dialCode } from "@/lib/countries";
import { office, projects, services } from "@/lib/data";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const CHOICES: [string, string[]][] = [
  ["Your goal", ["A home to live in", "An investment property", "Payment plan advice"]],
  ["Services", services.map((s) => s.title)],
  ["Projects", projects.map((p) => p.name)],
];

export default function Contact({ interest, onInterest }: { interest: string; onInterest: (v: string) => void }) {
  const root = useRef<HTMLDivElement>(null);
  const [mail, setMail] = useState("");
  const [country, setCountry] = useState("");
  // Opens the visitor's own email app with the request written out. Swap for an email service or CRM to send it directly.
  const send = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget), v = (k: string) => String(f.get(k) ?? "").trim();
    const body = [`Name: ${v("name")}`, `Phone or WhatsApp: +${dialCode(country)} ${v("phone")}`, `Email: ${v("email")}`, `Interested in: ${v("interest")}`, ...(v("message") ? ["", v("message")] : [])].join("\r\n");
    const href = `mailto:${office.email}?subject=${encodeURIComponent(`Consultation request: ${v("interest")}`)}&body=${encodeURIComponent(body)}`;
    setMail(href);
    window.location.href = href;
  };
  useGSAP(() => {
    gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(".contactbg img", { yPercent: -10, scale: 1.25 }, { yPercent: 10, scale: 1.25, ease: "none", scrollTrigger: { trigger: ".contact", start: "top bottom", end: "bottom top", scrub: true } });
      gsap.from("#enquiry", { rotationY: -28, x: 140, z: -200, autoAlpha: 0, transformPerspective: 1300, ease: "power2.out", scrollTrigger: { trigger: ".contact", start: "top 75%", end: "top 15%", scrub: 0.6 } });
      gsap.from("footer .letter", { yPercent: 110, stagger: 0.07, ease: "power3.out", scrollTrigger: { trigger: "footer", start: "top 95%", end: "bottom bottom", scrub: 0.6 } });
    });
  }, { scope: root });
  return (
    <div ref={root}>
      <section className="contact" id="contact">
        <div className="contactbg"><Image src="/img/bay.webp" alt="" fill sizes="100vw" /></div>
        <div className="band contactin">
          <div>
            <Title text="Book a free consultation" />
            <p className="lead">Tell us what you are looking for and an adviser will call you back.</p>
            <address>
              <a className="tel" href={`tel:${office.phone.replace(/\s/g, "")}`}>{office.phone}</a>
              <a className="mail" href={`mailto:${office.email}`}>{office.email}</a>
              <p>{office.lines.map((l) => <span key={l}>{l}</span>)}<small>{office.within}</small></p>
              <a href={office.map} target="_blank" rel="noreferrer">Open in Google Maps</a>
            </address>
            <Socials />
          </div>
          <form id="enquiry" onSubmit={send}>
            <label>Full name<input id="name" name="name" autoComplete="name" required /></label>
            <div className="phone">
              <label htmlFor="phone">Phone or WhatsApp</label>
              <div className="code">
                <span aria-hidden="true">{country ? `+${dialCode(country)}` : "Code"}</span>
                <select id="country" aria-label="Country code" value={country} onChange={(e) => setCountry(e.target.value)} required data-lenis-prevent>
                  <option value="" disabled hidden>Country code</option>
                  {countryGroups.map(([group, list]) => <optgroup key={group} label={group}>{list.map(([iso, name, code]) => <option key={iso} value={iso}>{`${name} (+${code})`}</option>)}</optgroup>)}
                </select>
              </div>
              <input id="phone" name="phone" type="tel" autoComplete="tel-national" pattern="[0-9 \(\)\-]{5,18}" title="Your number without the country code" required />
            </div>
            <label>Email<input id="email" name="email" type="email" autoComplete="email" required /></label>
            <label>I am interested in
              <select id="interest" name="interest" value={interest} onChange={(e) => onInterest(e.target.value)} data-lenis-prevent>
                {CHOICES.map(([group, names]) => <optgroup key={group} label={group}>{names.map((o) => <option key={o}>{o}</option>)}</optgroup>)}
              </select>
            </label>
            <label className="wide">Anything else we should know?<textarea id="message" name="message" rows={3} /></label>
            <div className="wide"><Magnet padding={40} magnetStrength={5}><button className="btn dark">Request a call</button></Magnet></div>
            <p className="wide" role="status">{mail && <>Your email app should now be open with your request written out. Press send to reach us. If nothing opened, <a href={mail}>open the email</a> or call {office.phone}.</>}</p>
          </form>
        </div>
      </section>
      <footer>
        <nav aria-label="Footer"><a href="#projects">Projects</a><a href="#process">How we help</a><a href="#invest">Invest</a><a href="#services">Services</a><a href="#faq">Questions</a><a href="#home">Back to top</a></nav>
        <Wordmark />
        <div className="footend">
          <p>Primedale Properties LLC<br />{office.lines.join(", ")}<br /><a href={`tel:${office.phone.replace(/\s/g, "")}`}>{office.phone}</a><a href={`mailto:${office.email}`}>{office.email}</a></p>
          <Socials />
        </div>
      </footer>
    </div>
  );
}
