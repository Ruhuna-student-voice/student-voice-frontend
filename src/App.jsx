import React, { useState } from 'react';
import OfficerDashboard from './components/OfficerDashboard';
import InvestigationWorkspace from './pages/InvestigationWorkspace';

export default function App() {
  const [view, setView] = useState('chairperson');
  const [selectedCase, setSelectedCase] = useState(null);

  const config = view === 'chairperson' 
    ? { type: 'grievance', role: 'Chairperson', heading: 'Chairperson Dashboard', tableTitle: 'Recent Grievances' }
    : { type: 'complaint', role: 'DCSC', heading: 'Deputy Counselling Dashboard', tableTitle: 'Recent Complaints' };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Temporary Top Bar for Testing */}
      <div className="bg-[#0F172A] text-white p-3 flex justify-center gap-4 text-sm font-medium sticky top-0 z-50">
        <span className="text-slate-400 py-1">Select View:</span>
        <button onClick={() => setView('chairperson')} className={`px-4 py-1 rounded-lg transition ${view === 'chairperson' ? 'bg-[#6B21A8]' : 'bg-slate-800 hover:bg-slate-700'}`}>Chairperson</button>
        <button onClick={() => setView('counselling')} className={`px-4 py-1 rounded-lg transition ${view === 'counselling' ? 'bg-[#6B21A8]' : 'bg-slate-800 hover:bg-slate-700'}`}>DCSC</button>
        <button onClick={() => setView('workspace')} className={`px-4 py-1 rounded-lg transition ${view === 'workspace' ? 'bg-[#6B21A8]' : 'bg-slate-800 hover:bg-slate-700'}`}>Workspace</button>
      </div>

      {/* Render Pages */}
      {view === 'chairperson' && (
        <OfficerDashboard 
          config={config} 
          onNavigateToWorkspace={(c) => { setSelectedCase(c); setView('workspace'); }} 
        />
      )}
      
      {view === 'counselling' && (
        <OfficerDashboard 
          config={config} 
          onNavigateToWorkspace={(c) => { setSelectedCase(c); setView('workspace'); }} 
        />
      )}
      
      {view === 'workspace' && (
        <InvestigationWorkspace 
          caseData={selectedCase} 
          onBack={() => setView('chairperson')} 
        />
      )}
    </div>
  );
}