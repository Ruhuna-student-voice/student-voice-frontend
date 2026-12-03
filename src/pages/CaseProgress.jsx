import { useState } from 'react'
import { useParams } from 'react-router-dom'

const STAGES = [
  { label: 'Submitted', date: '12 Oct 2026', state: 'done' },
  { label: 'Assigned', date: '13 Oct 2026', state: 'done' },
  { label: 'Under review', date: '14 Oct 2026', state: 'current' },
  { label: 'Decision', state: 'todo' },
  { label: 'Closed', state: 'todo' },
]

const INITIAL_MESSAGES = [
  {
    id: 1,
    from: 'REVIEWING TEAM',
    when: '14 OCT, 10:30 AM',
    text: 'We have received your complaint and requested the laboratory schedule. Could you confirm the two affected dates?',
  },
]

export default function CaseProgress() {
  const { reference } = useParams()
  const [messages, setMessages] = useState(INITIAL_MESSAGES)
  const [draft, setDraft] = useState('')
  const [files, setFiles] = useState([])
  const [action, setAction] = useState(null)
  const [actionText, setActionText] = useState('')
  const [actionSuccess, setActionSuccess] = useState('')

  const send = (e) => {
    e.preventDefault()
    if (!draft.trim() && files.length === 0) return
    setMessages((m) => [
      ...m,
      {
        id: Date.now(),
        from: 'YOU',
        when: new Date()
          .toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true })
          .replace(',', '')
          .toUpperCase(),
        text: draft.trim(),
        files: files.map((f) => f.name),
      },
    ])
    setDraft('')
    setFiles([])
  }

  return (
    <main className="page">
      <p className="case__ref">{reference}</p>
      <h1 className="case__title">Case progress</h1>
      <p className="case__subtitle">Laboratory access during scheduled practical sessions</p>

      <div className="case__grid">
        <section className="card status">
          <span className="chip">Under review</span>
          <p className="status__label">Current reviewer</p>
          <h2 className="status__reviewer">
            Deputy Counselling
            <br />
            Student Community
          </h2>

          <ul className="timeline">
            {STAGES.map((s) => (
              <li key={s.label} className={`timeline__item is-${s.state}`}>
                <span className="timeline__mark" aria-hidden="true">
                  {s.state === 'done' ? '✓' : ''}
                </span>
                <span>
                  {s.label}
                  {s.date ? ` · ${s.date}` : ''}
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
              <button type="submit" className="btn btn--primary">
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

      <section className="after">
        <h2 className="after__title">After a decision is recorded</h2>
        <p className="after__text">Read the outcome, rate your experience, or request reopening with a reason.</p>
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
            onSubmit={(event) => {
              event.preventDefault();
              if (!actionText.trim()) return;
              setActionSuccess(
                action === 'feedback'
                  ? 'Thank you. Your feedback has been recorded.'
                  : 'Your reopening request has been submitted.'
              );
              setActionText('');
              setAction(null);
            }}
          >
            <label className="field">
              <span className="field__label">
                {action === 'feedback' ? 'Your feedback' : 'Reason for reopening'}
              </span>
              <input
                className="input"
                value={actionText}
                onChange={(event) => setActionText(event.target.value)}
                placeholder={action === 'feedback' ? 'Share your experience...' : 'Explain why this case should be reopened...'}
                required
              />
            </label>
            <div className="actions">
              <button type="submit" className="btn btn--primary">Submit</button>
              <button type="button" className="btn btn--text" onClick={() => setAction(null)}>Cancel</button>
            </div>
          </form>
        )}
        {actionSuccess && <p className="hint hint--ok">{actionSuccess}</p>}
      </section>
    </main>
  )
}
