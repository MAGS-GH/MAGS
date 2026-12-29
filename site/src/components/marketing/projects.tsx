"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ClubSample, GroupSample } from "./club-samples";
import { Icon } from "./icon";
import { CodeSample, SubmissionSample } from "./learning-samples";
import { ReportSample, UptimeSample } from "./operations-samples";
import "./projects.css";

const projects = [
  {
    id: "learn", name: "GF2 Learn", domain: "learn.gf2.dk", field: "Interaktiv læring",
    title: "Kode fra", emphasis: "første minut.",
    description: "Jeg har bygget et læringsrum, hvor elever kan skrive C#, køre koden og få feedback direkte i browseren. Ingen installation nødvendig.",
    screen: "learn-exercise", art: "/projects/learn-island.webp", alt: "Kodeopgave i GF2 Learn",
    action: "Prøv en kodeopgave", Sample: CodeSample,
    task: "Løkken lægger tallene sammen fra 1 til det valgte sluttal. Kan du få summen til at blive 15?",
  },
  {
    id: "uptime", name: "UptimeDaddy", domain: "uptimedaddy.mercantec.tech", field: "Overvågning og drift",
    title: "To fejl.", emphasis: "Én alarm.",
    description: "Når kalenderen svigter, kan bookingen også gå ned. Jeg har udvidet UptimeDaddy, så vagten kan samle fejlene i én sag og holde kunderne orienteret.",
    screen: "uptimedaddy-status", art: "/projects/uptime-mascot.webp", alt: "Offentlig statusside med testdata",
    action: "Følg nedbruddet", Sample: UptimeSample,
    task: "Vælg et tidspunkt, og se, hvornår kunderne igen kan booke en tid.",
  },
  {
    id: "projekt", name: "Projekt", domain: "projekt.gf2.dk", field: "Integration med Outlook",
    title: "Fra møder", emphasis: "til regnskab.",
    description: "Hvor meget af timebudgettet er brugt? Jeg har koblet Outlook til en rapport, så teamet kan godkende møder og følge timeforbruget uden at taste det hele igen.",
    screen: "projekt-report", art: "/workshop/book.webp", alt: "Projektrapport med timer pr. måned og samlet forbrug baseret på testdata",
    action: "Beregn timer", Sample: ReportSample,
    task: "Vælg de møder, der skal med i projektregnskabet. Hvor mange timer er der tilbage i budgettet?",
  },
  {
    id: "lup", name: "LUP", domain: "lup.dk", field: "Læringsplatform",
    title: "Hvilken kode", emphasis: "blev afleveret?",
    description: "På LUP har jeg været med til at koble GitHub til undervisningen. Læreren kan se den afleverede kode, selv når eleven arbejder videre.",
    screen: "lup-courses", art: "/projects/lupp.webp", alt: "Undervisningsprojekter på LUP",
    action: "Se en aflevering", Sample: SubmissionSample,
    task: "En elev har rettet en fejl efter aflevering. Skift mellem de to versioner af opgaven.",
  },
  {
    id: "klassegrej", name: "Klassegrej", domain: "klassegrej.mags.dk", field: "Værktøjer til undervisning",
    title: "Hele klassen", emphasis: "i grupper.",
    description: "Når en elev er syg, skal grupperne gå op på ny. Jeg har samlet gruppedannelse, timere og tavler i ét værktøj, der kan åbnes midt i timen uden login.",
    screen: "klassegrej-tools", art: "/projects/class-wheel.webp", alt: "Udvalget af værktøjer i Klassegrej",
    action: "Dan grupper", Sample: GroupSample,
    task: "Tilpas listen, og fordel eleverne i jævne grupper. Navnene bliver i denne fane.",
  },
  {
    id: "vusk", name: "VUSK", domain: "vusk.mags.dk", field: "Spil og fællesskab",
    title: "Fra spilidé", emphasis: "til spilhal.",
    description: "Hvordan får man sit første spil ud til vennerne? Jeg har bygget en spilhal til Viborg Ungdomsskole, hvor unge kan teste deres spil og dele dem efter en mentors godkendelse.",
    screen: "vusk-clubs", art: "/projects/vusk-arcade.webp", alt: "Viborg Ungdomsskoles to spilklubber",
    action: "Prøv et vendespil", Sample: ClubSample,
    task: "Find de fire par i dette lille eksempel på et browserspil.",
  },
];

function projectIndex() {
  return projects.findIndex(({ id }) => location.hash === "#projekt-" + id);
}

function ProjectStage({ project, expand, change }: {
  project: typeof projects[number];
  expand: () => void;
  change: (offset: number) => void;
}) {
  const start = useRef<{ x: number; y: number } | null>(null);
  return (
    <button className="project-stage" type="button" aria-label={"Forstør skærmbillede fra " + project.name}
      onClick={expand}
      onPointerMove={event => {
        if (event.pointerType !== "mouse") return;
        const el = event.currentTarget;
        const rect = el.getBoundingClientRect();
        el.style.setProperty("--turn", ((event.clientX - rect.left) / rect.width - .5) * 12 + "deg");
        el.style.setProperty("--pitch", (.5 - (event.clientY - rect.top) / rect.height) * 10 + "deg");
      }}
      onPointerLeave={event => {
        event.currentTarget.style.removeProperty("--turn");
        event.currentTarget.style.removeProperty("--pitch");
      }}
      onTouchStart={event => {
        const touch = event.touches[0];
        start.current = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
      }}
      onTouchEnd={event => {
        if (!start.current) return;
        const dx = event.changedTouches[0].clientX - start.current.x;
        const dy = event.changedTouches[0].clientY - start.current.y;
        start.current = null;
        if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 1.5)) change(dx < 0 ? 1 : -1);
      }}>
      <span className="project-orbit" aria-hidden="true" />
      <span key={project.id} className="project-scene">
        <span className="project-device">
          <Image src={"/projects/" + project.screen + ".webp"} alt={project.alt} width={1600} height={1000} unoptimized loading="eager" />
        </span>
        <Image className="project-art" src={project.art} alt="" width={540} height={540} unoptimized loading="eager" />
      </span>
      <span className="project-zoom"><Icon name="expand" /></span>
    </button>
  );
}

