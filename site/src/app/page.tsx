import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/marketing/icon";
import { Projects } from "@/components/marketing/projects";
import { SalonPreview } from "@/components/marketing/salon-preview";
import { SiteFooter } from "@/components/marketing/site-footer";
import { SiteHeader } from "@/components/marketing/site-header";
import { WorkshopStory } from "@/components/marketing/workshop-story";
import { mailtoHref, siteConfig } from "@/lib/site-config";
import "./home.css";

const services = [
  {
    title: "Webapps",
    lead: "Lad brugeren løse opgaven direkte i browseren.",
    example: "I GF2 Learn kan en elev prøve en løsning og se resultatet med det samme. Jeg bygger også selvbetjening til virksomheder, hvor kunden kan vælge en tid, ændre aftalen og få en bekræftelse.",
  },
  {
    title: "Integrationer",
    lead: "Brug de oplysninger, I allerede har.",
    example: "I Projekt henter jeg møder fra Outlook, så teamet kan godkende timerne uden at taste dem igen. Vi kan på samme måde undersøge, hvordan jeres kalender, kundesystem og regnskab kan dele data.",
  },
  {
    title: "Drift og cloud",
    lead: "Opdag nedbrud, og få besked til den rette person.",
    example: "I UptimeDaddy kan vagten samle relaterede fejl og dele status med brugerne. Jeg hjælper også med at sætte jeres løsning i drift og aftale ansvar for overvågning, backup og opdateringer.",
  },
];

export default function Home() {
  return (
    <div className="home" id="start">
      <SiteHeader home />
      <main id="indhold">
        <Projects />
        <section id="ydelser" className="offer">
          <div className="editorial-shell home-block split">
            <h2>Hvad kan jeg bygge for jer?</h2>
            <div className="offer-list">
              {services.map(({ title, lead, example }) => (
                <details key={title}>
                  <summary><span><strong>{title}</strong>{lead}</span><Icon name="plus" /></summary>
                  <p>{example}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <WorkshopStory />

        <section id="eksempler" className="editorial-shell home-block salon-example">
          <div>
            <h2>Prøv en booking i 3D</h2>
            <p>Træd ind i demosalonen som kunde. Vælg en behandling, find en tid hos en af tre frisører, og se aftalen i salonens kalender.</p>
            <Link href="/eksempler/frisoersalon" className="primary-action">Åbn 3D-salonen <Icon name="diagonal" /></Link>
          </div>
          <SalonPreview />
        </section>

        <section id="samarbejde" className="editorial-shell home-block split collaboration">
          <h2>Sådan arbejder vi sammen</h2>
          <ol>
            <li><div><h3>Vis mig, hvad der tager tid</h3><p>Vi følger én opgave fra start til slut og finder det sted, hvor I bruger mest tid på at vente, taste eller følge op.</p></div></li>
            <li><div><h3>Prøv den første version</h3><p>Jeg bygger den vigtigste del først. I prøver den med en opgave fra jeres hverdag, og vi justerer den sammen.</p></div></li>
            <li><div><h3>Tag løsningen i brug</h3><p>Jeg hjælper jer i gang, og vi aftaler, hvem der står for drift, opdateringer og support.</p></div></li>
          </ol>
        </section>

        <section id="om" className="editorial-shell home-block split about">
          <h2>Hej, jeg er Mathias.</h2>
          <div>
            <p>Jeg hedder Mathias Gaardsdal Steenberg og driver MAGS Solutions. Når I fortæller mig om jeres arbejde, taler I direkte med den udvikler, der skal bygge løsningen og få den i drift.</p>
            <Link className="demo-link" href="/virksomhed">Se virksomhedsoplysninger <Icon name="diagonal" /></Link>
          </div>
        </section>

        <section id="kontakt" className="home-contact">
          <div className="editorial-shell home-block">
            <h2>Hvad vil I gerne bruge mindre tid på?</h2>
            <p>Tag én arbejdsgang med til et gratis intromøde. På 30 minutter over Teams ser vi på, hvor det giver mening at starte.</p>
            <div className="home-actions">
              <Link href={siteConfig.bookingUrl} className="primary-action">
                Book et gratis intromøde <Icon name="diagonal" />
                <Image className="contact-key book-key" src="/workshop/book.webp" width={686} height={686} alt="" unoptimized />
              </Link>
              <a href={mailtoHref("Henvendelse fra mags.dk")} className="demo-link">
                {siteConfig.contactEmail} <Icon name="diagonal" />
                <Image className="contact-key mail-key" src="/workshop/mail.webp" width={686} height={686} alt="" unoptimized />
              </a>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
