"use client";

import { useState } from "react";
import { Icon } from "./icon";

export function CodeSample() {
  const [limit, setLimit] = useState(3);
  const [result, setResult] = useState<number | null>(null);

  function runLoop() {
    let sum = 0;
    for (let i = 1; i <= limit; i++) sum += i;
    setResult(sum);
  }

  return (
    <div className="learning-sample">
      <pre><code>{"int sum = 0;\n\nfor (int i = 1; i <= "}<mark>{limit}</mark>{"; i++)\n{\n    sum += i;\n}\nConsole.WriteLine(sum);"}</code></pre>
      <div className="loop-actions">
        <label>Sluttal {limit}
          <input type="range" min="1" max="10" value={limit} onChange={event => {
            setLimit(Number(event.target.value));
            setResult(null);
          }} />
        </label>
        <button type="button" onClick={runLoop}><Icon name="play" /> Kør løkken</button>
      </div>
      <output>
        {result === null ? "Træk i skyderen, og kør løkken." :
          Array.from({ length: limit }, (_, i) => i + 1).join(" + ") + " = " + result +
          (result === 15 ? ". Korrekt!" : result < 15 ? ". Prøv et højere sluttal." : ". Prøv et lavere sluttal.")}
      </output>
    </div>
  );
}

export function SubmissionSample() {
  const [latest, setLatest] = useState(false);
  return (
    <div className="learning-sample">
      <div className="code-versions" role="group" aria-label="Kodeversion">
        <button type="button" aria-pressed={!latest} onClick={() => setLatest(false)}>Afleveret kl. 10.00</button>
        <button type="button" aria-pressed={latest} onClick={() => setLatest(true)}>Rettet kl. 10.12</button>
      </div>
      <pre><code>{"int pris = 50;\nint antal = 2;\n\nint total = pris "}<mark>{latest ? "*" : "+"}</mark>{" antal;"}</code></pre>
      <output>{latest
        ? "100 kr. Eleven har rettet beregningen. Den oprindelige aflevering er stadig tilgængelig."
        : "52 kr. Eleven lægger pris og antal sammen. Underviseren kan give feedback på netop den linje."}</output>
    </div>
  );
}
