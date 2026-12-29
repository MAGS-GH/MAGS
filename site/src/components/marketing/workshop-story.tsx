"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useEffectEvent, useRef, useState, useSyncExternalStore } from "react";
import type { mountWorkshop } from "@/components/workshop/scene";
import { siteConfig } from "@/lib/site-config";
import { Icon } from "./icon";

const chapters = [
  {
    id: "forespoergsel", name: "Forespørgsel", icon: "mail",
    title: "En ny besked fra Sofie",
    description: "Sofie vil gerne booke en tid onsdag formiddag. Hun skriver sit navn, sin mail og sit ønske i en formular på jeres hjemmeside.",
  },
  {
    id: "kundeoverblik", name: "Kundesag", icon: "folder",
    title: "Alt samlet på én sag",
    description: "Webappen finder Sofie i jeres kundesystem og opretter en sag. I kan se hendes besked sammen med tidligere aftaler uden at kopiere noget fra indbakken.",
  },
  {
    id: "aftale", name: "Kalender", icon: "calendar",
    title: "Hvilken tid er ledig?",
    description: "Kalenderen tjekker onsdag formiddag. Prøv at ændre, om kl. 10.00 er ledig.",
  },
  {
    id: "opfoelgning", name: "Bekræftelse", icon: "check",
    title: "Aftalen er på plads",
    description: "Sofie får en bekræftelse på mail. I får en aftale i kalenderen og en opgave på kundesagen.",
  },
] as const;

const readStep = () => chapters.findIndex(({ id }) => location.hash === "#" + id) + 1;
const motionQuery = "(prefers-reduced-motion: reduce)";
const listenToMotion = (notify: () => void) => {
  const preference = window.matchMedia(motionQuery);
  preference.addEventListener("change", notify);
  return () => preference.removeEventListener("change", notify);
};
const prefersStill = () => window.matchMedia(motionQuery).matches;
const staticPreview = () => true;

function useWorkshop(occupied: boolean) {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<ReturnType<typeof mountWorkshop> | null>(null);
  const position = useRef(0);
  const [step, setStep] = useState(0);
  const [unavailable, setUnavailable] = useState(false);
  const [live, setLive] = useState(false);
  const [paused, setPaused] = useState(false);
  const [inside, setInside] = useState(false);
  const reduced = useSyncExternalStore(listenToMotion, prefersStill, staticPreview);
  const peek = step === 0 && inside;
  const still = step === 0 ? (peek ? "indeni" : "overview") : chapters[step - 1].id + (occupied && step >= 3 ? "-optaget" : "");
  const selectCurrent = useEffectEvent(() => {
    scene.current?.select(position.current, occupied, peek && position.current < 0.5);
  });

  useEffect(() => {
    const root = section.current!;
    const first = root.querySelector<HTMLElement>(".demo-anchor")!;
    const index = root.querySelector<HTMLElement>(".demo-index")!;
    let frame = 0;
    let active = -1;
    let top = 0;
    let stride = 0;

    // The markers and the sticky frame share the same origin. Scroll never changes
    // the URL, focus or the user's scroll position. Short views use the links alone.
    function update() {
      frame = 0;
      const value = stride
        ? Math.max(0, Math.min(chapters.length, (top - root.getBoundingClientRect().top) / stride))
        : readStep();
      const next = Math.round(value);
      if (next !== active) {
        active = next;
        if (next) setInside(false);
        setStep(next);
      }
      if (position.current !== value) {
        position.current = value;
        index.style.setProperty("--progress", String(value / chapters.length));
        selectCurrent();
      }
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    function measure() {
      top = parseFloat(getComputedStyle(root).scrollMarginTop);
      stride = first.getBoundingClientRect().top - root.getBoundingClientRect().top;
      schedule();
    }
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("hashchange", schedule);
    window.addEventListener("resize", measure);
    window.addEventListener("pageshow", measure);
    measure();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("hashchange", schedule);
      window.removeEventListener("resize", measure);
      window.removeEventListener("pageshow", measure);
    };
  }, []);

  useEffect(() => {
    const element = canvas.current;
    if (!element || reduced || unavailable || paused) return;
    let cancelled = false;
    const fail = () => { if (!cancelled) setUnavailable(true); };
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      import("@/components/workshop/scene").then(({ mountWorkshop }) => {
        if (cancelled) return;
        scene.current = mountWorkshop(element, fail, () => { if (!cancelled) setLive(true); });
        selectCurrent();
      }).catch(fail);
    }, { rootMargin: "400px" });
    observer.observe(element);
    return () => {
      cancelled = true;
      observer.disconnect();
      scene.current?.dispose();
      scene.current = null;
      setLive(false);
    };
  }, [reduced, unavailable, paused]);

  useEffect(() => {
    selectCurrent();
  }, [occupied, peek]);

  return { section, step, canvas, scene, live, still, peek, setInside, paused, setPaused, reduced, unavailable };
}

