
import { useEffect, useState } from 'react';
import {
  Navigate,
  Route,
  Routes,
  useLocation
} from 'react-router-dom';

import Header from './components/Header.jsx';
import StaffLayout from './components/StaffLayout';
import { Modal, Button } from './components/UI';

import TrackCase from './pages/TrackCase.jsx';
import CaseProgress from './pages/CaseProgress.jsx';

import DeputyProctor from './pages/DeputyProctor';
import Dean from './pages/Dean';
import DeanDecision from './pages/DeanDecision';
import Profile from './pages/Profile';
import Messages from './pages/Messages';
import Reports from './pages/Reports';

import { roles } from './data';
import { api } from './api';

// Staff dashboard and its navigation
function StaffPortal({ dean = false }) {
  const location = useLocation();

  const [utility, setUtility] = useState(null);
  const [unread, setUnread] = useState(0);

  const path = location.pathname;

  const profile = path.endsWith('/profile');
  const messages = path.endsWith('/messages');
  const reports = path.endsWith('/reports');

  const decisionMatch = path.match(/\/decision\/(\d+)/);
  const decisionId = decisionMatch?.[1] ?? null;

  // Update unread-message count
  useEffect(() => {
    let cancelled = false;

    const check = () => {
      api.unreadCount(dean)
        .then(result => {
          if (!cancelled) {
            setUnread(result.count);
          }
        })
        .catch(() => {});
    };

    check();

    const timer = setInterval(check, 15000);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [dean, path]);

  // Select the correct staff page
  let page;

  if (reports) {
    page = <Reports key={dean ? 'dean' : 'proctor'} dean={dean} />;
  } else if (messages) {
    page = <Messages key={dean ? 'dean' : 'proctor'} dean={dean} />;
  } else if (profile) {
    page = <Profile key={dean ? 'dean' : 'proctor'} dean={dean} />;
  } else if (decisionId && dean) {
    page = <DeanDecision key={decisionId} id={decisionId} />;
  } else if (dean) {
    page = <Dean />;
  } else {
    page = <DeputyProctor />;
  }

  const active = reports
    ? 'reports'
    : messages
      ? 'messages'
      : profile
        ? 'profile'
        : 'overview';

  return (
    <>
      <StaffLayout
        role={dean ? roles.dean : roles.proctor}
        onUtility={setUtility}
        active={active}
        unread={unread}
      >
        {page}
      </StaffLayout>

      {utility && (
        <Modal
          title={utility}
          onClose={() => setUtility(null)}
        >
          <p className="text-muted">
            {utility === 'Sign out'
              ? 'Authentication is not connected yet. Connect your logout endpoint here.'
              : `${utility} is outside the currently integrated pages. Connect this navigation item to its page.`}
          </p>

          <Button
            className="mt-5"
            onClick={() => setUtility(null)}
          >
            Close
          </Button>
        </Modal>
      )}
    </>
  );
}

// Main application
export default function App() {
  return (
    <div className="app">
      <Routes>
        {/* Customer pages */}
        <Route
          path="/"
          element={<Navigate to="/track" replace />}
        />

        <Route
          path="/track"
          element={
            <>
              <Header />
              <TrackCase />
            </>
          }
        />

        <Route
          path="/case/:reference"
          element={
            <>
              <Header />
              <CaseProgress />
            </>
          }
        />

        {/* Staff pages */}
        <Route
          path="/deputy-proctor/*"
          element={<StaffPortal />}
        />

        <Route
          path="/dean/*"
          element={<StaffPortal dean />}
        />

        {/* Unknown URLs */}
        <Route
          path="*"
          element={<Navigate to="/track" replace />}
        />
      </Routes>
    </div>
  );
}
