import React, { useState } from 'react';
import Sidebar from './Sidebar';
import CaseFilters, { Pagination } from './CaseFilters';
import useCaseList from '../hooks/useCaseList';

const PRIORITY_STYLES = {
    High: 'bg-red-100 text-red-700',
    Medium: 'bg-yellow-100 text-yellow-800',
    Low: 'bg-green-100 text-green-700',
};

export default function OfficerDashboard({ config, onNavigateToWorkspace }) {
    const [activeTab, setActiveTab] = useState('overview');
    const isAssignedTab = activeTab === 'assigned';

    const { cases, stats, meta, filters, changeFilters, goToPage, loading, error } = useCaseList(
        config.type,
        isAssignedTab ? 'Under investigation' : ''
    );

    const hasFilters = filters.search || filters.status || filters.priority;

    const handleOpenWorkspace = (caseItem) => {
        if (onNavigateToWorkspace && caseItem) {
            onNavigateToWorkspace(caseItem);
        }
    };

    return (
        <div className="flex min-h-screen bg-[#D7AADB] text-left">
            <Sidebar activeRole={config.role} activeTab={activeTab} setActiveTab={setActiveTab} />

            <main className="flex-1 p-10 max-w-6xl">
                <div className="mb-8">
                    <p className="text-[11px] font-bold tracking-wider text-[#4a154b] uppercase mb-2">
                        {config.eyebrow}
                    </p>
                    <h1 className="text-3xl font-bold text-[#1f1926] tracking-tight mb-2">
                        {config.heading}
                    </h1>
                    <p className="text-xs text-[#716e7a]">{config.subtitle}</p>
                </div>

                {(activeTab === 'overview' || isAssignedTab) && (
                    <>
                        <div className="grid grid-cols-4 gap-4 bg-white p-6 rounded-2xl border border-[#f1f1f5] shadow-sm mb-8">
                            <div>
                                <p className="text-xs text-[#716e7a] font-medium mb-1">{config.openLabel}</p>
                                <p className="text-3xl font-bold text-[#4a154b]">{stats.open}</p>
                            </div>
                            <div>
                                <p className="text-xs text-[#716e7a] font-medium mb-1">Under investigation</p>
                                <p className="text-3xl font-bold text-[#4a154b]">{stats.under_investigation}</p>
                            </div>
                            <div>
                                <p className="text-xs text-[#716e7a] font-medium mb-1">Awaiting decision</p>
                                <p className="text-3xl font-bold text-[#4a154b]">{stats.awaiting_decision}</p>
                            </div>
                            <div>
                                <p className="text-xs text-[#716e7a] font-medium mb-1">Resolved this month</p>
                                <p className="text-3xl font-bold text-[#4a154b]">{stats.resolved_this_month}</p>
                            </div>
                        </div>

                        <div className="bg-white rounded-2xl border border-[#f1f1f5] shadow-sm p-6 mb-6">
                            <h2 className="text-lg font-bold text-[#1f1926] mb-6">
                                {isAssignedTab ? config.assignedTitle : config.tableTitle}
                            </h2>

                            <CaseFilters filters={filters} onChange={changeFilters} hideStatus={isAssignedTab} />

                            <p className="text-[11px] text-[#a19fa8] mb-3">
                                {meta.total > 0
                                    ? `Showing ${meta.from} to ${meta.to} of ${meta.total} cases`
                                    : 'No cases to show'}
                            </p>

                            {error && <p className="text-xs font-semibold text-red-600 mb-3">{error}</p>}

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
                                        {loading && (
                                            <tr>
                                                <td colSpan={5} className="py-6 text-center text-xs text-[#716e7a]">
                                                    Loading cases...
                                                </td>
                                            </tr>
                                        )}
                                        {!loading && !error && cases.length === 0 && (
                                            <tr>
                                                <td colSpan={5} className="py-6 text-center text-xs text-[#716e7a]">
                                                    {hasFilters || isAssignedTab
                                                        ? 'No cases match your search.'
                                                        : 'No cases yet.'}
                                                </td>
                                            </tr>
                                        )}
                                        {!loading &&
                                            cases.map((item) => (
                                                <tr
                                                    key={item.id}
                                                    onClick={() => handleOpenWorkspace(item)}
                                                    className="hover:bg-[#f8f8fa]/60 cursor-pointer transition-colors"
                                                >
                                                    <td className="py-4 pr-4">
                                                        <p className="text-xs font-bold text-[#716e7a] mb-0.5">
                                                            {item.reference || item.id}
                                                        </p>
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

                            <Pagination meta={meta} onPageChange={goToPage} />
                        </div>

                        <div>
                            <button
                                onClick={() => handleOpenWorkspace(cases[0])}
                                disabled={cases.length === 0}
                                className="bg-[#e4c1f9] hover:bg-[#d8b4fe] text-[#4a154b] px-6 py-2.5 rounded-xl text-sm font-semibold transition-colors shadow-sm disabled:opacity-50"
                            >
                                Open assigned case
                            </button>
                        </div>
                    </>
                )}

                {activeTab === 'messages' && (
                    <div className="bg-white rounded-2xl border border-[#f1f1f5] shadow-sm p-6 space-y-4">
                        <h2 className="text-lg font-bold text-[#1f1926]">{config.messagesTitle}</h2>
                        <div className="p-4 bg-[#f8f8fa] rounded-xl border border-[#f1f1f5]">
                            <p className="text-xs font-bold text-[#4a154b]">{config.messagesFrom}</p>
                            <p className="text-xs text-[#716e7a] mt-1">{config.messagesText}</p>
                        </div>
                    </div>
                )}

                {activeTab === 'reports' && (
                    <div className="bg-white rounded-2xl border border-[#f1f1f5] shadow-sm p-6 space-y-4">
                        <h2 className="text-lg font-bold text-[#1f1926]">{config.reportsTitle}</h2>
                        <p className="text-xs text-[#716e7a]">{config.reportsText}</p>
                        <button className="bg-[#e4c1f9] text-[#4a154b] px-5 py-2 rounded-xl text-xs font-semibold">
                            {config.reportsButton}
                        </button>
                    </div>
                )}

                {activeTab === 'profile' && (
                    <div className="bg-white rounded-2xl border border-[#f1f1f5] shadow-sm p-6 space-y-3">
                        <h2 className="text-lg font-bold text-[#1f1926]">My Profile</h2>
                        <p className="text-xs text-[#716e7a]"><strong>Role:</strong> {config.role}</p>
                        <p className="text-xs text-[#716e7a]"><strong>Faculty:</strong> Faculty of Science, University of Ruhuna</p>
                    </div>
                )}
            </main>
        </div>
    );
}