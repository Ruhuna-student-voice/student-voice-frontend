import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import { demoEnabled, demoPassword, demoSession, staffAccounts } from '../demo/session';

export default function StaffLogin() {
  const navigate = useNavigate();
  const [status, setStatus] = useState('');
  const [role, setRole] = useState('chairperson');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  function signIn(event) {
    event.preventDefault();
    if (!demoEnabled) {
      setStatus('Staff sign-in is unavailable until university authentication is connected.');
      return;
    }
    if (username.trim().toLowerCase() !== role || password !== demoPassword) {
      setStatus('Use the sample credentials for the selected role.');
      return;
    }

    demoSession.write('role', role);
    navigate(staffAccounts[role].path);
  }

  return (
    <>
      <Header />
      <main className="staff-login">
        <form className="student-card staff-login__card" onSubmit={signIn}>
          <h1>Welcome back</h1>
          <p className="staff-login__intro">{demoEnabled ? 'Choose a role and use its sample credentials.' : 'Sign in with your staff credentials.'}</p>

          {demoEnabled && (
            <label className="form-label mt-4">
              Demo role
              <select className="form-input" value={role} onChange={(event) => {
                setRole(event.target.value);
                setUsername('');
                setPassword('');
                setStatus('');
              }}>
                {Object.entries(staffAccounts).map(([key, account]) => <option key={key} value={key}>{account.name}</option>)}
              </select>
            </label>
          )}

          <div className="staff-login__fields">
            <label className="form-label">
              Username
              <input name="username" className="form-input" placeholder="Enter your username" value={username}
                onChange={event => setUsername(event.target.value)} autoComplete={demoEnabled ? 'off' : 'username'} required />
            </label>
            <label className="form-label">
              Password
              <input name="password" type="password" className="form-input" placeholder="••••••••••••" value={password}
                onChange={event => setPassword(event.target.value)} autoComplete={demoEnabled ? 'off' : 'current-password'} required />
            </label>
          </div>

          {!demoEnabled && (
            <button type="button" className="staff-login__reset" onClick={() => setStatus('Contact your university administrator to reset your staff password.')}>
              Forgot password?
            </button>
          )}
          <div className="flex flex-wrap gap-3">
            <button type="submit" className="btn btn--primary">Sign in</button>
            {demoEnabled && <button type="button" className="btn btn--soft" onClick={() => {
              setUsername(role);
              setPassword(demoPassword);
              setStatus('');
            }}>Use sample credentials</button>}
          </div>

          {status && <p className="my-3 text-sm text-primary" role="alert">{status}</p>}
          <p className="staff-login__note">
            {demoEnabled ? 'The demo accounts are for this presentation.' : 'Your role is determined by your account.'}<br />
            Students: use <Link to="/verify">Submit a case</Link> or <Link to="/track">Track a case</Link>.
          </p>
        </form>
      </main>
    </>
  );
}
