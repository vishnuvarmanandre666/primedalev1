"use client";
import { useRef, useState, type MouseEvent } from "react";
import { useLenis } from "lenis/react";
import Wordmark from "./Wordmark";
import GooeyNav from "./reactbits/GooeyNav";

const LINKS = [
  { href: "#home", label: "Home" },
  { href: "#projects", label: "Projects" },
  { href: "#process", label: "How we help" },
  { href: "#invest", label: "Invest" },
  { href: "#services", label: "Services" },
  { href: "#contact", label: "Book a consultation" },
];
const DROPS = ["#ffffff", "#cdd2d9"];

/** The last linked section whose top has passed the middle of the screen. */
const reading = () => {
  let at = 0;
  LINKS.forEach(({ href }, i) => {
    const el = document.querySelector(href);
    if (el && el.getBoundingClientRect().top <= innerHeight / 2) at = i;
  });
  return at;
};

export default function Header() {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState("");
  const [active, setActive] = useState(0);
  const from = useRef(0);
  const goal = useRef<{ index: number; until: number } | null>(null);

  useLenis(({ scroll, direction }) => {
    const at = reading(), g = goal.current;
    if (g && performance.now() < g.until) {
      // After a click, stay visible and keep the chosen link lit until the page arrives
      from.current = scroll;
      setState(scroll < 40 ? "" : "solid");
      if (Math.abs(document.querySelector(LINKS[g.index].href)?.getBoundingClientRect().top ?? 0) < 2) g.until = Math.min(g.until, performance.now() + 400);
      return;
    }
    goal.current = null;
    setActive(at);
    if (Math.abs(scroll - from.current) < 8) return;
    from.current = scroll;
    setState(scroll < 40 ? "" : direction > 0 ? "hide" : "solid");
  });

  const follow = (e: MouseEvent<HTMLElement>) => {
    const href = (e.target as Element).closest("a")?.getAttribute("href");
    const index = LINKS.findIndex((l) => l.href === href);
    if (index < 0) return;
    goal.current = { index, until: performance.now() + 3000 };
    setActive(index);
    if (open) setTimeout(() => setOpen(false), 550); // let the droplets land before the menu closes
  };

  return (
    <header className={`top ${open ? "open" : state}`} onClick={follow}>
      <a href="#home" className="brand"><Wordmark /></a>
      <button id="menu" className="menu" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}</button>
      <div id="nav" className="navwrap">
        <GooeyNav items={LINKS} activeIndex={active} color="#ffffff" activeTextColor="#041833" colors={DROPS} size="lg" />
      </div>
    </header>
  );
}
