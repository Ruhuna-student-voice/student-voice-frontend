import { useSearchParams } from 'react-router-dom';
import StaffLayout from './StaffLayout';
import StaffMetrics from './StaffMetrics';
import { Badge, Button, Heading } from './UI';
import CaseFilters, { Pagination } from './CaseFilters';
import useCaseList from '../hooks/useCaseList';
import { demoEnabled } from '../demo/session';
import { downloadDemoReport } from '../demo/api';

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
    const [searchParams, setSearchParams] = useSearchParams();
    const requestedTab = searchParams.get('tab');
    const activeTab = ['assigned', 'messages', 'reports', 'profile'].includes(requestedTab) ? requestedTab : 'overview';
    const isAssignedTab = activeTab === 'assigned';

    const { cases, stats, meta, filters, changeFilters, goToPage, loading, error } = useCaseList(
        config.type,
        isAssignedTab && !demoEnabled ? 'Under investigation' : ''
    );

    const hasFilters = filters.search || filters.status || filters.priority;

    const changeTab = (tab) => {
        if ((tab === 'assigned') !== isAssignedTab) goToPage(1);
        setSearchParams(tab === 'overview' ? {} : { tab });
    };

    const handleOpenWorkspace = (caseItem) => {
        if (onNavigateToWorkspace && caseItem) {
            onNavigateToWorkspace(caseItem);
        }
    };

    const statsRows = config.metrics.map(([key, label]) => ({ key, label, value: loading || error ? null : stats[key] }));
    const columns = isAssignedTab
        ? ['Reference / subject', 'Type', 'Status', 'Priority', 'Opened', 'Due', 'Updated']
        : ['Reference / subject', 'Type', 'Status', 'Updated'];

    return (
        <StaffLayout role={config.role} active={activeTab} onTabChange={changeTab}>
            <Heading role={config.eyebrow} title={config.heading} description={config.subtitle} />

            {(activeTab === 'overview' || isAssignedTab) && (
                <>
                    <StaffMetrics stats={statsRows} />
                    <section className="staff-cases">
                        <h2>{isAssignedTab ? config.assignedTitle : 'Cases requiring attention'}</h2>

                        {isAssignedTab && <CaseFilters filters={filters} onChange={changeFilters} hideStatus={!demoEnabled} />}
                        {error && <p role="alert" className="mb-3 text-sm text-red-700">{error}</p>}

                        <div className="overflow-x-auto">
                            <table className="staff-cases__table table-fixed">
                                <colgroup>
                                    <col style={{ width: isAssignedTab ? '32%' : '47%' }} />
                                    {columns.slice(1).map(column => <col key={column} />)}
                                </colgroup>
                                <thead>
                                    <tr>{columns.map(column => <th key={column} scope="col" className="uppercase">{column}</th>)}</tr>
                                </thead>
                                <tbody>
                                    {!error && (loading || !cases.length) && (
                                        <tr><td colSpan={columns.length} className="text-muted">
                                            {loading ? 'Loading cases…' : hasFilters || isAssignedTab ? 'No cases match your search.' : 'No cases yet.'}
                                        </td></tr>
                                    )}
                                    {!loading && cases.slice(0, isAssignedTab ? cases.length : 3).map(item => (
                                        <tr key={item.id}>
                                            <td>
                                                <button type="button" className="text-left" onClick={() => handleOpenWorkspace(item)}>
                                                    <span className="block text-xs font-bold text-primary">{item.reference || item.id}</span>
                                                    <span className="mt-1 block break-words font-semibold">{item.subject}</span>
                                                </button>
                                            </td>
                                            <td className="text-[13px] text-muted">{item.type}</td>
                                            <td><Badge>{item.status}</Badge></td>
                                            {isAssignedTab && (
                                                <>
                                                    <td><span className={`rounded-lg px-2 py-1 text-xs ${PRIORITY_STYLES[item.priority] || PRIORITY_STYLES.Medium}`}>{item.priority || 'Medium'}</span></td>
                                                    <td className="text-xs text-muted">{formatShortDate(item.opened)}</td>
                                                    <td><DueCell item={item} /></td>
                                                </>
                                            )}
                                            <td className="text-xs text-muted">{formatShortDate(item.updated)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        {isAssignedTab && <Pagination meta={meta} onPageChange={goToPage} />}
                    </section>
                    <Button className="mt-6" onClick={() => handleOpenWorkspace(cases[0])} disabled={loading || cases.length === 0}>
                        Open assigned case
                    </Button>
                </>
            )}

            {activeTab === 'messages' && (
                <section className="staff-cases">
                    <h2>{config.messagesTitle}</h2>
                    <p className="font-semibold text-primary">{config.messagesFrom}</p>
                    <p>{config.messagesText}</p>
                </section>
            )}

            {activeTab === 'reports' && (
                <section className="staff-cases">
                    <h2>{config.reportsTitle}</h2>
                    <p>{config.reportsText}</p>
                    <Button secondary className="mt-4" disabled={!demoEnabled} onClick={() => downloadDemoReport(config.type)}>{config.reportsButton}</Button>
                </section>
            )}

            {activeTab === 'profile' && (
                <section className="staff-cases">
                    <h2>My profile</h2>
                    <p><strong>Role:</strong> {config.role}</p>
                    <p><strong>Faculty:</strong> Faculty of Science, University of Ruhuna</p>
                </section>
            )}
        </StaffLayout>
    );
}
