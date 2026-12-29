"use client";
import { useCallback, useState } from "react";
import SmoothScroll from "./SmoothScroll";
import Loader from "./Loader";
import Header from "./Header";
import Hero from "./Hero";
import { Statement, Areas, Invest, Faq } from "./Sections";
import Projects from "./Projects";
import Process from "./Process";
import Services from "./Services";
import Contact from "./Contact";
import type { Project } from "@/lib/data";

export default function Experience() {
  const [sceneReady, setSceneReady] = useState(false);
  const onReady = useCallback(() => setSceneReady(true), []);
  const [open, setOpen] = useState(false); // true once the loader has lifted
  const [interest, setInterest] = useState("A home to live in");
  return (
    <SmoothScroll>
      <Loader ready={sceneReady} onDone={() => setOpen(true)} />
      <Header />
      <main>
        <Hero open={open} onReady={onReady} />
        <Statement />
        <Areas />
        <Projects onEnquire={(p: Project) => setInterest(p.name)} />
        <Process />
        <Invest onInvest={() => setInterest("An investment property")} />
        <Services onAsk={setInterest} />
        <Faq />
        <Contact interest={interest} onInterest={setInterest} />
      </main>
    </SmoothScroll>
  );
}
