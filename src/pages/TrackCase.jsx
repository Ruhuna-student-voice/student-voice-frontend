import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { allDemoCases, sendTrackingCode, verifyTrackingCode } from '../demo/cases';
import { demoCode, demoEnabled, demoSession, sampleStudent } from '../demo/session';

export default function TrackCase() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const lastCase = demoEnabled ? demoSession.read('lastCase') : null;
  const [reference, setReference] = useState(state?.useLastCase ? lastCase?.reference ?? '' : '');
  const [email, setEmail] = useState(state?.useLastCase ? lastCase?.email ?? '' : '');
  const [code, setCode] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [error, setError] = useState('');
  const [recoverOpen, setRecoverOpen] = useState(false);
  const [recoverEmail, setRecoverEmail] = useState('');
  const [recoverMessage, setRecoverMessage] = useState('');

  function clearCode() {
    setCodeSent(false);
    setCode('');
    setError('');
  }

  function fillSample() {
    const sample = allDemoCases().find(item => item.id === 142);
    setReference(lastCase?.reference ?? sample.reference_no);
    setEmail(lastCase?.email ?? sampleStudent.email);
    clearCode();
  }

  function requestCode() {
    if (!reference.trim() || !email.trim()) {
      setError('Enter your case reference number and verified email first.');
      return;
    }
    if (!demoEnabled) {
      setError('Case tracking is awaiting backend integration.');
      return;
    }

    try {
      sendTrackingCode(reference.trim().toUpperCase(), email.trim().toLowerCase());
      setCodeSent(true);
      setError('');
    } catch (err) {
      clearCode();
      setError(err.message);
    }
  }

  function viewCase(event) {
    event.preventDefault();
    if (!codeSent) {
      setError('Request an access code first.');
      return;
    }

    try {
      const normalized = reference.trim().toUpperCase();
      verifyTrackingCode(normalized, code);
      navigate(`/case/${encodeURIComponent(normalized)}`);
    } catch (err) {
      setError(err.message);
    }
  }

  function recover(event) {
    event.preventDefault();
    if (!demoEnabled) {
      setRecoverMessage('Online reference recovery is currently unavailable.');
      return;
    }
    const match = allDemoCases().find(item => item.email === recoverEmail.trim().toLowerCase());
    setRecoverMessage(match ? `Most recent demo reference: ${match.reference_no}` : 'No demo case matches this email.');
  }

  return (
    <main className="page page--center">
      <h1 className="track__title">Track your case</h1>
      <p className="track__subtitle">Access your own case without a student login.</p>

      <div className="card track__card">
        <form onSubmit={viewCase}>
          <label className="field">
            <span className="field__label">Case reference number</span>
            <input className="input" placeholder="e.g. FOS-C-2026-0142" value={reference}
              onChange={(event) => { setReference(event.target.value); clearCode(); }} />
          </label>

          <label className="field">
            <span className="field__label">Email used for submission</span>
            <input className="input" type="email" placeholder="Enter your verified email address" value={email}
              onChange={(event) => { setEmail(event.target.value); clearCode(); }} />
          </label>

          <div className="flex flex-wrap gap-3">
            <button type="button" className="btn btn--primary" onClick={requestCode}>Send access code</button>
            {demoEnabled && <button type="button" className="btn btn--soft" onClick={fillSample}>
              {lastCase ? 'Use latest demo case' : 'Use sample tracking details'}
            </button>}
          </div>
          {codeSent && <p className="hint hint--ok" role="status">Demo access code <strong>{demoCode}</strong></p>}

          <label className="field field--spaced">
            <span className="field__label">Access code</span>
            <input className="input input--code" inputMode="numeric" maxLength={6} placeholder="——————"
              value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, ''))} />
          </label>
          <button type="submit" className="btn btn--soft">View my case</button>

          {error && <p className="hint hint--error" role="alert">{error}</p>}
        </form>

        <p className="track__recover">
          <button type="button" onClick={() => setRecoverOpen(!recoverOpen)} aria-expanded={recoverOpen}>
            Lost your reference? Recover it using your verified email.
          </button>
        </p>

        {recoverOpen && (
          <form className="mt-4" onSubmit={recover}>
            <label className="field">
              <span className="field__label">Verified email</span>
              <input className="input" type="email" value={recoverEmail} required
                onChange={(event) => setRecoverEmail(event.target.value)} />
            </label>
            <button type="submit" className="btn btn--soft">Request reference</button>
            {recoverMessage && <p className="hint" role="status">{recoverMessage}</p>}
          </form>
        )}
      </div>
    </main>
  );
}
