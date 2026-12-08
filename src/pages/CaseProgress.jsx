import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { recordStatus, replyToCase, reviseCase, trackedCase } from '../demo/cases';
import { demoEnabled, staffAccounts } from '../demo/session';

const labels = ['Submitted', 'Assigned', 'Under review', 'Decision', 'Closed'];
const stages = { Submitted: 0, Assigned: 1, Resolved: 3, Closed: 4 };

function formatDate(iso, withTime = false) {
  if (!iso) return '';
  const options = { day: 'numeric', month: 'short', year: 'numeric' };
  if (withTime) Object.assign(options, { hour: '2-digit', minute: '2-digit' });
  return new Date(iso).toLocaleString('en-GB', options);
}

export default function CaseProgress() {
  const { reference } = useParams();
  return <CaseByReference key={reference} reference={reference} />;
}

function CaseByReference({ reference }) {
  const [item, setItem] = useState(() => demoEnabled ? trackedCase(reference) : null);
  const [draft, setDraft] = useState('');
  const [files, setFiles] = useState([]);
  const [action, setAction] = useState(null);
  const [reason, setReason] = useState('');
  const [rating, setRating] = useState('5');
  const [notice, setNotice] = useState('');

  if (!item) {
    return (
      <main className="page page--center">
        <h1 className="case__title">Case progress</h1>
        <p className="case__subtitle">Request an access code to view your case.</p>
        <Link to="/track" className="btn btn--primary">Track a case</Link>
      </main>
    );
  }

  const currentStage = stages[item.status] ?? 2;
  const reviewer = ['Escalated', 'Reopened'].includes(item.status) || item.prior_decision ? 'dean' : item.assigned_role;
  const updates = [
    ...item.history.filter(entry => entry.student_message).map(entry => ({
      id: entry.id, text: entry.student_message, date: entry.created_at, from: 'Reviewing team',
    })),
    ...item.replies.map(entry => ({ ...entry, date: entry.created_at, from: 'You' })),
  ].sort((a, b) => a.date.localeCompare(b.date));

  function send(event) {
    event.preventDefault();
    if (!draft.trim() && !files.length) return;
    setItem(replyToCase(item, draft.trim(), files));
    setDraft('');
    setFiles([]);
    event.currentTarget.reset();
  }

  function submitAction(event) {
    event.preventDefault();
    if (!reason.trim()) return;

    if (action === 'reopening') {
      setItem(recordStatus(item.id, 'Reopened', reason.trim(), 'A reopening request was recorded for Dean review.'));
      setNotice('Reopening request recorded. The Dean can review this case in the demo.');
    } else {
      setItem(reviseCase(item.id, row => { row.feedback = { rating: Number(rating), comment: reason.trim() }; }));
      setNotice('Thank you. Your feedback was saved in this demo.');
    }
    setReason('');
    setAction(null);
  }

  const isDecided = item.status === 'Resolved' || item.status === 'Closed';

  return (
    <main className="page">
      <p className="case__ref">{item.reference_no}</p>
      <h1 className="case__title">Case progress</h1>
      <p className="case__subtitle">{item.title}</p>

      <div className="case__grid">
        <section className="card status">
          <span className="chip">{item.status}</span>
          <p className="status__label">Current reviewer</p>
          <h2 className="status__reviewer">{staffAccounts[reviewer].name}</h2>
          <ul className="timeline">
            {labels.map((label, index) => {
              const state = index < currentStage ? 'done' : index === currentStage ? 'current' : 'todo';
              return (
                <li key={label} className={`timeline__item is-${state}`} aria-current={state === 'current' ? 'step' : undefined}>
                  <span className="timeline__mark" aria-hidden="true">{state === 'done' ? '✓' : ''}</span>
                  <span>{label}{index === 0 && ` · ${formatDate(item.created_at)}`}</span>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="card updates">
          <h2 className="updates__title">Updates &amp; messages</h2>
          {updates.length === 0 && <p className="mb-4 text-muted">Your case is assigned. Staff updates will appear here.</p>}
          {updates.map(message => (
            <article key={message.id} className="message">
              <p className="message__meta">{message.from.toUpperCase()} · {formatDate(message.date, true)}</p>
              <p className="message__text break-words">{message.text}</p>
              {message.files?.length > 0 && <p className="message__files">Attached: {message.files.join(', ')}</p>}
            </article>
          ))}
          <form onSubmit={send}>
            <label className="field">
              <span className="field__label">Reply to the reviewing team</span>
              <input className="input" placeholder="Write your message…" value={draft} maxLength={2000}
                onChange={event => setDraft(event.target.value)} />
            </label>
            {files.length > 0 && <p className="message__files">Ready to send: {files.map(file => file.name).join(', ')}</p>}
            <div className="actions">
              <button type="submit" className="btn btn--primary" disabled={!draft.trim() && !files.length}>Send message</button>
              <label className="btn btn--soft btn--file focus-within:outline-2">
                Attach evidence
                <input className="sr-only" type="file" multiple accept="image/*,video/*,.pdf,.doc,.docx"
                  onChange={event => setFiles(Array.from(event.target.files))} />
              </label>
            </div>
            <p className="note">Messages and evidence are kept in this presentation tab.</p>
          </form>
        </section>
      </div>

      <section className="after">
        <h2 className="after__title">{isDecided ? 'Case outcome' : 'After a decision is recorded'}</h2>
        {item.prior_decision && <p className="after__text">{item.prior_decision.student_visible_outcome}</p>}
        <p className="after__text">Read the outcome, rate your experience, or request reopening with a reason.</p>
        {isDecided && (
          <div className="actions">
            <button type="button" className="btn btn--primary" onClick={() => { setAction('feedback'); setNotice(''); }}>Provide feedback</button>
            <button type="button" className="btn btn--text" onClick={() => { setAction('reopening'); setNotice(''); }}>Request reopening</button>
          </div>
        )}
        {isDecided && action && (
          <form className="mt-5" onSubmit={submitAction}>
            {action === 'feedback' && (
              <label className="form-label mb-3">
                Rating
                <select className="form-input max-w-56" value={rating} onChange={event => setRating(event.target.value)}>
                  {[5, 4, 3, 2, 1].map(value => <option key={value} value={value}>{value} out of 5</option>)}
                </select>
              </label>
            )}
            <label className="field">
              <span className="field__label">{action === 'feedback' ? 'Your feedback' : 'Reason for reopening'}</span>
              <input className="input" value={reason} onChange={event => setReason(event.target.value)} required maxLength={2000} />
            </label>
            <div className="actions">
              <button type="submit" className="btn btn--primary">Submit</button>
              <button type="button" className="btn btn--text" onClick={() => setAction(null)}>Cancel</button>
            </div>
          </form>
        )}
        {notice && <p className="hint hint--ok" role="status">{notice}</p>}
      </section>
    </main>
  );
}
