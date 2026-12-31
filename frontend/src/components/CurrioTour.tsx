import { useState } from 'react';

const steps = [
  { name: 'Import a playlist', detail: 'Start with a YouTube playlist and bring its lectures into one course.' },
  { name: 'Study by topic', detail: 'Open a lesson alongside your notes and practice questions.' },
  { name: 'Plan a session', detail: 'Give the next topic a time slot in your study plan.' },
];

export default function CurrioTour() {
  const [step, setStep] = useState(0);
  return (
    <section className="course-tour" aria-label="Currio walkthrough">
      <div>
        <h2>From playlist to study plan</h2>
        {steps.map(({ name, detail }, index) => (
          <button key={name} aria-pressed={index === step} onClick={() => setStep(index)}>
            <strong>{name}</strong>
            <span>{detail}</span>
          </button>
        ))}
      </div>
      <div className="course-example" aria-live="polite">
        <small className="byline">Currio · Example workflow</small>
        <strong>Data structures</strong>
        {step === 0 && <><p>YouTube playlist</p><p>Arrays · Sorting · Strings</p></>}
        {step === 1 && <><p>Arrays / Two pointers</p><p>Practice · Find a pair with a given sum in a sorted array.</p></>}
        {step === 2 && <><p>Monday · 9–10 AM</p><p>Practice two-pointer problems and review notes.</p></>}
      </div>
    </section>
  );
}
