import React from 'react';
import { Search, ChevronLeft, ChevronRight } from 'lucide-react';

export default function CaseFilters({ filters, onChange, hideStatus }) {
  return (
    <div className="flex flex-wrap gap-4 mb-6">
      <div className="relative flex-1 min-w-[200px]">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
        <input
          type="text"
          placeholder="Search reference or subject..."
          value={filters.search}
          onChange={(e) => onChange({ ...filters, search: e.target.value })}
          className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#6B21A8]"
        />
      </div>

      {!hideStatus && (
        <select
          value={filters.status}
          onChange={(e) => onChange({ ...filters, status: e.target.value })}
          className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#6B21A8]"
        >
          <option value="">All Statuses</option>
          <option value="Submitted">Submitted</option>
          <option value="Under investigation">Under investigation</option>
          <option value="Resolved">Resolved</option>
        </select>
      )}

      <select
        value={filters.priority}
        onChange={(e) => onChange({ ...filters, priority: e.target.value })}
        className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#6B21A8]"
      >
        <option value="">All Priorities</option>
        <option value="High">High Priority</option>
        <option value="Medium">Medium Priority</option>
        <option value="Low">Low Priority</option>
      </select>

      <select
        value={filters.sort}
        onChange={(e) => onChange({ ...filters, sort: e.target.value })}
        className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#6B21A8]"
      >
        <option value="urgent">Sort: Most Urgent First</option>
        <option value="updated">Sort: Latest Update</option>
        <option value="due">Sort: Due Date</option>
      </select>

      <button
        onClick={() => onChange({ search: '', status: '', priority: '', sort: 'urgent' })}
        className="px-4 py-2 text-sm font-medium text-slate-500 hover:text-slate-800 bg-slate-100 rounded-lg transition-colors"
      >
        Clear
      </button>
    </div>
  );
}

export function Pagination({ meta, onPageChange }) {
  if (!meta || meta.last_page <= 1) return null;

  return (
    <div className="flex items-center justify-between mt-6 border-t border-slate-100 pt-4">
      <p className="text-xs text-slate-500">
        Showing <span className="font-medium text-slate-800">{meta.from}</span> to <span className="font-medium text-slate-800">{meta.to}</span> of <span className="font-medium text-slate-800">{meta.total}</span> cases
      </p>
      <div className="flex gap-2">
        <button
          onClick={() => onPageChange(meta.current_page - 1)}
          disabled={meta.current_page === 1}
          className="p-2 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <ChevronLeft size={16} />
        </button>
        <button
          onClick={() => onPageChange(meta.current_page + 1)}
          disabled={meta.current_page === meta.last_page}
          className="p-2 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}