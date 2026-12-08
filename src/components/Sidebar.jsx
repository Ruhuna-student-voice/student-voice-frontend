import { Link } from 'react-router-dom';
import crest from '../assets/uni-logo.jpeg';
import { demoEnabled, demoSession } from '../demo/session';

const items = [
  { id: 'overview', label: 'Overview' },
  { id: 'assigned', label: 'Assigned cases', suffix: '#cases' },
  { id: 'messages', label: 'Messages', suffix: '/messages' },
  { id: 'reports', label: 'Reports', suffix: '/reports' },
  { id: 'profile', label: 'My profile', suffix: '/profile' },
];

export default function Sidebar({ role, base, active, onTabChange, unread }) {
  return (
    <aside className="staff-sidebar">
      <img className="staff-crest" src={crest} alt="University of Ruhuna crest" />
      <p className="staff-sidebar__name">STUDENT VOICE</p>
      <p className="staff-sidebar__faculty">FACULTY OF SCIENCE<br />UNIVERSITY OF RUHUNA</p>
      <p className="staff-sidebar__label">WORKSPACE</p>
      <nav className="staff-sidebar__nav" aria-label="Staff navigation">
        {items.map(({ id, label, suffix = '' }) => {
          const current = id === active ? 'page' : undefined;
          if (onTabChange) {
            return <button key={id} type="button" aria-current={current} onClick={() => onTabChange(id)}>{label}</button>;
          }

          return (
            <Link key={id} aria-current={current} to={base + suffix}>
              {label}
              {id === 'messages' && unread > 0 && (
                <span aria-label={`${unread} unread`} className="ml-2 rounded-full bg-action px-1.5 text-xs text-primary">{unread}</span>
              )}
            </Link>
          );
        })}
      </nav>
      <p className="staff-sidebar__role">{role}</p>
      <Link to="/staff-login" onClick={() => { if (demoEnabled) demoSession.write('role', null); }}>Sign out</Link>
    </aside>
  );
}
