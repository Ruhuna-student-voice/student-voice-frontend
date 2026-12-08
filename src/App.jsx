import { useEffect, useState } from 'react';
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useSearchParams
} from 'react-router-dom';

// Existing Tharusha and Janith components
import Header from './components/Header.jsx';
import StaffLayout from './components/StaffLayout';
import DemoBar from './components/DemoBar';
import { demoEnabled, demoSession } from './demo/session';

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

// Chathuni's customer pages
import Home from './pages/Home.jsx';
import VerifyDetails from './pages/VerifyDetails.jsx';
import OTP from './pages/OTP.jsx';
import WriteComplaint from './pages/WriteComplaint.jsx';
import SubmitCase from './pages/SubmitCase.jsx';
import StaffLogin from './pages/StaffLogin.jsx';
import AdmissionRegistrar from './pages/AdmissionRegistrar.jsx';

import EngGuideline from './components/Guide/EngGuideline.jsx';
import SinhalaGuideline from './components/Guide/SinhalaGuideline.jsx';
import TamilGuideline from './components/Guide/TamilGuideline.jsx';

// Existing staff portal
function StaffPortal({ dean = false }) {
  const location = useLocation();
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
    <StaffLayout
      role={dean ? roles.dean : roles.proctor}
      base={dean ? '/dean' : '/deputy-proctor'}
      active={active}
      unread={unread}
    >
      {page}
    </StaffLayout>
  );
}

// Supuni's dashboard section
function SupuniPortal() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const caseId = searchParams.get('case');
  const assignedTo = searchParams.get('assignedTo');

  const currentPage = location.pathname.includes('/counselling')
    ? 'counselling'
    : location.pathname.includes('/investigation')
      ? 'investigation'
      : 'chairperson';

  const role = currentPage === 'investigation' ? assignedTo : currentPage;
  if (demoEnabled && (!role || demoSession.read('role') !== role)) {
    return <Navigate to="/staff-login" replace />;
  }

  const handleNavigateToWorkspace = (caseItem) => {
    if (!caseItem) return;
    const query = new URLSearchParams({ case: caseItem.id, assignedTo: caseItem.assignedTo });
    navigate(`/supuni/investigation?${query}`);
  };

  return (
    <>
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
          key={caseId}
          caseId={caseId}
          assignedTo={assignedTo}
          onBack={(tab) => {
            const dashboard = assignedTo === 'chairperson' ? '/supuni/chairperson' : '/supuni/counselling';
            const query = tab === 'overview' ? '' : `?${new URLSearchParams({ tab })}`;
            navigate(dashboard + query);
          }}
        />
      )}
    </>
  );
}

function DemoStaffRoute({ role, children }) {
  if (demoEnabled && demoSession.read('role') !== role) {
    return <Navigate to="/staff-login" replace />;
  }
  return children;
}

// Main application
export default function App() {
  return (
    <div className={demoEnabled ? "app app--demo" : "app"}>
      {demoEnabled && <DemoBar />}
      <Routes>
        {/* Customer pages */}
        <Route path="/" element={<Home />} />

        <Route path="/verify" element={<VerifyDetails />} />
        <Route path="/otp" element={<OTP />} />
        <Route path="/writecase" element={<WriteComplaint />} />
        <Route path="/submitcase" element={<SubmitCase />} />

        <Route path="/englishGuide" element={<EngGuideline />} />
        <Route path="/sinhalaGuide" element={<SinhalaGuideline />} />
        <Route path="/tamilGuide" element={<TamilGuideline />} />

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
          element={<DemoStaffRoute role="proctor"><StaffPortal /></DemoStaffRoute>}
        />

        <Route
          path="/dean/*"
          element={<DemoStaffRoute role="dean"><StaffPortal dean /></DemoStaffRoute>}
        />

        {/* Supuni's dashboard pages */}
        <Route
          path="/supuni/*"
          element={<SupuniPortal />}
        />

        <Route path="/admission-registrar/*" element={<DemoStaffRoute role="registrar"><AdmissionRegistrar /></DemoStaffRoute>} />
        <Route
          path="/staff-login"
          element={<StaffLogin />}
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
