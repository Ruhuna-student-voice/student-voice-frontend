import React, { useState } from 'react';
import { Link } from 'react-router-dom';

export default function Sidebar({
  role,
  home,
  activeRole,
  activeTab = 'overview',
  setActiveTab,
}) {
  const [message, setMessage] = useState('');

  const usesTabs = typeof setActiveTab === 'function';
  const displayedRole = role || activeRole || 'Staff';

  const navItems = [
    { id: 'overview', label: 'Overview' },
    { id: 'assigned', label: 'Assigned cases' },
    { id: 'messages', label: 'Messages' },
    { id: 'reports', label: 'Reports' },
    { id: 'profile', label: 'My profile' },
  ];

  const handleNavigation = (item) => {
    setMessage('');

    if (usesTabs) {
      setActiveTab(item.id);
      return;
    }

    setMessage(`${item.label} is not available in this demo.`);
  };

  const getItemClass = (isActive) =>
    `block w-full rounded-lg px-3 py-3 text-left text-sm transition-colors ${
      isActive
        ? 'bg-soft text-primary font-semibold'
        : 'text-muted hover:bg-soft'
    }`;

  return (
    <aside className="shrink-0 border border-line bg-white md:w-64 md:min-h-screen">
      <div className="flex h-full flex-col p-6">
        <div>
          <img
            src="/assets/ruhuna-logo.png"
            alt="University of Ruhuna"
            width="165"
            height="165"
            className="h-[165px] w-[165px] object-contain"
          />

          <div className="mt-3 border-b border-line pb-6">
            <h2 className="text-lg font-bold text-ink">
              STUDENT VOICE
            </h2>

            <p className="mt-2 text-[10px] font-medium text-muted">
              FACULTY OF SCIENCE
              <br />
              UNIVERSITY OF RUHUNA
            </p>
          </div>

          <p className="mt-6 text-[11px] font-bold text-muted">
            WORKSPACE
          </p>

          <nav aria-label="Staff navigation" className="mt-3">
            <ul className="space-y-1">
              {navItems.map((item) => {
                const isActive = usesTabs
                  ? activeTab === item.id
                  : item.id === 'overview';

                const usesHomeLink =
                  !usesTabs &&
                  home &&
                  (item.id === 'overview' || item.id === 'assigned');

                return (
                  <li key={item.id}>
                    {usesHomeLink ? (
                      <Link
                        to={home}
                        onClick={() => setMessage('')}
                        className={getItemClass(isActive)}
                      >
                        {item.label}
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleNavigation(item)}
                        className={getItemClass(isActive)}
                      >
                        {item.label}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>

        <div className="mt-auto border-t border-line pt-4">
          <p className="mt-6 text-[13px] font-semibold text-ink">
            {displayedRole}
          </p>

          <button
            type="button"
            onClick={() =>
              setMessage('This demo has no login session to sign out of.')
            }
            className="mt-3 text-[13px] text-primary hover:underline"
          >
            Sign out
          </button>

          {message && (
            <div
              role="status"
              className="my-4 rounded-lg bg-soft p-3 text-xs"
            >
              <p>{message}</p>

              <button
                type="button"
                onClick={() => setMessage('')}
                className="mt-2 underline"
              >
                Dismiss
              </button>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}