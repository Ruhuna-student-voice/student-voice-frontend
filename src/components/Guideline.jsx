import { NavLink } from 'react-router-dom';

const languages = [
  { label: 'English', href: '/englishGuide', lang: 'en' },
  { label: 'සිංහල', href: '/sinhalaGuide', lang: 'si' },
  { label: 'தமிழ்', href: '/tamilGuide', lang: 'ta' },
];

export function GuidelineLinks() {
  return (
    <nav className="guideline-links" aria-label="Guideline languages">
      {languages.map(({ label, href, lang }) => (
        <NavLink key={href} to={href} lang={lang} hrefLang={lang}>{label}</NavLink>
      ))}
    </nav>
  );
}

export default function Guidelines() {
  return (
    <section className="home-guidelines">
      <h2>User guidelines</h2>
      <GuidelineLinks />
    </section>
  );
}
