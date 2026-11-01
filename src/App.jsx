import React, { useState } from 'react';
import {
  HashRouter,
  Routes,
  Route,
  Navigate,
  NavLink,
  useNavigate,
} from 'react-router-dom';

import DeputyProctor from './pages/DeputyProctor';
import Dean from './pages/Dean';
import DeanDecision from './pages/DeanDecision';

import ChairpersonDashboard from './pages/ChairpersonDashboard';
import DeputyCounsellingDashboard from './pages/DeputyCounsellingDashboard';
import InvestigationWorkspace from './pages/InvestigationWorkspace';

function AppContent() {
  const navigate = useNavigate();

  const [cases, setCases] = useState([
    {
      id: 'FOS-2026-0142',
      subject: 'Laboratory access during practical sessions',
      type: 'Grievance',
      status: 'Under investigation',
      updated: '14 Oct 2026',
      description:
        'Issues with access hours for Physics Lab B during practical sessions.',
      assignedTo: 'chairperson',
    },
    {
      id: 'FOS-2026-0138',
      subject: 'Request for review of assessment procedure',
      type: 'Complaint',
      status: 'Awaiting information',
      updated: '13 Oct 2026',
      description:
        'Requesting clarification and re-marking review for CS3102 module.',
      assignedTo: 'counselling',
    },
    {
      id: 'FOS-2026-0129',
      subject: 'Concern regarding student facilities',
      type: 'Grievance',
      status: 'Assigned',
      updated: '12 Oct 2026',
      description:
        'Seating capacity issue and study desk shortages in the Main Library.',
      assignedTo: 'chairperson',
    },
  ]);

  const [selectedCaseId, setSelectedCaseId] = useState('FOS-2026-0142');

  const handleNavigateToWorkspace = (caseItem) => {
    if (caseItem) {
      setSelectedCaseId(caseItem.id);
    }

    navigate('/investigation');
  };

  const handleUpdateStatus = (caseId, newStatus) => {
    setCases((previousCases) =>
      previousCases.map((caseItem) =>
        caseItem.id === caseId
          ? { ...caseItem, status: newStatus, updated: 'Today' }
          : caseItem
      )
    );
  };

  const selectedCaseData =
    cases.find((caseItem) => caseItem.id === selectedCaseId) || cases[0];

  const navigationClass = ({ isActive }) =>
    `px-3 py-1 rounded transition-colors ${
      isActive
        ? 'bg-purple-600 text-white font-bold'
        : 'bg-slate-700 hover:bg-slate-600 text-gray-200'
    }`;

  return (
    <>
      {/* Temporary navigation for testing the combined pages */}
      <nav
        aria-label="Development page navigation"
        className="bg-slate-800 text-white p-3 flex flex-wrap items-center justify-center gap-3 text-sm font-medium"
      >
        <span className="text-gray-400">Select View:</span>

        <NavLink to="/deputy-proctor" className={navigationClass}>
          Deputy Proctor
        </NavLink>

        <NavLink to="/dean" className={navigationClass}>
          Dean
        </NavLink>

        <NavLink to="/chairperson" className={navigationClass}>
          Chairperson
        </NavLink>

        <NavLink to="/counselling" className={navigationClass}>
          Deputy Counselling
        </NavLink>

        <NavLink to="/investigation" className={navigationClass}>
          Investigation Workspace
        </NavLink>
      </nav>

      <Routes>
        <Route
          path="/"
          element={<Navigate to="/deputy-proctor" replace />}
        />

        <Route path="/deputy-proctor" element={<DeputyProctor />} />

        <Route path="/dean" element={<Dean />} />

        <Route path="/dean/decision" element={<DeanDecision />} />

        <Route
          path="/chairperson"
          element={
            <ChairpersonDashboard
              cases={cases.filter(
                (caseItem) => caseItem.assignedTo === 'chairperson'
              )}
              onNavigateToWorkspace={handleNavigateToWorkspace}
            />
          }
        />

        <Route
          path="/counselling"
          element={
            <DeputyCounsellingDashboard
              cases={cases.filter(
                (caseItem) => caseItem.assignedTo === 'counselling'
              )}
              onNavigateToWorkspace={handleNavigateToWorkspace}
            />
          }
        />

        <Route
          path="/investigation"
          element={
            <InvestigationWorkspace
              caseData={selectedCaseData}
              onUpdateStatus={handleUpdateStatus}
            />
          }
        />

        <Route
          path="*"
          element={<Navigate to="/deputy-proctor" replace />}
        />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <HashRouter>
      <AppContent />
    </HashRouter>
  );
}