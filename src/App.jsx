
import { useEffect, useState } from 'react';
import {
  Navigate,
  Route,
  Routes,
  useLocation
} from 'react-router-dom';

// Existing Tharusha and Janith components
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

// Supuni's components
import ChairpersonDashboard from './pages/ChairpersonDashboard';
import DeputyCounsellingDashboard from './pages/DeputyCounsellingDashboard';
import InvestigationWorkspace from './pages/InvestigationWorkspace';

// Existing staff portal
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

// Supuni's dashboard section
function SupuniPortal() {
  const [currentPage, setCurrentPage] = useState('chairperson');
  const [selectedCase, setSelectedCase] = useState(null);

  const handleNavigateToWorkspace = (caseItem) => {
    if (caseItem) {
      setSelectedCase(caseItem);
    }

    setCurrentPage('investigation');
  };

  const handleUpdateStatus = (caseId, newStatus) => {
    setSelectedCase(prev =>
      prev && prev.id === caseId.toString()
        ? { ...prev, status: newStatus }
        : prev
    );
  };

  const handleUpdatePriority = (caseId, newPriority) => {
    setSelectedCase(prev =>
      prev && prev.id === caseId.toString()
        ? { ...prev, priority: newPriority }
        : prev
    );
  };

  return (
    <div>
      <div className="bg-slate-800 text-white p-3 flex flex-wrap justify-center gap-4 text-sm font-medium sticky top-0 z-50 shadow-md">
        <span className="text-gray-400 py-1">
          Select View:
        </span>

        <button
          onClick={() => setCurrentPage('chairperson')}
          className={`px-3 py-1 rounded transition-colors ${
            currentPage === 'chairperson'
              ? 'bg-purple-600 text-white font-bold'
              : 'bg-slate-700 hover:bg-slate-600 text-gray-200'
          }`}
        >
          1. Chairperson Dashboard
        </button>

        <button
          onClick={() => setCurrentPage('counselling')}
          className={`px-3 py-1 rounded transition-colors ${
            currentPage === 'counselling'
              ? 'bg-purple-600 text-white font-bold'
              : 'bg-slate-700 hover:bg-slate-600 text-gray-200'
          }`}
        >
          2. Deputy Counselling
        </button>

        <button
          onClick={() => setCurrentPage('investigation')}
          className={`px-3 py-1 rounded transition-colors ${
            currentPage === 'investigation'
              ? 'bg-purple-600 text-white font-bold'
              : 'bg-slate-700 hover:bg-slate-600 text-gray-200'
          }`}
        >
          3. Investigation Workspace
        </button>
      </div>

      {currentPage === 'chairperson' && (
        <ChairpersonDashboard
          onNavigateToWorkspace={handleNavigateToWorkspace}
        />
      )}

      {currentPage === 'counselling' && (
        <DeputyCounsellingDashboard
          onNavigateToWorkspace={handleNavigateToWorkspace}
        />
      )}

      {currentPage === 'investigation' && (
        <InvestigationWorkspace
          caseData={selectedCase}
          onUpdateStatus={handleUpdateStatus}
          onUpdatePriority={handleUpdatePriority}
          onBack={() =>
            setCurrentPage(
              selectedCase?.assignedTo === 'chairperson'
                ? 'chairperson'
                : 'counselling'
            )
          }
        />
      )}
    </div>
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

        {/* Janith's staff pages */}
        <Route
          path="/deputy-proctor/*"
          element={<StaffPortal />}
        />

        <Route
          path="/dean/*"
          element={<StaffPortal dean />}
        />

        {/* Supuni's dashboard pages */}
        <Route
          path="/supuni/*"
          element={<SupuniPortal />}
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
