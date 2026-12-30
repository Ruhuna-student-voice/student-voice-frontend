// useEffect + useState: used to find which step is visible while scrolling
import { useEffect, useState } from 'react';
// useLocation: reads the #step-3 part of the link (used by the chatbot)
import { useLocation } from 'react-router-dom';
// Icons used as illustrations for each step
import { UserCheck, FileSearch, Laptop, ClipboardList, Scale, FileCheck } from 'lucide-react';
// The guideline text now lives in ONE file, shared with the chatbot
import { GUIDELINES } from '../data/guidelines';

// Which icon belongs to which step (matched by id)
const ICONS = {
  'step-1': UserCheck,
  'step-2': FileSearch,
  'step-3': Laptop,
  'step-4': ClipboardList,
  'step-5': Scale,
  'step-6': FileCheck,
};

export default function GuidelinesPage() {
  // Which step is currently active in the left menu
  const [active, setActive] = useState('step-1');
  // hash = "#step-3" when the chatbot sends the student here
  const { hash } = useLocation();

  // If the link has a #step, scroll to that step
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [hash]);

  // Runs once: watches the step cards while the user scrolls
  useEffect(() => {
    // The observer tells us when a card enters the "reading area" of the screen
    const observer = new IntersectionObserver(
      (entries) => {
        // Go through each card that changed
        entries.forEach((entry) => {
          // If the card is inside the reading area, make it the active step
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      // Reading area = a thin band near the top-middle of the screen
      { rootMargin: '-25% 0px -65% 0px' }
    );
    // Start watching every step card
    GUIDELINES.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    });
    // Stop watching when the page is closed
    return () => observer.disconnect();
  }, []);

  // Smoothly scroll to a step when the user clicks the left menu
  const goTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    // Page area with light background
    <main className="min-h-screen bg-slate-50 px-4 py-8">
      {/* Centered layout: menu on the left (desktop only), content on the right */}
      <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[220px_1fr]">
        {/* ---------- Left menu (hidden on phones) ---------- */}
        <aside className="hidden lg:block">
          {/* Sticky: stays on screen while scrolling */}
          <nav className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            {/* Small purple title */}
            <p className="mb-3 px-2 text-xs font-semibold text-brand">Procedure Steps</p>
            {/* One button for each step */}
            <ul className="space-y-1">
              {GUIDELINES.map((s, i) => (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => goTo(s.id)}
                    // Active step = light purple background + bold text
                    className={`w-full rounded-xl px-3 py-2.5 text-left text-xs transition
                      ${active === s.id
                        ? 'bg-purple-100 font-semibold text-navy'
                        : 'text-slate-700 hover:bg-slate-50'}`}
                  >
                    {/* Example: "1. Verify Eligibility" */}
                    {i + 1}. {s.short}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        {/* ---------- Right side: hero + step cards ---------- */}
        <div className="space-y-5">
          {/* Hero card at the top */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-7">
            {/* Small purple label */}
            <p className="text-xs font-medium text-brand">Student Advocacy &amp; Governance Charter</p>
            {/* Big serif title */}
            <h1 className="mt-2 font-serif text-3xl font-bold text-navy md:text-4xl">
              How to Submit &amp; Resolve a University Grievance
            </h1>
            {/* Short description */}
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600">
              Every enrolled student has the right to a fair, confidential, and timely review of
              academic or campus concerns. Follow these six steps to prepare and track your
              submission.
            </p>
          </section>

          {/* One card for each step */}
          {GUIDELINES.map(({ id, title, description }, i) => {
            // pick this step's icon
            const Icon = ICONS[id];
            return (
              // scroll-mt-24 keeps the card below the sticky header when scrolled to
              <section
                key={id}
                id={id}
                className="flex scroll-mt-24 items-center justify-between gap-6 rounded-2xl border
                  border-slate-200 bg-white p-6 shadow-sm md:p-7"
              >
                {/* Left side: step number, title, text */}
                <div>
                  {/* Example: "Step 1" */}
                  <p className="text-xs font-medium text-brand">Step {i + 1}</p>
                  {/* Serif title */}
                  <h2 className="mt-1 font-serif text-xl font-bold text-navy md:text-2xl">{title}</h2>
                  {/* Description (comes from guidelines.js) */}
                  <p className="mt-2 max-w-lg text-sm leading-relaxed text-slate-600">{description}</p>
                </div>

                {/* Right side: illustration box (hidden on very small phones) */}
                {/* To use a real image: replace the <Icon /> with <img src="/guides/step1.png" alt="" /> */}
                <div className="hidden h-28 w-28 shrink-0 items-center justify-center rounded-2xl
                  border border-slate-100 bg-gradient-to-br from-purple-50 to-slate-50 sm:flex">
                  {Icon && <Icon size={48} strokeWidth={1.5} className="text-primary" />}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </main>
  );
}