import { Link } from "react-router-dom";

export default function Hero() {
  return (
    <section className="rounded-lg bg-card px-3 pb-5 pt-1 mb-8">
      <h1 className="mb-0.2 text-justify font-['Inter',sans-serif] !text-[1.3rem] font-bold text-ink ">
        Student complaints &amp; grievances
      </h1>

      <p className="mb-3.5 text-justify text-[0.72rem] text-muted pb-2">
        Raise a concern, follow its progress, and connect with the people helping you.
      </p>

      <div className="flex flex-wrap gap-2">
        <Link
          to="/verify"
          className="rounded-md bg-lilac px-4 py-2 text-xs font-semibold text-plum-dark transition-colors hover:bg-[#c99ed0]"
        >
          Submit a case
        </Link>
        <Link
          to="/track"
          className="rounded-md bg-lilac-soft px-4 py-2 text-xs font-semibold text-plum-dark transition-colors hover:bg-[#e0c8e5]"
        >
          Track my case
        </Link>
      </div>
    </section>
  );
}