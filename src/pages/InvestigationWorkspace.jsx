import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ArrowLeft, AlertTriangle, FileText, Send, Clock, ShieldCheck } from 'lucide-react';

const API_URL = 'http://127.0.0.1:8000/api/officer';

export default function InvestigationWorkspace({ caseData, onBack }) {
  const [activeTab, setActiveTab] = useState('history');
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch full details from backend (using your existing logic)
  useEffect(() => {
    if (!caseData?.id) return;
    
    setLoading(true);
    axios.get(`${API_URL}/complaints/${caseData.id}`)
      .then(res => {
        setDetails(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error fetching details", err);
        setLoading(false);
      });
  }, [caseData]);

  if (!caseData) return <div className="p-8 text-center text-slate-500">Please select a case from the dashboard.</div>;
  if (loading) return <div className="p-8 text-center text-slate-500">Loading case details...</div>;

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-8">
      
      {/* Top Bar */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="p-2 bg-white rounded-full shadow-sm hover:bg-slate-50 border border-slate-100 transition-colors">
            <ArrowLeft size={20} className="text-slate-600" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-[#0F172A] flex items-center gap-3">
              {caseData.reference}
              <span className="px-2 py-1 bg-red-100 text-red-700 text-xs rounded-full font-semibold">High</span>
              <span className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded-full font-semibold">{caseData.status}</span>
            </h1>
          </div>
        </div>
        <button className="flex items-center gap-2 bg-[#6B21A8] text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-[#581C87] transition-colors shadow-sm">
          <AlertTriangle size={16} /> Escalate to Dean
        </button>
      </div>

      {/* Main Content Split Layout */}
      <div className="flex gap-6 h-[calc(100vh-140px)]">
        
        {/* Left Panel - Case Details */}
        <div className="w-1/2 space-y-6 overflow-y-auto pb-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <h2 className="text-lg font-bold text-[#0F172A] mb-2">{caseData.subject}</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-6">{caseData.description}</p>
            
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">Student Details</h3>
            <div className="grid grid-cols-2 gap-y-6 gap-x-4 text-sm">
              <div>
                <p className="text-slate-400 mb-1">Name</p>
                <p className="font-medium text-slate-800">{details?.student_index_no || 'N/A'}</p>
              </div>
              <div>
                <p className="text-slate-400 mb-1">Registration No</p>
                <p className="font-medium text-slate-800">{details?.student_index_no || 'N/A'}</p>
              </div>
              <div>
                <p className="text-slate-400 mb-1">Case Type</p>
                <p className="font-medium text-slate-800">{caseData.type}</p>
              </div>
              <div>
                <p className="text-slate-400 mb-1">Last Updated</p>
                <p className="font-medium text-slate-800">{new Date(caseData.updated).toLocaleDateString()}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel - Tabs */}
        <div className="w-1/2 flex flex-col">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 h-full flex flex-col overflow-hidden">
            
            {/* Tabs Navigation */}
            <div className="flex border-b border-slate-100 bg-slate-50/50">
              <button onClick={() => setActiveTab('evidence')} className={`flex-1 py-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'evidence' ? 'border-[#6B21A8] text-[#6B21A8] bg-white' : 'border-transparent text-slate-500 hover:text-slate-800'}`}>
                Evidence
              </button>
              <button onClick={() => setActiveTab('notes')} className={`flex-1 py-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'notes' ? 'border-[#6B21A8] text-[#6B21A8] bg-white' : 'border-transparent text-slate-500 hover:text-slate-800'}`}>
                Internal Notes
              </button>
              <button onClick={() => setActiveTab('history')} className={`flex-1 py-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'history' ? 'border-[#6B21A8] text-[#6B21A8] bg-white' : 'border-transparent text-slate-500 hover:text-slate-800'}`}>
                History
              </button>
            </div>

            {/* Tab Content */}
            <div className="p-6 flex-1 overflow-y-auto">
              
              {/* HISTORY TAB */}
              {activeTab === 'history' && (
                <div className="space-y-6">
                  {details?.history?.map((h, i) => (
                    <div key={i} className="flex gap-4">
                      <div className="mt-1 flex flex-col items-center">
                        <div className="w-3 h-3 rounded-full bg-purple-600 ring-4 ring-purple-100"></div>
                        {i !== details.history.length - 1 && <div className="w-px h-full bg-slate-200 mt-2"></div>}
                      </div>
                      <div className="pb-4">
                        <p className="text-sm font-semibold text-slate-800">{h.new_status}</p>
                        <p className="text-xs text-slate-500 mt-1">{new Date(h.created_at).toLocaleString()}</p>
                        {h.reason && <p className="text-xs text-slate-600 mt-2 bg-slate-50 p-2 rounded border border-slate-100">Reason: {h.reason}</p>}
                      </div>
                    </div>
                  ))}
                  {(!details?.history || details.history.length === 0) && <p className="text-sm text-slate-400 text-center mt-10">No history recorded yet.</p>}
                </div>
              )}

              {/* NOTES TAB */}
              {activeTab === 'notes' && (
                <div className="flex flex-col h-full">
                  <div className="flex-1 space-y-4 mb-4">
                    {details?.notes?.map((note) => (
                      <div key={note.id} className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                        <p className="text-sm text-slate-800">{note.note}</p>
                        <p className="text-xs text-slate-400 mt-2">{note.author} • {new Date(note.created_at).toLocaleDateString()}</p>
                      </div>
                    ))}
                    {(!details?.notes || details.notes.length === 0) && <p className="text-sm text-slate-400 text-center mt-10">No internal notes yet.</p>}
                  </div>
                  <div className="mt-auto border-t border-slate-100 pt-4">
                    <textarea className="w-full h-24 p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#6B21A8] mb-3" placeholder="Add an internal note..."></textarea>
                    <button className="flex items-center justify-center gap-2 bg-[#0F172A] text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-slate-800 w-full transition-colors">
                      <Send size={16} /> Save Note
                    </button>
                  </div>
                </div>
              )}

              {/* EVIDENCE TAB */}
              {activeTab === 'evidence' && (
                <div className="space-y-4">
                  {details?.files?.map((file) => (
                    <div key={file.id} className="flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-xl">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-purple-100 text-purple-700 rounded-lg"><FileText size={20} /></div>
                        <div>
                          <p className="text-sm font-medium text-slate-800">{file.name}</p>
                          <p className="text-xs text-slate-500">{file.mime_type} • {(file.size / 1024).toFixed(1)} KB</p>
                        </div>
                      </div>
                      <button className="flex items-center gap-1 text-xs font-semibold text-[#6B21A8] bg-purple-50 px-3 py-1.5 rounded-lg hover:bg-purple-100">
                        <ShieldCheck size={14} /> View
                      </button>
                    </div>
                  ))}
                  {(!details?.files || details.files.length === 0) && (
                    <div className="flex flex-col items-center justify-center h-64 text-slate-400">
                      <FileText size={48} className="mb-4 text-slate-300" />
                      <p className="text-sm">No evidence files uploaded.</p>
                    </div>
                  )}
                </div>
              )}

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}