import React, { useState } from 'react';
import axios from 'axios';
import { Download, FileSpreadsheet, Loader2 } from 'lucide-react';

const API_URL = 'http://127.0.0.1:8000/api';

export default function Reports() {
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    from_date: '',
    to_date: '',
    type: 'All',
    status: 'All',
    priority: 'All'
  });

  const handleDownload = async () => {
    setLoading(true);
    try {
      // Backend එකට Request එක යවනවා PDF එක ගන්න
      const response = await axios.get(`${API_URL}/reports/download`, {
        params: filters,
        responseType: 'blob', // මේක අනිවාර්යයි (PDF File එකක් නිසා)
      });

      // එන PDF එක ඩවුන්ලෝඩ් කරන කොටස
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Student_Voice_Report_${Date.now()}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error("Download failed:", error);
      alert("Failed to download report. Please check if the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Area */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Generate Reports</h1>
          <p className="text-sm text-slate-500">Select filters to download case summaries</p>
        </div>
      </div>

      {/* Filter Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
        <div className="grid grid-cols-5 gap-4 mb-6">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">From Date</label>
            <input 
              type="date" 
              value={filters.from_date}
              onChange={(e) => setFilters({...filters, from_date: e.target.value})}
              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#6B21A8]" 
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">To Date</label>
            <input 
              type="date" 
              value={filters.to_date}
              onChange={(e) => setFilters({...filters, to_date: e.target.value})}
              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#6B21A8]" 
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Case Type</label>
            <select 
              value={filters.type}
              onChange={(e) => setFilters({...filters, type: e.target.value})}
              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#6B21A8]"
            >
              <option value="All">All</option>
              <option value="Grievance">Grievance</option>
              <option value="Complaint">Complaint</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Status</label>
            <select 
              value={filters.status}
              onChange={(e) => setFilters({...filters, status: e.target.value})}
              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#6B21A8]"
            >
              <option value="All">All</option>
              <option value="Resolved">Resolved</option>
              <option value="Submitted">Submitted</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Priority</label>
            <select 
              value={filters.priority}
              onChange={(e) => setFilters({...filters, priority: e.target.value})}
              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#6B21A8]"
            >
              <option value="All">All</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
        </div>

        <div className="flex justify-between items-center pt-4 border-t border-slate-100">
          <p className="text-sm text-slate-500">Ready to export filtered case summaries</p>
          <div className="flex gap-3">
            <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors">
              <FileSpreadsheet size={16} /> Export to Excel
            </button>
            <button 
              onClick={handleDownload}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 bg-[#6B21A8] text-white rounded-lg text-sm font-medium hover:bg-[#581C87] transition-colors disabled:opacity-70"
            >
              {loading ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />} 
              {loading ? 'Generating...' : 'Download PDF'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}