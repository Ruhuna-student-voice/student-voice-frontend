import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../api';

const PER_PAGE = 15;

export const EMPTY_FILTERS = { search: '', status: '', priority: '', sort: 'urgent' };

const EMPTY_STATS = { open: 0, under_investigation: 0, awaiting_decision: 0, resolved_this_month: 0 };
const EMPTY_META = { current_page: 1, last_page: 1, total: 0, from: null, to: null };

const mapCase = (item) => ({
    id: item.id.toString(),
    reference: item.reference_no,
    subject: item.title,
    type: item.type,
    status: item.status,
    priority: item.priority,
    opened: item.created_at ? item.created_at.split('T')[0] : '',
    updated: item.updated_at ? item.updated_at.split('T')[0] : '',
    description: item.description,
    assignedTo: item.assigned_role === 'chairperson' ? 'chairperson' : 'counselling',
    dueDate: item.due_date,
    daysLeft: item.days_left,
    isOverdue: !!item.is_overdue,
});

export default function useCaseList(type, lockedStatus = '') {
    const [filters, setFilters] = useState(EMPTY_FILTERS);
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [page, setPage] = useState(1);
    const [result, setResult] = useState(null);

    const params = new URLSearchParams({ type, page, per_page: PER_PAGE, sort: filters.sort });
    if (debouncedSearch) params.set('search', debouncedSearch);
    const status = lockedStatus || filters.status;
    if (status) params.set('status', status);
    if (filters.priority) params.set('priority', filters.priority);
    const url = `${API_BASE_URL}/officer/complaints?${params}`;

    useEffect(() => {
        const timer = setTimeout(() => setDebouncedSearch(filters.search.trim()), 500);
        return () => clearTimeout(timer);
    }, [filters.search]);

    useEffect(() => {
        const controller = new AbortController();

        axios
            .get(url, { signal: controller.signal })
            .then((res) => {
                if (controller.signal.aborted) return;
                setResult({
                    url,
                    cases: (res.data.cases || []).map(mapCase),
                    stats: res.data.stats || EMPTY_STATS,
                    meta: res.data.meta || EMPTY_META,
                });
            })
            .catch(() => {
                if (controller.signal.aborted) return;
                setResult({ url, error: 'Could not load cases. Please check that the backend is running.' });
            });

        return () => controller.abort();
    }, [url]);

    const changeFilters = (next) => {
        setFilters(next);
        setPage(1);
    };

    const loading = result?.url !== url;
    return {
        cases: result?.cases ?? [],
        stats: result?.stats ?? EMPTY_STATS,
        meta: result?.meta ?? EMPTY_META,
        filters,
        changeFilters,
        goToPage: setPage,
        loading,
        error: loading ? '' : result.error ?? '',
    };
}
