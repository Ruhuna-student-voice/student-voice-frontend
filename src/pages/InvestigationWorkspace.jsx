import { useState, useEffect, useCallback } from 'react';
import {Insight} from '../Assist'
import crest from '../assets/uni-logo.jpeg'
import axios from '../officer';


import { BASE } from '../api';

const API_URL = `${BASE}/officer`;

const STATUS_OPTIONS = [
    'Submitted',
    'Under review',
    'Assigned',
    'Under investigation',
    'Awaiting information',
    'Awaiting decision',
    'Resolved',
    'Escalated',
    'Rejected',
    'Closed',
];

const PRIORITY_OPTIONS = ['Low', 'Medium', 'High'];

const PRIORITY_STYLES = {
    High: 'bg-red-100 text-red-700',
    Medium: 'bg-yellow-100 text-yellow-800',
    Low: 'bg-green-100 text-green-700',
};

const formatDate = (value) => (value ? new Date(value).toLocaleString() : '');

const formatSize = (bytes) =>
    bytes >= 1048576
        ? `${(bytes / 1048576).toFixed(1)} MB`
        : `${Math.max(1, Math.round(bytes / 1024))} KB`;

export default function InvestigationWorkspace({ caseData, onUpdateStatus, onUpdatePriority, onBack }) {
    const [detail, setDetail] = useState(null);
    const [loading, setLoading] = useState(Boolean(caseData?.id));
    const [error, setError] = useState('');
    const [tab, setTab] = useState('overview');
    const [status, setStatus] = useState('');
    const [studentUpdate, setStudentUpdate] = useState('');
    const [note, setNote] = useState('');
    const [reason, setReason] = useState('');
    const [message, setMessage] = useState('');
    const [saving, setSaving] = useState(false);
    const [priority, setPriority] = useState('Medium');

    const caseId = caseData?.id;
    const roleName =
        caseData?.assignedTo === 'chairperson'
            ? 'Grievance Community Chairperson'
            : 'Deputy Counselling Student Community';

    const loadDetail = useCallback(() => {
        if (!caseId) return;
        axios
            .get(`${API_URL}/complaints/${caseId}`)
            .then((res) => {
                setDetail(res.data);
                setStatus(res.data.status);
                setPriority(res.data.priority || 'Medium');
                setError('');
                setLoading(false);
            })
            .catch(() => {
                setError('Could not load case details. Please check that the backend is running.');
                setLoading(false);
            });
    }, [caseId]);

    useEffect(() => {
        loadDetail();
    }, [loadDetail]);

    const runStatusUpdate = (newStatus, extra, successMessage) => {
        setSaving(true);
        setMessage('');
        return axios
            .patch(`${API_URL}/complaints/${caseId}/status`, { status: newStatus, ...extra })
            .then(() => {
                if (onUpdateStatus) onUpdateStatus(caseId, newStatus);
                setMessage(successMessage);
                loadDetail();
                return true;
            })
            .catch((error) => {
                setMessage(error.response?.data?.message || 'Action failed. Please try again.');
                return false;
            })
            .finally(() => setSaving(false));
    };

    const handlePublish = () => {
        if (!studentUpdate.trim()) {
            setMessage('Please write the student-visible update first.');
            return;
        }
        runStatusUpdate(status, { student_message: studentUpdate, reason: reason || null }, 'Progress update published.').then(
            (ok) => ok && setStudentUpdate('')
        );
    };

    const handleDecision = () => {
        if (!reason.trim()) {
            setMessage('A reason is required to record a decision.');
            return;
        }
        runStatusUpdate(
            'Resolved',
            { reason, student_message: studentUpdate || null },
            'Decision recorded.'
        ).then((ok) => {
            if (ok) {
                setReason('');
                setStudentUpdate('');
            }
        });
    };

    const handleEscalate = () => {
        if (!reason.trim()) {
            setMessage('A reason is required to escalate to the Dean.');
            return;
        }
        runStatusUpdate('Escalated', { reason }, 'Case escalated to the Dean.').then(
            (ok) => ok && setReason('')
        );
    };

    const handleSaveNote = () => {
        if (!note.trim()) {
            setMessage('Please write a note first.');
            return;
        }
        setSaving(true);
        setMessage('');
        axios
            .post(`${API_URL}/complaints/${caseId}/notes`, { note })
            .then(() => {
                setNote('');
                setMessage('Internal note saved.');
                loadDetail();
            })
            .catch(() => setMessage('Could not save the note. Please try again.'))
            .finally(() => setSaving(false));
    };

    const handleViewFile = (f) => {
    axios
        .get(`${API_URL}/complaints/${caseId}/files/${f.id}`, { responseType: 'blob' })
        .then((res) => {
            const type = res.headers['content-type'] || 'application/octet-stream';
            const url = URL.createObjectURL(new Blob([res.data], { type }));
            const canOpen = ['image/jpeg', 'image/png', 'application/pdf', 'text/plain'].some((t) =>
                type.startsWith(t)
            );

            if (canOpen) {
                window.open(url, '_blank');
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
    axios
        .patch(`${API_URL}/complaints/${caseId}/priority`, { priority })
        .then(() => {
            if (onUpdatePriority) onUpdatePriority(caseId, priority);
            setMessage('Priority updated.');
            loadDetail();
        })
        .catch(() => setMessage('Could not update the priority. Please try again.'))
        .finally(() => setSaving(false));
    };

    const goBack = () => {
        if (onBack) onBack();
    };

    const renderEvidence = () => (
        <div>
            <h3 className="text-sm font-bold text-[#1f1926] mb-2">Supporting evidence</h3>
            {detail.files.length === 0 ? (
                <p className="text-xs text-[#716e7a]">No evidence files uploaded.</p>
            ) : (
                <ul className="space-y-1">
                    {detail.files.map((f) => (
                        <li key={f.id} className="text-xs text-[#4a154b] flex gap-3">
                            <span>{f.name}</span>
                            <span className="text-[#a19fa8]">{formatSize(f.size)}</span>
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
            return (
                <div className="space-y-3">
                    <h3 className="text-sm font-bold text-[#1f1926]">Student conversation</h3>
                    {updates.length === 0 && (
                        <p className="text-xs text-[#716e7a]">No updates have been published yet.</p>
                    )}
                    {updates.map((h) => (
                        <div key={h.id} className="p-3 bg-[#f8f8fa] rounded-xl border border-[#f1f1f5]">
                            <p className="text-xs text-[#1f1926]">{h.student_action ? 'Student · ' + h.student_action : 'Team'} — {h.student_message}</p>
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
                    {detail.history.length === 0 && (
                        <p className="text-xs text-[#716e7a]">No status changes recorded yet.</p>
                    )}
                    {detail.history.map((h) => (
                        <div key={h.id} className="p-3 bg-[#f8f8fa] rounded-xl border border-[#f1f1f5]">
                            <p className="text-xs font-semibold text-[#4a154b]">
                                {h.old_status === h.new_status ? (h.student_action || 'Case update') : `${h.old_status || 'New'} to ${h.new_status}`}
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
                    <h3 className="text-sm font-bold text-[#1f1926] mb-2">Internal investigation note</h3>
                    <textarea
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        rows={3}
                        placeholder="Record findings, interviews, and evidence reviewed..."
                        className="w-full border border-[#e4e2ea] rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#a855f7]"
                    />
                    <p className="text-[11px] text-[#a19fa8] mt-1 mb-3">
                        Internal notes are visible only to authorized staff.
                    </p>
                    <button
                        onClick={handleSaveNote}
                        disabled={saving}
                        className="bg-[#e4c1f9] hover:bg-[#d8b4fe] text-[#4a154b] px-5 py-2 rounded-xl text-xs font-semibold transition-colors disabled:opacity-50"
                    >
                        Save internal note
                    </button>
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
                <img src={crest} width="40" alt="University of Ruhuna"/><Insight id={caseId} choose={setPriority}/><div className="mb-8">
                    <p className="text-[11px] font-bold tracking-wider text-[#4a154b] uppercase mb-2">
                        {roleName}
                    </p>
                    <h1 className="text-3xl font-bold text-[#1f1926] tracking-tight mb-2">Case details</h1>
                    <p className="text-xs text-[#716e7a]">
                        {detail.reference_no} · {detail.title}
                    </p>
                </div>

                {message && (
                    <div className="mb-4 px-4 py-2 rounded-xl bg-white border border-[#e4c1f9] text-xs text-[#4a154b]">
                        {message}
                    </div>
                )}

                <div className="grid grid-cols-3 gap-6">
                    <div className="col-span-2 bg-white rounded-2xl border border-[#f1f1f5] shadow-sm p-6">
                        <div className="flex gap-2 mb-4">
                            <span className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-[#f3e8ff] text-[#4a154b]">
                                {detail.status}
                            </span>
                            <span
                                className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                                    PRIORITY_STYLES[detail.priority] || PRIORITY_STYLES.Medium
                                }`}
                            >
                                {detail.priority} priority
                            </span>
                        </div>

                        <div className="flex gap-4 mb-6 border-b border-[#f1f1f5] pb-3">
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

                    <div className="bg-white rounded-2xl border border-[#f1f1f5] shadow-sm p-6 h-fit space-y-4">
                        <label className="block text-xs font-semibold">Assigned Deputy Proctor
                            <select className="w-full rounded-xl border p-2 mt-2" disabled={saving}
                                value={detail.assigned_deputy_proctor_id ?? ''}
                                onChange={async e => {
                                    setSaving(true);
                                    try {
                                        await axios.patch(API_URL + '/complaints/' + caseId + '/assignment',
                                            { proctor_id: e.target.value || null });
                                        loadDetail();
                                        setMessage('Assignment updated.');
                                    } catch (error) {
                                        setMessage(error.response?.data?.message || 'Could not update assignment.');
                                    } finally { setSaving(false); }
                                }}>
                                <option value="">Unassigned</option>
                                {detail.proctors.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                            </select>
                        </label>
                        <h2 className="text-lg font-bold text-[#1f1926]">
                            {detail.type === 'Grievance' ? 'Manage this grievance' : 'Manage this complaint'}
                        </h2>

                        <div>
                            <label className="block text-xs font-semibold text-[#716e7a] mb-1">Status</label>
                            <select
                                value={status}
                                onChange={(e) => setStatus(e.target.value)}
                                className="w-full border border-[#e4e2ea] rounded-xl px-3 py-2 text-xs bg-white"
                            >
                                {status === 'Reopened' && <option value="Reopened">Reopened</option>}
                                {STATUS_OPTIONS.map((s) => (
                                    <option key={s} value={s}>
                                        {s}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-[#716e7a] mb-1">Priority</label>
                            <div className="flex gap-2">
                                <select
                                    value={priority}
                                    onChange={(e) => setPriority(e.target.value)}
                                    className="flex-1 border border-[#e4e2ea] rounded-xl px-3 py-2 text-xs bg-white"
                                >
                                    {PRIORITY_OPTIONS.map((p) => (
                                        <option key={p} value={p}>
                                            {p}
                                        </option>
                                    ))}
                                </select>
                                <button
                                    onClick={handleSavePriority}
                                    disabled={saving || priority === detail.priority}
                                    className="bg-[#e4c1f9] hover:bg-[#d8b4fe] text-[#4a154b] px-4 py-2 rounded-xl text-xs font-semibold transition-colors disabled:opacity-50"
                                >
                                    Save priority
                                </button>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-[#716e7a] mb-1">
                                Student-visible update
                            </label>
                            <textarea
                                value={studentUpdate}
                                onChange={(e) => setStudentUpdate(e.target.value)}
                                rows={2}
                                placeholder="Explain the latest progress..."
                                className="w-full border border-[#e4e2ea] rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#a855f7]"
                            />
                        </div>

                        <button
                            onClick={handlePublish}
                            disabled={saving}
                            className="w-full bg-[#e4c1f9] hover:bg-[#d8b4fe] text-[#4a154b] px-5 py-2 rounded-xl text-xs font-semibold transition-colors disabled:opacity-50"
                        >
                            Publish progress update
                        </button>

                        <div>
                            <label className="block text-xs font-semibold text-[#716e7a] mb-1">
                                Reason (required for decision or escalation)
                            </label>
                            <textarea
                                value={reason}
                                onChange={(e) => setReason(e.target.value)}
                                rows={2}
                                placeholder="Record the reason..."
                                className="w-full border border-[#e4e2ea] rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#a855f7]"
                            />
                        </div>

                        <button
                            onClick={handleDecision}
                            disabled={saving}
                            className="w-full bg-[#f3e8ff] hover:bg-[#e4c1f9] text-[#4a154b] px-5 py-2 rounded-xl text-xs font-semibold transition-colors disabled:opacity-50"
                        >
                            Record decision
                        </button>
                        <button
                            onClick={handleEscalate}
                            disabled={saving}
                            className="w-full bg-[#f3e8ff] hover:bg-[#e4c1f9] text-[#4a154b] px-5 py-2 rounded-xl text-xs font-semibold transition-colors disabled:opacity-50"
                        >
                            Escalate to Dean
                        </button>

                        <p className="text-[11px] text-[#a19fa8]">
                            Decision and escalation actions require a recorded reason.
                        </p>
                    </div>
                </div>
            </>
        );
    };

    return (
        <div className="flex min-h-screen bg-[#D7AADB] text-left">

            <main className="flex-1 mx-auto p-4 md:p-10 max-w-6xl"><button onClick={goBack} className="btn btn--soft mb-4">← Back to dashboard</button>{renderContent()}</main>
        </div>
    );
}