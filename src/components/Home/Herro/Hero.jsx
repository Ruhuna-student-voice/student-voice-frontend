import { Link } from 'react-router-dom';

export default function Hero() {
  return (
    <section className="card home-hero">
      <h1>Student complaints &amp; grievances</h1>
      <p>Raise a concern, follow its progress, and connect with the people helping you.</p>
      <div className="flex flex-wrap gap-4">
        <Link to="/verify" className="btn btn--primary">Submit a case</Link>
        <Link to="/track" className="btn btn--soft">Track my case</Link>
      </div>
    </section>
  );
}
