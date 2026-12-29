"use client";

import { useState } from "react";
import "./operations-samples.css";

const incident = [
  { minute: 0, message: "Kalender og booking svigter samtidig. Daniel får én alarm for begge fejl." },
  { minute: 2, message: "Daniel skriver på statussiden, at eksisterende aftaler stadig gælder." },
  { minute: 5, message: "Kalenderen svarer igen. Daniel beholder ansvaret, indtil Sofie accepterer at tage over." },
  { minute: 8, message: "Kunderne kan booke igen. Begge tjenester er i drift, men nedetiden var forskellig." },
];

const services = [
  { name: "Kalender", recovered: 5 },
  { name: "Booking", recovered: 8 },
];

export function UptimeSample() {
  const [step, setStep] = useState(incident[2]);
  return (
    <div className="ops-sample">
      <div className="ops-times" role="group" aria-label="Vælg tidspunkt i sagen">
        {incident.map((event) => (
          <button key={event.minute} type="button" aria-pressed={step === event} onClick={() => setStep(event)}>
            09.0{event.minute}
          </button>
        ))}
      </div>
      <div aria-live="polite" aria-atomic="true">
        {services.map(({ name, recovered }) => (
          <div className="ops-service" key={name}>
            <div className="ops-line">
              <strong>{name}</strong>
              <span>{step.minute >= recovered ? "I drift" : "Nede"}</span>
              <span>{Math.min(step.minute, recovered)} min. nede</span>
            </div>
            <div className="ops-track" aria-hidden="true">
              <i style={{ transform: `scaleX(${Math.min(step.minute, recovered) / 8})` }} />
            </div>
          </div>
        ))}
        <div className="ops-summary">
          <strong>Én sag for begge tjenester</strong>
          <div>{step.message}</div>
        </div>
      </div>
    </div>
  );
}

const meetings = [
  { name: "Planlægning", time: "08.00–09.30", hours: 1.5 },
  { name: "Workshop", time: "10.00–13.00", hours: 3 },
  { name: "Evaluering", time: "13.30–15.00", hours: 1.5 },
];
const budget = 6;
const hoursText = (hours: number) => hours.toLocaleString("da-DK") + " t";

export function ReportSample() {
  const [selected, setSelected] = useState([true, true, false]);
  const used = meetings.reduce((sum, meeting, index) => sum + (selected[index] ? meeting.hours : 0), 0);
  return (
    <div className="ops-sample">
      <div className="ops-line"><strong>Mandag 9. marts</strong><span>Outlook</span></div>
      {meetings.map(({ name, time, hours }, index) => (
        <label className="ops-meeting" key={name}>
          <input type="checkbox" checked={selected[index]} onChange={() => {
            setSelected((items) => items.map((value, i) => i === index ? !value : value));
          }} />
          <span><strong>{name}</strong> {time}</span>
          <strong>{hoursText(hours)}</strong>
        </label>
      ))}
      <div className="ops-summary" aria-live="polite" aria-atomic="true">
        <div className="ops-line">
          <span>{hoursText(used)} af {hoursText(budget)} brugt</span>
          <strong>{hoursText(budget - used)} tilbage</strong>
        </div>
        <div className="ops-track" aria-hidden="true">
          <i style={{ transform: `scaleX(${used / budget})` }} />
        </div>
      </div>
    </div>
  );
}
