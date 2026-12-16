import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  ArrowLeft, AlertTriangle, FileText, Send, Clock, ShieldCheck, 
  X, Lock, Trash2, Sparkles, ListChecks, Lightbulb, Timer 
} from 'lucide-react';

const API_URL = 'http://127.0.0.1:8000/api/officer';

const CATEGORIES = [
  'Academic', 'Exam', 'Hostel', 'IT', 'Canteen', 
  'Library', 'Disciplinary', 'Facilities', 'Administrative'
];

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

export default function InvestigationWorkspace({ caseData, onBack }) {
  const [activeTab, setActiveTab] = useState('notes');
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const [priority, setPriority] = useState(caseData?.priority || 'Medium');
  const [status, setStatus] = useState(caseData?.status || 'Under investigation');
  const [category, setCategory] = useState(caseData?.category || '');
  const [newNote, setNewNote] = useState('');
  const [studentUpdate, setStudentUpdate] = useState('');
  
  const [isEscalateOpen, setIsEscalateOpen] = useState(false);
  const [escalateReason, setEscalateReason] = useState('');

  const [aiInsights, setAiInsights] = useState(null);
  const [similarCases, setSimilarCases] = useState([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  // Live countdown (client-side ticking)
  const [liveSeconds, setLiveSeconds] = useState(null);

  const fetchDetails = () => {
    if (!caseData?.id) return;
    return axios.get(`${API_URL}/complaints/${caseData.id}`)
      .then(res => {
        setDetails(res.data);
        setPriority(res.data.priority);
        setStatus(res.data.status);
        setCategory(res.data.category || '');
        if (res.data.countdown?.seconds_left != null) {
          setLiveSeconds(res.data.countdown.seconds_left);
        } else {
          setLiveSeconds(null);
        }
      });
  };

  useEffect(() => {
    if (!caseData?.id) return;
    setLoading(true);
    fetchDetails()
      .catch(err => console.error("Error fetching details", err))
      .finally(() => setLoading(false));
  }, [caseData]);

  // Tick countdown every second
  useEffect(() => {
    if (liveSeconds === null || liveSeconds <= 0) return;
    const t = setInterval(() => {
      setLiveSeconds(prev => (prev !== null && prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, [liveSeconds === null]);

  // AI Insights Fetch
  useEffect(() => {
    if (!caseData) return;
    const text = `${caseData.subject || ''}. ${caseData.description || ''}`.trim();
    if (!text) return;

    setAiLoading(true);
    setAiError('');
    setAiInsights(null);
    setSimilarCases([]);

    Promise.all([
      axios.post(`${API_URL}/ai/predict`, { text }),
      axios.post(`${API_URL}/ai/similar`, { text })
    ])
      .then(([predRes, simRes]) => {
        setAiInsights(predRes.data);
        setSimilarCases(simRes.data.similar_cases || []);
      })
      .catch(err => {
        console.error('AI error', err);
        setAiError('AI service is not reachable.');
      })
      .finally(() => setAiLoading(false));
  }, [caseData]);

  const formatLiveCountdown = (sec) => {
    if (sec === null || sec <= 0) return '0m';
    const totalHours = Math.floor(sec / 3600);
    const days = Math.floor(totalHours / 24);
    const hours = totalHours % 24;
    const minutes = Math.floor((sec % 3600) / 60);
    if (days > 0) return `${days}d ${hours}h ${minutes}m`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  const handleDeleteNote = (noteId) => {
    if (window.confirm("Are you sure you want to delete this internal note?")) {
      axios.delete(`${API_URL}/complaints/${caseData.id}/notes/${noteId}`)
        .then(() => {
          setDetails(prev => ({
            ...prev,
            notes: prev.notes.filter(n => n.id !== noteId)
          }));
        })
        .catch(err => console.error("Error deleting note:", err));
    }
  };

  const handlePriorityChange = (e) => {
    const newPriority = e.target.value;
    setPriority(newPriority);
    axios.patch(`${API_URL}/complaints/${caseData.id}/priority`, { priority: newPriority })
      .catch(err => console.error(err));
  };

  const applyAIPriority = (newPriority) => {
    if (!newPriority) return;
    setPriority(newPriority);
    axios.patch(`${API_URL}/complaints/${caseData.id}/priority`, { priority: newPriority })
      .catch(err => console.error(err));
  };

  const handleStatusChange = (e) => {
    const newStatus = e.target.value;
    setStatus(newStatus);
    axios.patch(`${API_URL}/complaints/${caseData.id}/status`, { status: newStatus })
      .catch(err => console.error(err));
  };

  const handleCategoryChange = (e) => {
    const newCategory = e.target.value;
    setCategory(newCategory);
    axios.put(`${API_URL}/complaints/${caseData.id}/category`, { category: newCategory || null })
      .then(() => fetchDetails())
      .catch(err => console.error(err));
  };

  const applyAICategory = (newCategory) => {
    if (!newCategory) return;
    setCategory(newCategory);
    axios.put(`${API_URL}/complaints/${caseData.id}/category`, { category: newCategory })
      .then(() => fetchDetails())
      .catch(err => console.error(err));
  };

  const handleSaveNote = () => {
    if (!newNote.trim()) return;
    axios.post(`${API_URL}/complaints/${caseData.id}/notes`, { note: newNote })
      .then(() => {
        setNewNote('');
        fetchDetails();
      })
      .catch(err => console.error(err));
  };

  const handleSendStudentUpdate = () => {
    if (!studentUpdate.trim()) return;
    axios.patch(`${API_URL}/complaints/${caseData.id}/status`, { 
      status: status, 
      student_message: studentUpdate 
    }).then(() => {
      setStudentUpdate('');
      fetchDetails();
    }).catch(err => console.error(err));
  };

  const handleEscalate = () => {
    if (!escalateReason.trim()) {
      alert("Please provide a reason for escalation.");
      return;
    }
    axios.patch(`${API_URL}/complaints/${caseData.id}/status`, { 
      status: 'Escalated', 
      reason: escalateReason 
    }).then(() => {
      setIsEscalateOpen(false);
      setStatus('Escalated');
      alert("Case escalated to Dean successfully.");
      fetchDetails();
    }).catch(err => console.error(err));
  };

  if (!caseData) return <div className="p-8 text-center text-slate-500">Please select a case from the dashboard.</div>;
  if (loading || !details) return <div className="p-8 text-center text-slate-500">Loading case details...</div>;

  const slaStage = details.sla_stage || 'on_track';
  const slaDays = details.sla_days || 14;
  const isOverdue = !!details.is_overdue;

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
              <span className={`px-2 py-1 text-xs rounded-full font-semibold ${priority === 'High' ? 'bg-red-100 text-red-700' : priority === 'Medium' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-700'}`}>
                {priority} Priority
              </span>
              <span className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded-full font-semibold">
                {status}
              </span>
              <span className={`px-2 py-1 text-xs rounded-full font-semibold ${STAGE_STYLES[slaStage] || STAGE_STYLES.on_track}`}>
                {STAGE_LABELS[slaStage] || 'On Track'}
              </span>
            </h1>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <select 
            value={category} 
            onChange={handleCategoryChange} 
            className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-700 outline-none focus:ring-2 focus:ring-[#6B21A8]"
          >
            <option value="">Category: None</option>
            {CATEGORIES.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>

          <select value={priority} onChange={handlePriorityChange} className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-700 outline-none focus:ring-2 focus:ring-[#6B21A8]">
            <option value="High">Priority: High</option>
            <option value="Medium">Priority: Medium</option>
            <option value="Low">Priority: Low</option>
          </select>
          
          <select value={status} onChange={handleStatusChange} className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-700 outline-none focus:ring-2 focus:ring-[#6B21A8]">
            <option value="Under investigation">Under investigation</option>
            <option value="Awaiting information">Awaiting information</option>
            <option value="Resolved">Resolved</option>
          </select>

          <button onClick={() => setIsEscalateOpen(true)} className="flex items-center gap-2 bg-[#6B21A8] text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-[#581C87] transition-colors shadow-sm">
            <AlertTriangle size={16} /> Escalate to Dean
          </button>
        </div>
      </div>

      {/* Main Content Split Layout */}
      <div className="flex gap-6 h-[calc(100vh-160px)]">
        
        {/* Left Panel - Case Details */}
        <div className="w-[40%] space-y-6 overflow-y-auto pb-6">
          
          {/* SLA Countdown Card */}
          <div className={`rounded-2xl p-5 shadow-sm border ${isOverdue ? 'bg-red-50 border-red-200' : 'bg-white border-slate-100'}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${isOverdue ? 'bg-red-100 text-red-600' : 'bg-purple-50 text-[#6B21A8]'}`}>
                  <Timer size={20} />
                </div>
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wider">SLA Countdown ({slaDays} days)</p>
                  {isOverdue ? (
                    <p className="text-lg font-bold text-red-700">
                      Overdue by {Math.abs(details.days_left)} days
                    </p>
                  ) : (
                    <p className="text-lg font-bold text-[#0F172A]">
                      Time Remaining: {formatLiveCountdown(liveSeconds)}
                    </p>
                  )}
                </div>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${STAGE_STYLES[slaStage] || STAGE_STYLES.on_track}`}>
                {STAGE_LABELS[slaStage] || 'On Track'}
              </span>
            </div>
            <div className="mt-3 flex justify-between text-xs text-slate-500">
              <span>Opened: {new Date(details.created_at).toLocaleDateString()}</span>
              <span>Due: {details.due_date}</span>
            </div>
          </div>

          {/* Student Details */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-bold text-[#0F172A] uppercase tracking-wider">Student Details</h3>
              <span className="text-xs text-green-600 font-medium flex items-center gap-1"><ShieldCheck size={14}/> Verified Identity</span>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-slate-400 text-xs mb-1">Name</p>
                <p className="font-medium text-slate-800">{details.student_name}</p>
              </div>
              <div>
                <p className="text-slate-400 text-xs mb-1">Reg No</p>
                <p className="font-medium text-slate-800">{details.student_index_no}</p>
              </div>
              <div>
                <p className="text-slate-400 text-xs mb-1">Email</p>
                <p className="font-medium text-slate-800">{details.student_email}</p>
              </div>
              <div>
                <p className="text-slate-400 text-xs mb-1">Phone Number</p>
                <p className="font-medium text-slate-800">{details.student_phone}</p>
              </div>
            </div>
          </div>

          {/* Case Description */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <h3 className="text-sm font-bold text-[#0F172A] uppercase tracking-wider mb-3">Case Description</h3>
            <h2 className="text-lg font-bold text-[#0F172A] mb-2">{caseData.subject}</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{caseData.description}</p>
          </div>

          {/* AI Insights Card */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-purple-200">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-[#0F172A] uppercase tracking-wider flex items-center gap-2">
                <Sparkles size={16} className="text-[#6B21A8]" /> AI Insights
              </h3>
              {aiLoading && <span className="text-xs text-slate-400">Analyzing...</span>}
            </div>

            {aiError && <p className="text-xs text-red-500">{aiError}</p>}

            {aiInsights && (
              <>
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="bg-purple-50 p-3 rounded-lg">
                    <p className="text-[10px] text-slate-500 uppercase">Suggested Category</p>
                    <p className="text-sm font-bold text-[#6B21A8]">{aiInsights.category}</p>
                    <p className="text-[10px] text-slate-400">{aiInsights.category_confidence}% confidence</p>
                    <button 
                      onClick={() => applyAICategory(aiInsights.category)} 
                      className="mt-1 text-[10px] font-semibold text-[#6B21A8] underline"
                    >
                      Apply Category
                    </button>
                  </div>
                  <div className="bg-purple-50 p-3 rounded-lg">
                    <p className="text-[10px] text-slate-500 uppercase">Suggested Priority</p>
                    <p className="text-sm font-bold text-[#6B21A8]">{aiInsights.priority}</p>
                    <p className="text-[10px] text-slate-400">{aiInsights.priority_confidence}% confidence</p>
                    <button 
                      onClick={() => applyAIPriority(aiInsights.priority)} 
                      className="mt-1 text-[10px] font-semibold text-[#6B21A8] underline"
                    >
                      Apply Priority
                    </button>
                  </div>
                </div>

                {aiInsights.checklist && aiInsights.checklist.length > 0 && (
                  <div className="mb-4">
                    <p className="text-[10px] font-bold text-slate-500 uppercase mb-1 flex items-center gap-1">
                      <ListChecks size={12}/> Investigation Checklist
                    </p>
                    <ul className="text-xs text-slate-600 space-y-1">
                      {aiInsights.checklist.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-1">
                          <span className="text-[#6B21A8]">•</span> {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            )}

            {similarCases.length > 0 && (
              <div>
                <p className="text-[10px] font-bold text-slate-500 uppercase mb-1 flex items-center gap-1">
                  <Lightbulb size={12}/> Similar Past Cases
                </p>
                <div className="space-y-2">
                  {similarCases.map((c, idx) => (
                    <div key={idx} className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                      <p className="text-xs text-slate-700">{c.text}</p>
                      <p className="text-[10px] text-slate-400 mt-1">{c.category} • {c.priority} • {c.similarity}% similar</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Evidence Files */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <h3 className="text-sm font-bold text-[#0F172A] uppercase tracking-wider mb-4 flex items-center gap-2">
              Evidence Files <span className="bg-slate-100 text-slate-500 text-xs px-2 py-0.5 rounded-md">{details.files?.length || 0} files</span>
            </h3>
            <div className="grid grid-cols-2 gap-4">
              {details.files?.map((file) => (
                <div key={file.id} className="border border-slate-200 rounded-xl p-3 flex flex-col items-center justify-center bg-slate-50 relative group cursor-pointer hover:border-[#6B21A8] transition-colors">
                  <Lock size={16} className="absolute top-2 right-2 text-slate-400 group-hover:text-[#6B21A8]" />
                  <FileText size={32} className="text-slate-400 mb-2" />
                  <p className="text-xs font-medium text-slate-700 truncate w-full text-center">{file.name}</p>
                  <p className="text-[10px] text-slate-500 mt-1">{(file.size / 1024).toFixed(1)} KB</p>
                </div>
              ))}
              {(!details.files || details.files.length === 0) && (
                <p className="text-sm text-slate-400 col-span-2 text-center py-4">No evidence files uploaded.</p>
              )}
            </div>
          </div>
        </div>

        {/* Right Panel - Tabs */}
        <div className="w-[60%] flex flex-col">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 h-full flex flex-col overflow-hidden">
            
            <div className="flex border-b border-slate-100 bg-slate-50/50">
              <button onClick={() => setActiveTab('notes')} className={`flex-1 py-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'notes' ? 'border-[#6B21A8] text-[#6B21A8] bg-white' : 'border-transparent text-slate-500 hover:text-slate-800'}`}>
                Internal Notes
              </button>
              <button onClick={() => setActiveTab('updates')} className={`flex-1 py-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'updates' ? 'border-[#6B21A8] text-[#6B21A8] bg-white' : 'border-transparent text-slate-500 hover:text-slate-800'}`}>
                Student Updates
              </button>
              <button onClick={() => setActiveTab('history')} className={`flex-1 py-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'history' ? 'border-[#6B21A8] text-[#6B21A8] bg-white' : 'border-transparent text-slate-500 hover:text-slate-800'}`}>
                Audit Trail
              </button>
            </div>

            <div className="p-6 flex-1 overflow-y-auto">
              
              {activeTab === 'notes' && (
                <div className="flex flex-col h-full">
                  <div className="bg-purple-50 text-[#6B21A8] text-xs font-medium p-3 rounded-lg mb-4 flex items-center gap-2">
                    <Lock size={14} /> Private Staff Discussion — Not visible to student
                  </div>
                  <div className="flex-1 space-y-4 mb-4">
                    {details.notes?.map((note) => (
                      <div key={note.id} className="bg-slate-50 p-4 rounded-xl border border-slate-100 relative group">
                        <div className="flex justify-between items-start mb-2">
                          <p className="text-xs font-bold text-slate-800">{note.author}</p>
                          <button 
                            onClick={() => handleDeleteNote(note.id)}
                            className="text-slate-400 hover:text-red-500 transition-colors p-1"
                            title="Delete Note"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                        <p className="text-sm text-slate-600 pr-6">{note.note}</p>
                        <p className="text-[10px] text-slate-400 mt-2">{new Date(note.created_at).toLocaleString()}</p>
                      </div>
                    ))}
                  </div>
                  <div className="mt-auto border-t border-slate-100 pt-4">
                    <textarea value={newNote} onChange={(e) => setNewNote(e.target.value)} className="w-full h-24 p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#6B21A8] mb-3" placeholder="Write a confidential observation..."></textarea>
                    <button onClick={handleSaveNote} className="flex items-center justify-center gap-2 bg-[#0F172A] text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-slate-800 w-full transition-colors">
                      <Send size={16} /> Save Note
                    </button>
                  </div>
                </div>
              )}

              {activeTab === 'updates' && (
                <div className="flex flex-col h-full">
                  <div className="flex-1 space-y-4 mb-4">
                    {details.history?.filter(h => h.student_message).map((h) => (
                      <div key={h.id} className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                        <div className="flex justify-between items-start mb-2">
                          <p className="text-xs font-bold text-blue-800">Update Sent</p>
                          <p className="text-[10px] text-blue-400">{new Date(h.created_at).toLocaleString()}</p>
                        </div>
                        <p className="text-sm text-blue-900">{h.student_message}</p>
                      </div>
                    ))}
                    {(!details.history || details.history.filter(h => h.student_message).length === 0) && (
                      <p className="text-sm text-slate-400 text-center mt-10">No updates sent to the student yet.</p>
                    )}
                  </div>
                  <div className="mt-auto border-t border-slate-100 pt-4">
                    <textarea value={studentUpdate} onChange={(e) => setStudentUpdate(e.target.value)} className="w-full h-24 p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#6B21A8] mb-3" placeholder="Type a message that will be visible to the student..."></textarea>
                    <button onClick={handleSendStudentUpdate} className="flex items-center justify-center gap-2 bg-[#6B21A8] text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-[#581C87] w-full transition-colors">
                      <Send size={16} /> Send Update to Student
                    </button>
                  </div>
                </div>
              )}

              {activeTab === 'history' && (
                <div className="space-y-6">
                  {details.history?.map((h, i) => (
                    <div key={i} className="flex gap-4">
                      <div className="mt-1 flex flex-col items-center">
                        <div className="w-3 h-3 rounded-full bg-[#6B21A8] ring-4 ring-purple-100"></div>
                        {i !== details.history.length - 1 && <div className="w-px h-full bg-slate-200 mt-2"></div>}
                      </div>
                      <div className="pb-4">
                        <p className="text-sm font-semibold text-slate-800">{h.new_status}</p>
                        <p className="text-xs text-slate-500 mt-1">{new Date(h.created_at).toLocaleString()}</p>
                        {h.reason && <p className="text-xs text-slate-600 mt-2 bg-slate-50 p-2 rounded border border-slate-100">Reason: {h.reason}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              )}

            </div>
          </div>
        </div>
      </div>

      {/* Escalate Modal */}
      {isEscalateOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-[500px] shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-[#0F172A] flex items-center gap-2">
                <AlertTriangle className="text-red-500" /> Escalate Case to Dean
              </h2>
              <button onClick={() => setIsEscalateOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X size={24} />
              </button>
            </div>
            <p className="text-sm text-slate-500 mb-4">Please provide a detailed reason for escalating this case. This will be visible to the Dean.</p>
            
            <label className="block text-xs font-bold text-slate-700 mb-2">Reason for Escalation (Required)</label>
            <textarea 
              value={escalateReason}
              onChange={(e) => setEscalateReason(e.target.value)}
              className="w-full h-32 p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#6B21A8] mb-6" 
              placeholder="e.g., Requires higher authority to override previous decision..."
            ></textarea>

            <div className="flex justify-end gap-3">
              <button onClick={() => setIsEscalateOpen(false)} className="px-5 py-2.5 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors">
                Cancel
              </button>
              <button onClick={handleEscalate} className="px-5 py-2.5 bg-[#6B21A8] text-white rounded-lg text-sm font-medium hover:bg-[#581C87] transition-colors">
                Confirm Escalation
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}