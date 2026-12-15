import { Link, NavLink } from 'react-router-dom';
import crest from '../assets/uni-logo.jpeg';

export default function Header({ showMark = false }) {
  return (
    <header className="header">
      <Link to="/" className="header__brand">
        <img className="header__logo" src={crest} alt="University of Ruhuna crest" />
        <span className="header__title">
          {showMark && <span aria-hidden="true">◈ </span>}STUDENT VOICE
        </span>
      </Link>
      <p className="header__faculty">Faculty of Science · University of Ruhuna</p>
      <nav className="header__nav" aria-label="Main navigation">
        <NavLink to="/track" className="header__link">Track a case</NavLink>
        <Link to="/staff-login" className="btn btn--soft">Staff login</Link>
      </nav>
    </header>
  );
}
