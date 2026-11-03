import { Link, NavLink } from "react-router-dom";
import logo from "../../assets/uni-logo.jpeg";

export default function Header() {
  return (
    <header className="mb-4 rounded-lg border-b border-line bg-card">
      <div className="mx-auto flex min-h-20 max-w-[1200px] items-center justify-between gap-6 px-4 py-2">
        <Link to="/" className="flex items-center gap-3 min-[721px]:gap-7">
          <img
            src={logo}
            alt="University of Ruhuna crest"
            className="h-[76px] w-14 object-contain"
          />
          <span className="text-[0.8rem] font-bold tracking-[0.02em] text-plum">
            STUDENT VOICE
          </span>
        </Link>

        <p className="m-0 text-[0.7rem] text-muted max-[720px]:hidden">
          Faculty of Science · University of Ruhuna
        </p>

        <nav className="flex items-center gap-6" aria-label="Main">
          <NavLink
            to="/track"
            className={({ isActive }) =>
              `text-xs font-semibold ${isActive ? "text-plum" : "text-ink"}`
            }
          >
            Track a case
          </NavLink>

          <Link
            to="/staff-login"
            className="rounded-md bg-lilac-soft px-3.5 py-2 text-xs font-semibold text-plum-dark transition-colors hover:bg-[#e0c8e5]"
          >
            Staff login
          </Link>
        </nav>
      </div>
    </header>
  );
}