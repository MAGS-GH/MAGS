"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { siteConfig } from "@/lib/site-config";
import { ClubSample, GroupSample } from "./club-samples";
import { Icon } from "./icon";
import { CodeSample, SubmissionSample } from "./learning-samples";
import { ReportSample, UptimeSample } from "./operations-samples";
import "./projects.css";

const projects = [
  {
    id: "learn", name: "GF2 Learn", domain: "learn.gf2.dk",
    stack: ["C#", "Blazor WebAssembly", "Roslyn"],
    description: "Jeg har bygget en kodeeditor, der kompilerer C# i browseren og forklarer fejl på dansk. Eleverne kan gå i gang uden at installere noget.",
    challenge: "Hvordan kører et helt hold C# uden at installere udviklingsværktøjer?",
    decisions: [
      ["Kompilering på elevens computer", "Jeg bruger Blazor WebAssembly til at køre .NET i browseren. Her kompilerer Roslyn elevens C# til et program, som jeg indlæser direkte fra hukommelsen."],
      ["Fejl på den rigtige linje", "Jeg kobler fejl fra compileren til linjerne i elevens egen kode. For eksempel bliver fejlkoden CS1002 til beskeden »Der mangler et semikolon«."],
      ["Feedback med det samme", "Jeg sammenligner programmets output med opgavens forventede svar. Eleven kan ændre en linje og se, om det løser opgaven."],
    ],
    screen: "learn-exercise", art: "/projects/learn-island.webp", alt: "Kodeopgave i GF2 Learn",
    Sample: CodeSample,
    task: "Prøv en forenklet udgave af en løkkeopgave. Kan du vælge et sluttal, så summen af tallene fra 1 til sluttallet bliver 15?",
  },
  {
    id: "uptime", name: "UptimeDaddy", domain: "uptimedaddy.mercantec.tech",
    stack: ["ASP.NET Core", "PostgreSQL", "MQTT", "Docker"],
    description: "Jeg har koblet overvågning og vagtplaner sammen. Fejl i afhængige tjenester kan udløse én samlet alarm, mens systemet måler nedetiden for hver tjeneste.",
    challenge: "Hvordan undgår vagten flere alarmer for ét nedbrud?",
    decisions: [
      ["Fra måling til hændelse", "Jeg overtog driften af et elevprojekt og byggede videre på målingerne fra Ruby. De kommer via MQTT til et API i .NET, der kan samle fejl i afhængige tjenester."],
      ["En alarm kan blive forældet", "Jeg gemmer leveringsforsøg i PostgreSQL. Hvis en afsendelse fejler, tjekker systemet inden næste forsøg, om en vagt har taget sagen, eller driften er genoprettet."],
      ["Nedetid pr. tjeneste", "Jeg registrerer, hvornår hver tjeneste svarer igen. En kalender kan have været nede i fem minutter og bookingen i otte, selv om de deler én sag."],
    ],
    screen: "uptimedaddy-status", art: "/projects/uptime-mascot.webp", alt: "Offentlig statusside med testdata",
    Sample: UptimeSample,
    task: "Vælg et tidspunkt i eksemplet, og se, hvornår kunderne igen kan booke en tid.",
  },
  {
    id: "projekt", name: "Projekt", domain: "projekt.gf2.dk",
    stack: ["Node.js", "Microsoft Graph", "JavaScript"],
    description: "Jeg har koblet Outlook til et timeregnskab og bygget en model, der foreslår kategorier ud fra tidligere valg. Ved tvivl lader den brugeren afgøre det.",
    challenge: "Hvilke mødetimer hører til hvilken projektaktivitet?",
    decisions: [
      ["Én rapport fra flere kalendere", "Med Node.js og Microsoft Graph henter jeg møder fra egne og delte Outlook-kalendere. Teamet kan skelne mellem planlagte og allerede afholdte timer."],
      ["Lokal tekstklassifikation", "I browseren vægter jeg ordene i mødeemnet med TF-IDF. Jeg bruger cosinuslighed til at sammenligne med kategorier, nøgleord og møder, som brugeren tidligere har placeret."],
      ["Brugeren har sidste ord", "Hvis de bedste bud ligger for tæt, undlader modellen at foreslå en kategori. Et forslag påvirker først rapporten, når brugeren godkender det."],
    ],
    screen: "projekt-report", art: "/workshop/book.webp", alt: "Projektrapport med timer pr. måned og samlet forbrug baseret på testdata",
    Sample: ReportSample,
    task: "Vælg de møder, der skal med i dette eksempel på et projektregnskab. Hvor mange timer er der tilbage i budgettet?",
  },
  {
    id: "lup", name: "LUP", domain: "lup.dk",
    stack: ["C#", "EF Core", "PostgreSQL", "GitHub API"],
    description: "Jeg har koblet afleveringer i LUP til GitHub. Læreren kan følge et link til den version, eleven afleverede, selv om eleven siden har rettet koden.",
    challenge: "Hvad sker der med en aflevering, hvis GitHub ikke svarer?",
    decisions: [
      ["En revision for hver aflevering", "I LUP gemmer jeg tekst, filer, deltagere og tidspunkt samlet i PostgreSQL. Det gør det muligt at følge en opgave gennem flere afleveringer."],
      ["Den konkrete kodeversion", "Mit API i ASP.NET Core slår elevens repository op via GitHub Classroom. Jeg gemmer et link til det konkrete commit sammen med afleveringen."],
      ["Når GitHub ikke svarer", "Jeg giver opslaget seks sekunder. Hvis det fejler, gemmer jeg stadig afleveringen og markerer, at referencen mangler. Så kan læreren se, hvad der kom ind til tiden."],
    ],
    screen: "lup-courses", art: "/projects/lupp.webp", alt: "Undervisningsprojekter på LUP",
    Sample: SubmissionSample,
    task: "En elev har rettet en fejl efter aflevering. Skift mellem de to versioner af opgaven.",
  },
  {
    id: "klassegrej", name: "Klassegrej", domain: "klassegrej.mags.dk",
    stack: ["React", "TypeScript", "ASP.NET Core", "SQLite"],
    description: "En lærer har samme tavle åben på to skærme. Jeg har bygget versionskontrol, så en gammel fane ikke kan overskrive det nyeste arbejde.",
    challenge: "Hvad sker der, når to skærme gemmer samme tavle?",
    decisions: [
      ["En version følger tavlen", "Når jeg indlæser tavlen i React, følger et versionsnummer med. Klienten sender nummeret tilbage, når læreren gemmer."],
      ["Databasen afgør konflikten", "Mit API opdaterer kun rækken i SQLite, hvis versionen stadig passer. Ellers svarer det med HTTP 409, og læreren kan åbne den nyeste tavle eller gemme sin egen kopi."],
      ["Et andet eksempel fra samme værktøj", "Til gruppedannelse blander jeg elevlisten med Fisher–Yates og fordeler eleverne på skift. Den største og mindste gruppe adskiller sig højst med én elev."],
    ],
    screen: "klassegrej-tools", art: "/projects/class-wheel.webp", alt: "Udvalget af værktøjer i Klassegrej",
    Sample: GroupSample,
    task: "Prøv min gruppefordeling. Tilpas listen, og fordel eleverne i jævne grupper. Navnene bliver i denne fane.",
  },
  {
    id: "vusk", name: "VUSK", domain: "vusk.mags.dk",
    stack: ["TypeScript", "Three.js", ".NET", "PostgreSQL"],
    description: "Jeg har bygget en spilhal til Viborg Ungdomsskole. Her kan unge teste deres kode isoleret fra resten af siden, før en mentor godkender spillet.",
    challenge: "Hvordan lader man elever afprøve deres egen kode på en fælles platform?",
    decisions: [
      ["Kontrol af spilpakken", "Mit API i ASP.NET Core gennemgår ZIP-filen og sætter grænser for både filantal og udpakket størrelse, før spillet kan afprøves."],
      ["Adskilt fra platformen", "Jeg afvikler spillet i en isoleret iframe i browseren. Det giver eleverne en privat prøvevisning, før de sender spillet til en mentor."],
      ["Én godkendt version ad gangen", "Jeg arkiverer den gamle version og udgiver den nye i samme PostgreSQL-transaktion. Rækkelåse sørger for, at to mentorer ikke overskriver hinandens godkendelser."],
    ],
    screen: "vusk-clubs", art: "/projects/vusk-arcade.webp", alt: "Viborg Ungdomsskoles to spilklubber",
    Sample: ClubSample,
    task: "Find de fire par i dette lille eksempel på et browserspil.",
  },
];

