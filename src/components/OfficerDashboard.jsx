import { useState } from 'react';
import Sidebar from './Sidebar';
import CaseFilters, { Pagination } from './CaseFilters';
import useCaseList from '../hooks/useCaseList';

const PRIORITY_STYLES = {
    High: 'bg-red-100 text-red-700',
    Medium: 'bg-yellow-100 text-yellow-800',
    Low: 'bg-green-100 text-green-700',
};

const formatShortDate = (value) =>
    value
        ? new Date(`${value}T00:00:00`).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })
        : '';

const dayWord = (n) => (n === 1 ? 'day' : 'days');

function ClockIcon() {
    return (
        <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
        </svg>
    );
}

function DueCell({ item }) {
    if (item.daysLeft === null || item.daysLeft === undefined) {
        return <span className="text-xs text-[#a19fa8]">-</span>;
    }

    if (item.isOverdue) {
        const n = Math.abs(item.daysLeft);
        return (
            <>
                <p className="flex items-center gap-1 text-xs font-semibold text-red-700">
                    <ClockIcon />
                    Overdue {n} {dayWord(n)}
                </p>
                <p className="text-[11px] text-[#716e7a]">Due {formatShortDate(item.dueDate)}</p>
            </>
        );
    }

    if (item.daysLeft <= 2) {
        const label =
            item.daysLeft === 0 ? 'Due today' : `Due in ${item.daysLeft} ${dayWord(item.daysLeft)}`;
        return (
            <>
                <p className="flex items-center gap-1 text-xs font-semibold text-amber-700">
                    <ClockIcon />
                    {label}
                </p>
                <p className="text-[11px] text-[#716e7a]">Due {formatShortDate(item.dueDate)}</p>
            </>
        );
    }

    return <p className="text-xs text-[#1f1926]">{formatShortDate(item.dueDate)}</p>;
}

export default function OfficerDashboard({ config, onNavigateToWorkspace }) {
    const [activeTab, setActiveTab] = useState('overview');
    const isAssignedTab = activeTab === 'assigned';

    const { cases, stats, meta, filters, changeFilters, goToPage, loading, error } = useCaseList(
        config.type,
        isAssignedTab ? 'Under investigation' : ''
    );

    const hasFilters = filters.search || filters.status || filters.priority;

    const changeTab = (tab) => {
        if ((tab === 'assigned') !== isAssignedTab) goToPage(1);
        setActiveTab(tab);
    };

    const handleOpenWorkspace = (caseItem) => {
        if (onNavigateToWorkspace && caseItem) {
            onNavigateToWorkspace(caseItem);
        }
    };

    return (
        <div className="min-h-screen bg-[#D7AADB] text-left lg:flex">
            <Sidebar activeRole={config.role} activeTab={activeTab} setActiveTab={changeTab} />

            <main className="min-w-0 max-w-6xl flex-1 p-4 sm:p-6 lg:p-10">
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
                        <div className="mb-8 grid grid-cols-2 gap-4 rounded-2xl border border-[#f1f1f5] bg-white p-6 shadow-sm md:grid-cols-4">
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
                                            <th className="pb-3 pl-3">REFERENCE / SUBJECT</th>
                                            <th className="pb-3">TYPE</th>
                                            <th className="pb-3">STATUS</th>
                                            <th className="pb-3">PRIORITY</th>
                                            <th className="pb-3">OPENED</th>
                                            <th className="pb-3">DUE</th>
                                            <th className="pb-3">UPDATED</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[#f8f8fa] text-sm">
                                        {loading && (
                                            <tr>
                                                <td colSpan={7} className="py-6 text-center text-xs text-[#716e7a]">
                                                    Loading cases...
                                                </td>
                                            </tr>
                                        )}
                                        {!loading && !error && cases.length === 0 && (
                                            <tr>
                                                <td colSpan={7} className="py-6 text-center text-xs text-[#716e7a]">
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
                                                    className={`cursor-pointer transition-colors ${
                                                        item.isOverdue
                                                            ? 'bg-red-50 hover:bg-red-100/60'
                                                            : 'hover:bg-[#f8f8fa]/60'
                                                    }`}
                                                >
                                                    <td
                                                        className={`py-4 pr-4 pl-3 border-l-4 ${
                                                            item.isOverdue ? 'border-red-600' : 'border-transparent'
                                                        }`}
                                                    >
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
                                                    <td className="py-4 text-xs text-[#a19fa8]">{item.opened}</td>
                                                    <td className="py-4">
                                                        <DueCell item={item} />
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
