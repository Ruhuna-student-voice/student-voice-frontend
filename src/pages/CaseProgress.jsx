import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { track } from '../tracking'

export default function CaseProgress() {
  const { reference } = useParams()
  return <CaseView key={reference} reference={reference} />
}

function CaseView({ reference }) {
  const navigate = useNavigate()
  const path = encodeURIComponent(reference)
  const [record, setRecord] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    track(path).then(data => { if (active) setRecord(data) })
      .catch(err => { if (active) setError(err.message) })
    return () => { active = false }
  }, [path])
  const [draft, setDraft] = useState('')
  const [files, setFiles] = useState([])
  const [action, setAction] = useState(null)
  const [actionText, setActionText] = useState('')
  const [actionSuccess, setActionSuccess] = useState('')


  if (!record) return <main className="page"><p role="status">{error || 'Loading case…'}</p>
    <Link className="btn btn--soft" to="/track">Return to tracking</Link></main>
  const closed = ['Resolved', 'Rejected', 'Closed'].includes(record.status)
  const stages = [{ status: 'Submitted', at: record.submitted }, ...record.events.filter(e => e.status)]
  const messages = record.events.filter(e => e.text).map(e => ({
    ...e, from: e.action ? 'YOU · ' + e.action : 'REVIEWING TEAM',
    when: new Date(e.at).toLocaleString()
  }))
  async function send(event, kind = 'reply') {
    event.preventDefault()
    const form = event.currentTarget
    const payload = new FormData()
    payload.append('action', kind)
    if(kind==='feedback')new FormData(form).getAll('rating').forEach(x=>payload.append('ratings[]',x))
    payload.append('text', kind === 'reply' ? draft : (kind==='feedback'&&!actionText?'Rating submitted':actionText))
    if (kind === 'reply') files.forEach(file => payload.append('files[]', file))
    setBusy(true)
    setError('')
    setActionSuccess('')
    try {
      setRecord(await track(path + '/actions', payload))
      if (kind === 'reply') {
        setDraft('')
        setFiles([])
        form.reset()
      } else {
        setActionSuccess(kind === 'feedback' ? 'Feedback recorded.' : 'Reopening request sent to the Dean.')
        setActionText('')
        setAction(null)
      }
    } catch (err) { setError(err.message) }
    finally { setBusy(false) }
  }

  return (
    <main className="page">
      <button className="btn btn--soft float-right" onClick={async () => {
        try { await track(path, undefined, 'DELETE') }
        catch { window.alert('Server sign-out could not be confirmed. This case will close locally.') }
        finally { sessionStorage.removeItem('sv_tracking'); navigate('/track', { replace: true }) }
      }}>Close case view</button>
      {error && <p role="alert" className="hint hint--error">{error}</p>}
      <p className="case__ref">{reference}</p>
      <h1 className="case__title">Case progress</h1>
      <p className="case__subtitle">{record.subject}</p>

      <div className="case__grid">
        <section className="card status">
          <span className="chip">{record.status}</span>
          <p className="status__label">Current reviewer</p>
          <h2 className="status__reviewer">
            {record.reviewer}
          </h2>

          <ul className="timeline">
            {stages.map((s, index) => (
              <li key={s.id ?? 'submitted'} className={`timeline__item is-${index === stages.length - 1 ? 'current' : 'done'}`}>
                <span className="timeline__mark" aria-hidden="true">
                  {index < stages.length - 1 ? '✓' : ''}
                </span>
                <span>
                  {s.status}
                  {' · ' + new Date(s.at).toLocaleDateString()}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="card updates">
          <h2 className="updates__title">Updates &amp; messages</h2>

          {messages.map((m) => (
            <article key={m.id} className="message">
              <p className="message__meta">
                {m.from} · {m.when}
              </p>
              {m.text && <p className="message__text">{m.text}</p>}
              {m.files?.length > 0 && (
                <p className="message__files">Attached: {m.files.join(', ')}</p>
              )}
            </article>
          ))}

          <form onSubmit={send}>
            <label className="field">
              <span className="field__label">Reply to the reviewing team</span>
              <input
                className="input"
                type="text"
                placeholder="Write your message..."
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
              />
            </label>

            {files.length > 0 && (
              <p className="message__files">Ready to send: {files.map((f) => f.name).join(', ')}</p>
            )}

            <div className="actions">
              <button type="submit" disabled={busy} className="btn btn--primary">
                Send message
              </button>
              <label className="btn btn--soft btn--file">
                Attach evidence
                <input
                  type="file"
                  multiple
                  hidden
                  onChange={(e) => setFiles(Array.from(e.target.files))}
                />
              </label>
            </div>

            <p className="note">Your message will be visible to authorized staff handling this case.</p>
          </form>
        </section>
      </div>

      {closed && <section className="after">
        <h2 className="after__title">After a decision is recorded</h2>
        <p className="after__text">Read the outcome, share feedback, or request reopening with a reason.</p>
        <div className="actions">
          <button type="button" className="btn btn--primary" onClick={() => { setAction('feedback'); setActionSuccess(''); }}>
            Provide feedback
          </button>
          <button type="button" className="btn btn--text" onClick={() => { setAction('reopening'); setActionSuccess(''); }}>
            Request reopening
          </button>
        </div>
        {action && (
          <form
            className="mt-5"
            onSubmit={event => send(event, action)}
          >{action==='feedback'&&<div className="vx">{['Response time','Communication','Resolution quality'].map(x=><label key={x}>{x}<select name="rating" required defaultValue=""><option value="">Rate</option>{[5,4,3,2,1].map(n=><option key={n} value={n}>{'★'.repeat(n)}</option>)}</select></label>)}</div>}
            <label className="field">
              <span className="field__label">
                {action === 'feedback' ? 'Your feedback' : 'Reason for reopening'}
              </span>
              <input
                className="input"
                value={actionText}
                onChange={(event) => setActionText(event.target.value)}
                placeholder={action === 'feedback' ? 'Share your experience...' : 'Explain why this case should be reopened...'}
                required={action!=='feedback'}
              />
            </label>
            <div className="actions">
              <button type="submit" disabled={busy} className="btn btn--primary">Submit</button>
              <button type="button" className="btn btn--text" onClick={() => setAction(null)}>Cancel</button>
            </div>
          </form>
        )}
      </section>}
      {actionSuccess && <p role="status" className="hint hint--ok">{actionSuccess}</p>}
    </main>
  )
}
