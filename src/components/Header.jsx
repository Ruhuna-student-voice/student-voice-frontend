import { NavLink } from 'react-router-dom'
import logo from '../assets/logo.jpeg'

export default function Header() {
  return (
    <header className="header">
      <div className="header__brand">
        <img className="header__logo" src={logo} alt="University of Ruhuna emblem" />
        <span className="header__title">STUDENT VOICE</span>
      </div>

      <span className="header__faculty">Faculty of Science · University of Ruhuna</span>

      <nav className="header__nav">
        <NavLink
          to="/track"
          className={({ isActive }) => 'header__link' + (isActive ? ' is-active' : '')}
        >
          Track a case
        </NavLink>
        <button type="button" className="btn btn--soft">
          Staff login
        </button>
      </nav>
    </header>
  )
}
