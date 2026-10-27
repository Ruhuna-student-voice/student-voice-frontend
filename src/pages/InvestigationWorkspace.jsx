import React, { useState } from 'react';
import Sidebar from '../components/Sidebar';

export default function InvestigationWorkspace({ caseData, onUpdateStatus }) {  // Use passed caseData or fall back to default case details
    const activeCase = caseData || {
        id: 'FOS-2026-0138',
        subject: 'Request for review of assessment procedure',
        type: 'Grievance',
        status: 'Awaiting information',
        updated: '13 Oct 2026',
        description: 'Requesting clarification and re-marking review for CS3102 module.'
    };

    // Sidebar State
    const [activeTab, setActiveTab] = useState('overview');

    // Workspace Sub-Tab State
    const [subTab, setSubTab] = useState('overview');

    // Form States
    const [internalNote, setInternalNote] = useState('');
    const [status, setStatus] = useState(activeCase.status || 'Under investigation');
    const [studentUpdate, setStudentUpdate] = useState('');

    // Modals & Feedback Banner States
    const [toastMessage, setToastMessage] = useState('');
    const [activeModal, setActiveModal] = useState(null); // 'decision' | 'escalate' | 'evidence' | null
    const [selectedEvidence, setSelectedEvidence] = useState('');
    const [decisionReason, setDecisionReason] = useState('');

    // Helper to show success toast notifications
    const showToast = (msg) => {
        setToastMessage(msg);
        setTimeout(() => setToastMessage(''), 3500);
    };

    const handleSaveNote = () => {
        if (!internalNote.trim()) {
            showToast('Please enter an internal note before saving.');
            return;
        }
        showToast('Internal note saved successfully!');
        setInternalNote('');
    };

    const handlePublishUpdate = () => {
        if (!studentUpdate.trim()) {
            showToast('Please enter a student-visible update.');
            return;
        }
        showToast(`Progress update published to student!`);
        setStudentUpdate('');
    };

    const handleRecordDecision = () => {
        if (!decisionReason.trim()) return;
        showToast(`Decision recorded: "${decisionReason}"`);
        setActiveModal(null);
        setDecisionReason('');
    };

    const handleEscalate = () => {
        if (!decisionReason.trim()) return;
        showToast(`Case escalated to the Dean successfully!`);
        setActiveModal(null);
        setDecisionReason('');
    };

    return (
        <div className="flex min-h-screen bg-[#D7AADB] text-left">
            {/* Dynamic Sidebar Navigation */}
            <Sidebar
                activeRole={
                    activeCase.assignedTo === 'counselling'
                        ? 'Deputy Counselling Chairperson'
                        : 'Grievance Community Chairperson'
                }
                activeTab={activeTab}
                setActiveTab={setActiveTab}
            />

            {/* Main Workspace Content Area */}
            <main className="flex-1 p-10 max-w-7xl relative">
                {/* Toast Notification Banner */}
                {toastMessage && (
                    <div className="mb-6 p-4 bg-[#edd9fc] border border-[#d8b4fe] text-[#4a154b] rounded-2xl text-xs font-semibold shadow-sm transition-all">
                        ✨ {toastMessage}
                    </div>
                )}

                {/* Subtitle & Header - Dynamic Role & Case Details */}
                <div className="mb-6">
                    <p className="text-[11px] font-bold tracking-wider text-[#4a154b] uppercase mb-1">
                        {activeCase.assignedTo === 'counselling'
                            ? 'DEPUTY COUNSELLING STUDENT COMMUNITY'
                            : 'GRIEVANCE COMMUNITY CHAIRPERSON'}
                    </p>
                    <h1 className="text-3xl font-bold text-[#1f1926] tracking-tight">
                        {activeCase.subject}
                    </h1>
                    <p className="text-xs text-[#716e7a] mt-1">
                        {activeCase.id} · Updated: {activeCase.updated}
                    </p>
                </div>

                {/* 1. OVERVIEW / WORKSPACE MAIN VIEW */}
                {activeTab === 'overview' && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                        {/* Left Column: Details & Evidence */}
                        <div className="lg:col-span-2 bg-white rounded-2xl border border-[#f1f1f5] shadow-sm p-6 space-y-6">

                            {/* Status Badge & Interactive Sub-Tabs */}
                            <div className="space-y-4">
                                <div>
                                    <span className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-[#f3e8ff] text-[#4a154b]">
                                        {status}
                                    </span>
                                </div>

                                <div className="flex gap-6 border-b border-[#f1f1f5] pb-3 text-xs font-semibold text-[#716e7a]">
                                    <button
                                        onClick={() => setSubTab('overview')}
                                        className={`pb-3 -mb-3 transition-colors ${subTab === 'overview'
                                            ? 'text-[#4a154b] border-b-2 border-[#4a154b] font-bold'
                                            : 'hover:text-[#1f1926]'
                                            }`}
                                    >
                                        Overview
                                    </button>
                                    <button
                                        onClick={() => setSubTab('evidence')}
                                        className={`pb-3 -mb-3 transition-colors ${subTab === 'evidence'
                                            ? 'text-[#4a154b] border-b-2 border-[#4a154b] font-bold'
                                            : 'hover:text-[#1f1926]'
                                            }`}
                                    >
                                        Evidence (2)
                                    </button>
                                    <button
                                        onClick={() => setSubTab('messages')}
                                        className={`pb-3 -mb-3 transition-colors ${subTab === 'messages'
                                            ? 'text-[#4a154b] border-b-2 border-[#4a154b] font-bold'
                                            : 'hover:text-[#1f1926]'
                                            }`}
                                    >
                                        Messages
                                    </button>
                                    <button
                                        onClick={() => setSubTab('history')}
                                        className={`pb-3 -mb-3 transition-colors ${subTab === 'history'
                                            ? 'text-[#4a154b] border-b-2 border-[#4a154b] font-bold'
                                            : 'hover:text-[#1f1926]'
                                            }`}
                                    >
                                        History
                                    </button>
                                </div>
                            </div>

                            {/* Sub-Tab View Switching */}
                            {subTab === 'overview' && (
                                <>
                                    {/* Student Statement */}
                                    <div>
                                        <h2 className="text-base font-bold text-[#1f1926] mb-2">Student statement</h2>
                                        <p className="text-xs text-[#716e7a] leading-relaxed mb-2">
                                            {activeCase.description || 'I am requesting a review of the assessment procedure. I would appreciate clarification of the marking criteria and an opportunity to discuss the outcome.'}
                                        </p>
                                        <p className="text-[11px] text-[#a19fa8] font-medium">
                                            SC/2023/12345 · Contact verified
                                        </p>
                                    </div>

                                    {/* Supporting Evidence List */}
                                    <div>
                                        <h3 className="text-xs font-bold text-[#1f1926] mb-3">Supporting evidence</h3>
                                        <div className="space-y-2 text-xs">
                                            <div className="flex items-center justify-between py-1">
                                                <span className="text-[#716e7a] font-medium">assessment-summary.pdf</span>
                                                <button
                                                    onClick={() => { setSelectedEvidence('assessment-summary.pdf'); setActiveModal('evidence'); }}
                                                    className="text-[#4a154b] font-semibold hover:underline"
                                                >
                                                    View
                                                </button>
                                            </div>
                                            <div className="flex items-center justify-between py-1">
                                                <span className="text-[#716e7a] font-medium">student-statement.pdf</span>
                                                <button
                                                    onClick={() => { setSelectedEvidence('student-statement.pdf'); setActiveModal('evidence'); }}
                                                    className="text-[#4a154b] font-semibold hover:underline"
                                                >
                                                    View
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Internal Note Input Form */}
                                    <div className="space-y-2">
                                        <label className="block text-xs font-bold text-[#1f1926]">
                                            Internal investigation note
                                        </label>
                                        <textarea
                                            rows={3}
                                            value={internalNote}
                                            onChange={(e) => setInternalNote(e.target.value)}
                                            placeholder="Record findings, interviews, and evidence reviewed..."
                                            className="w-full text-xs p-3 border border-[#f1f1f5] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#e4c1f9] placeholder-[#a19fa8] text-[#1f1926]"
                                        />
                                        <p className="text-[10px] text-[#a19fa8]">
                                            Internal notes are visible only to authorized staff.
                                        </p>
                                    </div>

                                    <div>
                                        <button
                                            onClick={handleSaveNote}
                                            className="bg-[#e4c1f9] hover:bg-[#d8b4fe] text-[#4a154b] px-5 py-2 rounded-xl text-xs font-semibold transition-colors shadow-sm"
                                        >
                                            Save internal note
                                        </button>
                                    </div>
                                </>
                            )}

                            {subTab === 'evidence' && (
                                <div className="space-y-3 text-xs text-[#716e7a]">
                                    <h3 className="text-sm font-bold text-[#1f1926]">All Attached Evidence Files</h3>
                                    <div className="p-3 bg-[#f8f8fa] rounded-xl flex justify-between items-center border border-[#f1f1f5]">
                                        <span>📄 assessment-summary.pdf (1.2 MB)</span>
                                        <button onClick={() => { setSelectedEvidence('assessment-summary.pdf'); setActiveModal('evidence'); }} className="text-[#4a154b] font-bold">View File</button>
                                    </div>
                                    <div className="p-3 bg-[#f8f8fa] rounded-xl flex justify-between items-center border border-[#f1f1f5]">
                                        <span>📄 student-statement.pdf (450 KB)</span>
                                        <button onClick={() => { setSelectedEvidence('student-statement.pdf'); setActiveModal('evidence'); }} className="text-[#4a154b] font-bold">View File</button>
                                    </div>
                                </div>
                            )}

                            {subTab === 'messages' && (
                                <div className="space-y-3 text-xs text-[#716e7a]">
                                    <h3 className="text-sm font-bold text-[#1f1926]">Investigation Chat Log</h3>
                                    <div className="p-3 bg-[#f8f8fa] rounded-xl border border-[#f1f1f5]">
                                        <p className="font-bold text-[#4a154b]">Deputy Counsellor (14 Oct 2026)</p>
                                        <p className="mt-1">Initial student inquiry verified and logged for {activeCase.id}.</p>
                                    </div>
                                </div>
                            )}

                            {subTab === 'history' && (
                                <div className="space-y-3 text-xs text-[#716e7a]">
                                    <h3 className="text-sm font-bold text-[#1f1926]">Audit Trail & History</h3>
                                    <ul className="list-disc pl-4 space-y-1">
                                        <li>12 Oct 2026: Case created by Student Community.</li>
                                        <li>13 Oct 2026: Assigned to Deputy Counselling.</li>
                                        <li>{activeCase.updated}: Status updated to '{activeCase.status}'.</li>
                                    </ul>
                                </div>
                            )}

                        </div>

                        {/* Right Column: Manage Grievance Actions */}
                        <div className="bg-white rounded-2xl border border-[#f1f1f5] shadow-sm p-6 space-y-5 h-fit">
                            <h2 className="text-base font-bold text-[#1f1926]">Manage this grievance</h2>

                            {/* Status Select Dropdown */}
                            <div className="space-y-1.5">
                                <label className="block text-xs font-medium text-[#716e7a]">Status</label>
                                <select
                                    value={status}
                                    onChange={(e) => {
                                        const newStatus = e.target.value;
                                        setStatus(newStatus);
                                        if (onUpdateStatus && activeCase) {
                                            onUpdateStatus(activeCase.id, newStatus);
                                        }
                                        showToast(`Status changed to "${newStatus}"`);
                                    }}
                                    className="w-full text-xs p-2.5 border border-[#f1f1f5] rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#e4c1f9] text-[#1f1926]"
                                >
                                    <option value="Under investigation">Under investigation</option>
                                    <option value="Awaiting information">Awaiting information</option>
                                    <option value="Resolved">Resolved</option>
                                    <option value="Escalated">Escalated</option>
                                </select>
                            </div>

                            {/* Student-visible update Input */}
                            <div className="space-y-1.5">
                                <label className="block text-xs font-medium text-[#716e7a]">Student-visible update</label>
                                <input
                                    type="text"
                                    value={studentUpdate}
                                    onChange={(e) => setStudentUpdate(e.target.value)}
                                    placeholder="Explain the latest progress..."
                                    className="w-full text-xs p-2.5 border border-[#f1f1f5] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#e4c1f9] placeholder-[#a19fa8] text-[#1f1926]"
                                />
                            </div>

                            {/* Action Buttons */}
                            <div className="space-y-2 pt-2">
                                <button
                                    onClick={handlePublishUpdate}
                                    className="w-full bg-[#edd9fc] hover:bg-[#d8b4fe] text-[#4a154b] py-2.5 rounded-xl text-xs font-semibold transition-colors shadow-sm"
                                >
                                    Publish progress update
                                </button>

                                <button
                                    onClick={() => setActiveModal('decision')}
                                    className="w-full bg-[#edd9fc] hover:bg-[#d8b4fe] text-[#4a154b] py-2.5 rounded-xl text-xs font-semibold transition-colors shadow-sm"
                                >
                                    Record decision
                                </button>

                                <button
                                    onClick={() => setActiveModal('escalate')}
                                    className="w-full bg-[#edd9fc] hover:bg-[#d8b4fe] text-[#4a154b] py-2.5 rounded-xl text-xs font-semibold transition-colors shadow-sm"
                                >
                                    Escalate to Dean
                                </button>
                            </div>

                            <p className="text-[10px] text-[#a19fa8] leading-tight">
                                Decision and escalation actions require a recorded reason.
                            </p>
                        </div>

                    </div>
                )}

                {/* 2. SIDEBAR OTHER VIEWS */}
                {activeTab === 'assigned' && (
                    <div className="bg-white rounded-2xl border border-[#f1f1f5] shadow-sm p-6">
                        <h2 className="text-lg font-bold text-[#1f1926] mb-4">Assigned Investigation Cases</h2>
                        <p className="text-xs text-[#716e7a]">Select a case to open in workspace mode.</p>
                    </div>
                )}

                {activeTab === 'messages' && (
                    <div className="bg-white rounded-2xl border border-[#f1f1f5] shadow-sm p-6 space-y-4">
                        <h2 className="text-lg font-bold text-[#1f1926]">Workspace Messages</h2>
                        <div className="p-4 bg-[#f8f8fa] rounded-xl border border-[#f1f1f5] text-xs text-[#716e7a]">
                            <p className="font-bold text-[#4a154b]">Faculty Office</p>
                            <p className="mt-1">Review request confirmed for case {activeCase.id}.</p>
                        </div>
                    </div>
                )}

                {activeTab === 'reports' && (
                    <div className="bg-white rounded-2xl border border-[#f1f1f5] shadow-sm p-6 space-y-4">
                        <h2 className="text-lg font-bold text-[#1f1926]">Investigation Reports</h2>
                        <button className="bg-[#e4c1f9] text-[#4a154b] px-4 py-2 rounded-xl text-xs font-semibold">
                            Export Evidence Log (PDF)
                        </button>
                    </div>
                )}

                {activeTab === 'profile' && (
                    <div className="bg-white rounded-2xl border border-[#f1f1f5] shadow-sm p-6 space-y-3 text-xs text-[#716e7a]">
                        <h2 className="text-lg font-bold text-[#1f1926]">Chairperson Profile</h2>
                        <p><strong>Role:</strong> Grievance Community Chairperson</p>
                    </div>
                )}

                {/* ================= MODALS ================= */}

                {/* Evidence Viewer Modal */}
                {activeModal === 'evidence' && (
                    <div className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                        <div className="bg-white rounded-2xl p-6 max-w-md w-full space-y-4 shadow-xl border border-[#f1f1f5]">
                            <div className="flex justify-between items-center border-b border-[#f1f1f5] pb-3">
                                <h3 className="text-sm font-bold text-[#1f1926]">Preview: {selectedEvidence}</h3>
                                <button onClick={() => setActiveModal(null)} className="text-[#a19fa8] font-bold">✕</button>
                            </div>
                            <div className="p-6 bg-[#f8f8fa] rounded-xl text-center text-xs text-[#716e7a] border border-[#f1f1f5]">
                                <p className="text-2xl mb-2">📄</p>
                                <p className="font-semibold text-[#1f1926]">{selectedEvidence}</p>
                                <p className="mt-1 text-[11px]">Document verified & scanned by Faculty Systems.</p>
                            </div>
                            <div className="flex justify-end pt-2">
                                <button onClick={() => setActiveModal(null)} className="bg-[#e4c1f9] text-[#4a154b] px-4 py-2 rounded-xl text-xs font-semibold">
                                    Close Preview
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Record Decision Modal */}
                {activeModal === 'decision' && (
                    <div className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                        <div className="bg-white rounded-2xl p-6 max-w-md w-full space-y-4 shadow-xl border border-[#f1f1f5]">
                            <div className="flex justify-between items-center border-b border-[#f1f1f5] pb-3">
                                <h3 className="text-sm font-bold text-[#1f1926]">Record Final Decision</h3>
                                <button onClick={() => setActiveModal(null)} className="text-[#a19fa8] font-bold">✕</button>
                            </div>
                            <div className="space-y-2">
                                <label className="block text-xs font-semibold text-[#716e7a]">Reason / Ruling summary</label>
                                <textarea
                                    rows={3}
                                    value={decisionReason}
                                    onChange={(e) => setDecisionReason(e.target.value)}
                                    placeholder="State the decision and justification..."
                                    className="w-full text-xs p-3 border border-[#f1f1f5] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#e4c1f9] text-[#1f1926]"
                                />
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button onClick={() => setActiveModal(null)} className="px-4 py-2 rounded-xl text-xs font-semibold text-[#716e7a] bg-gray-100">
                                    Cancel
                                </button>
                                <button onClick={handleRecordDecision} className="bg-[#e4c1f9] text-[#4a154b] px-4 py-2 rounded-xl text-xs font-semibold">
                                    Confirm Decision
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Escalate Modal */}
                {activeModal === 'escalate' && (
                    <div className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                        <div className="bg-white rounded-2xl p-6 max-w-md w-full space-y-4 shadow-xl border border-[#f1f1f5]">
                            <div className="flex justify-between items-center border-b border-[#f1f1f5] pb-3">
                                <h3 className="text-sm font-bold text-[#1f1926]">Escalate Grievance to Dean</h3>
                                <button onClick={() => setActiveModal(null)} className="text-[#a19fa8] font-bold">✕</button>
                            </div>
                            <div className="space-y-2">
                                <label className="block text-xs font-semibold text-[#716e7a]">Reason for Escalation</label>
                                <textarea
                                    rows={3}
                                    value={decisionReason}
                                    onChange={(e) => setDecisionReason(e.target.value)}
                                    placeholder="Explain why this requires executive intervention..."
                                    className="w-full text-xs p-3 border border-[#f1f1f5] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#e4c1f9] text-[#1f1926]"
                                />
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button onClick={() => setActiveModal(null)} className="px-4 py-2 rounded-xl text-xs font-semibold text-[#716e7a] bg-gray-100">
                                    Cancel
                                </button>
                                <button onClick={handleEscalate} className="bg-[#e4c1f9] text-[#4a154b] px-4 py-2 rounded-xl text-xs font-semibold">
                                    Confirm Escalation
                                </button>
                            </div>
                        </div>
                    </div>
                )}

            </main>
        </div>
    );
}