export function Projects() {
  const [index, setIndex] = useState(0);
  const example = useRef<HTMLDialogElement>(null);
  const picture = useRef<HTMLDialogElement>(null);
  const project = projects[index];
  const { id, name, domain } = project;

  useEffect(() => {
    const followLink = () => {
      const current = projectIndex();
      if (current >= 0) setIndex(current);
    };
    followLink();
    window.addEventListener("hashchange", followLink);
    return () => window.removeEventListener("hashchange", followLink);
  }, []);

  function select(next: number) {
    const selected = (next + projects.length) % projects.length;
    setIndex(selected);
    history.replaceState(history.state, "", "#projekt-" + projects[selected].id);
  }

  return (
    <section className="portfolio" id="projekter" data-project={id} aria-label="Udvalgte projekter" aria-roledescription="karrusel">
      <h1 className="sr-only">Webapps, integrationer og drift med MAGS Solutions</h1>
      {projects.map(item => <span className="project-anchor" key={item.id} id={"projekt-" + item.id} />)}
      <div className="editorial-shell portfolio-inner">
        <div className="project-hero">
          <div className="project-copy">
            <div className="project-label">
              <strong>{name}</strong>
              <span>{project.field}</span>
            </div>
            <div aria-live="polite" aria-atomic="true">
              <div key={id} className="project-intro">
                <h2>{project.title}<br /><span>{project.emphasis}</span></h2>
                <p>{project.description}</p>
              </div>
            </div>
            <div className="home-actions">
              <button type="button" className="primary-action" onClick={() => example.current?.showModal()}>
                <Icon name="play" /> {project.action}
              </button>
              {id === "uptime"
                ? <Link className="demo-link" href="/projekter/uptimedaddy">Læs casen <Icon name="next" /></Link>
                : <a className="demo-link" href={"https://" + domain + "/"}>{domain} <Icon name="diagonal" /></a>}
            </div>
          </div>
          <ProjectStage project={project} expand={() => picture.current?.showModal()} change={offset => select(index + offset)} />
        </div>

        <div className="project-picker" role="group" aria-label="Vælg projekt"
          onKeyDown={event => {
            if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
            event.preventDefault();
            const next = (index + (event.key === "ArrowRight" ? 1 : -1) + projects.length) % projects.length;
            select(next);
            event.currentTarget.querySelectorAll<HTMLButtonElement>(".project-option")[next].focus({ preventScroll: true });
          }}>
          <button type="button" className="project-arrow" aria-label="Forrige projekt" onClick={() => select(index - 1)}><Icon name="back" /></button>
          <div className="project-options">
            {projects.map((item, i) => (
              <button type="button" className="project-option" key={item.id} aria-pressed={i === index} onClick={() => select(i)}>
                <Image src={"/projects/" + item.id + ".webp"} width={48} height={48} alt="" unoptimized />
                {item.name}
              </button>
            ))}
          </div>
          <button type="button" className="project-arrow" aria-label="Næste projekt" onClick={() => select(index + 1)}><Icon name="next" /></button>
        </div>
        <noscript>{projects.map(item => <p key={item.id}><a href={"https://" + item.domain}>{item.name}</a> – {item.description}</p>)}</noscript>
      </div>

      <dialog ref={example} className="project-dialog project-example" aria-labelledby="sample-title"
        onClick={e => { if (e.target === e.currentTarget) example.current?.close(); }}>
        <div className="sample-inner">
          <header>
            <h2 id="sample-title">{name} <span>Demo</span></h2>
            <button type="button" aria-label="Luk eksempel" onClick={() => example.current?.close()}><Icon name="close" /></button>
          </header>
          <p>{project.task}</p>
          {projects.map(({ id: key, Sample }) => (
            <div key={key} hidden={id !== key}><Sample /></div>
          ))}
          <footer>
            <a className="demo-link" href={"https://" + domain + "/"}>Åbn {name} <Icon name="diagonal" /></a>
            {id === "uptime" && <Link className="demo-link" href="/projekter/uptimedaddy">Læs casen <Icon name="next" /></Link>}
          </footer>
        </div>
      </dialog>
      <dialog ref={picture} className="project-dialog project-picture" aria-label={name}
        onClick={e => { if (e.target === e.currentTarget) picture.current?.close(); }}>
        <header>
          <strong>{project.alt}</strong>
          <button type="button" aria-label="Luk skærmbillede" onClick={() => picture.current?.close()}><Icon name="close" /></button>
        </header>
        <a href={"/projects/" + project.screen + ".webp"} target="_blank" rel="noopener">
          <Image src={"/projects/" + project.screen + ".webp"} width={1600} height={1000} alt={project.alt} unoptimized loading="eager" />
          <span>Åbn i fuld størrelse <Icon name="diagonal" /></span>
        </a>
      </dialog>
    </section>
  );
}
