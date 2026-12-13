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

const subscribe = (notify: () => void) => {
  window.addEventListener("hashchange", notify);
  return () => window.removeEventListener("hashchange", notify);
};
const readStep = () => chapters.findIndex(({ id }) => location.hash === "#" + id) + 1;
const initialStep = () => 0;
const motionQuery = "(prefers-reduced-motion: reduce)";
const listenToMotion = (notify: () => void) => {
  const preference = window.matchMedia(motionQuery);
  preference.addEventListener("change", notify);
  return () => preference.removeEventListener("change", notify);
};
const prefersStill = () => window.matchMedia(motionQuery).matches;
const staticPreview = () => true;

function Machine({ step, occupied }: { step: number; occupied: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<ReturnType<typeof mountWorkshop> | null>(null);
  const pointer = useRef<number | null>(null);
  const [unavailable, setUnavailable] = useState(false);
  const [live, setLive] = useState(false);
  const [paused, setPaused] = useState(false);
  const [inside, setInside] = useState(false);
  const reduced = useSyncExternalStore(listenToMotion, prefersStill, staticPreview);
  const peek = step === 0 && inside;
  const still = step === 0 ? (peek ? "indeni" : "overview") : chapters[step - 1].id + (occupied && step >= 3 ? "-optaget" : "");
  const selectCurrent = useEffectEvent(() => scene.current?.select(step, occupied, peek));

  useEffect(() => {
    const element = canvas.current;
    if (!element || reduced || unavailable || paused) return;
    let cancelled = false;
    const fail = () => { if (!cancelled) setUnavailable(true); };
    import("@/components/workshop/scene").then(({ mountWorkshop }) => {
      if (cancelled) return;
      scene.current = mountWorkshop(element, fail, () => { if (!cancelled) setLive(true); });
      selectCurrent();
    }).catch(fail);
    return () => {
      cancelled = true;
      scene.current?.dispose();
      scene.current = null;
      setLive(false);
    };
  }, [reduced, unavailable, paused]);

  useEffect(() => {
    scene.current?.select(step, occupied, peek);
  }, [step, occupied, peek]);

  return (
    <figure className="machine" data-renderer={live ? "webgl" : "still"}>
      <div className="machine-stage">
        {!live && <Image src={"/workshop/" + still + ".webp"} alt="" fill sizes="(max-width: 800px) 100vw, 58vw" unoptimized preload />}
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
          <button type="button" className="machine-peek" aria-pressed={peek} onClick={() => setInside(!inside)}>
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
  const step = useSyncExternalStore(subscribe, readStep, initialStep);
  const [occupied, setOccupied] = useState(false);
  const chapter = chapters[step - 1];
  const time = occupied ? "10.30" : "10.00";
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (step) heading.current?.focus({ preventScroll: true });
  }, [step]);
  return (
    <section className="workbench editorial-shell" aria-labelledby="forside-titel" id="start">
      {chapters.map(({ id }) => <span className="demo-anchor" key={id} id={id} />)}
      <div className="workbench-main">
        <div className="workbench-copy">
          <div className={chapter ? "sr-only" : undefined}>
            <h1 id="forside-titel">Færre klik.<br /><span>Mere tid.</span></h1>
            <p>Jeg bygger webapps og forbinder jeres systemer, så I slipper for at taste de samme oplysninger to gange.</p>
          </div>
          {!chapter ? (
            <div className="home-actions">
              <Link className="primary-action" href={siteConfig.bookingUrl}><span>Book <span className="wide-copy">et </span>gratis <span className="wide-copy">intro</span>møde</span> <Icon name="diagonal" /></Link>
              <a className="demo-link" href="#forespoergsel"><Icon name="play" /> Prøv 3D-demo</a>
            </div>
          ) : (
            <div className="demo-copy">
              <div className="demo-meta">
                <a href="#start"><Icon name="back" /> Tilbage</a>
                <span>Trin {step} af 4</span>
              </div>
              <div>
                <h2 ref={heading} tabIndex={-1}>{chapter.title}</h2>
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
        <Machine step={step} occupied={occupied} />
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
      <noscript><ol>{chapters.map(({ id, description }) => <li key={id}>{description}</li>)}</ol></noscript>
    </section>
  );
}
