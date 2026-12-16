import React, { useState } from 'react';
import { 
  LayoutDashboard, FileText, MessageSquare, BarChart3, 
  Bell, LogOut, Clock, User, TrendingUp, AlertTriangle 
} from 'lucide-react';
import useCaseList from '../hooks/useCaseList';
import CaseFilters, { Pagination } from './CaseFilters';
import Messages from '../pages/Messages';
import Reports from '../pages/Reports';
import Profile from '../pages/Profile';
import Analytics from '../pages/Analytics';

const PRIORITY_STYLES = {
  High: 'bg-red-100 text-red-700',
  Medium: 'bg-yellow-100 text-yellow-800',
  Low: 'bg-green-100 text-green-700',
};

const STAGE_STYLES = {
  on_track: 'bg-green-100 text-green-700',
  reminder: 'bg-amber-100 text-amber-700',
  warning: 'bg-orange-100 text-orange-700',
  due_today: 'bg-orange-100 text-orange-800',
  overdue: 'bg-red-100 text-red-700',
  closed: 'bg-slate-100 text-slate-500',
};

const STAGE_LABELS = {
  on_track: 'On Track',
  reminder: 'Day 7 Reminder',
  warning: 'Day 10 Warning',
  due_today: 'Due Today',
  overdue: 'Overdue',
  closed: 'Closed',
};

