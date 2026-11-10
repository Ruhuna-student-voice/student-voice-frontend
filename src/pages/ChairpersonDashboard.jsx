import React, { useState } from 'react';
import Sidebar from '../components/Sidebar';

const PRIORITY_STYLES = {
    High: 'bg-red-100 text-red-700',
    Medium: 'bg-yellow-100 text-yellow-800',
    Low: 'bg-green-100 text-green-700',
};

export default function ChairpersonDashboard({ cases = [], onNavigateToWorkspace }) {
    const [activeTab, setActiveTab] = useState('overview');

    const displayedCases = activeTab === 'assigned'
        ? cases.filter(c => c.isAssignedToMe || c.status === 'Under investigation')
        : cases;
    const openCount = cases.filter(c => c.status !== 'Resolved').length;
    const investigationCount = cases.filter(c => c.status === 'Under investigation').length;
    const awaitingCount = cases.filter(c => c.status === 'Awaiting information' || c.status === 'Awaiting decision').length;
    const resolvedCount = cases.filter(c => c.status === 'Resolved').length;

    const handleOpenWorkspace = (caseItem) => {
        if (onNavigateToWorkspace) {
            onNavigateToWorkspace(caseItem || cases[0]);
        }
    };

    return (
        <div className="flex min-h-screen bg-[#D7AADB] text-left">
            {/* Sidebar Navigation */}
            <Sidebar
                activeRole="Grievance Community Chairperson"
                activeTab={activeTab}
                setActiveTab={setActiveTab}
            />

            {/* Main Content Area */}
            <main className="flex-1 p-10 max-w-6xl">
                {/* Header Section */}
                <div className="mb-8">
                    <p className="text-[11px] font-bold tracking-wider text-[#4a154b] uppercase mb-2">
                        GRIEVANCE COMMUNITY CHAIRPERSON
                    </p>
                    <h1 className="text-3xl font-bold text-[#1f1926] tracking-tight mb-2">
                        Grievances
                    </h1>
                    <p className="text-xs text-[#716e7a]">
                        Review grievances, coordinate investigations, and record decisions.
                    </p>
                </div>

                {/* 1. OVERVIEW & ASSIGNED CASES VIEW */}
                {(activeTab === 'overview' || activeTab === 'assigned') && (
                    <>
                        {/* Stats Cards Section */}
                        <div className="grid grid-cols-4 gap-4 bg-white p-6 rounded-2xl border border-[#f1f1f5] shadow-sm mb-8">
                            <div>
                                <p className="text-xs text-[#716e7a] font-medium mb-1">Open grievances</p>
                                <p className="text-3xl font-bold text-[#4a154b]">{openCount}</p>
                            </div>
                            <div>
                                <p className="text-xs text-[#716e7a] font-medium mb-1">Under investigation</p>
                                <p className="text-3xl font-bold text-[#4a154b]">{investigationCount}</p>
                            </div>
                            <div>
                                <p className="text-xs text-[#716e7a] font-medium mb-1">Awaiting decision</p>
                                <p className="text-3xl font-bold text-[#4a154b]">{awaitingCount}</p>
                            </div>
                            <div>
                                <p className="text-xs text-[#716e7a] font-medium mb-1">Resolved this month</p>
                                <p className="text-3xl font-bold text-[#4a154b]">{resolvedCount}</p>
                            </div>
                        </div>

                        {/* Cases Table Card */}
                        <div className="bg-white rounded-2xl border border-[#f1f1f5] shadow-sm p-6 mb-6">
                            <h2 className="text-lg font-bold text-[#1f1926] mb-6">
                                {activeTab === 'assigned' ? 'Assigned cases' : 'Cases requiring attention'}
                            </h2>

                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="text-[11px] font-bold text-[#a19fa8] uppercase tracking-wider border-b border-[#f1f1f5] pb-3">
                                            <th className="pb-3">REFERENCE / SUBJECT</th>
                                            <th className="pb-3">TYPE</th>
                                            <th className="pb-3">STATUS</th>
                                            <th className="pb-3">PRIORITY</th>
                                            <th className="pb-3">UPDATED</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[#f8f8fa] text-sm">
                                        {displayedCases.map((item) => (
                                            <tr
                                                key={item.id}
                                                onClick={() => handleOpenWorkspace(item)}
                                                className="hover:bg-[#f8f8fa]/60 cursor-pointer transition-colors"
                                            >
                                                <td className="py-4 pr-4">
                                                    <p className="text-xs font-bold text-[#716e7a] mb-0.5">{item.reference || item.id}</p>
                                                    <p className="font-medium text-[#1f1926]">{item.subject}</p>
                                                </td>
                                                <td className="py-4 text-xs text-[#716e7a]">{item.type}</td>
                                                <td className="py-4">
                                                    <span className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-[#f3e8ff] text-[#4a154b]">
                                                        {item.status}
                                                    </span>
                                                </td>
                                                <td className="py-4">
                                                    <span
                                                        className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                                                            PRIORITY_STYLES[item.priority] || PRIORITY_STYLES.Medium
                                                        }`}
                                                    >
                                                        {item.priority || 'Medium'}
                                                    </span>
                                                </td>
                                                <td className="py-4 text-xs text-[#a19fa8]">{item.updated}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Action Button */}
                        <div>
                            <button
                                onClick={() => handleOpenWorkspace(displayedCases[0] || cases[0])}
                                className="bg-[#e4c1f9] hover:bg-[#d8b4fe] text-[#4a154b] px-6 py-2.5 rounded-xl text-sm font-semibold transition-colors shadow-sm"
                            >
                                Open assigned case
                            </button>
                        </div>
                    </>
                )}

                {/* 2. MESSAGES VIEW */}
                {activeTab === 'messages' && (
                    <div className="bg-white rounded-2xl border border-[#f1f1f5] shadow-sm p-6 space-y-4">
                        <h2 className="text-lg font-bold text-[#1f1926]">Workspace Messages</h2>
                        <div className="p-4 bg-[#f8f8fa] rounded-xl border border-[#f1f1f5]">
                            <p className="text-xs font-bold text-[#4a154b]">Counselling Unit</p>
                            <p className="text-xs text-[#716e7a] mt-1">Grievance FOS-2026-0138 requires chairperson review.</p>
                        </div>
                    </div>
                )}

                {/* 3. REPORTS VIEW */}
                {activeTab === 'reports' && (
                    <div className="bg-white rounded-2xl border border-[#f1f1f5] shadow-sm p-6 space-y-4">
                        <h2 className="text-lg font-bold text-[#1f1926]">Reports & Analytics</h2>
                        <p className="text-xs text-[#716e7a]">Download monthly grievance resolution summary.</p>
                        <button className="bg-[#e4c1f9] text-[#4a154b] px-5 py-2 rounded-xl text-xs font-semibold">
                            Export Monthly Report (PDF)
                        </button>
                    </div>
                )}

                {/* 4. MY PROFILE VIEW */}
                {activeTab === 'profile' && (
                    <div className="bg-[#ffffff] rounded-2xl border border-[#f1f1f5] shadow-sm p-6 space-y-3">
                        <h2 className="text-lg font-bold text-[#1f1926]">My Profile</h2>
                        <p className="text-xs text-[#716e7a]"><strong>Role:</strong> Grievance Community Chairperson</p>
                        <p className="text-xs text-[#716e7a]"><strong>Faculty:</strong> Faculty of Science, University of Ruhuna</p>
                    </div>
                )}
            </main>
        </div>
    );
}