function projectIndex() {
  return projects.findIndex(({ id }) => location.hash === "#projekt-" + id);
}

function TechStack({ technologies }: { technologies: string[] }) {
  return (
    <ul className="project-stack" aria-label="Teknologier">
      {technologies.map(tech => <li key={tech}>{tech}</li>)}
    </ul>
  );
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
  const [demo, setDemo] = useState(false);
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

  function showWork(asDemo: boolean) {
    setDemo(asDemo);
    example.current?.showModal();
    example.current?.scrollTo(0, 0);
  }

  return (
    <section className="portfolio" id="projekter" data-project={id} aria-label="Udvalgte projekter" aria-roledescription="karrusel">
      {projects.map(item => <span className="project-anchor" key={item.id} id={"projekt-" + item.id} />)}
      <div className="editorial-shell portfolio-inner">
        <div className="project-hero">
          <div className="project-copy">
            <p className="developer-role">Fullstackudvikler og underviser</p>
            <h1>Mathias G.<br /><span>Steenberg</span></h1>
            <div aria-live="polite" aria-atomic="true">
              <div key={id} className="project-intro">
                <h2 className="sr-only">Mit arbejde med {name}</h2>
                <TechStack technologies={project.stack} />
                <p>{project.description}</p>
              </div>
            </div>
            <div className="home-actions">
              <button type="button" className="primary-action" onClick={() => showWork(false)}>
                Sådan løste jeg det <Icon name="next" />
              </button>
              <button type="button" className="demo-link" onClick={() => showWork(true)}>
                <Icon name="play" /> Prøv demo
              </button>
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
        <noscript>{projects.map(item => <p key={item.id}><a href={"https://" + item.domain}>{item.name}</a> – {item.description} {item.stack.join(", ")}.</p>)}</noscript>
      </div>

      <dialog ref={example} className="project-dialog project-example" aria-labelledby="sample-title"
        onClick={e => { if (e.target === e.currentTarget) example.current?.close(); }}>
        <div className="sample-inner">
          <header>
            <h2 id="sample-title">{name}</h2>
            <button type="button" aria-label="Luk eksempel" onClick={() => example.current?.close()}><Icon name="close" /></button>
          </header>
          <div className="sample-mode" role="group" aria-label="Visning">
            <button type="button" aria-pressed={!demo} onClick={() => setDemo(false)}>Mit arbejde</button>
            <button type="button" aria-pressed={demo} onClick={() => setDemo(true)}>Prøv demo</button>
          </div>
          <div className="technical-case" hidden={demo}>
            <h3>{project.challenge}</h3>
            <TechStack technologies={project.stack} />
            <dl>
              {project.decisions.map(([title, detail]) => (
                <div key={title}><dt>{title}</dt><dd>{detail}</dd></div>
              ))}
            </dl>
            {id === "uptime" && <Link className="demo-link" href="/projekter/uptimedaddy">Læs hele casen <Icon name="next" /></Link>}
          </div>
          <div className="sample-content" hidden={!demo}>
            <p>{project.task}</p>
            {projects.map(({ id: key, Sample }) => (
              <div key={key} hidden={id !== key}><Sample /></div>
            ))}
          </div>
          <footer>
            <Link className="primary-action" href={siteConfig.bookingUrl}>Book en snak <Icon name="diagonal" /></Link>
            <a className="demo-link" href={"https://" + domain + "/"}>Se {name} <Icon name="diagonal" /></a>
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
