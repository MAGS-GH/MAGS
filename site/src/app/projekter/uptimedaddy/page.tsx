import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/marketing/icon";
import { SiteFooter } from "@/components/marketing/site-footer";
import { SiteHeader } from "@/components/marketing/site-header";
import { siteConfig } from "@/lib/site-config";
import "../../home.css";
import "./uptimedaddy.css";

const title = "UptimeDaddy – fra alarm til genoprettet drift";
const description = "Hvordan jeg videreudvikler og driver UptimeDaddy, så et driftsteam kan samle fejl, overdrage ansvaret og holde brugerne orienteret.";
const path = "/projekter/uptimedaddy";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: path },
  openGraph: {
    type: "article",
    locale: "da_DK",
    title,
    description,
    url: path,
    images: [{ url: "/projects/uptimedaddy-status.webp", alt: "UptimeDaddys statusside med demodata" }],
  },
};

export default function UptimeDaddyPage() {
  return (
    <div className="home">
      <SiteHeader />
      <main id="indhold" className="editorial-shell">
        <article className="uptime-story">
          <header className="home-block split">
            <div>
              <Link className="demo-link" href="/#projekt-uptime"><Icon name="back" /> Alle projekter</Link>
              <h1>UptimeDaddy</h1>
              <p>Jeg overtog driften af et elevprojekt på Mercantec og byggede videre på målingerne. Min opgave var at samle relaterede fejl, sende alarmen til den rette vagt og stadig måle hver tjenestes nedetid præcist.</p>
              <Link className="primary-action" href={siteConfig.bookingUrl}>Tal med mig om drift <Icon name="diagonal" /></Link>
            </div>
            <Image src="/projects/uptimedaddy-status.webp" width={1369} height={919} alt="Eksempel på en offentlig statusside, hvor booking, kalender og login igen er i drift." unoptimized />
          </header>

          <section className="home-block uptime-incident">
            <div className="home-block split">
              <div>
                <h2>Hvornår kan kunden booke igen?</h2>
                <p>Kalenderen kan være i drift igen, før kunden kan bestille tid. Derfor måler UptimeDaddy nedetiden for hver tjeneste, selv når teamet håndterer fejlene samlet.</p>
              </div>
              <ol>
                <li><time dateTime="09:00">09.00</time><p>I dette eksempel svigter kalenderen og det bookingsystem, der bruger den. UptimeDaddy samler fejlene i én sag og sender én alarm til vagten.</p></li>
                <li><time dateTime="09:02">09.02</time><p>Vagten skriver på den offentlige statusside, at eksisterende aftaler stadig gælder. Teamets interne noter bliver i hændelsesloggen.</p></li>
                <li><time dateTime="09:05">09.05</time><p>Kalenderen svarer igen. Kunderne kan stadig ikke booke. Ved vagtskiftet beholder den nuværende vagt ansvaret, indtil en kollega accepterer at tage over.</p></li>
                <li><time dateTime="09:08">09.08</time><p>Kunderne kan booke igen. UptimeDaddy registrerer fem minutters nedetid for kalenderen og otte for bookingen, også hvis teamet først lukker sagen senere.</p></li>
              </ol>
            </div>
            <figure>
              <a href="/projects/uptimedaddy-incident.webp">
                <Image src="/projects/uptimedaddy-incident.webp" width={1850} height={1006} alt="Hændelsesloggen kl. 09.06. Kalenderen svarer igen, og Daniel afventer svar fra Sofie." unoptimized />
                <span>Vis i fuld størrelse <Icon name="diagonal" /></span>
              </a>
              <figcaption>Hændelsen set fra driftsteamets side. Begge skærmbilleder viser testdata.</figcaption>
            </figure>
          </section>

          <section className="home-block split uptime-work">
            <h2>Mit arbejde med UptimeDaddy</h2>
            <div>
              <p>Daniel, Kevin og Kim byggede den første version som et H5-projekt på Mercantec. Da jeg overtog driften, kunne platformen allerede måle, om et website svarede.</p>
              <p>Jeg udvidede platformen med en Discord-bot til alarmer, en fælles hændelseslog og offentlige statussider. Nu kan vagten undersøge fejlen og give brugerne besked fra samme sag.</p>
              <p>Jeg vedligeholder tjenesterne og ruller nye versioner ud med Docker. En tjeneste i Ruby sender målinger via MQTT til et API i .NET, der gemmer dem i PostgreSQL.</p>
              <p>En alarm kan blive forældet, mens den venter i kø. Derfor tjekker jeg før et nyt leveringsforsøg, om en kollega allerede har taget sagen, eller om tjenesten svarer igen.</p>
              <p>Automatiske test kontrollerer blandt andet, at ansvaret først skifter ved accept, og at tidspunktet for sagens lukning ikke ændrer den målte nedetid.</p>
              <div className="home-actions">
                <Link className="primary-action" href={siteConfig.bookingUrl}>Book et gratis intromøde <Icon name="diagonal" /></Link>
                <a className="demo-link" href="https://uptimedaddy.mercantec.tech/">Se UptimeDaddy <Icon name="diagonal" /></a>
              </div>
            </div>
          </section>
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}
