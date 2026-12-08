import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function TrackCase() {
  const navigate = useNavigate()
  const [reference, setReference] = useState('')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [codeSent, setCodeSent] = useState(false)
  const [error, setError] = useState('')
  const [recoverOpen, setRecoverOpen] = useState(false)
  const [recoverEmail, setRecoverEmail] = useState('')
  const [recoverMessage, setRecoverMessage] = useState('')

  const sendCode = () => {
    if (!reference.trim() || !email.trim()) {
      setError('Enter your case reference number and verified email first.')
      return
    }
    setError('')
    setCodeSent(true)
  }

  const viewCase = (e) => {
    e.preventDefault()
    if (!codeSent) {
      setError('Request an access code first.')
      return
    }
    if (code.length !== 6) {
      setError('Enter the 6-digit access code.')
      return
    }
    setError('')
    navigate(`/case/${encodeURIComponent(reference.trim().toUpperCase())}`)
  }

  return (
    <main className="page page--center">
      <h1 className="track__title">Track your case</h1>
      <p className="track__subtitle">Access your own case without a student login.</p>

      <div className="card track__card">
        <form onSubmit={viewCase}>
          <label className="field">
            <span className="field__label">Case reference number</span>
            <input
              className="input"
              type="text"
              placeholder="e.g. FOS-C-2026-0142"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
            />
          </label>

          <label className="field">
            <span className="field__label">Email used for submission</span>
            <input
              className="input"
              type="email"
              placeholder="Enter your verified email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>

          <button type="button" className="btn btn--primary" onClick={sendCode}>
            Send access code
          </button>
          {codeSent && <p className="hint hint--ok">An access code has been sent to your email.</p>}

          <label className="field field--spaced">
            <span className="field__label">Access code</span>
            <input
              className="input input--code"
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="_ _ _ _ _ _"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
            />
          </label>

          <button type="submit" className="btn btn--soft">
            View my case
          </button>

          {error && <p className="hint hint--error">{error}</p>}
        </form>

          <p className="track__recover">
            <button type="button" onClick={() => setRecoverOpen(true)}>
              Lost your reference? Recover it using your verified email.
            </button>
          </p>
          {recoverOpen && (
            <form
              className="mt-4 text-left"
              onSubmit={(event) => {
                event.preventDefault();
                setRecoverMessage(
                  recoverEmail.trim()
                    ? 'Online reference recovery is currently unavailable.'
                    : 'Enter the email used for your submission.'
                );
              }}
            >
              <label className="field">
                <span className="field__label">Verified email</span>
                <input
                  className="input"
                  type="email"
                  value={recoverEmail}
                  onChange={(event) => setRecoverEmail(event.target.value)}
                  placeholder="Enter your verified email"
                />
              </label>
              <button type="submit" className="btn btn--soft">Request reference</button>
              {recoverMessage && <p className="hint" role="status">{recoverMessage}</p>}
            </form>
          )}
      </div>
    </main>
  )
}
