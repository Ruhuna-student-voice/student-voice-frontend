
import { useEffect, useState } from 'react';
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate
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
import AssignedCases from './pages/AssignedCases';
import Profile from './pages/Profile';
import Messages from './pages/Messages';
import Reports from './pages/Reports';

import { roles } from './data';
import { api, clearStaffSession } from './api';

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

import EngGuideline from './components/Guide/EngGuideline.jsx';
import SinhalaGuideline from './components/Guide/SinhalaGuideline.jsx';
import TamilGuideline from './components/Guide/TamilGuideline.jsx';

function ProtectedStaffPortal({ dean = false }) {
  const role = sessionStorage.getItem('sv_staff_role');
  const expectedRole = dean ? 'Dean' : 'Deputy Proctor';
  if (!sessionStorage.getItem('sv_staff_token') || role !== expectedRole) {
    return <Navigate to="/staff-login" replace />;
  }

  return <StaffPortal dean={dean} />;
}

function StaffPortal({ dean = false }) {
  const location = useLocation();
  const navigate = useNavigate();

  const [utility, setUtility] = useState(null);
  const [unread, setUnread] = useState(0);

  const path = location.pathname;

  const profile = path.endsWith('/profile');
  const messages = path.endsWith('/messages');
  const reports = path.endsWith('/reports');
  const assignedPath = path.match(/^\/(dean|deputy-proctor)\/cases(?:\/(\d+))?\/?$/);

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
        .catch(error => {
          if (!cancelled && error.status === 401) {
            clearStaffSession();
            navigate('/staff-login', { replace: true });
          }
        });
    };

    check();

    const timer = setInterval(check, 15000);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [dean, navigate, path]);

  let page;

  if (reports) {
    page = <Reports key={dean ? 'dean' : 'proctor'} dean={dean} />;
  } else if (messages) {
    page = <Messages key={dean ? 'dean' : 'proctor'} dean={dean} />;
  } else if (profile) {
    page = <Profile key={dean ? 'dean' : 'proctor'} dean={dean} />;
  } else if (assignedPath) {
    page = <AssignedCases key={path} dean={dean} caseId={assignedPath[2]} />;
  } else if (dean && (decisionId || path.endsWith('/decision'))) {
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
        : assignedPath ? 'cases' : 'overview';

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
              ? 'Sign out of your staff account?'
              : `${utility} is outside the currently integrated pages. Connect this navigation item to its page.`}
          </p>

          <Button
            className="mt-5"
            onClick={async () => {
              if (utility !== 'Sign out') {
                setUtility(null);
                return;
              }

              try {
                await api.staffLogout();
              } catch {
                // Clear this browser session even when the server is unavailable.
              } finally {
                clearStaffSession();
                navigate('/staff-login', { replace: true });
              }
            }}
          >
            {utility === 'Sign out' ? 'Sign out' : 'Close'}
          </Button>
        </Modal>
      )}
    </>
  );
}

// Supuni's dashboard section
function OfficerPortal() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const role = sessionStorage.getItem('sv_staff_role');
  const chair = role === 'Chairperson';
  if (!sessionStorage.getItem('sv_staff_token') || (!chair && role !== 'Deputy Counselling')) {
    return <Navigate to="/staff-login" replace />;
  }
  const home = chair ? '/supuni/chairperson' : '/supuni/counselling';
  const match = pathname.match(/^\/supuni\/investigation\/(\d+)$/);
  if (match) {
    return <InvestigationWorkspace key={match[1]}
      caseData={{ id: match[1], assignedTo: chair ? 'chairperson' : 'counselling' }}
      onBack={() => navigate(home)} />;
  }
  if (pathname !== home) return <Navigate to={home} replace />;
  const Dashboard = chair ? ChairpersonDashboard : DeputyCounsellingDashboard;
  return <Dashboard onNavigateToWorkspace={item => navigate('/supuni/investigation/' + item.id)} />;
}

import {Chat} from './Assist'
import {lazy,Suspense} from 'react';const Workspace=lazy(()=>import('./Workspace'))
export default function App() {
  return (
    <div className="app">
      <Chat/><Routes>
<Route path="/workspace/:page" element={<Suspense fallback={<p>Opening workspace…</p>}><Workspace/></Suspense>}/>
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
          element={<ProtectedStaffPortal />}
        />

        <Route
          path="/dean/*"
          element={<ProtectedStaffPortal dean />}
        />

        {/* Supuni's dashboard pages */}
        <Route
          path="/supuni/*"
          element={<OfficerPortal />}
        />

        {/* Staff login */}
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
