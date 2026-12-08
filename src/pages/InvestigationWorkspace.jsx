import { useState, useEffect, useCallback } from 'react';
import StaffLayout from '../components/StaffLayout';
import { Badge, Button, Heading, Modal } from '../components/UI';
import { officerRequest } from '../api';

const STATUS_OPTIONS = [
    'Submitted',
    'Under review',
    'Assigned',
    'Under investigation',
    'Awaiting information',
    'Awaiting decision',
    'Resolved',
    'Escalated',
];

const PRIORITY_OPTIONS = ['Low', 'Medium', 'High'];
const caseActions = {
    decision: { label: 'Record decision', status: 'Resolved', success: 'Decision recorded.' },
    escalate: { label: 'Escalate to Dean', status: 'Escalated', success: 'Case escalated to the Dean.' },
};

const formatDate = (value) => (value ? new Date(value).toLocaleString() : '');

const formatSize = (bytes) =>
    bytes >= 1048576
        ? `${(bytes / 1048576).toFixed(1)} MB`
        : `${Math.max(1, Math.round(bytes / 1024))} KB`;

export default function InvestigationWorkspace({ caseId, assignedTo, onBack }) {
    const [detail, setDetail] = useState(null);
    const [loading, setLoading] = useState(Boolean(caseId));
    const [error, setError] = useState('');
    const [tab, setTab] = useState('overview');
    const [status, setStatus] = useState('');
    const [studentUpdate, setStudentUpdate] = useState('');
    const [note, setNote] = useState('');
    const [action, setAction] = useState(null);
    const [message, setMessage] = useState('');
    const [saving, setSaving] = useState(false);
    const [priority, setPriority] = useState('Medium');

    const caseUrl = `/officer/complaints/${encodeURIComponent(caseId)}`;
    const roleName =
        assignedTo === 'chairperson'
            ? 'Grievance Community Chairperson'
            : 'Deputy Counselling Student Community';

    const loadDetail = useCallback((signal) => {
        officerRequest(caseUrl, { signal })
            .then((res) => {
                setDetail(res.data);
                setStatus(res.data.status);
                setPriority(res.data.priority || 'Medium');
                setError('');
                setLoading(false);
            })
            .catch(() => {
                if (signal?.aborted) return;
                setError('Could not load case details. Please check that the backend is running.');
                setLoading(false);
            });
    }, [caseUrl]);

    useEffect(() => {
        if (!caseId) return;
        const controller = new AbortController();
        loadDetail(controller.signal);
        return () => controller.abort();
    }, [caseId, loadDetail]);

    const runStatusUpdate = (newStatus, extra, successMessage) => {
        setSaving(true);
        setMessage('');
        return officerRequest(`${caseUrl}/status`, { method: 'PATCH', data: { status: newStatus, ...extra } })
            .then(() => {
                setMessage(successMessage);
                loadDetail();
                return true;
            })
            .catch(() => {
                setMessage('Action failed. Please try again.');
                return false;
            })
            .finally(() => setSaving(false));
    };

    const handlePublish = () => {
        if (!studentUpdate.trim()) {
            setMessage('Please write the student-visible update first.');
            return;
        }
        runStatusUpdate(status, { student_message: studentUpdate }, 'Progress update published.').then(
            (ok) => ok && setStudentUpdate('')
        );
    };

    const openAction = (name) => {
        setMessage('');
        setAction(name);
    };

    const confirmAction = async (event) => {
        event.preventDefault();
        const reason = new FormData(event.currentTarget).get('reason').trim();
        if (!reason) {
            setMessage('Enter a reason to continue.');
            return;
        }

        const { status: nextStatus, success } = caseActions[action];
        const extra = action === 'decision' ? { reason, student_message: studentUpdate || null } : { reason };
        if (await runStatusUpdate(nextStatus, extra, success)) {
            if (action === 'decision') setStudentUpdate('');
            setAction(null);
        }
    };

    const handleSaveNote = () => {
        if (!note.trim()) {
            setMessage('Please write a note first.');
            return;
        }
        setSaving(true);
        setMessage('');
        officerRequest(`${caseUrl}/notes`, { method: 'POST', data: { note } })
            .then(() => {
                setNote('');
                setMessage('Internal note saved.');
                loadDetail();
            })
            .catch(() => setMessage('Could not save the note. Please try again.'))
            .finally(() => setSaving(false));
    };

    const handleViewFile = (f) => {
        officerRequest(`${caseUrl}/files/${encodeURIComponent(f.id)}`, { responseType: 'blob' })
            .then((res) => {
                const type = res.headers['content-type'] || 'application/octet-stream';
                const url = URL.createObjectURL(new Blob([res.data], { type }));
                const canOpen = ['image/jpeg', 'image/png', 'video/mp4', 'video/webm', 'application/pdf', 'text/plain'].some((t) =>
                    type.startsWith(t)
                );

                if (canOpen) {
                    window.open(url, '_blank', 'noopener');
                } else {
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = f.name;
                    a.click();
                }
                setTimeout(() => URL.revokeObjectURL(url), 60000);
            })
            .catch(() => setMessage('Could not open the file. Please try again.'));
    };

    const handleSavePriority = () => {
        setSaving(true);
        setMessage('');
        officerRequest(`${caseUrl}/priority`, { method: 'PATCH', data: { priority } })
            .then(() => {
                setMessage('Priority updated.');
                loadDetail();
            })
            .catch(() => setMessage('Could not update the priority. Please try again.'))
            .finally(() => setSaving(false));
    };

    const renderEvidence = () => (
        <div>
            <h3 className="mb-2 text-[17px] font-bold">Supporting evidence</h3>
            {detail.files.length === 0 ? (
                <p className="text-xs text-[#716e7a]">No evidence files uploaded.</p>
            ) : (
                <ul className="space-y-1">
                    {detail.files.map((f) => (
                        <li key={f.id} className="flex flex-wrap gap-3 text-sm text-primary">
                            <span>{f.name}</span>
                            {tab === 'evidence' && <span className="text-muted">{formatSize(f.size)}</span>}
                            <button
                                onClick={() => handleViewFile(f)}
                                className="text-[#4a154b] underline"
                            >
                                View
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );

    const renderBody = () => {
        if (tab === 'evidence') {
            return renderEvidence();
        }

        if (tab === 'messages') {
            const updates = detail.history.filter((h) => h.student_message);
            const replies = detail.replies ?? [];
            return (
                <div className="space-y-3">
                    <h3 className="text-sm font-bold text-[#1f1926]">Student-visible updates</h3>
                    {updates.length === 0 && replies.length === 0 && (
                        <p className="text-xs text-[#716e7a]">No updates have been published yet.</p>
                    )}
                    {replies.map(reply => (
                        <article key={reply.id} className="rounded-lg bg-soft p-3">
                            <p className="text-xs font-bold text-primary">Student reply</p>
                            <p className="break-words">{reply.text}</p>
                            {reply.files.length > 0 && <p className="text-xs text-muted">{reply.files.join(', ')}</p>}
                        </article>
                    ))}
                    {updates.map((h) => (
                        <div key={h.id} className="p-3 bg-[#f8f8fa] rounded-xl border border-[#f1f1f5]">
                            <p className="text-xs text-[#1f1926]">{h.student_message}</p>
                            <p className="text-[10px] text-[#a19fa8] mt-1">{formatDate(h.created_at)}</p>
                        </div>
                    ))}
                </div>
            );
        }

        if (tab === 'history') {
            return (
                <div className="space-y-3">
                    <h3 className="text-sm font-bold text-[#1f1926]">Status history</h3>
                    <div className="flex flex-wrap items-end gap-3">
                        <label className="form-label">
                            Priority
                            <select className="form-input" value={priority} onChange={(event) => setPriority(event.target.value)}>
                                {PRIORITY_OPTIONS.map(option => <option key={option}>{option}</option>)}
                            </select>
                        </label>
                        <Button secondary onClick={handleSavePriority} disabled={saving || priority === detail.priority}>
                            Save priority
                        </Button>
                    </div>
                    {detail.history.length === 0 && (
                        <p className="text-xs text-[#716e7a]">No status changes recorded yet.</p>
                    )}
                    {detail.history.map((h) => (
                        <div key={h.id} className="p-3 bg-[#f8f8fa] rounded-xl border border-[#f1f1f5]">
                            <p className="text-xs font-semibold text-[#4a154b]">
                                {h.old_status === h.new_status ? 'Priority update' : `${h.old_status || 'New'} to ${h.new_status}`}
                            </p>
                            {h.reason && <p className="text-xs text-[#716e7a] mt-1">Reason: {h.reason}</p>}
                            <p className="text-[10px] text-[#a19fa8] mt-1">{formatDate(h.created_at)}</p>
                        </div>
                    ))}
                </div>
            );
        }

        return (
            <div className="space-y-6">
                <div>
                    <h3 className="text-lg font-bold text-[#1f1926] mb-2">Student statement</h3>
                    <p className="text-sm text-[#1f1926] mb-2">{detail.description}</p>
                    <p className="text-[11px] text-[#a19fa8]">{detail.student_index_no} · Contact verified</p>
                </div>

                {renderEvidence()}

                <div>
                    <label className="form-label">
                        Internal investigation note
                        <textarea
                            className="form-input"
                            value={note}
                            onChange={(event) => setNote(event.target.value)}
                            rows={1}
                            placeholder="Record findings, interviews, and evidence reviewed…"
                        />
                    </label>
                    <p className="my-3 text-xs text-muted">Internal notes are visible only to authorized staff.</p>
                    <Button onClick={handleSaveNote} disabled={saving}>Save internal note</Button>
                </div>

                {detail.notes.length > 0 && (
                    <div className="space-y-2">
                        <h3 className="text-sm font-bold text-[#1f1926]">Saved notes</h3>
                        {detail.notes.map((n) => (
                            <div key={n.id} className="p-3 bg-[#f8f8fa] rounded-xl border border-[#f1f1f5]">
                                <p className="text-xs text-[#1f1926]">{n.note}</p>
                                <p className="text-[10px] text-[#a19fa8] mt-1">
                                    {n.author} · {formatDate(n.created_at)}
                                </p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        );
    };

    const renderContent = () => {
        if (loading) {
            return <p className="text-sm font-semibold">Loading case details...</p>;
        }
        if (error) {
            return <p className="text-sm font-semibold text-red-600">{error}</p>;
        }
        if (!detail) {
            return <p className="text-sm text-[#716e7a]">No case selected.</p>;
        }

        return (
            <>
                <Heading role={roleName} title="Case details" description={`${detail.reference_no} · ${detail.title}`} />

                {message && !action && (
                    <div role="status" className="mb-4 px-4 py-2 rounded-xl bg-white border border-[#e4c1f9] text-xs text-[#4a154b]">
                        {message}
                    </div>
                )}

                <div className="grid gap-6 xl:grid-cols-[680fr_416fr]">
                    <div className="min-w-0 rounded-lg bg-white p-6">
                        <div className="mb-4"><Badge>{detail.status}</Badge></div>

                        <div className="mb-6 flex flex-wrap gap-4 border-b border-[#f1f1f5] pb-3">
                            {[
                                ['overview', 'Overview'],
                                ['evidence', `Evidence (${detail.files.length})`],
                                ['messages', 'Messages'],
                                ['history', 'History'],
                            ].map(([id, label]) => (
                                <button
                                    key={id}
                                    onClick={() => setTab(id)}
                                    className={`text-xs font-semibold ${
                                        tab === id ? 'text-[#4a154b] underline' : 'text-[#716e7a]'
                                    }`}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>

                        {renderBody()}
                    </div>

                    <div className="h-fit space-y-4 rounded-lg bg-white p-6">
                        <h2 className="text-lg font-bold text-[#1f1926]">
                            {detail.type === 'Grievance' ? 'Manage this grievance' : 'Manage this complaint'}
                        </h2>

                        <label className="form-label">
                            Status
                            <select className="form-input" value={status} onChange={(event) => setStatus(event.target.value)}>
                                {STATUS_OPTIONS.map(option => <option key={option}>{option}</option>)}
                            </select>
                        </label>

                        <label className="form-label">
                            Student-visible update
                            <textarea
                                className="form-input"
                                value={studentUpdate}
                                onChange={(event) => setStudentUpdate(event.target.value)}
                                rows={1}
                                placeholder="Explain the latest progress…"
                            />
                        </label>

                        <div className="flex flex-col items-start gap-4">
                            <Button onClick={handlePublish} disabled={saving}>Publish progress update</Button>
                            {Object.entries(caseActions).map(([name, { label }]) => (
                                <Button key={name} secondary onClick={() => openAction(name)} disabled={saving}>{label}</Button>
                            ))}
                        </div>

                        <p className="text-xs text-muted">
                            Decision and escalation actions require a recorded reason.
                        </p>
                    </div>
                </div>
                {action && (
                    <Modal title={caseActions[action].label} onClose={() => { if (!saving) setAction(null); }}>
                        <form className="space-y-4" onSubmit={confirmAction}>
                            <label className="form-label">
                                Reason
                                <textarea className="form-input" name="reason" required rows={3} />
                            </label>
                            {message && <p role="alert" className="text-sm text-red-700">{message}</p>}
                            <Button type="submit" disabled={saving}>{caseActions[action].label}</Button>
                        </form>
                    </Modal>
                )}
            </>
        );
    };

    return (
        <StaffLayout
            role={roleName}
            base={assignedTo === 'chairperson' ? '/supuni/chairperson' : '/supuni/counselling'}
            onTabChange={onBack}
        >
            {renderContent()}
        </StaffLayout>
    );
}
