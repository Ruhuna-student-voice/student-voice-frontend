import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { 
  FileText, ShieldAlert, Clock, CheckCircle, AlertTriangle, 
  Timer, RefreshCcw, Star, Download, TrendingUp 
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend
} from 'recharts';

const API_URL = 'http://127.0.0.1:8000/api/officer';
const COLORS = ['#6B21A8', '#3B82F6', '#F59E0B', '#22C55E', '#EF4444', '#F97316', '#14B8A6', '#8B5CF6', '#64748B'];
const STATUS_COLORS = {
  'Submitted': '#3B82F6',
  'Under Investigation': '#6B21A8',
  'Awaiting Information': '#F59E0B',
  'Resolved': '#22C55E',
  'Escalated': '#8B5CF6',
  'Overdue': '#EF4444'
};
const PRIORITY_COLORS = { High: '#EF4444', Medium: '#F59E0B', Low: '#22C55E' };

export default function Analytics() {
  const [data, setData] = useState(null);
  const [range, setRange] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    axios.get(`${API_URL}/analytics`, { params: { range } })
      .then(res => {
        setData(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setError('Could not load analytics data.');
        setLoading(false);
      });
  }, [range]);

  const handleExport = () => {
    window.open('http://127.0.0.1:8000/api/reports/download', '_blank');
  };

  if (loading) return <div className="p-8 text-center text-slate-500">Loading analytics...</div>;
  if (error) return <div className="p-8 text-center text-red-500">{error}</div>;
  if (!data) return null;

  const k = data.kpis;

  const kpiCards = [
    { label: 'Total Complaints Received', value: k.total_complaints, icon: <FileText size={18} />, color: 'text-blue-600 bg-blue-50' },
    { label: 'Total Grievances Received', value: k.total_grievances, icon: <ShieldAlert size={18} />, color: 'text-purple-700 bg-purple-50' },
    { label: 'Pending Cases', value: k.pending, icon: <Clock size={18} />, color: 'text-amber-600 bg-amber-50' },
    { label: 'Resolved Cases', value: k.resolved, icon: <CheckCircle size={18} />, color: 'text-green-600 bg-green-50' },
    { label: 'Overdue Cases', value: k.overdue, icon: <AlertTriangle size={18} />, color: 'text-red-600 bg-red-50' },
    { label: 'Average Resolution Time', value: `${k.avg_resolution_days} Days`, icon: <Timer size={18} />, color: 'text-slate-700 bg-slate-100' },
    { label: 'Reopened Cases', value: k.reopened, icon: <RefreshCcw size={18} />, color: 'text-orange-600 bg-orange-50' },
    { label: 'Student Satisfaction Rate', value: `${k.satisfaction_rate}%`, icon: <Star size={18} />, color: 'text-purple-700 bg-purple-50' },
  ];

  const categoryData = Object.entries(data.by_category || {}).map(([name, value]) => ({ name, value }));
  const statusData = Object.entries(data.by_status || {}).map(([name, value]) => ({ name, value }));
  const priorityData = Object.entries(data.by_priority || {}).map(([name, value]) => ({ name, value }));
  const priorityTotal = priorityData.reduce((s, x) => s + x.value, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Interactive Analytics Dashboard</h1>
          <p className="text-sm text-slate-500">Real-time institutional insights and trends</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={range}
            onChange={(e) => setRange(e.target.value)}
            className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-700 outline-none focus:ring-2 focus:ring-[#6B21A8]"
          >
            <option value="all">Date Range: All Time</option>
            <option value="this_month">Date Range: This Month</option>
            <option value="last_3_months">Date Range: Last 3 Months</option>
            <option value="this_year">Date Range: This Year</option>
          </select>
          <button onClick={handleExport} className="flex items-center gap-2 bg-[#6B21A8] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#581C87] transition-colors">
            <Download size={16} /> Export PDF
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((card, idx) => (
          <div key={idx} className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500 font-medium">{card.label}</p>
              <p className="text-2xl font-bold text-[#0F172A] mt-1">{card.value}</p>
            </div>
            <div className={`p-2.5 rounded-xl ${card.color}`}>{card.icon}</div>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bar Chart: Complaints by Category */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <h2 className="text-lg font-bold text-[#0F172A] mb-1">Complaints by Category</h2>
          <p className="text-xs text-slate-500 mb-4">Distribution across university units</p>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={categoryData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748B' }} interval={0} angle={-20} textAnchor="end" height={50} />
              <YAxis tick={{ fontSize: 10, fill: '#64748B' }} allowDecimals={false} />
              <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
              <Bar dataKey="value" name="Cases" radius={[6, 6, 0, 0]}>
                {categoryData.map((entry, index) => (
                  <Cell key={index} fill={COLORS[index % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie Chart: Cases by Status */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex justify-between items-center mb-1">
            <h2 className="text-lg font-bold text-[#0F172A]">Cases by Current Status</h2>
            <span className="text-xs text-slate-400">{statusData.reduce((s, x) => s + x.value, 0)} total</span>
          </div>
          <p className="text-xs text-slate-500 mb-4">Active lifecycle breakdown</p>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={statusData} dataKey="value" nameKey="name" cx="45%" cy="50%" outerRadius={90} label={({ percent }) => `${(percent * 100).toFixed(0)}%`} labelLine={false}>
                {statusData.map((entry, index) => (
                  <Cell key={index} fill={STATUS_COLORS[entry.name] || COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend verticalAlign="bottom" height={36} wrapperStyle={{ fontSize: '11px' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Line Chart: Monthly Trends */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <h2 className="text-lg font-bold text-[#0F172A] mb-1">Monthly Complaint Trends</h2>
          <p className="text-xs text-slate-500 mb-4">Complaints vs Grievances (last 6 months)</p>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={data.monthly_trends || []} margin={{ top: 10, right: 20, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748B' }} />
              <YAxis tick={{ fontSize: 11, fill: '#64748B' }} allowDecimals={false} />
              <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Line type="monotone" dataKey="complaints" name="Complaints" stroke="#6B21A8" strokeWidth={2.5} dot={{ r: 4 }} activeDot={{ r: 6 }} />
              <Line type="monotone" dataKey="grievances" name="Grievances" stroke="#3B82F6" strokeWidth={2.5} dot={{ r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Donut Chart: Priority */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <h2 className="text-lg font-bold text-[#0F172A] mb-1">Complaint Contribution by Priority</h2>
          <p className="text-xs text-slate-500 mb-4">High, Medium & Low severity split</p>
          <div className="flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={priorityData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={65} outerRadius={95} paddingAngle={2}>
                  {priorityData.map((entry, index) => (
                    <Cell key={index} fill={PRIORITY_COLORS[entry.name] || COLORS[index]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36} wrapperStyle={{ fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute top-[42%] left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
              <p className="text-2xl font-bold text-[#0F172A]">{priorityTotal}</p>
              <p className="text-[10px] text-slate-500">Total Cases</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}