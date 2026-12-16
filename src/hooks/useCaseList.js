import { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = 'http://127.0.0.1:8000/api/officer';
const PER_PAGE = 15;

export const EMPTY_FILTERS = { search: '', status: '', priority: '', sort: 'urgent' };

const EMPTY_STATS = { open: 0, under_investigation: 0, awaiting_decision: 0, resolved_this_month: 0 };
const EMPTY_META = { current_page: 1, last_page: 1, total: 0, from: null, to: null };

const mapCase = (item) => ({
    id: item.id.toString(),
    reference: item.reference_no,
    subject: item.title,
    type: item.type,
    category: item.category || null,
    status: item.status,
    priority: item.priority,
    opened: item.created_at ? item.created_at.split('T')[0] : '',
    updated: item.updated_at ? item.updated_at.split('T')[0] : '',
    description: item.description,
    assignedTo: item.assigned_role === 'chairperson' ? 'chairperson' : 'counselling',
    dueDate: item.due_date,
    daysLeft: item.days_left,
    isOverdue: !!item.is_overdue,
    slaDays: item.sla_days,
    slaStage: item.sla_stage,
    daysSinceStart: item.days_since_start,
    countdown: item.countdown || null,
});

export default function useCaseList(type, lockedStatus = '') {
    const [filters, setFilters] = useState(EMPTY_FILTERS);
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [page, setPage] = useState(1);
    const [cases, setCases] = useState([]);
    const [stats, setStats] = useState(EMPTY_STATS);
    const [meta, setMeta] = useState(EMPTY_META);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const effectiveStatus = lockedStatus || filters.status;

    useEffect(() => {
        const timer = setTimeout(() => setDebouncedSearch(filters.search.trim()), 500);
        return () => clearTimeout(timer);
    }, [filters.search]);

    useEffect(() => {
        setPage(1);
    }, [lockedStatus]);

    useEffect(() => {
        let cancelled = false;
        setLoading(true);
        setError('');

        const params = { type, page, per_page: PER_PAGE, sort: filters.sort };
        if (debouncedSearch) params.search = debouncedSearch;
        if (effectiveStatus) params.status = effectiveStatus;
        if (filters.priority) params.priority = filters.priority;

        axios
            .get(`${API_URL}/complaints`, { params })
            .then((res) => {
                if (cancelled) return;
                setCases((res.data.cases || []).map(mapCase));
                setStats(res.data.stats || EMPTY_STATS);
                setMeta(res.data.meta || EMPTY_META);
                setError('');
            })
            .catch(() => {
                if (cancelled) return;
                setError('Could not load cases. Please check that the backend is running.');
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [type, page, debouncedSearch, effectiveStatus, filters.priority, filters.sort]);

    const changeFilters = (next) => {
        setFilters(next);
        setPage(1);
    };

    return { cases, stats, meta, filters, changeFilters, goToPage: setPage, loading, error };
}