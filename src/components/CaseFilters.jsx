import React from 'react';
import { EMPTY_FILTERS } from '../hooks/useCaseList';

const STATUSES = [
    'Submitted',
    'Under review',
    'Assigned',
    'Under investigation',
    'Awaiting information',
    'Awaiting decision',
    'Resolved',
    'Escalated',
];

const SORT_OPTIONS = [
    ['urgent', 'Most urgent first'],
    ['updated', 'Latest update'],
    ['priority', 'Priority (high first)'],
    ['due', 'Due date (soonest)'],
];

export default function CaseFilters({ filters, onChange, hideStatus = false }) {
    const hasFilters = filters.search || filters.status || filters.priority;
    const update = (field, value) => onChange({ ...filters, [field]: value });

    return (
        <div className="flex flex-wrap gap-3 mb-3">
            <input
                type="text"
                value={filters.search}
                onChange={(e) => update('search', e.target.value)}
                placeholder="Search by reference or keyword..."
                className="flex-1 min-w-[220px] border border-[#e4e2ea] rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#a855f7]"
            />
            {!hideStatus && (
                <select
                    value={filters.status}
                    onChange={(e) => update('status', e.target.value)}
                    className="border border-[#e4e2ea] rounded-xl px-3 py-2 text-xs bg-white"
                >
                    <option value="">All statuses</option>
                    {STATUSES.map((s) => (
                        <option key={s} value={s}>
                            {s}
                        </option>
                    ))}
                </select>
            )}
            <select
                value={filters.priority}
                onChange={(e) => update('priority', e.target.value)}
                className="border border-[#e4e2ea] rounded-xl px-3 py-2 text-xs bg-white"
            >
                <option value="">All priorities</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
            </select>
            <select
                value={filters.sort}
                onChange={(e) => update('sort', e.target.value)}
                className="border border-[#a855f7] bg-[#f3e8ff] text-[#4a154b] rounded-xl px-3 py-2 text-xs"
            >
                {SORT_OPTIONS.map(([value, label]) => (
                    <option key={value} value={value}>
                        Sort: {label}
                    </option>
                ))}
            </select>
            <button
                onClick={() => onChange({ ...EMPTY_FILTERS, sort: filters.sort })}
                disabled={!hasFilters}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#f3e8ff] text-[#4a154b] hover:bg-[#e4c1f9] transition-colors disabled:opacity-50"
            >
                Clear
            </button>
        </div>
    );
}

export function Pagination({ meta, onPageChange }) {
    if (!meta || meta.total === 0) return null;

    return (
        <div className="flex items-center justify-between mt-4">
            <button
                onClick={() => onPageChange(meta.current_page - 1)}
                disabled={meta.current_page <= 1}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#f3e8ff] text-[#4a154b] hover:bg-[#e4c1f9] transition-colors disabled:opacity-50"
            >
                Previous
            </button>
            <p className="text-[11px] text-[#716e7a]">
                Page {meta.current_page} of {meta.last_page}
            </p>
            <button
                onClick={() => onPageChange(meta.current_page + 1)}
                disabled={meta.current_page >= meta.last_page}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#e4c1f9] text-[#4a154b] hover:bg-[#d8b4fe] transition-colors disabled:opacity-50"
            >
                Next
            </button>
        </div>
    );
}