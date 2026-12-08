import { useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';

export default function StaffLogin() {
  const [status, setStatus] = useState('');

  function signIn(event) {
    event.preventDefault();
    setStatus('Staff sign-in is unavailable until the university authentication service is connected.');
  }

  return (
    <>
      <Header />
      <main className="staff-login">
        <form className="student-card staff-login__card" onSubmit={signIn}>
          <h1>Welcome back</h1>
          <p className="staff-login__intro">Sign in with your staff credentials.</p>

          <div className="staff-login__fields">
            <label className="form-label">
              Username
              <input name="username" className="form-input" placeholder="Enter your username" autoComplete="username" required />
            </label>
            <label className="form-label">
              Password
              <input name="password" type="password" className="form-input" placeholder="••••••••••••" autoComplete="current-password" required />
            </label>
          </div>

          <button type="button" className="staff-login__reset" onClick={() => setStatus('Contact your university administrator to reset your staff password.')}>
            Forgot password?
          </button>
          <div>
            <button type="submit" className="btn btn--primary">Sign in</button>
          </div>

          {status && <p className="my-3 text-sm text-primary" role="status">{status}</p>}
          <p className="staff-login__note">
            Your role is determined by your account.<br />
            Students: use <Link to="/verify">Submit a case</Link> or <Link to="/track">Track a case</Link>.
          </p>
        </form>
      </main>
    </>
  );
}
