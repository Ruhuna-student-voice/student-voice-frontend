// Link = normal link, NavLink = link that knows if its page is active
import { Link, NavLink } from 'react-router-dom';
// Cap icon for the logo
import { GraduationCap } from 'lucide-react';

// Classes shared by every menu link
const base = 'px-4 py-2 rounded-full text-sm transition';

// This function gives the correct classes depending on if the link is active
const linkClass = ({ isActive }) =>
  isActive
    // Active page: light purple background, purple bold text
    ? `${base} bg-purple-100 text-brand font-semibold`
    // Other pages: grey text, light background on hover
    : `${base} text-secondary font-medium hover:bg-surface hover:text-navy`;

// Header component shown at the top of every page
export default function Header() {
  return (
    // White bar: sticky on top, row on desktop, column on phone
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200
                       flex flex-col md:flex-row items-center justify-between
                       gap-4 md:gap-0 px-4 md:px-8 py-3">
      {/* Logo link: icon + text, goes to home page */}
      <Link to="/" className="flex items-center gap-3 no-underline text-navy">
        {/* Dark rounded square that holds the icon */}
        <span className="w-10 h-10 rounded-xl bg-navy flex items-center justify-center">
          {/* The graduation cap icon */}
          <GraduationCap size={22} color="#fff" />
        </span>
        {/* Title and subtitle stacked */}
        <span className="flex flex-col leading-tight">
          {/* Main title */}
          <strong className="text-base">University Grievance Portal</strong>
          {/* Small subtitle */}
          <small className="text-xs text-secondary">Office of Student Affairs</small>
        </span>
      </Link>

      {/* Menu: wraps to next line on small screens */}
      <nav className="flex flex-row flex-wrap justify-center gap-1.5 ">
        {/* "end" = active only on exactly "/" */}
        <NavLink to="/" end className={linkClass}>Home</NavLink>
        {/* Submit a case page */}
        <NavLink to="/submit/verify" className={linkClass}>Submit a Case</NavLink>
        {/* Track status page */}
        <NavLink to="/track" className={linkClass}>Track Status</NavLink>
        {/* Guidelines page */}
        <NavLink to="/guidelines" className={linkClass}>Guidelines</NavLink>
         {/* login page */}
        <NavLink to="/login" className={linkClass}>Staff Login</NavLink>
      </nav>
    </header>
  );
}