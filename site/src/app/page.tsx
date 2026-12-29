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

const skills = [
  {
    title: "Forretningslogik og datamodeller",
    stack: "C#, ASP.NET Core, EF Core og PostgreSQL",
    example: "Hvornår er en opgave afleveret, hvis GitHub ikke svarer? Jeg afklarer undtagelserne med jer og bygger reglerne ind i API’et og databasen. I LUP gemmer jeg selve afleveringen, selv når opslaget på GitHub fejler.",
  },
  {
    title: "Integrationer og automatisering",
    stack: "Node.js, Microsoft Graph, GitHub API og MQTT",
    example: "Jeg forbinder systemer og aftaler med jer, hvilke beslutninger der kan automatiseres. I et timeregnskab foreslår min model en kategori ud fra mødeemnet. Medarbejderen godkender forslaget, før det påvirker rapporten.",
  },
  {
    title: "Interaktive webapps",
    stack: "React, TypeScript, Blazor WebAssembly og Three.js",
    example: "Jeg bygger værktøjer, hvor brugeren kan afprøve en idé og se konsekvensen med det samme. Det kan være en kodeeditor, en digital tavle eller en 3D-model, der viser, hvordan en aftale bevæger sig gennem flere systemer.",
  },
  {
    title: "Drift og fejlhåndtering",
    stack: "Linux, Docker, PostgreSQL og UptimeDaddy",
    example: "Jeg sætter løsningen i drift og følger op på fejl. I UptimeDaddy har jeg bygget en alarmkø, som prøver igen ved leveringsfejl og kontrollerer, om alarmen stadig er relevant, før den bliver sendt.",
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
            <div className="offer-intro">
              <h2>Fra faglig viden til software</h2>
              <p>I kender reglerne i jeres fag. Min opgave er at finde de svære grænsetilfælde sammen med jer og omsætte dem til kode, der kan testes og drives.</p>
              <Link className="demo-link" href={siteConfig.bookingUrl}>Tal med mig om jeres opgave <Icon name="diagonal" /></Link>
            </div>
            <div className="offer-list">
              {skills.map(({ title, stack, example }) => (
                <details key={title}>
                  <summary><span><strong>{title}</strong>{stack}</span><Icon name="plus" /></summary>
                  <p>{example}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <WorkshopStory />

        <section id="eksempler" className="editorial-shell home-block salon-example">
          <div>
            <h2>Hvem har tid i kalenderen?</h2>
            <p>Jeg har bygget en 3D-salon i Three.js, hvor behandlingens varighed og valget af frisør afgør, hvilke tider kunden kan booke. Prøv at skifte frisør, og følg aftalen ind i kalenderen.</p>
            <Link href="/eksempler/frisoersalon" className="primary-action">Åbn 3D-salonen <Icon name="diagonal" /></Link>
          </div>
          <SalonPreview />
        </section>

        <section id="samarbejde" className="editorial-shell home-block split collaboration">
          <h2>Sådan arbejder vi sammen</h2>
          <ol>
            <li><div><h3>Vis mig den svære undtagelse</h3><p>Vi tager en konkret sag, hvor jeres nuværende system kommer til kort. Jeg spørger ind til data, ansvar og det resultat, I skal kunne stole på.</p></div></li>
            <li><div><h3>Afprøv det usikre først</h3><p>Jeg bygger den del, vi ved mindst om. Det kan være et opslag i et ældre system eller en beregning, vi skal kunne efterprøve med jeres egne eksempler.</p></div></li>
            <li><div><h3>Få løsningen i drift</h3><p>Jeg tester de kritiske regler, sætter løsningen i drift og viser jer, hvordan den virker. Vi aftaler, hvem der følger op på alarmer og ændringer.</p></div></li>
          </ol>
        </section>

        <section id="om" className="editorial-shell home-block split about">
          <h2>Udvikler og underviser</h2>
          <div>
            <p>Jeg hedder {siteConfig.owner}, driver MAGS Solutions og underviser i programmering på Mercantec.</p>
            <p>Som underviser er jeg vant til at forklare, hvorfor koden virker, og hvor den kan fejle. Det får I også, når vi arbejder sammen. I taler direkte med mig fra den første faglige afklaring til den dag, systemet går i drift.</p>
            <div className="home-actions">
              <a className="demo-link" href={siteConfig.githubUrl}>Min GitHub <Icon name="diagonal" /></a>
              <a className="demo-link" href={siteConfig.linkedinUrl}>LinkedIn <Icon name="diagonal" /></a>
            </div>
            <Link className="demo-link" href="/virksomhed">Se virksomhedsoplysninger <Icon name="diagonal" /></Link>
          </div>
        </section>

        <section id="kontakt" className="home-contact">
          <div className="editorial-shell home-block">
            <h2>Hvilken opgave driller jer?</h2>
            <p>Tag et eksempel med til et gratis intromøde. På 30 minutter over Teams ser vi på, hvad der gør opgaven svær, og hvilken del jeg ville afprøve først.</p>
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
