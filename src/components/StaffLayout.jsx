import Sidebar from './Sidebar';

export default function StaffLayout({ role, base, children, onTabChange, active = 'overview', unread = 0 }) {
  return (
    <div className="staff-layout">
      <Sidebar
        role={role}
        base={base}
        active={active}
        onTabChange={onTabChange}
        unread={unread}
      />
      <main className="staff-main">{children}</main>
    </div>
  );
}
