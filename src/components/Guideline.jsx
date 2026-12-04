import { Link } from "react-router-dom";

const languages = [
  { label: "English", href: "/englishGuide" },
  { label: "සිංහල", href: "/sinhalaGuide" },
  { label: "தமிழ்", href: "/tamilGuide" },
];

export default function Guidelines() {
  return (
    <section className="mt-8 px-3">
      <h3 className="mb-2.5 text-left text-[0.78rem] font-semibold text-ink">
        User guidelines
      </h3>

      <ul className="grid list-none grid-cols-3 rounded-lg bg-card px-3 py-3.5">
  {languages.map((l) => (
    <li key={l.label} className="text-center">
      <Link
        to={l.href}
        className="text-[0.8rem] font-semibold text-plum hover:underline"
      >
        {l.label}
      </Link>
    </li>
  ))}
</ul>
    </section>
  );
}