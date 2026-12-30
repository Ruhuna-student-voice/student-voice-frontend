import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import HERO_IMG from '../assets/uni_pic.jpeg';
const iconProps = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  className: 'h-5 w-5',
};

const CARDS = [
  {
    title: 'Verify Details',
    text: 'Confirm your university registration number and receive a one-time security code to protect your identity.',
    tone: 'bg-purple-100 text-purple-700',
    icon: (
      <svg {...iconProps}>
        <path d="M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6l8-3z" />
        <path d="M9 12l2 2 4-4" />
      </svg>
    ),
  },
  {
    title: 'Submit Case',
    text: 'Select Complaint or Grievance, describe your concern clearly, and attach supporting documents in one guided form.',
    tone: 'bg-indigo-100 text-indigo-700',
    icon: (
      <svg {...iconProps}>
        <path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        <path d="M8 9h8M8 13h5" />
      </svg>
    ),
  },
  {
    title: 'Track Status',
    text: 'Enter your case reference ID at any time to follow live progress from committee review through final resolution.',
    tone: 'bg-green-100 text-green-600',
    icon: (
      <svg {...iconProps}>
        <path d="M3 17l6-6 4 4 8-8" />
        <path d="M15 7h6v6" />
      </svg>
    ),
  },
];

const navLinkClass = ({ isActive }) =>
  `py-1.5 text-[13px] transition-colors hover:text-purple-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400 ${
    isActive ? 'font-semibold text-purple-700' : 'font-medium text-slate-800'
  }`;

export default function HomePage() {
  const [lang, setLang] = useState('EN');
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      

      <main>
        {/* ---------- Hero ---------- */}
        <section className="bg-linear-to-tr from-slate-900 via-indigo-950 to-purple-800 px-4 py-7 text-white md:px-8 md:py-9">
          
          <div className="mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-2">
            <div>
              <h1 className="mb-5 max-w-[520px] text-[34px] font-bold leading-[1.12] tracking-tight md:text-[44px]">
                Student Voice: Together for a Stronger University
              </h1>
              <p className="mb-7 max-w-[480px] text-sm leading-7 text-slate-300">
                Submit academic or university grievances confidentially, verify your enrollment
                in seconds, and monitor every review milestone in real time.
              </p>

              <div className="flex flex-wrap gap-3">
                <Link
                  to="/submit/verify"
                  className="inline-flex items-center gap-2 rounded-[10px] bg-purple-700 px-5 py-[11px] text-[13px] font-semibold text-white transition-colors hover:bg-purple-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-300"
                >
                  <svg {...iconProps} className="h-4 w-4" aria-hidden="true">
                    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
                    <path d="M14 3v5h5M12 12v5M9.5 14.5h5" />
                  </svg>
                  Submit a Case
                </Link>
                <Link
                  to="/track"
                  className="inline-flex items-center gap-2 rounded-[10px] bg-white px-5 py-[11px] text-[13px] font-semibold text-slate-900 transition-colors hover:bg-slate-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-300"
                >
                  <svg {...iconProps} className="h-4 w-4" aria-hidden="true">
                    <circle cx="11" cy="11" r="7" />
                    <path d="M21 21l-4.3-4.3" />
                  </svg>
                  Track a Case
                </Link>
              </div>
            </div>

            <div className="aspect-[16/11] overflow-hidden rounded-[20px] bg-slate-800 shadow-2xl shadow-black/40">
              {imgFailed ? (
                <div className="grid h-full place-items-center p-6 text-center text-[13px] text-slate-400">
                  <p>
                    Add a University of Ruhuna photo at{' '}
                    <code className="text-violet-300">src/assets/uni_pic.jpeg</code>
                  </p>
                </div>
              ) : (
                <img
                  src={HERO_IMG}
                  alt="University of Ruhuna campus"
                  className="h-full w-full object-cover"
                  onError={() => setImgFailed(true)}
                />
              )}
            </div>
          </div>
        </section>

        {/* ---------- Info cards ---------- */}
        <section className="mx-auto grid max-w-6xl gap-6 px-4 py-6 md:grid-cols-3 md:p-8">
          {CARDS.map((c) => (
            <article
              key={c.title}
              className="rounded-[14px] bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,.08),0_8px_24px_rgba(15,23,42,.04)]"
            >
              <span className={`grid h-9 w-9 place-items-center rounded-[10px] ${c.tone}`}>{c.icon}</span>
              <h3 className="mb-2 mt-4 text-[15px] font-bold">{c.title}</h3>
              <p className="text-[13px] leading-relaxed text-slate-500">{c.text}</p>
            </article>
          ))}
        </section>
      </main>
    </div>
  );
}