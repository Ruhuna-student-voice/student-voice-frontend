import { track } from '../tracking'
import {voice} from '../voice'
import { useState,useEffect } from 'react'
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

  const [busy, setBusy] = useState(false)
  useEffect(()=>{const token=new URLSearchParams(window.location.hash.slice(1)).get('t');if(token)voice('qr',{token}).then(d=>setReference(d.reference)).catch(()=>setError('Invalid QR. Enter the receipt reference.'))},[])
  const details = { reference: reference.trim().toUpperCase(), email: email.trim() }
  const sendCode = async () => {
    setBusy(true)
    setError('')
    setCodeSent(false)
    setCode('')
    try {
      await track('send', details)
      setCodeSent(true)
    } catch (err) { setError(err.message) }
    finally { setBusy(false) }
  }
  const viewCase = async event => {
    event.preventDefault()
    if (!codeSent || code.length !== 6) return setError('Request and enter a six-digit code first.')
    setBusy(true)
    try {
      const result = await track('check', { ...details, code })
      sessionStorage.setItem('sv_tracking', result.token)
      navigate('/case/' + encodeURIComponent(details.reference))
    } catch (err) { setError(err.message) }
    finally { setBusy(false) }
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

          <button type="button" className="btn btn--primary" disabled={busy} onClick={sendCode}>
            Send access code
          </button>
          {codeSent && <p className="hint hint--ok">If your details match, check your email for a code valid for 10 minutes.</p>}

          <label className="field field--spaced">
            <span className="field__label">Access code</span>
            <input
              className="input input--code"
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="——————"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
            />
          </label>

          <button type="submit" disabled={busy} className="btn btn--soft">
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
              onSubmit={async event => {
                event.preventDefault()
                setBusy(true)
                try {
                  const result = await track('recover', { email: recoverEmail.trim() })
                  setRecoverMessage(result.message)
                } catch (err) { setRecoverMessage(err.message) }
                finally { setBusy(false) }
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
              <button type="submit" disabled={busy} className="btn btn--soft">Request reference</button>
              {recoverMessage && <p className="hint" role="status">{recoverMessage}</p>}
            </form>
          )}
      </div>
    </main>
  )
}
