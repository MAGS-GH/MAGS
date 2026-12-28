import Image from "next/image";
import Link from "next/link";
import { Icon } from "./icon";

const projects = [
  {
    name: "LUP",
    domain: "lup.dk",
    image: "lup",
    description: "LUP samler holdplaner, opgaver og feedback. Ved aflevering via GitHub kan underviseren se præcis den kode, eleven afleverede.",
  },
  {
    name: "Projekt",
    domain: "projekt.gf2.dk",
    image: "projekt",
    description: "Projektteamet henter møder fra Outlook, godkender forslag til kategorier og ser, hvor mange timer der er tilbage i budgettet.",
  },
  {
    name: "GF2 Learn",
    domain: "learn.gf2.dk",
    image: "learn",
    description: "Elever på grundforløbet skriver og kører C# i browseren, får feedback på opgaver og bruger Git til deres første projekter.",
  },
  {
    name: "Klassegrej",
    domain: "klassegrej.mags.dk",
    image: "klassegrej",
    description: "Undervisere kan danne grupper og starte en nedtælling uden login. Med en profil kan de gemme tavlen til næste time.",
  },
  {
    name: "VUSK",
    domain: "vusk.mags.dk",
    image: "arcade",
    description: "Unge på Viborg Ungdomsskole kan teste deres egne spil i browseren og få en mentor til at godkende dem til Spilhallen.",
  },
];

export function Projects() {
  return (
    <section id="projekter" className="editorial-shell home-block split projects" aria-labelledby="projects-title">
      <div>
        <h2 id="projects-title">Udvalgte projekter</h2>
        <p>Her er seks løsninger, jeg har været med til at udvikle og drive.</p>
        <Link className="project-feature" href="/projekter/uptimedaddy">
          <Image src="/projects/uptimedaddy-status.webp" width={1369} height={919} alt="" unoptimized />
          <h3>UptimeDaddy</h3>
          <p>Jeg har udvidet UptimeDaddy med alarmer på Discord, en hændelseslog og offentlige statussider. Følg en fejl fra første alarm, til kunderne kan booke igen.</p>
          <span className="demo-link">Læs om UptimeDaddy <Icon name="next" /></span>
        </Link>
      </div>
      <ul className="project-list">
        {projects.map(({ name, domain, image, description }) => (
          <li key={domain}>
            <a href={`https://${domain}/`}>
              <Image src={`/projects/${image}.webp`} alt="" width={132} height={132} unoptimized />
              <div>
                <h3>{name}</h3>
                <span>{domain} <Icon name="diagonal" /></span>
              </div>
              <p>{description}</p>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
