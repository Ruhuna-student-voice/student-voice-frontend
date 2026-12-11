import React, { useState } from 'react';
import { 
  LayoutDashboard, FileText, MessageSquare, BarChart3, 
  Search, Bell, LogOut, Clock, CheckCircle, AlertCircle, Activity
} from 'lucide-react';
import useCaseList from '../hooks/useCaseList';
import CaseFilters, { Pagination } from './CaseFilters';

const PRIORITY_STYLES = {
  High: 'bg-red-100 text-red-700',
  Medium: 'bg-yellow-100 text-yellow-800',
  Low: 'bg-green-100 text-green-700',
};

export default function OfficerDashboard({ config, onNavigateToWorkspace }) {
  const [activeTab, setActiveTab] = useState('overview');
  const { cases, stats, meta, filters, changeFilters, goToPage, loading, error } = useCaseList(
    config.type,
    activeTab === 'assigned' ? 'Under investigation' : ''
  );

  const handleOpenWorkspace = (caseItem) => {
    if (onNavigateToWorkspace && caseItem) {
      onNavigateToWorkspace(caseItem);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      {/* Sidebar */}
      <aside className="w-64 bg-[#0F172A] text-white flex flex-col justify-between h-screen sticky top-0 shadow-xl z-10">
        <div>
          <div className="p-6 border-b border-slate-700">
            <h2 className="text-xl font-bold tracking-wider text-white">Student Voice</h2>
            <p className="text-xs text-slate-400 mt-1">University of Ruhuna</p>
          </div>
          <nav className="mt-6 px-4 space-y-2">
            <button onClick={() => setActiveTab('overview')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'overview' ? 'bg-[#6B21A8] text-white' : 'text-slate-400 hover:bg-slate-800'}`}>
              <LayoutDashboard size={18} /> Overview
            </button>
            <button onClick={() => setActiveTab('assigned')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'assigned' ? 'bg-[#6B21A8] text-white' : 'text-slate-400 hover:bg-slate-800'}`}>
              <FileText size={18} /> Assigned Cases
            </button>
            <button className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-slate-400 hover:bg-slate-800 transition-colors">
              <MessageSquare size={18} /> Messages
            </button>
            <button className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-slate-400 hover:bg-slate-800 transition-colors">
              <BarChart3 size={18} /> Reports
            </button>
          </nav>
        </div>
        <div className="p-4 border-t border-slate-700">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center font-bold text-white">NW</div>
            <div>
              <p className="text-sm font-medium text-white">Dr. Nimal Wijesinghe</p>
              <p className="text-xs text-slate-400">{config.role}</p>
            </div>
          </div>
          <button className="flex items-center gap-2 text-sm text-red-400 hover:text-red-300">
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-2xl font-bold text-[#0F172A]">{config.heading}</h1>
            <p className="text-sm text-slate-500">Manage and investigate {config.type} cases</p>
          </div>
          <div className="flex items-center gap-4">
            <button className="p-2 bg-white rounded-full shadow-sm text-slate-600 hover:bg-slate-50 border border-slate-100"><Bell size={20} /></button>
          </div>
        </div>

        {/* 🚨 මෙතන තමයි අලුත් වෙනස්කම - Stats Cards with Colors 🚨 */}
        <div className="grid grid-cols-4 gap-6 mb-8">
          {/* Card 1 - Purple */}
          <div className="bg-[#F3E8FF] p-5 rounded-2xl border border-[#E9D5FF] shadow-sm relative overflow-hidden">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-[#6B21A8] font-medium mb-2">Total Active Cases</p>
                <p className="text-3xl font-bold text-[#4C1D95]">{stats.open}</p>
                <p className="text-xs text-[#9333EA] mt-1 font-medium">+4 this week</p>
              </div>
              <div className="bg-white p-2 rounded-lg shadow-sm text-[#6B21A8]"><FileText size={20} /></div>
            </div>
          </div>

          {/* Card 2 - Blue */}
          <div className="bg-[#E0F2FE] p-5 rounded-2xl border border-[#BAE6FD] shadow-sm relative overflow-hidden">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-[#0369A1] font-medium mb-2">Under Investigation</p>
                <p className="text-3xl font-bold text-[#0C4A6E]">{stats.under_investigation}</p>
                <p className="text-xs text-[#0284C7] mt-1 font-medium">In progress</p>
              </div>
              <div className="bg-white p-2 rounded-lg shadow-sm text-[#0369A1]"><Search size={20} /></div>
            </div>
          </div>

          {/* Card 3 - Green */}
          <div className="bg-[#DCFCE7] p-5 rounded-2xl border border-[#BBF7D0] shadow-sm relative overflow-hidden">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-[#15803D] font-medium mb-2">Resolved This Month</p>
                <p className="text-3xl font-bold text-[#14532D]">{stats.resolved_this_month}</p>
                <p className="text-xs text-[#16A34A] mt-1 font-medium">95% SLA met</p>
              </div>
              <div className="bg-white p-2 rounded-lg shadow-sm text-[#15803D]"><CheckCircle size={20} /></div>
            </div>
          </div>

          {/* Card 4 - Yellow/Orange */}
          <div className="bg-[#FEF9C3] p-5 rounded-2xl border border-[#FEF08A] shadow-sm relative overflow-hidden">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-[#A16207] font-medium mb-2">Pending & Overdue</p>
                <p className="text-3xl font-bold text-[#713F12]">{stats.awaiting_decision}</p>
                <p className="text-xs text-[#CA8A04] mt-1 font-medium">1 overdue</p>
              </div>
              <div className="bg-white p-2 rounded-lg shadow-sm text-[#A16207]"><Clock size={20} /></div>
            </div>
          </div>
        </div>

        {/* Table Section */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-bold text-[#0F172A]">{activeTab === 'assigned' ? config.assignedTitle : config.tableTitle}</h2>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="Search reference or subject..." 
                className="pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#6B21A8] w-72"
                value={filters.search}
                onChange={(e) => changeFilters({ ...filters, search: e.target.value })}
              />
            </div>
          </div>

          {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="text-xs font-semibold text-slate-400 border-b border-slate-100 uppercase bg-slate-50/50">
                  <th className="py-3 pl-4 rounded-tl-lg">Reference</th>
                  <th className="py-3">Subject</th>
                  <th className="py-3">Type</th>
                  <th className="py-3">Priority</th>
                  <th className="py-3">Due</th>
                  <th className="py-3 rounded-tr-lg">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 text-sm">
                {loading && <tr><td colSpan="6" className="text-center py-8 text-slate-500">Loading cases...</td></tr>}
                {!loading && cases.length === 0 && <tr><td colSpan="6" className="text-center py-8 text-slate-500">No cases found.</td></tr>}
                {!loading && cases.map((item) => (
                  <tr 
                    key={item.id} 
                    onClick={() => handleOpenWorkspace(item)}
                    className={`cursor-pointer transition-colors ${item.isOverdue ? 'bg-red-50 hover:bg-red-100' : 'hover:bg-slate-50'}`}
                  >
                    <td className="py-4 pl-4 font-medium text-slate-600">{item.reference}</td>
                    <td className="py-4 text-[#0F172A] font-medium">{item.subject}</td>
                    <td className="py-4 text-slate-500">{item.type}</td>
                    <td className="py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${PRIORITY_STYLES[item.priority] || PRIORITY_STYLES.Medium}`}>
                        {item.priority}
                      </span>
                    </td>
                    <td className="py-4">
                      <div className={`flex items-center gap-1 text-xs font-medium ${item.isOverdue ? 'text-red-600' : 'text-slate-600'}`}>
                        {item.isOverdue ? <Clock size={14} /> : null}
                        {item.dueDate || 'N/A'}
                      </div>
                    </td>
                    <td className="py-4">
                      <span className="px-2 py-1 bg-slate-100 text-slate-600 rounded-md text-xs font-medium border border-slate-200">
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-6">
            <Pagination meta={meta} onPageChange={goToPage} />
          </div>
        </div>
      </main>
    </div>
  );
}