function Machine({ workshop }: { workshop: ReturnType<typeof useWorkshop> }) {
  const { step, canvas, scene, live, still, peek, setInside, paused, setPaused, reduced, unavailable } = workshop;
  const pointer = useRef<number | null>(null);

  return (
    <figure className="machine" data-renderer={live ? "webgl" : "still"}>
      <div className="machine-stage">
        {!live && <Image src={"/workshop/" + still + ".webp"} alt="" fill sizes="(max-width: 800px) 100vw, 58vw" unoptimized />}
        <canvas
          ref={canvas} aria-hidden="true"
          onPointerDown={(event) => {
            if (!live || !event.isPrimary) return;
            pointer.current = event.clientX;
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={(event) => {
            if (!live || !event.isPrimary) return;
            if (pointer.current !== null) {
              scene.current?.rotate((pointer.current - event.clientX) * 0.39);
              pointer.current = event.clientX;
            } else if (event.pointerType === "mouse") {
              const box = event.currentTarget.getBoundingClientRect();
              scene.current?.look((event.clientX - box.left) * 2 / box.width - 1, (event.clientY - box.top) * 2 / box.height - 1);
            }
          }}
          onLostPointerCapture={() => { pointer.current = null; }}
          onPointerLeave={() => scene.current?.look(0, 0)}
        />
      </div>
      <figcaption className="machine-caption">
        {live && (
          <button type="button" className="machine-turn" title="Klik, brug piletasterne eller træk i maskinen"
            onClick={() => scene.current?.turn()}
            onKeyDown={(event) => {
              if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
                event.preventDefault();
                scene.current?.rotate(event.key === "ArrowLeft" ? -16 : 16);
              }
            }}>
            <Icon name="turn" /> Drej modellen
          </button>
        )}
        {step === 0 && (
          <button type="button" className="machine-peek" aria-pressed={peek} onClick={() => setInside(!peek)}>
            <Icon name="layers" />{peek ? "Saml igen" : "Se indeni"}
          </button>
        )}
        {!reduced && !unavailable && (
          <button type="button" className="machine-motion" onClick={() => setPaused(!paused)}
            aria-label={paused ? "Vis 3D" : "Vis stillbilleder"} title={paused ? "Vis 3D" : "Vis stillbilleder"}>
            <Icon name={paused ? "play" : "pause"} />{paused && "Vis 3D"}
          </button>
        )}
      </figcaption>
    </figure>
  );
}

export function WorkshopStory() {
  const [occupied, setOccupied] = useState(false);
  const workshop = useWorkshop(occupied);
  const { section, step } = workshop;
  const chapter = chapters[step - 1];
  const time = occupied ? "10.30" : "10.00";
  return (
    <section ref={section} className="workbench editorial-shell" aria-labelledby="demo-titel" id="demo">
      {chapters.map(({ id, name }, index) => (
        <span className="demo-anchor" key={id} id={id} style={{ top: "calc(var(--stride) * " + (index + 1) + ")" }}>
          <span className="sr-only">{name}</span>
        </span>
      ))}
      <div className="workbench-pin">
        <div className="workbench-main">
          <div className="workbench-copy">
            <div className={chapter ? "sr-only" : undefined}>
              <h2 className="workbench-title" id="demo-titel">Færre klik.<br /><span>Mere tid.</span></h2>
              <p>Følg en booking gennem en webapp, et kundesystem og en kalender. Drej modellen, og se, hvad der sker, når den ønskede tid er optaget.</p>
            </div>
            {!chapter ? (
              <div className="home-actions">
                <Link className="primary-action" href={siteConfig.bookingUrl}><span>Book <span className="wide-copy">et </span>gratis <span className="wide-copy">intro</span>møde</span> <Icon name="diagonal" /></Link>
                <a className="demo-link" href="#forespoergsel"><Icon name="down" /> Se 3D-demo</a>
              </div>
            ) : (
              <div className="demo-copy">
                <div className="demo-meta">
                  <a href="#demo"><Icon name="back" /> Tilbage</a>
                  <span>Trin {step} af 4</span>
                </div>
                <div key={chapter.id} className="demo-description">
                  <h2>{chapter.title}</h2>
                  <p>{step === 4 ? "Sofie får en mail, der bekræfter tiden onsdag kl. " + time + ". I får en aftale i kalenderen og en opgave på kundesagen." : chapter.description}</p>
                </div>
                {step === 3 && (
                  <fieldset className="demo-switch">
                    <legend className="sr-only">Status for kl. 10.00</legend>
                    <button type="button" aria-pressed={!occupied} onClick={() => setOccupied(false)}>Tiden er ledig</button>
                    <button type="button" aria-pressed={occupied} onClick={() => setOccupied(true)}>Tiden er optaget</button>
                    <p aria-live="polite">Sofie får tiden kl. {time}.</p>
                  </fieldset>
                )}
                {step === 4
                  ? <Link className="primary-action" href={siteConfig.bookingUrl}>Book et gratis intromøde <Icon name="diagonal" /></Link>
                  : <a className="primary-action" href={"#" + chapters[step].id}>Næste trin <Icon name="next" /></a>}
              </div>
            )}
          </div>
          <Machine workshop={workshop} />
        </div>
        <nav className="demo-index" aria-label="Fra besked til aftale">
          <h2>Fra besked til aftale</h2>
          <ol>
            {chapters.map(({ id, name, icon }, index) => (
              <li key={id}>
                <a href={"#" + id} aria-current={step === index + 1 ? "step" : undefined}>
                  <span><Icon name={icon} /></span>{name}
                </a>
                {index !== 3 && <Icon name="next" />}
              </li>
            ))}
          </ol>
        </nav>
      </div>
      <noscript><ol>{chapters.map(({ id, description }) => <li key={id}>{description}</li>)}</ol></noscript>
    </section>
  );
}
