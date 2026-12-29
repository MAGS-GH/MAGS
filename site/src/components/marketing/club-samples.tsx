"use client";

import { useEffect, useState } from "react";
import "./club-samples.css";

function shuffled<T>(items: T[]) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function GroupSample() {
  const [roster, setRoster] = useState("Ida, Emil, Signe, Noah, Asta, Villads, Liva, Freja, Malte");
  const [count, setCount] = useState(3);
  const [groups, setGroups] = useState<string[][]>([]);
  const names = roster.split(/[,;\n]/).map(name => name.trim()).filter(Boolean);
  const groupCount = Math.min(count, Math.max(2, names.length));

  function draw() {
    const teams = Array.from({ length: groupCount }, (): string[] => []);
    shuffled(names).forEach((name, index) => teams[index % teams.length].push(name));
    setGroups(teams);
  }

  return (
    <div className="group-sample">
      <label>
        Fornavne
        <small>Adskil med komma eller linjeskift</small>
        <textarea rows={2} autoComplete="off" spellCheck={false} value={roster} onChange={event => {
          setRoster(event.target.value);
          setGroups([]);
        }} />
      </label>
      <div className="group-actions">
        <label>
          Grupper
          <select value={groupCount} onChange={event => {
            setCount(Number(event.target.value));
            setGroups([]);
          }}>
            {[2, 3, 4, 5, 6].map(n => <option key={n} disabled={n > names.length}>{n}</option>)}
          </select>
        </label>
        <button type="button" disabled={names.length < 2} onClick={draw}>
          {groups.length ? "Bland igen" : "Dan grupper"}
        </button>
      </div>
      <div role="status" className="group-result">
        {names.length < 2 ? "Skriv mindst to navne." : groups.map((group, index) => (
          <div key={index}><strong>Gruppe {index + 1}</strong>{group.join(", ")}</div>
        ))}
      </div>
    </div>
  );
}

const shapes = [
  { name: "Cirkel", symbol: "●" },
  { name: "Trekant", symbol: "▲" },
  { name: "Stjerne", symbol: "★" },
  { name: "Rombe", symbol: "◆" },
];
const cards = [...shapes, ...shapes];

export function ClubSample() {
  const [deck, setDeck] = useState<typeof cards | null>(null);
  const [open, setOpen] = useState<number[]>([]);
  const [found, setFound] = useState<number[]>([]);
  const [turns, setTurns] = useState(0);

  useEffect(() => {
    if (open.length !== 2) return;
    const timer = window.setTimeout(() => setOpen([]), 1200);
    return () => window.clearTimeout(timer);
  }, [open]);

  function flip(index: number) {
    if (found.includes(index) || open.includes(index)) return;
    if (!deck) setDeck(shuffled(cards));
    if (!deck || open.length !== 1) {
      setOpen([index]);
      return;
    }
    setTurns(turns + 1);
    if (deck[open[0]] === deck[index]) {
      setFound([...found, open[0], index]);
      setOpen([]);
    } else {
      setOpen([open[0], index]);
    }
  }

  function restart() {
    setDeck(shuffled(cards));
    setOpen([]);
    setFound([]);
    setTurns(0);
  }

  const won = found.length === cards.length;
  const message = won ? "Alle fire par! Flot spillet."
    : open.length === 2 ? "To forskellige. Prøv igen!"
    : open.length === 1 ? "Find det andet kort."
    : found.length ? "Find næste par!"
    : "Vend to kort ad gangen.";

  return (
    <div className="club-sample">
      <div className="club-score">
        <strong>{found.length / 2} af {shapes.length} par</strong>
        <span>{turns} forsøg</span>
      </div>
      <div className="club-cards">
        {(deck ?? cards).map((card, index) => {
          const paired = found.includes(index);
          const visible = paired || open.includes(index);
          return (
            <button type="button" key={index} aria-disabled={visible} data-paired={paired}
              aria-label={`Kort ${index + 1}${visible ? ", " + card.name : ""}${paired ? ", par fundet" : ""}`}
              onClick={() => flip(index)}>
              {visible ? card.symbol : index + 1}
            </button>
          );
        })}
      </div>
      <div className="club-actions">
        <span role="status">{message}<span className="sr-only"> {turns} forsøg.</span></span>
        <button type="button" onClick={restart}>Nyt spil</button>
      </div>
    </div>
  );
}