function formatCountdown(countdown) {
  if (!countdown) return '';
  const totalHours = countdown.hours || 0;
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;
  const minutes = countdown.minutes || 0;
  if (days > 0) return `${days}d ${hours}h left`;
  if (hours > 0) return `${hours}h ${minutes}m left`;
  return `${minutes}m left`;
}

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
            <button onClick={() => setActiveTab('messages')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'messages' ? 'bg-[#6B21A8] text-white' : 'text-slate-400 hover:bg-slate-800'}`}>
              <MessageSquare size={18} /> Messages
            </button>
            <button onClick={() => setActiveTab('reports')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'reports' ? 'bg-[#6B21A8] text-white' : 'text-slate-400 hover:bg-slate-800'}`}>
              <BarChart3 size={18} /> Reports
            </button>
            <button onClick={() => setActiveTab('analytics')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'analytics' ? 'bg-[#6B21A8] text-white' : 'text-slate-400 hover:bg-slate-800'}`}>
              <TrendingUp size={18} /> Analytics
            </button>
            <button onClick={() => setActiveTab('profile')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'profile' ? 'bg-[#6B21A8] text-white' : 'text-slate-400 hover:bg-slate-800'}`}>
              <User size={18} /> My Profile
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
        {activeTab !== 'analytics' && (
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-2xl font-bold text-[#0F172A]">{config.heading}</h1>
              <p className="text-sm text-slate-500">Manage and investigate {config.type} cases</p>
            </div>
            <div className="flex items-center gap-4">
              <button className="p-2 bg-white rounded-full shadow-sm text-slate-600 hover:bg-slate-50 border border-slate-100"><Bell size={20} /></button>
            </div>
          </div>
        )}

        {(activeTab === 'overview' || activeTab === 'assigned') && (
          <>
            <div className="grid grid-cols-4 gap-6 mb-8">
              <div className="bg-[#F3E8FF] p-5 rounded-2xl border border-[#E9D5FF] shadow-sm">
                <p className="text-sm text-[#6B21A8] font-medium mb-2">Total Active Cases</p>
                <p className="text-3xl font-bold text-[#4C1D95]">{stats.open}</p>
              </div>
              <div className="bg-[#E0F2FE] p-5 rounded-2xl border border-[#BAE6FD] shadow-sm">
                <p className="text-sm text-[#0369A1] font-medium mb-2">Under Investigation</p>
                <p className="text-3xl font-bold text-[#0C4A6E]">{stats.under_investigation}</p>
              </div>
              <div className="bg-[#DCFCE7] p-5 rounded-2xl border border-[#BBF7D0] shadow-sm">
                <p className="text-sm text-[#15803D] font-medium mb-2">Resolved This Month</p>
                <p className="text-3xl font-bold text-[#14532D]">{stats.resolved_this_month}</p>
              </div>
              <div className="bg-[#FEF9C3] p-5 rounded-2xl border border-[#FEF08A] shadow-sm">
                <p className="text-sm text-[#A16207] font-medium mb-2">Pending & Overdue</p>
                <p className="text-3xl font-bold text-[#713F12]">{stats.awaiting_decision}</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
              <h2 className="text-lg font-bold text-[#0F172A] mb-4">
                {activeTab === 'assigned' ? config.assignedTitle : config.tableTitle || "Cases requiring attention"}
              </h2>
              
              <CaseFilters filters={filters} onChange={changeFilters} hideStatus={activeTab === 'assigned'} />

              <p className="text-xs text-slate-500 mb-3">
                Showing {meta.total > 0 ? `${meta.from} to ${meta.to} of ${meta.total} cases` : '0 cases'}
              </p>

              {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-xs font-semibold text-slate-400 border-b border-slate-100 uppercase bg-slate-50/50">
                      <th className="py-3 pl-4 rounded-tl-lg">Reference / Subject</th>
                      <th className="py-3">Type</th>
                      <th className="py-3">Status</th>
                      <th className="py-3">Priority</th>
                      <th className="py-3">Opened</th>
                      <th className="py-3">SLA / Due</th>
                      <th className="py-3 rounded-tr-lg">Updated</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 text-sm">
                    {loading && <tr><td colSpan="7" className="text-center py-8 text-slate-500">Loading cases...</td></tr>}
                    {!loading && cases.length === 0 && <tr><td colSpan="7" className="text-center py-8 text-slate-500">No cases found.</td></tr>}
                    {!loading && cases.map((item) => {
                      const stage = item.slaStage || (item.isOverdue ? 'overdue' : 'on_track');
                      return (
                        <tr 
                          key={item.id} 
                          onClick={() => handleOpenWorkspace(item)}
                          className={`cursor-pointer transition-colors ${item.isOverdue ? 'bg-red-50 hover:bg-red-100' : 'hover:bg-slate-50'}`}
                        >
                          <td className="py-4 pl-4">
                            <p className="text-xs font-bold text-slate-500 mb-0.5">{item.reference}</p>
                            <p className="text-[#0F172A] font-medium">{item.subject}</p>
                            {item.category && (
                              <span className="text-[10px] text-slate-400">{item.category}</span>
                            )}
                          </td>
                          <td className="py-4 text-slate-500">{item.type}</td>
                          <td className="py-4">
                            <span className="px-2 py-1 bg-[#F3E8FF] text-[#6B21A8] rounded-md text-xs font-medium">
                              {item.status}
                            </span>
                          </td>
                          <td className="py-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${PRIORITY_STYLES[item.priority] || PRIORITY_STYLES.Medium}`}>
                              {item.priority}
                            </span>
                          </td>
                          <td className="py-4 text-xs text-slate-500">{item.opened}</td>
                          <td className="py-4">
                            {item.countdown ? (
                              <>
                                <p className={`flex items-center gap-1 text-xs font-semibold ${item.isOverdue ? 'text-red-600' : 'text-slate-700'}`}>
                                  <Clock size={14} />
                                  {item.isOverdue ? `Overdue ${Math.abs(item.daysLeft)}d` : formatCountdown(item.countdown)}
                                </p>
                                <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${STAGE_STYLES[stage] || STAGE_STYLES.on_track}`}>
                                  {STAGE_LABELS[stage] || 'On Track'}
                                </span>
                                <p className="text-[10px] text-slate-400 mt-0.5">Due {item.dueDate} ({item.slaDays}d SLA)</p>
                              </>
                            ) : (
                              <div className={`flex items-center gap-1 text-xs font-medium ${item.isOverdue ? 'text-red-600' : 'text-slate-600'}`}>
                                {item.isOverdue ? <AlertTriangle size={14} /> : null}
                                {item.isOverdue ? `Overdue ${Math.abs(item.daysLeft)}d` : item.dueDate || 'N/A'}
                              </div>
                            )}
                          </td>
                          <td className="py-4 text-xs text-slate-500">{item.updated}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="mt-6">
                <Pagination meta={meta} onPageChange={goToPage} />
              </div>
            </div>
          </>
        )}

        {activeTab === 'messages' && <Messages />}
        {activeTab === 'reports' && <Reports />}
        {activeTab === 'analytics' && <Analytics />}
        {activeTab === 'profile' && <Profile />}
      </main>
    </div>
  );
}